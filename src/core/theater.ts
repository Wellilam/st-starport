/**
 * 小剧场生成器纯逻辑层：
 * - 题库数据模型、默认内置模板（统一归入「默认」标签，不塞杂乱标签）与筛选；
 * - 宏展开（{{user}}、{{char}}、{{random::A::B::C}}）；
 * - 固定 / 随机抽题与上下文消息拼装；
 * - 题库 JSON / 酒馆世界书 JSON / 批量 TXT·MD 文本智能识别导入与去重合并；
 * - HTML 美化识别、酒馆正则美化规则解析与执行、以及隔离沙盒 iframe srcdoc 构建。
 */

export type TheaterPromptMode = 'fixed' | 'random';
export type TheaterDrawMode = 'random' | 'specific' | 'both' | 'adhoc';
export type TheaterPresetMode = 'independent' | 'current-preset' | 'named-preset';
export type TheaterAutoPromptMode = 'random' | 'specific' | 'current';
export type TheaterInjectMode = 'append-last' | 'new-message' | 'add-swipe';

export interface TheaterPromptSet {
  id: string;
  name: string;
  enabledIds: string[];
  fixedIds: string[];
}

export interface TheaterRegexRule {
  id: string;
  name: string;
  findRegex: string;
  replaceString: string;
  trimStrings: string[];
  enabled: boolean;
  /** 0 = 不替换正则中的宏，1 = 替换宏（原样），2 = 替换宏并做正则转义 */
  substituteRegex?: 0 | 1 | 2;
  /** 可选酒馆原生作用域元数据（用于联动全局 / 预设 / 角色卡正则时严格区分提示词与显示阶段） */
  placement?: number[];
  promptOnly?: boolean;
  markdownOnly?: boolean;
  minDepth?: number | null;
  maxDepth?: number | null;
}

export interface TheaterRegexBundle {
  format: 'starport-theater-regex';
  version: 1;
  exportedAt: string;
  rules: TheaterRegexRule[];
}

export interface TheaterPromptItem {
  id: string;
  title: string;
  text: string;
  tags: string[];
  mode: TheaterPromptMode;
  enabled: boolean;
  builtin?: boolean;
}

export interface TheaterConfig {
  /** 复用星港副 API 通道 ID；空字符串表示跟随默认导演渠道 */
  channelId: string;
  /** 可选手动覆盖副 API 模型 ID；空字符串表示跟随所选连接自带模型 */
  modelOverride: string;
  /** 预设来源：独立提示词 / 跟随当前酒馆预设 / 指定酒馆预设 */
  presetMode: TheaterPresetMode;
  presetName: string;
  /** 选用酒馆预设时是否跟随该预设自身的温度与采样参数（关闭则仅借用提示词，剥离预设采样参数避免打架） */
  usePresetSampling: boolean;
  temperature: number;
  maxTokens: number;
  /** 输入背景上下文的估算 Token 上限；0 表示不截断完整发送 */
  maxInputTokens: number;
  stream: boolean;
  drawMode: TheaterDrawMode;
  /** 「指定题目」模式下选中的题词 ID */
  selectedPromptId: string;
  randomCount: number;
  includeChar: boolean;
  includePersona: boolean;
  includeChat: boolean;
  chatLimit: number;
  /** 读取最近聊天记录时，是否先跑酒馆「仅提示词」正则（全局 + 当前/所选预设 + 当前角色），去除各预设不同的思维链与水印 */
  applyStPromptRegexToChat: boolean;
  includeWorldbook: boolean;
  /** 默认自动跳过纯 MVU 更新规则 / [InitVar] 工程条目（完整保留带条件的阶段人设与剧情设定） */
  excludeMvuUpdateWorldEntries: boolean;
  /** 可选只读附带当前楼层 MVU stat_data 实时状态数值（绝不带入变量更新指令） */
  includeMvuState: boolean;
  /** 除角色/聊天自动绑定世界书外，额外加入参考的世界书名称列表 */
  extraWorldBooks: string[];
  /** 按世界书名称保存用户勾选启用的条目 UID 列表；未配置该书键时默认取其已启用条目 */
  worldBookEntries: Record<string, string[]>;
  /** 在每层楼消息菜单（⋯）中挂载「小剧场」入口（原生与三栏通用） */
  floorButtonEnabled: boolean;
  /** 每层 AI 回复结束后自动后台生成小剧场 */
  autoGenerateOnReply: boolean;
  autoPromptMode: TheaterAutoPromptMode;
  autoSpecificPromptId: string;
  /** 生成完成时是否自动弹出查看（关闭时仅自动收藏并弹可点击轻提示） */
  autoPopupOnDone: boolean;
  autoSaveToNotebook: boolean;
  /** 检测到 HTML / 正则美化输出时，生成完成后自动切到渲染预览 */
  autoRenderHtml: boolean;
  /** 渲染前先执行小剧场正则美化规则（兼容酒馆正则语法） */
  applyRegexInRender: boolean;
  /** 预览渲染时在预设/自建正则后自动隐藏残留的 <think> / <thinking> 等常见思考过程，不影响源码与保存 */
  hideThinkingInRender: boolean;
  /** 允许小剧场沙盒预览加载外链 HTTPS 图片、字体与样式表（默认关闭；仍禁外链脚本与接口请求） */
  allowExternalRenderAssets: boolean;
  /** 允许小剧场沙盒预览加载外链 HTTPS 脚本与发起联网请求（默认关闭；沙盒仍不带 allow-same-origin） */
  allowExternalRenderScripts: boolean;
  /** 预览渲染时是否同时生效酒馆全局正则（隔离运行，不影响主聊天楼层） */
  renderUseStGlobalRegex: boolean;
  /** 预览渲染时是否同时生效当前 / 所选预设自带正则 */
  renderUseStPresetRegex: boolean;
  /** 预览渲染时是否同时生效当前角色卡正则 */
  renderUseStCharRegex: boolean;
  /** 小剧场专属正则美化规则（与酒馆全局正则隔离） */
  regexRules: TheaterRegexRule[];
  /** 注入聊天的默认方式：追加到本楼 / 新建一楼 / 加为新回复 */
  injectMode: TheaterInjectMode;
  /** 保存的多套题库勾选方案，便于一键切换抽题池 */
  promptSets: TheaterPromptSet[];
  /** 当前启用的题库方案 ID（空字符串表示未绑定方案） */
  activePromptSetId: string;
  customSystemPrompt: string;
  prompts: TheaterPromptItem[];
}

export interface TheaterContextSnapshot {
  userName: string;
  charName: string;
  charDescription?: string;
  charPersonality?: string;
  charScenario?: string;
  userPersona?: string;
  mvuStateText?: string;
  worldbookText?: string;
  worldbookEntries?: Array<{
    book: string;
    title: string;
    content: string;
  }>;
  recentMessages: Array<{
    name: string;
    isUser: boolean;
    text: string;
  }>;
}

export interface TheaterPromptBundle {
  format: 'starport-theater-prompts';
  version: 1;
  exportedAt: string;
  prompts: TheaterPromptItem[];
}

export interface TheaterImportOptions {
  defaultMode?: TheaterPromptMode;
  extraTag?: string;
  onlyEnabled?: boolean;
}

export const DEFAULT_THEATER_TAG = '默认';

export const DEFAULT_THEATER_PROMPTS: readonly TheaterPromptItem[] = [
  {
    id: 'builtin_au_short',
    title: '平行世界随机短篇',
    text: '写一篇关于 {{char}} 与 {{user}} 的短篇小剧场，设定在平行世界场景「{{random::雨夜便利店::校园天台::雪夜温泉旅馆::异世界酒馆::复古列车车厢::花店午后::海边灯塔::深夜电台}}」中。突出两人的性格反差与微妙互动，篇幅精炼有画面感。',
    tags: [DEFAULT_THEATER_TAG],
    mode: 'random',
    enabled: true,
    builtin: true,
  },
  {
    id: 'builtin_slice_of_life',
    title: '正文缝隙日常',
    text: '承接当前关系与氛围，补写一段正文中没展开的小日常：关于 {{char}} 和 {{user}} 在某个松弛时刻的琐碎相处与细节描写，自然收尾，不要替主剧情做重大转折。',
    tags: [DEFAULT_THEATER_TAG],
    mode: 'random',
    enabled: true,
    builtin: true,
  },
  {
    id: 'builtin_char_diary',
    title: '角色私密日记',
    text: '以 {{char}} 的第一人称写一篇简短的私密日记或心底独白，记录其最近对 {{user}} 的真实想法、嘴上没说出口的在意，以及一件细微却难忘的小事。',
    tags: [DEFAULT_THEATER_TAG],
    mode: 'random',
    enabled: true,
    builtin: true,
  },
  {
    id: 'builtin_chat_feed',
    title: '聊天软件与动态互动',
    text: '写一段 {{char}} 与 {{user}} 之间的手机聊天记录或动态评论互动（可带简短时间标与表情语气），主题随机偏向「{{random::深夜睡不着::临时起意的约饭::分享一张随手拍的照片::互相嘴硬关心::讨论一件离谱八卦}}」，节奏轻快生动。',
    tags: [DEFAULT_THEATER_TAG],
    mode: 'random',
    enabled: true,
    builtin: true,
  },
  {
    id: 'builtin_behind_scenes',
    title: '幕后花絮访谈',
    text: '以轻松幽默的“片场幕后快问快答”形式，采访 {{char}} 与 {{user}} 三个关于彼此的小问题，保留角色原本的语气与习惯，展现反差萌。',
    tags: [DEFAULT_THEATER_TAG],
    mode: 'random',
    enabled: true,
    builtin: true,
  },
];

export const DEFAULT_THEATER_CONFIG: TheaterConfig = {
  channelId: '',
  modelOverride: '',
  presetMode: 'independent',
  presetName: '',
  usePresetSampling: true,
  temperature: 0.9,
  maxTokens: 30000,
  maxInputTokens: 0,
  stream: true,
  drawMode: 'random',
  selectedPromptId: '',
  randomCount: 1,
  includeChar: true,
  includePersona: true,
  includeChat: true,
  chatLimit: 8,
  applyStPromptRegexToChat: true,
  includeWorldbook: true,
  excludeMvuUpdateWorldEntries: true,
  includeMvuState: false,
  extraWorldBooks: [],
  worldBookEntries: {},
  floorButtonEnabled: true,
  autoGenerateOnReply: false,
  autoPromptMode: 'random',
  autoSpecificPromptId: '',
  autoPopupOnDone: false,
  autoSaveToNotebook: false,
  autoRenderHtml: true,
  applyRegexInRender: true,
  hideThinkingInRender: true,
  allowExternalRenderAssets: false,
  allowExternalRenderScripts: false,
  renderUseStGlobalRegex: false,
  renderUseStPresetRegex: false,
  renderUseStCharRegex: false,
  regexRules: [],
  injectMode: 'append-last',
  promptSets: [],
  activePromptSetId: '',
  customSystemPrompt: '',
  prompts: DEFAULT_THEATER_PROMPTS.map((item) => ({ ...item, tags: [...item.tags] })),
};

export function clampNumber(value: unknown, fallback: number, min: number, max: number): number {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

export function normalizeTheaterTags(raw: unknown): string[] {
  const list = Array.isArray(raw)
    ? raw
    : typeof raw === 'string'
      ? raw.split(/[,，、\s]+/)
      : [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const entry of list) {
    const clean = String(entry ?? '').trim().slice(0, 20);
    if (!clean || seen.has(clean)) continue;
    seen.add(clean);
    out.push(clean);
    if (out.length >= 12) break;
  }
  return out;
}

export function normalizeTheaterPrompt(raw: unknown, idx = 0, fallbackMode: TheaterPromptMode = 'random'): TheaterPromptItem | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const text = String(obj.text ?? obj.content ?? obj.prompt ?? '').trim();
  const title = String(obj.title ?? obj.name ?? obj.comment ?? '').replace(/[\r\n\t]+/g, ' ').trim().slice(0, 48);
  if (!text && !title) return null;
  const id = String(obj.id ?? '').trim() || `thp_${Date.now().toString(36)}_${idx}_${Math.random().toString(36).slice(2, 6)}`;
  const mode: TheaterPromptMode =
    obj.mode === 'fixed' || obj.isFixed === true || obj.type === 'fixed'
      ? 'fixed'
      : obj.mode === 'random'
        ? 'random'
        : fallbackMode;
  const enabled = obj.enabled !== undefined
    ? obj.enabled !== false
    : obj.disable === true
      ? false
      : typeof obj.selected === 'boolean'
        ? obj.selected
        : true;
  return {
    id,
    title: title || deriveTheaterTitle('', text),
    text,
    tags: normalizeTheaterTags(obj.tags),
    mode,
    enabled,
    ...(obj.builtin ? { builtin: true } : {}),
  };
}

const LEGACY_BUILTIN_TAGS = new Set(['平行世界', '短篇', '日常', '补完', '独白', '心理', '现代', '互动', '番外', '轻松']);
const DEFAULT_BY_ID = new Map(DEFAULT_THEATER_PROMPTS.map((p) => [p.id, p]));

