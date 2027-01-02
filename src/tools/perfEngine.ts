import { nativePerfOn, perfAllowed } from './perfMode';
import { installRenderLimits } from './renderLimits';
/**
 * 星港 · 百楼防卡防烫加速引擎与第 0 楼美化样式驻留守护：
 * 1. 普通酒馆按需限制初次显示的楼层数、手机流式刷新频率，保留原生历史入口和设置；
 * 2. 第 0 楼 <style> 驻留守护：当长对话把第 0 楼开场白折叠卸载出 DOM 时，自动提取其中的全局 <style> 驻留 <head>，确保角色卡自带美化永不崩坏；
 * 3. 离屏楼层休眠：最新 8 楼保持全活跃，上方历史楼层启用 content-visibility:auto 渲染隔离与图片异步解码。
 */
import { installChatResume } from './chatResume';
import { applyOptions, installControls, syncCooling } from './perfControls';
import './perf.css';
import { hostWindow, virtualChat } from './hostPerf';
import { installReplyStart } from './replyStart';
import { installChatReading, readingChat, readingRevision } from './chatReading';
import { batch, computed, effect, signal } from '@preact/signals';
import { extractSafeStyleCss, partitionChatFloors } from '../core/readingTools';
import { shellActive } from '../ui/views';
import { ctx, peekSettings, saveSettings, settings, stModule } from '../st/st';

export interface PerfEngineConfig {
  enabled: boolean;
  floorWindow: boolean;
}

const FLOOR0_STYLE_ID = 'stm-floor0-style-anchor';
const HIBERNATE_STYLE_ID = 'stm-offscreen-hibernate-style';
export const perfEngineOn = signal<boolean>(true);
export const perfFloorWindowOn = signal<boolean>(true);

export const perfLoadLimitOn = signal(true);
export const perfStreamLimitOn = signal(true);
export const perfFirstStyleOn = signal(true);
const running = computed(() => perfAllowed.value && perfEngineOn.value);

function readPerfPreferences() {
  const s = peekSettings();
  batch(() => {
    nativePerfOn.value = s.perfNativeEnabled !== false;
    perfEngineOn.value = s.perfEngineEnabled !== false;
    perfFloorWindowOn.value = s.perfFloorWindowEnabled !== false;
    // Up to 3.7.5 the old window option controlled the initial limit.
    perfLoadLimitOn.value = s.perfLoadLimitEnabled ?? (s.perfFloorWindowEnabled !== false);
    perfStreamLimitOn.value = s.perfStreamLimitEnabled !== false;
    perfFirstStyleOn.value = s.perfFirstStyleEnabled !== false;
  });
}

let policyInstalled = false;
export function installPerfPolicy(): void {
  if (policyInstalled) return;
  const c = ctx();
  readPerfPreferences();
  const revision = signal(0);
  for (const event of [c.eventTypes?.APP_READY, c.eventTypes?.SETTINGS_LOADED_AFTER]) {
    if (event) c.eventSource?.on(event, () => batch(() => {
      readPerfPreferences();
      revision.value++;
    }));
  }
  effect(() => {
    void revision.value;
    if (!running.value || hostWindow()) return;
    const pu = ctx().powerUserSettings;
    if (!pu || typeof pu !== 'object') return;
    return installRenderLimits(pu, { load: perfLoadLimitOn.value, stream: perfStreamLimitOn.value }, isMobileScreen, hostWindow);
  });
  policyInstalled = true;
}

export function setPerfLoadLimitEnabled(on: boolean) {
  settings().perfLoadLimitEnabled = on;
  perfLoadLimitOn.value = on;
  saveSettings();
}

export function setPerfStreamLimitEnabled(on: boolean) {
  settings().perfStreamLimitEnabled = on;
  perfStreamLimitOn.value = on;
  saveSettings();
}

export function setPerfFirstStyleEnabled(on: boolean) {
  settings().perfFirstStyleEnabled = on;
  perfFirstStyleOn.value = on;
  if (!on) { removeFloorZeroAnchor(); cachedFloorZeroCss = ''; }
  else schedulePerfSync();
  saveSettings();
}

let cachedChatKey = '';
let cachedFloorZeroCss = '';
let installed = false;
let syncTimer: number | null = null;

function isMobileScreen(): boolean {
  return typeof window.matchMedia === 'function'
    ? window.matchMedia('(max-width: 1000px), (pointer: coarse)').matches
    : (window.innerWidth || 1280) <= 1000;
}

