/**
 * 左边栏与星航台顶栏共用的统一搜索数据层与跳转调度器：
 * - 同一份全量索引（功能直达 / 功能模块 / 角色 / 最近对话 / 预设 / 预设条目 / 世界书 / 世界书条目 / 人设 / 正则 / 脚本 / 扩展 / 主题）
 * - 复用增量分片引擎（timeSlice / BookTitles / detailIndex / Luker peek）避免卡顿
 * - 统一 executeShortcutAction 与 jumpToHit，各自决定开关星航台或直开独立弹窗
 */
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'preact/hooks';
import { batch, signal } from '@preact/signals';
import {
  BookTitles,
  createMatcher,
  detailIndex,
  entries,
  groupUnifiedHits,
  mergeScores,
  orderUnifiedHits,
  readBooks,
  type DetailResult,
  type Hit,
  type Kind,
  type RowTarget,
  type UnifiedGroup,
} from '../core/drawerSearch';
import { FEATURE_SHORTCUTS, type ShortcutActionId } from '../core/globalSearch';
import { GLOBAL_TAB_SEARCH_META } from '../core/moduleSearchMeta';
import { recordRecentModule } from '../core/recentModules';
import { searchModule } from '../core/searchModule';
import { stThemes } from '../look/look';
import { personaIds, personaName, personaThumb, personaTitle } from '../st/personas';
import { ctx, currentCharacter, loaded, settings, toast, type Any } from '../st/st';
import {
  allCharacters,
  archiveVersion,
  currentPresetName,
  globalRegexScripts,
  installedExtensions,
  presetNames,
  readPresetBodies,
  switchPreset,
  thumbnailUrl,
  worldNames,
} from '../tools/cards/cards';
import { chatNotesTick, getChatAlias } from '../tools/chatNotes';
import { moduleEnabled } from '../tools/modules';
import { thTick } from '../tools/scripts/th';
import { regexHubTick } from '../tools/studio/regexHub';
import { showSeg } from '../ui/pages/scope';
import {
  closeSheet,
  GLOBAL_TAB_ICONS,
  illustStudioTab,
  memoryStudioTab,
  openCharFolderManager,
  openDetail,
  openGlobal,
  openStarOrbit,
  openStarPortBackgrounds,
  openStarPortExtensionSettings,
  openStarPortPersonaWeaver,
  openStarPortPreset,
  openStarPortSettings,
  openStarPortWardrobe,
  openStarPortWorldbook,
  openStarWriter,
  openView,
  requestedDrawerRow,
  requestedLooksSubMode,
  requestedLooksTopTab,
  requestedModelsTab,
  requestedRegex,
  voiceStudioTab,
  type PresetTab,
  type WorldbookTab,
} from '../ui/views';
import { charsTick } from './characters';
import { openNativeFormatting } from './drawers';
import { openRecentChat, prettyChatName, recentChats, setRecentVisible } from './recent';

export const KIND_ICONS: Record<Kind, string> = {
  card: 'fa-user',
  chat: 'fa-comment-dots',
  preset: 'fa-sliders',
  prompt: 'fa-list',
  world: 'fa-book-atlas',
  entry: 'fa-bookmark',
  persona: 'fa-face-smile',
  regex: 'fa-code',
  scripts: 'fa-scroll',
  plugins: 'fa-puzzle-piece',
  theme: 'fa-palette',
  feature: 'fa-compass',
};

