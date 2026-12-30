import { moduleEnabled } from '../tools/modules';
import { ModuleArt } from '../ui/ModuleArt';
import { searchModule } from '../core/searchModule';
import { SheetDockHost } from '../ui/SheetDock';
import { SearchField } from '../ui/SearchField';
import type { ComponentChildren } from 'preact';
import { createPortal } from 'preact/compat';
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { labels, rowKey, type Hit, type UnifiedGroup } from '../core/drawerSearch';
import { GLOBAL_TAB_SEARCH_META } from '../core/moduleSearchMeta';
import {
  getRecentModules,
  recordRecentModule,
  type ModuleSearchEntry,
} from '../core/recentModules';
import { toast } from '../st/st';
import {
  GlobalTabs,
  GlobalToolbox,
  GridFourIcon,
} from '../ui/pages/GlobalToolbox';
import { TitleBar } from '../ui/TitleBar';
import { ThemeUndoHeaderSlot } from '../ui/themeUndoNotice';
import {
  closeSheet,
  GLOBAL_TAB_ICONS,
  globalTab,
  setGlobalTab,
  type GlobalTab,
} from '../ui/views';
import {
  executeShortcutAction,
  jumpToHit,
  KIND_ICONS,
  useUnifiedSearch,
} from './unifiedSearch';

export { executeShortcutAction };

function SearchGlassIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}

function HighlightText({ text, query }: { text: string; query: string }) {
  const q = query.trim();
  if (!q) return <>{text}</>;
  const firstToken = q.split(/\s+/).filter(Boolean)[0] ?? q;
  const lower = text.toLowerCase();
  const idx = lower.indexOf(firstToken.toLowerCase());
  if (idx < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, idx)}
      <mark class="stm-navb-mark">{text.slice(idx, idx + firstToken.length)}</mark>
      {text.slice(idx + firstToken.length)}
    </>
  );
}

function hitSubtitle(hit: Hit, selectedPreset: string): string {
  if (hit.kind === 'preset' || hit.kind === 'prompt') {
    const owner = hit.parent ?? hit.id;
    const action = owner === selectedPreset ? '点击编辑' : '切换后编辑';
    return hit.note ? `${hit.note} · ${action}` : action;
  }
  if (hit.kind === 'feature') {
    return hit.featureKind === 'shortcut' ? '功能直达' : '功能模块';
  }
  return hit.note || labels[hit.kind];
}

function SearchOption({ hit, query, current, selectedPreset, pick }: {
  hit: Hit; query: string; current: GlobalTab; selectedPreset: string; pick: () => void;
}) {
  const active = hit.kind === 'feature' && hit.featureKind === 'module' && hit.tab === current;
  const icon = hit.icon ?? (hit.tab ? GLOBAL_TAB_ICONS[hit.tab] : KIND_ICONS[hit.kind]);
  const badge = hit.kind === 'feature' ? (hit.note || '功能') : labels[hit.kind];
  const subtitle = hitSubtitle(hit, selectedPreset);
  return <button type="button" role="option" data-stn-part="option" aria-selected={active}
    data-module={searchModule(hit.kind, hit.tab, hit.shortcut)}
    class={'stm-navb-search-item' + (active ? ' is-active' : '')} onClick={pick}>
    {hit.thumb
      ? <img data-stn-part="artwork" class="stm-navb-search-thumb" src={hit.thumb} alt="" loading="lazy" />
      : <span data-stn-part="icon" class="stm-navb-search-ico"><ModuleArt fallback={icon ?? 'fa-compass'} /></span>}
    <span class="stm-navb-search-text">
      <span class="stm-navb-search-row">
        <b data-stn-part="option-label"><HighlightText text={hit.title} query={query} /></b>
        {badge && <span data-stn-part="badge" class="stm-navb-search-grp">{badge}</span>}
      </span>
      {subtitle && <small><HighlightText text={subtitle} query={query} /></small>}
    </span>
  </button>;
}

