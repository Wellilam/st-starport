/**
 * 小剧场生成器工作区与独立弹窗（三端通用：电脑原生 / 三栏 / 手机抽屉）：
 * - 导出 `TheaterWorkspace` 供「输入与快捷回复」内嵌分页复用，消除二次点击；
 * - 默认导出 `TheaterDialog` 供手账、每层楼 `⋯` 菜单、悬浮罗盘与后台自动弹出复用；
 * - 严格复用星港公共组件与公共样式类，不新增局部绘制样式，自动适配内置 13 套与第三方主题。
 */

import type { ComponentChildren } from 'preact';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'preact/hooks';
import {
  buildTheaterSandboxSrcdoc,
  collectTheaterTags,
  filterTheaterPrompts,
  isMvuUpdateRuleWorldEntry,
  normalizeTheaterTags,
  parseSafeTheaterSetInputCommand,
  parseTheaterTextImport,
  type TheaterAutoPromptMode,
  type TheaterDrawMode,
  type TheaterInjectMode,
  type TheaterPresetMode,
  type TheaterPromptItem,
  type TheaterPromptMode,
  type TheaterRegexRule,
} from '../core/theater';
import { confirmText, currentCharacter, toast } from '../st/st';
import {
  copyTextToClipboard,
  deleteMemo,
  listMemos,
  notebookTick,
  openNotebook,
  toggleMemoPinned,
  upsertMemo,
} from '../tools/notebook';
import {
  applyTheaterPromptSet,
  batchDeleteTheaterPrompts,
  batchUpdateTheaterPrompts,
  clearTheaterAnchorFloor,
  clearTheaterRecentDrafts,
  closeTheaterDialog,
  continueTheaterGeneration,
  deduplicateStoredTheaterPrompts,
  deleteTheaterPrompt,
  deleteTheaterPromptSet,
  deleteTheaterRegexRule,
  exportTheaterPromptsJson,
  exportTheaterRegexJson,
  fetchTheaterChannelModels,
  generateTheater,
  getChatPromptRegexStatus,
  getCurrentStPresetName,
  getLinkedPresetRegexStatus,
  getTheaterConfig,
  getTheaterEndpointSummary,
  hydrateTheaterPreset,
  importStRegexToTheater,
  importTheaterFileContent,
  importTheaterRegexJson,
  importTheaterTextBatch,
  importWorldBookAsTheaterPrompts,
  injectTheaterIntoChat,
  currentTheaterChatScopeKey,
  insertTheaterIntoInput,
  listActiveTheaterWorldBooks,
  listAvailableWorldBooks,
  listInstalledStRegexScripts,
  listPausedTheaterRegexes,
  listTheaterChannelOptions,
  listTheaterPresetNames,
  loadWorldBookEntriesForTheater,
  previewWorldBookTheaterPrompts,
  registerTheaterSurface,
  renderTheaterContent,
  resetTheaterPromptsToDefault,
  resumePausedTheaterRegex,
  saveTheaterPromptSet,
  saveTheaterToNotebook,
  selectTheaterRecentDraft,
  stopTheaterGeneration,
  theaterActiveDraftId,
  theaterAnchorFloor,
  theaterBusy,
  theaterDialogOpen,
  theaterDraftIdea,
  theaterError,
  theaterOutput,
  theaterRecentDrafts,
  theaterRequestedTab,
  theaterTick,
  theaterUsedTitles,
  updateTheaterConfig,
  upsertTheaterPrompt,
  upsertTheaterRegexRule,
  type TheaterTab,
  type TheaterWorldBookEntry,
} from '../tools/theater';
import { ActionFeedback, CheckRow, Empty, handleTabKey, SegmentChoices, TabStrip, Tag, TextField } from './common';
import { ApiChoiceField, ApiDialog, ApiSearch } from './pages/ApiV5Parts';
import { AppearanceFold } from './pages/AppearanceFold';
import { Section } from './pages/parts';
import { TextChannelPicker } from './pages/StudioConnections';
import { openGlobal, requestedModelsTab } from './views';

type ImportSourceMode = 'file' | 'paste' | 'worldbook';

const DRAW_MODE_OPTIONS: readonly {
  mode: TheaterDrawMode;
  label: string;
  detail: string;
}[] = [
  { mode: 'random', label: '随机盲盒', detail: '从已启用的随机盲盒题词中随机抽取来写' },
  { mode: 'specific', label: '指定题目', detail: '每次固定使用你挑中的那一条题目' },
  { mode: 'both', label: '必出 + 随机', detail: '带上全部「必出模块」，再随机抽题拼成一篇' },
  { mode: 'adhoc', label: '自由灵感', detail: '不走题库，完全按你手写的灵感来写' },
];

const AUTO_PROMPT_MODES = [
  ['random', '随机盲盒'],
  ['specific', '指定题目'],
  ['current', '沿用生成页方式'],
] as const;

const PROMPT_MODES = [
  ['random', '随机盲盒'],
  ['fixed', '必出模块'],
] as const;

const IMPORT_MODES = [
  ['file', '文件（JSON / TXT）'],
  ['paste', '批量粘贴'],
  ['worldbook', '酒馆世界书'],
] as const;

const WB_PAGE_SIZE = 30;
const FAV_PAGE_SIZE = 20;
const PROMPTS_PAGE_SIZE = 30;

const INJECT_MODE_OPTIONS: readonly {
  mode: TheaterInjectMode;
  title: string;
  detail: string;
}[] = [
  {
    mode: 'append-last',
    title: '追加到本楼末尾',
    detail: '直接接在最新一条 AI 回复正文后面，不新增楼层',
  },
  {
    mode: 'new-message',
    title: '新建一条楼层',
    detail: '把这篇小剧场作为一条独立的新消息发到聊天最底部',
  },
  {
    mode: 'add-swipe',
    title: '加为新回复（左右滑切换）',
    detail: '保留原回复不动，把小剧场加为同一楼的另一条候选回复',
  },
];

const REGEX_TEST_SAMPLE = [
  '外面雨声很轻，便利店门口亮着暖黄色的灯。',
  '',
  '```html',
  '<style>.note{padding:12px 14px;border-radius:10px;background:#fef9c3;border:1px solid #fde047;color:#713f12;font-size:13px;line-height:1.6}</style>',
  '<div class="note"><b>测试便签卡片</b><br>如果这里显示成黄色便签，说明预览渲染正常。</div>',
  '```',
].join('\n');

function clipInline(text: string, maxLen: number): string {
  const clean = String(text ?? '').replace(/\s+/g, ' ').trim();
  return clean.length > maxLen ? `${clean.slice(0, maxLen)}…` : clean;
}

/** 轻量可折叠卡片（复用星港 AppearanceFold 的样式与语义，默认收起、展开时才挂载内容）。 */
function CollapsibleCard({
  title,
  summary,
  open,
  grouped = false,
  onToggle,
  children,
}: {
  title: string;
  summary?: ComponentChildren;
  open: boolean;
  grouped?: boolean;
  onToggle: (next: boolean) => void;
  children: ComponentChildren;
}) {
  const ref = useRef<HTMLDetailsElement>(null);
  useLayoutEffect(() => {
    if (ref.current) ref.current.open = open;
  }, [open]);
  return (
    <details
      ref={ref}
      class={grouped ? 'stm-appearance-fold stm-ink-fold' : 'stm-appearance-fold stn-card-section'}
      data-stn-part={grouped ? 'subsection' : 'card'}
      onToggle={(e) => {
        const next = e.currentTarget.open;
        if (next !== open) onToggle(next);
      }}
    >
      <summary data-stn-part="fold-trigger" class="stn-card-section-head">
        <span class="stn-card-section-top">
          <span class="stn-card-section-title">{title}</span>
          {summary != null && <small>{summary}</small>}
        </span>
      </summary>
      {open && (
        <section class="stm-appearance-content">
          {children}
        </section>
      )}
    </details>
  );
}

function formatDraftClock(ts: number): string {
  const d = new Date(ts);
  if (Number.isNaN(d.getTime())) return '';
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

/** 弹窗顶层安全的轻量 `⋯` 下拉菜单（直接内联挂载于 `<dialog>` 内，扁平透明行 + 细分隔线）。 */
function InlineMoreMenu({
  title,
  items,
}: {
  title: string;
  items: readonly {
    intent?: string;
    icon: string;
    text: string;
    danger?: boolean;
    dividerBefore?: boolean;
    onClick: () => void;
  }[];
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const esc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        setOpen(false);
      }
    };
    document.addEventListener('pointerdown', away, true);
    document.addEventListener('keydown', esc, true);
    return () => {
      document.removeEventListener('pointerdown', away, true);
      document.removeEventListener('keydown', esc, true);
    };
  }, [open]);

  return (
    <div ref={rootRef} class="stn-more">
      <button
        type="button"
        data-stn-part="icon"
        data-stn-action="tool"
        class="stn-iconbtn stn-more-btn"
        aria-haspopup="menu"
        aria-expanded={open}
        title={title}
        aria-label={title}
        onClick={(e) => {
          e.stopPropagation();
          setOpen((v) => !v);
        }}
      >
        <i class="fa-solid fa-ellipsis" aria-hidden="true" />
      </button>
      {open && (
        <div class="stn-more-menu" data-stn-part="menu" role="menu" aria-label={title}>
          {items.map((item, idx) => (
            <>
              {idx > 0 && item.dividerBefore && <hr key={`${item.text}-hr`} />}
              <button
                key={item.text}
                type="button"
                role="menuitem"
                data-stn-part="menu-item"
                data-stn-intent={item.intent}
                data-stn-action={item.danger ? 'danger' : undefined}
                class={item.danger ? 'danger' : undefined}
                onClick={() => {
                  setOpen(false);
                  item.onClick();
                }}
              >
                <i class={item.icon} aria-hidden="true" />
                <span>{item.text}</span>
              </button>
            </>
          ))}
        </div>
      )}
    </div>
  );
}

/** 轻量内联标签筛选触发器（点击打开顶层 `<ApiDialog>`，替代冗余的第四层横向药丸栏）。 */
function TheaterTagTrigger({
  totalCount,
  selected,
  options,
  onSelect,
}: {
  totalCount: number;
  selected: string;
  options: readonly { value: string; label: string; count?: number }[];
  onSelect: (value: string) => void;
}) {
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerQuery, setPickerQuery] = useState('');
  const triggerRef = useRef<HTMLButtonElement>(null);

  const closePicker = () => {
    setPickerOpen(false);
    setPickerQuery('');
    requestAnimationFrame(() => triggerRef.current?.focus({ preventScroll: true }));
  };

  const q = pickerQuery.trim().toLowerCase();
  const filteredOptions = q
    ? options.filter((o) => o.label.toLowerCase().includes(q))
    : options;

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        class="link"
        data-stn-action="text"
        aria-haspopup="dialog"
        aria-expanded={pickerOpen}
        title={selected === 'all' ? '按标签筛选题词' : `当前标签：${selected}（点击切换）`}
        onClick={() => setPickerOpen(true)}
      >
        <i class="fa-solid fa-tag" aria-hidden="true" />{' '}
        {selected === 'all' ? '标签' : clipInline(selected, 8)} ▾
      </button>
      {pickerOpen && (
        <ApiDialog title="按标签筛选" onClose={closePicker}>
          {options.length >= 6 && (
            <ApiSearch value={pickerQuery} onChange={setPickerQuery} placeholder="搜索标签…" />
          )}
          <div data-stn-part="options" class="mem-api-results">
            {!q && (
              <button
                type="button"
                data-stn-part="option"
                class="mem-api-choice stm-api-v5-picker-option"
                aria-pressed={selected === 'all'}
                onClick={() => {
                  onSelect('all');
                  closePicker();
                }}
              >
                <span>全部标签（{totalCount}）</span>
                {selected === 'all' && <span aria-hidden="true">✓</span>}
              </button>
            )}
            {filteredOptions.map((opt) => (
              <button
                key={opt.value}
                type="button"
                data-stn-part="option"
                class="mem-api-choice stm-api-v5-picker-option"
                aria-pressed={selected === opt.value}
                onClick={() => {
                  onSelect(opt.value);
                  closePicker();
                }}
              >
                <span>{opt.label}{opt.count !== undefined ? `（${opt.count}）` : ''}</span>
                {selected === opt.value && <span aria-hidden="true">✓</span>}
              </button>
            ))}
            {filteredOptions.length === 0 && (
              <p role="status" class="stm-api-v5-empty">没有匹配的标签。</p>
            )}
          </div>
        </ApiDialog>
      )}
    </>
  );
}

const OUTPUT_VIEW_MODES = [
  ['render', '渲染预览'],
  ['source', '查看源码'],
] as const;

let theaterFrameSeq = 0;

/**
 * 隔离沙盒 HTML 预览器：
 * - 严格使用 `sandbox="allow-scripts"`（绝不带 `allow-same-origin`），阻断父窗口 DOM、Cookie 与存储访问；
 * - 通过 `postMessage` + `ev.source` + `frameId` 校验实现安全自适应高度；
 * - 标注 `data-stn-part="viewer"` 以符合星港公共主题守卫。
 */