function readBaseHits(): Hit[] {
  const out: Hit[] = [];
  for (const s of FEATURE_SHORTCUTS) {
    if (!moduleEnabled(searchModule('shortcut', undefined, s.id))) continue;
    out.push({
      kind: 'feature',
      featureKind: 'shortcut',
      title: s.title,
      id: s.id,
      note: s.parent,
      alias: [s.parent, s.desc, s.keywords].filter(Boolean).join(' '),
      shortcut: s.id,
      icon: s.icon,
    });
  }
  for (const m of GLOBAL_TAB_SEARCH_META) {
    if (!moduleEnabled(m.id)) continue;
    out.push({
      kind: 'feature',
      featureKind: 'module',
      title: m.label,
      id: `module:${m.id}`,
      note: m.group,
      alias: [m.group, m.desc, m.aliases].filter(Boolean).join(' '),
      tab: m.id,
      icon: GLOBAL_TAB_ICONS[m.id],
    });
  }
  for (const c of allCharacters()) {
    const id = String(c.avatar);
    const title = String(c.name || id);
    out.push({
      kind: 'card',
      id,
      title,
      alias: id,
      note: id.replace(/\.png$/i, ''),
      thumb: thumbnailUrl(id),
    });
  }
  const notes = settings().chatNotes;
  for (const chat of recentChats.value) {
    const alias = getChatAlias(chat, notes);
    const name = prettyChatName(chat.chatId, chat.name);
    out.push({
      kind: 'chat',
      id: chat.key,
      chat,
      title: alias || name || chat.name,
      alias: [chat.name, name, chat.preview, chat.chatId].join('\n'),
      note: [chat.name, chat.preview].filter(Boolean).join(' · '),
    });
  }
  for (const name of presetNames()) {
    out.push({ kind: 'preset', id: name, title: name });
  }
  for (const name of worldNames()) {
    out.push({ kind: 'world', id: name, title: name });
  }
  for (const id of personaIds()) {
    const name = personaName(id);
    const title = personaTitle(id);
    out.push({
      kind: 'persona',
      id,
      title: title ? `${name} · ${title}` : name,
      alias: [name, title, id].filter(Boolean).join(' '),
      note: title || '人设衣柜',
      thumb: personaThumb(id),
    });
  }
  for (const p of installedExtensions()) {
    out.push({
      kind: 'plugins',
      id: p.id,
      title: p.name,
      alias: p.id,
      note: p.id,
      row: { tab: 'plugins', scope: 'global', owner: '', label: p.name, id: p.id },
    });
  }
  for (const t of stThemes.value) {
    out.push({ kind: 'theme', id: t.name, title: t.name, note: '主题美化' });
  }
  return out;
}

// Yield metadata first. Explicit deep searches resolve the body lazily in
// createMatcher; a normal search never reads prompt text or script code.
function* readDetails(fail: () => void): Generator<Hit | undefined> {
  const presets: [string, Any][] = [];
  try {
    for (const [name, preset] of readPresetBodies()) {
      presets.push([name, preset]);
      try { yield* entries('prompt', name, preset?.prompts, true); }
      catch { fail(); }
      yield undefined; // budget checkpoint even for a preset without prompts
    }
  } catch { fail(); }

  const groups = new Map<string, Any[]>();
  const helper = (window as Any).TavernHelper;
  const installed = !!helper?.getScriptTrees;
  if (installed) {
    const live = (scope: RowTarget['scope'], owner: string, type: string) => {
      try {
        const tree = helper.getScriptTrees({ type });
        if (Array.isArray(tree)) groups.set(scope + ':' + owner, tree);
      } catch { fail(); }
    };
    live('global', '', 'global');
    yield undefined;
    try {
      const c = ctx();
      const preset = c.getPresetManager?.('openai')?.getSelectedPresetName?.();
      if (preset) live('preset', String(preset), 'preset');
      const id = c.characterId;
      const ch = !c.groupId && id != null && id !== '' && c.characters?.[Number(id)];
      if (ch) live('card', String(ch.avatar), 'character');
    } catch { fail(); }
  }

  function* rules(scope: RowTarget['scope'], owner: string, label: string, regex: Any, scripts: Any): Generator<Hit> {
    const source = scope === 'global' ? '全局' : (scope === 'preset' ? '预设' : '角色卡') + ' / ' + label;
    if (Array.isArray(regex)) for (let i = 0; i < regex.length; i++) {
      const r = regex[i];
      if (!r) continue;
      const id = String(r.id ?? ((scope === 'card' ? 'character' : scope) + '_' + i));
      const title = String(r.script_name ?? r.scriptName ?? '');
      if (id && title) yield { kind: 'regex', id, title, row: { tab: 'regex', scope, owner, label, id }, note: source };
    }
    if (!installed) return;
    const nodes = groups.get(scope + ':' + owner) ?? scripts;
    if (Array.isArray(nodes)) for (const node of nodes) {
      const folder = node?.type === 'folder';
      const children = folder ? node.scripts : [node];
      if (Array.isArray(children)) for (const script of children) {
        if (!script?.id || !script.name) continue;
        const id = String(script.id);
        yield {
          kind: 'scripts',
          id,
          title: String(script.name),
          row: { tab: 'scripts', scope, owner, label, id },
          note: source + (folder && node.name ? ' / ' + node.name : ''),
        };
      }
    }
  }

  try { yield* rules('global', '', '全局', globalRegexScripts(), []); }
  catch { fail(); }
  for (const [name, preset] of presets) {
    try { yield* rules('preset', name, name, preset?.extensions?.regex_scripts, preset?.extensions?.tavern_helper?.scripts); }
    catch { fail(); }
    yield undefined;
  }
  for (const c of allCharacters()) {
    try {
      const id = String(c.avatar), title = String(c.name || id);
      const ext = c.data?.extensions ?? {};
      let stored = ext.tavern_helper;
      if (Array.isArray(stored)) { try { stored = Object.fromEntries(stored); } catch { stored = null; } }
      yield* rules('card', id, title, ext.regex_scripts, stored?.scripts ?? ext.TavernHelper_scripts);
    } catch { fail(); }
    yield undefined;
  }
}