function currentChatIdentity(): string {
  try {
    const c = ctx();
    const chatId = c.getCurrentChatId?.() || c.chatId || '';
    const entity = c.groupId ? 'group:' + c.groupId : 'character:' + (c.characterId ?? '');
    return `${entity}::${chatId}`;
  } catch {
    return '';
  }
}

function ensureHibernateCss(): void {
  let el = document.getElementById(HIBERNATE_STYLE_ID) as HTMLStyleElement | null;
  if (!el) {
    el = document.createElement('style');
    el.id = HIBERNATE_STYLE_ID;
    document.head.appendChild(el);
  }
  el.textContent = `
#chat > .mes.stm-mes-hibernate:not(.last_mes):not(.selected):not(:focus-within):not(:has(.extraMesButtons.visible)) {
  flex-shrink: 0;
  content-visibility: auto;
  contain-intrinsic-height: auto var(--stm-floor-h, var(--stm-default-floor-h, 260px));
}
@keyframes stm-catalog-flash {
  0% { box-shadow: 0 0 0 3px color-mix(in srgb, var(--stnd-accent, #5b8def) 72%, transparent); }
  100% { box-shadow: 0 0 0 0 transparent; }
}
#chat .mes.stm-catalog-target {
  animation: stm-catalog-flash 1.6s ease-out;
}
`;
}

function removeFloorZeroAnchor(): void {
  document.getElementById(FLOOR0_STYLE_ID)?.remove();
}

function syncFloorZeroStyleGuard(mesNodes: HTMLElement[]): void {
  if (!perfFirstStyleOn.peek()) {
    removeFloorZeroAnchor();
    return;
  }

  const chatKey = currentChatIdentity();
  if (chatKey !== cachedChatKey) {
    cachedChatKey = chatKey;
    cachedFloorZeroCss = '';
  }

  if (!mesNodes.length) {
    removeFloorZeroAnchor();
    return;
  }

  const mesZero = mesNodes.find((n) => n.getAttribute('mesid') === '0') ?? null;
  if (mesZero) {
    const styleTags = Array.from(mesZero.querySelectorAll('style'));
    if (styleTags.length > 0) {
      const joined = styleTags
        .map((s) => String(s.textContent || '').replace(/<\/style/gi, '').trim())
        .filter(Boolean)
        .join('\n\n');
      if (joined) cachedFloorZeroCss = joined;
    }
    removeFloorZeroAnchor();
    return;
  }

  let cssToPin = cachedFloorZeroCss;
  if (!cssToPin) {
    try {
      const rawZero = ctx()?.chat?.[0]?.mes;
      if (typeof rawZero === 'string' && rawZero) {
        cssToPin = extractSafeStyleCss(rawZero);
        if (cssToPin) cachedFloorZeroCss = cssToPin;
      }
    } catch { /* ignore */ }
  }

  if (!cssToPin) {
    removeFloorZeroAnchor();
    return;
  }

  let anchor = document.getElementById(FLOOR0_STYLE_ID) as HTMLStyleElement | null;
  if (!anchor) {
    anchor = document.createElement('style');
    anchor.id = FLOOR0_STYLE_ID;
    document.head.appendChild(anchor);
  }
  if (anchor.textContent !== cssToPin) {
    anchor.textContent = cssToPin;
  }
}

const asyncImages = new WeakSet<HTMLImageElement>();
function releaseFloor(m: HTMLElement) {
  m.classList.remove('stm-mes-hibernate');
  m.style.removeProperty('--stm-floor-h');
  for (const img of m.querySelectorAll<HTMLImageElement>('img[decoding]')) {
    if (asyncImages.delete(img) && img.decoding === 'async') img.removeAttribute('decoding');
  }
}

function syncOffscreenHibernation(mesNodes: HTMLElement[]): void {
  const sleeping = 'stm-mes-hibernate';
  const { hibernate, awake } = perfEngineOn.value && perfFloorWindowOn.value
    ? partitionChatFloors(mesNodes, 8, isMobileScreen() ? 9 : 12)
    : { hibernate: [], awake: mesNodes };
  // 批量读完再写。宿主已管理可见性的楼层不能把宿主占位当作实高。
  const entering: [HTMLElement, number][] = [];
  for (const m of hibernate) {
    if (m.classList.contains(sleeping)) continue;
    const style = getComputedStyle(m);
    if (style.contentVisibility === 'auto' || style.contentVisibility === 'hidden') continue;
    // 固有尺寸只替代内容盒。保留亚像素，避免数百层累计舍入误差。
    const height = m.getBoundingClientRect().height;
    if (!height) continue;
    const content = height - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom)
      - parseFloat(style.borderTopWidth) - parseFloat(style.borderBottomWidth);
    entering.push([m, Math.max(0, content)]);
  }
  for (const m of awake) {
    if (m.classList.contains(sleeping)) releaseFloor(m);
  }
  if (!perfEngineOn.value) return;
  for (const [m, h] of entering) {
    m.style.setProperty('--stm-floor-h', `${h}px`);
    m.classList.add(sleeping);
    for (const img of Array.from(m.querySelectorAll<HTMLImageElement>('img:not([decoding])'))) {
      asyncImages.add(img);
      img.decoding = 'async';
    }
  }
}

