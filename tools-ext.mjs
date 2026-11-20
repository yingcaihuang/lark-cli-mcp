// tools-ext.mjs —— 对接 lark-cli 1.0.9x ~ 1.0.100 新增的实用能力（server v2.1）
// 定义格式与 server.mjs 中 LEGACY_TOOLS 相同（细粒度工具），启动时被合并进各域收敛工具，以 action 调用。
// handler 统一通过 server.mjs 传入的 run() 执行，自动获得授权 / 确认错误解析、dry-run 等横切逻辑。
// 权限约定：CLI 标记为 high-risk-write 的操作，一律要求 confirmed: true（邮件域沿用 confirm: true），
//          确认后才追加 --yes；未确认直接拒绝，不会静默绕过 CLI 的确认门禁。

const str = (description) => ({ type: 'string', description });
const bool = (description) => ({ type: 'boolean', description });
const num = (description) => ({ type: 'number', description });
const CONFIRMED = bool('高风险操作确认：先向用户展示操作对象和内容并取得明确同意后再传 true，否则拒绝执行');
const CONFIRM_MAIL = bool('true 才真正执行（用户已确认），否则拒绝');

function tool(name, description, properties, required = []) {
  const inputSchema = { type: 'object', properties };
  if (required.length) inputSchema.required = required;
  return { name, description, inputSchema };
}