export function executeShortcutAction(id: ShortcutActionId): void {
  const [domain, sub] = id.split(':') as [string, string];
  if (!moduleEnabled(searchModule('shortcut', undefined, id))) return;
  switch (domain) {
    case 'composer':
      closeSheet();
      void import('../tools/composer').then((m) => m.openComposer('快捷回复'));
      return;
    case 'cards':
      if (sub === 'folders') {
        closeSheet();
        openCharFolderManager();
      } else if (sub === 'catalog') {
        closeSheet();
        void import('../ui/FloorCatalogDialog').then((m) => m.openFloorCatalog());
      } else {
        recordRecentModule('cards');
        openGlobal('cards');
      }
      return;
    case 'writer': {
      recordRecentModule('writer');
      const avatar = currentCharacter()?.avatar;
      openStarWriter(avatar ? String(avatar) : undefined);
      return;
    }
    case 'orbit':
      openStarOrbit();
      return;
    case 'illust':
      if (sub === 'bonus') {
        closeSheet();
        void import('../tools/illust/engine').then((m) => m.openBonusBoxDialog(undefined, 'draw'));
        return;
      }
      if (sub === 'inspect') {
        closeSheet();
        void import('../tools/illust/naiInspect').then((m) => m.openNaiInspector({ preferredTab: 'params' }));
        return;
      }
      illustStudioTab.value = sub as typeof illustStudioTab.value;
      recordRecentModule('illust');
      openGlobal('illust');
      return;
    case 'voice':
      voiceStudioTab.value = sub as typeof voiceStudioTab.value;
      recordRecentModule('voice');
      openGlobal('voice');
      return;
    case 'memory':
      memoryStudioTab.value = sub as typeof memoryStudioTab.value;
      recordRecentModule('memory');
      openGlobal('memory');
      return;
    case 'personas':
      recordRecentModule('personas');
      if (sub === 'weaver') openStarPortPersonaWeaver(undefined, 'user', { asSheet: true });
      else openStarPortWardrobe();
      return;
    case 'models':
      requestedModelsTab.value = sub as 'connections' | 'bindings' | 'mvu';
      recordRecentModule('models');
      openGlobal('models');
      return;
    case 'presets':
      recordRecentModule('presets');
      openStarPortPreset(undefined, { tab: sub as PresetTab });
      return;
    case 'worlds':
      recordRecentModule('worlds');
      openStarPortWorldbook(undefined, { tab: sub as WorldbookTab });
      return;
    case 'looks':
      recordRecentModule('looks');
      if (sub === 'backgrounds') {
        openStarPortBackgrounds({ asSheet: true });
      } else if (sub === 'palette' || sub === 'fonts' || sub === 'lab') {
        requestedLooksSubMode.value = sub;
        openGlobal('looks');
      } else {
        requestedLooksTopTab.value = sub as 'library' | 'layout';
        openGlobal('looks');
      }
      return;
    case 'regex':
      showSeg('regex', sub as 'now' | 'presets' | 'cards');
      recordRecentModule('regex');
      openGlobal('regex');
      return;
    case 'scripts':
      showSeg('scripts', sub as 'now' | 'presets' | 'cards');
      recordRecentModule('scripts');
      openGlobal('scripts');
      return;
    case 'plugins':
      recordRecentModule('plugins');
      openGlobal('plugins');
      return;
    case 'settings':
      if (sub === 'diagnostics') {
        closeSheet();
        void import('../tools/diag').then((m) => m.exportDiagnostics());
        return;
      }
      recordRecentModule('settings');
      if (sub === 'formatting') openNativeFormatting();
      else if (sub === 'thinking' || sub === 'menus') openStarPortSettings(sub);
      else openGlobal('settings');
      return;
    case 'flow':
      openView('flow');
      return;
    case 'vars':
      openView('vars');
      return;
    case 'backup':
      recordRecentModule('backup');
      openGlobal('backup');
      return;
    case 'notebook':
      if (sub === 'theater') {
        closeSheet();
        void import('../tools/composer').then((m) => m.openComposer('小剧场'));
        return;
      }
      recordRecentModule('notebook');
      openGlobal('notebook');
      return;
  }
}