function TheaterHtmlFrame({
  html,
  mode,
  title,
  minHeight = 120,
  maxHeight = 680,
  allowExternalAssets = false,
  allowExternalScripts = false,
}: {
  html: string;
  mode: 'document' | 'fragment';
  title: string;
  minHeight?: number;
  maxHeight?: number;
  allowExternalAssets?: boolean;
  allowExternalScripts?: boolean;
}) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const frameIdRef = useRef('');
  if (!frameIdRef.current) frameIdRef.current = `stntf_${++theaterFrameSeq}`;
  const frameId = frameIdRef.current;

  const [height, setHeight] = useState(Math.max(minHeight, 180));

  const themeHints = useMemo(() => {
    if (typeof window === 'undefined' || typeof document === 'undefined') {
      return { textColor: undefined, fontFamily: undefined };
    }
    try {
      const host = document.querySelector('.stm-api-v5-dialog') ?? document.body;
      const cs = window.getComputedStyle(host);
      return {
        textColor: cs.color || undefined,
        fontFamily: cs.fontFamily || undefined,
      };
    } catch {
      return { textColor: undefined, fontFamily: undefined };
    }
  }, [html, mode]);

  const srcdoc = useMemo(
    () => buildTheaterSandboxSrcdoc({
      html,
      mode,
      frameId,
      textColor: themeHints.textColor,
      fontFamily: themeHints.fontFamily,
      allowExternalAssets,
      allowExternalScripts,
    }),
    [html, mode, frameId, themeHints.textColor, themeHints.fontFamily, allowExternalAssets, allowExternalScripts],
  );

  useEffect(() => {
    setHeight(Math.max(minHeight, 180));
  }, [srcdoc, minHeight]);

  useEffect(() => {
    const onMessage = (ev: MessageEvent) => {
      if (ev.source !== iframeRef.current?.contentWindow) return;
      const data = ev.data as {
        type?: unknown;
        frameId?: unknown;
        height?: unknown;
        reqId?: unknown;
        command?: unknown;
      } | null;
      if (!data || data.frameId !== frameId) return;
      if (data.type === 'stn-theater-height') {
        const next = Number(data.height);
        if (!Number.isFinite(next)) return;
        setHeight(Math.min(maxHeight, Math.max(minHeight, Math.ceil(next))));
        return;
      }
      if (data.type === 'stn-theater-setinput') {
        const text = parseSafeTheaterSetInputCommand(data.command);
        const ok = text !== null ? insertTheaterIntoInput(text, 'replace') : false;
        try {
          (ev.source as Window | null)?.postMessage(
            { type: 'stn-theater-setinput-ack', frameId, reqId: data.reqId, ok },
            '*',
          );
        } catch { /* ignore */ }
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [frameId, minHeight, maxHeight]);

  return (
    <iframe
      ref={iframeRef}
      data-stn-part="viewer"
      sandbox="allow-scripts"
      srcDoc={srcdoc}
      title={title}
      style={{
        width: '100%',
        minWidth: 0,
        maxWidth: '100%',
        alignSelf: 'stretch',
        height: `${height}px`,
        display: 'block',
        border: 0,
        // 片段文档采用浏览器默认色系。两侧一致时，深色宿主才会透过透明画布。
        colorScheme: mode === 'fragment' ? 'normal' : undefined,
        background: 'transparent',
      }}
    />
  );
}

/** 卡片内三级轻量胶囊单选（与一级分段器、二级下划线导航区分视觉层级）。 */
function InlineChoicePills<T extends string>({
  label,
  options,
  value,
  onSelect,
}: {
  label: string;
  options: readonly (readonly [T, string])[];
  value: T;
  onSelect: (value: T) => void;
}) {
  return (
    <div
      data-stn-part="segments"
      class="stm-sub-pills"
      role="tablist"
      aria-label={label}
      onKeyDown={handleTabKey}
    >
      {options.map(([id, text]) => {
        const active = id === value;
        return (
          <button
            key={id}
            type="button"
            role="tab"
            class={`stm-chip-btn${active ? ' is-active' : ''}`}
            aria-selected={active}
            tabIndex={active ? 0 : -1}
            onClick={() => onSelect(id)}
          >
            {text}
          </button>
        );
      })}
    </div>
  );
}

export function TheaterWorkspace({
  embedded = false,
  onClose,
  onTabChange,
}: {
  embedded?: boolean;
  onClose: () => void;
  onTabChange?: (tab: TheaterTab) => void;
}) {
  void theaterTick.value;
  void notebookTick.value;

  const cfg = getTheaterConfig();
  const busy = theaterBusy.value;
  const output = theaterOutput.value;
  const errText = theaterError.value;
  const usedTitles = theaterUsedTitles.value;
  const recentDrafts = theaterRecentDrafts.value;
  const activeDraftId = theaterActiveDraftId.value;
  const activeDraft = recentDrafts.find((d) => d.id === activeDraftId) ?? null;
  const anchorFloor = theaterAnchorFloor.value;
  const adHocIdea = theaterDraftIdea.value;
  const char = currentCharacter();

  const channelOptions = useMemo(() => listTheaterChannelOptions(), [theaterTick.value]);
  const endpointInfo = useMemo(
    () => getTheaterEndpointSummary(cfg),
    [cfg.channelId, cfg.modelOverride, theaterTick.value],
  );
  const presetNames = useMemo(() => listTheaterPresetNames(), [theaterTick.value]);
  const activeStPreset = useMemo(() => getCurrentStPresetName(), [theaterTick.value]);
  const targetPresetName = cfg.presetMode === 'named-preset' ? cfg.presetName.trim() : activeStPreset;
  const activeWorldBooks = useMemo(
    () => listActiveTheaterWorldBooks(cfg),
    [cfg.extraWorldBooks.join('\n'), char?.avatar, theaterTick.value],
  );
  const activeBookNamesKey = activeWorldBooks.map((b) => b.name).join('\n');

  const [tab, setTabState] = useState<TheaterTab>(() => theaterRequestedTab.peek() ?? 'generate');
  const [editingModel, setEditingModel] = useState(false);
  const [fetchedModels, setFetchedModels] = useState<string[]>([]);
  const [modelsLoading, setModelsLoading] = useState(false);
  const modelChoices = useMemo(
    () => Array.from(new Set([...fetchedModels, ...endpointInfo.manualModels])),
    [fetchedModels, endpointInfo.manualModels],
  );
  const setTab = (next: TheaterTab) => {
    setTabState(next);
    onTabChange?.(next);
  };

  useEffect(() => registerTheaterSurface(), []);

  const reqTab = theaterRequestedTab.value;
  useEffect(() => {
    if (reqTab) {
      setTab(reqTab);
      theaterRequestedTab.value = null;
    }
  }, [reqTab]);

  useEffect(() => {
    if (!targetPresetName) return;
    if (cfg.renderUseStPresetRegex || tab === 'settings' || cfg.presetMode === 'named-preset') {
      void hydrateTheaterPreset(targetPresetName);
    }
  }, [targetPresetName, cfg.renderUseStPresetRegex, tab, cfg.presetMode]);

  // 收藏页筛选与展开状态（与手账「小剧场」分组实时共用同一份数据）
  const [favQuery, setFavQuery] = useState('');
  const [favOnlyChar, setFavOnlyChar] = useState(false);
  const [expandedFavId, setExpandedFavId] = useState<string | null>(null);
  const [activeFavPreviewId, setActiveFavPreviewId] = useState<string | null>(null);
  const [favVisibleCount, setFavVisibleCount] = useState(FAV_PAGE_SIZE);

  useEffect(() => {
    setFavVisibleCount(FAV_PAGE_SIZE);
  }, [favQuery, favOnlyChar]);

  const pausedRegexes = listPausedTheaterRegexes();
  const pausedRegexById = useMemo(
    () => new Map(pausedRegexes.map((p) => [p.id, p])),
    [pausedRegexes],
  );

  // HTML / 正则美化预览与全屏状态
  const [outputViewMode, setOutputViewMode] = useState<'render' | 'source'>(() =>
    cfg.autoRenderHtml ? 'render' : 'source',
  );
  const [showMatchedRegexes, setShowMatchedRegexes] = useState(false);
  const [openFavIds, setOpenFavIds] = useState<Record<string, boolean>>({});
  const [showFavRegexIds, setShowFavRegexIds] = useState<Record<string, boolean>>({});
  const [editingFav, setEditingFav] = useState<{ id: string; title: string; content: string } | null>(null);
  const [openPromptIds, setOpenPromptIds] = useState<Record<string, boolean>>({});
  const [promptsVisibleCount, setPromptsVisibleCount] = useState(PROMPTS_PAGE_SIZE);
  const [showPromptSets, setShowPromptSets] = useState(false);
  const [newPromptSetName, setNewPromptSetName] = useState('');
  const [prefsAnyOpen, setPrefsAnyOpen] = useState(false);
  const prefsGroupRef = useRef<HTMLDivElement>(null);
  const [regexTestInput, setRegexTestInput] = useState('');
  const [regexTestSubmitted, setRegexTestSubmitted] = useState('');
  const [regexTestViewMode, setRegexTestViewMode] = useState<'render' | 'source'>('render');
  const [drawModePickerOpen, setDrawModePickerOpen] = useState(false);
  const [injectDraft, setInjectDraft] = useState<{ text: string; scope: string } | null>(null);
  const [fullscreenHtml, setFullscreenHtml] = useState<{
    title: string;
    html: string;
    mode: 'document' | 'fragment';
  } | null>(null);
  const confirmInjectMode = (mode: TheaterInjectMode) => {
    setInjectDraft(null);
    if (!injectDraft) return;
    if (injectDraft.scope !== currentTheaterChatScopeKey()) {
      toast('warning', '聊天已切换，请在原聊天重新选择写入。');
      return;
    }
    if (cfg.injectMode !== mode) updateTheaterConfig({ injectMode: mode });
    void handleInjectIntoChat(injectDraft.text, mode);
  };
  const prevBusyRef = useRef(busy);
  const prevOutputRef = useRef(output);
  useEffect(() => {
    const justFinished = prevBusyRef.current && !busy && Boolean(output);
    const replacedIdle = !busy && output !== prevOutputRef.current && Boolean(output);
    if (justFinished || replacedIdle) {
      setOutputViewMode(cfg.autoRenderHtml ? 'render' : 'source');
      setShowMatchedRegexes(false);
    }
    prevBusyRef.current = busy;
    prevOutputRef.current = output;
  }, [busy, output, cfg.autoRenderHtml]);

  const renderedOutput = useMemo(
    () => (!busy && output ? renderTheaterContent(output, cfg) : null),
    [
      busy,
      output,
      cfg.applyRegexInRender,
      cfg.hideThinkingInRender,
      cfg.renderUseStGlobalRegex,
      cfg.renderUseStPresetRegex,
      cfg.renderUseStCharRegex,
      cfg.presetMode,
      cfg.presetName,
      cfg.regexRules,
      theaterTick.value,
    ],
  );
  const renderedRegexTest = useMemo(
    () => (regexTestSubmitted ? renderTheaterContent(regexTestSubmitted, cfg) : null),
    [
      regexTestSubmitted,
      cfg.applyRegexInRender,
      cfg.hideThinkingInRender,
      cfg.renderUseStGlobalRegex,
      cfg.renderUseStPresetRegex,
      cfg.renderUseStCharRegex,
      cfg.presetMode,
      cfg.presetName,
      cfg.regexRules,
      theaterTick.value,
    ],
  );

  // 偏好页：正则美化编辑与导入状态
  const [editingRegex, setEditingRegex] = useState<Partial<TheaterRegexRule> | null>(null);
  const [editRegexTrimText, setEditRegexTrimText] = useState('');
  const regexImportRef = useRef<HTMLInputElement>(null);
  const installedStRegexes = useMemo(
    () => (tab === 'settings' ? listInstalledStRegexScripts() : []),
    [tab, char?.avatar, theaterTick.value],
  );

  // 题库筛选、编辑与批量导入状态
  const [query, setQuery] = useState('');
  const [tagFilter, setTagFilter] = useState('all');
  const [modeFilter, setModeFilter] = useState<'all' | TheaterPromptMode>('all');
  const [onlyEnabled, setOnlyEnabled] = useState(false);
  const [editing, setEditing] = useState<Partial<TheaterPromptItem> | null>(null);
  const [editTagsText, setEditTagsText] = useState('');

  // 导入面板状态
  const [importing, setImporting] = useState(false);
  const [importMode, setImportMode] = useState<ImportSourceMode>('file');
  const [importDefaultMode, setImportDefaultMode] = useState<TheaterPromptMode>('random');
  const [importExtraTag, setImportExtraTag] = useState('');
  const [importOnlyEnabled, setImportOnlyEnabled] = useState(true);
  const [pasteText, setPasteText] = useState('');
  const [allWorldBooks, setAllWorldBooks] = useState<string[]>([]);
  const [selectedBook, setSelectedBook] = useState('');
  const [wbPreviewCount, setWbPreviewCount] = useState<number | null>(null);
  const [wbLoading, setWbLoading] = useState(false);
  const importRef = useRef<HTMLInputElement>(null);

  // 设置页：多世界书条目列表缓存、搜索与分页展开
  const [wbEntriesMap, setWbEntriesMap] = useState<Record<string, TheaterWorldBookEntry[]>>({});
  const [wbEntriesLoading, setWbEntriesLoading] = useState<Record<string, boolean>>({});
  const [wbSearchMap, setWbSearchMap] = useState<Record<string, string>>({});
  const [wbExpandedBooks, setWbExpandedBooks] = useState<Record<string, boolean>>({});

  const allAvailableBooks = useMemo(
    () => (tab === 'settings' ? listAvailableWorldBooks() : []),
    [tab, theaterTick.value],
  );
  const unaddedWorldBooks = useMemo(() => {
    const activeSet = new Set(activeWorldBooks.map((b) => b.name));
    return allAvailableBooks.filter((name) => !activeSet.has(name));
  }, [allAvailableBooks, activeWorldBooks]);

  const allTags = useMemo(() => collectTheaterTags(cfg.prompts), [cfg.prompts]);
  useEffect(() => {
    if (tagFilter !== 'all' && !allTags.includes(tagFilter)) setTagFilter('all');
  }, [allTags, tagFilter]);

  useEffect(() => {
    setPromptsVisibleCount(PROMPTS_PAGE_SIZE);
  }, [query, tagFilter, modeFilter, onlyEnabled]);

  useEffect(() => {
    if (tab !== 'settings') return;
    const host = prefsGroupRef.current;
    if (!host) return;
    const syncAnyOpen = () => {
      const nodes = Array.from(host.querySelectorAll<HTMLDetailsElement>(':scope > details[data-studio-fold]'));
      setPrefsAnyOpen(nodes.some((n) => n.open));
    };
    const onToggle = (e: Event) => {
      const target = e.target;
      if (target instanceof HTMLDetailsElement && target.parentElement === host) {
        syncAnyOpen();
      }
    };
    syncAnyOpen();
    host.addEventListener('toggle', onToggle, true);
    return () => host.removeEventListener('toggle', onToggle, true);
  }, [tab]);

  useEffect(() => {
    if (!importing || importMode !== 'worldbook') return;
    const names = listAvailableWorldBooks();
    setAllWorldBooks(names);
    if (!selectedBook || !names.includes(selectedBook)) {
      setSelectedBook(names[0] ?? '');
    }
  }, [importing, importMode]);

  useEffect(() => {
    if (!importing || importMode !== 'worldbook' || !selectedBook) {
      setWbPreviewCount(null);
      return;
    }
    let alive = true;
    setWbLoading(true);
    void previewWorldBookTheaterPrompts(selectedBook, {
      defaultMode: importDefaultMode,
      extraTag: importExtraTag,
      onlyEnabled: importOnlyEnabled,
    })
      .then((items) => { if (alive) setWbPreviewCount(items.length); })
      .catch(() => { if (alive) setWbPreviewCount(0); })
      .finally(() => { if (alive) setWbLoading(false); });
    return () => { alive = false; };
  }, [importing, importMode, selectedBook, importOnlyEnabled, importDefaultMode, importExtraTag]);

  useEffect(() => {
    if (tab !== 'settings' || !cfg.includeWorldbook) return;
    const names = activeWorldBooks.map((b) => b.name).filter((name) => !(name in wbEntriesMap));
    if (!names.length) return;
    let alive = true;
    setWbEntriesLoading((prev) => {
      const next = { ...prev };
      for (const n of names) next[n] = true;
      return next;
    });
    for (const bookName of names) {
      void loadWorldBookEntriesForTheater(bookName)
        .then((entries) => {
          if (!alive) return;
          setWbEntriesMap((prev) => ({ ...prev, [bookName]: entries }));
        })
        .catch(() => {
          if (!alive) return;
          setWbEntriesMap((prev) => ({ ...prev, [bookName]: [] }));
        })
        .finally(() => {
          if (!alive) return;
          setWbEntriesLoading((prev) => ({ ...prev, [bookName]: false }));
        });
    }
    return () => { alive = false; };
  }, [tab, cfg.includeWorldbook, activeBookNamesKey]);

  const pastePreview = useMemo(
    () => (importing && importMode === 'paste' && pasteText.trim()
      ? parseTheaterTextImport(pasteText, { defaultMode: importDefaultMode, extraTag: importExtraTag })
      : []),
    [importing, importMode, pasteText, importDefaultMode, importExtraTag],
  );

  const savedTheaters = useMemo(
    () => listMemos().filter((m) => m.group === '小剧场'),
    [notebookTick.value, theaterTick.value],
  );
  const shownFavorites = useMemo(() => {
    const q = favQuery.trim().toLowerCase();
    const avatar = char?.avatar ? String(char.avatar) : '';
    return savedTheaters.filter((m) => {
      if (favOnlyChar && avatar && m.cardAvatar !== avatar) return false;
      if (!q) return true;
      return `${m.title}\n${m.content}\n${m.cardName ?? ''}`.toLowerCase().includes(q);
    });
  }, [savedTheaters, favQuery, favOnlyChar, char?.avatar]);

  const shownPrompts = useMemo(
    () => filterTheaterPrompts(cfg.prompts, { query, tag: tagFilter, mode: modeFilter, onlyEnabled }),
    [cfg.prompts, query, tagFilter, modeFilter, onlyEnabled],
  );

  const fixedTotal = cfg.prompts.filter((p) => p.mode === 'fixed').length;
  const randomTotal = cfg.prompts.filter((p) => p.mode === 'random').length;
  const enabledFixedCount = cfg.prompts.filter((p) => p.enabled && p.mode === 'fixed').length;
  const enabledRandomCount = cfg.prompts.filter((p) => p.enabled && p.mode === 'random').length;
  const selectedSpecificPrompt = cfg.prompts.find((p) => p.id === cfg.selectedPromptId) ?? cfg.prompts[0];
  const modeFilterOptions = [
    ['all', `全部 (${cfg.prompts.length})`],
    ['random', `随机 (${randomTotal})`],
    ['fixed', `必出 (${fixedTotal})`],
  ] as const;
  const visibleFavorites = shownFavorites.slice(0, favVisibleCount);
  const anyFavOpen = visibleFavorites.some((m) => Boolean(openFavIds[m.id]));
  const visiblePrompts = shownPrompts.slice(0, promptsVisibleCount);
  const anyPromptOpen = visiblePrompts.some((p) => Boolean(openPromptIds[p.id]));
  const allShownEnabled = shownPrompts.length > 0 && shownPrompts.every((p) => p.enabled);

  const subTabs: readonly (readonly [TheaterTab, string])[] = [
    ['generate', '生成'],
    ['favorites', savedTheaters.length > 0 ? `收藏 (${savedTheaters.length})` : '收藏'],
    ['prompts', '题库'],
    ['settings', '偏好'],
  ];
  const subTabItems: readonly { id: TheaterTab; title: string; count?: number }[] = [
    { id: 'generate', title: '生成' },
    { id: 'favorites', title: '收藏', count: savedTheaters.length },
    { id: 'prompts', title: '题库' },
    { id: 'settings', title: '偏好' },
  ];

  const openApiSettings = () => {
    onClose();
    requestedModelsTab.value = 'connections';
    openGlobal('models', { asSheet: true });
  };

  const openEditor = (item?: TheaterPromptItem) => {
    setImporting(false);
    if (item) {
      setEditing({ ...item });
      setEditTagsText(item.tags.join(', '));
    } else {
      setEditing({ title: '', text: '', mode: 'random', enabled: true, tags: [] });
      setEditTagsText('');
    }
  };

  const handleSavePrompt = () => {
    if (!editing) return;
    if (!String(editing.text ?? '').trim()) {
      toast('warning', '请先填写小剧场提示词正文');
      return;
    }
    upsertTheaterPrompt({
      id: editing.id,
      title: String(editing.title ?? ''),
      text: String(editing.text ?? ''),
      mode: editing.mode === 'fixed' ? 'fixed' : 'random',
      enabled: editing.enabled !== false,
      tags: normalizeTheaterTags(editTagsText),
      builtin: editing.builtin,
    });
    setEditing(null);
    toast('success', '已保存小剧场题词');
  };

  const handleDeletePrompt = async (item: TheaterPromptItem) => {
    const ok = await confirmText(`删除题词「${item.title}」？`, '删除后不可恢复。', '删除');
    if (ok) deleteTheaterPrompt(item.id);
  };

  const handleResetPrompts = async () => {
    const ok = await confirmText('恢复默认小剧场题库？', '会用内置默认模板覆盖当前题库列表，建议先导出备份。', '恢复默认');
    if (ok) {
      resetTheaterPromptsToDefault();
      toast('success', '已恢复默认小剧场题库');
    }
  };

  const handleImportFile = async (file: File) => {
    try {
      const text = await file.text();
      const res = importTheaterFileContent(file.name, text, {
        defaultMode: importDefaultMode,
        extraTag: importExtraTag,
        onlyEnabled: importOnlyEnabled,
      });
      toast('success', `已从${res.sourceLabel}导入 ${res.added} 条题词${res.skipped ? `（跳过 ${res.skipped} 条重复）` : ''}`);
      setImporting(false);
    } catch (err) {
      toast('error', `导入失败：${(err as Error)?.message || String(err)}`);
    }
  };

  const handleImportPaste = () => {
    try {
      const res = importTheaterTextBatch(pasteText, {
        defaultMode: importDefaultMode,
        extraTag: importExtraTag,
      });
      toast('success', `已批量导入 ${res.added} 条题词${res.skipped ? `（跳过 ${res.skipped} 条重复）` : ''}`);
      setPasteText('');
      setImporting(false);
    } catch (err) {
      toast('error', `导入失败：${(err as Error)?.message || String(err)}`);
    }
  };

  const handleImportWorldBook = async () => {
    if (!selectedBook || wbLoading) return;
    setWbLoading(true);
    try {
      const res = await importWorldBookAsTheaterPrompts(selectedBook, {
        defaultMode: importDefaultMode,
        extraTag: importExtraTag,
        onlyEnabled: importOnlyEnabled,
      });
      toast('success', `已从世界书「${selectedBook}」导入 ${res.added} 条题词${res.skipped ? `（跳过 ${res.skipped} 条重复）` : ''}`);
      setImporting(false);
    } catch (err) {
      toast('error', `导入失败：${(err as Error)?.message || String(err)}`);
    } finally {
      setWbLoading(false);
    }
  };

  const handleDeleteFavorite = async (id: string, title: string) => {
    const ok = await confirmText(`删除收藏「${title}」？`, '会同步从手账「小剧场」中移除，删除后不可恢复。', '删除');
    if (ok) {
      if (activeFavPreviewId === id) setActiveFavPreviewId(null);
      deleteMemo(id);
    }
  };

  const openRegexEditor = (rule?: TheaterRegexRule) => {
    if (rule) {
      setEditingRegex({ ...rule });
      setEditRegexTrimText(rule.trimStrings.join('\n'));
    } else {
      setEditingRegex({ name: '', findRegex: '', replaceString: '', enabled: true, substituteRegex: 0 });
      setEditRegexTrimText('');
    }
  };

  const handleSaveRegexRule = () => {
    if (!editingRegex) return;
    const findRegex = String(editingRegex.findRegex ?? '').trim();
    if (!findRegex) {
      toast('warning', '请先填写查找正则（findRegex）');
      return;
    }
    upsertTheaterRegexRule({
      id: editingRegex.id,
      name: String(editingRegex.name ?? ''),
      findRegex,
      replaceString: String(editingRegex.replaceString ?? ''),
      trimStrings: editRegexTrimText.split(/\r?\n/).map((s) => s).filter(Boolean),
      enabled: editingRegex.enabled !== false,
      substituteRegex: editingRegex.substituteRegex ?? 0,
    });
    setEditingRegex(null);
    setEditRegexTrimText('');
    toast('success', '已保存小剧场正则美化规则');
  };

  const handleDeleteRegexRule = async (rule: TheaterRegexRule) => {
    const ok = await confirmText(`删除正则规则「${rule.name}」？`, '仅从小剧场移除，不影响酒馆全局或角色卡正则。', '删除');
    if (ok) deleteTheaterRegexRule(rule.id);
  };

  const handleImportRegexFile = async (file: File) => {
    try {
      const text = await file.text();
      const res = importTheaterRegexJson(text);
      toast('success', `已导入 ${res.added} 条正则规则${res.skipped ? `（跳过 ${res.skipped} 条重复）` : ''}`);
    } catch (err) {
      toast('error', `导入正则失败：${(err as Error)?.message || String(err)}`);
    }
  };

  const handleImportInstalledRegex = (key: string) => {
    const option = installedStRegexes.find((item) => item.key === key);
    if (!option) return;
    const res = importStRegexToTheater(option);
    if (res.added > 0) {
      toast('success', `已导入「${option.rule.name}」到小剧场（与酒馆全局隔离）`);
    } else {
      toast('info', `规则「${option.rule.name}」已存在于小剧场列表中`);
    }
  };

  const handleGenerate = () => {
    void generateTheater(theaterDraftIdea.peek()).catch(() => {});
  };

  const handleFetchModels = async () => {
    if (modelsLoading) return;
    setModelsLoading(true);
    try {
      const list = await fetchTheaterChannelModels(cfg.channelId);
      setFetchedModels(list);
      if (list.length > 0) {
        toast('success', `已拉取 ${list.length} 个可用模型`);
      } else {
        toast('warning', '接口已响应，但未返回模型列表，可手动填写模型 ID。');
      }
    } catch (err) {
      toast('error', `拉取模型失败：${(err as Error)?.message || String(err)}`);
    } finally {
      setModelsLoading(false);
    }
  };

  const handleInsertIntoInput = (text: string) => {
    if (insertTheaterIntoInput(text, 'append')) onClose();
  };

  const handleInjectIntoChat = async (text: string, mode: TheaterInjectMode = cfg.injectMode) => {
    const ok = await injectTheaterIntoChat(text, mode);
    if (ok) onClose();
  };

  const handleSaveFavoriteEdit = () => {
    if (!editingFav) return;
    if (!editingFav.content.trim()) {
      toast('warning', '正文不能为空');
      return;
    }
    upsertMemo({
      id: editingFav.id,
      title: editingFav.title.trim() || '小剧场',
      content: editingFav.content,
      group: '小剧场',
    });
    setEditingFav(null);
    toast('success', '已保存修改');
  };

  const handleBatchDeleteShownPrompts = async () => {
    if (!shownPrompts.length) return;
    const ok = await confirmText(
      `删除当前筛选出的 ${shownPrompts.length} 条题词？`,
      '删除后不可恢复，建议先点「导出题库」备份。',
      '批量删除',
    );
    if (!ok) return;
    const removed = batchDeleteTheaterPrompts(shownPrompts.map((p) => p.id));
    setOpenPromptIds({});
    toast('success', `已删除 ${removed} 条题词`);
  };

  const handleDeduplicatePrompts = () => {
    const removed = deduplicateStoredTheaterPrompts();
    if (removed > 0) toast('success', `已清理 ${removed} 条重复题词`);
    else toast('info', '没有发现重复题词');
  };

  const handleSaveNewPromptSet = () => {
    const name = newPromptSetName.trim();
    if (!name) {
      toast('warning', '请先输入方案名称');
      return;
    }
    saveTheaterPromptSet(name);
    setNewPromptSetName('');
  };

  const activePromptSet = cfg.promptSets.find((s) => s.id === cfg.activePromptSetId) ?? null;
  const prefsContextSummary = [
    cfg.includeChar ? '角色' : '',
    cfg.includePersona ? '人设' : '',
    cfg.includeMvuState ? 'MVU' : '',
    cfg.includeChat ? `近 ${cfg.chatLimit} 楼` : '',
  ].filter(Boolean).join(' · ') || '未开启';
  const toggleAllPrefsFolds = () => {
    const host = prefsGroupRef.current;
    if (!host) return;
    const nextOpen = !prefsAnyOpen;
    host.querySelectorAll<HTMLDetailsElement>(':scope > details[data-studio-fold]').forEach((node) => {
      node.open = nextOpen;
    });
    setPrefsAnyOpen(nextOpen);
  };

  const setBookSelectedUids = (bookName: string, nextUids: string[] | undefined) => {
    updateTheaterConfig((prev) => {
      const nextMap = { ...prev.worldBookEntries };
      if (nextUids === undefined) delete nextMap[bookName];
      else nextMap[bookName] = nextUids;
      return { ...prev, worldBookEntries: nextMap };
    });
  };

  const toggleBookEntry = (
    bookName: string,
    uid: string,
    checked: boolean,
    nonEmptyEntries: readonly TheaterWorldBookEntry[],
  ) => {
    const saved = cfg.worldBookEntries[bookName];
    const currentSet = new Set(
      saved !== undefined
        ? saved
        : nonEmptyEntries
            .filter((e) => e.enabled && !(cfg.excludeMvuUpdateWorldEntries && isMvuUpdateRuleWorldEntry(e)))
            .map((e) => e.uid),
    );
    if (checked) currentSet.add(uid);
    else currentSet.delete(uid);
    setBookSelectedUids(bookName, Array.from(currentSet));
  };

  const addExtraWorldBook = (bookName: string) => {
    if (!bookName) return;
    updateTheaterConfig((prev) => ({
      ...prev,
      extraWorldBooks: prev.extraWorldBooks.includes(bookName)
        ? prev.extraWorldBooks
        : [...prev.extraWorldBooks, bookName],
    }));
  };

  const removeExtraWorldBook = (bookName: string) => {
    updateTheaterConfig((prev) => {
      const nextEntries = { ...prev.worldBookEntries };
      delete nextEntries[bookName];
      return {
        ...prev,
        extraWorldBooks: prev.extraWorldBooks.filter((n) => n !== bookName),
        worldBookEntries: nextEntries,
      };
    });
  };

  const btn = 'stn-btn stn-btn-small';
  const contextSummary = [
    cfg.includeChar ? `角色：${char?.name || '未选'}` : '',
    cfg.includePersona ? '人设' : '',
    cfg.includeMvuState ? 'MVU状态' : '',
    cfg.includeChat ? (anchorFloor !== null ? `至 #${anchorFloor} 楼近 ${cfg.chatLimit} 楼` : `近 ${cfg.chatLimit} 楼`) : '',
    cfg.includeWorldbook ? `世界书(${activeWorldBooks.length})` : '',
  ].filter(Boolean).join(' · ') || '未带入上下文';
  const linkedPresetStatus = useMemo(
    () => getLinkedPresetRegexStatus(cfg),
    [cfg.presetMode, cfg.presetName, theaterTick.value],
  );
  const chatPromptStatus = useMemo(
    () => getChatPromptRegexStatus(cfg),
    [cfg.presetMode, cfg.presetName, activeStPreset, char?.avatar, theaterTick.value],
  );
  const linkedPausedRegexes = pausedRegexes.filter((p) => !cfg.regexRules.some((r) => r.id === p.id));

  return (
    <div class="stn-composer" data-fold-scope="theater">
      {embedded ? (
        <div class="stm-notebook">
          <TabStrip<TheaterTab>
            label="小剧场功能分页"
            class="stm-nb-subtabs"
            activeClass="active"
            items={subTabItems}
            value={tab}
            onSelect={setTab}
          />
        </div>
      ) : (
        <SegmentChoices<TheaterTab> label="小剧场功能分页" options={subTabs} value={tab} onSelect={setTab} />
      )}

      {tab === 'generate' && (
        <>
          <Section
            title="副 API 与抽取方式"
            hint={`当前参考：${contextSummary}`}
            actions={
              <button
                type="button"
                class="link"
                data-stn-action="text"
                onClick={openApiSettings}
              >
                配置副 API ↗
              </button>
            }
          >
            {anchorFloor !== null && (
              <div class="stn-row-between">
                <Tag tone="accent">已锚定第 #{anchorFloor} 楼（读取至该楼上下文）</Tag>
                <button
                  type="button"
                  class="link"
                  data-stn-action="text"
                  onClick={clearTheaterAnchorFloor}
                >
                  恢复最新楼层
                </button>
              </div>
            )}

            <label class="stn-field">
              <span class="stn-field-label">副 API 通道（复用星港连接库）</span>
              <TextChannelPicker
                options={channelOptions}
                value={cfg.channelId}
                disabled={busy}
                follow
                onPick={(id) => {
                  updateTheaterConfig({ channelId: id, modelOverride: '' });
                  setFetchedModels([]);
                  setEditingModel(false);
                }}
              />
            </label>

            {endpointInfo.configured && (
              <>
                {endpointInfo.isMissingModel && (
                  <ActionFeedback
                    tone="info"
                    text="当前所选副 API 还没有指定模型，请点下方「拉取模型列表」选择，或直接填写模型名称。"
                  />
                )}
                <div class="stn-row-between">
                  <small>
                    实际请求模型：{endpointInfo.model || '未指定（请填写或拉取）'}
                    {cfg.modelOverride
                      ? '（已单独指定）'
                      : endpointInfo.boundModel
                        ? '（跟随连接）'
                        : ''}
                  </small>
                  {!endpointInfo.isMissingModel && (
                    <button
                      type="button"
                      class="link"
                      data-stn-action="text"
                      onClick={() => setEditingModel(!editingModel)}
                    >
                      {editingModel ? '收起模型设置' : '更换模型'}
                    </button>
                  )}
                </div>
                {(endpointInfo.isMissingModel || editingModel || Boolean(cfg.modelOverride)) && (
                  <>
                    <label class="stn-field">
                      <span class="stn-field-label">指定模型 ID</span>
                      <input
                        data-stn-part="field"
                        class="text_pole stn-input"
                        value={cfg.modelOverride}
                        placeholder={
                          endpointInfo.boundModel
                            ? `留空跟随连接默认（${endpointInfo.boundModel}）`
                            : '填写模型 ID，例如 gemini-2.5-pro / claude-opus-4-8'
                        }
                        onInput={(e) => updateTheaterConfig({ modelOverride: e.currentTarget.value })}
                      />
                    </label>
                    <div class="stn-composer-line">
                      <button
                        type="button"
                        class={btn}
                        disabled={modelsLoading || busy}
                        onClick={() => { void handleFetchModels(); }}
                      >
                        {modelsLoading ? '拉取中…' : '拉取模型列表'}
                      </button>
                      {cfg.modelOverride && endpointInfo.boundModel && (
                        <button
                          type="button"
                          class="link"
                          data-stn-action="text"
                          onClick={() => updateTheaterConfig({ modelOverride: '' })}
                        >
                          恢复跟随连接
                        </button>
                      )}
                    </div>
                    {modelChoices.length > 0 && (
                      <ApiChoiceField
                        searchable
                        title="选择副 API 模型"
                        placeholder={`从已拉取的 ${modelChoices.length} 个模型中搜索选择…`}
                        value={cfg.modelOverride || endpointInfo.boundModel}
                        options={modelChoices.map((m) => ({ value: m, label: m }))}
                        onPick={(modelOverride) => updateTheaterConfig({ modelOverride })}
                      />
                    )}
                  </>
                )}
              </>
            )}

            {channelOptions.length === 0 && (
              <ActionFeedback
                tone="info"
                text="还未配置副 API：可点右上角「配置副 API ↗」前往星港连接库添加，或直接点上方通道框复用已有插件 API。"
              />
            )}

            <label class="stn-field">
              <span class="stn-field-label">对话预设</span>
              <ApiChoiceField
                searchable
                title="选择对话预设"
                placeholder="独立提示词（不套用酒馆预设）"
                value={
                  cfg.presetMode === 'independent'
                    ? '__independent__'
                    : cfg.presetMode === 'current-preset'
                      ? '__current__'
                      : `named:${cfg.presetName}`
                }
                options={[
                  { value: '__independent__', label: '独立提示词（不套用酒馆预设）' },
                  {
                    value: '__current__',
                    label: activeStPreset
                      ? `跟随当前预设（${activeStPreset}）`
                      : '跟随当前酒馆预设',
                  },
                  ...presetNames.map((name) => ({
                    value: `named:${name}`,
                    label: `指定预设 · ${name}`,
                    searchText: name,
                  })),
                ]}
                onPick={(picked) => {
                  if (picked === '__independent__') {
                    updateTheaterConfig({ presetMode: 'independent' });
                  } else if (picked === '__current__') {
                    updateTheaterConfig({ presetMode: 'current-preset' });
                  } else if (picked.startsWith('named:')) {
                    updateTheaterConfig({
                      presetMode: 'named-preset',
                      presetName: picked.slice('named:'.length),
                    });
                  }
                }}
              />
            </label>

            <label class="stn-field">
              <span class="stn-field-label">抽题方式</span>
              <button
                type="button"
                data-stn-part="field"
                class="mem-api-choice"
                aria-haspopup="dialog"
                aria-expanded={drawModePickerOpen}
                onClick={() => setDrawModePickerOpen(true)}
              >
                <span>
                  {cfg.drawMode === 'random' && `随机盲盒 · 每次抽 ${cfg.randomCount} 条`}
                  {cfg.drawMode === 'specific' && '指定题目'}
                  {cfg.drawMode === 'both' && `必出 + 随机（${enabledFixedCount} + ${cfg.randomCount}）`}
                  {cfg.drawMode === 'adhoc' && '自由灵感'}
                </span>
                <span aria-hidden="true">›</span>
              </button>
            </label>

            {cfg.drawMode === 'specific' && (
              <label class="stn-field">
                <span class="stn-field-label">指定题目</span>
                {cfg.prompts.length > 0 ? (
                  <ApiChoiceField
                    searchable
                    title="选择指定题目"
                    placeholder="请选择一条小剧场题目"
                    value={selectedSpecificPrompt?.id ?? ''}
                    options={cfg.prompts.map((p) => ({
                      value: p.id,
                      label: p.title,
                      searchText: `${p.tags.join(' ')} ${p.text.slice(0, 120)}`,
                    }))}
                    onPick={(selectedPromptId) => updateTheaterConfig({ selectedPromptId })}
                  />
                ) : (
                  <small>题库为空，请先去「题库」新增题词，或改用「自由灵感」。</small>
                )}
              </label>
            )}

            <TextField
              label={cfg.drawMode === 'adhoc' ? '自由灵感 / 写作要求（必填，不走题库）' : '临时补充灵感（可选，会叠加到本次题目中）'}
              rows={cfg.drawMode === 'adhoc' ? 3 : 2}
              value={adHocIdea}
              placeholder="例如：写一段两人在雨夜便利店买关东煮的轻松日常…"
              onInput={(v) => { theaterDraftIdea.value = v; }}
            />

            {embedded && errText && <ActionFeedback tone="error" text={errText} />}
            {embedded && (
              <div class="stn-row-between">
                {busy ? (
                  <button
                    type="button"
                    data-stn-intent="stop"
                    class="stn-btn stn-btn-small stn-btn-danger danger"
                    onClick={stopTheaterGeneration}
                  >
                    <i class="fa-solid fa-stop" aria-hidden="true" /> 停止生成
                  </button>
                ) : (
                  <button
                    type="button"
                    data-stn-action="primary"
                    class="stn-btn stn-btn-small stn-btn-primary primary"
                    onClick={handleGenerate}
                  >
                    <i class="fa-solid fa-wand-magic-sparkles" aria-hidden="true" /> 生成小剧场
                  </button>
                )}
                <small>关闭窗口后仍会继续在后台生成</small>
              </div>
            )}
          </Section>

          <Section
            title="生成结果"
            tag={
              <>
                {usedTitles.length > 0 && (
                  <Tag>
                    {clipInline(usedTitles[0], 14)}
                    {usedTitles.length > 1 ? ` +${usedTitles.length - 1}` : ''}
                  </Tag>
                )}
                {!busy && activeDraft?.status === 'stopped' && (
                  <Tag tone="warn">未写完 · 可续写</Tag>
                )}
                {!busy && renderedOutput && renderedOutput.matchedRegexNames.length > 0 ? (
                  <Tag tone="ok">
                    {renderedOutput.isHtml ? '已美化' : '正则'} · {renderedOutput.matchedRegexNames.length} 条
                  </Tag>
                ) : (
                  !busy && renderedOutput?.isHtml && <Tag tone="ok">HTML 美化</Tag>
                )}
                {!busy && renderedOutput?.thinkingHidden && outputViewMode === 'render' && (
                  <Tag>已隐藏思考</Tag>
                )}
              </>
            }
            actions={output ? <Tag>{output.length} 字</Tag> : undefined}
          >
            {(recentDrafts.length > 1 || (!output && recentDrafts.length > 0)) && (
              <>
                <div class="stn-row-between">
                  <small>最近暂存（{recentDrafts.length} 条 · 刷新不丢失）</small>
                  <button
                    type="button"
                    class="link"
                    data-stn-action="text"
                    disabled={busy}
                    onClick={async () => {
                      if (recentDrafts.length > 1) {
                        const ok = await confirmText(
                          '清空最近暂存？',
                          `将清空 ${recentDrafts.length} 条未保存到手账的暂存记录（已保存到手账的收藏不受影响）。`,
                          '清空记录',
                        );
                        if (!ok) return;
                      }
                      clearTheaterRecentDrafts();
                    }}
                  >
                    清空记录
                  </button>
                </div>
                <div class="stm-group-rail" role="group" aria-label="最近暂存记录">
                  <div
                    data-stn-part="segments"
                    class="stm-group-track"
                    role="tablist"
                    aria-label="最近暂存记录"
                    onKeyDown={handleTabKey}
                  >
                    {recentDrafts.map((draft) => {
                      const isSelected = draft.id === activeDraftId;
                      const clock = formatDraftClock(draft.createdAt);
                      const prefix = draft.status === 'stopped' ? '未完·' : '';
                      const label = `${prefix}${clipInline(draft.title || '未命名小剧场', 12)}${clock ? ` ${clock}` : ''}`;
                      return (
                        <button
                          key={draft.id}
                          type="button"
                          role="tab"
                          class={`stm-chip-btn${isSelected ? ' is-active' : ''}`}
                          aria-selected={isSelected}
                          tabIndex={isSelected ? 0 : -1}
                          disabled={busy}
                          title={draft.title || '未命名小剧场'}
                          onClick={() => selectTheaterRecentDraft(draft.id)}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            )}

            {busy && !output && (
              <ActionFeedback tone="loading" text="正在结合当前角色与题库生成小剧场…" />
            )}

            {output ? (
              <>
                {!busy && renderedOutput && renderedOutput.pausedRegexNames.length > 0 && (
                  <ActionFeedback
                    tone="info"
                    text={`正则「${renderedOutput.pausedRegexNames.join('、')}」运行过慢，已临时跳过以防卡顿；可在「偏好」里修改或重新开启。`}
                  />
                )}
                {!busy && renderedOutput && (renderedOutput.isHtml || renderedOutput.matchedRegexNames.length > 0 || renderedOutput.transformedText !== output) && (
                  <>
                    <div class="stn-row-between">
                      <div class="stn-composer-line">
                        {(renderedOutput.isHtml || renderedOutput.transformedText !== output) && (
                          <button
                            type="button"
                            class="link"
                            data-stn-action="text"
                            onClick={() => setOutputViewMode(outputViewMode === 'render' ? 'source' : 'render')}
                          >
                            {outputViewMode === 'render' ? '查看源码' : '返回预览'}
                          </button>
                        )}
                        {renderedOutput.matchedRegexNames.length > 0 && (
                          <button
                            type="button"
                            class="link"
                            data-stn-action="text"
                            onClick={() => setShowMatchedRegexes((v) => !v)}
                          >
                            {showMatchedRegexes ? '收起命中正则 ▴' : `命中 ${renderedOutput.matchedRegexNames.length} 条正则 ▾`}
                          </button>
                        )}
                      </div>
                      {renderedOutput.isHtml && (
                        <button
                          type="button"
                          class="link"
                          data-stn-action="text"
                          onClick={() => setFullscreenHtml({
                            title: usedTitles[0] || '小剧场全屏预览',
                            html: renderedOutput.html,
                            mode: renderedOutput.htmlMode === 'document' ? 'document' : 'fragment',
                          })}
                        >
                            全屏查看
                          </button>
                      )}
                    </div>
                    {showMatchedRegexes && renderedOutput.matchedRegexNames.length > 0 && (
                      <div class="stn-composer-line">
                        {renderedOutput.matchedRegexNames.map((name) => (
                          <Tag key={name}>{name}</Tag>
                        ))}
                      </div>
                    )}
                  </>
                )}

                {!busy && renderedOutput?.isHtml && outputViewMode === 'render' ? (
                  <TheaterHtmlFrame
                    html={renderedOutput.html}
                    mode={renderedOutput.htmlMode === 'document' ? 'document' : 'fragment'}
                    title={usedTitles[0] || '小剧场 HTML 预览'}
                    minHeight={120}
                    maxHeight={640}
                    allowExternalAssets={cfg.allowExternalRenderAssets}
                    allowExternalScripts={cfg.allowExternalRenderScripts}
                  />
                ) : (
                  <div data-stn-part="viewer" class="stn-pre">
                    {(!busy && renderedOutput && outputViewMode === 'render' ? renderedOutput.transformedText : output)
                      .split(/\n{2,}/)
                      .map((para, idx) => (
                        <p key={idx}>
                          {para.split('\n').map((line, lineIdx) => (
                            <span key={lineIdx}>
                              {lineIdx > 0 && <br />}
                              {line}
                            </span>
                          ))}
                        </p>
                      ))}
                  </div>
                )}
                <div data-stn-part="tools" role="toolbar" aria-label="小剧场结果操作" class="stn-composer-line">
                  <button
                    type="button"
                    data-stn-intent="save"
                    class="stn-btn stn-btn-small stn-btn-primary primary"
                    disabled={busy}
                    onClick={() => saveTheaterToNotebook(output, usedTitles[0] ?? '')}
                  >
                    <i class="fa-solid fa-bookmark" aria-hidden="true" /> 保存到手账
                  </button>
                  <button
                    type="button"
                    class={btn}
                    disabled={busy}
                    onClick={() => { void continueTheaterGeneration().catch(() => {}); }}
                  >
                    <i class="fa-solid fa-forward" aria-hidden="true" /> 续写
                  </button>
                  <button
                    type="button"
                    class={btn}
                    disabled={busy}
                    onClick={() => handleInsertIntoInput(output)}
                  >
                    <i class="fa-solid fa-paper-plane" aria-hidden="true" /> 填入输入框
                  </button>
                  <button
                    type="button"
                    class={btn}
                    disabled={busy}
                    onClick={() => setInjectDraft({ text: output, scope: activeDraft?.chatScope ?? currentTheaterChatScopeKey() })}
                  >
                    <i class="fa-solid fa-comment-medical" aria-hidden="true" /> 写入聊天
                  </button>
                  <button
                    type="button"
                    data-stn-intent="copy"
                    class={btn}
                    onClick={() => { void copyTextToClipboard(output); }}
                  >
                    <i class="fa-solid fa-copy" aria-hidden="true" /> 复制
                  </button>
                </div>
                <small>已自动暂存到本机浏览器，刷新页面不会丢失；想长期保存请点「保存到手账」。</small>
              </>
            ) : (
              !busy && (
                <Empty class="stm-nb-empty" icon="fa-wand-magic-sparkles">
                  <p>点击「生成小剧场」，将按当前勾选题库与上下文独立创作番外小剧场，不会打断主线对话。</p>
                </Empty>
              )
            )}
          </Section>
        </>
      )}

      {tab === 'favorites' && (
        <>
          <div class="stn-composer-line">
            <ApiSearch compact value={favQuery} onChange={setFavQuery} placeholder="搜索已收藏的小剧场标题或正文…" />
            {char?.avatar && (
              <button
                type="button"
                class="stn-quiet-toggle"
                data-stn-action="choice"
                aria-pressed={favOnlyChar}
                onClick={() => setFavOnlyChar(!favOnlyChar)}
              >
                {favOnlyChar ? '✓ 仅当前角色' : '仅当前角色'}
              </button>
            )}
          </div>

          <div class="stn-row-between">
            <small>共 {savedTheaters.length} 条收藏</small>
            <div class="stn-composer-line">
              {visibleFavorites.length > 0 && (
                <button
                  type="button"
                  class="link"
                  data-stn-action="text"
                  onClick={() => {
                    if (anyFavOpen) {
                      setOpenFavIds({});
                      setActiveFavPreviewId(null);
                    } else {
                      const next: Record<string, boolean> = {};
                      visibleFavorites.forEach((m) => { next[m.id] = true; });
                      setOpenFavIds(next);
                    }
                  }}
                >
                  {anyFavOpen ? '全部收起' : '全部展开'}
                </button>
              )}
              <button
                type="button"
                class="link"
                data-stn-action="text"
                onClick={() => {
                  onClose();
                  openNotebook('memos');
                }}
              >
                完整手账 ↗
              </button>
            </div>
          </div>

          {shownFavorites.length === 0 ? (
            <Empty class="stm-nb-empty" icon="fa-bookmark">
              <p>
                {savedTheaters.length === 0
                  ? '还没有收藏的小剧场。生成后点「保存到手账」就会直接出现在这里，不用切去三栏或手账也能随时回看。'
                  : '没有找到符合筛选条件的小剧场收藏。'}
              </p>
            </Empty>
          ) : (
            <>
              <div class="stn-card-section stn-ink-editor" data-stn-part="card">
                {visibleFavorites.map((item) => {
                  const isOpen = Boolean(openFavIds[item.id]);
                  const rendered = isOpen ? renderTheaterContent(item.content, cfg) : null;
                  const isPreviewing = Boolean(rendered?.isHtml && activeFavPreviewId === item.id);
                  const favShowSource = activeFavPreviewId === `source:${item.id}`;
                  const isEditingThis = editingFav?.id === item.id;
                  const showRegexes = Boolean(showFavRegexIds[item.id]);
                  const hasTextTransform = Boolean(rendered && rendered.transformedText !== item.content);
                  const baseFavText = rendered && !favShowSource ? rendered.transformedText : item.content;
                  const long = baseFavText.length > 220;
                  const expanded = expandedFavId === item.id;
                  const previewText = long && !expanded ? `${baseFavText.slice(0, 220)}…` : baseFavText;
                  const summary = [
                    item.pinned ? '置顶' : '',
                    item.cardName || '',
                    `${item.content.length} 字`,
                  ].filter(Boolean).join(' · ');

                  return (
                    <CollapsibleCard
                      key={item.id}
                      grouped
                      title={item.title}
                      summary={summary}
                      open={isOpen}
                    onToggle={(next) => {
                      setOpenFavIds((prev) => ({ ...prev, [item.id]: next }));
                      if (!next && activeFavPreviewId === item.id) {
                        setActiveFavPreviewId(null);
                      }
                      if (!next && editingFav?.id === item.id) {
                        setEditingFav(null);
                      }
                    }}
                  >
                    <div class="stn-row-between">
                      <div class="stn-composer-line">
                        {item.pinned && <Tag tone="accent">置顶</Tag>}
                        {rendered && rendered.matchedRegexNames.length > 0 ? (
                          <Tag tone="ok">{rendered.isHtml ? '已美化' : '正则'} · {rendered.matchedRegexNames.length} 条</Tag>
                        ) : (
                          rendered?.isHtml && <Tag tone="ok">HTML 美化</Tag>
                        )}
                        {rendered?.thinkingHidden && !favShowSource && <Tag>已隐藏思考</Tag>}
                        {item.cardName && <Tag>{item.cardName}</Tag>}
                      </div>
                      <div class="stn-composer-line">
                        <button
                          type="button"
                          class="link"
                          data-stn-action="text"
                          onClick={() => toggleMemoPinned(item.id)}
                        >
                          {item.pinned ? '取消置顶' : '置顶'}
                        </button>
                        <button
                          type="button"
                          class="link"
                          data-stn-action="text"
                          onClick={() => setEditingFav(isEditingThis ? null : {
                            id: item.id,
                            title: item.title,
                            content: item.content,
                          })}
                        >
                          {isEditingThis ? '取消编辑' : '编辑'}
                        </button>
                        <button
                          type="button"
                          class="link danger"
                          data-stn-intent="delete"
                          data-stn-action="text"
                          onClick={() => { void handleDeleteFavorite(item.id, item.title); }}
                        >
                          删除
                        </button>
                      </div>
                    </div>

                    {isEditingThis && editingFav ? (
                      <>
                        <TextField
                          label="标题"
                          value={editingFav.title}
                          onInput={(title) => setEditingFav({ ...editingFav, title })}
                        />
                        <TextField
                          label="小剧场正文"
                          rows={6}
                          value={editingFav.content}
                          onInput={(content) => setEditingFav({ ...editingFav, content })}
                        />
                        <div class="stn-composer-line">
                          <button
                            type="button"
                            data-stn-intent="save"
                            class="stn-btn stn-btn-small stn-btn-primary primary"
                            onClick={handleSaveFavoriteEdit}
                          >
                            保存修改
                          </button>
                          <button type="button" class={btn} onClick={() => setEditingFav(null)}>
                            取消
                          </button>
                        </div>
                      </>
                    ) : (
                      <>
                        {rendered && (rendered.isHtml || rendered.matchedRegexNames.length > 0 || hasTextTransform) && (
                          <>
                            <div class="stn-row-between">
                              <div class="stn-composer-line">
                                {rendered.isHtml ? (
                                  <button
                                    type="button"
                                    class="link"
                                    data-stn-action="text"
                                    onClick={() => setActiveFavPreviewId(isPreviewing ? null : item.id)}
                                  >
                                    {isPreviewing ? '查看源码' : '渲染预览'}
                                  </button>
                                ) : hasTextTransform && (
                                  <button
                                    type="button"
                                    class="link"
                                    data-stn-action="text"
                                    onClick={() => setActiveFavPreviewId(favShowSource ? null : `source:${item.id}`)}
                                  >
                                    {favShowSource ? '返回预览' : '查看源码'}
                                  </button>
                                )}
                                {rendered.matchedRegexNames.length > 0 && (
                                  <button
                                    type="button"
                                    class="link"
                                    data-stn-action="text"
                                    onClick={() => setShowFavRegexIds((prev) => ({
                                      ...prev,
                                      [item.id]: !prev[item.id],
                                    }))}
                                  >
                                    {showRegexes ? '收起命中正则 ▴' : `命中 ${rendered.matchedRegexNames.length} 条正则 ▾`}
                                  </button>
                                )}
                              </div>
                              {rendered.isHtml && (
                                <button
                                  type="button"
                                  class="link"
                                  data-stn-action="text"
                                  onClick={() => setFullscreenHtml({
                                    title: item.title,
                                    html: rendered.html,
                                    mode: rendered.htmlMode === 'document' ? 'document' : 'fragment',
                                  })}
                                >
                                  全屏查看
                                </button>
                              )}
                            </div>
                            {showRegexes && rendered.matchedRegexNames.length > 0 && (
                              <div class="stn-composer-line">
                                {rendered.matchedRegexNames.map((name) => <Tag key={name}>{name}</Tag>)}
                              </div>
                            )}
                          </>
                        )}
                        {isPreviewing && rendered ? (
                          <TheaterHtmlFrame
                            html={rendered.html}
                            mode={rendered.htmlMode === 'document' ? 'document' : 'fragment'}
                            title={item.title}
                            minHeight={72}
                            maxHeight={520}
                            allowExternalAssets={cfg.allowExternalRenderAssets}
                            allowExternalScripts={cfg.allowExternalRenderScripts}
                          />
                        ) : (
                          <div data-stn-part="viewer" class="stn-pre">
                            {previewText.split(/\n{2,}/).map((para, idx) => (
                              <p key={idx}>
                                {para.split('\n').map((line, lineIdx) => (
                                  <span key={lineIdx}>
                                    {lineIdx > 0 && <br />}
                                    {line}
                                  </span>
                                ))}
                              </p>
                            ))}
                          </div>
                        )}
                        <div class="stn-composer-line">
                          {!isPreviewing && long && (
                            <button
                              type="button"
                              class={btn}
                              onClick={() => setExpandedFavId(expanded ? null : item.id)}
                            >
                              {expanded ? '收起' : '展开全文'}
                            </button>
                          )}
                          <button
                            type="button"
                            class="stn-btn stn-btn-small stn-btn-primary primary"
                            onClick={() => handleInsertIntoInput(item.content)}
                          >
                            <i class="fa-solid fa-paper-plane" aria-hidden="true" /> 填入输入框
                          </button>
                          <button
                            type="button"
                            class={btn}
                            onClick={() => setInjectDraft({ text: item.content, scope: currentTheaterChatScopeKey() })}
                          >
                            <i class="fa-solid fa-comment-medical" aria-hidden="true" /> 写入聊天
                          </button>
                          <button
                            type="button"
                            data-stn-intent="copy"
                            class={btn}
                            onClick={() => { void copyTextToClipboard(item.content); }}
                          >
                            <i class="fa-solid fa-copy" aria-hidden="true" /> 复制
                          </button>
                        </div>
                      </>
                    )}
                  </CollapsibleCard>
                  );
                })}
              </div>
              {shownFavorites.length > favVisibleCount && (
                <div class="stn-row-between">
                  <small>已显示 {Math.min(favVisibleCount, shownFavorites.length)} / {shownFavorites.length} 条</small>
                  <button
                    type="button"
                    class="link"
                    data-stn-action="text"
                    onClick={() => setFavVisibleCount((c) => c + FAV_PAGE_SIZE)}
                  >
                    加载更多（剩余 {shownFavorites.length - favVisibleCount} 条）
                  </button>
                </div>
              )}
            </>
          )}
        </>
      )}

      {tab === 'prompts' && (
        <>
          {editing ? (
            <Section
              title={editing.id ? '编辑小剧场题词' : '新建小剧场题词'}
              hint="支持 {{user}}、{{char}} 以及 {{random::选项A::选项B::选项C}} 随机宏。"
            >
              <TextField
                label="标题"
                value={String(editing.title ?? '')}
                placeholder="例如：雨夜便利店"
                onInput={(title) => setEditing({ ...editing, title })}
              />
              <label class="stn-field">
                <span class="stn-field-label">题词用途（默认选「随机盲盒」；需要「必出 + 随机」每次必带再选「必出模块」）</span>
              </label>
              <InlineChoicePills<TheaterPromptMode>
                label="题词模式"
                options={PROMPT_MODES}
                value={editing.mode === 'fixed' ? 'fixed' : 'random'}
                onSelect={(mode) => setEditing({ ...editing, mode })}
              />
              <TextField
                label="自定义标签（可选，逗号或空格分隔）"
                value={editTagsText}
                placeholder="留空不打标签，或填如：日常, 群友合集"
                onInput={setEditTagsText}
              />
              <TextField
                label="提示词正文"
                rows={5}
                value={String(editing.text ?? '')}
                placeholder="输入小剧场生成要求…"
                onInput={(text) => setEditing({ ...editing, text })}
              />
              <CheckRow
                label="启用此题词"
                checked={editing.enabled !== false}
                onChange={(enabled) => setEditing({ ...editing, enabled })}
              />
              <div class="stn-composer-line">
                <button
                  type="button"
                  data-stn-intent="save"
                  class="stn-btn stn-btn-small stn-btn-primary primary"
                  onClick={handleSavePrompt}
                >
                  保存题词
                </button>
                <button type="button" class={btn} onClick={() => setEditing(null)}>取消</button>
              </div>
            </Section>
          ) : importing ? (
            <Section
              title="导入小剧场题库"
              hint="导入会自动去重合并到现有题库，不会覆盖原有题词。"
              actions={
                <button type="button" class="link" data-stn-action="text" onClick={() => setImporting(false)}>
                  返回题库
                </button>
              }
            >
              <label class="stn-field">
                <span class="stn-field-label">导入来源</span>
              </label>
              <InlineChoicePills<ImportSourceMode>
                label="选择导入方式"
                options={IMPORT_MODES}
                value={importMode}
                onSelect={setImportMode}
              />

              <label class="stn-field">
                <span class="stn-field-label">导入后的默认归属</span>
              </label>
              <InlineChoicePills<TheaterPromptMode>
                label="导入后的默认模式"
                options={PROMPT_MODES}
                value={importDefaultMode}
                onSelect={setImportDefaultMode}
              />

              <TextField
                label="统一附加标签（可选）"
                value={importExtraTag}
                placeholder="例如：群友合集（世界书导入留空时默认用书名）"
                onInput={setImportExtraTag}
              />

              {importMode === 'file' && (
                <>
                  <CheckRow
                    label="导入世界书 JSON 时仅保留已启用条目"
                    checked={importOnlyEnabled}
                    onChange={setImportOnlyEnabled}
                  />
                  <small>
                    自动识别：① 星港题库备份或原版小剧场脚本导出的 JSON；② 酒馆世界书 JSON（每条非空条目转为 1 条题词）；③ TXT / MD 批量文本（支持原版 $ / ¥ 标题【标签】、--- 分隔线、# / 【标题】、空行分段或逐行拆分）。
                  </small>
                  <div class="stn-composer-line">
                    <button
                      type="button"
                      data-stn-intent="import"
                      class="stn-btn stn-btn-small stn-btn-primary primary"
                      onClick={() => importRef.current?.click()}
                    >
                      <i class="fa-solid fa-file-arrow-up" aria-hidden="true" /> 选择文件导入
                    </button>
                    <button type="button" class={btn} onClick={() => setImporting(false)}>取消</button>
                  </div>
                  <input
                    ref={importRef}
                    type="file"
                    accept=".json,.txt,.md,application/json,text/plain,text/markdown"
                    style={{ display: 'none' }}
                    onChange={(e) => {
                      const input = e.currentTarget as HTMLInputElement;
                      const file = input.files?.[0];
                      input.value = '';
                      if (file) void handleImportFile(file);
                    }}
                  />
                </>
              )}

              {importMode === 'paste' && (
                <>
                  <TextField
                    label="粘贴批量小剧场文本（兼容原版 $ / ¥ 标题【标签】、--- 分隔或空行分段）"
                    rows={6}
                    value={pasteText}
                    placeholder={'$雨夜便利店【日常，甜】\n两人一起吃关东煮。\n\n¥旧书店【治愈】\n翻出一张夹在书里的车票。'}
                    onInput={setPasteText}
                  />
                  {pastePreview.length > 0 && (
                    <small>
                      已识别 {pastePreview.length} 条题词：{pastePreview.slice(0, 3).map((p) => `「${p.title}」`).join('、')}
                      {pastePreview.length > 3 ? ' 等' : ''}
                    </small>
                  )}
                  <div class="stn-composer-line">
                    <button
                      type="button"
                      data-stn-intent="import"
                      class="stn-btn stn-btn-small stn-btn-primary primary"
                      disabled={!pastePreview.length}
                      onClick={handleImportPaste}
                    >
                      导入这 {pastePreview.length} 条题词
                    </button>
                    <button type="button" class={btn} onClick={() => setImporting(false)}>取消</button>
                  </div>
                </>
              )}

              {importMode === 'worldbook' && (
                <>
                  {allWorldBooks.length === 0 ? (
                    <small>当前酒馆里没有读取到世界书，你也可以切到「文件」直接上传世界书 JSON。</small>
                  ) : (
                    <>
                      <ApiChoiceField
                        searchable
                        title="选择要导入的世界书"
                        placeholder="请选择一本世界书"
                        value={selectedBook}
                        options={allWorldBooks.map((name) => ({ value: name, label: name }))}
                        onPick={setSelectedBook}
                      />
                      <CheckRow
                        label="仅导入该世界书中已启用的条目"
                        checked={importOnlyEnabled}
                        onChange={setImportOnlyEnabled}
                      />
                      <small>
                        {wbLoading
                          ? '正在读取世界书条目…'
                          : wbPreviewCount !== null
                            ? `可导入 ${wbPreviewCount} 条非空条目（默认将书名「${selectedBook}」作为标签）。`
                            : ''}
                      </small>
                      <div class="stn-composer-line">
                        <button
                          type="button"
                          data-stn-intent="import"
                          class="stn-btn stn-btn-small stn-btn-primary primary"
                          disabled={wbLoading || !selectedBook || !wbPreviewCount}
                          onClick={() => { void handleImportWorldBook(); }}
                        >
                          导入世界书条目{wbPreviewCount ? `（${wbPreviewCount}）` : ''}
                        </button>
                        <button type="button" class={btn} onClick={() => setImporting(false)}>取消</button>
                      </div>
                    </>
                  )}
                </>
              )}
            </Section>
          ) : (
            <>
              <div class="stn-composer-line">
                <ApiSearch compact value={query} onChange={setQuery} placeholder="搜索题词、标签…" />
                <button
                  type="button"
                  data-stn-intent="create"
                  class="stn-btn stn-btn-small stn-btn-primary primary"
                  onClick={() => openEditor()}
                >
                  <i class="fa-solid fa-plus" aria-hidden="true" /> 新增
                </button>
                <InlineMoreMenu
                  title="题库操作"
                  items={[
                    {
                      intent: 'import',
                      icon: 'fa-solid fa-upload',
                      text: '导入题库',
                      onClick: () => setImporting(true),
                    },
                    {
                      intent: 'export',
                      icon: 'fa-solid fa-download',
                      text: '导出题库',
                      onClick: () => { void exportTheaterPromptsJson(); },
                    },
                    ...(shownPrompts.length > 0
                      ? [{
                          icon: allShownEnabled ? 'fa-solid fa-toggle-off' : 'fa-solid fa-toggle-on',
                          text: allShownEnabled ? '全部停用（当前筛选）' : '全部启用（当前筛选）',
                          dividerBefore: true,
                          onClick: () => {
                            const nextEnabled = !allShownEnabled;
                            const n = batchUpdateTheaterPrompts(shownPrompts.map((p) => p.id), { enabled: nextEnabled });
                            toast('success', nextEnabled ? `已启用 ${n} 条题词` : `已停用 ${n} 条题词`);
                          },
                        }]
                      : []),
                    {
                      icon: 'fa-solid fa-broom',
                      text: '清理重复题词',
                      dividerBefore: shownPrompts.length === 0,
                      onClick: handleDeduplicatePrompts,
                    },
                    {
                      intent: 'reset',
                      icon: 'fa-solid fa-rotate-left',
                      text: '恢复默认题库',
                      danger: true,
                      dividerBefore: true,
                      onClick: () => { void handleResetPrompts(); },
                    },
                    ...(shownPrompts.length > 0
                      ? [{
                          intent: 'delete',
                          icon: 'fa-solid fa-trash',
                          text: `删除筛选结果（${shownPrompts.length} 条）`,
                          danger: true,
                          onClick: () => { void handleBatchDeleteShownPrompts(); },
                        }]
                      : []),
                  ]}
                />
              </div>

              <div class="stn-row-between">
                <InlineChoicePills<'all' | TheaterPromptMode>
                  label="按模式筛选题词"
                  options={modeFilterOptions}
                  value={modeFilter}
                  onSelect={setModeFilter}
                />
                <button
                  type="button"
                  class="stn-quiet-toggle"
                  data-stn-action="choice"
                  aria-pressed={onlyEnabled}
                  onClick={() => setOnlyEnabled(!onlyEnabled)}
                >
                  {onlyEnabled ? '✓ 仅看启用' : '仅看启用'}
                </button>
              </div>

              <div class="stn-row-between">
                <div class="stn-composer-line">
                  <small>
                    共 {shownPrompts.length} 条{onlyEnabled ? ' · 仅看已启用' : ''}{activePromptSet ? ` · ${activePromptSet.name}` : ''}
                  </small>
                  {tagFilter !== 'all' && (
                    <button
                      type="button"
                      class="link"
                      data-stn-action="text"
                      onClick={() => setTagFilter('all')}
                    >
                      清除标签
                    </button>
                  )}
                </div>
                <div class="stn-composer-line">
                  {allTags.length > 1 && (
                    <TheaterTagTrigger
                      totalCount={cfg.prompts.length}
                      selected={tagFilter}
                      onSelect={setTagFilter}
                      options={allTags.map((t) => ({
                        value: t,
                        label: t,
                        count: cfg.prompts.filter((p) => p.tags.includes(t)).length,
                      }))}
                    />
                  )}
                  <button
                    type="button"
                    class="link"
                    data-stn-action="text"
                    onClick={() => setShowPromptSets((v) => !v)}
                  >
                    方案{cfg.promptSets.length ? ` (${cfg.promptSets.length})` : ''}{showPromptSets ? ' ▴' : ' ▾'}
                  </button>
                  {visiblePrompts.length > 0 && (
                    <button
                      type="button"
                      class="link"
                      data-stn-action="text"
                      onClick={() => {
                        if (anyPromptOpen) {
                          setOpenPromptIds({});
                        } else {
                          const next: Record<string, boolean> = {};
                          visiblePrompts.forEach((p) => { next[p.id] = true; });
                          setOpenPromptIds(next);
                        }
                      }}
                    >
                      {anyPromptOpen ? '全部收起' : '全部展开'}
                    </button>
                  )}
                </div>
              </div>

              {shownPrompts.length === 0 ? (
                <Empty class="stm-nb-empty" icon="fa-feather-pointed">
                  <p>没有匹配的小剧场题词，试试调整筛选条件或新增一条。</p>
                </Empty>
              ) : (
                <>
                  <div class="stn-card-section stn-ink-editor" data-stn-part="card">
                    {visiblePrompts.map((item) => {
                      const summary = [
                        item.enabled ? '已启用' : '已停用',
                        item.mode === 'fixed' ? '必出' : '随机',
                        item.tags.length > 0 ? item.tags.slice(0, 2).join(' / ') : '',
                      ].filter(Boolean).join(' · ');
                      return (
                        <CollapsibleCard
                          key={item.id}
                          grouped
                          title={item.title}
                          summary={summary}
                          open={Boolean(openPromptIds[item.id])}
                          onToggle={(next) => setOpenPromptIds((prev) => ({ ...prev, [item.id]: next }))}
                        >
                          <div class="stn-row-between">
                            <div class="stn-composer-line">
                              <Tag tone={item.enabled ? (item.mode === 'fixed' ? 'accent' : 'ok') : undefined}>
                                {item.mode === 'fixed' ? '必出模块' : '随机盲盒'}
                              </Tag>
                              {item.tags.map((t) => <Tag key={t}>{t}</Tag>)}
                            </div>
                            <div class="stn-composer-line">
                              <button
                                type="button"
                                class="link"
                                data-stn-action="text"
                                onClick={() => openEditor(item)}
                              >
                                编辑
                              </button>
                              <button
                                type="button"
                                class="link danger"
                                data-stn-intent="delete"
                                data-stn-action="text"
                                onClick={() => { void handleDeletePrompt(item); }}
                              >
                                删除
                              </button>
                            </div>
                          </div>
                          <div class="stn-pre">{item.text}</div>
                          <div class="stn-composer-row">
                            <CheckRow
                              label={item.enabled ? '已启用（参与生成）' : '已停用'}
                              checked={item.enabled}
                              onChange={(enabled) => upsertTheaterPrompt({ ...item, enabled })}
                            />
                            <button
                              type="button"
                              class={btn}
                              onClick={() => upsertTheaterPrompt({ ...item, mode: item.mode === 'fixed' ? 'random' : 'fixed' })}
                            >
                              {item.mode === 'fixed' ? '改回随机盲盒' : '设为必出模块'}
                            </button>
                          </div>
                        </CollapsibleCard>
                      );
                    })}
                  </div>
                  {shownPrompts.length > promptsVisibleCount && (
                    <div class="stn-row-between">
                      <small>已显示 {Math.min(promptsVisibleCount, shownPrompts.length)} / {shownPrompts.length} 条</small>
                      <button
                        type="button"
                        class="link"
                        data-stn-action="text"
                        onClick={() => setPromptsVisibleCount((c) => c + PROMPTS_PAGE_SIZE)}
                      >
                        加载更多（剩余 {shownPrompts.length - promptsVisibleCount} 条）
                      </button>
                    </div>
                  )}
                </>
              )}
            </>
          )}
        </>
      )}

      {tab === 'settings' && (
        <>
          <div class="stn-row-between">
            <button type="button" class="link" data-stn-action="text" onClick={openApiSettings}>
              配置副 API ↗
            </button>
            <button type="button" class="link" data-stn-action="text" onClick={toggleAllPrefsFolds}>
              {prefsAnyOpen ? '全部收起' : '全部展开'}
            </button>
          </div>

          {pausedRegexes.length > 0 && (
            <ActionFeedback
              tone="error"
              text={`有 ${pausedRegexes.length} 条正则运行过慢，已临时跳过以防页面卡顿；展开「HTML 渲染与正则美化」可修改或重新开启。`}
            />
          )}

          <div ref={prefsGroupRef} class="stn-card-section stn-ink-editor" data-stn-part="card">
            <AppearanceFold
              id="theater:sec:entry"
              className="stm-ink-fold"
              title="楼层入口与自动生成"
              summary={`${cfg.floorButtonEnabled ? '楼层按钮开' : '楼层按钮关'} · ${cfg.autoGenerateOnReply ? '自动生成' : '手动生成'}`}
              hint="原生界面与三栏界面均可直接使用；后台生成不阻塞主线聊天。"
            >
            <CheckRow
              label="在每层楼 ⋯ 菜单显示「小剧场」按钮"
              detail="点击任意消息的 ⋯ 即可按该楼及之前剧情一键生成小剧场"
              checked={cfg.floorButtonEnabled}
              onChange={(floorButtonEnabled) => updateTheaterConfig({ floorButtonEnabled })}
            />
            <CheckRow
              label="每层 AI 回复结束后自动生成小剧场"
              detail="新回复写完后自动在后台创作一篇并归档至「收藏 / 手账」"
              checked={cfg.autoGenerateOnReply}
              onChange={(autoGenerateOnReply) => updateTheaterConfig({ autoGenerateOnReply })}
            />
            {cfg.autoGenerateOnReply && (
              <>
                <InlineChoicePills<TheaterAutoPromptMode>
                  label="自动生成抽题方式"
                  options={AUTO_PROMPT_MODES}
                  value={cfg.autoPromptMode}
                  onSelect={(autoPromptMode) => {
                    if (autoPromptMode === 'specific' && !cfg.autoSpecificPromptId && cfg.prompts.length > 0) {
                      updateTheaterConfig({ autoPromptMode, autoSpecificPromptId: cfg.prompts[0].id });
                    } else {
                      updateTheaterConfig({ autoPromptMode });
                    }
                  }}
                />
                {cfg.autoPromptMode === 'specific' && (
                  <ApiChoiceField
                    searchable
                    title="选择自动生成指定题目"
                    placeholder="请选择一条小剧场题词"
                    value={cfg.autoSpecificPromptId}
                    options={cfg.prompts.map((p) => ({
                      value: p.id,
                      label: p.title,
                      searchText: `${p.tags.join(' ')} ${p.text.slice(0, 120)}`,
                    }))}
                    onPick={(autoSpecificPromptId) => updateTheaterConfig({ autoSpecificPromptId })}
                  />
                )}
              </>
            )}
            <CheckRow
              label="后台生成完成后自动弹出窗口查看"
              detail="关闭时仅在右上角弹可点击提示，点一下即直达结果"
              checked={cfg.autoPopupOnDone}
              onChange={(autoPopupOnDone) => updateTheaterConfig({ autoPopupOnDone })}
            />
          </AppearanceFold>

          <AppearanceFold
            id="theater:sec:context"
            className="stm-ink-fold"
            title="上下文素材"
            summary={prefsContextSummary}
            hint="仅作为人设与氛围参考，不会续写主线对话。"
          >
            <CheckRow
              label="带入当前角色设定"
              detail="包含角色描述、性格与场景背景"
              checked={cfg.includeChar}
              onChange={(includeChar) => updateTheaterConfig({ includeChar })}
            />
            <CheckRow
              label="带入当前用户人设"
              detail="读取当前启用的用户人设描述"
              checked={cfg.includePersona}
              onChange={(includePersona) => updateTheaterConfig({ includePersona })}
            />
            <CheckRow
              label="带入最近聊天记录"
              detail="帮助小剧场贴合当前关系进展与口吻"
              checked={cfg.includeChat}
              onChange={(includeChat) => updateTheaterConfig({ includeChat })}
            />
            {cfg.includeChat && (
              <>
                <label class="stn-field">
                  <span class="stn-field-label">读取最近聊天条数（0–200）</span>
                  <input
                    data-stn-part="field"
                    type="number"
                    min={0}
                    max={200}
                    class="text_pole stn-input"
                    value={cfg.chatLimit}
                    onInput={(e) => updateTheaterConfig({ chatLimit: Number(e.currentTarget.value) })}
                  />
                </label>
                <CheckRow
                  label={
                    chatPromptStatus.mainPresetName
                      ? `读取聊天记录时应用主预设提示词正则（${chatPromptStatus.mainPresetName} · ${chatPromptStatus.mainPromptCount} 条）`
                      : `读取聊天记录时应用酒馆提示词正则（${chatPromptStatus.totalPromptCount} 条）`
                  }
                  detail="发给小剧场参考前，会同时套用当前酒馆主预设、全局与角色卡里的「仅提示词」正则（按楼层深度生效，如去除历史思维链、N 楼外只保留摘要、过滤杂项与变量代码），让小剧场只参考干净剧情"
                  checked={cfg.applyStPromptRegexToChat}
                  onChange={(applyStPromptRegexToChat) => updateTheaterConfig({ applyStPromptRegexToChat })}
                />
              </>
            )}
            <CheckRow
              label="参考当前角色的实时状态数据（MVU）"
              detail="让小剧场了解当前的好感度、地点、时间等实时状态，但不会修改变量，也不会输出变量更新代码"
              checked={cfg.includeMvuState}
              onChange={(includeMvuState) => updateTheaterConfig({ includeMvuState })}
            />
            <label class="stn-field">
              <span class="stn-field-label">参考内容字数上限（按 Token 估算，填 0 表示不限制）</span>
              <input
                data-stn-part="field"
                type="number"
                min={0}
                max={200000}
                step={1000}
                class="text_pole stn-input"
                value={cfg.maxInputTokens}
                onInput={(e) => updateTheaterConfig({ maxInputTokens: Number(e.currentTarget.value) })}
              />
            </label>
          </AppearanceFold>

          <AppearanceFold
            id="theater:sec:worldbook"
            className="stm-ink-fold"
            title="世界书参考与条目勾选"
            summary={cfg.includeWorldbook ? `${activeWorldBooks.length} 本世界书` : '已关闭'}
            hint="自动读取当前角色/聊天绑定世界书；可额外添加其他世界书并展开逐条开关。"
          >
            <CheckRow
              label="带入世界书参考"
              detail={activeWorldBooks.length ? `当前已参与 ${activeWorldBooks.length} 本世界书` : '当前暂无绑定世界书，可在下方额外添加'}
              checked={cfg.includeWorldbook}
              onChange={(includeWorldbook) => updateTheaterConfig({ includeWorldbook })}
            />

            {cfg.includeWorldbook && (
              <>
                <CheckRow
                  label="自动跳过变量更新规则与初始变量条目"
                  detail="防止小剧场结尾跟着输出变量代码；角色阶段人设与剧情设定都会完整保留，需要时也可在下方手动勾选"
                  checked={cfg.excludeMvuUpdateWorldEntries}
                  onChange={(excludeMvuUpdateWorldEntries) => updateTheaterConfig({ excludeMvuUpdateWorldEntries })}
                />
                {unaddedWorldBooks.length > 0 && (
                  <ApiChoiceField
                    searchable
                    title="额外添加参考世界书"
                    placeholder="+ 额外绑定其他世界书…"
                    value=""
                    options={unaddedWorldBooks.map((name) => ({ value: name, label: name }))}
                    onPick={addExtraWorldBook}
                  />
                )}

                {activeWorldBooks.length === 0 ? (
                  <small>当前没有绑定世界书。点击上方选择框即可把任意一本酒馆世界书加入小剧场参考。</small>
                ) : (
                  activeWorldBooks.map((book) => {
                    const allEntries = wbEntriesMap[book.name];
                    const loading = Boolean(wbEntriesLoading[book.name]) || allEntries === undefined;
                    const nonEmpty = (allEntries ?? []).filter((e) => e.content.trim().length > 0);
                    const savedUids = cfg.worldBookEntries[book.name];
                    const selectedSet = new Set(
                      savedUids !== undefined
                        ? savedUids
                        : nonEmpty
                            .filter((e) => e.enabled && !(cfg.excludeMvuUpdateWorldEntries && isMvuUpdateRuleWorldEntry(e)))
                            .map((e) => e.uid),
                    );
                    const selectedCount = nonEmpty.filter((e) => selectedSet.has(e.uid)).length;
                    const roleTag = book.bound ? '自动绑定' : '额外绑定';
                    const summary = loading
                      ? `${roleTag} · 读取中…`
                      : `${roleTag} · 已选 ${selectedCount} / ${nonEmpty.length} 条`;

                    const q = (wbSearchMap[book.name] ?? '').trim().toLowerCase();
                    const filtered = q
                      ? nonEmpty.filter((e) => `${e.title}\n${e.content}`.toLowerCase().includes(q))
                      : nonEmpty;
                    const expandAll = Boolean(wbExpandedBooks[book.name]) || Boolean(q);
                    const visible = expandAll ? filtered : filtered.slice(0, WB_PAGE_SIZE);

                    return (
                      <AppearanceFold
                        key={book.name}
                        id={`theater:wb:${book.name}`}
                        className="stm-ink-fold"
                        title={book.name}
                        summary={summary}
                        actions={
                          <div class="stn-composer-line">
                            <button
                              type="button"
                              class="link"
                              data-stn-action="text"
                              disabled={loading || nonEmpty.length === 0}
                              onClick={() => setBookSelectedUids(book.name, nonEmpty.map((e) => e.uid))}
                            >
                              全选
                            </button>
                            <button
                              type="button"
                              class="link"
                              data-stn-action="text"
                              disabled={loading}
                              onClick={() => setBookSelectedUids(book.name, undefined)}
                            >
                              仅原书启用
                            </button>
                            <button
                              type="button"
                              class="link"
                              data-stn-action="text"
                              disabled={loading || nonEmpty.length === 0}
                              onClick={() => setBookSelectedUids(book.name, [])}
                            >
                              全不选
                            </button>
                            {!book.bound && (
                              <button
                                type="button"
                                class="link danger"
                                data-stn-intent="delete"
                                data-stn-action="text"
                                onClick={() => removeExtraWorldBook(book.name)}
                              >
                                移除
                              </button>
                            )}
                          </div>
                        }
                      >
                        {loading ? (
                          <small>正在读取「{book.name}」的条目…</small>
                        ) : nonEmpty.length === 0 ? (
                          <small>这本世界书里暂时没有非空条目。</small>
                        ) : (
                          <>
                            {nonEmpty.length > 6 && (
                              <ApiSearch
                                value={wbSearchMap[book.name] ?? ''}
                                onChange={(val) => setWbSearchMap((prev) => ({ ...prev, [book.name]: val }))}
                                placeholder={`搜索「${book.name}」内的条目…`}
                              />
                            )}
                            {visible.length === 0 ? (
                              <small>没有匹配的条目。</small>
                            ) : (
                              visible.map((entry) => {
                                const snippet = entry.content.trim().replace(/\s+/g, ' ');
                                const isMvuRule = isMvuUpdateRuleWorldEntry(entry);
                                const detail = `${entry.enabled ? '原书已启用' : '原书已禁用'}${isMvuRule ? ' · 变量规则（默认跳过）' : ''}${entry.positionLabel ? ` · ${entry.positionLabel}` : ''} · ${snippet.slice(0, 44)}${snippet.length > 44 ? '…' : ''}`;
                                return (
                                  <CheckRow
                                    key={entry.uid}
                                    label={entry.title}
                                    detail={detail}
                                    checked={selectedSet.has(entry.uid)}
                                    onChange={(checked) => toggleBookEntry(book.name, entry.uid, checked, nonEmpty)}
                                  />
                                );
                              })
                            )}
                            {!expandAll && filtered.length > WB_PAGE_SIZE && (
                              <button
                                type="button"
                                class="link"
                                data-stn-action="text"
                                onClick={() => setWbExpandedBooks((prev) => ({ ...prev, [book.name]: true }))}
                              >
                                展开剩余 {filtered.length - WB_PAGE_SIZE} 条（共 {filtered.length} 条）
                              </button>
                            )}
                          </>
                        )}
                      </AppearanceFold>
                    );
                  })
                )}
              </>
            )}
          </AppearanceFold>

          <AppearanceFold
            id="theater:sec:render"
            className="stm-ink-fold"
            title="HTML 渲染与正则美化"
            summary={
              cfg.applyRegexInRender
                ? `已开启 · ${cfg.regexRules.filter((r) => r.enabled).length} 条自建${cfg.renderUseStGlobalRegex || cfg.renderUseStPresetRegex || cfg.renderUseStCharRegex ? ' + 联动' : ''}`
                : '已关闭正则美化'
            }
            hint="支持把小剧场中的 HTML 代码或正则美化效果直接渲染成卡片；样式仅在预览窗口生效，不会影响酒馆主界面。"
          >
            {pausedRegexes.length > 0 && (
              <>
                <ActionFeedback
                  tone="error"
                  text={`有 ${pausedRegexes.length} 条正则运行过慢，已临时跳过以防页面卡顿；你可以在下方修改或重新开启。`}
                />
                {linkedPausedRegexes.map((p) => (
                  <div key={p.id} class="stn-row-between">
                    <small>酒馆正则「{p.name}」运行过慢（{p.peakMs}ms），已临时跳过</small>
                    <button
                      type="button"
                      class="link"
                      data-stn-action="text"
                      onClick={() => resumePausedTheaterRegex(p.id)}
                    >
                      重新启用
                    </button>
                  </div>
                ))}
              </>
            )}
            <CheckRow
              label="生成完自动渲染美化效果"
              detail="写作过程中先显示纯文本，写完后自动切换成卡片预览，随时可以切回原文"
              checked={cfg.autoRenderHtml}
              onChange={(autoRenderHtml) => updateTheaterConfig({ autoRenderHtml })}
            />
            <CheckRow
              label="预览时启用正则美化"
              detail="只改变预览展示效果；保存到手账、复制或发进聊天时仍保留原始正文"
              checked={cfg.applyRegexInRender}
              onChange={(applyRegexInRender) => updateTheaterConfig({ applyRegexInRender })}
            />
            <CheckRow
              label="自动隐藏常见思考过程"
              detail="若所选预设没有自带思考折叠美化，预览时自动隐藏 <think> / <thinking> 等思维链（点「查看源码」仍可看原文，不影响保存）"
              checked={cfg.hideThinkingInRender}
              onChange={(hideThinkingInRender) => updateTheaterConfig({ hideThinkingInRender })}
            />
            <CheckRow
              label="允许预览加载外链图片与字体"
              detail="开启后可加载美化卡片里的外链图床图片与网络字体。注意：加载外链会向图床/字体站暴露访问 IP，仅建议在信任的美化正则下开启。"
              checked={cfg.allowExternalRenderAssets}
              onChange={(allowExternalRenderAssets) => updateTheaterConfig({ allowExternalRenderAssets })}
            />
            <CheckRow
              label="允许预览加载外链脚本与联网请求"
              detail="开启后可运行需要外链脚本或联网接口的卡片（如音乐播放器等；沙盒仍与酒馆主界面和密钥隔离）。注意：会允许远程脚本执行与联网请求，可能暴露访问 IP 或外传当前小剧场内容，仅建议在完全信任的美化卡下开启。"
              checked={cfg.allowExternalRenderScripts}
              onChange={(on) => updateTheaterConfig(
                on
                  ? { allowExternalRenderScripts: true, allowExternalRenderAssets: true }
                  : { allowExternalRenderScripts: false },
              )}
            />
            {cfg.applyRegexInRender && (
              <>
                <CheckRow
                  label="同时应用酒馆全局正则"
                  detail="把你在酒馆里开启的全局美化、排版正则一起用在小剧场预览上，不影响主聊天"
                  checked={cfg.renderUseStGlobalRegex}
                  onChange={(renderUseStGlobalRegex) => updateTheaterConfig({ renderUseStGlobalRegex })}
                />
                <CheckRow
                  label={`同时应用预设自带正则（${linkedPresetStatus.presetName || '当前预设'} · ${linkedPresetStatus.loading ? '读取中…' : `${linkedPresetStatus.activeDisplayCount} 条显示规则`}）`}
                  detail={
                    linkedPresetStatus.isDedicatedPreset
                      ? '跟随小剧场选用的预设（不随酒馆主聊天预设变动），用于套用该预设的排版美化并隐藏其思考过程'
                      : '让小剧场预览也使用这套预设的排版美化，并自动隐藏或折叠预设的思考过程'
                  }
                  checked={cfg.renderUseStPresetRegex}
                  onChange={(renderUseStPresetRegex) => updateTheaterConfig({ renderUseStPresetRegex })}
                />
                <CheckRow
                  label="同时应用当前角色卡正则"
                  detail="把当前角色卡自带的样式美化一起用在小剧场预览上，不会拖慢聊天页面"
                  checked={cfg.renderUseStCharRegex}
                  onChange={(renderUseStCharRegex) => updateTheaterConfig({ renderUseStCharRegex })}
                />
              </>
            )}

            {editingRegex ? (
              <>
                <TextField
                  label="规则名称"
                  value={String(editingRegex.name ?? '')}
                  placeholder="例如：私密日记卡片美化"
                  onInput={(name) => setEditingRegex({ ...editingRegex, name })}
                />
                <TextField
                  label="查找正则（支持 /pattern/flags 或普通正则）"
                  value={String(editingRegex.findRegex ?? '')}
                  placeholder="例如：/<diary>([\\s\\S]*?)<\\/diary>/gi"
                  onInput={(findRegex) => setEditingRegex({ ...editingRegex, findRegex })}
                />
                <TextField
                  label="替换为 HTML 模板（支持 $1、$2、{{match}}、{{user}}、{{char}}）"
                  rows={5}
                  value={String(editingRegex.replaceString ?? '')}
                  placeholder={'<div class="diary-card">$1</div>'}
                  onInput={(replaceString) => setEditingRegex({ ...editingRegex, replaceString })}
                />
                <TextField
                  label="修剪字符串 trimStrings（每行一个，可选）"
                  rows={2}
                  value={editRegexTrimText}
                  placeholder="例如去掉标签内多余标记"
                  onInput={setEditRegexTrimText}
                />
                <CheckRow
                  label="启用此规则"
                  checked={editingRegex.enabled !== false}
                  onChange={(enabled) => setEditingRegex({ ...editingRegex, enabled })}
                />
                <div class="stn-composer-line">
                  <button
                    type="button"
                    data-stn-intent="save"
                    class="stn-btn stn-btn-small stn-btn-primary primary"
                    onClick={handleSaveRegexRule}
                  >
                    保存正则
                  </button>
                  <button
                    type="button"
                    class={btn}
                    onClick={() => {
                      setEditingRegex(null);
                      setEditRegexTrimText('');
                    }}
                  >
                    取消
                  </button>
                </div>
              </>
            ) : (
              <>
                <div class="stn-row-between">
                  <div class="stn-composer-line">
                    <button
                      type="button"
                      data-stn-intent="create"
                      class="stn-btn stn-btn-small stn-btn-primary primary"
                      onClick={() => openRegexEditor()}
                    >
                      <i class="fa-solid fa-plus" aria-hidden="true" /> 新增正则
                    </button>
                    <button
                      type="button"
                      data-stn-intent="import"
                      class={btn}
                      onClick={() => regexImportRef.current?.click()}
                    >
                      <i class="fa-solid fa-file-import" aria-hidden="true" /> 导入正则 JSON
                    </button>
                  </div>
                  {cfg.regexRules.length > 0 && (
                    <button
                      type="button"
                      class="link"
                      data-stn-intent="export"
                      data-stn-action="text"
                      onClick={() => { void exportTheaterRegexJson(); }}
                    >
                      导出正则
                    </button>
                  )}
                </div>
                <input
                  ref={regexImportRef}
                  type="file"
                  accept=".json,application/json"
                  style={{ display: 'none' }}
                  onChange={(e) => {
                    const input = e.currentTarget as HTMLInputElement;
                    const file = input.files?.[0];
                    input.value = '';
                    if (file) void handleImportRegexFile(file);
                  }}
                />
                <small>
                  可直接导入单条酒馆正则、预设文件或角色卡文件，自动识别里面的正则规则，导入后只对小剧场生效。
                </small>

                {installedStRegexes.length > 0 && (
                  <ApiChoiceField
                    searchable
                    title="从酒馆已有正则导入"
                    placeholder={`+ 从已安装的 ${installedStRegexes.length} 条酒馆正则中搜索导入…`}
                    value=""
                    options={installedStRegexes.map((opt) => ({
                      value: opt.key,
                      label: `[${opt.sourceLabel}] ${opt.rule.name}`,
                      searchText: `${opt.sourceLabel} ${opt.rule.name} ${opt.rule.findRegex}`,
                    }))}
                    onPick={handleImportInstalledRegex}
                  />
                )}

                {cfg.regexRules.length === 0 ? (
                  <small>还没有添加小剧场专属正则规则。若模型直接输出 HTML 代码或 ```html 代码块，无需配置正则也能直接渲染预览。</small>
                ) : (
                  cfg.regexRules.map((rule) => {
                    const pausedInfo = pausedRegexById.get(rule.id);
                    const patternSnippet = rule.findRegex.length > 36
                      ? `${rule.findRegex.slice(0, 36)}…`
                      : rule.findRegex;
                    const summary = pausedInfo
                      ? `已临时跳过（耗时 ${pausedInfo.peakMs}ms） · ${patternSnippet}`
                      : `${rule.enabled ? '已启用' : '已停用'} · ${patternSnippet}`;
                    return (
                      <AppearanceFold
                        key={rule.id}
                        id={`theater:regex:${rule.id}`}
                        className="stm-ink-fold"
                        title={rule.name}
                        summary={summary}
                        actions={
                          <div class="stn-composer-line">
                            {pausedInfo && (
                              <button
                                type="button"
                                class="link"
                                data-stn-action="text"
                                onClick={() => resumePausedTheaterRegex(rule.id)}
                              >
                                重新启用
                              </button>
                            )}
                            <button
                              type="button"
                              class="link"
                              data-stn-action="text"
                              onClick={() => openRegexEditor(rule)}
                            >
                              编辑
                            </button>
                            <button
                              type="button"
                              class="link danger"
                              data-stn-intent="delete"
                              data-stn-action="text"
                              onClick={() => { void handleDeleteRegexRule(rule); }}
                            >
                              删除
                            </button>
                          </div>
                        }
                      >
                        {pausedInfo && (
                          <ActionFeedback
                            tone="info"
                            text={`这条正则本次耗时 ${pausedInfo.peakMs}ms，为避免页面卡顿已临时跳过。修改保存后会自动恢复，也可以点右上角「重新启用」继续使用。`}
                          />
                        )}
                        <CheckRow
                          label={rule.enabled ? '已启用（渲染时参与匹配）' : '已停用'}
                          checked={rule.enabled}
                          onChange={(enabled) => upsertTheaterRegexRule({ ...rule, enabled })}
                        />
                        <div class="stn-pre">
                          {`查找：${rule.findRegex}\n\n替换：${rule.replaceString.slice(0, 280)}${rule.replaceString.length > 280 ? '…' : ''}`}
                        </div>
                      </AppearanceFold>
                    );
                  })
                )}
              </>
            )}

            <AppearanceFold
              id="theater:regex:tester"
              className="stm-ink-fold"
              title="正则效果试跑测试"
              summary="粘贴测试文本，当场预览效果"
            >
              <TextField
                label="测试文本"
                rows={4}
                value={regexTestInput}
                placeholder="粘贴一段带标签或 HTML 代码的文本，点下方「试跑预览」查看效果…"
                onInput={setRegexTestInput}
              />
              <div class="stn-row-between">
                <div class="stn-composer-line">
                  <button
                    type="button"
                    data-stn-action="primary"
                    class="stn-btn stn-btn-small stn-btn-primary primary"
                    onClick={() => {
                      setRegexTestSubmitted(regexTestInput);
                      setRegexTestViewMode('render');
                    }}
                  >
                    试跑预览
                  </button>
                  <button
                    type="button"
                    class="link"
                    data-stn-action="text"
                    onClick={() => {
                      setRegexTestInput(REGEX_TEST_SAMPLE);
                      setRegexTestSubmitted(REGEX_TEST_SAMPLE);
                      setRegexTestViewMode('render');
                    }}
                  >
                    填入示例
                  </button>
                </div>
                {regexTestInput && (
                  <button
                    type="button"
                    class="link"
                    data-stn-action="text"
                    onClick={() => {
                      setRegexTestInput('');
                      setRegexTestSubmitted('');
                    }}
                  >
                    清空
                  </button>
                )}
              </div>

              {renderedRegexTest && (
                <>
                  <div class="stn-row-between">
                    {renderedRegexTest.isHtml ? (
                      <InlineChoicePills<'render' | 'source'>
                        label="测试预览显示模式"
                        options={OUTPUT_VIEW_MODES}
                        value={regexTestViewMode}
                        onSelect={setRegexTestViewMode}
                      />
                    ) : (
                      <small>未检测到 HTML 卡片，以下为文本结果</small>
                    )}
                    <small>命中 {renderedRegexTest.matchedRegexNames.length} 条正则</small>
                  </div>
                  {renderedRegexTest.matchedRegexNames.length > 0 && (
                    <div class="stn-composer-line">
                      {renderedRegexTest.matchedRegexNames.map((name) => (
                        <Tag key={name} tone="ok">{name}</Tag>
                      ))}
                    </div>
                  )}
                  {renderedRegexTest.isHtml && regexTestViewMode === 'render' ? (
                    <TheaterHtmlFrame
                      html={renderedRegexTest.html}
                      mode={renderedRegexTest.htmlMode === 'document' ? 'document' : 'fragment'}
                      title="正则试跑预览"
                      minHeight={72}
                      maxHeight={420}
                      allowExternalAssets={cfg.allowExternalRenderAssets}
                      allowExternalScripts={cfg.allowExternalRenderScripts}
                    />
                  ) : (
                    <div data-stn-part="viewer" class="stn-pre">
                      {renderedRegexTest.transformedText}
                    </div>
                  )}
                </>
              )}
            </AppearanceFold>
          </AppearanceFold>

          <AppearanceFold
            id="theater:advanced"
            className="stm-ink-fold"
            title="生成参数与自动收藏"
            summary={`输出 ${cfg.maxTokens} · 输入${cfg.maxInputTokens > 0 ? ` ${cfg.maxInputTokens}` : '不限'}`}
          >
            <CheckRow
              label="流式实时输出"
              detail="若个别中转站不支持流式，会自动回退为普通请求"
              checked={cfg.stream}
              onChange={(stream) => updateTheaterConfig({ stream })}
            />
            <CheckRow
              label="手动生成完成后自动收藏到手账「小剧场」"
              detail="省去手动点保存，直接归档到当前角色手账"
              checked={cfg.autoSaveToNotebook}
              onChange={(autoSaveToNotebook) => updateTheaterConfig({ autoSaveToNotebook })}
            />
            {cfg.presetMode !== 'independent' && (
              <CheckRow
                label="使用酒馆预设自带的温度等生成参数"
                detail="开启后按预设里的温度、top_p 等参数生成；关闭后只借用预设的提示词，改用下方设置的温度"
                checked={cfg.usePresetSampling}
                onChange={(usePresetSampling) => updateTheaterConfig({ usePresetSampling })}
              />
            )}
            <label class="stn-field">
              <span class="stn-field-label">每次随机抽题数量（1–5）</span>
              <input
                data-stn-part="field"
                type="number"
                min={1}
                max={5}
                class="text_pole stn-input"
                value={cfg.randomCount}
                onInput={(e) => updateTheaterConfig({ randomCount: Number(e.currentTarget.value) })}
              />
            </label>
            <label class="stn-field">
              <span class="stn-field-label">
                采样温度 Temperature（0–2）
                {cfg.presetMode !== 'independent' && cfg.usePresetSampling ? ' · 当前已跟随酒馆预设' : ''}
              </span>
              <input
                data-stn-part="field"
                type="number"
                min={0}
                max={2}
                step={0.05}
                disabled={cfg.presetMode !== 'independent' && cfg.usePresetSampling}
                class="text_pole stn-input"
                value={cfg.temperature}
                onInput={(e) => updateTheaterConfig({ temperature: Number(e.currentTarget.value) })}
              />
            </label>
            <label class="stn-field">
              <span class="stn-field-label">最大输出 Token（256–128000，默认 30000）</span>
              <input
                data-stn-part="field"
                type="number"
                min={256}
                max={128000}
                step={1000}
                class="text_pole stn-input"
                value={cfg.maxTokens}
                onInput={(e) => updateTheaterConfig({ maxTokens: Number(e.currentTarget.value) })}
              />
            </label>
            <TextField
              label="附加全局系统要求（可选）"
              rows={3}
              value={cfg.customSystemPrompt}
              placeholder="例如：每次输出控制在 600 字左右，采用细腻克制的文学笔调…"
              onInput={(customSystemPrompt) => updateTheaterConfig({ customSystemPrompt })}
            />
          </AppearanceFold>
          </div>
        </>
      )}

      {drawModePickerOpen && (
        <ApiDialog title="选择抽题方式" onClose={() => setDrawModePickerOpen(false)}>
          <div data-stn-part="options" class="mem-api-results">
            {DRAW_MODE_OPTIONS.map((opt) => (
              <button
                key={opt.mode}
                type="button"
                data-stn-part="option"
                class="mem-api-choice stm-api-v5-picker-option"
                aria-pressed={cfg.drawMode === opt.mode}
                onClick={() => {
                  if (opt.mode === 'specific' && !cfg.selectedPromptId && cfg.prompts.length > 0) {
                    updateTheaterConfig({ drawMode: opt.mode, selectedPromptId: cfg.prompts[0].id });
                  } else {
                    updateTheaterConfig({ drawMode: opt.mode });
                  }
                  setDrawModePickerOpen(false);
                }}
              >
                <span>
                  <strong>{opt.label}</strong>
                  <br />
                  <small>{opt.detail}</small>
                </span>
                {cfg.drawMode === opt.mode && <span aria-hidden="true">✓</span>}
              </button>
            ))}
          </div>
        </ApiDialog>
      )}

      {showPromptSets && (
        <ApiDialog title="题库方案" onClose={() => setShowPromptSets(false)}>
          <small>把当前勾选与必出状态存成方案，随时一键切换整套抽题池。</small>
          {cfg.promptSets.length > 0 && (
            <div data-stn-part="options" class="mem-api-results">
              {cfg.promptSets.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  data-stn-part="option"
                  class="mem-api-choice stm-api-v5-picker-option"
                  aria-pressed={cfg.activePromptSetId === s.id}
                  onClick={() => {
                    applyTheaterPromptSet(s.id);
                    setShowPromptSets(false);
                  }}
                >
                  <span>{s.name}（{s.enabledIds.length} 条启用）</span>
                  {cfg.activePromptSetId === s.id && <span aria-hidden="true">✓</span>}
                </button>
              ))}
            </div>
          )}
          {activePromptSet && (
            <div class="stn-composer-line">
              <button
                type="button"
                class="link"
                data-stn-action="text"
                onClick={() => saveTheaterPromptSet(activePromptSet.name, activePromptSet.id)}
              >
                更新「{activePromptSet.name}」
              </button>
              <button
                type="button"
                class="link danger"
                data-stn-intent="delete"
                data-stn-action="text"
                onClick={() => deleteTheaterPromptSet(activePromptSet.id)}
              >
                删除方案
              </button>
            </div>
          )}
          <div class="stn-form-row">
            <input
              data-stn-part="field"
              class="text_pole stn-input"
              value={newPromptSetName}
              placeholder="新方案名称，如：古风番外…"
              onInput={(e) => setNewPromptSetName(e.currentTarget.value)}
            />
            <button
              type="button"
              data-stn-intent="save"
              class="stn-btn stn-btn-small stn-btn-primary primary"
              style={{ flexShrink: 0, whiteSpace: 'nowrap', minWidth: '58px', paddingInline: '14px' }}
              onClick={handleSaveNewPromptSet}
            >
              保存
            </button>
          </div>
        </ApiDialog>
      )}

      {injectDraft !== null && (
        <ApiDialog title="写入聊天" onClose={() => setInjectDraft(null)}>
          <div data-stn-part="options" class="mem-api-results">
            {INJECT_MODE_OPTIONS.map((opt) => (
              <button
                key={opt.mode}
                type="button"
                data-stn-part="option"
                class="mem-api-choice stm-api-v5-picker-option"
                aria-pressed={cfg.injectMode === opt.mode}
                onClick={() => confirmInjectMode(opt.mode)}
              >
                <span>
                  <strong>{opt.title}</strong>
                  <br />
                  <small>{opt.detail}</small>
                </span>
                {cfg.injectMode === opt.mode && <span aria-hidden="true">✓</span>}
              </button>
            ))}
          </div>
        </ApiDialog>
      )}

      {fullscreenHtml && (
        <ApiDialog
          studioSheet
          title={fullscreenHtml.title}
          onClose={() => setFullscreenHtml(null)}
          footer={
            <button type="button" class={btn} onClick={() => setFullscreenHtml(null)}>
              关闭全屏
            </button>
          }
        >
          <TheaterHtmlFrame
            html={fullscreenHtml.html}
            mode={fullscreenHtml.mode}
            title={fullscreenHtml.title}
            minHeight={260}
            maxHeight={4000}
            allowExternalAssets={cfg.allowExternalRenderAssets}
            allowExternalScripts={cfg.allowExternalRenderScripts}
          />
        </ApiDialog>
      )}
    </div>
  );
}

export default function TheaterDialog() {
  void theaterTick.value;
  if (!theaterDialogOpen.value) return null;

  const busy = theaterBusy.value;
  const errText = theaterError.value;
  const [activeTab, setActiveTab] = useState<TheaterTab>(() => theaterRequestedTab.peek() ?? 'generate');
  const btn = 'stn-btn stn-btn-small';

  return (
    <ApiDialog
      className="stn-composer-dialog"
      title="小剧场生成"
      onClose={closeTheaterDialog}
      problem={errText || undefined}
      footer={
        activeTab === 'generate' ? (
          <>
            {busy ? (
              <button
                type="button"
                data-stn-intent="stop"
                class="stn-btn stn-btn-small stn-btn-danger danger"
                onClick={stopTheaterGeneration}
              >
                <i class="fa-solid fa-stop" aria-hidden="true" /> 停止生成
              </button>
            ) : (
              <button
                type="button"
                data-stn-action="primary"
                class="stn-btn stn-btn-small stn-btn-primary primary"
                onClick={() => { void generateTheater(theaterDraftIdea.peek()).catch(() => {}); }}
              >
                <i class="fa-solid fa-wand-magic-sparkles" aria-hidden="true" /> 生成小剧场
              </button>
            )}
            <button type="button" class={btn} onClick={closeTheaterDialog}>关闭</button>
          </>
        ) : (
          <button type="button" class={btn} onClick={closeTheaterDialog}>关闭</button>
        )
      }
    >
      <TheaterWorkspace onClose={closeTheaterDialog} onTabChange={setActiveTab} />
    </ApiDialog>
  );
}
