/**
 * 星港 · 零 Token 楼层剧情目录、书签与轻触纯享全屏阅读控制器
 */
import { signal } from '@preact/signals';
import { useEffect, useMemo, useState } from 'preact/hooks';
import {
  buildFloorCatalogEntries,
  isSafePureReadingTapTarget,
  type RawChatFloorLike,
} from '../core/readingTools';
import { ctx, saveSettings, settings, toast } from '../st/st';
import { jumpToChatFloor } from '../tools/perfEngine';

const BOOKMARK_META_KEY = 'stm_bookmarks';
const PURE_STYLE_ID = 'stm-pure-reading-style';

export const floorCatalogOpen = signal<boolean>(false);
export const tapPureReadingOn = signal<boolean>(false);
export const pureReadingActive = signal<boolean>(false);
export const bookmarksTick = signal<number>(0);

export function openFloorCatalog(): void {
  floorCatalogOpen.value = true;
}

export function closeFloorCatalog(): void {
  floorCatalogOpen.value = false;
}

export function setTapPureReadingEnabled(on: boolean): void {
  tapPureReadingOn.value = on;
  const s = settings();
  s.tapPureReading = on;
  saveSettings();
  if (!on) exitPureReading();
}

export function exitPureReading(): void {
  pureReadingActive.value = false;
  document.body.classList.remove('stn-pure-reading');
}

function setPureReading(next: boolean): void {
  pureReadingActive.value = next;
  document.body.classList.toggle('stn-pure-reading', next);
}

