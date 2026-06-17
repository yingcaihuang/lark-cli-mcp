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

## 提供的 41 个工具

### 💬 消息（15 个）

| 工具 | 功能 | lark-cli 命令 |
|------|------|--------------|
| `feishu_send_message` | 发消息到群聊或个人 | `im +messages-send --as user` |
| `feishu_get_messages` | 查看群聊/私聊消息记录 | `im +chat-messages-list --as user` |
| `feishu_reply_message` | 回复消息（支持线程回复） | `im +messages-reply --as user` |
| `feishu_search_messages` | 跨群搜索消息 | `im +messages-search --as user` |
| `feishu_list_chats` | 按关键词搜索群聊 | `im +chat-search --as user` |
| `feishu_list_my_chats` | 列出我加入的所有群（按活跃时间排序） | `im +chat-list --as user` |
| `feishu_batch_chat_summary` | 批量拉取多个群消息并汇总（总结神器） | `im +chat-messages-list` 并发 |
| `feishu_search_user` | 按名字/邮箱搜索用户 | `contact +search-user` |
| `feishu_get_thread` | 查看消息完整线程讨论 | `im +threads-messages-list --as user` |
| `feishu_get_message` | 按 ID 批量获取消息详情 | `im +messages-mget --as user` |
| `feishu_create_chat` | 创建群聊并邀请成员 | `im +chat-create --as user` |
| `feishu_update_chat` | 更新群名/群描述 | `im +chat-update --as user` |
| `feishu_bookmark_message` | 收藏一条消息 | `im +flag-create --as user` |
| `feishu_list_bookmarks` | 查看我的消息收藏列表 | `im +flag-list --as user` |
| `feishu_download_message_resource` | 下载消息中的图片或文件 | `im +messages-resources-download --as user` |
| `feishu_get_user` | 获取用户详细信息 | `contact +get-user --as user` |

### 📅 日历（6 个）

| 工具 | 功能 | lark-cli 命令 |
|------|------|--------------|
| `feishu_get_calendar` | 查看日程（默认今天） | `calendar +agenda --as user` |
| `feishu_create_event` | 创建日历事件，可邀请参会人 | `calendar +create --as user` |
| `feishu_update_event` | 更新事件标题/时间/参会人 | `calendar +update --as user` |
| `feishu_rsvp_event` | 接受/拒绝/暂定会议邀请 | `calendar +rsvp --as user` |
| `feishu_find_meeting_room` | 按时间段查找可用会议室 | `calendar +room-find --as user` |
| `feishu_freebusy` | 查询用户空闲/忙碌状态 | `calendar +freebusy --as user` |

### 📄 文档（5 个）

| 工具 | 功能 | lark-cli 命令 |
|------|------|--------------|
| `feishu_search_docs` | 搜索文档、Wiki、表格 | `docs +search --as user` |
| `feishu_fetch_doc` | 读取文档内容（全文/大纲/关键词） | `docs +fetch --as user` |
| `feishu_create_doc` | 创建新文档（Markdown 输入） | `docs +create --as user` |
| `feishu_update_doc` | 追加或覆盖更新文档内容 | `docs +update --as user` |

### 🗂️ 云盘（6 个）

| 工具 | 功能 | lark-cli 命令 |
|------|------|--------------|
| `feishu_drive_search` | 搜索云盘文件 | `drive +search --as user` |
| `feishu_upload_file` | 上传本地文件到云盘 | `drive +upload --as user` |
| `feishu_download_file` | 下载云盘文件到本地 | `drive +download --as user` |
| `feishu_export_doc` | 导出文档为 PDF/DOCX/Markdown 等 | `drive +export --as user` |
| `feishu_create_folder` | 在云盘中创建文件夹 | `drive +create-folder --as user` |
| `feishu_list_folder` | 列出文件夹内所有文件，支持递归遍历子目录 | `drive files list --as user` |
| `feishu_add_doc_comment` | 在文档上添加评论 | `drive +add-comment --as user` |

