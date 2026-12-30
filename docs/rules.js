// Pure compiler for yetone/magpie v0.1.8030. No network, subprocesses, file or account access.
// Keep the predicates in the intersection of Go regexp (Magpie) and JS (offline preview).
const SLOTS = ['base', 'fast', 'code', 'deep', 'vision', 'long'];
const LABEL = { base: '常规', fast: '轻量', code: '代码', deep: '深入', vision: '看图', long: '长上下文' };
const EFFORT = { fast: 'low', code: 'medium', deep: 'high', vision: 'medium', long: 'high' };
const STRATEGIES = { economy: '省额', balanced: '均衡', quality: '质量优先' };
const CRITICAL = ['安全审计', '上线前', '发版前', '生产事故', '生产环境迁移', '永久删除', '不可逆', '数据丢失',
  '证据冲突', '反复失败', 'security audit', 'production incident', 'before release', 'irreversible', 'data loss', 'conflicting evidence'];
const DEEP = [...CRITICAL, '架构', '根因', '取舍', '权衡', '跨服务', '跨模块', '跨文件', '数据迁移', '死锁', '并发异常', '回滚方案',
  'architecture', 'root cause', 'trade-off', 'cross-service', 'multi-file', 'data migration', 'deadlock', 'rollback plan'];
const KEYWORDS = {
  fast: ['翻译', '译为', '译成', '翻成', '润色', '改写', '提取', '抽取', '格式化', '概括', '摘要', '总结', '归纳', '分类', '校对', '去重',
    'translate', 'rewrite', 'polish', 'proofread', 'extract', 'summarize', 'summarise', 'reformat', 'classify', 'deduplicate'],
  code: ['代码', '函数', '脚本', '接口', '重构', '调试', '实现', '单元测试', '测试用例', '修复', '编程', '报错', '编译', '补丁', '正则',
    'implement', 'code', 'debug', 'test', 'tests', 'patch', 'bug', 'fix', 'refactor', 'function', 'script', 'compile', 'regex', 'python', 'sql', 'rust', 'typescript', 'javascript', 'api'],
  deep: {
    economy: CRITICAL,
    balanced: DEEP,
    quality: [...DEEP, '评审', '审查', '复核', '设计', '重构', '排查', '分析', '优化', '方案', '审计',
      'review', 'diagnose', 'design', 'refactor', 'analyze', 'analyse', 'optimize', 'audit'],
  },
};
const BAD_CHARS = /[\p{Cc}\p{Cf}\p{Cs}\p{Zl}\p{Zp}]/u;
const chars = s => [...s].length;
const record = v => v !== null && typeof v === 'object' && !Array.isArray(v) &&
  (Object.getPrototypeOf(v) === Object.prototype || Object.getPrototypeOf(v) === null);

function member(input, slot) {
  if (input == null || input === '') return '';
  if (typeof input !== 'string' || BAD_CHARS.test(input)) throw Error(LABEL[slot] + '型号无效。');
  const id = input.trim();
  if (!id) return '';
  // Model IDs may have an additional namespace, e.g. openrouter/vendor/model, or a local tag.
  // Group aliases, patterns, account pins and member effort/speed suffixes change routing semantics.
  if (id.length > 240 || id.includes('..') || /^(?:magpie|group|auto)\//i.test(id) ||
      !/^[a-zA-Z0-9][a-zA-Z0-9._-]*(?:\/[a-zA-Z0-9][a-zA-Z0-9._+@-]*)+(?::[a-zA-Z0-9][a-zA-Z0-9._-]*)?$/.test(id) ||
      /:(?:none|minimal|low|medium|high|xhigh|max|fast|ultra|ultrafast|standard)$/i.test(id)) {
    throw Error(LABEL[slot] + '型号须为具体的 provider/model，不能使用组、通配符、账号或推理后缀。');
  }
  return id;
}

function words(input) {
  if (input == null) return [];
  if (!Array.isArray(input)) throw Error('关键词须为文字数组。');
  const unique = new Map();
  for (const entry of input) {
    if (typeof entry !== 'string') throw Error('关键词不能含非文字项。');
    const word = entry.trim();
    if (!word) continue;
    if (BAD_CHARS.test(word)) throw Error('关键词不能含控制字符。');
    if (chars(word) > 100) throw Error('每个关键词最多 100 个字符。');
    const key = word.toLowerCase();
    if (!unique.has(key)) unique.set(key, word);
    if (unique.size > 64) throw Error('每类最多 64 个不同关键词。');
  }
  return [...unique.values()];
}