let deferredSync = false;
function runPerfSync(): void {
  if (!running.peek()) return;
  const chat = document.getElementById('chat');
  if (!chat) return;
  const floors = Array.from(chat.querySelectorAll<HTMLElement>(':scope > .mes'));
  syncFloorZeroStyleGuard(floors);
  syncCooling(floors);
  // A hidden viewport can report zero or temporary heights. Sample when visible.
  deferredSync = document.hidden;
  if (!deferredSync && !virtualChat()) syncOffscreenHibernation(floors);
}

function schedulePerfSync(): void {
  if (!running.peek() || syncTimer) return;
  syncTimer = window.setTimeout(() => {
    syncTimer = null;
    if (readingChat()) { schedulePerfSync(); return; }
    runPerfSync();
  }, 160);
}

export function setPerfEngineEnabled(on: boolean): void {
  perfEngineOn.value = on;
  const s = settings();
  s.perfEngineEnabled = on;
  saveSettings();
}

export function setPerfFloorWindowEnabled(on: boolean): void {
  perfFloorWindowOn.value = on;
  const s = settings();
  s.perfLoadLimitEnabled ??= perfLoadLimitOn.peek();
  s.perfFloorWindowEnabled = on;
  saveSettings();
  runPerfSync();
}

/**
 * 当大头立绘/全画幅模式切换或异步从 IndexedDB 恢复后，旧的离屏固有高度（--stm-floor-h = 180~260px）
 * 会与真实画幅高度（520~820px）产生数百像素落差，导致上下滑动穿越视口时猛烈跳位。
 * 调用此函数可在保持底部阅读锚点不跳的前提下作废旧高度缓存，并在下一帧按新几何重新采样。
 */
export function invalidatePerfFloorHeights(defaultFloorHeight = 260): void {
  if (!shellActive.peek() || !running.peek() || !perfFloorWindowOn.peek() || virtualChat()) return;
  const chat = document.getElementById('chat');
  if (!chat) return;
  const clamped = Math.max(160, Math.min(1200, Math.round(defaultFloorHeight || 260)));
  const revision = readingRevision();
  const chatKey = currentChatIdentity();
  const distFromBottom = chat.scrollHeight - chat.scrollTop - chat.clientHeight;
  const stickBottom = distFromBottom <= 120 && !readingChat();
  chat.style.setProperty('--stm-default-floor-h', `${clamped}px`);
  for (const m of Array.from(chat.querySelectorAll<HTMLElement>(':scope > .mes'))) {
    releaseFloor(m);
  }
  if (typeof window.requestAnimationFrame === 'function') {
    window.requestAnimationFrame(() => {
      if (!shellActive.peek() || !running.peek() || !chat.isConnected || chatKey !== currentChatIdentity()) return;
      if (readingChat()) { schedulePerfSync(); return; }
      if (stickBottom && revision === readingRevision()) {
        chat.scrollTop = Math.max(0, chat.scrollHeight - chat.clientHeight - distFromBottom);
      }
      runPerfSync();
    });
  } else {
    schedulePerfSync();
  }
}

let jumpRevision = 0;

