#!/usr/bin/env node
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { CallToolRequestSchema, ListToolsRequestSchema } from "@modelcontextprotocol/sdk/types.js";
import { execFile } from "child_process";
import { promisify } from "util";

const execFileAsync = promisify(execFile);
const server = new Server(
  { name: "lark-cli-mcp", version: "2.0.0" },
  { capabilities: { tools: {} } }
);

server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    // ── IM ──────────────────────────────────────────────────────────────────
    {
      name: "feishu_send_message",
      description: "以用户身份发送飞书消息到群聊或个人",
      inputSchema: {
        type: "object",
        properties: {
          chat_id: { type: "string", description: "群聊 ID（oc_xxx）" },
          user_id: { type: "string", description: "用户 open_id（ou_xxx），发私聊" },
          text: { type: "string", description: "消息内容（支持 Markdown）" }
        },
        required: ["text"]
      }
    },
    {
      name: "feishu_get_messages",
      description: "查看群聊或私聊的最近消息记录",
      inputSchema: {
        type: "object",
        properties: {
          chat_id: { type: "string", description: "群聊 ID" },
          user_id: { type: "string", description: "用户 open_id（查私聊）" },
          count: { type: "number", description: "消息数量，默认 20" },
          start_time: { type: "string", description: "起始时间" },
          end_time: { type: "string", description: "结束时间" }
        }
      }
    },
    {
      name: "feishu_reply_message",
      description: "回复某条飞书消息（支持线程回复）",
      inputSchema: {
        type: "object",
        properties: {
          message_id: { type: "string", description: "消息 ID（om_xxx）" },
          text: { type: "string", description: "回复内容" },
          in_thread: { type: "boolean", description: "是否线程回复" }
        },
        required: ["message_id", "text"]
      }
    },
    {
      name: "feishu_search_messages",
      description: "跨群搜索飞书消息",
      inputSchema: {
        type: "object",
        properties: {
          keyword: { type: "string", description: "搜索关键词" },
          chat_id: { type: "string", description: "限定群（可选）" },
          start_time: { type: "string", description: "起始时间" },
          end_time: { type: "string", description: "结束时间" }
        },
        required: ["keyword"]
      }
    },
    {
      name: "feishu_list_chats",
      description: "搜索飞书群聊列表（需要关键词）",
      inputSchema: {
        type: "object",
        properties: {
          keyword: { type: "string", description: "搜索关键词（可选）" }
        }
      }
    },
    {
      name: "feishu_list_my_chats",
      description: "列出我加入的群聊（无需关键词，按活跃时间排序），用于获取 chat_id 列表",
      inputSchema: {
        type: "object",
        properties: {
          count: { type: "number", description: "返回数量，默认 20，最大 100" },
          exclude_muted: { type: "boolean", description: "是否排除已免打扰的群，默认 false" }
        }
      }
    },
    {
      name: "feishu_batch_chat_summary",
      description: "批量拉取多个群聊的最近消息并汇总，适合「帮我总结最近群消息」的场景。先用 feishu_list_my_chats 获取群列表，再传入 chat_ids 调用本工具",
      inputSchema: {
        type: "object",
        properties: {
          chat_ids: {
            type: "array",
            items: { type: "string" },
            description: "群聊 ID 列表（oc_xxx），建议 5-20 个"
          },
          chat_names: {
            type: "object",
            description: "可选，chat_id 到群名的映射，如 {\"oc_xxx\": \"研发群\"}，由 feishu_list_my_chats 结果提供，用于让摘要显示群名而非 ID"
          },
          count_per_chat: { type: "number", description: "每个群拉取的消息条数，默认 10，最大 50" }
        },
        required: ["chat_ids"]
      }
    },
    {
      name: "feishu_search_user",
      description: "按名字/邮箱搜索飞书用户",
      inputSchema: {
        type: "object",
        properties: {
          query: { type: "string", description: "用户名字或邮箱" }
        },
        required: ["query"]
      }
    },
    {
      name: "feishu_get_thread",
      description: "查看某条消息的完整线程讨论",
      inputSchema: {
        type: "object",
        properties: {
          message_id: { type: "string", description: "消息 ID 或线程 ID" },
          count: { type: "number", description: "回复数量，默认 50" }
        },
        required: ["message_id"]
      }
    },
    {
      name: "feishu_get_message",
      description: "按消息 ID 批量获取消息详情（含表情回应）",
      inputSchema: {
        type: "object",
        properties: {
          message_ids: { type: "string", description: "消息 ID，逗号分隔，最多 50 条（om_xxx,om_yyy）" }
        },
        required: ["message_ids"]
      }
    },
    {
      name: "feishu_create_chat",
      description: "创建飞书群聊，可邀请成员",
      inputSchema: {
        type: "object",
        properties: {
          name: { type: "string", description: "群名称（公开群必填，最多 60 字）" },
          user_ids: { type: "string", description: "邀请的用户 open_id，逗号分隔（最多 50 人）" },
          description: { type: "string", description: "群描述（最多 100 字）" },
          type: { type: "string", enum: ["private", "public"], description: "群类型，默认 private" }
        }
      }
    },
    {
      name: "feishu_update_chat",
      description: "更新群聊的名称或描述",
      inputSchema: {
        type: "object",
        properties: {
          chat_id: { type: "string", description: "群聊 ID（oc_xxx）" },
          name: { type: "string", description: "新群名称" },
          description: { type: "string", description: "新群描述" }
        },
        required: ["chat_id"]
      }
    },
    {
      name: "feishu_bookmark_message",
      description: "收藏一条飞书消息",
      inputSchema: {
        type: "object",
        properties: {
          message_id: { type: "string", description: "消息 ID（om_xxx）" }
        },
        required: ["message_id"]
      }
    },
    {
      name: "feishu_list_bookmarks",
      description: "查看我的飞书消息收藏列表",
      inputSchema: {
        type: "object",
        properties: {
          page_size: { type: "number", description: "每页数量，默认 50，最大 50" }
        }
      }
    },
    {
      name: "feishu_download_message_resource",
      description: "下载消息中的图片或文件到本地",
      inputSchema: {
        type: "object",
        properties: {
          message_id: { type: "string", description: "消息 ID（om_xxx）" },
          file_key: { type: "string", description: "资源 key（img_xxx 或 file_xxx）" },
          type: { type: "string", enum: ["image", "file"], description: "资源类型" },
          output: { type: "string", description: "本地保存路径（可选）" }
        },
        required: ["message_id", "file_key", "type"]
      }
    },
    {
      name: "feishu_get_user",
      description: "获取飞书用户详细信息，不填 user_id 则查当前用户自己",
      inputSchema: {
        type: "object",
        properties: {
          user_id: { type: "string", description: "用户 open_id（ou_xxx），不填则查自己" }
        }
      }
    },
    // ── 日历 ────────────────────────────────────────────────────────────────
    {
      name: "feishu_get_calendar",
      description: "查看飞书日历日程，默认今天，可指定起止时间",
      inputSchema: {
        type: "object",
        properties: {
          start: { type: "string", description: "起始时间（ISO 8601），默认今天开始" },
          end: { type: "string", description: "结束时间（ISO 8601），默认当天结束" },
          calendar_id: { type: "string", description: "日历 ID，默认 primary" }
        }
      }
    },
    {
      name: "feishu_create_event",
      description: "在飞书日历中创建会议/日程，可邀请参会人",
      inputSchema: {
        type: "object",
        properties: {
          summary: { type: "string", description: "事件标题" },
          start: { type: "string", description: "开始时间（ISO 8601）" },
          end: { type: "string", description: "结束时间（ISO 8601）" },
          description: { type: "string", description: "事件描述" },
          attendee_ids: { type: "string", description: "参会人 ID，逗号分隔（支持 ou_、oc_、omm_）" },
          calendar_id: { type: "string", description: "日历 ID，默认 primary" }
        },
        required: ["summary", "start", "end"]
      }
    },
    {
      name: "feishu_rsvp_event",
      description: "回复飞书日历会议邀请（接受/拒绝/暂定）",
      inputSchema: {
        type: "object",
        properties: {
          event_id: { type: "string", description: "事件 ID" },
          status: { type: "string", enum: ["accept", "decline", "tentative"], description: "回复状态" },
          calendar_id: { type: "string", description: "日历 ID，默认 primary" }
        },
        required: ["event_id", "status"]
      }
    },
    {
      name: "feishu_find_meeting_room",
      description: "查找指定时间段内可用的会议室",
      inputSchema: {
        type: "object",
        properties: {
          slot: { type: "string", description: "时间段，格式 start~end（ISO 8601），例如 2026-06-17T10:00:00+08:00~2026-06-17T11:00:00+08:00" },
          min_capacity: { type: "number", description: "最小容纳人数" },
          max_capacity: { type: "number", description: "最大容纳人数" },
          building: { type: "string", description: "楼栋名称筛选" },
          floor: { type: "string", description: "楼层筛选，例如 F2" },
          attendee_ids: { type: "string", description: "参会人 ID，逗号分隔" }
        },
        required: ["slot"]
      }
    },
    {
      name: "feishu_freebusy",
      description: "查询用户的空闲/忙碌状态",
      inputSchema: {
        type: "object",
        properties: {
          user_id: { type: "string", description: "目标用户 open_id（ou_xxx），默认当前用户" },
          start: { type: "string", description: "起始时间（ISO 8601），默认今天" },
          end: { type: "string", description: "结束时间（ISO 8601），默认当天结束" }
        }
      }
    },
    {
      name: "feishu_update_event",
      description: "更新日历事件的标题、时间或参会人（增量增减）",
      inputSchema: {
        type: "object",
        properties: {
          event_id: { type: "string", description: "事件 ID" },
          summary: { type: "string", description: "新标题" },
          start: { type: "string", description: "新开始时间（ISO 8601），须与 end 同时提供" },
          end: { type: "string", description: "新结束时间（ISO 8601），须与 start 同时提供" },
          description: { type: "string", description: "新描述" },
          add_attendee_ids: { type: "string", description: "新增参会人 ID，逗号分隔" },
          remove_attendee_ids: { type: "string", description: "移除参会人 ID，逗号分隔" },
          calendar_id: { type: "string", description: "日历 ID，默认 primary" }
        },
        required: ["event_id"]
      }
    },
    // ── 文档 ────────────────────────────────────────────────────────────────
    {
      name: "feishu_search_docs",
      description: "搜索飞书文档、Wiki、表格等文件",
      inputSchema: {
        type: "object",
        properties: {
          query: { type: "string", description: "搜索关键词" },
          doc_types: { type: "string", description: "文件类型，逗号分隔：doc,sheet,bitable,mindnote,file,wiki,docx,slides" },
          mine: { type: "boolean", description: "只看自己拥有的文档" },
          page_size: { type: "number", description: "返回数量，最大 20，默认 15" }
        },
        required: ["query"]
      }
    },
    {
      name: "feishu_fetch_doc",
      description: "读取飞书文档内容（支持 URL 或 token）",
      inputSchema: {
        type: "object",
        properties: {
          doc: { type: "string", description: "文档 URL 或 token" },
          scope: { type: "string", enum: ["full", "outline", "keyword"], description: "读取范围：full 全文、outline 大纲、keyword 关键词搜索，默认 full" },
          keyword: { type: "string", description: "关键词（scope=keyword 时必填）" },
          doc_format: { type: "string", enum: ["xml", "markdown"], description: "输出格式，默认 markdown" }
        },
        required: ["doc"]
      }
    },
    {
      name: "feishu_create_doc",
      description: "在飞书云盘中创建新文档",
      inputSchema: {
        type: "object",
        properties: {
          content: { type: "string", description: "文档正文（Markdown 格式）" },
          parent_token: { type: "string", description: "父文件夹 token 或 Wiki 节点 token（可选）" }
        },
        required: ["content"]
      }
    },
    {
      name: "feishu_update_doc",
      description: "更新飞书文档内容（追加或覆盖，使用 Markdown）",
      inputSchema: {
        type: "object",
        properties: {
          doc: { type: "string", description: "文档 URL 或 token" },
          content: { type: "string", description: "新内容（Markdown 格式）" },
          command: { type: "string", enum: ["append", "overwrite"], description: "操作类型：append 追加到末尾，overwrite 覆盖全文，默认 append" }
        },
        required: ["doc", "content"]
      }
    },
    // ── 云盘 ────────────────────────────────────────────────────────────────
    {
      name: "feishu_drive_search",
      description: "搜索飞书云盘文件，支持按类型、时间过滤",
      inputSchema: {
        type: "object",
        properties: {
          query: { type: "string", description: "搜索关键词" },
          doc_types: { type: "string", description: "文件类型，逗号分隔：doc,sheet,bitable,file,wiki,docx,slides" },
          mine: { type: "boolean", description: "只看自己拥有的文件" },
          created_since: { type: "string", description: "创建时间起点（如 7d、2026-01-01）" }
        },
        required: ["query"]
      }
    },
    {
      name: "feishu_upload_file",
      description: "上传本地文件到飞书云盘",
      inputSchema: {
        type: "object",
        properties: {
          file: { type: "string", description: "本地文件路径" },
          folder_token: { type: "string", description: "目标文件夹 token（可选，默认上传到根目录）" },
          name: { type: "string", description: "上传后文件名（可选，默认用本地文件名）" }
        },
        required: ["file"]
      }
    },
    {
      name: "feishu_download_file",
      description: "从飞书云盘下载文件到本地",
      inputSchema: {
        type: "object",
        properties: {
          file_token: { type: "string", description: "文件 token" },
          output: { type: "string", description: "本地保存路径" }
        },
        required: ["file_token", "output"]
      }
    },
    {
      name: "feishu_export_doc",
      description: "将飞书文档/表格/多维表格导出为本地文件（PDF、DOCX、XLSX、Markdown 等）",
      inputSchema: {
        type: "object",
        properties: {
          token: { type: "string", description: "文档 token" },
          doc_type: { type: "string", enum: ["doc","docx","sheet","bitable","slides"], description: "源文档类型" },
          file_extension: { type: "string", enum: ["pdf","docx","xlsx","csv","markdown","pptx"], description: "导出格式" },
          output_dir: { type: "string", description: "本地输出目录，默认当前目录" }
        },
        required: ["token", "doc_type", "file_extension"]
      }
    },
    {
      name: "feishu_create_folder",
      description: "在飞书云盘中创建文件夹",
      inputSchema: {
        type: "object",
        properties: {
          name: { type: "string", description: "文件夹名称" },
          folder_token: { type: "string", description: "父文件夹 token，默认创建在根目录" }
        },
        required: ["name"]
      }
    },
    {
      name: "feishu_list_folder",
      description: "列出飞书云盘某个文件夹下的所有文件（文档/多维表格/子文件夹等），支持递归遍历子目录。不填 folder_token 则列出根目录。用于找到搜索索引覆盖不到的文件",
      inputSchema: {
        type: "object",
        properties: {
          folder_token: { type: "string", description: "文件夹 token，不填则列根目录" },
          recursive: { type: "boolean", description: "是否递归展开子文件夹，默认 false" },
          types: {
            type: "array",
            items: { type: "string" },
            description: "只返回指定类型，可选值：folder / docx / bitable / sheet / doc / file。不填则返回全部"
          },
          order_by: { type: "string", enum: ["EditedTime", "CreatedTime"], description: "排序方式，默认 EditedTime（最近编辑）" }
        }
      }
    },
    {
      name: "feishu_add_doc_comment",
      description: "在飞书文档上添加评论",
      inputSchema: {
        type: "object",
        properties: {
          doc: { type: "string", description: "文档 URL 或 token" },
          content: { type: "string", description: "评论内容（纯文本）" },
          doc_type: { type: "string", enum: ["doc","docx","sheet","slides","file"], description: "文档类型，URL 可自动识别" }
        },
        required: ["doc", "content"]
      }
    },
    // ── 多维表格 Base ────────────────────────────────────────────────────────
    {
      name: "feishu_base_list_tables",
      description: "列出多维表格（Base）中的所有数据表",
      inputSchema: {
        type: "object",
        properties: {
          base_token: { type: "string", description: "多维表格 app_token" }
        },
        required: ["base_token"]
      }
    },
    {
      name: "feishu_base_list_fields",
      description: "列出多维表格某张表的字段信息",
      inputSchema: {
        type: "object",
        properties: {
          base_token: { type: "string", description: "多维表格 app_token" },
          table_id: { type: "string", description: "数据表 ID 或名称" }
        },
        required: ["base_token", "table_id"]
      }
    },
    {
      name: "feishu_base_list_records",
      description: "列出多维表格数据表中的记录，支持过滤和排序",
      inputSchema: {
        type: "object",
        properties: {
          base_token: { type: "string", description: "多维表格 app_token" },
          table_id: { type: "string", description: "数据表 ID 或名称" },
          filter_json: { type: "string", description: '过滤条件 JSON，如 {"logic":"and","conditions":[["Status","==","Todo"]]}' },
          sort_json: { type: "string", description: '排序 JSON，如 [{"field":"Updated","desc":true}]' },
          fields: { type: "array", items: { type: "string" }, description: "只返回指定字段（字段名列表）" },
          limit: { type: "number", description: "返回数量，最大 200，默认 100" },
          offset: { type: "number", description: "分页偏移，默认 0" }
        },
        required: ["base_token", "table_id"]
      }
    },
    {
      name: "feishu_base_search_records",
      description: "在多维表格中按关键词搜索记录",
      inputSchema: {
        type: "object",
        properties: {
          base_token: { type: "string", description: "多维表格 app_token" },
          table_id: { type: "string", description: "数据表 ID 或名称" },
          keyword: { type: "string", description: "搜索关键词" },
          search_fields: { type: "array", items: { type: "string" }, description: "在哪些字段中搜索（字段名列表）" },
          fields: { type: "array", items: { type: "string" }, description: "只返回指定字段" },
          limit: { type: "number", description: "返回数量，默认 10，最大 200" }
        },
        required: ["base_token", "table_id", "keyword", "search_fields"]
      }
    },
    {
      name: "feishu_base_create_records",
      description: "在多维表格中批量创建记录（最多 200 条）",
      inputSchema: {
        type: "object",
        properties: {
          base_token: { type: "string", description: "多维表格 app_token" },
          table_id: { type: "string", description: "数据表 ID 或名称" },
          json: { type: "string", description: '批量创建 JSON，格式 {"fields":["Name","Status"],"rows":[["Task A","Todo"]]}' }
        },
        required: ["base_token", "table_id", "json"]
      }
    },
    {
      name: "feishu_base_update_records",
      description: "在多维表格中批量更新记录（同一 patch 应用于所有目标记录）",
      inputSchema: {
        type: "object",
        properties: {
          base_token: { type: "string", description: "多维表格 app_token" },
          table_id: { type: "string", description: "数据表 ID 或名称" },
          json: { type: "string", description: '批量更新 JSON，格式 {"record_id_list":["rec_xxx"],"patch":{"Status":"Done"}}' }
        },
        required: ["base_token", "table_id", "json"]
      }
    },
    {
      name: "feishu_base_get_record",
      description: "按记录 ID 获取多维表格中的一条或多条记录详情",
      inputSchema: {
        type: "object",
        properties: {
          base_token: { type: "string", description: "多维表格 app_token" },
          table_id: { type: "string", description: "数据表 ID 或名称" },
          record_ids: { type: "array", items: { type: "string" }, description: "记录 ID 列表（rec_xxx）" },
          fields: { type: "array", items: { type: "string" }, description: "只返回指定字段" }
        },
        required: ["base_token", "table_id", "record_ids"]
      }
    },
    {
      name: "feishu_base_upsert_record",
      description: "创建或更新多维表格中的单条记录。有 record_id 则更新，否则新建",
      inputSchema: {
        type: "object",
        properties: {
          base_token: { type: "string", description: "多维表格 app_token" },
          table_id: { type: "string", description: "数据表 ID 或名称" },
          json: { type: "string", description: '字段 JSON，如 {"任务名":"写文档","状态":"Todo"}' },
          record_id: { type: "string", description: "记录 ID（rec_xxx），有则更新，省略则新建" }
        },
        required: ["base_token", "table_id", "json"]
      }
    },
    {
      name: "feishu_base_delete_records",
      description: "删除多维表格中的一条或多条记录（不可恢复，请谨慎）",
      inputSchema: {
        type: "object",
        properties: {
          base_token: { type: "string", description: "多维表格 app_token" },
          table_id: { type: "string", description: "数据表 ID 或名称" },
          record_ids: { type: "array", items: { type: "string" }, description: "要删除的记录 ID 列表（rec_xxx）" }
        },
        required: ["base_token", "table_id", "record_ids"]
      }
    },
    {
      name: "feishu_base_data_query",
      description: "对多维表格做聚合分析查询（分组统计、求和、Top N 等），使用 JSON DSL",
      inputSchema: {
        type: "object",
        properties: {
          base_token: { type: "string", description: "多维表格 app_token" },
          dsl: { type: "string", description: '查询 DSL JSON，如 {"table_id":"tblXXX","dimensions":[{"field":"状态"}],"measures":[{"field":"任务名","func":"COUNT"}]}' }
        },
        required: ["base_token", "dsl"]
      }
    }
  ]
}));

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;
  try {
    switch (name) {
      // ── IM ────────────────────────────────────────────────────────────────
      case "feishu_send_message": {
        const { chat_id, user_id, text } = args;
        if (!chat_id && !user_id) return error("需要 chat_id 或 user_id");
        const cmd = ["im", "+messages-send", "--as", "user", "--text", text];
        if (chat_id) cmd.push("--chat-id", chat_id);
        else cmd.push("--user-id", user_id);
        return await run(cmd);
      }
      case "feishu_get_messages": {
        const { chat_id, user_id, count, start_time, end_time } = args || {};
        if (!chat_id && !user_id) return error("需要 chat_id 或 user_id");
        const cmd = ["im", "+chat-messages-list", "--as", "user"];
        if (chat_id) cmd.push("--chat-id", chat_id);
        else cmd.push("--user-id", user_id);
        if (count) cmd.push("--page-size", String(count));
        if (start_time) cmd.push("--start-time", start_time);
        if (end_time) cmd.push("--end-time", end_time);
        return await run(cmd);
      }
      case "feishu_reply_message": {
        const { message_id, text, in_thread } = args;
        const cmd = ["im", "+messages-reply", "--as", "user",
                     "--message-id", message_id, "--text", text];
        if (in_thread === true) cmd.push("--reply-in-thread");
        return await run(cmd);
      }
      case "feishu_search_messages": {
        const { keyword, chat_id, start_time, end_time } = args;
        const cmd = ["im", "+messages-search", "--as", "user", "--query", keyword];
        if (chat_id) cmd.push("--chat-id", chat_id);
        if (start_time) cmd.push("--start-time", start_time);
        if (end_time) cmd.push("--end-time", end_time);
        return await run(cmd);
      }
      case "feishu_list_chats": {
        const { keyword } = args || {};
        const cmd = ["im", "+chat-search", "--as", "user"];
        if (keyword) cmd.push("--query", keyword);
        return await run(cmd);
      }
      case "feishu_list_my_chats": {
        const { count, exclude_muted } = args || {};
        const cmd = ["im", "+chat-list", "--as", "user",
                     "--sort", "active_time",
                     "--page-size", String(Math.min(count || 20, 100)),
                     "--format", "json"];
        if (exclude_muted) cmd.push("--exclude-muted");
        return await run(cmd);
      }
      case "feishu_batch_chat_summary": {
        const { chat_ids, chat_names, count_per_chat } = args;
        const perChat = Math.min(count_per_chat || 10, 50);

        // 并发拉取所有群的消息
        const results = await Promise.allSettled(
          chat_ids.map(async (chat_id) => {
            const { stdout } = await execFileAsync(
              "lark-cli",
              ["im", "+chat-messages-list", "--as", "user",
               "--chat-id", chat_id,
               "--page-size", String(perChat),
               "--format", "json"],
              { timeout: 30000, maxBuffer: 1024 * 1024 * 2 }
            );
            const data = JSON.parse(stdout);
            const messages = data?.data?.messages || [];
            return { chat_id, messages };
          })
        );

        // 组装摘要文本
        const lines = [];
        for (const r of results) {
          if (r.status === "rejected") {
            lines.push(`[ERROR] ${r.reason?.message || "unknown"}\n`);
            continue;
          }
          const { chat_id, messages } = r.value;
          const chatLabel = (chat_names?.[chat_id]) ? `${chat_names[chat_id]} (${chat_id})` : chat_id;
          if (messages.length === 0) {
            lines.push(`## ${chatLabel}\n（暂无消息）\n`);
            continue;
          }
          lines.push(`## ${chatLabel}（最近 ${messages.length} 条）`);
          for (const msg of messages) {
            const sender = msg.sender?.name || msg.sender?.id || "未知";
            const time = msg.create_time || "";
            // 去掉消息里的 HTML/XML 标签，保留纯文本
            const text = (msg.content || "")
              .replace(/<[^>]+>/g, "")
              .replace(/\s+/g, " ")
              .trim()
              .slice(0, 200);
            lines.push(`- [${time}] ${sender}: ${text}`);
          }
          lines.push("");
        }

        return { content: [{ type: "text", text: lines.join("\n") }] };
      }
      case "feishu_search_user": {
        const { query } = args;
        return await run(["contact", "+search-user", "--query", query]);
      }
      case "feishu_get_thread": {
        const { message_id, count } = args;
        const cmd = ["im", "+threads-messages-list", "--as", "user",
                     "--thread", message_id];
        if (count) cmd.push("--page-size", String(count));
        return await run(cmd);
      }
      case "feishu_get_message": {
        const { message_ids } = args;
        return await run(["im", "+messages-mget", "--as", "user",
                          "--message-ids", message_ids]);
      }
      case "feishu_create_chat": {
        const { name, user_ids, description, type } = args || {};
        const cmd = ["im", "+chat-create", "--as", "user"];
        if (name) cmd.push("--name", name);
        if (user_ids) cmd.push("--users", user_ids);
        if (description) cmd.push("--description", description);
        if (type) cmd.push("--type", type);
        return await run(cmd);
      }
      case "feishu_update_chat": {
        const { chat_id, name, description } = args;
        if (!name && !description) return error("需要提供 name 或 description");
        const cmd = ["im", "+chat-update", "--as", "user", "--chat-id", chat_id];
        if (name) cmd.push("--name", name);
        if (description) cmd.push("--description", description);
        return await run(cmd);
      }
      case "feishu_bookmark_message": {
        const { message_id } = args;
        return await run(["im", "+flag-create", "--as", "user",
                          "--message-id", message_id]);
      }
      case "feishu_list_bookmarks": {
        const { page_size } = args || {};
        const cmd = ["im", "+flag-list", "--as", "user"];
        if (page_size) cmd.push("--page-size", String(page_size));
        return await run(cmd);
      }
      case "feishu_download_message_resource": {
        const { message_id, file_key, type, output } = args;
        const cmd = ["im", "+messages-resources-download", "--as", "user",
                     "--message-id", message_id, "--file-key", file_key,
                     "--type", type];
        if (output) cmd.push("--output", output);
        return await run(cmd);
      }
      case "feishu_get_user": {
        const { user_id } = args || {};
        const cmd = ["contact", "+get-user", "--as", "user"];
        if (user_id) cmd.push("--user-id", user_id);
        return await run(cmd);
      }
      // ── 日历 ──────────────────────────────────────────────────────────────
      case "feishu_get_calendar": {
        const { start, end, calendar_id } = args || {};
        const cmd = ["calendar", "+agenda", "--as", "user"];
        if (start) cmd.push("--start", start);
        if (end) cmd.push("--end", end);
        if (calendar_id) cmd.push("--calendar-id", calendar_id);
        return await run(cmd);
      }
      case "feishu_create_event": {
        const { summary, start, end, description, attendee_ids, calendar_id } = args;
        const cmd = ["calendar", "+create", "--as", "user",
                     "--summary", summary, "--start", start, "--end", end];
        if (description) cmd.push("--description", description);
        if (attendee_ids) cmd.push("--attendee-ids", attendee_ids);
        if (calendar_id) cmd.push("--calendar-id", calendar_id);
        return await run(cmd);
      }
      case "feishu_rsvp_event": {
        const { event_id, status, calendar_id } = args;
        const cmd = ["calendar", "+rsvp", "--as", "user",
                     "--event-id", event_id, "--rsvp-status", status];
        if (calendar_id) cmd.push("--calendar-id", calendar_id);
        return await run(cmd);
      }
      case "feishu_find_meeting_room": {
        const { slot, min_capacity, max_capacity, building, floor, attendee_ids } = args;
        const cmd = ["calendar", "+room-find", "--as", "user", "--slot", slot];
        if (min_capacity) cmd.push("--min-capacity", String(min_capacity));
        if (max_capacity) cmd.push("--max-capacity", String(max_capacity));
        if (building) cmd.push("--building", building);
        if (floor) cmd.push("--floor", floor);
        if (attendee_ids) cmd.push("--attendee-ids", attendee_ids);
        return await run(cmd);
      }
      case "feishu_freebusy": {
        const { user_id, start, end } = args || {};
        const cmd = ["calendar", "+freebusy", "--as", "user"];
        if (user_id) cmd.push("--user-id", user_id);
        if (start) cmd.push("--start", start);
        if (end) cmd.push("--end", end);
        return await run(cmd);
      }
      case "feishu_update_event": {
        const { event_id, summary, start, end, description,
                add_attendee_ids, remove_attendee_ids, calendar_id } = args;
        const cmd = ["calendar", "+update", "--as", "user", "--event-id", event_id];
        if (summary) cmd.push("--summary", summary);
        if (start) cmd.push("--start", start);
        if (end) cmd.push("--end", end);
        if (description) cmd.push("--description", description);
        if (add_attendee_ids) cmd.push("--add-attendee-ids", add_attendee_ids);
        if (remove_attendee_ids) cmd.push("--remove-attendee-ids", remove_attendee_ids);
        if (calendar_id) cmd.push("--calendar-id", calendar_id);
        return await run(cmd);
      }
      // ── 文档 ──────────────────────────────────────────────────────────────
      case "feishu_search_docs": {
        const { query, doc_types, mine, page_size } = args;
        const cmd = ["docs", "+search", "--as", "user", "--query", query];
        if (doc_types) cmd.push("--doc-types", doc_types);  // note: drive +search uses --doc-types too
        if (mine) cmd.push("--mine");
        if (page_size) cmd.push("--page-size", String(page_size));
        return await run(cmd);
      }
      case "feishu_fetch_doc": {
        const { doc, scope, keyword, doc_format } = args;
        const cmd = ["docs", "+fetch", "--as", "user", "--doc", doc,
                     "--doc-format", doc_format || "markdown"];
        if (scope) cmd.push("--scope", scope);
        if (keyword) cmd.push("--keyword", keyword);
        return await run(cmd);
      }
      case "feishu_create_doc": {
        const { content, parent_token } = args;
        const cmd = ["docs", "+create", "--as", "user",
                     "--doc-format", "markdown", "--content", content];
        if (parent_token) cmd.push("--parent-token", parent_token);
        return await run(cmd);
      }
      case "feishu_update_doc": {
        const { doc, content, command } = args;
        return await run(["docs", "+update", "--as", "user",
                          "--doc", doc,
                          "--command", command || "append",
                          "--doc-format", "markdown",
                          "--content", content]);
      }
      // ── 云盘 ──────────────────────────────────────────────────────────────
      case "feishu_drive_search": {
        const { query, doc_types, mine, created_since } = args;
        const cmd = ["drive", "+search", "--as", "user", "--query", query];
        if (doc_types) cmd.push("--doc-types", doc_types);
        if (mine) cmd.push("--mine");
        if (created_since) cmd.push("--created-since", created_since);
        return await run(cmd);
      }
      case "feishu_upload_file": {
        const { file, folder_token, name } = args;
        const cmd = ["drive", "+upload", "--as", "user", "--file", file];
        if (folder_token) cmd.push("--folder-token", folder_token);
        if (name) cmd.push("--name", name);
        return await run(cmd);
      }
      case "feishu_download_file": {
        const { file_token, output } = args;
        return await run(["drive", "+download", "--as", "user",
                          "--file-token", file_token, "--output", output]);
      }
      case "feishu_export_doc": {
        const { token, doc_type, file_extension, output_dir } = args;
        const cmd = ["drive", "+export", "--as", "user",
                     "--token", token,
                     "--doc-type", doc_type,
                     "--file-extension", file_extension];
        if (output_dir) cmd.push("--output-dir", output_dir);
        return await run(cmd);
      }
      case "feishu_create_folder": {
        const { name, folder_token } = args;
        const cmd = ["drive", "+create-folder", "--as", "user", "--name", name];
        if (folder_token) cmd.push("--folder-token", folder_token);
        return await run(cmd);
      }
      case "feishu_list_folder": {
        const { folder_token, recursive, types, order_by } = args || {};
        const typeFilter = types && types.length > 0 ? new Set(types.map(t => t.toLowerCase())) : null;

        // 递归列出文件夹，返回扁平列表
        async function listFolder(token, depth, path) {
          const cmd = ["drive", "files", "list", "--as", "user",
                       "--order-by", order_by || "EditedTime",
                       "--direction", "DESC",
                       "--format", "json"];
          if (token) cmd.push("--folder-token", token);

          const { stdout } = await execFileAsync("lark-cli", cmd, {
            timeout: 30000, maxBuffer: 1024 * 1024 * 2
          });

          // files list 返回 {code,data:{files:[]}} 而非 {ok,data}
          let parsed;
          try { parsed = JSON.parse(stdout); } catch { return []; }
          const files = parsed?.data?.files || [];

          const items = [];
          for (const f of files) {
            const itemPath = path ? `${path} / ${f.name || "(无标题)"}` : (f.name || "(无标题)");
            const entry = {
              type: f.type,
              name: f.name || "(无标题)",
              token: f.token,
              url: f.url,
              modified_time: f.modified_time
                ? new Date(parseInt(f.modified_time) * 1000).toISOString().slice(0, 16).replace("T", " ")
                : "",
              path: itemPath,
              depth
            };

            // 先递归子文件夹（不受 typeFilter 影响，确保遍历完整）
            if (f.type === "folder" && recursive) {
              const children = await listFolder(f.token, depth + 1, itemPath);
              // 文件夹本身是否加入结果
              if (!typeFilter || typeFilter.has("folder")) items.push(entry);
              items.push(...children);
            } else {
              if (!typeFilter || typeFilter.has(f.type.toLowerCase())) items.push(entry);
            }
          }
          return items;
        }

        let allItems;
        try {
          allItems = await listFolder(folder_token || null, 0, "");
        } catch (e) {
          return error(`列目录失败: ${e.message}`);
        }

        if (allItems.length === 0) {
          return { content: [{ type: "text", text: "该文件夹为空，或没有符合条件的文件。" }] };
        }

        // 格式化输出
        const lines = [`共找到 ${allItems.length} 个文件：\n`];
        for (const item of allItems) {
          const indent = "  ".repeat(item.depth);
          const typeIcon = { folder: "📁", docx: "📝", bitable: "🗃️", sheet: "📊", doc: "📄", file: "📎" }[item.type] || "📄";
          lines.push(`${indent}${typeIcon} ${item.name}`);
          lines.push(`${indent}   类型: ${item.type}  修改: ${item.modified_time}`);
          lines.push(`${indent}   token: ${item.token}`);
          lines.push(`${indent}   url: ${item.url}`);
          if (item.depth > 0) lines.push(`${indent}   路径: ${item.path}`);
          lines.push("");
        }

        return { content: [{ type: "text", text: lines.join("\n") }] };
      }
      case "feishu_add_doc_comment": {
        const { doc, content, doc_type } = args;
        const cmd = ["drive", "+add-comment", "--as", "user",
                     "--doc", doc, "--content", content,
                     "--full-comment"];
        if (doc_type) cmd.push("--type", doc_type);
        return await run(cmd);
      }
      // ── 多维表格 Base ──────────────────────────────────────────────────────
      case "feishu_base_list_tables": {
        const { base_token } = args;
        return await run(["base", "+table-list", "--as", "user",
                          "--base-token", base_token]);
      }
      case "feishu_base_list_fields": {
        const { base_token, table_id } = args;
        return await run(["base", "+field-list", "--as", "user",
                          "--base-token", base_token, "--table-id", table_id]);
      }
      case "feishu_base_list_records": {
        const { base_token, table_id, filter_json, sort_json, fields, limit, offset } = args;
        const cmd = ["base", "+record-list", "--as", "user",
                     "--base-token", base_token, "--table-id", table_id,
                     "--format", "markdown"];
        if (filter_json) cmd.push("--filter-json", filter_json);
        if (sort_json) cmd.push("--sort-json", sort_json);
        if (fields) for (const f of fields) cmd.push("--field-id", f);
        if (limit) cmd.push("--limit", String(limit));
        if (offset) cmd.push("--offset", String(offset));
        return await run(cmd);
      }
      case "feishu_base_search_records": {
        const { base_token, table_id, keyword, search_fields, fields, limit } = args;
        const cmd = ["base", "+record-search", "--as", "user",
                     "--base-token", base_token, "--table-id", table_id,
                     "--keyword", keyword, "--format", "markdown"];
        for (const f of search_fields) cmd.push("--search-field", f);
        if (fields) for (const f of fields) cmd.push("--field-id", f);
        if (limit) cmd.push("--limit", String(limit));
        return await run(cmd);
      }
      case "feishu_base_create_records": {
        const { base_token, table_id, json } = args;
        return await run(["base", "+record-batch-create", "--as", "user",
                          "--base-token", base_token, "--table-id", table_id,
                          "--json", json]);
      }
      case "feishu_base_update_records": {
        const { base_token, table_id, json } = args;
        return await run(["base", "+record-batch-update", "--as", "user",
                          "--base-token", base_token, "--table-id", table_id,
                          "--json", json]);
      }
      case "feishu_base_get_record": {
        const { base_token, table_id, record_ids, fields } = args;
        const cmd = ["base", "+record-get", "--as", "user",
                     "--base-token", base_token, "--table-id", table_id,
                     "--format", "markdown"];
        for (const id of record_ids) cmd.push("--record-id", id);
        if (fields) for (const f of fields) cmd.push("--field-id", f);
        return await run(cmd);
      }
      case "feishu_base_upsert_record": {
        const { base_token, table_id, json, record_id } = args;
        const cmd = ["base", "+record-upsert", "--as", "user",
                     "--base-token", base_token, "--table-id", table_id,
                     "--json", json];
        if (record_id) cmd.push("--record-id", record_id);
        return await run(cmd);
      }
      case "feishu_base_delete_records": {
        const { base_token, table_id, record_ids } = args;
        const cmd = ["base", "+record-delete", "--as", "user",
                     "--base-token", base_token, "--table-id", table_id,
                     "--yes"];
        for (const id of record_ids) cmd.push("--record-id", id);
        return await run(cmd);
      }
      case "feishu_base_data_query": {
        const { base_token, dsl } = args;
        return await run(["base", "+data-query", "--as", "user",
                          "--base-token", base_token, "--dsl", dsl]);
      }
      default: return error(`未知工具: ${name}`);
    }
  } catch (err) {
    return error(`执行失败: ${err.message}\n${err.stderr || ""}`);
  }
});

async function run(cmdArgs) {
  const { stdout, stderr } = await execFileAsync("lark-cli", cmdArgs, {
    timeout: 60000, maxBuffer: 1024 * 1024 * 5
  });
  return { content: [{ type: "text", text: stdout || stderr }] };
}

function error(msg) {
  return { content: [{ type: "text", text: msg }] };
}

const transport = new StdioServerTransport();
await server.connect(transport);
