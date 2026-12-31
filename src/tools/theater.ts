/**
 * 小剧场生成器运行时引擎：
 * - 复用星港副 API 连接库（`apiVault` / `resolveSubApiEndpoint` / `requestChatViaStProxy`）进行流式生成；
 * - 读取当前角色设定、用户人设、绑定世界书与最近聊天记录作为参考上下文；
 * - 支持 JSON / 酒馆世界书 JSON / 批量 TXT·MD 文本 / 从已安装世界书直导题库；
 * - 与「手账」（`upsertMemo` / `insertMemoIntoChatInput`）和酒馆聊天列表（`addOneMessage` + `saveChat`）联动。
 */

import { signal } from '@preact/signals';
import {
  applyTheaterRegexRules,
  buildTheaterMessages,
  buildTheaterRegexSignature,
  cleanTheaterChatSnippet,
  DEFAULT_THEATER_PROMPTS,
  deduplicateTheaterContextAgainstPreset,
  deduplicateTheaterPrompts,
  deriveTheaterTitle,
  detectTheaterHtml,
  filterStRegexRulesForTheater,
  formatMvuStateSnapshot,
  isMvuUpdateRuleWorldEntry,
  isSafeChatContextPromptRule,
  isTheaterHtmlWidgetRule,
  joinTheaterContinuation,
  mergeTheaterPrompts,
  mergeTheaterRegexRules,
  normalizeTheaterConfig,
  normalizeTheaterRecentDrafts,
  normalizeTheaterRegexRule,
  parseTheaterPromptsImport,
  parseTheaterRegexImport,
  parseTheaterTextImport,
  pickAutoTheaterPrompts,
  pickTheaterPrompts,
  removeTheaterRecentDraft,
  restoreTheaterProtectedWidgets,
  selectWorldBookEntries,
  serializeTheaterPrompts,
  serializeTheaterRegexRules,
  stripTheaterThinkingBlocks,
  THEATER_DRAFT_HISTORY_MAX,
  trimTheaterContextToBudget,
  upsertTheaterRecentDraft,
  worldEntriesToTheaterPrompts,
  type TheaterConfig,
  type TheaterContextSnapshot,
  type TheaterDraftStatus,
  type TheaterImportOptions,
  type TheaterInjectMode,
  type TheaterPromptItem,
  type TheaterPromptMode,
  type TheaterPromptSet,
  type TheaterRecentDraft,
  type TheaterRegexRule,
} from '../core/theater';
import { startRequestAudit } from '../core/requestAudit';
import { currentPersona, personaDesc, personaName } from '../st/personas';
import { ensurePresetReady } from '../st/presetSlots';
import { saveFiles } from '../st/saveFile';
import { ctx, currentCharacter, saveSettings, settings, toast, type Any } from '../st/st';
import { globalRegexScripts, worldNames } from './cards/cards';
import {
  listSubApiChannelOptions,
  resolveSubApiEndpoint,
  type ResolvedSubApiEndpoint,
  type SubApiChannelOption,
} from './illust/engine';
import { insertMemoIntoChatInput, upsertMemo } from './notebook';
import {
  ensureApiVaultLoaded,
  fetchModelsFromEndpoint,
  getLoadedStChatPresetName,
  listStChatPresetNames,
  requestChatViaStPreset,
  requestChatViaStProxy,
  subApiAuth,
} from './studio/apiVault';
import {
  detectContextWorldBookNames,
  loadWeaverWorldBookEntries,
  type WeaverWorldEntrySummary,
} from './studio/personaWeaver';
import { messageVars } from './vars/vars';

export type TheaterTab = 'generate' | 'favorites' | 'prompts' | 'settings';
export type TheaterWorldBookEntry = WeaverWorldEntrySummary;

export interface ActiveTheaterWorldBook {
  name: string;
  bound: boolean;
}

export interface InstalledStRegexOption {
  key: string;
  source: 'global' | 'preset' | 'character';
  sourceLabel: string;
  rule: TheaterRegexRule;
}

export interface TheaterPausedRegexInfo {
  id: string;
  name: string;
  peakMs: number;
  pausedAt: number;
}

export interface TheaterRenderedContent {
  rawText: string;
  transformedText: string;
  matchedRegexNames: string[];
  pausedRegexNames: string[];
  thinkingHidden: boolean;
  isHtml: boolean;
  html: string;
  htmlMode: 'document' | 'fragment' | 'none';
}

export interface LinkedPresetRegexStatus {
  presetName: string;
  isDedicatedPreset: boolean;
  totalCount: number;
  activeDisplayCount: number;
  loading: boolean;
}

export interface ChatPromptRegexStatus {
  mainPresetName: string;
  mainPromptCount: number;
  totalPromptCount: number;
}

const THEATER_RENDER_CACHE_MAX = 256;
const pausedTheaterRegexMap = new Map<string, TheaterPausedRegexInfo>();
const allowedSlowRegexIds = new Set<string>();
const THEATER_RENDER_CACHE = new Map<string, TheaterRenderedContent>();

const THEATER_FLOOR_BTN_CLS = 'stm-theater-floor-btn';
const STORY_GEN_TYPES = new Set(['normal', 'regenerate', 'swipe', 'continue', 'append', 'appendfinal']);
const THEATER_DRAFTS_STORAGE_KEY = 'stn_theater_recent_drafts_v1';
const THEATER_DRAFT_DEBOUNCE_MS = 800;

export const theaterDialogOpen = signal(false);
export const theaterAnchorFloor = signal<number | null>(null);
export const theaterRequestedTab = signal<TheaterTab | null>(null);
export const theaterSurfaceVisible = signal(false);
export const theaterDraftIdea = signal('');
export const theaterBusy = signal(false);
export const theaterOutput = signal('');
export const theaterError = signal('');
export const theaterUsedTitles = signal<string[]>([]);
export const theaterRecentDrafts = signal<TheaterRecentDraft[]>([]);
export const theaterActiveDraftId = signal('');
export const theaterTick = signal(0);

let activeAbort: AbortController | null = null;
let mountedSurfaceCount = 0;
let draftPersistTimer: ReturnType<typeof setTimeout> | null = null;
let draftFlushHookInstalled = false;

let lastTheaterRun: {
  pickedPrompts: TheaterPromptItem[];
  adHocIdea: string;
  anchorFloor: number | null;
} | null = null;

function persistTheaterDraftsNow(): void {
  if (typeof localStorage === 'undefined') return;
  let drafts = theaterRecentDrafts.peek().slice(0, THEATER_DRAFT_HISTORY_MAX);
  const activeId = theaterActiveDraftId.peek();
  if (!drafts.length && !activeId) {
    try {
      localStorage.removeItem(THEATER_DRAFTS_STORAGE_KEY);
    } catch { /* ignore */ }
    return;
  }
  while (true) {
    try {
      const payload = JSON.stringify({
        version: 1,
        activeId: drafts.some((d) => d.id === activeId) ? activeId : '',
        drafts,
      });
      localStorage.setItem(THEATER_DRAFTS_STORAGE_KEY, payload);
      return;
    } catch {
      if (drafts.length <= 1) {
        try {
          localStorage.removeItem(THEATER_DRAFTS_STORAGE_KEY);
        } catch { /* ignore */ }
        return;
      }
      drafts = drafts.slice(0, -1);
    }
  }
}

function schedulePersistTheaterDrafts(immediate = false): void {
  if (draftPersistTimer !== null) {
    clearTimeout(draftPersistTimer);
    draftPersistTimer = null;
  }
  if (immediate) {
    persistTheaterDraftsNow();
    return;
  }
  draftPersistTimer = setTimeout(() => {
    draftPersistTimer = null;
    persistTheaterDraftsNow();
  }, THEATER_DRAFT_DEBOUNCE_MS);
}

function upsertActiveTheaterDraft(
  patch: {
    id: string;
    content: string;
    titles: string[];
    charName: string;
    floor: number | null;
    status: TheaterDraftStatus;
    createdAt: number;
  },
  immediate = false,
): void {
  const draft: TheaterRecentDraft = {
    id: patch.id,
    chatScope: currentTheaterChatScopeKey(),
    title: deriveTheaterTitle(patch.titles[0] ?? '', patch.content),
    titles: patch.titles.filter(Boolean).slice(0, 10),
    content: patch.content,
    createdAt: patch.createdAt,
    charName: patch.charName,
    floor: patch.floor,
    status: patch.status,
  };
  theaterRecentDrafts.value = upsertTheaterRecentDraft(theaterRecentDrafts.peek(), draft, THEATER_DRAFT_HISTORY_MAX);
  theaterActiveDraftId.value = draft.id;
  schedulePersistTheaterDrafts(immediate);
}

function hydrateTheaterDraftsFromStorage(): void {
  if (typeof localStorage === 'undefined') return;
  try {
    const raw = localStorage.getItem(THEATER_DRAFTS_STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw) as { activeId?: unknown; drafts?: unknown } | null;
    const drafts = normalizeTheaterRecentDrafts(parsed?.drafts, { markStreamingAsStopped: true });
    theaterRecentDrafts.value = drafts;
    if (!drafts.length) {
      theaterActiveDraftId.value = '';
      return;
    }
    const storedActiveId = typeof parsed?.activeId === 'string' ? parsed.activeId : '';
    const active = storedActiveId
      ? drafts.find((d) => d.id === storedActiveId && d.content.trim().length > 0) ?? null
      : (parsed && 'activeId' in parsed ? null : drafts.find((d) => d.content.trim().length > 0) ?? null);
    if (active) {
      theaterActiveDraftId.value = active.id;
      theaterOutput.value = active.content;
      theaterUsedTitles.value = [...active.titles];
      lastTheaterRun = {
        pickedPrompts: [],
        adHocIdea: '',
        anchorFloor: active.floor,
      };
    } else {
      theaterActiveDraftId.value = '';
    }
  } catch { /* ignore corrupted local draft storage */ }
}

export function selectTheaterRecentDraft(id: string): void {
  if (theaterBusy.peek()) return;
  const target = theaterRecentDrafts.peek().find((d) => d.id === id);
  if (!target) return;
  theaterActiveDraftId.value = target.id;
  theaterOutput.value = target.content;
  theaterUsedTitles.value = [...target.titles];
  theaterError.value = '';
  lastTheaterRun = {
    pickedPrompts: [],
    adHocIdea: '',
    anchorFloor: target.floor,
  };
  schedulePersistTheaterDrafts(true);
}