/** 剧情目录、星绘和用量明细共用。TT 托管时由宿主挂载并居中，普通酒馆逐页展开历史。 */
export async function jumpToChatFloor(targetMesId: number): Promise<boolean> {
  const revision = ++jumpRevision;
  const chat = document.getElementById('chat');
  if (!chat || !Number.isSafeInteger(targetMesId) || targetMesId < 0) return false;
  const key = currentChatIdentity();
  const current = () => revision === jumpRevision && chat === document.getElementById('chat') && key === currentChatIdentity();

  // TT 2.5.1 的 chatSurface API 只报告托管状态，跳转和当前视图判断由 /script.js 导出。
  const managed = virtualChat();
  const message = managed && ctx().chat[targetMesId];
  const tt = managed ? await stModule('/script.js') : null;
  if (!current()) return false;
  const native = typeof tt?.jumpBoundedChatSurfaceToMessage === 'function' && tt.isBoundedChatSurfaceView?.() !== false;
  if (native) {
    // 过期或越界的下标可能让宿主整段虚拟列表停止工作。
    if (!message || ctx().chat[targetMesId] !== message) return false;
    try {
      await tt.jumpBoundedChatSurfaceToMessage(targetMesId);
    } catch (error) {
      console.warn('[StarPort] TT 无法跳转到目标楼层', error);
      return false;
    }
  }

  const selector = `${native ? '' : ':scope > '}.mes[mesid="${targetMesId}"]`;
  const deadline = Date.now() + 1000;
  let guard = 0;
  while (current()) {
    if (native && ctx().chat[targetMesId] !== message) return false;
    const found = chat.querySelector<HTMLElement>(selector);
    if (found) {
      if (found.classList.contains('stm-mes-hibernate')) releaseFloor(found);
      if (!native) found.scrollIntoView({ behavior: 'smooth', block: 'center' });
      found.classList.remove('stm-catalog-target');
      void found.offsetWidth;
      found.classList.add('stm-catalog-target');
      return true;
    }
    if (native) {
      if (Date.now() >= deadline) return false;
      await new Promise((r) => setTimeout(r, 32));
      continue;
    }
    if (++guard > 25) break;
    const firstMes = chat.querySelector<HTMLElement>(':scope > .mes');
    const firstId = firstMes ? Number(firstMes.getAttribute('mesid')) : 0;
    if (!Number.isFinite(firstId) || firstId <= 0 || targetMesId > firstId) break;

    const showMoreBtn = chat.querySelector<HTMLElement>(':scope > #show_more_messages');
    const coreMod = await stModule('/script.js');
    if (!current()) return false;
    if (typeof coreMod?.showMoreMessages === 'function') {
      await coreMod.showMoreMessages();
    } else if (showMoreBtn) {
      showMoreBtn.click();
      await new Promise((r) => setTimeout(r, 80));
    } else {
      break;
    }
  }
  return false;
}

export function installPerfEngine(): void {
  if (installed) return;
  const chat = document.getElementById('chat');
  if (!chat) {
    setTimeout(installPerfEngine, 900);
    return;
  }
  installed = true;

  installPerfPolicy();
  const { eventSource, eventTypes } = ctx();
  eventSource.on(eventTypes.CHAT_CHANGED, () => { jumpRevision++; });
  installChatReading(chat);
  const cancelResume = virtualChat() ? undefined : installChatResume(chat, currentChatIdentity, () => running.peek() && isMobileScreen());
  if (cancelResume) installReplyStart(chat, currentChatIdentity, cancelResume);
  ensureHibernateCss();
  installControls(false, currentChatIdentity, schedulePerfSync);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && deferredSync) schedulePerfSync();
  });

  const observer = new MutationObserver((records) => {
    const relevant = (node: Node) => node instanceof Element && node.matches('.mes, #show_more_messages');
    if (records.some(r => Array.from(r.addedNodes).some(relevant) || Array.from(r.removedNodes).some(relevant))) {
      schedulePerfSync();
    }
  });
  // If both layouts are optimized, switching back to native leaves the
  // engine running. Discard portrait measurements without scrolling the host.
  let wasShell = shellActive.peek();
  shellActive.subscribe(on => {
    if (wasShell && !on && running.peek() && !virtualChat()) {
      chat.style.removeProperty('--stm-default-floor-h');
      for (const m of chat.querySelectorAll<HTMLElement>(':scope > .mes.stm-mes-hibernate')) releaseFloor(m);
      schedulePerfSync();
    }
    wasShell = on;
  });
  let wasActive = false;
  running.subscribe(on => {
    if (on) {
      wasActive = true;
      applyOptions(perfEngineOn.peek());
      observer.observe(chat, { childList: true });
      schedulePerfSync();
    } else if (wasActive) {
      observer.disconnect();
      cancelResume?.();
      if (syncTimer) clearTimeout(syncTimer);
      syncTimer = null;
      applyOptions(false);
      syncCooling([]);
      deferredSync = false;
      removeFloorZeroAnchor();
      cachedFloorZeroCss = '';
      chat.style.removeProperty('--stm-default-floor-h');
      for (const m of chat.querySelectorAll<HTMLElement>(':scope > .mes.stm-mes-hibernate')) releaseFloor(m);
    }
  });
}