function ensurePureReadingCss(): void {
  let el = document.getElementById(PURE_STYLE_ID) as HTMLStyleElement | null;
  if (!el) {
    el = document.createElement('style');
    el.id = PURE_STYLE_ID;
    document.head.appendChild(el);
  }
  el.textContent = `
/* 纯 GPU 合成层平滑收起顶栏与底栏（不改 #sheld/#chat 宽度，0 像素重排跳字） */
body.stn-pure-reading .stn-nav,
body.stn-pure-reading #top-bar,
body.stn-pure-reading #top-settings-holder {
  opacity: 0 !important;
  transform: translate3d(0, -100%, 0) !important;
  pointer-events: none !important;
  transition: opacity 0.22s ease, transform 0.24s cubic-bezier(0.22, 1, 0.36, 1) !important;
}
body.stn-pure-reading #form_sheld {
  opacity: 0 !important;
  transform: translate3d(0, 100%, 0) !important;
  pointer-events: none !important;
  transition: opacity 0.22s ease, transform 0.24s cubic-bezier(0.22, 1, 0.36, 1) !important;
}
body.stn-pure-reading:not(.stn-compact) .stn-left {
  opacity: 0 !important;
  pointer-events: none !important;
  transition: opacity 0.22s ease !important;
}
.stm-pure-exit-pill {
  position: fixed;
  top: max(10px, env(safe-area-inset-top, 10px));
  right: 12px;
  z-index: 9990;
  height: 28px;
  padding: 0 11px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  background: rgba(14, 18, 28, 0.36);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  color: #f2f4f8;
  font-size: 12px;
  cursor: pointer;
  opacity: 0.34;
  transition: opacity 0.18s ease, background 0.18s ease;
}
.stm-pure-exit-pill:hover {
  opacity: 0.92;
  background: rgba(14, 18, 28, 0.68);
}

/* 楼层剧情目录侧抽屉 / 居中浮窗 */
.stm-catalog-backdrop {
  position: fixed;
  inset: 0;
  z-index: 9980;
  background: rgba(8, 10, 16, 0.46);
  backdrop-filter: blur(4px);
  -webkit-backdrop-filter: blur(4px);
  display: flex;
  justify-content: flex-end;
}
.stm-catalog-sheet {
  width: min(420px, 94vw);
  height: 100%;
  background: var(--stnd-bg1, var(--SmartThemeBlurTintColor, #1a1d26));
  color: var(--stnd-text1, var(--SmartThemeBodyColor, #eceef4));
  border-left: 1px solid var(--stnd-hairline, rgba(255, 255, 255, 0.12));
  box-shadow: -12px 0 38px rgba(0, 0, 0, 0.38);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
.stm-catalog-head {
  padding: 14px 16px 10px;
  border-bottom: 1px solid var(--stnd-hairline, rgba(255, 255, 255, 0.1));
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.stm-catalog-title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.stm-catalog-title-row b {
  font-size: 15px;
  display: flex;
  align-items: center;
  gap: 7px;
}
.stm-catalog-list {
  flex: 1 1 auto;
  overflow-y: auto;
  padding: 10px 12px 18px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.stm-catalog-item {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px;
  padding: 9px 11px;
  border-radius: 10px;
  background: var(--stnd-bg2, rgba(255, 255, 255, 0.04));
  border: 1px solid transparent;
  transition: background 0.14s ease, border-color 0.14s ease;
}
.stm-catalog-item:hover {
  border-color: var(--stnd-hairline, rgba(255, 255, 255, 0.16));
  background: var(--stnd-bg2-hover, rgba(255, 255, 255, 0.07));
}
.stm-catalog-item.is-bookmarked {
  border-color: color-mix(in srgb, var(--stnd-accent, #5b8def) 40%, transparent);
}
.stm-catalog-jump {
  flex: 1 1 auto;
  min-width: 0;
  border: 0;
  padding: 0;
  background: transparent;
  color: inherit;
  text-align: left;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 3px;
}
.stm-catalog-meta {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 11.5px;
  opacity: 0.72;
}
.stm-catalog-floor-tag {
  font-variant-numeric: tabular-nums;
  font-weight: 600;
  padding: 1px 6px;
  border-radius: 999px;
  background: rgba(128, 140, 170, 0.16);
}
.stm-catalog-heading-badge {
  color: var(--stnd-accent, #6b9eff);
  font-weight: 600;
}
.stm-catalog-text {
  font-size: 13.5px;
  line-height: 1.42;
  font-weight: 500;
  overflow-wrap: anywhere;
}
.stm-catalog-acts {
  display: flex;
  align-items: center;
  gap: 2px;
  flex: none;
}
.stm-catalog-star {
  border: 0;
  background: transparent;
  color: inherit;
  width: 28px;
  height: 28px;
  border-radius: 8px;
  cursor: pointer;
  opacity: 0.55;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.stm-catalog-star:hover,
.stm-catalog-star.on {
  opacity: 1;
  color: #f5b942;
}
`;
}

function readBookmarks(): Record<string, string> {
  try {
    const raw = ctx()?.chatMetadata?.[BOOKMARK_META_KEY];
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
    const out: Record<string, string> = {};
    for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
      if (Number.isInteger(Number(k)) && Number(k) >= 0) {
        out[k] = typeof v === 'string' ? v.trim().slice(0, 40) : '';
      }
    }
    return out;
  } catch {
    return {};
  }
}

function writeBookmarks(next: Record<string, string>): void {
  try {
    const c = ctx();
    if (!c.chatMetadata || typeof c.chatMetadata !== 'object') c.chatMetadata = {};
    if (Object.keys(next).length === 0) {
      delete c.chatMetadata[BOOKMARK_META_KEY];
    } else {
      c.chatMetadata[BOOKMARK_META_KEY] = { ...next };
    }
    if (typeof c.saveMetadataDebounced === 'function') c.saveMetadataDebounced();
    else void c.saveMetadata?.();
    bookmarksTick.value++;
  } catch { /* ignore */ }
}