export function deleteTheaterRecentDraft(id: string): void {
  if (theaterBusy.peek()) return;
  const nextList = removeTheaterRecentDraft(theaterRecentDrafts.peek(), id);
  theaterRecentDrafts.value = nextList;
  if (theaterActiveDraftId.peek() === id) {
    const nextActive = nextList.find((d) => d.content.trim().length > 0) ?? null;
    theaterActiveDraftId.value = nextActive?.id ?? '';
    theaterOutput.value = nextActive?.content ?? '';
    theaterUsedTitles.value = nextActive ? [...nextActive.titles] : [];
    theaterError.value = '';
    lastTheaterRun = nextActive
      ? { pickedPrompts: [], adHocIdea: '', anchorFloor: nextActive.floor }
      : null;
  }
  schedulePersistTheaterDrafts(true);
}

export function clearTheaterRecentDrafts(): void {
  if (theaterBusy.peek()) return;
  theaterRecentDrafts.value = [];
  theaterActiveDraftId.value = '';
  theaterOutput.value = '';
  theaterUsedTitles.value = [];
  theaterError.value = '';
  lastTheaterRun = null;
  if (draftPersistTimer !== null) {
    clearTimeout(draftPersistTimer);
    draftPersistTimer = null;
  }
  if (typeof localStorage !== 'undefined') {
    try {
      localStorage.removeItem(THEATER_DRAFTS_STORAGE_KEY);
    } catch { /* ignore */ }
  }
}

hydrateTheaterDraftsFromStorage();

function bumpTheater(): void {
  theaterTick.value++;
}

export function registerTheaterSurface(): () => void {
  mountedSurfaceCount++;
  theaterSurfaceVisible.value = true;
  return () => {
    mountedSurfaceCount = Math.max(0, mountedSurfaceCount - 1);
    theaterSurfaceVisible.value = mountedSurfaceCount > 0;
  };
}

export function openTheaterDialog(opts?: { floor?: number | null; tab?: TheaterTab }): void {
  theaterError.value = '';
  if (opts && 'floor' in opts) {
    theaterAnchorFloor.value = opts.floor ?? null;
  }
  if (opts?.tab) {
    theaterRequestedTab.value = opts.tab;
  }
  theaterDialogOpen.value = true;
}

export function closeTheaterDialog(): void {
  // 关闭弹窗不强行中止正在后台运行的小剧场生成；完成后会自动收藏并弹提示或自动弹出。
  theaterDialogOpen.value = false;
}

export function clearTheaterAnchorFloor(): void {
  theaterAnchorFloor.value = null;
}

export function getTheaterConfig(): TheaterConfig {
  void theaterTick.value;
  return normalizeTheaterConfig(settings().theater);
}

export function updateTheaterConfig(
  updater: Partial<TheaterConfig> | ((prev: TheaterConfig) => TheaterConfig),
): TheaterConfig {
  const prev = normalizeTheaterConfig(settings().theater);
  const next = typeof updater === 'function'
    ? normalizeTheaterConfig(updater(prev))
    : normalizeTheaterConfig({ ...prev, ...updater });
  settings().theater = next;
  saveSettings();
  bumpTheater();
  return next;
}

export function listTheaterChannelOptions(): SubApiChannelOption[] {
  return listSubApiChannelOptions();
}

export function resolveTheaterEffectiveModel(
  cfg: TheaterConfig,
  endpoint: ResolvedSubApiEndpoint | null,
): { model: string; boundModel: string; isMissing: boolean } {
  if (!endpoint) return { model: '', boundModel: '', isMissing: false };
  const boundModel = endpoint.vaultEntry
    ? String(endpoint.vaultEntry.model ?? '').trim()
    : String(endpoint.model ?? '').trim();
  const model = cfg.modelOverride.trim() || boundModel;
  return { model, boundModel, isMissing: !model };
}

export function getTheaterEndpointSummary(cfg: TheaterConfig = getTheaterConfig()): {
  configured: boolean;
  label: string;
  model: string;
  boundModel: string;
  isMissingModel: boolean;
  manualModels: string[];
} {
  const ep = resolveSubApiEndpoint(cfg.channelId);
  const { model, boundModel, isMissing } = resolveTheaterEffectiveModel(cfg, ep);
  return {
    configured: Boolean(ep),
    label: ep?.label ?? '',
    model,
    boundModel,
    isMissingModel: isMissing,
    manualModels: ep?.vaultEntry?.manualModels ?? [],
  };
}

export async function fetchTheaterChannelModels(channelId?: string): Promise<string[]> {
  await ensureApiVaultLoaded();
  const ep = resolveSubApiEndpoint(channelId ?? getTheaterConfig().channelId);
  if (!ep) throw new Error('请先选择一个可用的副 API 连接。');
  const auth = await subApiAuth(ep);
  const fetched = await fetchModelsFromEndpoint(
    ep.rawUrl,
    auth.apiKey,
    auth.provider,
    AbortSignal.timeout(12000),
    auth.customSecretId,
  );
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of [...fetched, ...(ep.vaultEntry?.manualModels ?? [])]) {
    const clean = String(raw ?? '').trim();
    if (!clean || seen.has(clean)) continue;
    seen.add(clean);
    out.push(clean);
  }
  return out;
}

export function listTheaterPresetNames(): string[] {
  try {
    return listStChatPresetNames();
  } catch {
    return [];
  }
}

export function getCurrentStPresetName(): string {
  try {
    return getLoadedStChatPresetName();
  } catch {
    return '';
  }
}

export function listAvailableWorldBooks(): string[] {
  try {
    return worldNames().filter(Boolean);
  } catch {
    return [];
  }
}

export function resetTheaterPromptsToDefault(): TheaterConfig {
  return updateTheaterConfig((prev) => ({
    ...prev,
    prompts: DEFAULT_THEATER_PROMPTS.map((item) => ({ ...item, tags: [...item.tags] })),
  }));
}

export function upsertTheaterPrompt(input: Omit<TheaterPromptItem, 'id'> & { id?: string }): TheaterPromptItem {
  const id = input.id?.trim() || `thp_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  const item: TheaterPromptItem = {
    id,
    title: input.title.trim() || deriveTheaterTitle('', input.text),
    text: input.text.trim(),
    tags: input.tags.filter(Boolean),
    mode: input.mode,
    enabled: input.enabled,
    ...(input.builtin ? { builtin: true } : {}),
  };
  updateTheaterConfig((prev) => {
    const idx = prev.prompts.findIndex((p) => p.id === id);
    const nextPrompts = prev.prompts.slice();
    if (idx >= 0) nextPrompts[idx] = item;
    else nextPrompts.unshift(item);
    return { ...prev, prompts: nextPrompts };
  });
  return item;
}

export function deleteTheaterPrompt(id: string): void {
  updateTheaterConfig((prev) => ({
    ...prev,
    prompts: prev.prompts.filter((p) => p.id !== id),
  }));
}

export function batchUpdateTheaterPrompts(
  ids: readonly string[],
  patch: { enabled?: boolean; mode?: TheaterPromptMode },
): number {
  const idSet = new Set(ids);
  if (!idSet.size) return 0;
  let changed = 0;
  updateTheaterConfig((prev) => ({
    ...prev,
    prompts: prev.prompts.map((item) => {
      if (!idSet.has(item.id)) return item;
      const nextEnabled = patch.enabled !== undefined ? patch.enabled : item.enabled;
      const nextMode = patch.mode !== undefined ? patch.mode : item.mode;
      if (nextEnabled !== item.enabled || nextMode !== item.mode) changed++;
      return { ...item, enabled: nextEnabled, mode: nextMode };
    }),
  }));
  return changed;
}

export function batchDeleteTheaterPrompts(ids: readonly string[]): number {
  const idSet = new Set(ids);
  if (!idSet.size) return 0;
  let removed = 0;
  updateTheaterConfig((prev) => {
    const nextPrompts = prev.prompts.filter((item) => {
      if (idSet.has(item.id)) {
        removed++;
        return false;
      }
      return true;
    });
    return { ...prev, prompts: nextPrompts };
  });
  return removed;
}

export function deduplicateStoredTheaterPrompts(): number {
  let removed = 0;
  updateTheaterConfig((prev) => {
    const res = deduplicateTheaterPrompts(prev.prompts);
    removed = res.removed;
    return { ...prev, prompts: res.items };
  });
  return removed;
}

export function saveTheaterPromptSet(name: string, overwriteId?: string): TheaterPromptSet {
  const cleanName = name.replace(/[\r\n\t]+/g, ' ').trim().slice(0, 40) || '未命名方案';
  const prev = getTheaterConfig();
  const enabledIds = prev.prompts.filter((p) => p.enabled).map((p) => p.id);
  const fixedIds = prev.prompts.filter((p) => p.mode === 'fixed').map((p) => p.id);
  const existingIdx = overwriteId ? prev.promptSets.findIndex((s) => s.id === overwriteId) : -1;
  const set: TheaterPromptSet = {
    id: existingIdx >= 0 ? prev.promptSets[existingIdx].id : `thset_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    name: existingIdx >= 0 ? (name.trim() ? cleanName : prev.promptSets[existingIdx].name) : cleanName,
    enabledIds,
    fixedIds,
  };
  updateTheaterConfig((curr) => {
    const nextSets = curr.promptSets.slice();
    const idx = nextSets.findIndex((s) => s.id === set.id);
    if (idx >= 0) nextSets[idx] = set;
    else nextSets.push(set);
    return { ...curr, promptSets: nextSets, activePromptSetId: set.id };
  });
  toast('success', existingIdx >= 0 ? `已更新题库方案「${set.name}」` : `已保存题库方案「${set.name}」`);
  return set;
}

export function applyTheaterPromptSet(setId: string): boolean {
  const curr = getTheaterConfig();
  const set = curr.promptSets.find((s) => s.id === setId);
  if (!set) return false;
  const enabledSet = new Set(set.enabledIds);
  const fixedSet = new Set(set.fixedIds);
  updateTheaterConfig((prev) => ({
    ...prev,
    activePromptSetId: set.id,
    prompts: prev.prompts.map((p) => ({
      ...p,
      enabled: enabledSet.has(p.id),
      mode: fixedSet.has(p.id) ? 'fixed' : 'random',
    })),
  }));
  toast('success', `已切换到题库方案「${set.name}」`);
  return true;
}