export function normalizeTheaterConfig(raw?: Partial<TheaterConfig> | null): TheaterConfig {
  const src = raw && typeof raw === 'object' ? raw : {};
  const rawPrompts = Array.isArray(src.prompts)
    ? src.prompts
        .map((item, idx) => normalizeTheaterPrompt(item, idx))
        .filter((x): x is TheaterPromptItem => Boolean(x))
        .map((item) => {
          const def = item.builtin ? DEFAULT_BY_ID.get(item.id) : undefined;
          if (def && item.tags.length > 0 && item.tags.every((t) => LEGACY_BUILTIN_TAGS.has(t))) {
            return { ...item, tags: [DEFAULT_THEATER_TAG] };
          }
          return item;
        })
    : null;
  const prompts = rawPrompts !== null
    ? rawPrompts
    : DEFAULT_THEATER_PROMPTS.map((item) => ({ ...item, tags: [...item.tags] }));
  const rawDrawMode: unknown = src.drawMode;
  const drawMode: TheaterDrawMode =
    rawDrawMode === 'random' || rawDrawMode === 'specific' || rawDrawMode === 'both' || rawDrawMode === 'adhoc'
      ? rawDrawMode
      : rawDrawMode === 'fixed'
        ? 'both'
        : DEFAULT_THEATER_CONFIG.drawMode;
  const presetMode: TheaterPresetMode =
    src.presetMode === 'current-preset' || src.presetMode === 'named-preset' || src.presetMode === 'independent'
      ? src.presetMode
      : DEFAULT_THEATER_CONFIG.presetMode;
  const autoPromptMode: TheaterAutoPromptMode =
    src.autoPromptMode === 'specific' || src.autoPromptMode === 'current' || src.autoPromptMode === 'random'
      ? src.autoPromptMode
      : DEFAULT_THEATER_CONFIG.autoPromptMode;
  const injectMode: TheaterInjectMode =
    src.injectMode === 'append-last' || src.injectMode === 'new-message' || src.injectMode === 'add-swipe'
      ? src.injectMode
      : DEFAULT_THEATER_CONFIG.injectMode;
  const promptSets: TheaterPromptSet[] = [];
  if (Array.isArray(src.promptSets)) {
    const seenSetIds = new Set<string>();
    src.promptSets.forEach((rawSet, idx) => {
      if (!rawSet || typeof rawSet !== 'object') return;
      const s = rawSet as unknown as Record<string, unknown>;
      const name = String(s.name ?? '').replace(/[\r\n\t]+/g, ' ').trim().slice(0, 40);
      if (!name) return;
      let id = String(s.id ?? '').trim() || `thset_${idx}_${Date.now().toString(36)}`;
      while (seenSetIds.has(id)) id = `${id}_${seenSetIds.size}`;
      seenSetIds.add(id);
      const enabledIds = Array.isArray(s.enabledIds)
        ? Array.from(new Set(s.enabledIds.map((v) => String(v ?? '').trim()).filter(Boolean)))
        : [];
      const fixedIds = Array.isArray(s.fixedIds)
        ? Array.from(new Set(s.fixedIds.map((v) => String(v ?? '').trim()).filter(Boolean)))
        : [];
      promptSets.push({ id, name, enabledIds, fixedIds });
    });
  }
  const rawActiveSetId = String(src.activePromptSetId ?? '').trim();
  const activePromptSetId = promptSets.some((s) => s.id === rawActiveSetId) ? rawActiveSetId : '';

  const extraWorldBooks: string[] = [];
  if (Array.isArray(src.extraWorldBooks)) {
    const seen = new Set<string>();
    for (const b of src.extraWorldBooks) {
      const clean = String(b ?? '').trim();
      if (clean && !seen.has(clean)) {
        seen.add(clean);
        extraWorldBooks.push(clean);
      }
    }
  }

  const worldBookEntries: Record<string, string[]> = {};
  if (src.worldBookEntries && typeof src.worldBookEntries === 'object' && !Array.isArray(src.worldBookEntries)) {
    for (const [book, uids] of Object.entries(src.worldBookEntries)) {
      const cleanBook = String(book ?? '').trim();
      if (!cleanBook || !Array.isArray(uids)) continue;
      worldBookEntries[cleanBook] = Array.from(new Set(uids.map((u) => String(u ?? '').trim()).filter(Boolean)));
    }
  }

  return {
    channelId: String(src.channelId ?? '').trim(),
    modelOverride: String(src.modelOverride ?? '').trim(),
    presetMode,
    presetName: String(src.presetName ?? '').trim(),
    usePresetSampling: src.usePresetSampling !== false,
    temperature: Math.round(clampNumber(src.temperature, DEFAULT_THEATER_CONFIG.temperature, 0, 2) * 100) / 100,
    maxTokens: Math.round(clampNumber(src.maxTokens, DEFAULT_THEATER_CONFIG.maxTokens, 256, 128000)),
    maxInputTokens: Math.round(clampNumber(src.maxInputTokens, DEFAULT_THEATER_CONFIG.maxInputTokens, 0, 200000)),
    stream: src.stream !== false,
    drawMode,
    selectedPromptId: String(src.selectedPromptId ?? '').trim(),
    randomCount: Math.round(clampNumber(src.randomCount, DEFAULT_THEATER_CONFIG.randomCount, 1, 5)),
    includeChar: src.includeChar !== false,
    includePersona: src.includePersona !== false,
    includeChat: src.includeChat !== false,
    chatLimit: Math.round(clampNumber(src.chatLimit, DEFAULT_THEATER_CONFIG.chatLimit, 0, 200)),
    applyStPromptRegexToChat: src.applyStPromptRegexToChat !== false,
    includeWorldbook: src.includeWorldbook !== false,
    excludeMvuUpdateWorldEntries: src.excludeMvuUpdateWorldEntries !== false,
    includeMvuState: src.includeMvuState === true,
    extraWorldBooks,
    worldBookEntries,
    floorButtonEnabled: src.floorButtonEnabled !== false,
    autoGenerateOnReply: src.autoGenerateOnReply === true,
    autoPromptMode,
    autoSpecificPromptId: String(src.autoSpecificPromptId ?? '').trim(),
    autoPopupOnDone: src.autoPopupOnDone === true,
    autoSaveToNotebook: src.autoSaveToNotebook === true,
    autoRenderHtml: src.autoRenderHtml !== false,
    applyRegexInRender: src.applyRegexInRender !== false,
    hideThinkingInRender: src.hideThinkingInRender !== false,
    allowExternalRenderAssets: src.allowExternalRenderAssets === true,
    allowExternalRenderScripts: src.allowExternalRenderScripts === true,
    renderUseStGlobalRegex: src.renderUseStGlobalRegex === true,
    renderUseStPresetRegex: src.renderUseStPresetRegex === true,
    renderUseStCharRegex: src.renderUseStCharRegex === true,
    regexRules: Array.isArray(src.regexRules)
      ? src.regexRules
          .map((item, idx) => normalizeTheaterRegexRule(item, idx))
          .filter((x): x is TheaterRegexRule => Boolean(x))
      : [],
    injectMode,
    promptSets,
    activePromptSetId,
    customSystemPrompt: String(src.customSystemPrompt ?? ''),
    prompts,
  };
}

/**
 * 展开小剧场常用宏：
 * - {{user}} / {{char}}（大小写不敏感）
 * - {{random::选项1::选项2::...}}（支持同一段内多次出现）
 */
