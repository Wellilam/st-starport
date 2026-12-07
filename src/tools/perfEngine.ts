/**
 * 星港 · 百楼防卡防烫加速引擎与第 0 楼美化样式驻留守护：
 * 1. 动态楼层窗口：分端守护长对话 DOM 数量（手机 28 楼 / 电脑 64 楼），将顶部英文 #show_more_messages 升级为直观中文横条；
 * 2. 第 0 楼 <style> 驻留守护：当长对话把第 0 楼开场白折叠卸载出 DOM 时，自动提取其中的全局 <style> 驻留 <head>，确保角色卡自带美化永不崩坏；
 * 3. 离屏楼层休眠与手机温和限帧：最新 8 楼保持全活跃，上方历史楼层启用 content-visibility:auto 渲染隔离与图片异步解码；手机端流式重排限帧 15fps 防发烫。
 */
import { signal } from '@preact/signals';
import { extractSafeStyleCss, partitionChatFloors } from '../core/readingTools';
import { ctx, saveSettings, settings, stModule } from '../st/st';

export interface PerfEngineConfig {
  enabled: boolean;
  floorWindow: boolean;
}

const FLOOR0_STYLE_ID = 'stm-floor0-style-anchor';
const HIBERNATE_STYLE_ID = 'stm-offscreen-hibernate-style';
const MOBILE_KEEP_FLOORS = 28;
const DESKTOP_KEEP_FLOORS = 64;
const MOBILE_STREAMING_FPS = 15;

export const perfEngineOn = signal<boolean>(true);
export const perfFloorWindowOn = signal<boolean>(true);