### 🗃️ 多维表格 Base（11 个）

| 工具 | 功能 | lark-cli 命令 |
|------|------|--------------|
| `feishu_base_list_tables` | 列出 Base 中所有数据表 | `base +table-list --as user` |
| `feishu_base_list_fields` | 列出数据表的字段信息 | `base +field-list --as user` |
| `feishu_base_list_records` | 列出记录，支持过滤/排序/分页 | `base +record-list --as user` |
| `feishu_base_search_records` | 按关键词搜索记录 | `base +record-search --as user` |
| `feishu_base_get_record` | 按 ID 获取一条或多条记录详情 | `base +record-get --as user` |
| `feishu_base_create_records` | 批量创建记录（最多 200 条） | `base +record-batch-create --as user` |
| `feishu_base_update_records` | 批量更新记录（同一补丁） | `base +record-batch-update --as user` |
| `feishu_base_upsert_record` | 创建或更新单条记录 | `base +record-upsert --as user` |
| `feishu_base_delete_records` | 删除一条或多条记录 | `base +record-delete --as user` |
| `feishu_base_data_query` | 聚合分析查询（分组/统计/Top N） | `base +data-query --as user` |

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

### feishu_list_my_chats

列出当前用户加入的群聊，按活跃时间倒序，无需关键词。适合用来获取 `chat_id` 列表，再传给 `feishu_batch_chat_summary`。

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `count` | number | — | 返回数量，默认 20，最大 100 |
| `exclude_muted` | boolean | — | 排除已免打扰的群，默认 false |

### feishu_batch_chat_summary

批量并发拉取多个群的最近消息，拼装成结构化摘要文本交给 AI 总结。

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `chat_ids` | string[] | ✅ | 群聊 ID 列表，建议 5-20 个 |
| `chat_names` | object | — | `chat_id → 群名` 的映射，由 `feishu_list_my_chats` 结果提供，让摘要显示群名而非 ID |
| `count_per_chat` | number | — | 每群拉取消息条数，默认 10，最大 50 |

### feishu_search_user

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `query` | string | ✅ | 用户名字或邮箱 |

### feishu_get_thread

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `message_id` | string | ✅ | 消息 ID 或线程 ID |
| `count` | number | — | 回复数量，默认 50 |

### feishu_get_message

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `message_ids` | string | ✅ | 消息 ID，逗号分隔，最多 50 条（`om_xxx,om_yyy`） |

### feishu_create_chat

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `name` | string | — | 群名称（公开群必填，最多 60 字） |
| `user_ids` | string | — | 邀请的用户 open_id，逗号分隔（最多 50 人） |
| `description` | string | — | 群描述（最多 100 字） |
| `type` | string | — | `private`（默认）或 `public` |

### feishu_update_chat

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `chat_id` | string | ✅ | 群聊 ID（`oc_xxx`） |
| `name` | string | — | 新群名称 |
| `description` | string | — | 新群描述 |

### feishu_bookmark_message

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `message_id` | string | ✅ | 消息 ID（`om_xxx`） |

### feishu_list_bookmarks

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `page_size` | number | — | 每页数量，默认 50，最大 50 |

### feishu_download_message_resource

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `message_id` | string | ✅ | 消息 ID（`om_xxx`） |
| `file_key` | string | ✅ | 资源 key（`img_xxx` 或 `file_xxx`） |
| `type` | string | ✅ | 资源类型：`image` 或 `file` |
| `output` | string | — | 本地保存路径，默认用服务端文件名 |

### feishu_get_user

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `user_id` | string | — | 用户 open_id（`ou_xxx`），不填则查询当前登录用户自己 |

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

