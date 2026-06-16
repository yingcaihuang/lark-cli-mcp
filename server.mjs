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
      description: "搜索飞书群聊列表",
      inputSchema: {
        type: "object",
        properties: {
          keyword: { type: "string", description: "搜索关键词（可选）" }
        }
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