let savedHostTruncation: number | null = null;
let savedHostStreamingFps: number | null = null;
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
    const chatId = c.chatId ?? c.getCurrentChatId?.() ?? '';
    const entity = c.groupId || c.characterId || '';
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
  content-visibility: auto;
  contain-intrinsic-size: auto var(--stm-floor-h, var(--stm-default-floor-h, 260px));
}
@keyframes stm-catalog-flash {
  0% { box-shadow: 0 0 0 3px color-mix(in srgb, var(--stnd-accent, #5b8def) 72%, transparent); }
  100% { box-shadow: 0 0 0 0 transparent; }
}
#chat > .mes.stm-catalog-target {
  animation: stm-catalog-flash 1.6s ease-out;
}
`;
}

function removeFloorZeroAnchor(): void {
  document.getElementById(FLOOR0_STYLE_ID)?.remove();
}

function syncFloorZeroStyleGuard(chatEl: HTMLElement): void {
  if (!perfEngineOn.value) {
    removeFloorZeroAnchor();
    return;
  }

  const chatKey = currentChatIdentity();
  if (chatKey !== cachedChatKey) {
    cachedChatKey = chatKey;
    cachedFloorZeroCss = '';
  }

  const mesNodes = Array.from(chatEl.querySelectorAll<HTMLElement>(':scope > .mes'));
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

function syncHostPerfParams(): void {
  try {
    const pu = ctx()?.powerUserSettings;
    if (!pu || typeof pu !== 'object') return;
    const mobile = isMobileScreen();
    const wantWindow = perfEngineOn.value && perfFloorWindowOn.value;
    const targetKeep = mobile ? MOBILE_KEEP_FLOORS : DESKTOP_KEEP_FLOORS;

    if (wantWindow) {
      if (savedHostTruncation === null && typeof pu.chat_truncation === 'number') {
        savedHostTruncation = pu.chat_truncation;
      }
      if (typeof pu.chat_truncation !== 'number' || pu.chat_truncation === 0 || pu.chat_truncation > targetKeep) {
        pu.chat_truncation = targetKeep;
      }
    } else if (savedHostTruncation !== null) {
      pu.chat_truncation = savedHostTruncation;
      savedHostTruncation = null;
    }

    if (perfEngineOn.value && mobile) {
      const curFps = Number(pu.streaming_fps);
      if (Number.isFinite(curFps) && curFps > MOBILE_STREAMING_FPS) {
        if (savedHostStreamingFps === null) savedHostStreamingFps = curFps;
        pu.streaming_fps = MOBILE_STREAMING_FPS;
      }
    } else if (savedHostStreamingFps !== null) {
      pu.streaming_fps = savedHostStreamingFps;
      savedHostStreamingFps = null;
    }
  } catch { /* ignore */ }
}

function syncOffscreenHibernation(chatEl: HTMLElement): void {
  const mesNodes = Array.from(chatEl.querySelectorAll<HTMLElement>(':scope > .mes'));
  if (!perfEngineOn.value) {
    for (const m of mesNodes) m.classList.remove('stm-mes-hibernate');
    return;
  }

  const { hibernate, awake } = partitionChatFloors(mesNodes, 8, 12);
  for (const m of awake) {
    m.classList.remove('stm-mes-hibernate');
  }
  for (const m of hibernate) {
    if (!m.classList.contains('stm-mes-hibernate')) {
      const h = Math.round(m.offsetHeight || 0);
      if (h >= 44) m.style.setProperty('--stm-floor-h', `${h}px`);
    }
    m.classList.add('stm-mes-hibernate');
    for (const img of Array.from(m.querySelectorAll<HTMLImageElement>('img:not([decoding])'))) {
      img.decoding = 'async';
    }
  }

  // 友好中文化顶部 #show_more_messages 横条
  const showMore = chatEl.querySelector<HTMLElement>(':scope > #show_more_messages');
  if (showMore && mesNodes.length > 0) {
    const firstId = Number(mesNodes[0].getAttribute('mesid'));
    if (Number.isFinite(firstId) && firstId > 0) {
      const nextText = `↑ 展开更早对话（上方还有 ${firstId} 楼已折叠防卡顿）`;
      if (showMore.textContent !== nextText) {
        showMore.textContent = nextText;
      }
    }
  }
}

function runPerfSync(): void {
  syncHostPerfParams();
  const chat = document.getElementById('chat');
  if (!chat) return;
  syncFloorZeroStyleGuard(chat);
  syncOffscreenHibernation(chat);
}

function schedulePerfSync(): void {
  if (syncTimer) return;
  syncTimer = window.setTimeout(() => {
    syncTimer = null;
    runPerfSync();
  }, 160);
}

export function setPerfEngineEnabled(on: boolean): void {
  perfEngineOn.value = on;
  const s = settings();
  s.perfEngineEnabled = on;
  saveSettings();
  runPerfSync();
}

export function setPerfFloorWindowEnabled(on: boolean): void {
  perfFloorWindowOn.value = on;
  const s = settings();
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
  const chat = document.getElementById('chat');
  if (!chat) return;
  const clamped = Math.max(160, Math.min(1200, Math.round(defaultFloorHeight || 260)));
  chat.style.setProperty('--stm-default-floor-h', `${clamped}px`);
  const distFromBottom = chat.scrollHeight - chat.scrollTop - chat.clientHeight;
  const stickBottom = distFromBottom <= 120;
  for (const m of Array.from(chat.querySelectorAll<HTMLElement>(':scope > .mes'))) {
    m.style.removeProperty('--stm-floor-h');
    m.classList.remove('stm-mes-hibernate');
  }
  if (typeof window.requestAnimationFrame === 'function') {
    window.requestAnimationFrame(() => {
      if (stickBottom) {
        chat.scrollTop = Math.max(0, chat.scrollHeight - chat.clientHeight - distFromBottom);
      }
      runPerfSync();
    });
  } else {
    schedulePerfSync();
  }
}

/**
 * 供「楼层剧情目录」跳楼调用：若目标楼层在折叠区外，自动分步展开历史楼层再平滑定位高亮。
 */
export async function jumpToChatFloor(targetMesId: number): Promise<boolean> {
  const chat = document.getElementById('chat');
  if (!chat) return false;

  let guard = 0;
  while (guard < 25) {
    guard++;
    const found = chat.querySelector<HTMLElement>(`:scope > .mes[mesid="${targetMesId}"]`);
    if (found) {
      found.classList.remove('stm-mes-hibernate');
      found.scrollIntoView({ behavior: 'smooth', block: 'center' });
      found.classList.remove('stm-catalog-target');
      void found.offsetWidth;
      found.classList.add('stm-catalog-target');
      return true;
    }
    const firstMes = chat.querySelector<HTMLElement>(':scope > .mes');
    const firstId = firstMes ? Number(firstMes.getAttribute('mesid')) : 0;
    if (!Number.isFinite(firstId) || firstId <= 0 || targetMesId > firstId) break;

    const showMoreBtn = chat.querySelector<HTMLElement>(':scope > #show_more_messages');
    const coreMod = await stModule('/script.js');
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

  const s = settings();
  perfEngineOn.value = s.perfEngineEnabled !== false;
  perfFloorWindowOn.value = s.perfFloorWindowEnabled !== false;

  ensureHibernateCss();
  runPerfSync();

  new MutationObserver((records) => {
    if (records.some((r) => r.addedNodes.length > 0 || r.removedNodes.length > 0)) {
      schedulePerfSync();
    }
  }).observe(chat, { childList: true });
}