export function deleteTheaterPromptSet(setId: string): void {
  updateTheaterConfig((prev) => ({
    ...prev,
    promptSets: prev.promptSets.filter((s) => s.id !== setId),
    activePromptSetId: prev.activePromptSetId === setId ? '' : prev.activePromptSetId,
  }));
  toast('info', '已删除该题库方案');
}

export async function exportTheaterPromptsJson(): Promise<void> {
  const cfg = getTheaterConfig();
  const payload = serializeTheaterPrompts(cfg.prompts);
  const stamp = new Date().toISOString().slice(0, 10);
  await saveFiles([new File([payload], `starport-theater-prompts-${stamp}.json`, { type: 'application/json' })]);
  toast('success', `已导出 ${cfg.prompts.length} 条小剧场题词`);
}

function commitImportedPrompts(incoming: readonly TheaterPromptItem[]): { added: number; skipped: number } {
  const prev = getTheaterConfig();
  const { merged, added, skipped } = mergeTheaterPrompts(prev.prompts, incoming);
  updateTheaterConfig({ prompts: merged });
  return { added, skipped };
}

/**
 * 自动识别文件格式导入：
 * - `.json` 或内容以 `{`/`[` 开头：识别星港题库 / 社区题词数组 / 酒馆世界书 JSON
 * - `.txt` / `.md` 或纯文本：按分隔线、标题或空行批量拆分成多条题词
 */
export function importTheaterFileContent(
  fileName: string,
  rawText: string,
  opts?: TheaterImportOptions,
): { added: number; skipped: number; sourceLabel: string } {
  const trimmed = rawText.trim();
  const lower = fileName.toLowerCase();
  const looksJson = lower.endsWith('.json') || trimmed.startsWith('{') || trimmed.startsWith('[');
  if (looksJson) {
    try {
      const parsed = parseTheaterPromptsImport(trimmed, opts);
      const res = commitImportedPrompts(parsed.items);
      const sourceLabel = parsed.kind === 'worldbook' ? '酒馆世界书 JSON' : 'JSON 题库';
      return { ...res, sourceLabel };
    } catch (err) {
      if (lower.endsWith('.json')) throw err;
    }
  }
  const items = parseTheaterTextImport(rawText, opts);
  if (!items.length) {
    throw new Error('未能从文本中识别出有效的小剧场题词，请确认内容非空。');
  }
  const res = commitImportedPrompts(items);
  return { ...res, sourceLabel: '批量文本' };
}

export function importTheaterTextBatch(
  rawText: string,
  opts?: TheaterImportOptions,
): { added: number; skipped: number } {
  const items = parseTheaterTextImport(rawText, opts);
  if (!items.length) {
    throw new Error('请先粘贴至少一条小剧场题词内容。');
  }
  return commitImportedPrompts(items);
}

export async function previewWorldBookTheaterPrompts(
  bookName: string,
  opts?: TheaterImportOptions,
): Promise<TheaterPromptItem[]> {
  const entries = await loadWeaverWorldBookEntries(bookName);
  return worldEntriesToTheaterPrompts(entries, {
    ...opts,
    extraTag: opts?.extraTag?.trim() || bookName,
  });
}

export async function importWorldBookAsTheaterPrompts(
  bookName: string,
  opts?: TheaterImportOptions,
): Promise<{ added: number; skipped: number }> {
  const items = await previewWorldBookTheaterPrompts(bookName, opts);
  if (!items.length) {
    throw new Error(`世界书「${bookName}」中没有可导入的非空条目。`);
  }
  return commitImportedPrompts(items);
}

// ------------------------------------------------ 正则美化管理与渲染 ---

function resolveTargetPresetName(cfg?: TheaterConfig, explicitPresetName?: string): string {
  const direct = String(explicitPresetName ?? '').trim();
  if (direct) return direct;
  if (cfg?.presetMode === 'named-preset' && cfg.presetName.trim()) {
    return cfg.presetName.trim();
  }
  return getLoadedStChatPresetName();
}

const presetHydratePromises = new Map<string, Promise<boolean>>();
const presetHydrateState = new Map<string, 'loading' | 'ready' | 'failed'>();

function readStReasoningDelimiters(): { prefix?: string; suffix?: string } | undefined {
  try {
    const r = ctx()?.powerUserSettings?.reasoning;
    if (!r || typeof r !== 'object') return undefined;
    const prefix = typeof r.prefix === 'string' ? r.prefix.trim() : '';
    const suffix = typeof r.suffix === 'string' ? r.suffix.trim() : '';
    if (!prefix && !suffix) return undefined;
    return { prefix: prefix || undefined, suffix: suffix || undefined };
  } catch {
    return undefined;
  }
}

export function isTheaterPresetHydrating(presetName: string): boolean {
  const clean = String(presetName ?? '').trim();
  return Boolean(clean && presetHydrateState.get(clean) === 'loading');
}

/** 异步水合非当前预设（兼容 Luker 惰性预设），水合完成后清空渲染缓存并触发界面刷新。 */
export function hydrateTheaterPreset(presetName?: string): Promise<boolean> {
  const target = String(presetName ?? '').trim();
  if (!target) return Promise.resolve(true);

  let pm: Any = null;
  try {
    const c = ctx();
    pm = c.getPresetManager?.('openai') ?? c.getPresetManager?.();
  } catch {
    return Promise.resolve(false);
  }
  const selected = String(pm?.getSelectedPresetName?.() ?? getLoadedStChatPresetName() ?? '').trim();
  if (target === selected || typeof pm?.ensurePresetHydrated !== 'function') {
    presetHydrateState.set(target, 'ready');
    return Promise.resolve(true);
  }
  if (presetHydrateState.get(target) === 'ready') return Promise.resolve(true);
  const inflight = presetHydratePromises.get(target);
  if (inflight) return inflight;

  presetHydrateState.set(target, 'loading');
  const task = ensurePresetReady(pm, target)
    .then(() => {
      presetHydrateState.set(target, 'ready');
      THEATER_RENDER_CACHE.clear();
      bumpTheater();
      return true;
    })
    .catch(() => {
      presetHydrateState.set(target, 'failed');
      bumpTheater();
      return false;
    })
    .finally(() => {
      presetHydratePromises.delete(target);
    });
  presetHydratePromises.set(target, task);
  return task;
}

function readPresetRegexScripts(presetName?: string, opts?: { triggerHydrate?: boolean }): unknown[] {
  const target = String(presetName ?? '').trim() || getLoadedStChatPresetName();
  if (!target) return [];
  const unwrapObj = (obj: Any): unknown[] | null => {
    if (!obj || typeof obj !== 'object' || obj._summary) return null;
    const rx = obj?.extensions?.regex_scripts;
    return Array.isArray(rx) ? rx : null;
  };
  let foundEmpty = false;
  let pmOpenai: Any = null;
  let pmDefault: Any = null;
  try {
    const c = ctx();
    pmOpenai = c.getPresetManager?.('openai');
    pmDefault = c.getPresetManager?.();
    const candidates: Array<unknown> = [
      pmOpenai?.readPresetExtensionField?.({ name: target, path: 'regex_scripts' }),
      pmDefault?.readPresetExtensionField?.({ name: target, path: 'regex_scripts' }),
      unwrapObj(pmOpenai?.getCompletionPresetByName?.(target)),
      unwrapObj(pmDefault?.getCompletionPresetByName?.(target)),
      (typeof window !== 'undefined' ? (window as Any).TavernHelper?.getPreset?.(target)?.extensions?.regex_scripts : null),
    ];
    for (const cand of candidates) {
      if (Array.isArray(cand)) {
        if (cand.length > 0) return cand;
        foundEmpty = true;
      }
    }
  } catch { /* ignore */ }

  if (opts?.triggerHydrate !== false && typeof pmOpenai?.ensurePresetHydrated === 'function') {
    const selected = String(pmOpenai?.getSelectedPresetName?.() ?? getLoadedStChatPresetName() ?? '').trim();
    if (target !== selected && !presetHydrateState.has(target)) {
      void hydrateTheaterPreset(target);
    }
  }
  return foundEmpty ? [] : [];
}

/** 获取小剧场当前联动预设的正则统计信息（明确区分是否跟随专用预设）。 */
export function getLinkedPresetRegexStatus(cfg: TheaterConfig = getTheaterConfig()): LinkedPresetRegexStatus {
  const mainPreset = getLoadedStChatPresetName();
  const presetName = resolveTargetPresetName(cfg);
  const isDedicatedPreset = cfg.presetMode === 'named-preset' && Boolean(cfg.presetName.trim()) && cfg.presetName.trim() !== mainPreset;
  if (!presetName) {
    return { presetName: '', isDedicatedPreset: false, totalCount: 0, activeDisplayCount: 0, loading: false };
  }
  const rawList = readPresetRegexScripts(presetName);
  const normalized: TheaterRegexRule[] = [];
  rawList.forEach((raw, idx) => {
    const r = normalizeTheaterRegexRule(raw, idx);
    if (r) normalized.push(r);
  });
  const activeDisplayCount = filterStRegexRulesForTheater(normalized, {
    stage: 'display',
    placement: 2,
    depth: 0,
  }).length;
  return {
    presetName,
    isDedicatedPreset,
    totalCount: normalized.length,
    activeDisplayCount,
    loading: isTheaterPresetHydrating(presetName),
  };
}

