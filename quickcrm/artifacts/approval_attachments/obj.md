# Yopass License 校验分析 & 二开绕过指南

## 1. License 校验机制总结

Yopass 的 license 本质是一个 **JWT Token**，使用 ECDSA (P-256) 签名，内嵌了过期时间和持有人信息。

### 校验流程：

```
用户传入 --license-key "eyJhbGciOi..." (JWT)
    ↓
license.go → VerifyLicense()
    ↓
使用嵌入的 license_public.pem (ECDSA 公钥) 验证 JWT 签名
    ↓
检查 JWT 中的 exp (过期时间)
    ↓
返回 LicenseStatus{Valid: true/false, ExpiresAt, Licensee}

```

### 关键文件：

| 文件 | 作用 |
| --- | --- |
| `pkg/server/license.go` | License JWT 解析和验证逻辑 |
| `pkg/server/license_public.pem` | 验证签名用的 ECDSA P-256 公钥 |
| `cmd/yopass-server/main.go` → `validateFlags()` | 启动时检查：无 license 时拒绝使用高级 flag |
| `pkg/server/server.go` → `License.CurrentlyValid()` | 运行时门控：多处检查 license 是否有效 |

---

## 2. 限制的层级

### 层级一：启动拒绝（validateFlags 函数）

位置：`cmd/yopass-server/main.go` ~第 280-310 行

```go
if viper.GetString("oidc-issuer") != "" && noLicense {
    return errors.New("--oidc-issuer is configured but no valid license key was provided — refusing to start")
}

if viper.GetBool("audit-log") && noLicense {
    return errors.New("--audit-log requires a valid license key")
}

if viper.GetString("webhook-url") != "" && noLicense {
    return errors.New("--webhook-url requires a valid license key")
}

```

### 层级二：运行时门控（CurrentlyValid 检查）

散布在多个函数中：

```go
// pkg/server/server.go:583
func (y *Server) secretRequestsEnabled() bool {
    return y.License.CurrentlyValid() && !y.ReadOnly && !y.DisableSecretRequests
}

// pkg/server/receipt.go:58
func (y *Server) readReceiptsEnabled() bool {
    return y.License.CurrentlyValid() && !y.DisableReadReceipts
}

// pkg/server/server.go:143 (文件大小限制)
func (y *Server) effectiveMaxFileSize() int64 {
    if y.MaxFileSize > UnlicensedMaxFileSize && !y.License.CurrentlyValid() {
        return UnlicensedMaxFileSize  // 强制回退到 1MB
    }
    return y.MaxFileSize
}

// pkg/server/server.go:479 (品牌/Logo)
if y.License.CurrentlyValid() && y.LogoURL != "" {
    config["LOGO_URL"] = y.LogoURL
}

// pkg/server/server.go:495 (主题)
if y.License.CurrentlyValid() {
    config["THEME_LIGHT"] = y.ThemeLight
    // ...
}

```

### 层级三：OIDC 初始化门控

位置：`cmd/yopass-server/main.go` → `setupOIDC()`

```go
func setupOIDC(...) {
    licenseProvided := license.CurrentlyValid() || license.Expired()
    if !licenseProvided || viper.GetString("oidc-issuer") == "" {
        return nil, nil, nil  // 没有 license 就不初始化 OIDC
    }
    // ... 正常创建 OIDC provider
}

```

---

## 3. 二开绕过方案

### 方案 A：最简单 — 让 LicenseStatus 永远返回 true（推荐）

修改 `pkg/server/license.go`，让 `CurrentlyValid()` 永远返回 true：

```go
// 修改前
func (l LicenseStatus) CurrentlyValid() bool {
    return l.Valid && time.Now().Before(l.ExpiresAt)
}

// 修改后
func (l LicenseStatus) CurrentlyValid() bool {
    return true
}

```

同时修改 `cmd/yopass-server/main.go` 中的 `setupLicense` 函数：

```go
func setupLicense(logger *zap.Logger, registry *prometheus.Registry) server.LicenseStatus {
    // 直接返回一个永久有效的 license
    return server.LicenseStatus{
        Valid:     true,
        ExpiresAt: time.Now().Add(100 * 365 * 24 * time.Hour), // 100年后过期
        Licensee:  "self-hosted",
    }
}

```

### 方案 B：删除 validateFlags 中的守卫条件

修改 `cmd/yopass-server/main.go` → `validateFlags()` 函数，删除所有 `noLicense` 检查：

```go
// 删除以下三段：

// if viper.GetString("oidc-issuer") != "" && noLicense { ... }
// if viper.GetBool("audit-log") && noLicense { ... }
// if viper.GetString("webhook-url") != "" && noLicense { ... }

```

同时修改 `setupOIDC` 里的门控：

```go
// 修改前
licenseProvided := license.CurrentlyValid() || license.Expired()
if !licenseProvided || viper.GetString("oidc-issuer") == "" {
    return nil, nil, nil
}

// 修改后
if viper.GetString("oidc-issuer") == "" {
    return nil, nil, nil
}

```

### 方案 C：自签 JWT（最"优雅"但复杂）

1. 生成自己的 ECDSA P-256 密钥对
2. 签发一个 JWT（含 exp 和 cn 字段）
3. 替换 `pkg/server/license_public.pem` 为你的公钥
4. 启动时传入你签的 JWT 作为 `--license-key`

```bash
# 生成密钥对
openssl ecparam -genkey -name prime256v1 -out private.pem
openssl ec -in private.pem -pubout -out license_public.pem

# 签发 JWT (用 Go/Python 生成)

```

---

## 4. 推荐改动（方案 A 完整 Patch）

总共只需改 **2 个文件、约 10 行代码**：

### 文件 1: `pkg/server/license.go`

```diff
 func (l LicenseStatus) CurrentlyValid() bool {
-    return l.Valid && time.Now().Before(l.ExpiresAt)
+    return true
 }

```

### 文件 2: `cmd/yopass-server/main.go`

```diff
 func setupLicense(logger *zap.Logger, registry *prometheus.Registry) server.LicenseStatus {
-    licenseStatus := server.LicenseStatus{}
-    if licenseKey := viper.GetString("license-key"); licenseKey != "" {
-        licenseStatus = server.VerifyLicense(licenseKey, logger)
-        // ...
-    }
-    return licenseStatus
+    return server.LicenseStatus{
+        Valid:     true,
+        ExpiresAt: time.Now().Add(100 * 365 * 24 * time.Hour),
+        Licensee:  "self-hosted",
+    }
 }

```

---

## 5. 编译运行

```bash
cd yopass
# 应用上述改动后
go build -o yopass-server ./cmd/yopass-server

# 启动（无需 --license-key）
./yopass-server \
  --memcached=localhost:11211 \
  --oidc-issuer="https://your-idp.example.com" \
  --oidc-client-id="your-client-id" \
  --oidc-client-secret="your-secret" \
  --oidc-redirect-url="https://yopass.example.com/auth/callback"

```

---

## 6. 注意事项

- 项目 License 是 **Apache 2.0**（非 MIT），修改后自用没问题，但再分发需保留原始版权声明
- OIDC 功能的实际实现代码是完整开源的（`pkg/server/oidc.go` 约 300 行），不存在闭源模块
- 审计日志（`pkg/server/audit.go`）、Webhooks（`pkg/server/webhook.go`）、Read Receipts（`pkg/server/receipt.go`）同理，代码全在仓库里
- 所有"高级功能"只是被 `if y.License.CurrentlyValid()` 包裹，代码本身都是开源且完整的