export const EXT_TOOLS = [
  // ── IM ────────────────────────────────────────────────────────────────
  tool('feishu_list_chat_members', '列出群成员（分 users / bots 返回）', {
    chat_id: str('群聊 ID（oc_xxx）'),
    member_types: str('只返回某类成员：user / bot，逗号分隔；默认全部'),
    page_all: bool('自动翻页拉全（最多 10 页）'),
  }, ['chat_id']),
  tool('feishu_messages_read_status', '批量查询我是否已读指定消息（最多 50 条）', {
    message_ids: str('消息 ID，逗号分隔（om_xxx）'),
  }, ['message_ids']),
  tool('feishu_cancel_bookmark', '取消收藏一条消息', {
    message_id: str('消息 ID（om_xxx）'),
    flag_type: str('可选 message / feed；不填则两层都取消'),
  }, ['message_id']),

  // ── 日历 ──────────────────────────────────────────────────────────────
  tool('feishu_search_event', '按关键词 / 时间范围 / 参会人搜索日程', {
    query: str('搜索关键词'),
    start: str('起始时间（ISO 8601 或 YYYY-MM-DD）'),
    end: str('结束时间（ISO 8601 或 YYYY-MM-DD）'),
    attendee_ids: str('参会人 ID，逗号分隔（用户 ou_ / 群 oc_ / 会议室 omm_）'),
    calendar_id: str('日历 ID，默认主日历'),
    page_size: num('每页数量 1-30，默认 20'),
    page_token: str('翻页 token'),
  }),
  tool('feishu_get_event', '获取单个日程详情', {
    event_id: str('日程 ID'),
    calendar_id: str('日历 ID，默认主日历'),
  }, ['event_id']),
  tool('feishu_delete_event', '删除日程 ⚠️ 高风险，需 confirmed=true', {
    event_id: str('日程 ID'),
    calendar_id: str('日历 ID，默认主日历'),
    apply_to: str('重复日程的删除范围（重复日程必填）：single / all / this-and-following'),
    notify: bool('是否通知参会人'),
    confirmed: CONFIRMED,
  }, ['event_id']),
  tool('feishu_suggest_time', '智能推荐多人共同空闲时段（约会前先找时间）', {
    attendee_ids: str('参会人 open_id 或群 ID，逗号分隔'),
    duration_minutes: num('会议时长（分钟）'),
    start: str('搜索起点（ISO 8601，默认现在）'),
    end: str('搜索终点（ISO 8601，默认当天结束）'),
    timezone: str('时区，如 Asia/Shanghai'),
  }),
  tool('feishu_list_attendees', '列出日程参会人', {
    event_id: str('日程 ID'),
    calendar_id: str('日历 ID，默认主日历'),
    attendee_type: str('按类型过滤：user / resource / chat / third_party，逗号分隔'),
  }, ['event_id']),

  // ── 云盘 ──────────────────────────────────────────────────────────────
  tool('feishu_inspect_doc', '解析飞书文档 URL：返回类型、标题和真实 token（自动解开 wiki 链接）', {
    url: str('文档 URL（推荐）或 token'),
    doc_type: str('传裸 token 时必填：doc/docx/sheet/bitable/wiki/file/folder/mindnote/slides'),
  }, ['url']),
  tool('feishu_list_comments', '列出文档评论（默认只看未解决）', {
    url: str('文档 URL（支持 wiki URL）'),
    solved_status: str('false=未解决(默认) / true=已解决 / all=全部'),
    page_size: num('每页数量 1-100，默认 50'),
    page_token: str('翻页 token'),
  }, ['url']),
  tool('feishu_import_file', '把本地 Word / Excel / CSV / Markdown / PPTX 导入为飞书在线文档', {
    file: str('本地文件路径'),
    target_type: str('目标类型：docx / sheet / bitable / slides'),
    folder_token: str('目标文件夹 token，默认根目录'),
    name: str('导入后的文件名，默认取本地文件名'),
  }, ['file', 'target_type']),
  tool('feishu_move_file', '移动云盘文件或文件夹', {
    file_token: str('要移动的文件/文件夹 token'),
    doc_type: str('类型：file/docx/bitable/doc/sheet/mindnote/folder/slides'),
    folder_token: str('目标文件夹 token，默认根目录'),
  }, ['file_token', 'doc_type']),
  tool('feishu_copy_file', '复制云文档到目标文件夹（支持 wiki URL）', {
    url: str('源文档 URL'),
    folder_token: str('目标文件夹 token / URL，或 my_space（我的空间根目录）'),
    name: str('副本名称'),
  }, ['url', 'folder_token']),
  tool('feishu_rename_file', '重命名文件 / 文件夹 / 在线文档 / wiki 节点', {
    url: str('目标 URL'),
    title: str('新标题'),
  }, ['url', 'title']),
  tool('feishu_list_permission_members', '查看文档协作者及其权限', {
    url: str('文档 URL'),
  }, ['url']),
  tool('feishu_add_permission_member', '给文档添加协作者 ⚠️ 高风险（扩大访问范围），需 confirmed=true', {
    url: str('文档 URL'),
    member_type: str('协作者 ID 类型：email / openid / unionid / openchat / opendepartmentid / groupid / appid'),
    member_id: str('协作者 ID，逗号分隔，最多 10 个'),
    perm: str('权限：view(默认) / edit / full_access'),
    notify: bool('是否给对方发送通知'),
    confirmed: CONFIRMED,
  }, ['url', 'member_type', 'member_id']),

  // ── 视频会议（并入 feishu_minutes） ────────────────────────────────────
  tool('feishu_minutes_meeting_search', '搜索历史视频会议记录（关键词 / 时间 / 参会人 / 组织者，至少给一个条件）', {
    query: str('搜索关键词'),
    start: str('起始时间（ISO 8601 或 YYYY-MM-DD）'),
    end: str('结束时间（ISO 8601 或 YYYY-MM-DD）'),
    participant_ids: str('参会人 open_id，逗号分隔'),
    organizer_ids: str('组织者 open_id，逗号分隔'),
    page_size: num('每页数量 1-30，默认 15'),
    page_token: str('翻页 token'),
  }),
  tool('feishu_minutes_meeting_detail', '获取会议详情（含 note_id、minute_token，可串联妙记 / 纪要）', {
    meeting_ids: str('会议 ID，逗号分隔'),
  }, ['meeting_ids']),
  tool('feishu_minutes_meeting_recording', '由会议 ID 或日程实例 ID 查对应妙记 minute_token', {
    meeting_ids: str('会议 ID，逗号分隔'),
    calendar_event_ids: str('日程实例 ID，逗号分隔'),
  }),

  // ── 邮件 ──────────────────────────────────────────────────────────────
  tool('feishu_mail_draft_send', '发送已有草稿（可批量）⚠️ 需 confirm=true', {
    draft_ids: str('草稿 ID，逗号分隔，最多 50 个'),
    confirm: CONFIRM_MAIL,
    mailbox: str('邮箱地址，默认 me'),
  }, ['draft_ids']),
  tool('feishu_mail_trash', '把邮件移入回收站（软删除）⚠️ 需 confirm=true', {
    message_ids: str('邮件 message_id，逗号分隔'),
    confirm: CONFIRM_MAIL,
    mailbox: str('邮箱地址，默认 me'),
  }, ['message_ids']),

  // ── 任务 Task（新域 feishu_task） ──────────────────────────────────────
  tool('feishu_task_my_tasks', '列出分配给我的任务', {
    completed: bool('true 只看已完成，false 只看未完成；不传则全部'),
    query: str('按任务标题搜索'),
    due_start: str('截止时间下限（日期 / 相对时间如 -7d / 毫秒时间戳）'),
    due_end: str('截止时间上限'),
    page_all: bool('自动翻页拉全'),
  }),
  tool('feishu_task_search', '搜索任务（关键词 / 负责人 / 创建人 / 完成状态）', {
    query: str('搜索关键词'),
    assignee: str('负责人 open_id，逗号分隔'),
    creator: str('创建人 open_id，逗号分隔'),
    completed: bool('true 已完成 / false 未完成'),
    page_all: bool('自动翻页拉全'),
  }),
  tool('feishu_task_create', '创建任务', {
    summary: str('任务标题'),
    description: str('任务描述'),
    due: str('截止时间：ISO 8601 / date:YYYY-MM-DD / relative:+2d'),
    assignee: str('负责人 open_id（ou_xxx）'),
    tasklist_id: str('加入的任务清单 ID 或链接'),
  }, ['summary']),
  tool('feishu_task_update', '更新任务标题 / 描述 / 截止时间', {
    task_id: str('任务 GUID 或任务链接'),
    summary: str('新标题'),
    description: str('新描述'),
    due: str('新截止时间'),
  }, ['task_id']),
  tool('feishu_task_complete', '标记任务完成', { task_id: str('任务 GUID 或任务链接') }, ['task_id']),
  tool('feishu_task_reopen', '重新打开已完成的任务', { task_id: str('任务 GUID') }, ['task_id']),
  tool('feishu_task_comment', '给任务添加评论', {
    task_id: str('任务 GUID'),
    content: str('评论内容'),
  }, ['task_id', 'content']),

  // ── 知识库 Wiki（新域 feishu_wiki） ────────────────────────────────────
  tool('feishu_wiki_space_list', '列出我可访问的知识空间', { page_all: bool('自动翻页拉全') }),
  tool('feishu_wiki_node_list', '列出知识空间或某节点下的子节点', {
    space_id: str('知识空间 ID；my_library 表示个人文档库'),
    parent_node_token: str('父节点 token，不填列根节点'),
    page_all: bool('自动翻页拉全'),
  }, ['space_id']),
  tool('feishu_wiki_node_get', '获取 wiki 节点详情（含真实 obj_token / obj_type，可再交给 feishu_docs 读写正文）', {
    node_token: str('节点 token、obj_token 或 wiki URL'),
  }, ['node_token']),
  tool('feishu_wiki_node_create', '在知识空间中新建节点（默认新建 docx 文档）', {
    space_id: str('知识空间 ID；my_library 表示个人文档库'),
    parent_node_token: str('父节点 token（与 space_id 至少给一个）'),
    title: str('节点标题'),
    obj_type: str('类型：docx(默认) / sheet / bitable / mindnote / slides'),
  }, ['title']),

  // ── 电子表格 Sheets（新域 feishu_sheets） ──────────────────────────────
  tool('feishu_sheets_info', '查看电子表格的子表列表（sheet_id、标题、行列数）', {
    spreadsheet: str('表格 URL 或 spreadsheet_token'),
  }, ['spreadsheet']),
  tool('feishu_sheets_read_csv', '按区域把表格内容读成 CSV（省 token）', {
    spreadsheet: str('表格 URL 或 spreadsheet_token'),
    sheet_name: str('子表名称（与 sheet_id 二选一）'),
    sheet_id: str('子表 ID（与 sheet_name 二选一）'),
    range: str('A1 区域，如 A1:F30；不填读整张子表'),
  }, ['spreadsheet']),
  tool('feishu_sheets_write_csv', '把 CSV 文本写入表格（以 start_cell 为左上角；= 开头按公式）', {
    spreadsheet: str('表格 URL 或 spreadsheet_token'),
    sheet_name: str('子表名称（与 sheet_id 二选一）'),
    sheet_id: str('子表 ID（与 sheet_name 二选一）'),
    start_cell: str('左上角单元格，默认 A1'),
    csv: str('RFC 4180 CSV 文本'),
    allow_overwrite: bool('是否允许覆盖非空单元格，默认 true'),
  }, ['spreadsheet', 'csv']),
  tool('feishu_sheets_create', '新建电子表格（可附初始数据）', {
    title: str('表格标题'),
    values: str('可选，初始数据 JSON 二维数组，如 [["姓名","分数"],["alice",95]]'),
    folder_token: str('目标文件夹 token，默认根目录'),
  }, ['title']),
];

