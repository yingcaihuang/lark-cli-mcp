# lark-cli-mcp

基于 [lark-cli](https://github.com/larksuite/cli) 的飞书 MCP Server，让 AI 助手（Claude、Cursor、Kiro 等）能够直接操作飞书消息、日历、文档、云盘、多维表格、画板和妙记。

## 前置条件

- [Node.js](https://nodejs.org/) 18+
- [lark-cli](https://github.com/larksuite/cli) 已安装并完成登录授权

```bash
npm install -g @larksuite/cli
lark-cli auth login
```


## 安装
notice
```bash
git clone https://github.com/yourname/lark-cli-mcp.git
cd lark-cli-mcp
npm install
```

## 配置（以 Claude Desktop / Kiro 为例）

在 MCP 配置文件中添加：

```json
{
  "mcpServers": {
    "lark": {
      "command": "node",
      "args": ["/absolute/path/to/lark-cli-mcp/server.mjs"]
    }
  }
}
```

---

## 提供的 108 个工具

### 💬 消息 IM（16 个）

| 工具 | 功能 |
|------|------|
| `feishu_send_message` | 发消息到群聊或个人（支持 Markdown） |
| `feishu_get_messages` | 查看群聊/私聊消息记录 |
| `feishu_reply_message` | 回复消息（支持线程回复） |
| `feishu_search_messages` | 跨群搜索消息 |
| `feishu_list_chats` | 按关键词搜索群聊 |
| `feishu_list_my_chats` | 列出我加入的群（按活跃时间排序） |
| `feishu_batch_chat_summary` | 批量拉取多群消息并汇总 |
| `feishu_search_user` | 按名字/邮箱搜索用户 |
| `feishu_get_user` | 获取用户详细信息 |
| `feishu_get_thread` | 查看消息完整线程讨论 |
| `feishu_get_message` | 按 ID 批量获取消息详情 |
| `feishu_create_chat` | 创建群聊并邀请成员 |
| `feishu_update_chat` | 更新群名/群描述 |
| `feishu_bookmark_message` | 收藏一条消息 |
| `feishu_list_bookmarks` | 查看消息收藏列表 |
| `feishu_download_message_resource` | 下载消息中的图片或文件 |

### 📅 日历（6 个）

| 工具 | 功能 |
|------|------|
| `feishu_get_calendar` | 查看日程（默认今天，可指定范围） |
| `feishu_create_event` | 创建日历事件，可邀请参会人 |
| `feishu_update_event` | 更新事件标题/时间/参会人（增量） |
| `feishu_rsvp_event` | 接受/拒绝/暂定会议邀请 |
| `feishu_find_meeting_room` | 按时间段查找可用会议室 |
| `feishu_freebusy` | 查询用户空闲/忙碌状态 |

### 📄 文档（4 个）

| 工具 | 功能 |
|------|------|
| `feishu_search_docs` | 搜索文档/Wiki/表格（支持按类型过滤） |
| `feishu_fetch_doc` | 读取文档内容（全文/大纲/关键词搜索） |
| `feishu_create_doc` | 创建新文档（Markdown 输入） |
| `feishu_update_doc` | 追加或覆盖更新文档内容 |

### 🗂️ 云盘（7 个）

| 工具 | 功能 |
|------|------|
| `feishu_drive_search` | 搜索云盘文件（支持类型/时间过滤） |
| `feishu_upload_file` | 上传本地文件到云盘 |
| `feishu_download_file` | 下载云盘文件到本地 |
| `feishu_export_doc` | 导出文档为 PDF/DOCX/XLSX/Markdown 等 |
| `feishu_create_folder` | 创建云盘文件夹 |
| `feishu_list_folder` | 列出文件夹内容（支持递归/按类型过滤） |
| `feishu_add_doc_comment` | 在文档上添加评论 |

### ✅ 审批（4 个）

`feishu_get_pending_approval_count`：查询我当前待处理的审批数量与任务摘要。

`feishu_reject_approval`：拒绝待办审批，可填写备注；需要显式确认。

`feishu_approve_approval`：同意待办审批，可填写备注或回填表单；需要显式确认。

`feishu_download_approval_attachments`：下载审批实例表单中的附件到本地。

### 🗃️ 多维表格 Base（58 个）

#### Base 本体（4 个）

| 工具 | 功能 |
|------|------|
| `feishu_base_create` | 创建多维表格（可同时定义初始表和字段） |
| `feishu_base_copy` | 复制多维表格（可选仅复制结构） |
| `feishu_base_url_resolve` | 解析 URL 获取 base_token/table_id 等坐标 |
| `feishu_base_title_resolve` | 按标题关键词搜索定位 Base |

#### 数据表 Table（4 个）

| 工具 | 功能 |
|------|------|
| `feishu_base_list_tables` | 列出 Base 中所有数据表 |
| `feishu_base_create_table` | 创建数据表（可同时定义字段） |
| `feishu_base_update_table` | 重命名数据表 |
| `feishu_base_delete_table` | 删除数据表 ⚠️ |

#### 字段 Field（5 个）

| 工具 | 功能 |
|------|------|
| `feishu_base_list_fields` | 列出数据表所有字段 |
| `feishu_base_get_field` | 获取字段详细定义 |
| `feishu_base_create_field` | 创建新字段（text/number/select/datetime/checkbox/user/attachment 等） |
| `feishu_base_update_field` | 更新字段定义（PUT 语义） |
| `feishu_base_delete_field` | 删除字段 ⚠️ |

#### 记录 Record（9 个）

| 工具 | 功能 |
|------|------|
| `feishu_base_list_records` | 列出记录（支持筛选/排序/分页） |
| `feishu_base_search_records` | 按关键词搜索记录 |
| `feishu_base_get_record` | 按 ID 获取记录详情 |
| `feishu_base_upsert_record` | 创建或更新单条记录 |
| `feishu_base_create_records` | 批量创建记录（最多 200 条） |
| `feishu_base_update_records` | 批量更新记录（同一 patch） |
| `feishu_base_delete_records` | 删除记录 ⚠️ |
| `feishu_base_record_share_link` | 生成记录分享链接（最多 100 条） |
| `feishu_base_record_history` | 查看单条记录修改历史 |

#### 视图 View（6 个）

| 工具 | 功能 |
|------|------|
| `feishu_base_list_views` | 列出所有视图 |
| `feishu_base_get_view` | 获取视图详情配置 |
| `feishu_base_create_view` | 创建视图（grid/kanban/gallery/calendar/gantt） |
| `feishu_base_delete_view` | 删除视图 ⚠️ |
| `feishu_base_view_set_filter` | 设置视图筛选条件 |
| `feishu_base_view_set_sort` | 设置视图排序规则 |

#### 仪表盘 Dashboard（8 个）

| 工具 | 功能 |
|------|------|
| `feishu_base_dashboard_list` | 列出所有仪表盘 |
| `feishu_base_dashboard_create` | 创建仪表盘 |
| `feishu_base_dashboard_delete` | 删除仪表盘 ⚠️ |
| `feishu_base_dashboard_block_list` | 列出仪表盘组件 |
| `feishu_base_dashboard_block_create` | 创建图表组件（柱状图/折线图/饼图/指标卡等） |
| `feishu_base_dashboard_block_update` | 更新组件配置 |
| `feishu_base_dashboard_block_delete` | 删除组件 |
| `feishu_base_dashboard_block_get_data` | 获取图表计算结果数据 |

#### 自动化 Workflow（6 个）

| 工具 | 功能 |
|------|------|
| `feishu_base_workflow_list` | 列出所有自动化流程 |
| `feishu_base_workflow_get` | 获取流程完整定义（含 steps） |
| `feishu_base_workflow_create` | 创建自动化流程 |
| `feishu_base_workflow_update` | 更新流程定义 |
| `feishu_base_workflow_enable` | 启用流程 |
| `feishu_base_workflow_disable` | 禁用流程 |

#### 表单 Form（6 个）

| 工具 | 功能 |
|------|------|
| `feishu_base_form_list` | 列出数据表所有表单 |
| `feishu_base_form_create` | 创建表单 |
| `feishu_base_form_get` | 获取表单基本信息 |
| `feishu_base_form_detail` | 通过分享 token 获取表单详情（含题目） |
| `feishu_base_form_submit` | 提交表单数据 |
| `feishu_base_form_delete` | 删除表单 ⚠️ |

#### 附件 Attachment（3 个）

| 工具 | 功能 |
|------|------|
| `feishu_base_upload_attachment` | 上传本地文件到记录附件字段 |
| `feishu_base_download_attachment` | 下载记录附件到本地 |
| `feishu_base_remove_attachment` | 删除记录附件 ⚠️ |

#### 聚合查询（1 个）

| 工具 | 功能 |
|------|------|
| `feishu_base_data_query` | 服务端聚合分析（分组/统计/求和/Top N） |

#### 角色与权限（6 个）

| 工具 | 功能 |
|------|------|
| `feishu_base_role_list` | 列出所有角色 |
| `feishu_base_role_create` | 创建自定义角色 |
| `feishu_base_role_update` | 更新角色配置 |
| `feishu_base_role_delete` | 删除自定义角色 ⚠️ |
| `feishu_base_advperm_enable` | 开启高级权限 |
| `feishu_base_advperm_disable` | 关闭高级权限 ⚠️ |

### 🎨 画板 Whiteboard（2 个）

| 工具 | 功能 |
|------|------|
| `feishu_whiteboard_query` | 查询/导出画板（支持 image/svg/code/raw 格式） |
| `feishu_whiteboard_update` | 更新画板内容（支持 mermaid/plantuml/svg/raw 输入） |

### 🎙️ 妙记 Minutes（11 个）

| 工具 | 功能 |
|------|------|
| `feishu_minutes_search` | 按关键词/所有者/参与者/时间范围搜索妙记 |
| `feishu_minutes_detail` | 查询妙记详情（纪要/待办/章节/逐字稿/关键词） |
| `feishu_minutes_get` | 获取妙记基本信息（标题、时长、创建时间等） |
| `feishu_minutes_download` | 下载妙记音视频文件（支持批量，最多 50 个） |
| `feishu_minutes_apply_permission` | 申请妙记查看/编辑权限 |
| `feishu_minutes_update_title` | 更新妙记标题 |
| `feishu_minutes_update_summary` | 替换妙记 AI 纪要（支持部分 Markdown） |
| `feishu_minutes_todo` | 管理妙记待办（添加/更新/删除，支持批量） |
| `feishu_minutes_speaker_replace` | 替换逐字稿中的发言人 |
| `feishu_minutes_word_replace` | 批量替换逐字稿中的关键词 |
| `feishu_minutes_upload` | 上传媒体文件生成妙记 |

---

## 字段类型参考（多维表格）

创建字段或数据表时，`fields` JSON 数组中每个元素的格式：

```jsonc
// 文本
{"name": "标题", "type": "text"}

// 数字
{"name": "金额", "type": "number"}

// 单选
{"name": "状态", "type": "select", "options": [{"name": "待办"}, {"name": "完成"}]}

// 多选
{"name": "标签", "type": "select", "multiple": true, "options": [{"name": "前端"}, {"name": "后端"}]}

// 日期时间
{"name": "截止日期", "type": "datetime"}

// 复选框
{"name": "已完成", "type": "checkbox"}

// 人员（单人）
{"name": "负责人", "type": "user"}

// 人员（多人）
{"name": "参与者", "type": "user", "multiple": true}

// 附件
{"name": "文件", "type": "attachment"}

// 关联其他表
{"name": "关联任务", "type": "link", "link_table": "tblXXX"}

// 自增编号
{"name": "编号", "type": "auto_number"}
```

## 记录值格式参考

写入记录时各字段类型的值格式：

| 字段类型 | 值格式 | 示例 |
|----------|--------|------|
| text | 字符串 | `"hello"` |
| number | 数字 | `42` 或 `3.14` |
| select | 选项名字符串 | `"待办"` |
| multiSelect | 数组 | `["前端","后端"]` |
| datetime | 日期字符串 | `"2026-07-20 18:00:00"` |
| checkbox | 布尔值 | `true` / `false` |
| user | 对象数组 | `[{"id":"ou_xxx"}]` |
| link | 记录 ID | `"recXXX"` 或 `["recXXX","recYYY"]` |

## 使用示例

### 创建多维表格

```
帮我创建一个「项目管理」多维表格，包含任务名、状态（待办/进行中/完成）、优先级（高/中/低）、截止日期和负责人字段
```

→ 调用 `feishu_base_create`:
```json
{
  "name": "项目管理",
  "table_name": "任务列表",
  "fields": "[{\"name\":\"任务名\",\"type\":\"text\"},{\"name\":\"状态\",\"type\":\"select\",\"options\":[{\"name\":\"待办\"},{\"name\":\"进行中\"},{\"name\":\"完成\"}]},{\"name\":\"优先级\",\"type\":\"select\",\"options\":[{\"name\":\"高\"},{\"name\":\"中\"},{\"name\":\"低\"}]},{\"name\":\"截止日期\",\"type\":\"datetime\"},{\"name\":\"负责人\",\"type\":\"user\"}]",
  "time_zone": "Asia/Shanghai"
}
```

### 搜索并读取文档

```
帮我找到"产品需求"相关文档并读取内容
```

→ 先调用 `feishu_search_docs` `{ "query": "产品需求", "doc_types": "docx" }`
→ 再调用 `feishu_fetch_doc` `{ "doc": "返回的URL或token" }`

### 导出文档为 PDF

```
把这篇文档导出成 PDF 到桌面
```

→ 调用 `feishu_export_doc`:
```json
{
  "token": "doxcnXXX",
  "doc_type": "docx",
  "file_extension": "pdf",
  "output_dir": "/Users/betty/Desktop"
}
```

### 画板写入流程图

```
帮我在画板里画一个用户登录流程图
```

→ 调用 `feishu_whiteboard_update`:
```json
{
  "whiteboard_token": "boardXXX",
  "input_format": "mermaid",
  "source": "graph TD\n  A[用户访问] --> B{已登录?}\n  B -->|是| C[进入首页]\n  B -->|否| D[显示登录页]\n  D --> E[输入账号密码]\n  E --> F{验证通过?}\n  F -->|是| C\n  F -->|否| G[提示错误]"
}
```

### 批量群消息总结

```
帮我总结最近群里都在聊什么
```

→ 先调用 `feishu_list_my_chats` `{ "count": 15 }`
→ 再调用 `feishu_batch_chat_summary` `{ "chat_ids": [...], "chat_names": {...} }`
→ AI 基于返回内容做总结

---

## License

MIT
