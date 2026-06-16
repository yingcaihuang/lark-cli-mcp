# lark-cli-mcp

基于 [lark-cli](https://github.com/larksuite/cli) 的飞书 MCP Server，让 AI 助手（Claude、Cursor 等）能够直接操作飞书消息、日历、文档、云盘和多维表格。

## 前置条件

- [Node.js](https://nodejs.org/) 18+
- [lark-cli](https://github.com/larksuite/cli) 已安装并完成登录授权

```bash
npm install -g @larksuite/cli
lark-cli auth login
```

## 安装

```bash
git clone https://github.com/yourname/lark-cli-mcp.git
cd lark-cli-mcp
npm install
```

## 配置（以 Claude Desktop 为例）

在 `~/Library/Application Support/Claude/claude_desktop_config.json` 中添加：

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

## 提供的 24 个工具

### 💬 消息（7 个）

| 工具 | 功能 | lark-cli 命令 |
|------|------|--------------|
| `feishu_send_message` | 发消息到群聊或个人 | `im +messages-send --as user` |
| `feishu_get_messages` | 查看群聊/私聊消息记录 | `im +chat-messages-list --as user` |
| `feishu_reply_message` | 回复消息（支持线程回复） | `im +messages-reply --as user` |
| `feishu_search_messages` | 跨群搜索消息 | `im +messages-search --as user` |
| `feishu_list_chats` | 搜索群聊列表 | `im +chat-search --as user` |
| `feishu_search_user` | 按名字/邮箱搜索用户 | `contact +search-user` |
| `feishu_get_thread` | 查看消息完整线程讨论 | `im +threads-messages-list --as user` |

### 📅 日历（5 个）

| 工具 | 功能 | lark-cli 命令 |
|------|------|--------------|
| `feishu_get_calendar` | 查看日程（默认今天） | `calendar +agenda --as user` |
| `feishu_create_event` | 创建日历事件，可邀请参会人 | `calendar +create --as user` |
| `feishu_rsvp_event` | 接受/拒绝/暂定会议邀请 | `calendar +rsvp --as user` |
| `feishu_find_meeting_room` | 按时间段查找可用会议室 | `calendar +room-find --as user` |
| `feishu_freebusy` | 查询用户空闲/忙碌状态 | `calendar +freebusy --as user` |

### 📄 文档（3 个）

| 工具 | 功能 | lark-cli 命令 |
|------|------|--------------|
| `feishu_search_docs` | 搜索文档、Wiki、表格 | `docs +search --as user` |
| `feishu_fetch_doc` | 读取文档内容（全文/大纲/关键词） | `docs +fetch --as user` |
| `feishu_create_doc` | 创建新文档（Markdown 输入） | `docs +create --as user` |

### 🗂️ 云盘（3 个）

| 工具 | 功能 | lark-cli 命令 |
|------|------|--------------|
| `feishu_drive_search` | 搜索云盘文件 | `drive +search --as user` |
| `feishu_upload_file` | 上传本地文件到云盘 | `drive +upload --as user` |
| `feishu_download_file` | 下载云盘文件到本地 | `drive +download --as user` |

### 🗃️ 多维表格 Base（6 个）

| 工具 | 功能 | lark-cli 命令 |
|------|------|--------------|
| `feishu_base_list_tables` | 列出 Base 中所有数据表 | `base +table-list --as user` |
| `feishu_base_list_fields` | 列出数据表的字段信息 | `base +field-list --as user` |
| `feishu_base_list_records` | 列出记录，支持过滤/排序/分页 | `base +record-list --as user` |
| `feishu_base_search_records` | 按关键词搜索记录 | `base +record-search --as user` |
| `feishu_base_create_records` | 批量创建记录（最多 200 条） | `base +record-batch-create --as user` |
| `feishu_base_update_records` | 批量更新记录 | `base +record-batch-update --as user` |

---

## 工具参数详解

### feishu_send_message

向群聊或个人发送消息，支持 Markdown。

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `text` | string | ✅ | 消息内容（支持 Markdown） |
| `chat_id` | string | — | 群聊 ID（`oc_xxx`），与 `user_id` 二选一 |
| `user_id` | string | — | 用户 open_id（`ou_xxx`），发私聊 |

### feishu_get_messages

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `chat_id` | string | — | 群聊 ID，与 `user_id` 二选一 |
| `user_id` | string | — | 用户 open_id（查私聊） |
| `count` | number | — | 消息数量，默认 20 |
| `start_time` | string | — | 起始时间 |
| `end_time` | string | — | 结束时间 |

### feishu_reply_message

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `message_id` | string | ✅ | 消息 ID（`om_xxx`） |
| `text` | string | ✅ | 回复内容 |
| `in_thread` | boolean | — | 是否线程回复，默认 false |

### feishu_search_messages

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `keyword` | string | ✅ | 搜索关键词 |
| `chat_id` | string | — | 限定在某个群内搜索 |
| `start_time` | string | — | 起始时间 |
| `end_time` | string | — | 结束时间 |

### feishu_list_chats

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `keyword` | string | — | 搜索关键词，为空返回所有群 |

### feishu_search_user

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `query` | string | ✅ | 用户名字或邮箱 |

### feishu_get_thread

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `message_id` | string | ✅ | 消息 ID 或线程 ID |
| `count` | number | — | 回复数量，默认 50 |

### feishu_get_calendar

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `start` | string | — | 起始时间（ISO 8601），默认今天 |
| `end` | string | — | 结束时间（ISO 8601），默认当天结束 |
| `calendar_id` | string | — | 日历 ID，默认 primary |

### feishu_create_event

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `summary` | string | ✅ | 事件标题 |
| `start` | string | ✅ | 开始时间（ISO 8601） |
| `end` | string | ✅ | 结束时间（ISO 8601） |
| `description` | string | — | 事件描述 |
| `attendee_ids` | string | — | 参会人 ID，逗号分隔（支持 `ou_`、`oc_`、`omm_`） |
| `calendar_id` | string | — | 日历 ID，默认 primary |

### feishu_rsvp_event

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `event_id` | string | ✅ | 事件 ID |
| `status` | string | ✅ | `accept` / `decline` / `tentative` |
| `calendar_id` | string | — | 日历 ID，默认 primary |

### feishu_find_meeting_room

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `slot` | string | ✅ | 时间段，格式 `start~end`（ISO 8601） |
| `min_capacity` | number | — | 最小容纳人数 |
| `max_capacity` | number | — | 最大容纳人数 |
| `building` | string | — | 楼栋名称 |
| `floor` | string | — | 楼层，例如 `F2` |
| `attendee_ids` | string | — | 参会人 ID，逗号分隔 |

### feishu_freebusy

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `user_id` | string | — | 目标用户 open_id，默认当前用户 |
| `start` | string | — | 起始时间（ISO 8601） |
| `end` | string | — | 结束时间（ISO 8601） |

### feishu_search_docs

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `query` | string | ✅ | 搜索关键词 |
| `doc_types` | string | — | 文件类型，逗号分隔：`doc,sheet,bitable,mindnote,file,wiki,docx,slides` |
| `mine` | boolean | — | 只返回自己拥有的文档 |
| `page_size` | number | — | 返回数量，最大 20，默认 15 |

### feishu_fetch_doc

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `doc` | string | ✅ | 文档 URL 或 token |
| `scope` | string | — | `full`（全文）/ `outline`（大纲）/ `keyword`（关键词），默认 full |
| `keyword` | string | — | 关键词，`scope=keyword` 时使用 |
| `doc_format` | string | — | `xml` 或 `markdown`，默认 markdown |

### feishu_create_doc

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `content` | string | ✅ | 文档正文（Markdown 格式） |
| `parent_token` | string | — | 父文件夹 token 或 Wiki 节点 token |

### feishu_drive_search

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `query` | string | ✅ | 搜索关键词 |
| `doc_types` | string | — | 文件类型，逗号分隔 |
| `mine` | boolean | — | 只返回自己拥有的文件 |
| `created_since` | string | — | 创建时间起点（如 `7d`、`2026-01-01`） |

### feishu_upload_file

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `file` | string | ✅ | 本地文件路径 |
| `folder_token` | string | — | 目标文件夹 token，默认上传到根目录 |
| `name` | string | — | 上传后文件名，默认用本地文件名 |

### feishu_download_file

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `file_token` | string | ✅ | 文件 token |
| `output` | string | ✅ | 本地保存路径 |

### feishu_base_list_tables

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `base_token` | string | ✅ | 多维表格 app_token |

### feishu_base_list_fields

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `base_token` | string | ✅ | 多维表格 app_token |
| `table_id` | string | ✅ | 数据表 ID 或名称 |

### feishu_base_list_records

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `base_token` | string | ✅ | 多维表格 app_token |
| `table_id` | string | ✅ | 数据表 ID 或名称 |
| `filter_json` | string | — | 过滤条件 JSON，如 `{"logic":"and","conditions":[["Status","==","Todo"]]}` |
| `sort_json` | string | — | 排序 JSON，如 `[{"field":"Updated","desc":true}]` |
| `fields` | string[] | — | 只返回指定字段名列表 |
| `limit` | number | — | 返回数量，最大 200，默认 100 |
| `offset` | number | — | 分页偏移，默认 0 |

### feishu_base_search_records

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `base_token` | string | ✅ | 多维表格 app_token |
| `table_id` | string | ✅ | 数据表 ID 或名称 |
| `keyword` | string | ✅ | 搜索关键词 |
| `search_fields` | string[] | ✅ | 在哪些字段中搜索（字段名列表） |
| `fields` | string[] | — | 只返回指定字段 |
| `limit` | number | — | 返回数量，默认 10，最大 200 |

### feishu_base_create_records

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `base_token` | string | ✅ | 多维表格 app_token |
| `table_id` | string | ✅ | 数据表 ID 或名称 |
| `json` | string | ✅ | 批量创建 JSON，格式 `{"fields":["Name","Status"],"rows":[["Task A","Todo"]]}` |

### feishu_base_update_records

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `base_token` | string | ✅ | 多维表格 app_token |
| `table_id` | string | ✅ | 数据表 ID 或名称 |
| `json` | string | ✅ | 批量更新 JSON，格式 `{"record_id_list":["rec_xxx"],"patch":{"Status":"Done"}}` |

---

## 使用示例

每条示例展示：你对 AI 说的话 → AI 会调用的工具。

### 💬 消息

**发消息到群聊**
> 帮我在产品讨论群（`oc_xxx`）发一条消息：今天下午 3 点开周会，请准时参加

调用：`feishu_send_message` `{ chat_id: "oc_xxx", text: "今天下午 3 点开周会，请准时参加" }`

---

**发私信给某人**
> 给张三发一条私信，说明天的评审会推迟到下午 2 点

调用：先 `feishu_search_user` 找到张三的 `ou_xxx`，再 `feishu_send_message` `{ user_id: "ou_xxx", text: "..." }`

---

**查看群里最近的消息**
> 帮我看看研发群最近 50 条消息

调用：`feishu_get_messages` `{ chat_id: "oc_xxx", count: 50 }`

---

**回复某条消息**
> 帮我回复那条消息（`om_xxx`）：好的，已收到，明天会处理

调用：`feishu_reply_message` `{ message_id: "om_xxx", text: "好的，已收到，明天会处理" }`

---

**在消息里开线程讨论**
> 针对 `om_xxx` 这条消息，在线程里回复：这个方案需要再评估一下

调用：`feishu_reply_message` `{ message_id: "om_xxx", text: "这个方案需要再评估一下", in_thread: true }`

---

**查看一条消息下的完整线程**
> 帮我看看 `om_xxx` 这条消息的所有线程讨论

调用：`feishu_get_thread` `{ message_id: "om_xxx" }`

---

**跨群搜索消息**
> 帮我搜索所有群里提到"上线计划"的消息

调用：`feishu_search_messages` `{ keyword: "上线计划" }`

---

**在特定群内搜索**
> 在研发群（`oc_xxx`）里搜索上周关于"接口超时"的讨论

调用：`feishu_search_messages` `{ keyword: "接口超时", chat_id: "oc_xxx", start_time: "...", end_time: "..." }`

---

**找某个群的 ID**
> 帮我找一下"产品设计"相关的群

调用：`feishu_list_chats` `{ keyword: "产品设计" }`

---

**找某个同事的 ID**
> 帮我查一下李雷的飞书 open_id

调用：`feishu_search_user` `{ query: "李雷" }`

---

### 📅 日历

**查看今天的日程**
> 帮我看看今天有哪些会议和日程

调用：`feishu_get_calendar` `{}`

---

**查看某天的日程**
> 帮我看看下周一（6月23日）的安排

调用：`feishu_get_calendar` `{ start: "2026-06-23T00:00:00+08:00", end: "2026-06-23T23:59:59+08:00" }`

---

**查看本周全部日程**
> 本周还有哪些日程？

调用：`feishu_get_calendar` `{ start: "2026-06-16T00:00:00+08:00", end: "2026-06-20T23:59:59+08:00" }`

---

**创建一个会议**
> 帮我明天上午 10 点到 11 点创建一个「Q3 规划评审」会议

调用：`feishu_create_event` `{ summary: "Q3 规划评审", start: "2026-06-17T10:00:00+08:00", end: "2026-06-17T11:00:00+08:00" }`

---

**创建会议并邀请参会人**
> 帮我后天下午 2 点创建「架构评审」，邀请张三（`ou_aaa`）和李四（`ou_bbb`）参加

调用：`feishu_create_event` `{ summary: "架构评审", start: "...", end: "...", attendee_ids: "ou_aaa,ou_bbb" }`

---

**接受会议邀请**
> 帮我接受明天的周会邀请（事件 ID `ev_xxx`）

调用：`feishu_rsvp_event` `{ event_id: "ev_xxx", status: "accept" }`

---

**拒绝会议邀请**
> 拒绝 `ev_xxx` 这个会议

调用：`feishu_rsvp_event` `{ event_id: "ev_xxx", status: "decline" }`

---

**查找可用会议室**
> 明天上午 10 点到 11 点，帮我找一个能容纳 8 人的会议室

调用：`feishu_find_meeting_room` `{ slot: "2026-06-17T10:00:00+08:00~2026-06-17T11:00:00+08:00", min_capacity: 8 }`

---

**按楼层找会议室**
> 下午 3 点到 4 点，找 F3 层可以用的会议室

调用：`feishu_find_meeting_room` `{ slot: "...~...", floor: "F3" }`

---

**查看某人是否有空**
> 张三（`ou_xxx`）明天下午有空吗？

调用：`feishu_freebusy` `{ user_id: "ou_xxx", start: "2026-06-17T13:00:00+08:00", end: "2026-06-17T18:00:00+08:00" }`

---

**查看自己今天的忙碌情况**
> 我今天下午还有多少空闲时间？

调用：`feishu_freebusy` `{ start: "2026-06-16T13:00:00+08:00", end: "2026-06-16T18:00:00+08:00" }`

---

### 📄 文档

**搜索文档**
> 帮我找飞书里关于"产品需求"的文档

调用：`feishu_search_docs` `{ query: "产品需求" }`

---

**只搜索自己的文档**
> 帮我在我自己的文档里找"季度复盘"

调用：`feishu_search_docs` `{ query: "季度复盘", mine: true }`

---

**只搜索多维表格**
> 帮我找所有叫"任务追踪"的多维表格

调用：`feishu_search_docs` `{ query: "任务追踪", doc_types: "bitable" }`

---

**读取文档全文**
> 帮我读一下这个文档的内容：`https://your-company.feishu.cn/docx/xxxxx`

调用：`feishu_fetch_doc` `{ doc: "https://your-company.feishu.cn/docx/xxxxx" }`

---

**只看文档大纲**
> 帮我看看这个需求文档的结构（大纲）

调用：`feishu_fetch_doc` `{ doc: "doxcnXXX", scope: "outline" }`

---

**在文档里搜索特定内容**
> 帮我在这个文档里找"风险"相关的段落

调用：`feishu_fetch_doc` `{ doc: "doxcnXXX", scope: "keyword", keyword: "风险" }`

---

**创建一篇新文档**
> 帮我新建一篇文档，标题是"6月技术周报"，内容包括本周完成的事项和下周计划

调用：`feishu_create_doc` `{ content: "# 6月技术周报\n\n## 本周完成\n...\n\n## 下周计划\n..." }`

---

**在指定位置创建文档**
> 帮我在「团队文档」文件夹（`fldcnXXX`）下新建一篇会议纪要

调用：`feishu_create_doc` `{ content: "...", parent_token: "fldcnXXX" }`

---

### 🗂️ 云盘

**搜索云盘文件**
> 帮我在云盘里找"Q2财报"相关的文件

调用：`feishu_drive_search` `{ query: "Q2财报" }`

---

**按类型搜索**
> 帮我找所有包含"设计稿"关键词的表格文件

调用：`feishu_drive_search` `{ query: "设计稿", doc_types: "sheet" }`

---

**搜索最近创建的文件**
> 帮我找最近一个月内创建的、关于"招聘"的文档

调用：`feishu_drive_search` `{ query: "招聘", created_since: "1m" }`

---

**上传文件到云盘**
> 帮我把本地的 `/Users/betty/report.pdf` 上传到飞书云盘

调用：`feishu_upload_file` `{ file: "/Users/betty/report.pdf" }`

---

**上传到指定文件夹**
> 把 `/Users/betty/design.sketch` 上传到「设计资源」文件夹（`fldcnXXX`），命名为"首页改版v2.sketch"

调用：`feishu_upload_file` `{ file: "/Users/betty/design.sketch", folder_token: "fldcnXXX", name: "首页改版v2.sketch" }`

---

**下载云盘文件**
> 帮我把文件（`boxcnXXX`）下载到本地 `/Users/betty/Downloads/report.pdf`

调用：`feishu_download_file` `{ file_token: "boxcnXXX", output: "/Users/betty/Downloads/report.pdf" }`

---

### 🗃️ 多维表格 Base

**查看 Base 里有哪些表**
> 帮我看看这个多维表格（`bascnXXX`）里有哪些数据表

调用：`feishu_base_list_tables` `{ base_token: "bascnXXX" }`

---

**查看某张表的字段结构**
> 帮我看看「任务表」有哪些字段

调用：`feishu_base_list_fields` `{ base_token: "bascnXXX", table_id: "任务表" }`

---

**列出所有记录**
> 把「任务表」里所有记录都列出来

调用：`feishu_base_list_records` `{ base_token: "bascnXXX", table_id: "任务表" }`

---

**按条件过滤记录**
> 查询「任务表」里状态为"进行中"的所有任务

调用：`feishu_base_list_records` `{ base_token: "bascnXXX", table_id: "任务表", filter_json: "{\"logic\":\"and\",\"conditions\":[[\"状态\",\"==\",\"进行中\"]]}" }`

---

**按条件过滤并排序**
> 查询「Bug 表」里优先级为 P0 的记录，按创建时间倒序

调用：`feishu_base_list_records` `{ base_token: "bascnXXX", table_id: "Bug 表", filter_json: "{\"logic\":\"and\",\"conditions\":[[\"优先级\",\"==\",\"P0\"]]}", sort_json: "[{\"field\":\"创建时间\",\"desc\":true}]" }`

---

**只返回部分字段**
> 列出「人员表」所有记录，只需要姓名和部门两列

调用：`feishu_base_list_records` `{ base_token: "bascnXXX", table_id: "人员表", fields: ["姓名", "部门"] }`

---

**按关键词搜索记录**
> 在「客户表」的"公司名称"字段里搜索"字节"

调用：`feishu_base_search_records` `{ base_token: "bascnXXX", table_id: "客户表", keyword: "字节", search_fields: ["公司名称"] }`

---

**跨多个字段搜索**
> 在「需求表」的标题和描述字段里搜索"登录"

调用：`feishu_base_search_records` `{ base_token: "bascnXXX", table_id: "需求表", keyword: "登录", search_fields: ["标题", "描述"] }`

---

**批量创建记录**
> 在「任务表」里新建三条任务：写文档（待处理）、代码评审（进行中）、部署上线（待处理）

调用：`feishu_base_create_records` `{ base_token: "bascnXXX", table_id: "任务表", json: "{\"fields\":[\"任务名\",\"状态\"],\"rows\":[[\"写文档\",\"待处理\"],[\"代码评审\",\"进行中\"],[\"部署上线\",\"待处理\"]]}" }`

---

**批量更新记录状态**
> 把 `rec_aaa` 和 `rec_bbb` 这两条记录的状态都改成"已完成"

调用：`feishu_base_update_records` `{ base_token: "bascnXXX", table_id: "任务表", json: "{\"record_id_list\":[\"rec_aaa\",\"rec_bbb\"],\"patch\":{\"状态\":\"已完成\"}}" }`

---

## License

MIT