// 每个域追加的 action（新域 task / wiki / sheets 在此注册）
export const EXT_DOMAIN_TOOLS = {
  feishu_im: ['feishu_list_chat_members', 'feishu_messages_read_status', 'feishu_cancel_bookmark'],
  feishu_calendar: ['feishu_search_event', 'feishu_get_event', 'feishu_delete_event',
    'feishu_suggest_time', 'feishu_list_attendees'],
  feishu_drive: ['feishu_inspect_doc', 'feishu_list_comments', 'feishu_import_file', 'feishu_move_file',
    'feishu_copy_file', 'feishu_rename_file', 'feishu_list_permission_members', 'feishu_add_permission_member'],
  feishu_minutes: ['feishu_minutes_meeting_search', 'feishu_minutes_meeting_detail', 'feishu_minutes_meeting_recording'],
  feishu_mail: ['feishu_mail_draft_send', 'feishu_mail_trash'],
  feishu_task: ['feishu_task_my_tasks', 'feishu_task_search', 'feishu_task_create', 'feishu_task_update',
    'feishu_task_complete', 'feishu_task_reopen', 'feishu_task_comment'],
  feishu_wiki: ['feishu_wiki_space_list', 'feishu_wiki_node_list', 'feishu_wiki_node_get', 'feishu_wiki_node_create'],
  feishu_sheets: ['feishu_sheets_info', 'feishu_sheets_read_csv', 'feishu_sheets_write_csv', 'feishu_sheets_create'],
};