/** 统计读取最近聊天记录时会套用的酒馆「仅提示词」安全清理正则条数（含主预设名与规则数）。 */
export function getChatPromptRegexStatus(cfg: TheaterConfig = getTheaterConfig()): ChatPromptRegexStatus {
  const mainPresetName = getLoadedStChatPresetName();
  const theaterPreset = resolveTargetPresetName(cfg);
  const seenSig = new Set<string>();
  let totalPromptCount = 0;
  let mainPromptCount = 0;

  const countSafe = (rules: readonly TheaterRegexRule[], crossPreset: boolean, isMain: boolean) => {
    for (const r of rules) {
      if (!r.enabled || !r.promptOnly || !r.findRegex.trim()) continue;
      if (!isSafeChatContextPromptRule(r, { crossPreset })) continue;
      if (isMain) mainPromptCount++;
      const sig = `${r.findRegex}::${r.replaceString}`;
      if (seenSig.has(sig)) continue;
      seenSig.add(sig);
      totalPromptCount++;
    }
  };

  countSafe(collectLinkedStRegexRules(cfg, { includeGlobal: true, includePreset: false, includeChar: false }), false, false);

  if (mainPresetName) {
    const isCross = Boolean(theaterPreset && theaterPreset !== mainPresetName);
    const mainRaw = readPresetRegexScripts(mainPresetName, { triggerHydrate: false });
    const mainNorm: TheaterRegexRule[] = [];
    mainRaw.forEach((raw, idx) => {
      const rule = normalizeTheaterRegexRule(raw, idx);
      if (rule && rule.enabled) mainNorm.push(rule);
    });
    countSafe(mainNorm, isCross, true);
  }

  if (theaterPreset && theaterPreset !== mainPresetName) {
    const theaterRaw = readPresetRegexScripts(theaterPreset, { triggerHydrate: false });
    const theaterNorm: TheaterRegexRule[] = [];
    theaterRaw.forEach((raw, idx) => {
      const rule = normalizeTheaterRegexRule(raw, idx);
      if (rule && rule.enabled) theaterNorm.push(rule);
    });
    countSafe(theaterNorm, false, false);
  }

  countSafe(collectLinkedStRegexRules(cfg, { includeGlobal: false, includePreset: false, includeChar: true }), false, false);

  return { mainPresetName, mainPromptCount, totalPromptCount };
}

function collectLinkedStRegexRules(
  cfg: TheaterConfig,
  opts: { includeGlobal: boolean; includePreset: boolean; includeChar: boolean },
): TheaterRegexRule[] {
  const out: TheaterRegexRule[] = [];
  const pushNormalized = (list: unknown, prefix: string) => {
    if (!Array.isArray(list)) return;
    list.forEach((raw, idx) => {
      const rule = normalizeTheaterRegexRule(raw, idx);
      if (!rule || !rule.enabled) return;
      out.push({
        ...rule,
        id: `${prefix}::${idx}::${rule.name}`,
      });
    });
  };

  if (opts.includeGlobal) {
    try {
      pushNormalized(globalRegexScripts(), 'st_global');
    } catch { /* ignore */ }
  }
  if (opts.includePreset) {
    const presetName = resolveTargetPresetName(cfg);
    if (presetName) {
      pushNormalized(readPresetRegexScripts(presetName), `st_preset::${presetName}`);
    }
  }
  if (opts.includeChar) {
    try {
      const ch = currentCharacter() as Any;
      const avatar = String(ch?.avatar || 'current').trim();
      pushNormalized(ch?.data?.extensions?.regex_scripts, `st_char::${avatar}`);
    } catch { /* ignore */ }
  }
  return out;
}

export function listInstalledStRegexScripts(): InstalledStRegexOption[] {
  const out: InstalledStRegexOption[] = [];
  const pushList = (list: unknown, source: 'global' | 'preset' | 'character', sourceLabel: string) => {
    if (!Array.isArray(list)) return;
    list.forEach((raw, idx) => {
      const rule = normalizeTheaterRegexRule(raw, idx);
      if (!rule) return;
      out.push({
        key: `${source}:${idx}:${rule.name}`,
        source,
        sourceLabel,
        // 导入到小剧场时默认设为启用，避免因原卡禁用状态导致导入后无效果
        rule: { ...rule, enabled: true },
      });
    });
  };
  try {
    pushList(globalRegexScripts(), 'global', '全局正则');
  } catch { /* ignore */ }
  try {
    const cfg = getTheaterConfig();
    const presetName = resolveTargetPresetName(cfg);
    if (presetName) {
      pushList(readPresetRegexScripts(presetName), 'preset', `预设：${presetName}`);
    }
  } catch { /* ignore */ }
  try {
    const ch = currentCharacter() as Any;
    const charName = String(ch?.name || '当前角色').trim();
    pushList(ch?.data?.extensions?.regex_scripts, 'character', `角色：${charName}`);
  } catch { /* ignore */ }
  return out;
}

export function listPausedTheaterRegexes(): TheaterPausedRegexInfo[] {
  return Array.from(pausedTheaterRegexMap.values());
}

export function isTheaterRegexPaused(id: string): boolean {
  return pausedTheaterRegexMap.has(id);
}

export function resetTheaterRegexRuntimeState(id?: string): void {
  if (id) {
    pausedTheaterRegexMap.delete(id);
    allowedSlowRegexIds.delete(id);
  } else {
    pausedTheaterRegexMap.clear();
    allowedSlowRegexIds.clear();
  }
  THEATER_RENDER_CACHE.clear();
}

export function resumePausedTheaterRegex(id: string, allowSlowForSession = true): void {
  const info = pausedTheaterRegexMap.get(id);
  pausedTheaterRegexMap.delete(id);
  if (allowSlowForSession) {
    allowedSlowRegexIds.add(id);
  }
  THEATER_RENDER_CACHE.clear();
  bumpTheater();
  toast(
    'info',
    info
      ? `已重新开启「${info.name}」`
      : '已重新开启该正则规则',
  );
}