### feishu_update_event

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `event_id` | string | ✅ | 事件 ID |
| `summary` | string | — | 新标题 |
| `start` | string | — | 新开始时间（ISO 8601），须与 `end` 同时提供 |
| `end` | string | — | 新结束时间（ISO 8601），须与 `start` 同时提供 |
| `description` | string | — | 新描述 |
| `add_attendee_ids` | string | — | 新增参会人 ID，逗号分隔 |
| `remove_attendee_ids` | string | — | 移除参会人 ID，逗号分隔 |
| `calendar_id` | string | — | 日历 ID，默认 primary |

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

### feishu_update_doc

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `doc` | string | ✅ | 文档 URL 或 token |
| `content` | string | ✅ | 新内容（Markdown 格式） |
| `command` | string | — | `append`（追加到末尾，默认）或 `overwrite`（覆盖全文） |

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

### feishu_export_doc

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `token` | string | ✅ | 文档 token |
| `doc_type` | string | ✅ | 源文档类型：`doc` `docx` `sheet` `bitable` `slides` |
| `file_extension` | string | ✅ | 导出格式：`pdf` `docx` `xlsx` `csv` `markdown` `pptx` |
| `output_dir` | string | — | 本地输出目录，默认当前目录 |

### feishu_create_folder

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `name` | string | ✅ | 文件夹名称 |
| `folder_token` | string | — | 父文件夹 token，默认创建在根目录 |

### feishu_list_folder

列出飞书云盘指定文件夹（或根目录）下的所有文件，直接读目录树，不依赖搜索索引，可以找到从未打开过的文档和多维表格。

> ⚠️ 需要额外授权：`lark-cli auth login --scope "space:document:retrieve"`

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `folder_token` | string | — | 文件夹 token，不填则列根目录 |
| `recursive` | boolean | — | 是否递归展开子文件夹，默认 false |
| `types` | string[] | — | 只返回指定类型：`folder` `docx` `bitable` `sheet` `doc` `file`，不填返回全部 |
| `order_by` | string | — | 排序：`EditedTime`（默认）或 `CreatedTime` |

### feishu_add_doc_comment

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `doc` | string | ✅ | 文档 URL 或 token |
| `content` | string | ✅ | 评论内容（纯文本） |
| `doc_type` | string | — | 文档类型：`doc` `docx` `sheet` `slides` `file`，URL 可自动识别 |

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

### feishu_base_get_record

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `base_token` | string | ✅ | 多维表格 app_token |
| `table_id` | string | ✅ | 数据表 ID 或名称 |
| `record_ids` | string[] | ✅ | 记录 ID 列表（`rec_xxx`） |
| `fields` | string[] | — | 只返回指定字段 |

### feishu_base_upsert_record

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `base_token` | string | ✅ | 多维表格 app_token |
| `table_id` | string | ✅ | 数据表 ID 或名称 |
| `json` | string | ✅ | 字段 JSON，如 `{"任务名":"写文档","状态":"Todo"}` |
| `record_id` | string | — | 记录 ID（`rec_xxx`），有则更新，省略则新建 |

### feishu_base_delete_records

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `base_token` | string | ✅ | 多维表格 app_token |
| `table_id` | string | ✅ | 数据表 ID 或名称 |
| `record_ids` | string[] | ✅ | 要删除的记录 ID 列表（`rec_xxx`）⚠️ 不可恢复 |

### feishu_base_data_query

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `base_token` | string | ✅ | 多维表格 app_token |
| `dsl` | string | ✅ | 查询 DSL JSON，需包含 `table_id`、`dimensions` 或 `measures` |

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

**按 ID 获取消息详情**
> 帮我查一下 `om_aaa` 和 `om_bbb` 这两条消息的具体内容和表情回应

调用：`feishu_get_message` `{ message_ids: "om_aaa,om_bbb" }`

---

**创建群聊**
> 帮我建一个叫"Q3 冲刺小组"的群，把张三（`ou_aaa`）和李四（`ou_bbb`）加进去

调用：`feishu_create_chat` `{ name: "Q3 冲刺小组", user_ids: "ou_aaa,ou_bbb" }`