export const EXT_DOMAIN_PREFIX = {
  feishu_task: /^feishu_task_/,
  feishu_wiki: /^feishu_wiki_/,
  feishu_sheets: /^feishu_sheets_/,
};

export const EXT_DOMAIN_DESC = {
  feishu_im: '飞书消息与通讯录（发/查/搜消息、群管理、群成员、已读状态、收藏、下载资源、找人）。用 action 选择操作。',
  feishu_calendar: '飞书日历（日程查看/搜索/详情/创建/更新/删除、RSVP、参会人、会议室、忙闲、智能推荐时段）。用 action 选择操作。',
  feishu_drive: '飞书云盘 + 审批 + 画板（文件搜索/上传/下载/导入导出/移动/复制/重命名、评论、协作者权限、审批处理、画板读写）。用 action 选择操作。',
  feishu_minutes: '飞书妙记与视频会议（妙记搜索/详情/下载/待办/纪要编辑；历史会议搜索/详情/会议→妙记）。用 action 选择操作。',
  feishu_task: '飞书任务（我的任务、搜索、创建、更新、完成/重开、评论）。用 action 选择操作。',
  feishu_wiki: '飞书知识库（知识空间列表、节点浏览/详情/新建）。节点正文读写请用 feishu_docs。用 action 选择操作。',
  feishu_sheets: '飞书电子表格（子表信息、按区域读 CSV、写入 CSV、新建表格）。用 action 选择操作。',
};

export const EXT_MAIL_HINT = {
  draft_send: '发送已有草稿。需 draft_ids；⚠️ 仅 confirm=true（用户已确认）才执行',
  trash: '邮件移入回收站。需 message_ids；⚠️ 仅 confirm=true（用户已确认）才执行',
};