export function upsertTheaterRegexRule(
  input: Omit<TheaterRegexRule, 'id'> & { id?: string },
): TheaterRegexRule {
  const id = input.id?.trim() || `thrx_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  const rule: TheaterRegexRule = {
    id,
    name: input.name.trim() || '未命名正则',
    findRegex: input.findRegex.trim(),
    replaceString: input.replaceString,
    trimStrings: input.trimStrings.filter(Boolean),
    enabled: input.enabled,
    substituteRegex: input.substituteRegex ?? 0,
  };
  resetTheaterRegexRuntimeState(id);
  updateTheaterConfig((prev) => {
    const idx = prev.regexRules.findIndex((r) => r.id === id);
    const next = prev.regexRules.slice();
    if (idx >= 0) next[idx] = rule;
    else next.push(rule);
    return { ...prev, regexRules: next };
  });
  return rule;
}

export function deleteTheaterRegexRule(id: string): void {
  resetTheaterRegexRuntimeState(id);
  updateTheaterConfig((prev) => ({
    ...prev,
    regexRules: prev.regexRules.filter((r) => r.id !== id),
  }));
}

export function importTheaterRegexJson(rawJson: string): { added: number; skipped: number } {
  const incoming = parseTheaterRegexImport(rawJson);
  const prev = getTheaterConfig();
  const { merged, added, skipped } = mergeTheaterRegexRules(prev.regexRules, incoming);
  updateTheaterConfig({ regexRules: merged });
  return { added, skipped };
}

export function importStRegexToTheater(option: InstalledStRegexOption): { added: number; skipped: number } {
  const prev = getTheaterConfig();
  const { merged, added, skipped } = mergeTheaterRegexRules(prev.regexRules, [option.rule]);
  updateTheaterConfig({ regexRules: merged });
  return { added, skipped };
}

export async function exportTheaterRegexJson(): Promise<void> {
  const cfg = getTheaterConfig();
  if (!cfg.regexRules.length) {
    toast('warning', '当前没有可导出的小剧场正则规则');
    return;
  }
  const payload = serializeTheaterRegexRules(cfg.regexRules);
  const stamp = new Date().toISOString().slice(0, 10);
  await saveFiles([new File([payload], `starport-theater-regex-${stamp}.json`, { type: 'application/json' })]);
  toast('success', `已导出 ${cfg.regexRules.length} 条小剧场正则规则`);
}

export function renderTheaterContent(
  rawText: string,
  cfg: TheaterConfig = getTheaterConfig(),
): TheaterRenderedContent {
  const raw = String(rawText ?? '');
  let userName = 'User';
  let charName = 'Char';
  try {
    const c = ctx();
    const pid = currentPersona();
    userName = (pid ? personaName(pid) : '') || String(c.name1 ?? '').trim() || 'User';
    charName = String(currentCharacter()?.name ?? c.name2 ?? '').trim() || 'Char';
  } catch { /* ignore */ }

  const effectivePausedIds = new Set<string>();
  for (const id of pausedTheaterRegexMap.keys()) {
    if (!allowedSlowRegexIds.has(id)) effectivePausedIds.add(id);
  }

  const effectiveRules: TheaterRegexRule[] = [];
  if (cfg.applyRegexInRender) {
    const customWidgetRules = cfg.regexRules.filter((r) => isTheaterHtmlWidgetRule(r));
    const customOtherRules = cfg.regexRules.filter((r) => !isTheaterHtmlWidgetRule(r));
    const globalDisplayRules = cfg.renderUseStGlobalRegex
      ? filterStRegexRulesForTheater(
          collectLinkedStRegexRules(cfg, { includeGlobal: true, includePreset: false, includeChar: false }),
          { stage: 'display', placement: 2, depth: 0 },
        )
      : [];
    const globalWidgetRules = globalDisplayRules.filter((r) => isTheaterHtmlWidgetRule(r));
    const globalOtherRules = globalDisplayRules.filter((r) => !isTheaterHtmlWidgetRule(r));
    const presetDisplayRules = cfg.renderUseStPresetRegex
      ? filterStRegexRulesForTheater(
          collectLinkedStRegexRules(cfg, { includeGlobal: false, includePreset: true, includeChar: false }),
          { stage: 'display', placement: 2, depth: 0 },
        )
      : [];
    const presetWidgetRules = presetDisplayRules.filter((r) => isTheaterHtmlWidgetRule(r));
    const presetOtherRules = presetDisplayRules.filter((r) => !isTheaterHtmlWidgetRule(r));
    const charDisplayRules = cfg.renderUseStCharRegex
      ? filterStRegexRulesForTheater(
          collectLinkedStRegexRules(cfg, { includeGlobal: false, includePreset: false, includeChar: true }),
          { stage: 'display', placement: 2, depth: 0 },
        )
      : [];
    const charWidgetRules = charDisplayRules.filter((r) => isTheaterHtmlWidgetRule(r));
    const charOtherRules = charDisplayRules.filter((r) => !isTheaterHtmlWidgetRule(r));

    effectiveRules.push(
      ...customWidgetRules,
      ...globalWidgetRules,
      ...charWidgetRules,
      ...presetWidgetRules,
      ...globalOtherRules,
      ...presetOtherRules,
      ...charOtherRules,
      ...customOtherRules,
    );
  }

  const stReasoning = readStReasoningDelimiters();
  const sigBase = buildTheaterRegexSignature(
    cfg.applyRegexInRender,
    effectiveRules,
    effectivePausedIds,
    { user: userName, char: charName },
  );
  const cacheKey = `${sigBase}::ht:${cfg.hideThinkingInRender ? 1 : 0}::rs:${stReasoning?.prefix ?? ''}|${stReasoning?.suffix ?? ''}::${raw.length}::${raw}`;

  if (THEATER_RENDER_CACHE.has(cacheKey)) {
    const cached = THEATER_RENDER_CACHE.get(cacheKey)!;
    THEATER_RENDER_CACHE.delete(cacheKey);
    THEATER_RENDER_CACHE.set(cacheKey, cached);
    return cached;
  }

  let transformedText = raw;
  let matchedRegexNames: string[] = [];
  let skippedPausedNames: string[] = [];
  let thinkingHidden = false;
  let protectedWidgets = new Map<string, string>();
  const newlyPausedNames: string[] = [];
  const newlyPausedDetails: string[] = [];

  if (cfg.applyRegexInRender && effectiveRules.length > 0 && raw) {
    const applied = applyTheaterRegexRules(
      raw,
      effectiveRules,
      { user: userName, char: charName },
      { pausedRuleIds: effectivePausedIds, protectHtmlWidgets: true, keepWidgetTokens: true },
    );
    transformedText = applied.text;
    matchedRegexNames = applied.matchedNames;
    skippedPausedNames = applied.skippedPausedNames;
    protectedWidgets = applied.protectedWidgets;

    for (const hit of applied.slowHits) {
      if (allowedSlowRegexIds.has(hit.id)) continue;
      const prev = pausedTheaterRegexMap.get(hit.id);
      pausedTheaterRegexMap.set(hit.id, {
        id: hit.id,
        name: hit.name,
        peakMs: Math.max(prev?.peakMs ?? 0, hit.elapsedMs),
        pausedAt: Date.now(),
      });
      if (!prev) {
        newlyPausedNames.push(hit.name);
        newlyPausedDetails.push(`「${hit.name}」(${hit.elapsedMs}ms)`);
      }
    }

    if (newlyPausedNames.length > 0) {
      THEATER_RENDER_CACHE.clear();
      queueMicrotask(() => {
        bumpTheater();
      });
      toast(
        'warning',
        `正则${newlyPausedDetails.join('、')}运行过慢，为避免页面卡顿已临时跳过；可在「偏好 › HTML 渲染与正则美化」中修改或重新开启。`,
        '小剧场',
      );
    }
  }

  if (cfg.hideThinkingInRender && transformedText) {
    const stripped = stripTheaterThinkingBlocks(transformedText, stReasoning);
    if (stripped.stripped) {
      transformedText = stripped.text;
      thinkingHidden = true;
    }
  }

  if (protectedWidgets.size > 0) {
    transformedText = restoreTheaterProtectedWidgets(transformedText, protectedWidgets);
  }

  const pausedRegexNames = Array.from(new Set([...skippedPausedNames, ...newlyPausedNames]));
  const detected = detectTheaterHtml(transformedText);
  const result: TheaterRenderedContent = {
    rawText: raw,
    transformedText,
    matchedRegexNames,
    pausedRegexNames,
    thinkingHidden,
    isHtml: detected.isHtml,
    html: detected.html,
    htmlMode: detected.mode,
  };

  if (newlyPausedNames.length === 0) {
    if (THEATER_RENDER_CACHE.size >= THEATER_RENDER_CACHE_MAX) {
      const oldestKey = THEATER_RENDER_CACHE.keys().next().value;
      if (oldestKey !== undefined) THEATER_RENDER_CACHE.delete(oldestKey);
    }
    THEATER_RENDER_CACHE.set(cacheKey, result);
  }

  return result;
}

export function detectTheaterWorldBooks(): string[] {
  try {
    return detectContextWorldBookNames().slice(0, 12);
  } catch {
    return [];
  }
}

export async function loadWorldBookEntriesForTheater(bookName: string): Promise<TheaterWorldBookEntry[]> {
  return loadWeaverWorldBookEntries(bookName);
}

export function listActiveTheaterWorldBooks(cfg: TheaterConfig = getTheaterConfig()): ActiveTheaterWorldBook[] {
  const boundBooks = detectTheaterWorldBooks();
  const seen = new Set<string>();
  const out: ActiveTheaterWorldBook[] = [];
  for (const name of boundBooks) {
    const clean = name.trim();
    if (!clean || seen.has(clean)) continue;
    seen.add(clean);
    out.push({ name: clean, bound: true });
  }
  for (const name of cfg.extraWorldBooks) {
    const clean = name.trim();
    if (!clean || seen.has(clean)) continue;
    seen.add(clean);
    out.push({ name: clean, bound: false });
  }
  return out;
}

export async function collectTheaterContext(
  cfg: TheaterConfig,
  anchorFloor?: number | null,
  opts?: { skipBudgetTrim?: boolean },
): Promise<TheaterContextSnapshot> {
  const c = ctx();
  const ch = currentCharacter() as Any;
  const pid = currentPersona();
  const userName = (pid ? personaName(pid) : '') || String(c.name1 ?? '').trim() || 'User';
  const userPersona = pid ? personaDesc(pid) : String(c.powerUserSettings?.persona_description ?? '').trim();
  const charName = String(ch?.name ?? c.name2 ?? '').trim() || 'Char';

  const charDescription = String(ch?.description ?? ch?.data?.description ?? '').trim();
  const charPersonality = String(ch?.personality ?? ch?.data?.personality ?? '').trim();
  const charScenario = String(ch?.scenario ?? ch?.data?.scenario ?? '').trim();

  const chatArr: Any[] = Array.isArray(c.chat) ? c.chat : [];
  const upperIdx =
    anchorFloor !== null && anchorFloor !== undefined && Number.isInteger(anchorFloor) && anchorFloor >= 0 && anchorFloor < chatArr.length
      ? anchorFloor
      : chatArr.length - 1;

  const recentMessages: TheaterContextSnapshot['recentMessages'] = [];
  if (cfg.includeChat && cfg.chatLimit > 0 && chatArr.length > 0) {
    const stReasoning = readStReasoningDelimiters();
    let stPromptRules: TheaterRegexRule[] = [];
    if (cfg.applyStPromptRegexToChat) {
      const mainPreset = getLoadedStChatPresetName();
      const theaterPreset = resolveTargetPresetName(cfg);
      if (theaterPreset) await hydrateTheaterPreset(theaterPreset);

      const seenRuleSig = new Set<string>();
      const pushSafe = (rules: readonly TheaterRegexRule[], crossPreset: boolean) => {
        for (const r of rules) {
          if (!r.enabled || !r.findRegex.trim()) continue;
          if (!isSafeChatContextPromptRule(r, { crossPreset })) continue;
          const sig = `${r.findRegex}::${r.replaceString}`;
          if (seenRuleSig.has(sig)) continue;
          seenRuleSig.add(sig);
          stPromptRules.push(r);
        }
      };

      pushSafe(collectLinkedStRegexRules(cfg, { includeGlobal: true, includePreset: false, includeChar: false }), false);

      if (mainPreset) {
        const isCross = Boolean(theaterPreset && theaterPreset !== mainPreset);
        const mainRaw = readPresetRegexScripts(mainPreset, { triggerHydrate: false });
        const mainNorm: TheaterRegexRule[] = [];
        mainRaw.forEach((raw, idx) => {
          const rule = normalizeTheaterRegexRule(raw, idx);
          if (rule && rule.enabled) {
            mainNorm.push({ ...rule, id: `st_main_preset::${mainPreset}::${idx}::${rule.name}` });
          }
        });
        pushSafe(mainNorm, isCross);
      }

      if (theaterPreset && theaterPreset !== mainPreset) {
        const theaterRaw = readPresetRegexScripts(theaterPreset, { triggerHydrate: false });
        const theaterNorm: TheaterRegexRule[] = [];
        theaterRaw.forEach((raw, idx) => {
          const rule = normalizeTheaterRegexRule(raw, idx);
          if (rule && rule.enabled) {
            theaterNorm.push({ ...rule, id: `st_preset::${theaterPreset}::${idx}::${rule.name}` });
          }
        });
        pushSafe(theaterNorm, false);
      }

      pushSafe(collectLinkedStRegexRules(cfg, { includeGlobal: false, includePreset: false, includeChar: true }), false);
    }
    const effectivePausedIds = new Set<string>();
    for (const id of pausedTheaterRegexMap.keys()) {
      if (!allowedSlowRegexIds.has(id)) effectivePausedIds.add(id);
    }

    const picked: TheaterContextSnapshot['recentMessages'] = [];
    for (let i = upperIdx; i >= 0 && picked.length < cfg.chatLimit; i--) {
      const m = chatArr[i] as Any;
      if (!m || m.is_system) continue;
      const isUser = Boolean(m.is_user);
      let rawText = String(m.mes ?? '');
      if (cfg.applyStPromptRegexToChat && stPromptRules.length > 0 && rawText) {
        const depth = Math.max(0, upperIdx - i);
        const placement = isUser ? 1 : 2;
        const promptRules = filterStRegexRulesForTheater(stPromptRules, {
          stage: 'prompt',
          placement,
          depth,
        });
        if (promptRules.length > 0) {
          const applied = applyTheaterRegexRules(
            rawText,
            promptRules,
            { user: userName, char: charName },
            { pausedRuleIds: effectivePausedIds },
          );
          rawText = applied.text;
          for (const hit of applied.slowHits) {
            if (allowedSlowRegexIds.has(hit.id)) continue;
            const prev = pausedTheaterRegexMap.get(hit.id);
            pausedTheaterRegexMap.set(hit.id, {
              id: hit.id,
              name: hit.name,
              peakMs: Math.max(prev?.peakMs ?? 0, hit.elapsedMs),
              pausedAt: Date.now(),
            });
            if (!prev) {
              queueMicrotask(() => { bumpTheater(); });
              toast(
                'warning',
                `读取聊天记录时，正则「${hit.name}」运行过慢（${hit.elapsedMs}ms），已临时跳过。`,
                '小剧场',
              );
            }
          }
        }
      }
      const text = cleanTheaterChatSnippet(rawText, stReasoning);
      if (!text) continue;
      const name = String(m.name || (isUser ? userName : charName)).trim();
      picked.push({ name, isUser, text });
    }
    picked.reverse();
    recentMessages.push(...picked);
  }

  let mvuStateText = '';
  if (cfg.includeMvuState && chatArr.length > 0) {
    for (let i = upperIdx; i >= 0; i--) {
      const m = chatArr[i] as Any;
      if (!m) continue;
      const statData = messageVars(m)?.stat_data;
      if (statData && typeof statData === 'object') {
        const formatted = formatMvuStateSnapshot(statData);
        if (formatted) {
          mvuStateText = formatted;
          break;
        }
      }
    }
  }

  let worldbookText = '';
  const worldbookEntries: NonNullable<TheaterContextSnapshot['worldbookEntries']> = [];
  if (cfg.includeWorldbook) {
    const activeBooks = listActiveTheaterWorldBooks(cfg);
    const chunks: string[] = [];
    for (const { name: book } of activeBooks) {
      const entries = await loadWeaverWorldBookEntries(book);
      const chosen = selectWorldBookEntries(entries, cfg.worldBookEntries[book], {
        excludeMvuUpdateRules: cfg.excludeMvuUpdateWorldEntries,
      });
      for (const entry of chosen) {
        const cleanContent = entry.content.trim();
        worldbookEntries.push({ book, title: entry.title, content: cleanContent });
        chunks.push(`[${book} · ${entry.title}]\n${cleanContent}`);
      }
    }
    worldbookText = chunks.join('\n\n');
  }

  const rawSnapshot: TheaterContextSnapshot = {
    userName,
    charName,
    charDescription,
    charPersonality,
    charScenario,
    userPersona,
    mvuStateText,
    worldbookText,
    worldbookEntries,
    recentMessages,
  };
  return opts?.skipBudgetTrim ? rawSnapshot : trimTheaterContextToBudget(rawSnapshot, cfg.maxInputTokens);
}

function parseOptionalJsonObj<T>(raw?: string): T | undefined {
  const s = String(raw ?? '').trim();
  if (!s) return undefined;
  try {
    const parsed = JSON.parse(s);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? (parsed as T) : undefined;
  } catch {
    return undefined;
  }
}

export function stopTheaterGeneration(): void {
  if (activeAbort) {
    activeAbort.abort();
    activeAbort = null;
    const draft = theaterRecentDrafts.peek().find(d => d.id === theaterActiveDraftId.peek());
    if (draft?.status === 'streaming') {
      theaterRecentDrafts.value = upsertTheaterRecentDraft(theaterRecentDrafts.peek(), { ...draft, status: 'stopped' });
      schedulePersistTheaterDrafts(true);
    }
  }
  theaterBusy.value = false;
}

export async function continueTheaterGeneration(): Promise<string> {
  const existing = theaterOutput.peek().trim();
  if (!existing) {
    toast('warning', '当前还没有可续写的内容');
    return '';
  }
  return generateTheater(lastTheaterRun?.adHocIdea ?? theaterDraftIdea.peek(), {
    continueFrom: existing,
    anchorFloor: lastTheaterRun?.anchorFloor ?? theaterAnchorFloor.peek(),
  });
}

export async function generateTheater(
  adHocIdea = '',
  opts?: { auto?: boolean; anchorFloor?: number | null; continueFrom?: string },
): Promise<string> {
  if (theaterBusy.peek()) return '';
  const isAuto = Boolean(opts?.auto);
  const continueFrom = String(opts?.continueFrom ?? '').trim();
  const isContinue = Boolean(continueFrom);
  const scope = currentTheaterChatScopeKey();
  const existingDraft = isContinue
    ? theaterRecentDrafts.peek().find((d) => d.id === theaterActiveDraftId.peek()) ?? null
    : null;
  if (isContinue && existingDraft?.chatScope !== scope) {
    toast('warning', '请回到生成这份暂存的原聊天再续写。');
    return '';
  }
  if (!isAuto) theaterError.value = '';
  if (!isContinue) {
    theaterOutput.value = '';
    theaterActiveDraftId.value = '';
  }

  const cfg = getTheaterConfig();
  if (!isAuto && !isContinue && cfg.drawMode === 'adhoc' && !adHocIdea.trim()) {
    const msg = '当前是「自由灵感」模式，请先在下方输入框里写下你想看的小剧场脑洞或要求。';
    theaterError.value = msg;
    throw new Error(msg);
  }
  await ensureApiVaultLoaded();
  if (theaterBusy.peek() || scope !== currentTheaterChatScopeKey()) return '';
  const endpoint = resolveSubApiEndpoint(cfg.channelId);
  if (!endpoint) {
    const msg = '尚未配置可用的副 API 连接。请点右上角「配置副 API ↗」前往星港模型与 API 添加连接（不会偷用主聊天连接）。';
    if (isAuto) {
      toast('warning', '已开启自动小剧场，但尚未配置可用的副 API 连接。', '小剧场');
      return '';
    }
    theaterError.value = msg;
    throw new Error(msg);
  }

  const { model: effectiveModel } = resolveTheaterEffectiveModel(cfg, endpoint);
  if (!effectiveModel) {
    const msg = `所选副 API「${endpoint.label}」未指定模型名称，请先在「小剧场 › 生成」的模型栏点击「拉取模型列表」选择或手动填写模型名称。`;
    if (isAuto) {
      toast('warning', msg, '小剧场');
      return '';
    }
    theaterError.value = msg;
    throw new Error(msg);
  }

  const effectiveFloor = opts && 'anchorFloor' in opts ? opts.anchorFloor : theaterAnchorFloor.peek();
  const draftId = existingDraft?.id
    ?? `td_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  const draftCreatedAt = existingDraft?.createdAt ?? Date.now();
  let draftCharName = existingDraft?.charName || String(currentCharacter()?.name ?? '').trim();
  let draftTitles = isContinue ? [...theaterUsedTitles.peek()] : [];
  let draftTouched = Boolean(existingDraft);

  const ctrl = new AbortController();
  activeAbort = ctrl;
  theaterBusy.value = true;
  const ownsChat = () => activeAbort === ctrl && currentTheaterChatScopeKey() === scope;

  try {
    const usePreset = cfg.presetMode === 'current-preset' || cfg.presetMode === 'named-preset';
    if (usePreset || cfg.renderUseStPresetRegex) {
      const targetPreset = resolveTargetPresetName(cfg);
      if (targetPreset) await hydrateTheaterPreset(targetPreset);
      if (!ownsChat()) return '';
    }
    const rawContext = await collectTheaterContext(cfg, effectiveFloor, { skipBudgetTrim: usePreset });
    if (!ownsChat()) return '';
    if (rawContext.charName) draftCharName = rawContext.charName;
    const context = usePreset ? trimTheaterContextToBudget(rawContext, cfg.maxInputTokens) : rawContext;
    const pickedPrompts = isContinue && lastTheaterRun?.pickedPrompts.length
      ? lastTheaterRun.pickedPrompts
      : isAuto
        ? pickAutoTheaterPrompts(cfg)
        : pickTheaterPrompts(cfg.prompts, cfg.drawMode, cfg.randomCount, Math.random, cfg.selectedPromptId);
    const effectiveIdea = isAuto ? '' : (isContinue ? (lastTheaterRun?.adHocIdea ?? adHocIdea) : adHocIdea);
    lastTheaterRun = { pickedPrompts, adHocIdea: effectiveIdea, anchorFloor: effectiveFloor ?? null };
    const built = buildTheaterMessages({
      config: cfg,
      context,
      selectedPrompts: pickedPrompts,
      adHocIdea: effectiveIdea,
      continueFrom: isContinue ? continueFrom : undefined,
    });
    if (!isContinue) {
      draftTitles = built.usedTitles;
      theaterUsedTitles.value = built.usedTitles;
    } else if (!draftTitles.length) {
      draftTitles = built.usedTitles;
    }

    const auth = await subApiAuth(endpoint, ctrl.signal);
    if (!ownsChat()) return '';
    const customHeaders = parseOptionalJsonObj<Record<string, string>>(endpoint.customHeaders);
    const customBody = parseOptionalJsonObj<Record<string, unknown>>(endpoint.customBody);
    const preferStream = cfg.stream && endpoint.stream !== false;
    const audit = startRequestAudit({
      task: isContinue ? '小剧场副 API（续写）' : isAuto ? '小剧场副 API（自动）' : '小剧场副 API',
      channel: cfg.channelId || 'default',
      model: effectiveModel,
      stream: preferStream,
    });

    const handleStreamPartial = (partial: string) => {
      if (!ownsChat()) return;
      const nextText = isContinue ? joinTheaterContinuation(continueFrom, partial) : partial;
      theaterOutput.value = nextText;
      if (nextText.trim()) {
        draftTouched = true;
        upsertActiveTheaterDraft({
          id: draftId,
          content: nextText,
          titles: draftTitles,
          charName: draftCharName,
          floor: effectiveFloor ?? null,
          status: 'streaming',
          createdAt: draftCreatedAt,
        }, false);
      }
    };

    const invokeOnce = (streamFlag: boolean, tokenCap: number) => {
      if (!ownsChat()) throw new DOMException('聊天已切换', 'AbortError');
      if (usePreset) {
        return requestChatViaStPreset({
          presetMode: cfg.presetMode as 'current-preset' | 'named-preset',
          presetName: cfg.presetName,
          directorMaxTokens: tokenCap,
          preservePresetSampling: cfg.usePresetSampling,
          stripPresetSampling: !cfg.usePresetSampling,
          messages: built.messages,
          presetTaskReminder: isContinue
            ? '请紧接上面已写完的小剧场内容继续往下写，不要重复前面已输出的文字或代码。'
            : '请严格只完成本次 <Tasks> 中的小剧场创作并直接输出正文，严禁续写主聊天剧情。',
          lastUserMacroOverride: isContinue
            ? '请紧接上面已写完的内容继续往下写，不要重复前面已输出的文字或代码。'
            : '请严格按本次 <Tasks> 中的要求创作小剧场并直接输出正文，严禁续写主聊天剧情。',
          buildTailMessagesForPreset: (presetRenderedText) => {
            const { context: deduped, omitted } = deduplicateTheaterContextAgainstPreset(rawContext, presetRenderedText);
            const budgeted = trimTheaterContextToBudget(deduped, cfg.maxInputTokens);
            return buildTheaterMessages({
              config: cfg,
              context: budgeted,
              selectedPrompts: pickedPrompts,
              adHocIdea: effectiveIdea,
              skipEmptyCharBlock: omitted.char,
              continueFrom: isContinue ? continueFrom : undefined,
            }).messages;
          },
          customChannel: {
            rawUrl: endpoint.rawUrl,
            ...auth,
            model: effectiveModel,
            temperature: cfg.temperature,
            maxTokens: tokenCap,
            reasoningEffort: endpoint.reasoningEffort || undefined,
            stream: streamFlag,
            ...(customHeaders ? { customHeaders } : {}),
            ...(customBody ? { customBody } : {}),
            mergeSystemUser: Boolean(endpoint.mergeSystemUser),
          },
          ...(streamFlag ? { onStreamText: handleStreamPartial } : {}),
          auditSession: audit,
          signal: ctrl.signal,
        });
      }
      return requestChatViaStProxy({
        rawUrl: endpoint.rawUrl,
        ...auth,
        model: effectiveModel,
        temperature: cfg.temperature,
        maxTokens: tokenCap,
        directorMaxTokens: tokenCap,
        stream: streamFlag,
        reasoningEffort: endpoint.reasoningEffort || undefined,
        customHeaders,
        customBody,
        messages: built.messages,
        signal: ctrl.signal,
        ...(streamFlag ? { onStreamText: handleStreamPartial } : {}),
        auditSession: audit,
      });
    };

    let result = '';
    try {
      result = await invokeOnce(preferStream, cfg.maxTokens);
    } catch (err) {
      const msg = String((err as Error)?.message ?? err);
      const isMaxTokenRangeErr =
        cfg.maxTokens > 8192
        && /HTTP (?:400|422)\b[\s\S]*(?:max_tokens|max_completion_tokens|range|exceed|limit|InvalidParameter|invalid_request)/i.test(msg);
      if (isMaxTokenRangeErr && !ctrl.signal.aborted) {
        result = await invokeOnce(preferStream, 8192);
      } else if (preferStream && !ctrl.signal.aborted && /stream|sse|空|empty|400|422|502/i.test(msg)) {
        result = await invokeOnce(false, cfg.maxTokens);
      } else {
        throw err;
      }
    }

    if (!ownsChat()) return '';
    const cleaned = String(result ?? '').trim();
    if (!cleaned) {
      audit.fail('EmptyOutput');
      throw new Error('模型返回内容为空，请切换副 API 渠道或调整题词后重试。');
    }
    const finalOutput = isContinue ? joinTheaterContinuation(continueFrom, cleaned) : cleaned;
    audit.complete(finalOutput.length);
    theaterOutput.value = finalOutput;
    draftTouched = true;
    upsertActiveTheaterDraft({
      id: draftId,
      content: finalOutput,
      titles: draftTitles,
      charName: draftCharName,
      floor: effectiveFloor ?? null,
      status: 'done',
      createdAt: draftCreatedAt,
    }, true);

    if (isContinue) {
      toast('success', '续写完成', '小剧场');
      return finalOutput;
    }

    const shouldAutoSave = cfg.autoSaveToNotebook || isAuto;
    if (shouldAutoSave) {
      saveTheaterToNotebook(finalOutput, built.usedTitles[0] ?? '', true);
    }

    const visible = theaterSurfaceVisible.peek();
    if (!visible) {
      if (cfg.autoPopupOnDone) {
        openTheaterDialog({ tab: 'generate' });
        toast('success', isAuto ? '本楼小剧场已自动生成' : '小剧场已生成', '小剧场');
      } else {
        toast(
          'success',
          shouldAutoSave ? '小剧场已生成并存入收藏，点此查看' : '小剧场已生成，点此查看',
          '小剧场',
          {
            onclick: () => openTheaterDialog({ tab: 'generate' }),
            timeOut: 10000,
          },
        );
      }
    } else if (isAuto) {
      toast('success', '本楼小剧场已自动生成并存入收藏', '小剧场');
    }

    return finalOutput;
  } catch (err) {
    if (!ownsChat()) return '';
    const partial = theaterOutput.peek();
    if (partial.trim()) {
      draftTouched = true;
      upsertActiveTheaterDraft({
        id: draftId,
        content: partial,
        titles: draftTitles,
        charName: draftCharName,
        floor: effectiveFloor ?? null,
        status: 'stopped',
        createdAt: draftCreatedAt,
      }, true);
    } else if (draftTouched) {
      theaterRecentDrafts.value = removeTheaterRecentDraft(theaterRecentDrafts.peek(), draftId);
      if (theaterActiveDraftId.peek() === draftId) theaterActiveDraftId.value = '';
      schedulePersistTheaterDrafts(true);
    }
    if (ctrl.signal.aborted || (err as Error)?.name === 'AbortError') {
      toast('info', '已停止生成小剧场');
      return partial;
    }
    const msg = (err as Error)?.message || String(err);
    theaterError.value = msg;
    if (isAuto) {
      toast('error', `自动小剧场生成失败：${msg}`, '小剧场');
      return '';
    }
    throw err;
  } finally {
    if (activeAbort === ctrl) {
      activeAbort = null;
      theaterBusy.value = false;
    }
  }
}