let tapInstalled = false;
export function installReadingExperience(): void {
  if (tapInstalled) return;
  tapInstalled = true;
  tapPureReadingOn.value = Boolean(settings().tapPureReading);
  ensurePureReadingCss();

  let downState: { x: number; y: number; t: number; btn: number } | null = null;
  document.addEventListener('pointerdown', (e) => {
    if (e.isPrimary === false) { downState = null; return; }
    downState = { x: e.clientX, y: e.clientY, t: Date.now(), btn: e.button ?? 0 };
  }, { capture: true, passive: true });

  document.addEventListener('click', (e) => {
    if (!tapPureReadingOn.value || floorCatalogOpen.value) { downState = null; return; }
    if (document.body.classList.contains('stn-home')) { downState = null; return; }
    const c = ctx();
    if ((c.characterId === undefined || c.characterId === null) && !c.groupId) { downState = null; return; }

    const gesture = downState
      ? { dx: e.clientX - downState.x, dy: e.clientY - downState.y, durationMs: Date.now() - downState.t, button: e.button ?? downState.btn }
      : { dx: 0, dy: 0, durationMs: 80, button: e.button ?? 0 };
    downState = null;

    let sel = '';
    try { sel = String(window.getSelection?.()?.toString() || ''); } catch { /* ignore */ }
    if (isSafePureReadingTapTarget(e.target as Element | null, gesture, sel)) {
      setPureReading(!pureReadingActive.value);
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (floorCatalogOpen.value) closeFloorCatalog();
      else if (pureReadingActive.value) exitPureReading();
    }
  });
}

export function PureReadingHost() {
  const active = pureReadingActive.value;
  const open = floorCatalogOpen.value;
  return (
    <>
      {active && (
        <button
          type="button"
          class="stm-pure-exit-pill"
          title="退出纯享全屏阅读（也可轻点正文空白处或按 Esc）"
          onClick={exitPureReading}
        >
          ✦ 退出纯享
        </button>
      )}
      {open && <FloorCatalogModal />}
    </>
  );
}