export async function jumpToHit(hit: Hit, valid: () => boolean, sourceLabel: string): Promise<boolean> {
  if (hit.row) {
    const row = hit.row;
    if (row.tab === 'plugins' && sourceLabel === '星航台') {
      openStarPortExtensionSettings({ pluginId: row.id }, { asSheet: true });
      return true;
    }
    batch(() => {
      if (row.tab !== 'plugins') {
        showSeg(row.tab, row.scope === 'global' ? 'now' : row.scope === 'preset' ? 'presets' : 'cards');
      }
      requestedRegex.value = null;
      openGlobal(row.tab, { asSheet: true });
      requestedDrawerRow.value = row;
    });
    return true;
  }
  if (hit.chat) {
    await openRecentChat(hit.chat);
    return true;
  }
  if (hit.kind === 'card') {
    openDetail({ kind: 'card', avatar: hit.id }, sourceLabel);
    return true;
  }
  if (hit.kind === 'persona') {
    openStarPortWardrobe(hit.id);
    return true;
  }
  if (hit.kind === 'theme') {
    openDetail({ kind: 'theme', name: hit.id }, sourceLabel);
    return true;
  }
  if (hit.kind === 'feature') {
    if (hit.shortcut) {
      executeShortcutAction(hit.shortcut);
      return true;
    }
    if (hit.tab) {
      recordRecentModule(hit.tab);
      openGlobal(hit.tab);
      return true;
    }
    return false;
  }
  const preset = hit.kind === 'preset' || hit.kind === 'prompt';
  const name = hit.parent ?? hit.id;
  const domain = preset ? 'preset' : 'worldbook';
  const m = await import('../bundled/stitcher');
  if (!valid()) return false;
  const pending = m.pendingInlineStitcherTarget(domain);
  if (pending !== null && pending !== name) {
    toast('warning', '工作台还有未保存的内容，请先保存或取消后再跳转。');
    return false;
  }
  const names = preset ? presetNames() : worldNames();
  if (!names.includes(name)) {
    toast('warning', '目标已删除或改名，请重新搜索。');
    return false;
  }
  const options = { asSheet: true, entryId: hit.parent ? hit.id : undefined };
  if (preset) {
    if (name !== currentPresetName() && !await switchPreset(name)) return false;
    if (!valid() || currentPresetName() !== name) return false;
    openStarPortPreset(name, options);
  } else {
    openStarPortWorldbook(name, options);
  }
  return true;
}

// The host's cached loadWorldInfo can still clone the whole document. Retain only
// lightweight titles in this page, scoped to its event bus. Never persist user data.
const indexes = new WeakMap<object, { titles: BookTitles; tick: ReturnType<typeof signal<number>> }>();
function bookIndex() {
  const c = ctx(), owner = c.eventSource ?? c.accountStorage ?? loaded.worldInfo ?? loaded;
  const existing = indexes.get(owner);
  if (existing) return existing;
  const titles = new BookTitles(), tick = signal(0);
  const index = { titles, tick };
  indexes.set(owner, index);
  c.eventSource?.on?.(c.eventTypes?.WORLDINFO_UPDATED ?? 'worldinfo_updated', (name: unknown) => {
    titles.invalidate(typeof name === 'string' ? name.trim() : undefined);
    tick.value++;
  });
  return index;
}