export function saveTheaterToNotebook(rawText: string, promptTitle = '', silent = false): boolean {
  const content = String(rawText ?? '').trim();
  if (!content) return false;
  const ch = currentCharacter();
  const title = deriveTheaterTitle(promptTitle, content);
  upsertMemo({
    title,
    content,
    group: '小剧场',
    ...(ch?.avatar ? { cardAvatar: String(ch.avatar), cardName: String(ch.name || '当前角色') } : {}),
  });
  if (!silent) toast('success', `已收藏到手账「小剧场」：${title}`);
  return true;
}

export function insertTheaterIntoInput(rawText: string, mode: 'append' | 'replace' = 'append'): boolean {
  return insertMemoIntoChatInput(rawText, mode);
}

function findTargetAiFloorIndex(chat: Any[]): number {
  const anchor = theaterAnchorFloor.peek();
  if (
    anchor !== null
    && Number.isInteger(anchor)
    && anchor >= 0
    && anchor < chat.length
  ) {
    const m = chat[anchor];
    if (m && !m.is_user && !m.is_system) return anchor;
  }
  for (let i = chat.length - 1; i >= 0; i--) {
    const m = chat[i];
    if (m && !m.is_user && !m.is_system) return i;
  }
  return -1;
}

export async function injectTheaterIntoChat(
  rawText: string,
  modeOrAsSystem: TheaterInjectMode | boolean = getTheaterConfig().injectMode,
): Promise<boolean> {
  const content = String(rawText ?? '').trim();
  if (!content) return false;
  const c = ctx() as Any;
  const ch = currentCharacter() as Any;
  if (!Array.isArray(c.chat) || (!ch && !c.groupId)) {
    toast('warning', '当前未打开角色对话，无法直接注入聊天');
    return false;
  }

  const asSystem = modeOrAsSystem === true;
  const mode: TheaterInjectMode = typeof modeOrAsSystem === 'boolean'
    ? 'new-message'
    : modeOrAsSystem;

  const scope = currentTheaterChatScopeKey();
  const persistChat = async (index: number, message: Any) => {
    const original = c.chat[index];
    c.chat[index] = message;
    try {
      if (typeof c.saveChat === 'function') {
        if (await c.saveChat() === false) throw new Error('酒馆未确认保存，请刷新聊天后再试。');
      } else {
        c.saveChatDebounced();
      }
    } catch (error) {
      if (c.chat[index] === message) {
        if (original) c.chat[index] = original;
        else c.chat.splice(index, 1);
      }
      toast('error', (error as Error).message, '小剧场写入失败');
      return false;
    }
    if (scope !== currentTheaterChatScopeKey() || c.chat[index] !== message) {
      toast('warning', '聊天已变更，请在原聊天核对保存结果。');
      return false;
    }
    if (!original) c.addOneMessage?.(message);
    else if (typeof c.updateMessageBlock === 'function') c.updateMessageBlock(index, message);
    else await c.reloadCurrentChat?.();
    return true;
  };

  if (mode === 'append-last' || mode === 'add-swipe') {
    const targetIdx = findTargetAiFloorIndex(c.chat);
    if (targetIdx < 0) {
      toast('warning', '没有找到可写入的角色回复楼层，已改为新建一楼');
    } else {
      const target: Any = { ...c.chat[targetIdx] };
      if (Array.isArray(target.swipes)) target.swipes = [...target.swipes];
      if (mode === 'append-last') {
        const nextText = `${String(target.mes ?? '').trimEnd()}\n\n${content}`;
        target.mes = nextText;
        if (
          Array.isArray(target.swipes)
          && typeof target.swipe_id === 'number'
          && target.swipes[target.swipe_id] !== undefined
        ) {
          target.swipes[target.swipe_id] = nextText;
        }
        if (!await persistChat(targetIdx, target)) return false;
        toast('success', `已追加到第 #${targetIdx} 楼回复末尾`);
        return true;
      }

      // 'add-swipe'：直接操作 chat 消息的 swipes 数组，避免正文含 `|` 破坏斜杠命令参数
      if (!Array.isArray(target.swipes)) {
        target.swipes = [String(target.mes ?? '')];
        target.swipe_info = [{}];
        target.swipe_id = 0;
      }
      target.swipe_info = Array.isArray(target.swipe_info) ? [...target.swipe_info] : target.swipes.map(() => ({}));
      while (target.swipe_info.length < target.swipes.length) {
        target.swipe_info.push({});
      }
      target.swipes.push(content);
      target.swipe_info.push({
        send_date: new Date().toISOString(),
        gen_started: null,
        gen_finished: null,
        extra: { starport_theater: true },
      });
      const newSwipeId = target.swipes.length - 1;
      target.swipe_id = newSwipeId;
      target.mes = content;
      if (!await persistChat(targetIdx, target)) return false;
      if (typeof document !== 'undefined') {
        const counter = document.querySelector(`.mes[mesid="${targetIdx}"] .swipes-counter`);
        if (counter) counter.textContent = `${newSwipeId + 1}/${target.swipes.length}`;
      }
      toast('success', `已添加到第 #${targetIdx} 楼的新回复（${newSwipeId + 1}/${target.swipes.length}）`);
      return true;
    }
  }

  const msg: Record<string, unknown> = {
    name: asSystem ? '小剧场' : String(ch?.name || c.name2 || '小剧场'),
    is_user: false,
    is_system: asSystem,
    send_date: new Date().toISOString(),
    mes: content,
    extra: { starport_theater: true },
  };
  if (!asSystem && ch?.avatar) {
    msg.force_avatar = `/characters/${encodeURIComponent(String(ch.avatar))}`;
  }
  if (!await persistChat(c.chat.length, msg)) return false;
  toast('success', asSystem ? '已作为系统小剧场注入当前聊天' : '已作为新楼层注入当前聊天');
  return true;
}