---

**更新群名**
> 把 `oc_xxx` 这个群的名字改成"Q4 规划小组"

调用：`feishu_update_chat` `{ chat_id: "oc_xxx", name: "Q4 规划小组" }`

---

**收藏消息**
> 帮我把 `om_xxx` 这条消息收藏起来

调用：`feishu_bookmark_message` `{ message_id: "om_xxx" }`

---

**查看收藏列表**
> 帮我看看我最近收藏了哪些消息

调用：`feishu_list_bookmarks` `{}`

---

**下载消息里的图片**
> 帮我把 `om_xxx` 消息里的图片（`img_yyy`）下载到本地

调用：`feishu_download_message_resource` `{ message_id: "om_xxx", file_key: "img_yyy", type: "image", output: "/Users/betty/Downloads/image.png" }`

---

**查当前用户信息**
> 帮我看看我的飞书账号信息

调用：`feishu_get_user` `{}`

---

**查某个同事的详细信息**
> 帮我查一下 `ou_xxx` 这个人的详细信息

调用：`feishu_get_user` `{ user_id: "ou_xxx" }`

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

**列出我加入的所有群**
> 帮我列出我加入的最近活跃的 20 个群

调用：`feishu_list_my_chats` `{ count: 20 }`

---

**查最近 20 个群的消息汇总（推荐用法）**
> 帮我总结一下最近群里都在聊什么

调用（两步）：
1. `feishu_list_my_chats` `{ count: 20 }` — 获取群列表和 chat_id
2. `feishu_batch_chat_summary` `{ chat_ids: ["oc_aaa","oc_bbb",...], chat_names: {"oc_aaa":"研发群","oc_bbb":"产品群",...}, count_per_chat: 10 }` — 并发拉取消息，AI 基于返回内容做总结

---

**只总结工作相关的群（排除免打扰）**
> 帮我看看工作群最近在讨论什么，别包括那些已静音的群

调用（两步）：
1. `feishu_list_my_chats` `{ count: 30, exclude_muted: true }`
2. `feishu_batch_chat_summary` `{ chat_ids: [...], chat_names: {...}, count_per_chat: 15 }`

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

**修改会议时间**
> 把 `ev_xxx` 这个会议往后推 1 小时，改到下午 3 点到 4 点

调用：`feishu_update_event` `{ event_id: "ev_xxx", start: "2026-06-17T15:00:00+08:00", end: "2026-06-17T16:00:00+08:00" }`

---

**给会议加人**
> 把王五（`ou_ccc`）加到 `ev_xxx` 这个会议里

调用：`feishu_update_event` `{ event_id: "ev_xxx", add_attendee_ids: "ou_ccc" }`

---

**从会议移除参会人**
> 把李四（`ou_bbb`）从 `ev_xxx` 会议里移除

调用：`feishu_update_event` `{ event_id: "ev_xxx", remove_attendee_ids: "ou_bbb" }`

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

**在文档末尾追加内容**
> 在 `doxcnXXX` 这篇文档末尾追加今天的会议决议

调用：`feishu_update_doc` `{ doc: "doxcnXXX", content: "## 会议决议\n\n1. ...\n2. ...", command: "append" }`

---

**覆盖更新文档全文**
> 把 `doxcnXXX` 这篇文档的内容替换成最新版本

调用：`feishu_update_doc` `{ doc: "doxcnXXX", content: "# 最新内容\n...", command: "overwrite" }`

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

**将文档导出为 PDF**
> 帮我把 `doxcnXXX` 这篇文档导出成 PDF，保存到桌面

调用：`feishu_export_doc` `{ token: "doxcnXXX", doc_type: "docx", file_extension: "pdf", output_dir: "/Users/betty/Desktop" }`

---

**将表格导出为 Excel**
> 把飞书表格 `shttXXX` 导出成 xlsx 文件

调用：`feishu_export_doc` `{ token: "shttXXX", doc_type: "sheet", file_extension: "xlsx" }`