export function expandTheaterMacros(
  template: string,
  vars: { user: string; char: string; rng?: () => number },
): string {
  const rng = vars.rng ?? Math.random;
  let out = String(template ?? '');
  out = out.replace(/\{\{\s*user\s*\}\}/gi, vars.user || 'User');
  out = out.replace(/\{\{\s*char\s*\}\}/gi, vars.char || 'Char');

  let guard = 0;
  while (guard++ < 16 && /\{\{\s*random::/i.test(out)) {
    const next = out.replace(/\{\{\s*random::([^{}]+)\}\}/gi, (_match, body: string) => {
      const options = body
        .split('::')
        .map((part) => part.trim())
        .filter(Boolean);
      if (!options.length) return '';
      const rawIdx = Math.floor(Math.max(0, Math.min(0.999999, rng())) * options.length);
      return options[rawIdx] ?? options[0];
    });
    if (next === out) break;
    out = next;
  }
  return out;
}

export function pickTheaterPrompts(
  prompts: readonly TheaterPromptItem[],
  drawMode: TheaterDrawMode,
  randomCount: number,
  rng: () => number = Math.random,
  selectedPromptId = '',
): TheaterPromptItem[] {
  if (drawMode === 'adhoc') return [];

  if (drawMode === 'specific') {
    const exact = prompts.find((item) => item.id === selectedPromptId && item.text.trim());
    if (exact) return [exact];
    const fallback = prompts.find((item) => item.enabled && item.text.trim()) ?? prompts.find((item) => item.text.trim());
    return fallback ? [fallback] : [];
  }

  const enabled = prompts.filter((item) => item.enabled && item.text.trim());
  const fixed = enabled.filter((item) => item.mode === 'fixed');
  const randomPool = enabled.filter((item) => item.mode === 'random');

  const sampleRandom = (pool: readonly TheaterPromptItem[], count: number): TheaterPromptItem[] => {
    if (!pool.length || count <= 0) return [];
    const copy = pool.slice();
    const take = Math.min(count, copy.length);
    const chosen: TheaterPromptItem[] = [];
    for (let i = 0; i < take; i++) {
      const pickIdx = Math.floor(Math.max(0, Math.min(0.999999, rng())) * copy.length);
      chosen.push(copy.splice(pickIdx, 1)[0]);
    }
    return chosen;
  };

  if (drawMode === 'random') {
    const picked = sampleRandom(randomPool, randomCount);
    return picked.length ? picked : sampleRandom(enabled, randomCount);
  }
  // 'both'（必出 + 随机）：先全带已启用的必出模块，再额外抽随机盲盒
  return [...fixed, ...sampleRandom(randomPool, randomCount)];
}

/** 自动生成模式下按「随机盲盒 / 指定题目 / 沿用生成页方式」选取任务题词。 */
export function pickAutoTheaterPrompts(
  cfg: TheaterConfig,
  rng: () => number = Math.random,
): TheaterPromptItem[] {
  if (cfg.autoPromptMode === 'specific') {
    const exact = cfg.prompts.find((p) => p.id === cfg.autoSpecificPromptId && p.text.trim());
    if (exact) return [exact];
  }
  if (cfg.autoPromptMode === 'current' && cfg.drawMode !== 'adhoc') {
    return pickTheaterPrompts(cfg.prompts, cfg.drawMode, cfg.randomCount, rng, cfg.selectedPromptId);
  }
  const randomPicked = pickTheaterPrompts(cfg.prompts, 'random', cfg.randomCount, rng);
  if (randomPicked.length) return randomPicked;
  const anyEnabled = cfg.prompts.filter((p) => p.enabled && p.text.trim());
  if (!anyEnabled.length) return [];
  const idx = Math.floor(Math.max(0, Math.min(0.999999, rng())) * anyEnabled.length);
  return [anyEnabled[idx] ?? anyEnabled[0]];
}

/** 粗略估算文本 Token 数（中文/全角约 1 字 ≈ 1 Token，英文/数字/符号约 4 字符 ≈ 1 Token）。 */
export function estimateTheaterTokens(text: string): number {
  const s = String(text ?? '');
  if (!s) return 0;
  let cjk = 0;
  let other = 0;
  for (let i = 0; i < s.length; i++) {
    if (s.charCodeAt(i) > 0x2e7f) cjk++;
    else other++;
  }
  return cjk + Math.ceil(other / 4);
}

function sliceToTokenBudget(text: string, tokenBudget: number): string {
  if (!text || tokenBudget <= 0) return '';
  if (estimateTheaterTokens(text) <= tokenBudget) return text;
  let lo = 0;
  let hi = text.length;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (estimateTheaterTokens(text.slice(0, mid)) <= tokenBudget) lo = mid;
    else hi = mid - 1;
  }
  return lo > 0 ? text.slice(0, lo) + '…' : '';
}

/**
 * 按玩家设定的输入上下文 Token 上限裁剪参考素材：
 * - `maxInputTokens <= 0` 时完全不截断，完整发送；
 * - 设有上限时，优先保住最新聊天记录、角色设定与人设，超出部分再按剩余预算裁剪世界书与更早楼层。
 */
export function trimTheaterContextToBudget(
  snapshot: TheaterContextSnapshot,
  maxInputTokens: number,
): TheaterContextSnapshot {
  if (!Number.isFinite(maxInputTokens) || maxInputTokens <= 0) return snapshot;

  let remaining = Math.floor(maxInputTokens);
  const takeText = (raw?: string): string | undefined => {
    if (!raw) return raw;
    if (remaining <= 0) return '';
    const trimmed = sliceToTokenBudget(raw, remaining);
    remaining = Math.max(0, remaining - estimateTheaterTokens(trimmed));
    return trimmed;
  };

  // 优先保留最新楼层（从新到旧倒序吃预算，再翻回正序）
  const keptMessages: TheaterContextSnapshot['recentMessages'] = [];
  const chatBudget = Math.floor(maxInputTokens * 0.5);
  let chatRemaining = chatBudget;
  for (let i = snapshot.recentMessages.length - 1; i >= 0 && chatRemaining > 0; i--) {
    const msg = snapshot.recentMessages[i];
    const cost = estimateTheaterTokens(msg.text) + 6;
    if (cost <= chatRemaining) {
      keptMessages.push(msg);
      chatRemaining -= cost;
    } else if (keptMessages.length === 0) {
      const clipped = sliceToTokenBudget(msg.text, Math.max(32, chatRemaining - 6));
      if (clipped) keptMessages.push({ ...msg, text: clipped });
      chatRemaining = 0;
    } else {
      break;
    }
  }
  keptMessages.reverse();
  const chatUsed = chatBudget - chatRemaining;
  remaining = Math.max(0, remaining - chatUsed);

  const charDescription = takeText(snapshot.charDescription);
  const charPersonality = takeText(snapshot.charPersonality);
  const charScenario = takeText(snapshot.charScenario);
  const userPersona = takeText(snapshot.userPersona);
  const mvuStateText = takeText(snapshot.mvuStateText);
  const worldbookText = takeText(snapshot.worldbookText);
  const worldbookEntries =
    worldbookText !== snapshot.worldbookText ? undefined : snapshot.worldbookEntries;

  return {
    ...snapshot,
    charDescription,
    charPersonality,
    charScenario,
    userPersona,
    mvuStateText,
    worldbookText,
    worldbookEntries,
    recentMessages: keptMessages,
  };
}

function normalizeForDedup(text: string): string {
  return String(text ?? '').replace(/\s+/g, ' ').trim();
}

function isSnippetInPreset(
  rawSnippet: string,
  normalizedPreset: string,
  vars: { user: string; char: string },
): boolean {
  if (!normalizedPreset) return false;
  const rawNorm = normalizeForDedup(rawSnippet);
  const expandedNorm = normalizeForDedup(expandTheaterMacros(rawSnippet, vars));
  const candidates = expandedNorm && expandedNorm !== rawNorm ? [rawNorm, expandedNorm] : [rawNorm];

  for (const c of candidates) {
    if (!c) continue;
    if (normalizedPreset.includes(c)) return true;
    if (c.length > 160) {
      const midStart = Math.max(0, Math.floor((c.length - 48) / 2));
      const head = c.slice(0, 48);
      const mid = c.slice(midStart, midStart + 48);
      const tail = c.slice(-48);
      const hits =
        (normalizedPreset.includes(head) ? 1 : 0)
        + (normalizedPreset.includes(mid) ? 1 : 0)
        + (normalizedPreset.includes(tail) ? 1 : 0);
      if (hits >= 2) return true;
    }
  }
  return false;
}

/**
 * 走酒馆预设时按实际渲染文本自动去重：
 * - 已经出现在预设中的角色卡字段、用户人设和世界书条目自动跳过，避免发送两遍；
 * - 支持匹配展开 `{{user}}` / `{{char}}` 宏后的文本；
 * - 额外绑定的世界书、手动启用的原书禁用条目、最近聊天记录与 `<Tasks>` 一律保留。
 */
export function deduplicateTheaterContextAgainstPreset(
  snapshot: TheaterContextSnapshot,
  presetText: string,
): {
  context: TheaterContextSnapshot;
  omitted: { char: boolean; persona: boolean; worldbookCount: number };
} {
  const normPreset = normalizeForDedup(presetText);
  if (!normPreset) {
    return { context: snapshot, omitted: { char: false, persona: false, worldbookCount: 0 } };
  }

  const vars = { user: snapshot.userName, char: snapshot.charName };
  let charOmitted = false;
  let charDescription = snapshot.charDescription;
  let charPersonality = snapshot.charPersonality;
  let charScenario = snapshot.charScenario;

  if (charDescription?.trim() && isSnippetInPreset(charDescription, normPreset, vars)) {
    charDescription = '';
    charOmitted = true;
  }
  if (charPersonality?.trim() && isSnippetInPreset(charPersonality, normPreset, vars)) {
    charPersonality = '';
    charOmitted = true;
  }
  if (charScenario?.trim() && isSnippetInPreset(charScenario, normPreset, vars)) {
    charScenario = '';
    charOmitted = true;
  }

  let personaOmitted = false;
  let userPersona = snapshot.userPersona;
  if (userPersona?.trim() && isSnippetInPreset(userPersona, normPreset, vars)) {
    userPersona = '';
    personaOmitted = true;
  }

  let worldbookCount = 0;
  let worldbookText = snapshot.worldbookText;
  let worldbookEntries = snapshot.worldbookEntries;
  if (Array.isArray(snapshot.worldbookEntries)) {
    const kept: NonNullable<TheaterContextSnapshot['worldbookEntries']> = [];
    for (const entry of snapshot.worldbookEntries) {
      if (entry.content.trim() && isSnippetInPreset(entry.content, normPreset, vars)) {
        worldbookCount++;
      } else {
        kept.push(entry);
      }
    }
    worldbookEntries = kept;
    worldbookText = kept.map((e) => `[${e.book} · ${e.title}]\n${e.content.trim()}`).join('\n\n');
  } else if (worldbookText?.trim() && isSnippetInPreset(worldbookText, normPreset, vars)) {
    worldbookText = '';
    worldbookCount = 1;
  }

  return {
    context: {
      ...snapshot,
      charDescription,
      charPersonality,
      charScenario,
      userPersona,
      worldbookText,
      worldbookEntries,
    },
    omitted: { char: charOmitted, persona: personaOmitted, worldbookCount },
  };
}

const THINKING_PAIRED_RE = /<(think|thinking|thought|reasoning)\b[^>]*>[\s\S]*?<\/\1>/gi;
const THINKING_PREFILL_CLOSE_RE = /^(?:(?!<(?:think|thinking|thought|reasoning)\b)[\s\S])*?<\/(?:think|thinking|thought|reasoning)\s*>/i;
const THEATER_WIDGET_TOKEN_RE = /\uE000STN_WIDGET_\d+\uE001/g;

function extractWidgetTokens(raw: string): string[] {
  const hits = raw.match(THEATER_WIDGET_TOKEN_RE);
  return hits ? Array.from(new Set(hits)) : [];
}

function escapeThinkingDelimiter(raw: string): string {
  return raw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * 清理文本中的常见思考过程（支持成对 `<think>`/`<thinking>`/`<thought>`/`<reasoning>`、
 * ST 自定义 reasoning 分隔符，以及预设 prefill 预填开标签导致正文开头只剩闭合标签 `... </thinking>` 的情况）。
 */
export function stripTheaterThinkingBlocks(
  raw: string,
  opts?: { prefix?: string; suffix?: string },
): { text: string; stripped: boolean } {
  const input = String(raw ?? '');
  if (!input) return { text: input, stripped: false };
  let out = input;
  let stripped = false;

  const afterPaired = out.replace(THINKING_PAIRED_RE, (full) => {
    stripped = true;
    const kept = extractWidgetTokens(full);
    return kept.length ? kept.join('\n') : '';
  });
  out = afterPaired;

  const prefix = typeof opts?.prefix === 'string' ? opts.prefix.trim() : '';
  const suffix = typeof opts?.suffix === 'string' ? opts.suffix.trim() : '';
  if (prefix && suffix) {
    try {
      const customPaired = new RegExp(`${escapeThinkingDelimiter(prefix)}[\\s\\S]*?${escapeThinkingDelimiter(suffix)}`, 'gi');
      out = out.replace(customPaired, (full) => {
        stripped = true;
        const kept = extractWidgetTokens(full);
        return kept.length ? kept.join('\n') : '';
      });
    } catch { /* ignore invalid delimiter */ }
  }

  // Prefill 风格：模型开头漏出思考内容，直到首个闭合 </think(ing|thought|reasoning)>（且前面无同名开标签）
  const prefillMatch = THINKING_PREFILL_CLOSE_RE.exec(out);
  if (prefillMatch) {
    const kept = extractWidgetTokens(prefillMatch[0]);
    const rest = out.slice(prefillMatch[0].length);
    out = kept.length ? `${kept.join('\n')}\n${rest}` : rest;
    stripped = true;
  } else if (suffix && !out.includes(prefix || '\0') && out.includes(suffix) && /^<\/|\bend[_ -]?of\b|-->/i.test(suffix)) {
    const idx = out.indexOf(suffix);
    if (idx >= 0) {
      const cut = out.slice(0, idx + suffix.length);
      const kept = extractWidgetTokens(cut);
      const rest = out.slice(idx + suffix.length);
      out = kept.length ? `${kept.join('\n')}\n${rest}` : rest;
      stripped = true;
    }
  }

  if (!stripped) return { text: input, stripped: false };
  return {
    text: out.replace(/^\s*\n+/, '').trim(),
    stripped: true,
  };
}

/**
 * 兜底清洗近期聊天楼层文本：剥离常见思维链（含 prefill 与自定义 reasoning 标记）与 MVU 变量更新协议块，保留纯剧情正文。
 */
export function cleanTheaterChatSnippet(
  raw: unknown,
  reasoningDelimiters?: { prefix?: string; suffix?: string },
): string {
  const withoutThinking = stripTheaterThinkingBlocks(String(raw ?? ''), reasoningDelimiters).text;
  return withoutThinking
    .replace(/<(UpdateVariable|UpdateAnalysis|mvu_update|StatusPlaceHolderImpl)\b[^>]*>[\s\S]*?<\/\1>/gi, '')
    .replace(/<StatusPlaceHolderImpl\b[^>]*\/?>/gi, '')
    .trim();
}

const WHOLE_MESSAGE_WILDCARD_RE = /^\^?\s*\(?(?:\[\\s\\S\]|\.)\*\??\)?\s*\$?$/;

function unwrapRegexBody(raw: string): string {
  const input = String(raw ?? '').trim();
  if (input.startsWith('/')) {
    const lastSlash = input.lastIndexOf('/');
    if (lastSlash > 0 && /^[dgimsuvy]*$/i.test(input.slice(lastSlash + 1))) {
      return input.slice(1, lastSlash).trim();
    }
  }
  return input;
}

/**
 * 判断一条 `promptOnly` 正则是否适合在读取小剧场 `<recent_chat_reference>` 时执行：
 * - 无条件整楼通配 `^([\s\S]*)$` / `^(.*)$`：
 *   - 替换为空（如“不发历史用户输入”）一律跳过，避免把参考聊天记录清空；
 *   - 跨预设时替换非空（如主预设私有包裹标签 `<latest_user_input>` / `<ai_last_output>` / `<peip>`）跳过，避免污染小剧场预设。
 */
export function isSafeChatContextPromptRule(
  rule: TheaterRegexRule,
  opts?: { crossPreset?: boolean },
): boolean {
  const body = unwrapRegexBody(rule.findRegex);
  if (!WHOLE_MESSAGE_WILDCARD_RE.test(body)) return true;
  if (!rule.replaceString.trim()) return false;
  if (opts?.crossPreset) return false;
  return true;
}

const MVU_TITLE_INIT_RE = /^\s*\[?\s*init\s*var\s*\]?(?:\s|$|[:：\-_])/i;
const MVU_TITLE_TAG_RE = /^\s*\[?\s*mvu[_\s-]*(?:update|rules?|schema|init|format)\s*\]?/i;
const MVU_TITLE_CN_RE = /(?:^|[\s【\[（(·\-_/])(?:变量更新规则|变量处理指令|变量更新指令|变量更新格式|初始变量|MVU\s*更新规则|MVU\s*变量更新)(?:$|[\s】\]）)·\-_/])/i;
const MVU_CONTENT_TAG_RE = /<\/?(?:UpdateVariable|mvu_update)\b/i;
const MVU_CONTENT_LODASH_RE = /\b_\.(?:set|add|assign|insert|remove)\s*\(/;
const MVU_CONTENT_JSON_PATCH_RE = /(?:json[\s_-]*patch[\s\S]{0,400}"op"\s*:\s*"(?:replace|add|remove)")|(?:"op"\s*:\s*"(?:replace|add|remove)"[\s\S]{0,400}"path"\s*:\s*"\/)/i;

/**
 * 判定世界书条目是否属于纯 MVU 初始化 / 变量更新协议工程条目。
 * 注意：绝不拦截带 `getvar` / `stat_data` / `<%` 条件的阶段人设与剧情设定条目。
 */
export function isMvuUpdateRuleWorldEntry(entry: { title?: string; content?: string }): boolean {
  const title = String(entry.title ?? '');
  if (MVU_TITLE_INIT_RE.test(title) || MVU_TITLE_TAG_RE.test(title) || MVU_TITLE_CN_RE.test(title)) {
    return true;
  }
  const content = String(entry.content ?? '');
  if (!content) return false;
  return MVU_CONTENT_TAG_RE.test(content)
    || MVU_CONTENT_LODASH_RE.test(content)
    || MVU_CONTENT_JSON_PATCH_RE.test(content);
}

const MVU_META_KEYS = new Set(['$meta', '__meta', '$__META_EXTENSIBLE__', 'extensible']);

function stripMvuMeta(value: unknown): unknown {
  if (value === undefined || value === null) return undefined;
  if (typeof value === 'string') return value;
  if (typeof value === 'number' || typeof value === 'boolean') return value;
  if (Array.isArray(value)) {
    const arr = value
      .map((item) => stripMvuMeta(item))
      .filter((item) => item !== undefined);
    return arr.length ? arr : undefined;
  }
  if (typeof value === 'object') {
    const out: Record<string, unknown> = {};
    let hasKey = false;
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (MVU_META_KEYS.has(k)) continue;
      const cleaned = stripMvuMeta(v);
      if (cleaned !== undefined) {
        out[k] = cleaned;
        hasKey = true;
      }
    }
    return hasKey ? out : undefined;
  }
  return undefined;
}

/** 将当前楼层 MVU `stat_data` 格式化为干净的只读背景状态文本（剔除内部 `$meta` 等字段）。 */
export function formatMvuStateSnapshot(statData: unknown, maxChars = 4000): string {
  const cleaned = stripMvuMeta(statData);
  if (cleaned === undefined || typeof cleaned !== 'object' || cleaned === null) return '';
  if (Array.isArray(cleaned) && cleaned.length === 0) return '';
  if (!Array.isArray(cleaned) && Object.keys(cleaned as Record<string, unknown>).length === 0) return '';
  let json = '';
  try {
    json = JSON.stringify(cleaned, null, 2);
  } catch {
    return '';
  }
  if (!json) return '';
  const limit = Math.max(120, Math.floor(maxChars));
  return json.length > limit ? `${json.slice(0, limit)}…` : json;
}

/** 按单本世界书的自定义条目勾选过滤；未单独配置时默认取该书所有已启用条目（可选默认跳过 MVU 更新规则）。 */
export function selectWorldBookEntries<T extends { uid: string; title?: string; enabled: boolean; content: string }>(
  entries: readonly T[],
  savedUids: readonly string[] | undefined,
  opts?: { excludeMvuUpdateRules?: boolean },
): T[] {
  if (savedUids === undefined) {
    return entries.filter((e) => {
      if (!e.enabled || !e.content.trim()) return false;
      if (opts?.excludeMvuUpdateRules && isMvuUpdateRuleWorldEntry(e)) return false;
      return true;
    });
  }
  const allowed = new Set(savedUids);
  return entries.filter((e) => allowed.has(e.uid) && e.content.trim().length > 0);
}

export function collectTheaterTags(prompts: readonly TheaterPromptItem[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of prompts) {
    for (const tag of item.tags) {
      if (!seen.has(tag)) {
        seen.add(tag);
        out.push(tag);
      }
    }
  }
  return out;
}

export function filterTheaterPrompts(
  prompts: readonly TheaterPromptItem[],
  opts: { query?: string; tag?: string; onlyEnabled?: boolean; mode?: 'all' | TheaterPromptMode },
): TheaterPromptItem[] {
  const q = String(opts.query ?? '').trim().toLowerCase();
  const tag = String(opts.tag ?? 'all').trim();
  const mode = opts.mode ?? 'all';
  return prompts.filter((item) => {
    if (opts.onlyEnabled && !item.enabled) return false;
    if (mode !== 'all' && item.mode !== mode) return false;
    if (tag && tag !== 'all' && !item.tags.includes(tag)) return false;
    if (!q) return true;
    const hay = `${item.title}\n${item.text}\n${item.tags.join(' ')}`.toLowerCase();
    return hay.includes(q);
  });
}

export function deriveTheaterTitle(promptTitle: string, content: string): string {
  const cleanPrompt = String(promptTitle ?? '').replace(/[\r\n\t]+/g, ' ').trim();
  const stripped = String(content ?? '')
    .replace(/<details[^>]*>\s*<summary[^>]*>([^<]{1,40})<\/summary>/i, '$1\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/^#+\s*/gm, '')
    .trim();
  const firstLine = stripped.split(/\r?\n/).map((line) => line.trim()).find(Boolean) ?? '';
  if (cleanPrompt && cleanPrompt !== '临时灵感') return cleanPrompt.slice(0, 48);
  if (firstLine) return firstLine.length > 26 ? `${firstLine.slice(0, 26)}…` : firstLine;
  return '小剧场';
}

export function buildTheaterMessages(params: {
  config: TheaterConfig;
  context: TheaterContextSnapshot;
  selectedPrompts: readonly TheaterPromptItem[];
  adHocIdea?: string;
  skipEmptyCharBlock?: boolean;
  continueFrom?: string;
  rng?: () => number;
}): {
  messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }>;
  usedTitles: string[];
} {
  const { config, context, selectedPrompts, skipEmptyCharBlock = false, continueFrom, rng } = params;
  const userName = context.userName.trim() || 'User';
  const charName = context.charName.trim() || 'Char';
  const expand = (text: string) => expandTheaterMacros(text, { user: userName, char: charName, rng });

  const sysLines: string[] = [
    '你是一位擅长短篇番外与日常互动的小剧场创作者。',
    '你会收到角色设定、世界观参考与近期聊天记录作为背景素材，它们仅用于保持人设、口吻与关系一致。',
    '严禁直接续写主聊天剧情，也不要解释你的写作思路，请直接用中文输出符合任务要求的小剧场正文。',
    '严禁在正文末尾附带任何变量更新块（如 <UpdateVariable>、<Analysis>、JSON Patch、_.set 等）或主线状态栏代码，除非本次 <Tasks> 明确要求。',
  ];
  const extraSys = expand(config.customSystemPrompt).trim();
  if (extraSys) sysLines.push(extraSys);

  const contextBlocks: string[] = [];
  if (config.includeChar) {
    const hasCharDetails = Boolean(
      context.charDescription?.trim() || context.charPersonality?.trim() || context.charScenario?.trim(),
    );
    if (hasCharDetails || !skipEmptyCharBlock) {
      const charParts: string[] = [`角色名称：${charName}`];
      if (context.charDescription?.trim()) charParts.push(`角色描述：\n${context.charDescription.trim()}`);
      if (context.charPersonality?.trim()) charParts.push(`角色性格：\n${context.charPersonality.trim()}`);
      if (context.charScenario?.trim()) charParts.push(`场景背景：\n${context.charScenario.trim()}`);
      contextBlocks.push(`<character_reference>\n${charParts.join('\n\n')}\n</character_reference>`);
    }
  }
  if (config.includePersona && context.userPersona?.trim()) {
    contextBlocks.push(`<user_persona name="${userName}">\n${context.userPersona.trim()}\n</user_persona>`);
  }
  if (config.includeMvuState && context.mvuStateText?.trim()) {
    contextBlocks.push(
      `<mvu_state_reference note="仅作只读背景状态参考，请勿输出变量更新指令">\n${context.mvuStateText.trim()}\n</mvu_state_reference>`,
    );
  }
  if (config.includeWorldbook && context.worldbookText?.trim()) {
    contextBlocks.push(`<worldbook_reference>\n${context.worldbookText.trim()}\n</worldbook_reference>`);
  }
  if (config.includeChat && context.recentMessages.length > 0) {
    const lines = context.recentMessages.map((msg) => `${msg.name}：${msg.text}`);
    contextBlocks.push(`<recent_chat_reference>\n${lines.join('\n\n')}\n</recent_chat_reference>`);
  }

  const tasks: string[] = [];
  const usedTitles: string[] = [];
  for (const item of selectedPrompts) {
    const expanded = expand(item.text).trim();
    if (!expanded) continue;
    usedTitles.push(item.title);
    tasks.push(`【${item.title}】\n${expanded}`);
  }
  const adHoc = expand(params.adHocIdea ?? '').trim();
  if (adHoc) {
    usedTitles.push('临时灵感');
    tasks.push(`【本次额外灵感 / 要求】\n${adHoc}`);
  }
  if (!tasks.length) {
    const fallback = DEFAULT_THEATER_PROMPTS[0];
    usedTitles.push(fallback.title);
    tasks.push(`【${fallback.title}】\n${expand(fallback.text)}`);
  }

  const userSections: string[] = [];
  if (contextBlocks.length) {
    userSections.push('以下是仅作背景参考的素材（请勿续写）：\n\n' + contextBlocks.join('\n\n'));
  }
  userSections.push(
    '请严格按照以下 <Tasks> 中的要求创作小剧场并直接输出正文：\n<Tasks>\n'
    + tasks.join('\n\n')
    + '\n</Tasks>',
  );

  const messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }> = [
    { role: 'system', content: sysLines.join('\n') },
    { role: 'user', content: userSections.join('\n\n') },
  ];
  const prev = String(continueFrom ?? '').trim();
  if (prev) {
    messages.push(
      { role: 'assistant', content: prev },
      {
        role: 'user',
        content: '请紧接上面已写完的内容继续往下写，不要重复前面已经输出过的段落或代码，直接无缝衔接输出后续部分。',
      },
    );
  }
  return { messages, usedTitles };
}

/** 将续写片段无缝拼接到已有输出后，自动避免重叠重复与 HTML 标签内误插换行。 */
export function joinTheaterContinuation(existing: string, addition: string): string {
  const prev = String(existing ?? '');
  const next = String(addition ?? '');
  if (!prev) return next;
  if (!next) return prev;
  if (next.startsWith(prev)) return next;
  if (prev.endsWith(next.trim())) return prev;

  const trimmedPrev = prev.trimEnd();
  const trimmedNext = next.trimStart();
  if (!trimmedPrev) return trimmedNext;
  if (!trimmedNext) return trimmedPrev;

  // 若续写开头复述了上一段结尾（>= 24 字符），自动去掉重复部分
  const maxOverlap = Math.min(200, trimmedPrev.length, trimmedNext.length);
  for (let len = maxOverlap; len >= 24; len--) {
    if (trimmedPrev.endsWith(trimmedNext.slice(0, len))) {
      return trimmedPrev + trimmedNext.slice(len);
    }
  }

  // 若上一段本身以换行结束、或停在未闭合 HTML 标签中，直接拼接避免破坏标签
  const endsWithNewline = /\r?\n$/.test(prev);
  const insideOpenTag = /<[^>]*$/.test(trimmedPrev);
  if (endsWithNewline || insideOpenTag || trimmedNext.startsWith('</')) {
    return `${trimmedPrev}${trimmedNext}`;
  }
  return `${trimmedPrev}\n${trimmedNext}`;
}

export function serializeTheaterPrompts(prompts: readonly TheaterPromptItem[]): string {
  const bundle: TheaterPromptBundle = {
    format: 'starport-theater-prompts',
    version: 1,
    exportedAt: new Date().toISOString(),
    prompts: prompts.map((item) => ({ ...item, tags: [...item.tags] })),
  };
  return JSON.stringify(bundle, null, 2);
}

function applyImportOptions(items: TheaterPromptItem[], opts?: TheaterImportOptions): TheaterPromptItem[] {
  const extraTags = normalizeTheaterTags(opts?.extraTag ?? '');
  if (!extraTags.length) return items;
  return items.map((item) => ({
    ...item,
    tags: normalizeTheaterTags([...item.tags, ...extraTags]),
  }));
}

/**
 * 将世界书条目列表转为小剧场题词（供酒馆世界书 JSON 文件或已安装世界书直导复用）。
 */
export function worldEntriesToTheaterPrompts(
  entries: ReadonlyArray<{
    uid?: string | number;
    title?: string;
    comment?: string;
    key?: string[] | string;
    keys?: string[] | string;
    content?: string;
    enabled?: boolean;
    disable?: boolean;
  }>,
  opts?: TheaterImportOptions,
): TheaterPromptItem[] {
  const defaultMode: TheaterPromptMode = opts?.defaultMode === 'fixed' ? 'fixed' : 'random';
  const onlyEnabled = opts?.onlyEnabled === true;
  const out: TheaterPromptItem[] = [];

  entries.forEach((raw, idx) => {
    const enabled = raw.enabled !== undefined ? Boolean(raw.enabled) : raw.disable !== true;
    if (onlyEnabled && !enabled) return;
    const text = String(raw.content ?? '').trim();
    if (!text) return;
    const keyList = Array.isArray(raw.key)
      ? raw.key
      : Array.isArray(raw.keys)
        ? raw.keys
        : typeof raw.key === 'string'
          ? [raw.key]
          : typeof raw.keys === 'string'
            ? [raw.keys]
            : [];
    const fallbackKey = keyList.map((k) => String(k ?? '').trim()).filter(Boolean).slice(0, 2).join(' / ');
    const title = (String(raw.title ?? '').trim() || String(raw.comment ?? '').trim() || fallbackKey)
      .replace(/[\r\n\t]+/g, ' ')
      .trim()
      .slice(0, 48)
      || deriveTheaterTitle('', text);

    out.push({
      id: `thp_wb_${Date.now().toString(36)}_${idx}_${Math.random().toString(36).slice(2, 5)}`,
      title,
      text,
      tags: [],
      mode: defaultMode,
      enabled,
    });
  });

  return applyImportOptions(out, opts);
}

/**
 * 智能识别 JSON 导入：
 * 1. 星港导出的 `starport-theater-prompts` 包
 * 2. 社区小剧场脚本导出的提示词数组（`[{ title, text, tags, mode, enabled }]`）
 * 3. 酒馆世界书 JSON（`{ entries: { "0": { comment, key, content, disable } } }` 或 `{ entries: [...] }`）
 */
export function parseTheaterPromptsImport(
  rawJson: string,
  opts?: TheaterImportOptions,
): { items: TheaterPromptItem[]; kind: 'bundle' | 'array' | 'worldbook' } {
  const parsed = JSON.parse(rawJson) as unknown;
  const defaultMode: TheaterPromptMode = opts?.defaultMode === 'fixed' ? 'fixed' : 'random';

  if (Array.isArray(parsed)) {
    const items = parsed
      .map((entry, idx) => normalizeTheaterPrompt(entry, idx, defaultMode))
      .filter((item): item is TheaterPromptItem => Boolean(item));
    if (!items.length) throw new Error('JSON 数组中没有有效的小剧场题词。');
    return { items: applyImportOptions(items, opts), kind: 'array' };
  }

  if (parsed && typeof parsed === 'object') {
    const obj = parsed as Record<string, unknown>;
    // 原版小剧场脚本导出格式：{ fixedPrompts, randomPrompts } 或 { data: { fixedPrompts, randomPrompts } } 或 { prompts: { fixed, random } }
    const dataObj = obj.data && typeof obj.data === 'object' ? (obj.data as Record<string, unknown>) : null;
    const promptsObj = obj.prompts && typeof obj.prompts === 'object' && !Array.isArray(obj.prompts)
      ? (obj.prompts as Record<string, unknown>)
      : null;
    const fixedList = Array.isArray(obj.fixedPrompts)
      ? obj.fixedPrompts
      : Array.isArray(dataObj?.fixedPrompts)
        ? (dataObj!.fixedPrompts as unknown[])
        : Array.isArray(promptsObj?.fixed)
          ? (promptsObj!.fixed as unknown[])
          : null;
    const randomList = Array.isArray(obj.randomPrompts)
      ? obj.randomPrompts
      : Array.isArray(dataObj?.randomPrompts)
        ? (dataObj!.randomPrompts as unknown[])
        : Array.isArray(promptsObj?.random)
          ? (promptsObj!.random as unknown[])
          : null;
    if (fixedList || randomList) {
      const items: TheaterPromptItem[] = [];
      (fixedList ?? []).forEach((entry, idx) => {
        const norm = normalizeTheaterPrompt(entry, idx, 'fixed');
        if (norm) items.push({ ...norm, mode: 'fixed' });
      });
      (randomList ?? []).forEach((entry, idx) => {
        const norm = normalizeTheaterPrompt(entry, idx + 10000, 'random');
        if (norm) items.push({ ...norm, mode: 'random' });
      });
      if (!items.length) throw new Error('这份脚本备份中没有可导入的有效题词。');
      return { items: applyImportOptions(items, opts), kind: 'bundle' };
    }

    const promptList = Array.isArray(obj.prompts)
      ? obj.prompts
      : Array.isArray(obj.items)
        ? obj.items
        : obj.data && typeof obj.data === 'object' && Array.isArray((obj.data as Record<string, unknown>).prompts)
          ? ((obj.data as Record<string, unknown>).prompts as unknown[])
          : null;

    if (promptList) {
      const items = promptList
        .map((entry, idx) => normalizeTheaterPrompt(entry, idx, defaultMode))
        .filter((item): item is TheaterPromptItem => Boolean(item));
      if (!items.length) throw new Error('文件中没有可导入的小剧场题词。');
      return { items: applyImportOptions(items, opts), kind: 'bundle' };
    }

    // 酒馆世界书 JSON（`entries` 对象或数组）
    if (obj.entries && typeof obj.entries === 'object') {
      const rawEntries = Array.isArray(obj.entries)
        ? obj.entries
        : Object.values(obj.entries as Record<string, unknown>);
      const wbEntries = rawEntries.filter((e): e is Record<string, unknown> => Boolean(e && typeof e === 'object'));
      const bookName = typeof obj.name === 'string' && obj.name.trim() ? obj.name.trim() : '';
      const mergedOpts: TheaterImportOptions = {
        ...opts,
        extraTag: opts?.extraTag?.trim() || bookName,
      };
      const items = worldEntriesToTheaterPrompts(wbEntries, mergedOpts);
      if (!items.length) throw new Error('这份世界书 JSON 中没有可导入的非空条目。');
      return { items, kind: 'worldbook' };
    }
  }

  throw new Error('未识别到有效的 JSON 格式（支持星港题库备份、提示词数组或酒馆世界书 JSON）。');
}

function extractHeadingAndBody(block: string): { title: string; text: string } {
  const clean = block.trim();
  const lines = clean.split('\n');
  const first = lines[0]?.trim() ?? '';
  const rest = lines.slice(1).join('\n').trim();

  // Markdown 标题：# 标题\n正文
  const md = /^#{1,4}\s+(.+)$/.exec(first);
  if (md && rest) return { title: md[1].trim().slice(0, 48), text: rest };

  // 【标题】\n正文 或 【标题】正文
  const bracket = /^【([^】]{1,40})】\s*(.*)$/.exec(first);
  if (bracket) {
    const body = [bracket[2].trim(), rest].filter(Boolean).join('\n').trim();
    if (body) return { title: bracket[1].trim(), text: body };
  }

  // 1. 标题：正文 或 1、正文
  const numbered = /^\d+[.、)）]\s+(.+)$/.exec(first);
  if (numbered) {
    const full = [numbered[1].trim(), rest].filter(Boolean).join('\n').trim();
    const colon = /^([^：:]{2,24})[：:]\s*(.+)$/s.exec(full);
    if (colon && colon[2].trim()) {
      return { title: colon[1].trim(), text: colon[2].trim() };
    }
    return { title: deriveTheaterTitle('', full), text: full };
  }

  // 标题：正文（单行或首行短标题 + 换行正文）
  if (rest && first.length <= 32 && !/[。！？.!?]$/.test(first)) {
    return { title: first.replace(/[：:]$/, '').trim(), text: rest };
  }
  return { title: deriveTheaterTitle('', clean), text: clean };
}

/**
 * 批量文本导入（支持 TXT / MD 文件或直接粘贴）：
 * 自动按以下优先级智能拆分为多条题词：
 * 1. 显式分隔线（`---` / `===` / `***` 独占一行）
 * 2. Markdown 标题分段（`# ` / `## `）或 `【标题】` 开头分段
 * 3. 空行分段（双换行）
 * 4. 多行列表（每行 1 条，至少 2 行非空内容）
 */
export function parseTheaterTextImport(rawText: string, opts?: TheaterImportOptions): TheaterPromptItem[] {
  const normalized = String(rawText ?? '').replace(/\r\n?/g, '\n').trim();
  if (!normalized) return [];

  const defaultMode: TheaterPromptMode = opts?.defaultMode === 'fixed' ? 'fixed' : 'random';

  // 0. 兼容原版小剧场脚本格式：$标题【标签1，标签2】\n正文 或 ¥标题【标签】\n正文
  if (/^(?:[$¥])\s*\S/m.test(normalized)) {
    const dollarBlocks = normalized.split(/(?:^|\n)(?=[$¥])/);
    const dollarItems: TheaterPromptItem[] = [];
    dollarBlocks.forEach((rawBlock, idx) => {
      const trimmed = rawBlock.trim();
      if (!trimmed || (!trimmed.startsWith('$') && !trimmed.startsWith('¥'))) return;
      const bodyAll = trimmed.slice(1);
      const nl = bodyAll.indexOf('\n');
      if (nl < 0) return;
      const headerRaw = bodyAll.slice(0, nl).trim();
      const text = bodyAll.slice(nl + 1).trim();
      if (!text) return;
      let title = headerRaw;
      let tags: string[] = [];
      const tagMatch = /[【\[]([^】\]]+)[】\]]/.exec(headerRaw);
      if (tagMatch) {
        title = headerRaw.replace(/[【\[][^】\]]+[】\]]/, '').trim();
        tags = normalizeTheaterTags(tagMatch[1]);
      }
      dollarItems.push({
        id: `thp_dlr_${Date.now().toString(36)}_${idx}_${Math.random().toString(36).slice(2, 5)}`,
        title: (title || deriveTheaterTitle('', text)).slice(0, 48),
        text,
        tags,
        mode: defaultMode,
        enabled: true,
      });
    });
    if (dollarItems.length > 0) {
      return applyImportOptions(dollarItems, opts);
    }
  }

  let blocks: string[] = [];

  if (/^\s*(?:-{3,}|={3,}|\*{3,})\s*$/m.test(normalized)) {
    blocks = normalized.split(/^\s*(?:-{3,}|={3,}|\*{3,})\s*$/m);
  } else if ((normalized.match(/^#{1,4}\s+\S/gm) || []).length >= 2) {
    blocks = normalized.split(/(?=^#{1,4}\s+\S)/m);
  } else if ((normalized.match(/^【[^】]{1,40}】/gm) || []).length >= 2) {
    blocks = normalized.split(/(?=^【[^】]{1,40}】)/m);
  } else if (/\n\s*\n/.test(normalized)) {
    blocks = normalized.split(/\n\s*\n+/);
  } else {
    const lines = normalized.split('\n').map((l) => l.trim()).filter(Boolean);
    blocks = lines.length >= 2 ? lines : [normalized];
  }

  const items: TheaterPromptItem[] = [];
  blocks.forEach((rawBlock, idx) => {
    const clean = rawBlock.trim();
    if (!clean) return;
    const { title, text } = extractHeadingAndBody(clean);
    if (!text) return;
    items.push({
      id: `thp_txt_${Date.now().toString(36)}_${idx}_${Math.random().toString(36).slice(2, 5)}`,
      title,
      text,
      tags: [],
      mode: defaultMode,
      enabled: true,
    });
  });

  return applyImportOptions(items, opts);
}

export function mergeTheaterPrompts(
  existing: readonly TheaterPromptItem[],
  incoming: readonly TheaterPromptItem[],
): { merged: TheaterPromptItem[]; added: number; skipped: number } {
  const merged = existing.map((item) => ({ ...item, tags: [...item.tags] }));
  const seenText = new Set(merged.map((item) => `${item.title.trim()}::${item.text.trim()}`));
  const seenIds = new Set(merged.map((item) => item.id));
  let added = 0;
  let skipped = 0;
  for (const item of incoming) {
    const sig = `${item.title.trim()}::${item.text.trim()}`;
    if (seenText.has(sig)) {
      skipped++;
      continue;
    }
    let id = item.id;
    while (seenIds.has(id)) {
      id = `thp_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
    }
    seenText.add(sig);
    seenIds.add(id);
    merged.push({ ...item, id, builtin: undefined, tags: [...item.tags] });
    added++;
  }
  return { merged, added, skipped };
}

/** 按归一化后的「标题 + 正文」清理重复题词；若重复项中有启用状态，则保留启用状态。 */
export function deduplicateTheaterPrompts(
  prompts: readonly TheaterPromptItem[],
): { items: TheaterPromptItem[]; removed: number } {
  const items: TheaterPromptItem[] = [];
  const indexBySig = new Map<string, number>();
  let removed = 0;
  for (const raw of prompts) {
    const sig = `${raw.title.replace(/\s+/g, ' ').trim().toLowerCase()}::${raw.text.replace(/\s+/g, ' ').trim().toLowerCase()}`;
    const existingIdx = indexBySig.get(sig);
    if (existingIdx !== undefined) {
      if (raw.enabled && !items[existingIdx].enabled) {
        items[existingIdx] = { ...items[existingIdx], enabled: true };
      }
      if (raw.tags.length > 0) {
        items[existingIdx] = {
          ...items[existingIdx],
          tags: normalizeTheaterTags([...items[existingIdx].tags, ...raw.tags]),
        };
      }
      removed++;
      continue;
    }
    indexBySig.set(sig, items.length);
    items.push({ ...raw, tags: [...raw.tags] });
  }
  return { items, removed };
}

// ------------------------------------------------ 正则美化与 HTML 沙盒 ---

function normalizeSubstituteRegex(raw: unknown): 0 | 1 | 2 {
  const n = Number(raw);
  if (n === 1 || n === 2) return n;
  return 0;
}

function normalizeTrimStrings(raw: unknown): string[] {
  const list = Array.isArray(raw)
    ? raw
    : typeof raw === 'string'
      ? raw.split(/\r?\n/)
      : [];
  const out: string[] = [];
  for (const item of list) {
    const s = String(item ?? '');
    if (s.length > 0) out.push(s);
  }
  return out;
}

/**
 * 归一化单条正则美化规则，兼容：
 * - 星港小剧场规则（`name`/`findRegex`/`replaceString`/`enabled`）
 * - 酒馆原生正则（`scriptName`/`findRegex`/`replaceString`/`trimStrings`/`disabled`/`substituteRegex`）
 * - 酒馆助手正则（`script_name`/`find_regex`/`replace_string`/`trim_strings`/`enabled`/`substitute_regex`）
 */
export function normalizeTheaterRegexRule(raw: unknown, idx = 0): TheaterRegexRule | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const findRegex = String(obj.findRegex ?? obj.find_regex ?? obj.pattern ?? '').trim();
  if (!findRegex) return null;
  const replaceString = String(obj.replaceString ?? obj.replace_string ?? obj.replace ?? '');
  const rawName = String(obj.name ?? obj.scriptName ?? obj.script_name ?? '').replace(/[\r\n\t]+/g, ' ').trim();
  const id = String(obj.id ?? '').trim()
    || `thrx_${Date.now().toString(36)}_${idx}_${Math.random().toString(36).slice(2, 6)}`;

  let enabled = true;
  if (typeof obj.enabled === 'boolean') enabled = obj.enabled;
  else if (typeof obj.disabled === 'boolean') enabled = !obj.disabled;

  let placement: number[] | undefined;
  if (Array.isArray(obj.placement)) {
    placement = obj.placement.map((v) => Number(v)).filter((n) => Number.isInteger(n));
  } else if (obj.source && typeof obj.source === 'object') {
    const src = obj.source as Record<string, unknown>;
    const mapped: number[] = [];
    if (src.user_input) mapped.push(1);
    if (src.ai_output) mapped.push(2);
    if (src.slash_command) mapped.push(3);
    if (src.world_info) mapped.push(5);
    if (src.reasoning) mapped.push(6);
    placement = mapped;
  }

  const dest = obj.destination && typeof obj.destination === 'object'
    ? (obj.destination as Record<string, unknown>)
    : undefined;
  const promptOnly = typeof obj.promptOnly === 'boolean'
    ? obj.promptOnly
    : dest && typeof dest.prompt === 'boolean'
      ? dest.prompt
      : undefined;
  const markdownOnly = typeof obj.markdownOnly === 'boolean'
    ? obj.markdownOnly
    : dest && typeof dest.display === 'boolean'
      ? dest.display
      : undefined;
  const rawMinDepth = obj.minDepth !== undefined ? obj.minDepth : obj.min_depth;
  const minDepth = rawMinDepth === null
    ? null
    : typeof rawMinDepth === 'number' && Number.isFinite(rawMinDepth)
      ? rawMinDepth
      : undefined;
  const rawMaxDepth = obj.maxDepth !== undefined ? obj.maxDepth : obj.max_depth;
  const maxDepth = rawMaxDepth === null
    ? null
    : typeof rawMaxDepth === 'number' && Number.isFinite(rawMaxDepth)
      ? rawMaxDepth
      : undefined;

  return {
    id,
    name: (rawName || `正则规则 ${idx + 1}`).slice(0, 64),
    findRegex,
    replaceString,
    trimStrings: normalizeTrimStrings(obj.trimStrings ?? obj.trim_strings),
    enabled,
    substituteRegex: normalizeSubstituteRegex(obj.substituteRegex ?? obj.substitute_regex),
    ...(placement !== undefined ? { placement } : {}),
    ...(promptOnly !== undefined ? { promptOnly } : {}),
    ...(markdownOnly !== undefined ? { markdownOnly } : {}),
    ...(minDepth !== undefined ? { minDepth } : {}),
    ...(maxDepth !== undefined ? { maxDepth } : {}),
  };
}

/**
 * 按酒馆原生作用域规则过滤联动正则：
 * - `prompt`（读取近期聊天记录去思维链/水印）：仅保留 `promptOnly: true` 规则，校验 `placement` 与 `minDepth`/`maxDepth`；
 * - `display`（预览渲染小剧场输出）：保留 `markdownOnly: true` 或直接生效（`!markdownOnly && !promptOnly`）规则，排除 `promptOnly: true`。
 */
export function filterStRegexRulesForTheater(
  rules: readonly TheaterRegexRule[],
  opts: { stage: 'prompt' | 'display'; placement?: number; depth?: number },
): TheaterRegexRule[] {
  const depth = typeof opts.depth === 'number' && Number.isFinite(opts.depth) ? opts.depth : 0;
  const targetPlacement = opts.stage === 'display' ? (opts.placement ?? 2) : opts.placement;

  return rules.filter((rule) => {
    if (!rule.enabled || !rule.findRegex.trim()) return false;
    if (opts.stage === 'prompt') {
      if (!rule.promptOnly) return false;
    } else {
      if (rule.promptOnly && !rule.markdownOnly) return false;
      if (!rule.markdownOnly && rule.promptOnly) return false;
    }
    if (Array.isArray(rule.placement) && rule.placement.length > 0 && targetPlacement !== undefined) {
      if (!rule.placement.includes(targetPlacement)) return false;
    }
    if (typeof rule.minDepth === 'number' && rule.minDepth >= -1 && depth < rule.minDepth) return false;
    if (typeof rule.maxDepth === 'number' && rule.maxDepth >= 0 && depth > rule.maxDepth) return false;
    return true;
  });
}

function escapeRegExpLiteral(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** 单条正则单次执行超过此毫秒数时判定为慢正则并触发会话级熔断（对齐 Luker 阈值）。 */
export const THEATER_REGEX_SLOW_THRESHOLD_MS = 500;

export interface TheaterSlowRegexHit {
  id: string;
  name: string;
  elapsedMs: number;
}

export interface ApplyTheaterRegexOptions {
  pausedRuleIds?: ReadonlySet<string>;
  slowThresholdMs?: number;
  now?: () => number;
  protectHtmlWidgets?: boolean;
  keepWidgetTokens?: boolean;
}

const HTML_WIDGET_SIGNATURE_RE = /(?:<!doctype\s+html\b|<html\b|<style\b|<script\b)/i;
const HTML_WIDGET_CONTAINER_RE = /<(?:div|section|article|table|details|svg|canvas)\b/i;
const HTML_WIDGET_ATTR_RE = /\b(?:style|class)\s*=/i;

/**
 * 识别产出完整 HTML 美化卡片 / 独立组件的显示正则规则。
 * 排除仅做外层包裹的短标签规则（如 `<details><summary>摘要</summary>$1</details>`、`<div style="...">$1</div>`、`Ruby` 注音）。
 */
export function isTheaterHtmlWidgetRule(rule: Pick<TheaterRegexRule, 'replaceString'>): boolean {
  const rep = String(rule.replaceString ?? '');
  if (!rep.trim()) return false;
  if (HTML_WIDGET_SIGNATURE_RE.test(rep)) return true;
  return rep.length >= 240 && HTML_WIDGET_CONTAINER_RE.test(rep) && HTML_WIDGET_ATTR_RE.test(rep);
}

/** 迭代还原 `applyTheaterRegexRules({ protectHtmlWidgets: true, keepWidgetTokens: true })` 暂存的 HTML 卡片占位符。 */
export function restoreTheaterProtectedWidgets(
  text: string,
  widgets: ReadonlyMap<string, string>,
): string {
  let out = String(text ?? '');
  if (!out || widgets.size === 0) return out;
  for (let pass = 0; pass < 4; pass++) {
    let changed = false;
    const next = out.replace(THEATER_WIDGET_TOKEN_RE, (token) => {
      const val = widgets.get(token);
      if (val === undefined) return token;
      changed = true;
      return val;
    });
    out = next;
    if (!changed) break;
  }
  return out;
}

const REGEX_COMPILE_CACHE = new Map<string, RegExp | null>();
const REGEX_COMPILE_CACHE_MAX = 256;

/** 清空编译后的正则 LRU 缓存（供测试隔离或重置使用）。 */
export function clearTheaterRegexCache(): void {
  REGEX_COMPILE_CACHE.clear();
}

/** 解析 `/pattern/flags` 形式的酒馆正则字面量（或普通正则字符串），带 LRU 编译缓存。 */
export function parseStRegexLiteral(raw: string): RegExp | null {
  const input = String(raw ?? '').trim();
  if (!input) return null;

  if (REGEX_COMPILE_CACHE.has(input)) {
    const cached = REGEX_COMPILE_CACHE.get(input) ?? null;
    REGEX_COMPILE_CACHE.delete(input);
    REGEX_COMPILE_CACHE.set(input, cached);
    if (cached && (cached.global || cached.sticky)) {
      cached.lastIndex = 0;
    }
    return cached;
  }

  let pattern = input;
  let flags = 'g';

  if (input.startsWith('/')) {
    const lastSlash = input.lastIndexOf('/');
    if (lastSlash > 0) {
      const candidateFlags = input.slice(lastSlash + 1);
      if (/^[dgimsuvy]*$/i.test(candidateFlags)) {
        pattern = input.slice(1, lastSlash);
        const allowed = new Set(['d', 'g', 'i', 'm', 's', 'u', 'v', 'y']);
        const unique: string[] = [];
        for (const ch of candidateFlags.toLowerCase()) {
          if (allowed.has(ch) && !unique.includes(ch)) unique.push(ch);
        }
        flags = unique.join('');
      }
    }
  }

  let compiled: RegExp | null = null;
  try {
    compiled = new RegExp(pattern, flags);
  } catch {
    compiled = null;
  }

  if (REGEX_COMPILE_CACHE.size >= REGEX_COMPILE_CACHE_MAX) {
    const oldestKey = REGEX_COMPILE_CACHE.keys().next().value;
    if (oldestKey !== undefined) REGEX_COMPILE_CACHE.delete(oldestKey);
  }
  REGEX_COMPILE_CACHE.set(input, compiled);
  return compiled;
}

/** 生成用于渲染结果缓存的正则配置指纹（仅纳入启用规则、暂停集合与宏变量）。 */
export function buildTheaterRegexSignature(
  applyRegex: boolean,
  rules: readonly TheaterRegexRule[],
  pausedIds?: ReadonlySet<string>,
  vars?: { user?: string; char?: string },
): string {
  const user = vars?.user?.trim() || 'User';
  const char = vars?.char?.trim() || 'Char';
  const paused = pausedIds && pausedIds.size > 0
    ? Array.from(pausedIds).sort().join(',')
    : '';
  const activeRules = applyRegex
    ? rules
        .filter((r) => r.enabled && r.findRegex.trim())
        .map((r) => JSON.stringify([r.id, r.findRegex, r.replaceString, r.trimStrings, r.substituteRegex ?? 0]))
        .join('|')
    : '';
  return JSON.stringify([applyRegex ? 1 : 0, user, char, paused, activeRules]);
}

function applyTrimStrings(value: string, trimStrings: readonly string[]): string {
  let out = value;
  for (const needle of trimStrings) {
    if (!needle) continue;
    out = out.split(needle).join('');
  }
  return out;
}

/**
 * 依次执行启用的小剧场正则美化规则（兼容酒馆 `trimStrings`、`{{match}}`、`$1..$9` 与 `substituteRegex`）。
 * 支持按规则耗时检测慢正则（ReDoS 风险）并跳过当前会话已熔断的规则。
 */
export function applyTheaterRegexRules(
  text: string,
  rules: readonly TheaterRegexRule[],
  vars?: { user?: string; char?: string },
  opts?: ApplyTheaterRegexOptions,
): {
  text: string;
  matchedNames: string[];
  slowHits: TheaterSlowRegexHit[];
  skippedPausedNames: string[];
  protectedWidgets: Map<string, string>;
} {
  let out = String(text ?? '');
  const protectedWidgets = new Map<string, string>();
  if (!out || !rules.length) {
    return { text: out, matchedNames: [], slowHits: [], skippedPausedNames: [], protectedWidgets };
  }

  const user = vars?.user?.trim() || 'User';
  const char = vars?.char?.trim() || 'Char';
  const now = opts?.now ?? (() => (
    typeof performance !== 'undefined' && typeof performance.now === 'function'
      ? performance.now()
      : Date.now()
  ));
  const threshold = opts?.slowThresholdMs ?? THEATER_REGEX_SLOW_THRESHOLD_MS;
  const pausedIds = opts?.pausedRuleIds;
  const protectWidgets = Boolean(opts?.protectHtmlWidgets);
  let widgetSeq = 0;

  const matchedNames: string[] = [];
  const slowHits: TheaterSlowRegexHit[] = [];
  const skippedPausedNames: string[] = [];

  for (const rule of rules) {
    if (!rule.enabled || !rule.findRegex.trim()) continue;
    if (pausedIds?.has(rule.id)) {
      if (!skippedPausedNames.includes(rule.name)) skippedPausedNames.push(rule.name);
      continue;
    }

    let rawPattern = rule.findRegex;
    if (rule.substituteRegex === 1) {
      rawPattern = rawPattern
        .replace(/\{\{\s*user\s*\}\}/gi, user)
        .replace(/\{\{\s*char\s*\}\}/gi, char);
    } else if (rule.substituteRegex === 2) {
      rawPattern = rawPattern
        .replace(/\{\{\s*user\s*\}\}/gi, escapeRegExpLiteral(user))
        .replace(/\{\{\s*char\s*\}\}/gi, escapeRegExpLiteral(char));
    }

    const re = parseStRegexLiteral(rawPattern);
    if (!re) continue;

    let hit = false;
    const isWidgetRule = protectWidgets && isTheaterHtmlWidgetRule(rule);
    const replaceTpl = rule.replaceString
      .replace(/\{\{\s*user\s*\}\}/gi, user)
      .replace(/\{\{\s*char\s*\}\}/gi, char);

    try {
      const t0 = now();
      const next = out.replace(re, (...args: unknown[]) => {
        hit = true;
        const fullMatch = String(args[0] ?? '');
        const lastArg = args[args.length - 1];
        const hasNamedGroups = Boolean(lastArg && typeof lastArg === 'object');
        const groupEnd = hasNamedGroups ? args.length - 3 : args.length - 2;
        const namedGroups = hasNamedGroups ? (lastArg as Record<string, string | undefined>) : undefined;

        const trimmedFull = applyTrimStrings(fullMatch, rule.trimStrings);
        const trimmedGroups: string[] = [];
        for (let i = 1; i < groupEnd; i++) {
          const val = args[i] === undefined ? '' : String(args[i]);
          trimmedGroups.push(applyTrimStrings(val, rule.trimStrings));
        }

        const replaced = replaceTpl.replace(
          /\{\{\s*match\s*\}\}|\$\$|\$&|\$<([^>]+)>|\$(\d{1,2})/gi,
          (token, named?: string, num?: string) => {
            if (/^\{\{\s*match\s*\}\}$/i.test(token)) return trimmedFull;
            if (token === '$$') return '$';
            if (token === '$&') return trimmedFull;
            if (named !== undefined) {
              const raw = namedGroups?.[named];
              return raw === undefined ? '' : applyTrimStrings(String(raw), rule.trimStrings);
            }
            if (num !== undefined) {
              const idx = Number(num);
              if (idx >= 1 && idx <= trimmedGroups.length) return trimmedGroups[idx - 1];
              if (idx === 0) return trimmedFull;
              return '';
            }
            return token;
          },
        );

        if (!protectWidgets) return replaced;

        const existingTokens = extractWidgetTokens(fullMatch);
        const lostTokens = existingTokens.filter((t) => !replaced.includes(t));

        let outputChunk = replaced;
        const looksLikeWidget = isWidgetRule && (
          HTML_WIDGET_SIGNATURE_RE.test(replaced)
          || (replaced.length >= 240 && HTML_WIDGET_CONTAINER_RE.test(replaced) && HTML_WIDGET_ATTR_RE.test(replaced))
        );
        if (looksLikeWidget) {
          const widgetToken = `\uE000STN_WIDGET_${++widgetSeq}\uE001`;
          protectedWidgets.set(widgetToken, replaced);
          outputChunk = widgetToken;
        }

        if (lostTokens.length > 0) {
          return outputChunk ? `${lostTokens.join('\n')}\n${outputChunk}` : lostTokens.join('\n');
        }
        return outputChunk;
      });
      const elapsed = Math.max(0, now() - t0);
      if (elapsed >= threshold) {
        slowHits.push({ id: rule.id, name: rule.name, elapsedMs: Math.round(elapsed) });
      }

      if (hit) {
        out = next;
        if (!matchedNames.includes(rule.name)) matchedNames.push(rule.name);
      }
    } catch {
      // 单条规则异常不阻塞后续规则渲染
    }
  }

  if (protectWidgets && !opts?.keepWidgetTokens && protectedWidgets.size > 0) {
    out = restoreTheaterProtectedWidgets(out, protectedWidgets);
  }

  return { text: out, matchedNames, slowHits, skippedPausedNames, protectedWidgets };
}

/**
 * 智能解析正则美化 JSON 导入，兼容：
 * 1. 单条酒馆正则对象
 * 2. 正则数组
 * 3. 星港导出包（`starport-theater-regex`）
 * 4. 预设 / 角色卡 JSON（`extensions.regex_scripts` / `data.extensions.regex_scripts` / `regex_scripts`）
 */
export function parseTheaterRegexImport(rawJson: string): TheaterRegexRule[] {
  const parsed = JSON.parse(rawJson) as unknown;
  let candidates: unknown[] = [];

  if (Array.isArray(parsed)) {
    candidates = parsed;
  } else if (parsed && typeof parsed === 'object') {
    const obj = parsed as Record<string, unknown>;
    const ext = obj.extensions && typeof obj.extensions === 'object'
      ? (obj.extensions as Record<string, unknown>)
      : undefined;
    const data = obj.data && typeof obj.data === 'object'
      ? (obj.data as Record<string, unknown>)
      : undefined;
    const dataExt = data?.extensions && typeof data.extensions === 'object'
      ? (data.extensions as Record<string, unknown>)
      : undefined;

    if (Array.isArray(obj.rules)) candidates = obj.rules;
    else if (Array.isArray(obj.regex_scripts)) candidates = obj.regex_scripts;
    else if (Array.isArray(obj.scripts)) candidates = obj.scripts;
    else if (Array.isArray(ext?.regex_scripts)) candidates = ext.regex_scripts;
    else if (Array.isArray(dataExt?.regex_scripts)) candidates = dataExt.regex_scripts;
    else if ('findRegex' in obj || 'find_regex' in obj || 'pattern' in obj) candidates = [obj];
  }

  const rules = candidates
    .map((item, idx) => normalizeTheaterRegexRule(item, idx))
    .filter((x): x is TheaterRegexRule => Boolean(x));

  if (!rules.length) {
    throw new Error('未识别到有效的酒馆正则脚本（支持单条正则、正则数组、星港导出包、预设或角色卡 JSON）。');
  }
  return rules;
}

export function serializeTheaterRegexRules(rules: readonly TheaterRegexRule[]): string {
  const bundle: TheaterRegexBundle = {
    format: 'starport-theater-regex',
    version: 1,
    exportedAt: new Date().toISOString(),
    rules: rules.map((r) => ({ ...r, trimStrings: [...r.trimStrings] })),
  };
  return JSON.stringify(bundle, null, 2);
}

export function mergeTheaterRegexRules(
  existing: readonly TheaterRegexRule[],
  incoming: readonly TheaterRegexRule[],
): { merged: TheaterRegexRule[]; added: number; skipped: number } {
  const merged = existing.map((r) => ({ ...r, trimStrings: [...r.trimStrings] }));
  const seenSig = new Set(merged.map((r) => `${r.name.trim()}::${r.findRegex.trim()}::${r.replaceString.trim()}`));
  const seenIds = new Set(merged.map((r) => r.id));
  let added = 0;
  let skipped = 0;
  for (const rule of incoming) {
    const sig = `${rule.name.trim()}::${rule.findRegex.trim()}::${rule.replaceString.trim()}`;
    if (seenSig.has(sig)) {
      skipped++;
      continue;
    }
    let id = rule.id;
    while (seenIds.has(id)) {
      id = `thrx_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
    }
    seenSig.add(sig);
    seenIds.add(id);
    merged.push({ ...rule, id, trimStrings: [...rule.trimStrings] });
    added++;
  }
  return { merged, added, skipped };
}

function escapeHtmlText(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function wrapTheaterProse(text: string): string {
  const trimmed = text.trim();
  if (!trimmed) return '';
  return trimmed
    .split(/\n{2,}/)
    .map((para) => `<p class="stn-theater-prose">${escapeHtmlText(para).replace(/\n/g, '<br>')}</p>`)
    .join('\n');
}

const FENCED_HTML_RE = /(`{3,})(html?|HTML?)?[ \t]*\r?\n([\s\S]*?)\1/g;
const FULL_DOC_RE = /^(?:<!doctype\s+html\b|<html\b)/i;
const STRUCTURAL_HTML_RE =
  /<(?:style|script|div|section|article|main|header|footer|nav|aside|figure|details|table|svg|canvas|iframe|form|button)\b[^>]*>/i;
const EMBEDDED_DOC_OR_DETAILS_RE =
  /<details\b[\s\S]*?<\/details>|(?:<!doctype\s+html[^>]*>\s*)?<html\b[\s\S]*?<\/html>/gi;

/**
 * 识别小剧场输出是否包含可渲染的 HTML 美化代码：
 * - `document`：整段就是完整 HTML 文档（`<!doctype html>` 或 `<html>`）
 * - `fragment`：围栏 HTML 代码块（兼容 3+ 反引号及无语言标的 HTML 块）、正文与嵌入式 `<details>`/`<html>` 混排（外侧纯文字自动转义保留换行）或结构化 HTML 片段
 * - `none`：普通纯文本
 */
function stripStrayHtmlFences(input: string): string {
  return String(input ?? '')
    .replace(/^\s*`{3,}(?:html?|HTML?)?\s*(?:\r?\n|$)/, '')
    .replace(/(?:\r?\n)?\s*`{3,}\s*$/, '')
    .replace(/(?:^|\r?\n)\s*`{3,}(?:html?|HTML?)?\s*(?=\r?\n)/g, '\n')
    .trim();
}

function formatOutsideSegment(segment: string): string {
  const trimmed = segment.trim();
  if (!trimmed) return '';
  if (!STRUCTURAL_HTML_RE.test(trimmed)) return wrapTheaterProse(segment);

  const parts: string[] = [];
  let cursor = 0;
  let foundEmbed = false;
  let m: RegExpExecArray | null;
  EMBEDDED_DOC_OR_DETAILS_RE.lastIndex = 0;
  while ((m = EMBEDDED_DOC_OR_DETAILS_RE.exec(segment)) !== null) {
    foundEmbed = true;
    const before = segment.slice(cursor, m.index);
    if (before.trim()) {
      parts.push(STRUCTURAL_HTML_RE.test(before) ? before.trim() : wrapTheaterProse(before));
    }
    parts.push(m[0].trim());
    cursor = m.index + m[0].length;
  }
  if (!foundEmbed) return trimmed;
  const after = segment.slice(cursor);
  if (after.trim()) {
    parts.push(STRUCTURAL_HTML_RE.test(after) ? after.trim() : wrapTheaterProse(after));
  }
  return parts.join('\n').trim();
}

export function detectTheaterHtml(text: string): {
  isHtml: boolean;
  mode: 'document' | 'fragment' | 'none';
  html: string;
} {
  const raw = String(text ?? '').trim();
  if (!raw) return { isHtml: false, mode: 'none', html: '' };

  // 1. 检查是否整段就是一个围栏代码块（支持 ```html / ````html / ```\n<!DOCTYPE html>...）
  const singleFence = /^(`{3,})(html?|HTML?)?[ \t]*\r?\n([\s\S]*?)\1\s*$/.exec(raw);
  if (singleFence) {
    const hasHtmlLang = Boolean(singleFence[2]);
    const inner = singleFence[3].trim();
    if (!inner) return { isHtml: false, mode: 'none', html: '' };
    if (hasHtmlLang || FULL_DOC_RE.test(inner) || STRUCTURAL_HTML_RE.test(inner)) {
      if (FULL_DOC_RE.test(inner)) {
        return { isHtml: true, mode: 'document', html: inner };
      }
      return { isHtml: true, mode: 'fragment', html: inner };
    }
  }

  // 2. 整段本身就是独立完整 HTML 文档（若 </html> 之后还有正文，则走下方混排分支）
  const cleanedFull = stripStrayHtmlFences(raw);
  if (FULL_DOC_RE.test(cleanedFull)) {
    const closeMatch = /<\/html\s*>/i.exec(cleanedFull);
    const trailing = closeMatch ? cleanedFull.slice(closeMatch.index + closeMatch[0].length).trim() : '';
    if (!trailing) {
      return { isHtml: true, mode: 'document', html: cleanedFull || raw };
    }
  }

  // 3. 正文中夹带一个或多个围栏 HTML 代码块（兼容 3+ 反引号与无语言标 HTML 文档/片段）
  FENCED_HTML_RE.lastIndex = 0;
  let fenceMatch: RegExpExecArray | null;
  let hasHtmlFence = false;
  const fencedParts: string[] = [];
  let cursor = 0;
  while ((fenceMatch = FENCED_HTML_RE.exec(raw)) !== null) {
    const hasLang = Boolean(fenceMatch[2]);
    const code = fenceMatch[3].trim();
    const isHtmlCode = hasLang || (code.length > 0 && (FULL_DOC_RE.test(code) || STRUCTURAL_HTML_RE.test(code)));
    if (!isHtmlCode) continue;
    hasHtmlFence = true;
    const before = formatOutsideSegment(raw.slice(cursor, fenceMatch.index));
    if (before) fencedParts.push(before);
    if (code) fencedParts.push(code);
    cursor = fenceMatch.index + fenceMatch[0].length;
  }
  if (hasHtmlFence) {
    const after = formatOutsideSegment(raw.slice(cursor));
    if (after) fencedParts.push(after);
    const joined = fencedParts.join('\n').trim();
    if (joined) {
      return { isHtml: true, mode: 'fragment', html: joined };
    }
  }

  // 4. 正文与嵌入式 <details>...</details> 或 <!DOCTYPE html>...</html> 混排：保留外侧纯文本段落换行
  EMBEDDED_DOC_OR_DETAILS_RE.lastIndex = 0;
  const embedParts: string[] = [];
  let embedCursor = 0;
  let hasEmbedBlock = false;
  let hasOuterProse = false;
  let embedMatch: RegExpExecArray | null;
  while ((embedMatch = EMBEDDED_DOC_OR_DETAILS_RE.exec(raw)) !== null) {
    hasEmbedBlock = true;
    const before = raw.slice(embedCursor, embedMatch.index);
    if (before.trim()) {
      const cleanBefore = stripStrayHtmlFences(before);
      if (cleanBefore) {
        if (STRUCTURAL_HTML_RE.test(cleanBefore)) {
          embedParts.push(cleanBefore);
        } else {
          hasOuterProse = true;
          embedParts.push(wrapTheaterProse(cleanBefore));
        }
      }
    }
    const block = stripStrayHtmlFences(embedMatch[0]);
    if (block) embedParts.push(block);
    embedCursor = embedMatch.index + embedMatch[0].length;
  }
  if (hasEmbedBlock) {
    const after = raw.slice(embedCursor);
    if (after.trim()) {
      const cleanAfter = stripStrayHtmlFences(after);
      if (cleanAfter) {
        if (STRUCTURAL_HTML_RE.test(cleanAfter)) {
          embedParts.push(cleanAfter);
        } else {
          hasOuterProse = true;
          embedParts.push(wrapTheaterProse(cleanAfter));
        }
      }
    }
    if (hasOuterProse) {
      const joined = embedParts.join('\n').trim();
      if (joined) {
        return { isHtml: true, mode: 'fragment', html: joined };
      }
    }
  }

  // 5. 结构化 HTML 片段（常见于模型直出 HTML 卡片或正则替换后的结果，顺带剔除未闭合的 ```html 围栏）
  if (STRUCTURAL_HTML_RE.test(raw)) {
    const cleaned = stripStrayHtmlFences(raw);
    return { isHtml: true, mode: 'fragment', html: cleaned || raw };
  }

  return { isHtml: false, mode: 'none', html: '' };
}

function sanitizeCssValue(value: string | undefined, fallback: string): string {
  const s = String(value ?? '').trim();
  if (!s) return fallback;
  if (/[<>;"'{}()\n\r]/.test(s) && !/^rgba?\([\d\s.,%/+-]+\)$/i.test(s) && !/^hsla?\([\d\s.,%deg+-]+\)$/i.test(s)) {
    return fallback;
  }
  return s.replace(/[<>;"'{}]/g, '');
}

export const THEATER_SETINPUT_MAX_CHARS = 20_000;

/**
 * 校验小剧场沙盒发来的受限 `triggerSlash('/setinput ...')` 命令：
 * - 只允许 `/setinput ` 写入输入框，拒绝 `/send`、`/del` 等其他命令；
 * - 拒绝任何管道拼接子命令（`| /xxx`、`|| /xxx`）；
 * - 限制最大字符数，防止恶意超长灌入。
 */
export function parseSafeTheaterSetInputCommand(rawCmd: unknown): string | null {
  if (typeof rawCmd !== 'string') return null;
  const match = /^\s*\/setinput\s+([\s\S]+)$/i.exec(rawCmd);
  if (!match) return null;
  const body = match[1];
  if (/(?:^|[^\\])\|+\s*\/[a-z_]/i.test(body)) return null;
  const trimmed = body.trim();
  if (!trimmed || trimmed.length > THEATER_SETINPUT_MAX_CHARS) return null;
  return trimmed;
}

/**
 * 构建用于 `<iframe sandbox="allow-scripts" srcdoc={...}>` 的安全隔离文档（绝不带 `allow-same-origin`）。
 * 自动注入高度上报脚本、隔离内存存储垫片与受限 `/setinput` 填入桥接，父窗口校验 `ev.source` 与 `frameId`。
 */
export function buildTheaterSandboxSrcdoc(params: {
  html: string;
  mode: 'document' | 'fragment';
  frameId: string;
  textColor?: string;
  fontFamily?: string;
  allowExternalAssets?: boolean;
  allowExternalScripts?: boolean;
}): string {
  const { mode, frameId, allowExternalAssets, allowExternalScripts } = params;
  const safeFrameId = JSON.stringify(String(frameId ?? ''));
  // Apply the same resource policy before any model-provided markup in both preview modes.
  const policy = (!allowExternalAssets && !allowExternalScripts)
    ? `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; base-uri 'none'; form-action 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; media-src data: blob:; font-src data:">`
    : `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; base-uri 'none'; form-action 'none'; object-src 'none'; frame-src 'none'; connect-src ${allowExternalScripts ? 'https: wss:' : "'none'"}; script-src ${allowExternalScripts ? "'unsafe-inline' 'unsafe-eval' https:" : "'unsafe-inline'"}; style-src ${allowExternalAssets ? "'unsafe-inline' https:" : "'unsafe-inline'"}; img-src ${allowExternalAssets ? 'https: data: blob:' : 'data: blob:'}; media-src ${allowExternalAssets ? 'https: data: blob:' : 'data: blob:'}; font-src ${allowExternalAssets ? 'https: data:' : 'data:'}"><meta name="referrer" content="no-referrer">`;
  // Provide isolated in-memory Web Storage, cookie shim, and restricted /setinput-only triggerSlash bridge inside sandbox="allow-scripts".
  const storageShimScript = `<script>(function(){var fid=${safeFrameId},lastAct=0,seq=0,pending={};function s(){var m=Object.create(null);return{get length(){return Object.keys(m).length;},key:function(i){var k=Object.keys(m);return i>=0&&i<k.length?k[i]:null;},getItem:function(k){k=String(k);return Object.prototype.hasOwnProperty.call(m,k)?m[k]:null;},setItem:function(k,v){m[String(k)]=String(v);},removeItem:function(k){delete m[String(k)];},clear:function(){m=Object.create(null);}};}['localStorage','sessionStorage'].forEach(function(n){try{window[n].getItem('__stn_probe__');}catch(_){try{Object.defineProperty(window,n,{value:s(),configurable:true,writable:true});}catch(__){}}});try{void document.cookie;}catch(_){var c='';try{Object.defineProperty(document,'cookie',{get:function(){return c;},set:function(v){c=String(v);},configurable:true});}catch(__){}}function mark(){lastAct=Date.now();}['pointerdown','click','keydown'].forEach(function(t){document.addEventListener(t,mark,true);});window.addEventListener('message',function(ev){if(ev.source!==parent)return;var d=ev.data;if(!d||d.type!=='stn-theater-setinput-ack'||d.frameId!==fid)return;var cb=pending[d.reqId];if(!cb)return;delete pending[d.reqId];clearTimeout(cb.t);if(d.ok)cb.res('');else cb.rej(new Error('setinput rejected'));});if(typeof window.triggerSlash!=='function'){window.triggerSlash=function(cmd){return new Promise(function(res,rej){var active=(navigator.userActivation&&navigator.userActivation.isActive)||(Date.now()-lastAct<=2500);if(!active){rej(new Error('triggerSlash requires user click'));return;}if(typeof cmd!=='string'){rej(new Error('invalid command'));return;}var m=/^\\s*\\/setinput\\s+([\\s\\S]+)$/i.exec(cmd);if(!m||/(?:^|[^\\\\])\\|+\\s*\\/[a-z_]/i.test(m[1])){rej(new Error('only /setinput is allowed'));return;}var reqId='si_'+(++seq);var timer=setTimeout(function(){if(pending[reqId]){delete pending[reqId];rej(new Error('setinput timeout'));}},2000);pending[reqId]={res:res,rej:rej,t:timer};try{parent.postMessage({type:'stn-theater-setinput',frameId:fid,reqId:reqId,command:cmd},'*');}catch(e){delete pending[reqId];clearTimeout(timer);rej(e);}});};}})();<\/script>`;
  const html = mode === 'document'
    ? '<!doctype html>' + policy + storageShimScript + params.html.replace(/^\s*<!doctype html>/i, '')
    : params.html;
  const textColor = sanitizeCssValue(params.textColor, '#1f2329');
  const fontFamily = sanitizeCssValue(
    params.fontFamily,
    'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  );

  const heightScript = `<script>(function(){var id=${safeFrameId},isFrag=${mode === 'fragment' ? 'true' : 'false'},last=0,raf=0;function measure(){var d=document.documentElement,b=document.body;var h=0;if(isFrag&&b){h=Math.max(b.scrollHeight,b.offsetHeight,Math.ceil(b.getBoundingClientRect().height));}else{h=Math.max(d?d.scrollHeight:0,b?b.scrollHeight:0,b?Math.ceil(b.getBoundingClientRect().height):0);}h=Math.min(12000,Math.max(60,Math.ceil(h)));if(Math.abs(h-last)>1){last=h;try{parent.postMessage({type:'stn-theater-height',frameId:id,height:h},'*');}catch(_e){}}}function schedule(){if(raf)return;raf=requestAnimationFrame(function(){raf=0;measure();});}measure();window.addEventListener('DOMContentLoaded',schedule);window.addEventListener('load',function(){schedule();setTimeout(schedule,120);setTimeout(schedule,450);});document.addEventListener('toggle',schedule,true);document.addEventListener('load',schedule,true);if(typeof ResizeObserver==='function'){var ro=new ResizeObserver(schedule);if(document.body)ro.observe(document.body);else if(document.documentElement)ro.observe(document.documentElement);window.addEventListener('DOMContentLoaded',function(){if(document.body)ro.observe(document.body);});}if(typeof MutationObserver==='function'&&document.documentElement){new MutationObserver(schedule).observe(document.documentElement,{childList:true,subtree:true,attributes:true,characterData:true});}})();<\/script>`;

  if (mode === 'document') {
    if (/<\/body\s*>/i.test(html)) {
      return html.replace(/<\/body\s*>/i, `${heightScript}</body>`);
    }
    if (/<\/html\s*>/i.test(html)) {
      return html.replace(/<\/html\s*>/i, `${heightScript}</html>`);
    }
    return `${html}${heightScript}`;
  }

  return `<!doctype html><html><head><meta charset="utf-8">${policy}${storageShimScript}<meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body{margin:0;padding:0;height:auto;background:transparent;color:${textColor};font-family:${fontFamily};font-size:14px;line-height:1.65;word-break:break-word;overflow-wrap:anywhere;}body{display:flow-root;}*{box-sizing:border-box;}img,svg,video,canvas{max-width:100%;height:auto;}.stn-theater-prose{margin:0.75em 0;}.stn-theater-prose:first-child{margin-top:0;}.stn-theater-prose:last-child{margin-bottom:0;}</style></head><body>${html}${heightScript}</body></html>`;
}

// ------------------------------------------------ 最近暂存（防刷新丢失） ---

export const THEATER_DRAFT_HISTORY_MAX = 12;
export const THEATER_DRAFT_MAX_CHARS = 120_000;

export type TheaterDraftStatus = 'done' | 'streaming' | 'stopped' | 'error';

export interface TheaterRecentDraft {
  id: string;
  chatScope?: string;
  title: string;
  titles: string[];
  content: string;
  createdAt: number;
  charName: string;
  floor: number | null;
  status: TheaterDraftStatus;
}

const VALID_DRAFT_STATUSES = new Set<TheaterDraftStatus>(['done', 'streaming', 'stopped', 'error']);

export function normalizeTheaterRecentDrafts(
  raw: unknown,
  opts?: { markStreamingAsStopped?: boolean; max?: number },
): TheaterRecentDraft[] {
  if (!Array.isArray(raw)) return [];
  const cap = Math.max(1, Math.floor(opts?.max ?? THEATER_DRAFT_HISTORY_MAX));
  const markStopped = Boolean(opts?.markStreamingAsStopped);
  const seen = new Set<string>();
  const out: TheaterRecentDraft[] = [];

  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const obj = item as Record<string, unknown>;
    const id = typeof obj.id === 'string' ? obj.id.trim() : '';
    if (!id || seen.has(id)) continue;
    if (typeof obj.content !== 'string') continue;

    const content = obj.content.length > THEATER_DRAFT_MAX_CHARS
      ? obj.content.slice(0, THEATER_DRAFT_MAX_CHARS)
      : obj.content;
    const rawStatus = typeof obj.status === 'string' ? obj.status as TheaterDraftStatus : 'done';
    let status: TheaterDraftStatus = VALID_DRAFT_STATUSES.has(rawStatus) ? rawStatus : 'done';
    if (markStopped && status === 'streaming') {
      status = 'stopped';
    }
    if (!content.trim() && status !== 'streaming') continue;

    const titles = Array.isArray(obj.titles)
      ? obj.titles
          .map((t) => String(t ?? '').trim())
          .filter(Boolean)
          .slice(0, 10)
      : [];
    const rawTitle = typeof obj.title === 'string' ? obj.title.trim() : '';
    const title = rawTitle || deriveTheaterTitle(titles[0] ?? '', content);
    const createdAtNum = Number(obj.createdAt);
    const createdAt = Number.isFinite(createdAtNum) && createdAtNum > 0 ? createdAtNum : Date.now();
    const charName = typeof obj.charName === 'string' ? obj.charName.trim().slice(0, 80) : '';
    const floor = typeof obj.floor === 'number' && Number.isInteger(obj.floor) && obj.floor >= 0
      ? obj.floor
      : null;

    seen.add(id);
    out.push({
      id,
      ...(typeof obj.chatScope === 'string' ? { chatScope: obj.chatScope } : {}),
      title,
      titles,
      content,
      createdAt,
      charName,
      floor,
      status,
    });
    if (out.length >= cap) break;
  }

  return out;
}

export function upsertTheaterRecentDraft(
  list: readonly TheaterRecentDraft[],
  draft: TheaterRecentDraft,
  max = THEATER_DRAFT_HISTORY_MAX,
): TheaterRecentDraft[] {
  const cap = Math.max(1, Math.floor(max));
  const idx = list.findIndex((item) => item.id === draft.id);
  if (idx >= 0) {
    const next = list.slice();
    next[idx] = draft;
    return next.slice(0, cap);
  }
  return [draft, ...list].slice(0, cap);
}

export function removeTheaterRecentDraft(
  list: readonly TheaterRecentDraft[],
  id: string,
): TheaterRecentDraft[] {
  return list.filter((item) => item.id !== id);
}