// ------------------------------------------------ 楼层 ⋯ 入口 & 自动小剧场 ---

let chatIntegrationInstalled = false;

export function currentTheaterChatScopeKey(): string {
  const c = ctx();
  const owner = c.groupId != null ? ['group', c.groupId] : ['card', currentCharacter()?.avatar ?? c.characterId];
  return JSON.stringify([...owner, c.chatId ?? c.getCurrentChatId?.()]);
}

function syncFloorTheaterButton(mesEl: Element, enabled: boolean): void {
  const rawId = mesEl.getAttribute('mesid');
  const mesId = rawId !== null && /^\d+$/.test(rawId) ? Number(rawId) : NaN;
  let isSystem = mesEl.getAttribute('is_system') === 'true';
  try {
    const chat = ctx()?.chat;
    if (Array.isArray(chat) && Number.isSafeInteger(mesId) && mesId >= 0 && mesId < chat.length) {
      const m = chat[mesId] as Any;
      if (m?.is_system || m?.extra?.isSmallSys) isSystem = true;
    }
  } catch { /* ignore */ }

  const show = enabled && Number.isSafeInteger(mesId) && mesId >= 0 && !isSystem;
  const existing = mesEl.querySelector<HTMLElement>(`.${THEATER_FLOOR_BTN_CLS}`);
  if (!show) {
    existing?.remove();
    return;
  }

  const host = mesEl.querySelector('.extraMesButtons') ?? mesEl.querySelector('.mes_buttons');
  if (!host) return;
  const title = `小剧场 · 第 #${mesId} 楼`;
  if (existing) {
    existing.dataset.mesid = String(mesId);
    existing.title = title;
    existing.setAttribute('aria-label', title);
    return;
  }

  const btn = document.createElement('div');
  btn.className = `mes_button ${THEATER_FLOOR_BTN_CLS} fa-solid fa-masks-theater interactable`;
  btn.tabIndex = 0;
  btn.dataset.mesid = String(mesId);
  btn.title = title;
  btn.setAttribute('aria-label', title);
  btn.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    const id = Number(btn.dataset.mesid);
    if (!Number.isFinite(id) || id < 0) return;
    openTheaterDialog({ floor: id, tab: 'generate' });
  });
  btn.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      e.stopPropagation();
      btn.click();
    }
  });
  host.insertBefore(btn, host.firstChild);
}