// No regular expressions supplied by callers. \xNN is literal in both engines, including for
// punctuation that would otherwise be an operator, a slash delimiter or a command separator.
function literal(word) {
  return word.replace(/[^a-zA-Z0-9 _\u0080-\u{10ffff}]/gu,
    ch => '\\x' + ch.charCodeAt(0).toString(16).padStart(2, '0'));
}

function patterns(custom, slot, strategy) {
  const defaults = slot === 'deep' ? KEYWORDS.deep[strategy] : KEYWORDS[slot];
  // For defaults, inspect the opening clause rather than search the pasted body for risk words.
  // Custom terms are literal substrings, equivalent to a set of "message contains" alternatives.
  const introduction = '^\\s*((任务|需求|指令|问题|task|request)\\s*[:：]\\s*)?';
  // Only a leading transformation request is light. A mention of "去重" in
  // an implementation or review must not override code or reasoning.
  const prefix = custom.length ? '' : (slot === 'deep' ? '^' : introduction) + (slot === 'fast'
    ? '(请|帮我|给我|麻烦|你|先|可以|直接|快速|一下|请你|能否|请将|please\\b|can you\\b|could you\\b|just\\b|quickly\\b|\\s){0,8}'
    : '[^:：\\r\\n。!?！？“”\\x22]{0,72}');
  const pattern = pieces => prefix + '(' + pieces.join('|') + ')';
  const result = [];
  let terms = [];
  for (const word of custom.length ? custom : defaults) {
    const value = literal(word);
    const piece = !custom.length && /^[a-z]/i.test(word) ? '\\b' + value + '\\b' : value;
    if (chars(pattern([...terms, piece])) > 500) {
      result.push(pattern(terms));
      terms = [];
    }
    terms.push(piece);
  }
  result.push(pattern(terms));
  return result;
}