// 工具名 → lark-cli auth login --domain 的业务域（用于授权失败提示）
const AUTH_DOMAIN = {
  feishu_im: 'im', feishu_calendar: 'calendar', feishu_drive: 'drive', feishu_minutes: 'vc',
  feishu_mail: 'mail', feishu_task: 'task', feishu_wiki: 'wiki', feishu_sheets: 'sheets',
};
export const EXT_TOOL_DOMAIN = Object.fromEntries(
  Object.entries(EXT_DOMAIN_TOOLS).flatMap(([d, names]) => names.map((n) => [n, AUTH_DOMAIN[d]])),
);

// ── handlers ──────────────────────────────────────────────────────────────
const isUrl = (v) => typeof v === 'string' && v.startsWith('http');
const pushIf = (cmd, flag, v) => { if (v !== undefined && v !== null && v !== '') cmd.push(flag, String(v)); };
const pushBool = (cmd, flag, v) => { if (v === true) cmd.push(flag); else if (v === false) cmd.push(`${flag}=false`); };
const pushSpreadsheet = (cmd, v) => cmd.push(isUrl(v) ? '--url' : '--spreadsheet-token', v);

// 返回 null 表示不是本模块的工具
export async function dispatchExt(name, args, { run, error }) {
  const a = args || {};
  const denied = (what) => error(`${what}是高风险操作。请先向用户展示操作对象和内容、取得明确同意后，再传入 confirmed: true 重试。`);
  const deniedMail = (what) => error(`${what}需要用户确认。请先向用户展示内容并取得同意后，再传入 confirm: true。`);
  const needSheet = () => (a.sheet_id || a.sheet_name) ? null
    : error('需要 sheet_name 或 sheet_id（可先用 action=info 查看子表列表）');

  switch (name) {
    // ── IM ──
    case 'feishu_list_chat_members': {
      const cmd = ['im', '+chat-members-list', '--as', 'user', '--chat-id', a.chat_id];
      pushIf(cmd, '--member-types', a.member_types);
      if (a.page_all) cmd.push('--page-all');
      return run(cmd);
    }
    case 'feishu_messages_read_status':
      return run(['im', '+messages-read-status', '--as', 'user', '--message-ids', a.message_ids]);
    case 'feishu_cancel_bookmark': {
      const cmd = ['im', '+flag-cancel', '--as', 'user', '--message-id', a.message_id];
      pushIf(cmd, '--flag-type', a.flag_type);
      return run(cmd);
    }

    // ── 日历 ──
    case 'feishu_search_event': {
      const cmd = ['calendar', '+search-event', '--as', 'user'];
      pushIf(cmd, '--query', a.query);
      pushIf(cmd, '--start', a.start);
      pushIf(cmd, '--end', a.end);
      pushIf(cmd, '--attendee-ids', a.attendee_ids);
      pushIf(cmd, '--calendar-id', a.calendar_id);
      pushIf(cmd, '--page-size', a.page_size);
      pushIf(cmd, '--page-token', a.page_token);
      return run(cmd);
    }
    case 'feishu_get_event': {
      const cmd = ['calendar', '+get', '--as', 'user', '--event-id', a.event_id];
      pushIf(cmd, '--calendar-id', a.calendar_id);
      return run(cmd);
    }
    case 'feishu_delete_event': {
      if (a.confirmed !== true) return denied('删除日程');
      const cmd = ['calendar', '+delete', '--as', 'user', '--event-id', a.event_id];
      pushIf(cmd, '--calendar-id', a.calendar_id);
      pushIf(cmd, '--apply-to', a.apply_to);
      if (a.notify) cmd.push('--notify');
      cmd.push('--yes');
      return run(cmd);
    }
    case 'feishu_suggest_time': {
      const cmd = ['calendar', '+suggestion', '--as', 'user'];
      pushIf(cmd, '--attendee-ids', a.attendee_ids);
      pushIf(cmd, '--duration-minutes', a.duration_minutes);
      pushIf(cmd, '--start', a.start);
      pushIf(cmd, '--end', a.end);
      pushIf(cmd, '--timezone', a.timezone);
      return run(cmd);
    }
    case 'feishu_list_attendees': {
      const cmd = ['calendar', '+list-attendees', '--as', 'user', '--event-id', a.event_id];
      pushIf(cmd, '--calendar-id', a.calendar_id);
      pushIf(cmd, '--type', a.attendee_type);
      return run(cmd);
    }

    // ── 云盘 ──
    case 'feishu_inspect_doc': {
      const cmd = ['drive', '+inspect', '--as', 'user', '--url', a.url];
      pushIf(cmd, '--type', a.doc_type);
      return run(cmd);
    }
    case 'feishu_list_comments': {
      const cmd = ['drive', '+list-comments', '--as', 'user', '--url', a.url];
      pushIf(cmd, '--solved-status', a.solved_status);
      pushIf(cmd, '--page-size', a.page_size);
      pushIf(cmd, '--page-token', a.page_token);
      return run(cmd);
    }
    case 'feishu_import_file': {
      const cmd = ['drive', '+import', '--as', 'user', '--file', a.file, '--type', a.target_type];
      pushIf(cmd, '--folder-token', a.folder_token);
      pushIf(cmd, '--name', a.name);
      return run(cmd);
    }
    case 'feishu_move_file': {
      const cmd = ['drive', '+move', '--as', 'user', '--file-token', a.file_token, '--type', a.doc_type];
      pushIf(cmd, '--folder-token', a.folder_token);
      return run(cmd);
    }
    case 'feishu_copy_file': {
      const cmd = ['drive', '+copy', '--as', 'user', '--url', a.url, '--folder-token', a.folder_token];
      pushIf(cmd, '--name', a.name);
      return run(cmd);
    }
    case 'feishu_rename_file':
      return run(['drive', '+update-title', '--as', 'user', '--url', a.url, '--title', a.title]);
    case 'feishu_list_permission_members':
      return run(['drive', '+member-list', '--as', 'user', '--token', a.url]);
    case 'feishu_add_permission_member': {
      if (a.confirmed !== true) return denied('添加文档协作者');
      const cmd = ['drive', '+member-add', '--as', 'user', '--token', a.url,
        '--member-type', a.member_type, '--member-id', a.member_id];
      pushIf(cmd, '--perm', a.perm);
      if (a.notify) cmd.push('--need-notification');
      cmd.push('--yes');
      return run(cmd);
    }

    // ── 视频会议 ──
    case 'feishu_minutes_meeting_search': {
      const cmd = ['vc', '+search', '--as', 'user'];
      pushIf(cmd, '--query', a.query);
      pushIf(cmd, '--start', a.start);
      pushIf(cmd, '--end', a.end);
      pushIf(cmd, '--participant-ids', a.participant_ids);
      pushIf(cmd, '--organizer-ids', a.organizer_ids);
      pushIf(cmd, '--page-size', a.page_size);
      pushIf(cmd, '--page-token', a.page_token);
      return run(cmd);
    }
    case 'feishu_minutes_meeting_detail':
      return run(['vc', '+detail', '--as', 'user', '--meeting-ids', a.meeting_ids]);
    case 'feishu_minutes_meeting_recording': {
      if (!a.meeting_ids && !a.calendar_event_ids) return error('需要 meeting_ids 或 calendar_event_ids');
      const cmd = ['vc', '+recording', '--as', 'user'];
      pushIf(cmd, '--meeting-ids', a.meeting_ids);
      pushIf(cmd, '--calendar-event-ids', a.calendar_event_ids);
      return run(cmd);
    }

    // ── 邮件 ──
    case 'feishu_mail_draft_send':
      if (a.confirm !== true) return deniedMail('发送草稿');
      return run(['mail', '+draft-send', '--as', 'user', '--mailbox', a.mailbox || 'me',
        '--draft-id', a.draft_ids, '--yes']);
    case 'feishu_mail_trash':
      if (a.confirm !== true) return deniedMail('删除邮件');
      return run(['mail', '+message-trash', '--as', 'user', '--mailbox', a.mailbox || 'me',
        '--message-ids', a.message_ids, '--yes']);

    // ── 任务 ──
    case 'feishu_task_my_tasks': {
      const cmd = ['task', '+get-my-tasks', '--as', 'user'];
      pushBool(cmd, '--complete', a.completed);
      pushIf(cmd, '--query', a.query);
      pushIf(cmd, '--due-start', a.due_start);
      pushIf(cmd, '--due-end', a.due_end);
      if (a.page_all) cmd.push('--page-all');
      return run(cmd);
    }
    case 'feishu_task_search': {
      const cmd = ['task', '+search', '--as', 'user'];
      pushIf(cmd, '--query', a.query);
      pushIf(cmd, '--assignee', a.assignee);
      pushIf(cmd, '--creator', a.creator);
      pushBool(cmd, '--completed', a.completed);
      if (a.page_all) cmd.push('--page-all');
      return run(cmd);
    }
    case 'feishu_task_create': {
      const cmd = ['task', '+create', '--as', 'user', '--summary', a.summary];
      pushIf(cmd, '--description', a.description);
      pushIf(cmd, '--due', a.due);
      pushIf(cmd, '--assignee', a.assignee);
      pushIf(cmd, '--tasklist-id', a.tasklist_id);
      return run(cmd);
    }
    case 'feishu_task_update': {
      if (!a.summary && !a.description && !a.due) return error('需要提供 summary、description 或 due 中至少一项');
      const cmd = ['task', '+update', '--as', 'user', '--task-id', a.task_id];
      pushIf(cmd, '--summary', a.summary);
      pushIf(cmd, '--description', a.description);
      pushIf(cmd, '--due', a.due);
      return run(cmd);
    }
    case 'feishu_task_complete':
      return run(['task', '+complete', '--as', 'user', '--task-id', a.task_id]);
    case 'feishu_task_reopen':
      return run(['task', '+reopen', '--as', 'user', '--task-id', a.task_id]);
    case 'feishu_task_comment':
      return run(['task', '+comment', '--as', 'user', '--task-id', a.task_id, '--content', a.content]);

    // ── 知识库 ──
    case 'feishu_wiki_space_list': {
      const cmd = ['wiki', '+space-list', '--as', 'user'];
      if (a.page_all) cmd.push('--page-all');
      return run(cmd);
    }
    case 'feishu_wiki_node_list': {
      const cmd = ['wiki', '+node-list', '--as', 'user', '--space-id', a.space_id];
      pushIf(cmd, '--parent-node-token', a.parent_node_token);
      if (a.page_all) cmd.push('--page-all');
      return run(cmd);
    }
    case 'feishu_wiki_node_get':
      return run(['wiki', '+node-get', '--as', 'user', '--node-token', a.node_token]);
    case 'feishu_wiki_node_create': {
      if (!a.space_id && !a.parent_node_token) return error('需要 space_id 或 parent_node_token');
      const cmd = ['wiki', '+node-create', '--as', 'user', '--title', a.title];
      pushIf(cmd, '--space-id', a.space_id);
      pushIf(cmd, '--parent-node-token', a.parent_node_token);
      pushIf(cmd, '--obj-type', a.obj_type);
      return run(cmd);
    }

    // ── 电子表格 ──
    case 'feishu_sheets_info': {
      const cmd = ['sheets', '+workbook-info', '--as', 'user'];
      pushSpreadsheet(cmd, a.spreadsheet);
      return run(cmd);
    }
    case 'feishu_sheets_read_csv': {
      const bad = needSheet(); if (bad) return bad;
      const cmd = ['sheets', '+csv-get', '--as', 'user'];
      pushSpreadsheet(cmd, a.spreadsheet);
      if (a.sheet_id) cmd.push('--sheet-id', a.sheet_id); else cmd.push('--sheet-name', a.sheet_name);
      pushIf(cmd, '--range', a.range);
      return run(cmd);
    }
    case 'feishu_sheets_write_csv': {
      const bad = needSheet(); if (bad) return bad;
      const cmd = ['sheets', '+csv-put', '--as', 'user'];
      pushSpreadsheet(cmd, a.spreadsheet);
      if (a.sheet_id) cmd.push('--sheet-id', a.sheet_id); else cmd.push('--sheet-name', a.sheet_name);
      cmd.push('--start-cell', a.start_cell || 'A1', '--csv', a.csv);
      if (a.allow_overwrite === false) cmd.push('--allow-overwrite=false');
      return run(cmd);
    }
    case 'feishu_sheets_create': {
      const cmd = ['sheets', '+workbook-create', '--as', 'user', '--title', a.title];
      pushIf(cmd, '--values', a.values);
      pushIf(cmd, '--folder-token', a.folder_token);
      return run(cmd);
    }

    default:
      return null;
  }
}