---

**在云盘创建文件夹**
> 帮我在云盘根目录创建一个叫"2026 Q3 项目"的文件夹

调用：`feishu_create_folder` `{ name: "2026 Q3 项目" }`

---

**在指定位置创建子文件夹**
> 在 `fldcnXXX` 文件夹下新建一个"设计稿"子文件夹

调用：`feishu_create_folder` `{ name: "设计稿", folder_token: "fldcnXXX" }`

---

**列出根目录所有文件（含文件夹）**
> 帮我看看我的飞书云盘根目录有哪些文件和文件夹

调用：`feishu_list_folder` `{}`

---

**递归列出某个文件夹的所有内容**
> 帮我把「云事业部开发」这个文件夹（`PsT5fmbNvlpTBwdfUkGcJKRknHe`）里所有的文档和多维表格都列出来

调用：`feishu_list_folder` `{ folder_token: "PsT5fmbNvlpTBwdfUkGcJKRknHe", recursive: true }`

---

**只列出某个文件夹里的多维表格**
> 列出「工作数据汇总」文件夹下所有的多维表格

调用：`feishu_list_folder` `{ folder_token: "J2DWfch0vlQ6dqdPNOzckiHnnMh", recursive: true, types: ["bitable"] }`

---

**按创建时间列出最新的文档**
> 帮我看看「云事业部开发」文件夹里最近新建的文档

调用：`feishu_list_folder` `{ folder_token: "PsT5fmbNvlpTBwdfUkGcJKRknHe", recursive: true, types: ["docx", "doc"], order_by: "CreatedTime" }`

---

**给文档添加评论**
> 在 `doxcnXXX` 这篇文档上加一条评论：这里的数据需要核实

调用：`feishu_add_doc_comment` `{ doc: "doxcnXXX", content: "这里的数据需要核实" }`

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

**按 ID 精确获取某条记录**
> 帮我看看 `rec_aaa` 这条记录的详细内容

调用：`feishu_base_get_record` `{ base_token: "bascnXXX", table_id: "任务表", record_ids: ["rec_aaa"] }`

---

**新建单条记录**
> 在「任务表」里新建一条记录：任务名"修复登录 bug"，优先级 P0，状态"待处理"

调用：`feishu_base_upsert_record` `{ base_token: "bascnXXX", table_id: "任务表", json: "{\"任务名\":\"修复登录 bug\",\"优先级\":\"P0\",\"状态\":\"待处理\"}" }`

---

**更新单条记录的某个字段**
> 把 `rec_aaa` 的负责人改成张三（`ou_xxx`）

调用：`feishu_base_upsert_record` `{ base_token: "bascnXXX", table_id: "任务表", json: "{\"负责人\":[{\"id\":\"ou_xxx\"}]}", record_id: "rec_aaa" }`

---

**删除记录**
> 删除「任务表」里 `rec_aaa` 和 `rec_bbb` 这两条记录

调用：`feishu_base_delete_records` `{ base_token: "bascnXXX", table_id: "任务表", record_ids: ["rec_aaa", "rec_bbb"] }`

---

**聚合统计：按状态分组计数**
> 统计一下「任务表」里各个状态分别有多少条记录

调用：`feishu_base_data_query` `{ base_token: "bascnXXX", dsl: "{\"table_id\":\"tblXXX\",\"dimensions\":[{\"field\":\"状态\"}],\"measures\":[{\"field\":\"任务名\",\"func\":\"COUNT\"}]}" }`

---

**聚合统计：求某字段总和**
> 统计「销售表」各区域的销售额合计

调用：`feishu_base_data_query` `{ base_token: "bascnXXX", dsl: "{\"table_id\":\"tblXXX\",\"dimensions\":[{\"field\":\"区域\"}],\"measures\":[{\"field\":\"销售额\",\"func\":\"SUM\"}]}" }`

---

## License

MIT