export function syncAllTheaterFloorButtons(targetMesId?: number): void {
  if (typeof document === 'undefined') return;
  const chatEl = document.getElementById('chat');
  if (!chatEl) return;
  let enabled = true;
  try {
    enabled = getTheaterConfig().floorButtonEnabled;
  } catch {
    return;
  }
  if (targetMesId !== undefined && Number.isSafeInteger(targetMesId) && targetMesId >= 0) {
    const el = chatEl.querySelector(`.mes[mesid="${targetMesId}"]`);
    if (el) syncFloorTheaterButton(el, enabled);
    return;
  }
  chatEl.querySelectorAll('.mes[mesid]').forEach((el) => syncFloorTheaterButton(el, enabled));
}

export function installTheaterChatIntegration(): void {
  if (chatIntegrationInstalled) return;
  chatIntegrationInstalled = true;

  if (!draftFlushHookInstalled && typeof window !== 'undefined') {
    draftFlushHookInstalled = true;
    const flushDrafts = () => {
      if (draftPersistTimer !== null) {
        clearTimeout(draftPersistTimer);
        draftPersistTimer = null;
        persistTheaterDraftsNow();
      }
    };
    window.addEventListener('pagehide', flushDrafts);
    window.addEventListener('beforeunload', flushDrafts);
  }

  let syncTimer: ReturnType<typeof setTimeout> | undefined;
  const syncSoon = (delay = 40, targetMesId?: number) => {
    if (targetMesId !== undefined) {
      setTimeout(() => syncAllTheaterFloorButtons(targetMesId), delay);
      return;
    }
    clearTimeout(syncTimer);
    syncTimer = setTimeout(() => syncAllTheaterFloorButtons(), delay);
  };

  let pendingReplyScope: string | null = null;
  let autoTimer: ReturnType<typeof setTimeout> | undefined;
  const autoTriggeredKeys = new Set<string>();

  const scheduleAutoTheater = (hintMesId?: number) => {
    if (!pendingReplyScope) return;
    if (!getTheaterConfig().autoGenerateOnReply) {
      pendingReplyScope = null;
      return;
    }
    clearTimeout(autoTimer);
    autoTimer = setTimeout(() => {
      if (!pendingReplyScope) return;
      const scope = currentTheaterChatScopeKey();
      if (!scope || scope !== pendingReplyScope) {
        pendingReplyScope = null;
        return;
      }
      const cfg = getTheaterConfig();
      if (!cfg.autoGenerateOnReply) {
        pendingReplyScope = null;
        return;
      }
      const c = ctx();
      const chat: Any[] = Array.isArray(c?.chat) ? c.chat : [];
      if (!chat.length) {
        pendingReplyScope = null;
        return;
      }

      let floorIdx = -1;
      if (hintMesId !== undefined && Number.isSafeInteger(hintMesId) && hintMesId >= 0 && hintMesId < chat.length) {
        const m = chat[hintMesId];
        if (m && !m.is_user && !m.is_system && !m.extra?.isSmallSys && cleanTheaterChatSnippet(m.mes)) {
          floorIdx = hintMesId;
        }
      }
      if (floorIdx < 0) {
        for (let i = chat.length - 1; i >= 0; i--) {
          const m = chat[i];
          if (m && !m.is_user && !m.is_system && !m.extra?.isSmallSys && cleanTheaterChatSnippet(m.mes)) {
            floorIdx = i;
            break;
          }
        }
      }
      pendingReplyScope = null;
      if (floorIdx < 0) return;

      const msg = chat[floorIdx];
      const swipeId = typeof msg?.swipe_id === 'number' ? msg.swipe_id : 0;
      const dedupKey = `${scope}::${floorIdx}::${swipeId}`;
      if (autoTriggeredKeys.has(dedupKey)) return;
      if (theaterBusy.peek()) return;

      autoTriggeredKeys.add(dedupKey);
      void generateTheater('', { auto: true, anchorFloor: floorIdx }).catch(() => {});
    }, 360);
  };

  const c = ctx();
  const es = c.eventSource;
  const et = c.eventTypes ?? {};

  for (const key of ['APP_READY', 'CHAT_CHANGED', 'CHARACTER_MESSAGE_RENDERED', 'USER_MESSAGE_RENDERED', 'MESSAGE_UPDATED', 'MORE_MESSAGES_LOADED']) {
    const ev = et[key];
    if (!ev) continue;
    es?.on(ev, (arg1?: unknown) => {
      if (key === 'CHAT_CHANGED') {
        stopTheaterGeneration();
        const draft = theaterRecentDrafts.peek().find(d => d.id === theaterActiveDraftId.peek());
        if (draft?.chatScope !== currentTheaterChatScopeKey()) {
          theaterActiveDraftId.value = '';
          theaterOutput.value = '';
          theaterUsedTitles.value = [];
          lastTheaterRun = null;
        }
        pendingReplyScope = null;
        clearTimeout(autoTimer);
        autoTriggeredKeys.clear();
        theaterAnchorFloor.value = null;
      }
      const id = typeof arg1 === 'number' || (typeof arg1 === 'string' && /^\d+$/.test(arg1)) ? Number(arg1) : undefined;
      syncSoon(40, key === 'CHAT_CHANGED' || key === 'MORE_MESSAGES_LOADED' || key === 'APP_READY' ? undefined : id);
      if (key === 'CHARACTER_MESSAGE_RENDERED' && pendingReplyScope) {
        scheduleAutoTheater(id);
      }
    });
  }

  if (et.MESSAGE_DELETED) {
    es?.on(et.MESSAGE_DELETED, () => {
      const len = Array.isArray(ctx()?.chat) ? ctx().chat.length : 0;
      for (const k of autoTriggeredKeys) {
        const floor = Number(k.split('::').at(-2));
        if (Number.isFinite(floor) && floor >= len) autoTriggeredKeys.delete(k);
      }
      syncSoon(40);
    });
  }

  if (et.GENERATION_STARTED) {
    es?.on(et.GENERATION_STARTED, (type: unknown, _opts: unknown, dryRun: unknown) => {
      if (dryRun) return;
      const genType = typeof type === 'string' ? type.trim().toLowerCase() : '';
      if (genType && !STORY_GEN_TYPES.has(genType)) return;
      pendingReplyScope = currentTheaterChatScopeKey();
    });
  }

  if (et.MESSAGE_SWIPED) {
    es?.on(et.MESSAGE_SWIPED, (_mesId: unknown, meta?: { pendingGeneration?: boolean }) => {
      if (meta?.pendingGeneration) {
        pendingReplyScope = currentTheaterChatScopeKey();
      }
    });
  }

  if (et.GENERATION_STOPPED) {
    es?.on(et.GENERATION_STOPPED, () => {
      pendingReplyScope = null;
      clearTimeout(autoTimer);
    });
  }

  if (et.GENERATION_ENDED) {
    es?.on(et.GENERATION_ENDED, (arg1?: unknown) => {
      const id = typeof arg1 === 'number' || (typeof arg1 === 'string' && /^\d+$/.test(arg1)) ? Number(arg1) : undefined;
      if (pendingReplyScope) scheduleAutoTheater(id);
    });
  }

  theaterTick.subscribe(() => {
    syncSoon(20);
  });

  syncSoon(80);
}