function FloorCatalogModal() {
  void bookmarksTick.value;
  const [filter, setFilter] = useState<'ai' | 'all' | 'bookmarked'>('ai');
  const [query, setQuery] = useState('');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [noteDraft, setNoteDraft] = useState('');

  const bookmarks = readBookmarks();
  const chatArr: RawChatFloorLike[] = (() => {
    try { return Array.isArray(ctx()?.chat) ? ctx().chat : []; } catch { return []; }
  })();

  const data = useMemo(
    () => buildFloorCatalogEntries(chatArr, { bookmarks, filter, query }),
    [chatArr.length, bookmarksTick.value, filter, query],
  );

  useEffect(() => {
    const firstVisible = document.querySelector<HTMLElement>('#chat > .mes:last-of-type');
    void firstVisible;
  }, []);

  const toggleStar = (mesId: number) => {
    const next = { ...readBookmarks() };
    const k = String(mesId);
    if (k in next) {
      delete next[k];
      if (editingId === mesId) setEditingId(null);
    } else {
      next[k] = '';
    }
    writeBookmarks(next);
  };

  const saveNote = (mesId: number) => {
    const next = { ...readBookmarks(), [String(mesId)]: noteDraft.trim().slice(0, 40) };
    writeBookmarks(next);
    setEditingId(null);
    toast('success', `已保存 #${mesId} 楼书签备注`);
  };

  const onJump = async (mesId: number) => {
    closeFloorCatalog();
    const ok = await jumpToChatFloor(mesId);
    if (!ok) toast('warning', `未能定位到第 #${mesId} 楼`);
  };

  return (
    <div class="stm-catalog-backdrop stn-scope" onClick={closeFloorCatalog}>
      <aside class="stm-catalog-sheet" role="dialog" aria-label="楼层剧情目录与书签" onClick={(e) => e.stopPropagation()}>
        <div class="stm-catalog-head">
          <div class="stm-catalog-title-row">
            <b><i class="fa-solid fa-list-ul" aria-hidden="true" /> 楼层剧情目录与书签</b>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <button
                type="button"
                class={`stm-pill ${tapPureReadingOn.value ? 'active' : ''}`}
                title="开启后，轻点聊天正文空白处即可平滑隐去顶栏和输入栏纯享看文"
                onClick={() => setTapPureReadingEnabled(!tapPureReadingOn.value)}
              >
                轻触纯享：{tapPureReadingOn.value ? '开' : '关'}
              </button>
              <button type="button" class="stn-icon-btn" aria-label="关闭目录" onClick={closeFloorCatalog}>
                <i class="fa-solid fa-xmark" />
              </button>
            </div>
          </div>

          <input
            type="search"
            class="text_pole"
            placeholder="搜索楼层号 (#12)、场景头或台词关键词…"
            value={query}
            onInput={(e) => setQuery((e.currentTarget as HTMLInputElement).value)}
          />

          <div class="stm-folder-pills">
            <button type="button" class={`stm-pill ${filter === 'ai' ? 'active' : ''}`} onClick={() => setFilter('ai')}>
              仅剧情 ({data.aiCount})
            </button>
            <button type="button" class={`stm-pill ${filter === 'all' ? 'active' : ''}`} onClick={() => setFilter('all')}>
              全部 ({data.totalCount})
            </button>
            <button type="button" class={`stm-pill ${filter === 'bookmarked' ? 'active' : ''}`} onClick={() => setFilter('bookmarked')}>
              ★ 书签 ({data.bookmarkCount})
            </button>
          </div>
        </div>

        <div class="stm-catalog-list">
          {data.items.length === 0 ? (
            <small class="stn-muted" style={{ padding: '18px 8px', textAlign: 'center' }}>
              {filter === 'bookmarked' ? '还没有收藏书签，点右侧星标即可标记关键剧情楼层。' : '没有匹配的楼层记录。'}
            </small>
          ) : data.items.map((it) => (
            <div key={it.mesId} class={`stm-catalog-item ${it.bookmarked ? 'is-bookmarked' : ''}`}>
              <button type="button" class="stm-catalog-jump" onClick={() => void onJump(it.mesId)}>
                <div class="stm-catalog-meta">
                  <span class="stm-catalog-floor-tag">#{it.mesId}</span>
                  <span>{it.name}</span>
                  {it.hasHeading && <span class="stm-catalog-heading-badge">章节/场景</span>}
                </div>
                <div class="stm-catalog-text">{it.displayTitle}</div>
              </button>

              <div class="stm-catalog-acts">
                {it.bookmarked && (
                  <button
                    type="button"
                    class="stm-catalog-star"
                    title="编辑书签备注"
                    onClick={() => {
                      setEditingId(editingId === it.mesId ? null : it.mesId);
                      setNoteDraft(it.bookmarkNote || it.autoTitle);
                    }}
                  >
                    <i class="fa-solid fa-pen" style={{ fontSize: '11px' }} />
                  </button>
                )}
                <button
                  type="button"
                  class={`stm-catalog-star ${it.bookmarked ? 'on' : ''}`}
                  title={it.bookmarked ? '取消书签' : '加入书签'}
                  onClick={() => toggleStar(it.mesId)}
                >
                  <i class={it.bookmarked ? 'fa-solid fa-star' : 'fa-regular fa-star'} />
                </button>
              </div>

              {editingId === it.mesId && (
                <div style={{ width: '100%', marginTop: '6px', display: 'flex', gap: '6px' }} onClick={(e) => e.stopPropagation()}>
                  <input
                    class="text_pole"
                    type="text"
                    maxLength={40}
                    placeholder="输入书签备注名…"
                    value={noteDraft}
                    onInput={(e) => setNoteDraft((e.currentTarget as HTMLInputElement).value)}
                  />
                  <button type="button" class="stn-btn stn-btn-small stn-btn-primary" onClick={() => saveNote(it.mesId)}>保存</button>
                </div>
              )}
            </div>
          ))}
        </div>
      </aside>
    </div>
  );
}