function GlobalSpotlightDropdown({
  anchorEl,
  query,
  cur,
  groups,
  selectedPreset,
  deep,
  onDeep,
  detailsReady,
  detailsPending,
  booksPending,
  detailsFailed,
  booksFailed,
  onPickHit,
  onPickRecentTab,
  onClose,
}: {
  anchorEl: HTMLElement | null;
  query: string;
  cur: GlobalTab;
  groups: UnifiedGroup[];
  selectedPreset: string;
  deep: boolean;
  onDeep: () => void;
  detailsReady: boolean;
  detailsPending: boolean;
  booksPending: boolean;
  detailsFailed: boolean;
  booksFailed: number;
  onPickHit: (hit: Hit) => void;
  onPickRecentTab: (id: GlobalTab) => void;
  onClose: () => void;
}) {
  const [box, setBox] = useState<{ top: number; left: number; width: number } | null>(null);

  useEffect(() => {
    const measure = () => {
      const rect = anchorEl?.getBoundingClientRect();
      const vw = window.innerWidth || 390;
      if (!rect) {
        setBox({ top: 46, left: 0, width: vw });
        return;
      }
      setBox({
        top: Math.round(rect.bottom),
        left: Math.round(rect.left),
        width: Math.round(rect.width),
      });
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [anchorEl]);

  const byId = useMemo(() => {
    const map = new Map<GlobalTab, ModuleSearchEntry>();
    for (const item of GLOBAL_TAB_SEARCH_META) if (moduleEnabled(item.id)) map.set(item.id, item);
    return map;
  }, []);

  const trimmed = query.trim();
  const recentItems = useMemo<ModuleSearchEntry[]>(() => {
    if (trimmed) return [];
    const recentIds = getRecentModules([...byId.keys()], 6);
    return recentIds.map((id) => byId.get(id)).filter((x): x is ModuleSearchEntry => Boolean(x));
  }, [trimmed, byId]);

  if (typeof document === 'undefined' || !box) return null;

  return createPortal(
    <div
      data-stn-part="overlay" class="stn-scope stm-navb-search-layer"
      style={{ top: `${box.top}px`, height: `calc(100dvh - ${box.top}px)` }}
      onClick={onClose}
    >
      <div data-stn-part="menu" data-stn-results=""
        class="stm-navb-search-drop"
        role="listbox"
        aria-label={trimmed ? '全局搜索结果' : '最近使用模块'}
        style={{ left: `${box.left}px`, width: `${box.width}px`, maxHeight: `calc(100dvh - ${box.top + 14}px)` }}
        onClick={(e) => e.stopPropagation()}
      >
        {!trimmed ? (
          <>
            <div class="stm-navb-search-sec">最近使用 · 可搜功能 / 角色 / 对话 / 预设与世界书条目 / 人设 / 正则 / 脚本</div>
            <div class="stm-navb-search-list">
              {recentItems.map(item => <SearchOption
                key={item.id} current={cur} query="" selectedPreset={selectedPreset}
                hit={{ kind: 'feature', featureKind: 'module', id: `module:${item.id}`, tab: item.id, title: item.label, note: item.desc, icon: GLOBAL_TAB_ICONS[item.id] }}
                pick={() => onPickRecentTab(item.id)} />)}
            </div>
          </>
        ) : (
          <div class="stm-navb-search-groups">
            {groups.map((grp) => (
              <div key={grp.kind} class="stm-navb-search-group">
                <div class="stm-navb-search-sec">
                  {grp.label} ({grp.items.length})
                </div>
                <div class="stm-navb-search-list">
                  {grp.items.map(hit => <SearchOption
                    key={hit.row ? rowKey(hit.row) : JSON.stringify([hit.kind, hit.parent, hit.id])}
                    current={cur} query={trimmed} selectedPreset={selectedPreset} hit={hit}
                    pick={() => onPickHit(hit)} />)}
                </div>
              </div>
            ))}
            {!groups.length && detailsReady && !detailsPending && !detailsFailed && !booksPending && !booksFailed && (
              <div class="stm-navb-search-empty">没有找到与「{trimmed}」相关的结果</div>
            )}
            {!deep && (
              <div class="stm-navb-search-group">
                <button type="button" class="stm-navb-search-item" data-stn-part="option" onClick={onDeep}>
                  <span data-stn-part="icon" class="stm-navb-search-ico"><ModuleArt fallback="fa-magnifying-glass" /></span>
                  <span class="stm-navb-search-text">
                    <span class="stm-navb-search-row"><b>在预设和世界书正文里找</b></span>
                    <small>按需扫描正文内容，平时不占用卡顿预算</small>
                  </span>
                </button>
              </div>
            )}
            {(detailsPending || booksPending || detailsFailed || booksFailed > 0) && (
              <div class="stm-navb-search-sec" role="status">
                {detailsPending || booksPending
                  ? (deep ? '正在查找正文…' : detailsPending ? '正在查找预设条目和脚本等…' : '正在查找世界书条目…')
                  : detailsFailed ? '部分条目暂时未能读取' : `${booksFailed} 本世界书暂时未能读取`}
              </div>
            )}
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}

export default function SheetBody({
  title,
  icon = 'fa-globe',
  phone,
  standalone = false,
}: {
  title: ComponentChildren;
  icon?: string;
  phone: boolean;
  standalone?: boolean;
}) {
  const cur = globalTab.value;
  const mobileHub = phone && !standalone;
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [bodyQuery, setBodyQuery] = useState('');
  const [allDrawerOpen, setAllDrawerOpen] = useState(false);
  const headerRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const [dockHost, setDockHost] = useState<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const activeRef = useRef(true);

  useEffect(() => {
    activeRef.current = true;
    return () => { activeRef.current = false; };
  }, []);

  const closeSearch = () => {
    setSearchOpen(false);
    setQuery('');
    setBodyQuery('');
  };

  useEffect(() => {
    setBodyQuery('');
  }, [query]);

  useEffect(() => {
    if (!mobileHub) {
      closeSearch();
      setAllDrawerOpen(false);
    }
  }, [mobileHub]);

  useEffect(() => {
    if (!searchOpen) return;
    requestAnimationFrame(() => inputRef.current?.focus());
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        closeSearch();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [searchOpen]);

  // 手机端底部悬浮二级胶囊：滑动让位（>12px 隐藏），停手 320ms 自动浮回
  useEffect(() => {
    const bodyEl = bodyRef.current;
    if (!mobileHub || !bodyEl) return;
    bodyEl.classList.remove('stm-l2-hidden');
    const lastTop = new WeakMap<EventTarget, number>();
    let accum = 0;
    let idleTimer: ReturnType<typeof setTimeout> | undefined;

    const onScroll = (e: Event) => {
      const target = e.target;
      if (!(target instanceof HTMLElement)) return;
      if (target.closest('.stm-resource-tabs, .stm-scope-tabs, .stm-gtabs-track')) return;
      const top = target.scrollTop;
      const prev = lastTop.get(target);
      lastTop.set(target, top);
      if (prev === undefined) return;
      const delta = Math.abs(top - prev);
      if (delta === 0) return;
      accum += delta;
      if (accum >= 12) {
        bodyEl.classList.add('stm-l2-hidden');
      }
      clearTimeout(idleTimer);
      idleTimer = setTimeout(() => {
        accum = 0;
        bodyEl.classList.remove('stm-l2-hidden');
      }, 320);
    };

    bodyEl.addEventListener('scroll', onScroll, { passive: true, capture: true });
    return () => {
      clearTimeout(idleTimer);
      bodyEl.classList.remove('stm-l2-hidden');
      bodyEl.removeEventListener('scroll', onScroll, true);
    };
  }, [mobileHub, cur]);

  const deep = !!query.trim() && bodyQuery === query;
  const search = useUnifiedSearch(query, deep, {
    active: mobileHub && searchOpen,
    syncRecent: true,
  });

  const handlePickHit = async (hit: Hit) => {
    try {
      if (await jumpToHit(hit, () => activeRef.current, '星航台') && activeRef.current) {
        closeSearch();
      }
    } catch {
      toast('warning', '未能打开这个结果，请刷新后重试。');
    }
  };

  return (
    <>
      <div ref={headerRef} class="stm-navb-head-wrap">
        {mobileHub && searchOpen ? (
          <header data-stn-part="titlebar" class="stn-titlebar stn-sheet-bar stm-navb-bar is-searching">
            <div data-stn-part="search-box" class="stm-navb-search-pill">
              <SearchGlassIcon />
              <SearchField
                inputRef={inputRef}
                type="text"
                class="stm-lib-search"
                placeholder="搜功能、角色、对话、预设/世界书条目、人设…"
                aria-label="全局搜索功能、角色、对话、预设、世界书、人设、正则或脚本"
                autocomplete="off"
                value={query}
                onSearch={setQuery}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.isComposing && e.keyCode !== 229 && search.groups[0]?.items[0]) {
                    e.preventDefault();
                    void handlePickHit(search.groups[0].items[0]);
                  }
                }}
              />
              {query && (
                <button
                  type="button"
                  data-stn-part="icon" class="stm-navb-search-clear"
                  aria-label="清空搜索"
                  onClick={() => {
                    setQuery('');
                    inputRef.current?.focus();
                  }}
                >
                  ×
                </button>
              )}
            </div>
            <button type="button" data-stn-action="text" class="stm-navb-search-cancel" onClick={closeSearch}>
              取消
            </button>
          </header>
        ) : (
          <TitleBar
            class={`stn-sheet-bar ${mobileHub ? 'stm-navb-bar' : ''}`.trim()}
            icon={icon}
            title={title}
            onClose={() => closeSheet()}
          >
            {mobileHub && (
              <div class="stm-navb-actions">
                <button
                  type="button"
                  class="stm-navb-icon-btn"
                  aria-label="全局搜索功能、角色、对话、预设或世界书"
                  title="全局搜索功能、角色、对话、预设、世界书、人设、正则或脚本"
                  onClick={() => {
                    setAllDrawerOpen(false);
                    setSearchOpen(true);
                  }}
                >
                  <SearchGlassIcon />
                </button>
                <button
                  type="button"
                  class={`stm-navb-icon-btn ${allDrawerOpen ? 'is-active' : ''}`}
                  aria-label="全部模块与页签管理"
                  aria-expanded={allDrawerOpen}
                  aria-haspopup="dialog"
                  title="查看全部模块或管理顶栏页签排序"
                  onClick={() => {
                    closeSearch();
                    setAllDrawerOpen((v) => !v);
                  }}
                >
                  <GridFourIcon size={16} />
                </button>
              </div>
            )}
          </TitleBar>
        )}
      </div>

      {mobileHub && searchOpen && (
        <GlobalSpotlightDropdown
          anchorEl={headerRef.current}
          query={query}
          cur={cur}
          groups={search.groups}
          selectedPreset={search.selectedPreset}
          deep={deep}
          onDeep={() => setBodyQuery(query)}
          detailsReady={search.detailsReady}
          detailsPending={search.detailsPending}
          booksPending={search.booksPending}
          detailsFailed={search.detailsFailed}
          booksFailed={search.booksFailed}
          onPickHit={(hit) => void handlePickHit(hit)}
          onPickRecentTab={(id) => {
            recordRecentModule(id);
            setGlobalTab(id);
            closeSearch();
          }}
          onClose={closeSearch}
        />
      )}

      {mobileHub && (
        <div class="stm-sheet-mobile-nav stm-navb-row2">
          <GlobalTabs
            hideAllTrigger
            drawerOpen={allDrawerOpen}
            onDrawerOpenChange={setAllDrawerOpen}
          />
        </div>
      )}
      <ThemeUndoHeaderSlot />
      <div class="stn-sheet-main">
        {!phone && !standalone && <GlobalTabs vertical />}
        <div
          ref={bodyRef}
          class={`stn-sheet-body ${mobileHub && (searchOpen || allDrawerOpen) ? 'stm-l2-suppressed' : ''}`.trim()}
        >
          <SheetDockHost.Provider value={dockHost}>
            <GlobalToolbox />
          </SheetDockHost.Provider>
        </div>
        <div class="stm-sheet-dock-host" ref={setDockHost} />
      </div>
    </>
  );
}