function useBookResults(query: string, bodies: boolean, names: string[], enabled: boolean) {
  const index = useMemo(bookIndex, []);
  const catalog = useMemo(() => JSON.stringify(names), [names]);
  const task = useMemo(() => ({ names, query, bodies, enabled }), [catalog, index.tick.value, query, bodies, enabled]);
  const [state, setState] = useState<{ task: typeof task; scores: Hit[][]; pending: boolean; failed: number }>();
  useLayoutEffect(() => {
    if (!enabled || !query.trim()) {
      setState({ task, scores: [], pending: false, failed: 0 });
      return;
    }
    let alive = true, refresh = 0, failed = 0, timer = 0;
    const matcher = createMatcher(query, bodies);
    const { titles } = index;
    const version = index.tick.peek();
    const all = new Set(task.names);
    titles.prune(all);
    const cached: string[] = [], missing: string[] = [];
    for (const name of all) (!bodies && titles.get(name) ? cached : missing).push(name);
    const update = (pending: boolean) => {
      clearTimeout(refresh);
      refresh = 0;
      if (alive) setState({ task, scores: matcher.scores.map(group => group.slice()), pending, failed });
    };
    const read = (list: string[]) => {
      const host = loaded.worldInfo;
      const loader = host?.loadWorldInfo ?? ctx().loadWorldInfo;
      const readBook = async (name: string) => host?.worldInfoCache?.peek?.(name) ?? loader(name);
      return readBooks(list, readBook, () => alive && version === index.tick.peek(), (_, lost) => {
        failed += lost;
        if (!refresh) refresh = window.setTimeout(() => update(true), 120);
      }, { titles, bodies, match: matcher.add });
    };
    const run = async () => {
      if (cached.length) await read(cached);
      if (!alive) return;
      if (cached.length || !missing.length) update(!!missing.length);
      if (missing.length) {
        timer = window.setTimeout(async () => {
          await read(missing);
          if (alive) update(false);
        }, bodies ? 0 : 220);
      }
    };
    void run();
    return () => { alive = false; clearTimeout(timer); clearTimeout(refresh); };
  }, [task]);
  return state?.task === task ? state : { scores: [], pending: enabled && !!query.trim() && !!names.length, failed: 0 };
}

function useDetails(query: string, bodies: boolean, enabled: boolean) {
  const task = useMemo(() => ({ query, bodies }), [query, bodies]);
  const [state, setState] = useState<{ task: typeof task; result: DetailResult }>();
  const index = useMemo(() => detailIndex<typeof task>(readDetails,
    (t, result) => setState({ task: t, result })), []);
  const revision = [archiveVersion.value, charsTick.value, thTick.value, regexHubTick.value].join(':');
  const last = useRef(revision);
  useLayoutEffect(() => () => index.stop(), [index]);
  useLayoutEffect(() => {
    if (!enabled || !query.trim()) return;
    index.search(task);
  }, [task, index, enabled]);
  useLayoutEffect(() => {
    if (revision !== last.current) {
      last.current = revision;
      index.invalidate();
    }
  }, [revision, index]);
  if (!enabled || !query.trim()) return undefined;
  return state?.task === task ? state.result : undefined;
}

export interface UnifiedSearchState {
  base: Hit[];
  results: Hit[];
  ordered: Hit[];
  groups: UnifiedGroup[];
  selectedPreset: string;
  pending: boolean;
  detailsReady: boolean;
  detailsPending: boolean;
  booksPending: boolean;
  detailsFailed: boolean;
  booksFailed: number;
}

export function useUnifiedSearch(
  query: string,
  bodies: boolean,
  options?: { active?: boolean; syncRecent?: boolean },
): UnifiedSearchState {
  const active = options?.active ?? true;
  const syncRecent = options?.syncRecent ?? false;
  const revision = archiveVersion.value;

  useEffect(() => {
    if (!syncRecent || !active) return;
    setRecentVisible(true, true);
  }, [syncRecent, active]);

  const base = useMemo(
    () => (active ? readBaseHits() : []),
    [active, revision, recentChats.value, chatNotesTick.value, charsTick.value, stThemes.value],
  );
  const selectedPreset = useMemo(() => (active ? currentPresetName() : ''), [active, revision]);
  const direct = useMemo(() => {
    if (!active || !query.trim()) return [];
    const matcher = createMatcher(query);
    base.forEach(matcher.add);
    return matcher.scores;
  }, [active, base, query]);

  const bookNames = useMemo(
    () => (active ? base.filter(hit => hit.kind === 'world').map(hit => hit.id) : []),
    [active, base],
  );
  const books = useBookResults(query, bodies, bookNames, active);
  const details = useDetails(query, bodies, active);

  const results = useMemo(
    () => mergeScores(direct, details?.scores ?? [], books.scores),
    [direct, details, books.scores],
  );
  const ordered = useMemo(() => orderUnifiedHits(results), [results]);
  const groups = useMemo(() => groupUnifiedHits(results), [results]);

  const detailsReady = !!details;
  const detailsPending = active && !!query.trim() && (!details || details.pending);
  const booksPending = books.pending;
  return {
    base,
    results,
    ordered,
    groups,
    selectedPreset,
    pending: detailsPending || booksPending,
    detailsReady,
    detailsPending,
    booksPending,
    detailsFailed: !!details?.failed,
    booksFailed: books.failed,
  };
}