function build(config) {
  if (!record(config)) throw Error('请提供路由组配置。');
  const { id, name, slots, threshold = 64000, keywords = {}, strategy = 'balanced', effort = false } = config;
  if (typeof id !== 'string' || id.length > 64 || !/^jx-[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id))
    throw Error('组 ID 须以 jx- 开头，只用小写字母、数字和单个连字符，最长 64 位。');
  if (typeof name !== 'string' || BAD_CHARS.test(name) ||
      !/^[\p{L}\p{N}][\p{L}\p{N} ._·（）()【】\-]{0,63}$/u.test(name.trim()))
    throw Error('请填写 1 至 64 字的组名，支持中文、英文和数字。');
  if (!record(slots) || !Object.hasOwn(slots, 'base')) throw Error('请提供基础型号。');
  if (!Number.isSafeInteger(threshold) || threshold <= 0) throw Error('长上下文阈值须为正整数。');
  if (!record(keywords) || Object.keys(keywords).some(k => !Object.hasOwn(KEYWORDS, k)))
    throw Error('只能配置 fast、code 和 deep 三类关键词。');
  if (typeof strategy !== 'string' || !Object.hasOwn(STRATEGIES, strategy)) throw Error('未知调度策略。');
  if (typeof effort !== 'boolean') throw Error('请明确是否按规则指定推理强度。');

  const selected = {};
  const members = [];
  const missing = [];
  for (const slot of SLOTS) {
    const model = member(Object.hasOwn(slots, slot) ? slots[slot] : '', slot);
    if (!model && slot === 'base') throw Error('请提供基础型号。');
    if (!model) missing.push(LABEL[slot]);
    selected[slot] = model || selected.base;
    if (!model || members.includes(model)) continue;
    if (members.some(m => m.toLowerCase() === model.toLowerCase())) throw Error('型号仅大小写不同，无法可靠区分。');
    members.push(model);
  }
  const entries = [];
  function add(slot, when, reason) {
    const rule = { use: selected[slot], ...when };
    if (effort) rule.useEffort = EFFORT[slot];
    entries.push({ slot, rule, reason: reason + (missing.includes(LABEL[slot]) ? '，未单独指定，沿用基础型号' : '') });
  }
  add('vision', { images: true }, '请求含有图片，优先核对画面');
  add('long', { tokens: threshold }, '输入达到 ' + threshold + ' 词元');
  for (const slot of ['fast', 'deep', 'code']) {
    const custom = words(Object.hasOwn(keywords, slot) ? keywords[slot] : undefined);
    for (const value of patterns(custom, slot, strategy)) {
      add(slot, { where: [
        { field: 'tokens', op: 'lt', value: String(threshold) },
        { field: 'message', op: 'matches', value },
      ] }, '命中' + LABEL[slot] + (custom.length ? '自定义关键词' : '规则'));
    }
  }
  if (config.lean === true) {
    entries.unshift({slot:'long',rule:{use:selected.long,compact:true,useEffort:'low'},reason:'对话压缩使用低推理强度'});
    entries.push({slot:'base',rule:{use:selected.base,tokens:1,useEffort:'low'},reason:'常规请求使用低推理强度'});
  }
  const group = {
    id, name: name.trim(), members, routing: 'order', affinity: 'turn',
    ...(members.length > 1 ? { ruleOnly: members.slice(1) } : {}),
    rules: entries.map(e => e.rule),
  };
  return { group, entries, notes: [
    STRATEGIES[strategy] + '。按图片、长上下文、轻量、深入、代码的顺序选择，其他请求用基础型号。没有分类模型调用。',
    ...(missing.length ? [missing.join('、') + '沿用基础型号。'] : []),
    '先核对实际型号的工具、图像和上下文能力。预览显示首选，故障时同样命中的型号或基础型号仍可接手。',
    effort ? '已按任务指定推理强度。Magpie 对齐已知档位，能力未知时沿用客户端请求。' : '沿用客户端推理强度。',
    '新建组时如 ID 已存在就停止，任一命令失败都不要继续。命令逐条生效，创建完成后再让客户端选用此组。',
    '撤回时先把客户端切回原选择，再核实并删除本次创建的组。不要删除已有的同名组。',
  ] };
}

function commandsFor(group) {
  const add = ['group', 'add', group.name, 'id=' + group.id, 'models=' + group.members.join(','),
    'routing=' + group.routing, 'stays=' + group.affinity, 'effort=agent'];
  if (group.ruleOnly) add.push('rule-only=' + group.ruleOnly.join(','));
  const commands = [add];
  for (const rule of group.rules) {
    const args = ['group', 'rule', 'add', group.id, 'use=' + rule.use];
    if (rule.compact) args.push('compact');
    if (rule.images) args.push('images');
    if (rule.tokens) args.push('tokens=' + rule.tokens);
    for (const cond of rule.where || []) {
      args.push('when=' + cond.field + ' ' + (cond.op === 'lt' ? '<' : cond.op) + ' ' + cond.value);
    }
    if (rule.useEffort) args.push('use-effort=' + rule.useEffort);
    commands.push(args);
  }
  return commands;
}

// commands is argv only, one array per process. Never join it into a shell command.
export function compileGroup(config) {
  const { group, notes } = build(config);
  return { group, commands: commandsFor(group), notes };
}

// Evaluate the very same predicates emitted above, without reading the model list or a prompt file.
export function previewGroup(config, { text = '', images = false, tokens = 0, compact = false } = {}) {
  if (typeof text !== 'string' || typeof images !== 'boolean' || !Number.isSafeInteger(tokens) || tokens < 0)
    throw Error('预览需要文字、是否含图和非负整数词元数。');
  const { entries, group } = build(config);
  for (const { slot, rule, reason } of entries) {
    if (rule.compact && compact !== true) continue;
    if (rule.images && !images) continue;
    if (rule.tokens && tokens < rule.tokens) continue;
    if (rule.where?.some(c => c.field === 'tokens' ? tokens >= Number(c.value) : !new RegExp(c.value, 'iu').test(text))) continue;
    return { model: rule.use, reason, slot };
  }
  return { model: group.members[0], reason: '未命中专用规则，使用基础型号', slot: 'base' };
}
