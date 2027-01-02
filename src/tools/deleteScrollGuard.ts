import { perfAllowed } from './perfMode';
/**
 * 星港 · 删楼防跳回顶部（锁定最新楼层）守护：
 * - 修复 TauriTavern iOS / Safari WKWebView 在删除单条或批量消息时，因确认弹窗关闭、
 *   编辑框失焦卸载或 DOM 重排导致 `#chat` 滚动条瞬间弹回第 1 楼（`scrollTop = 0`）的痛点；
 * - 双阶段兜底：
 *   1. DOM 同步移除 `.mes` 当帧即刻锁底（不等待 `patchChatMessages` 网络往返，消除肉眼闪回一楼）；
 *   2. `MESSAGE_DELETED` 落地后跨多动画帧与 `50~360ms` 稳定窗口持续护航，若 WebView 偷改 `scrollTop` 则瞬时拉回最新楼层；
 * - 玩家触屏、滚轮或键盘翻页后，两阶段都让位，保存完成也不再抢回底部。
 */
import { computed, signal } from '@preact/signals';
import { virtualChat } from './hostPerf';
import {
  computeBottomScrollTop,
  isChatMesRemovalMutation,
  shouldSnapBackAfterDelete,
} from '../core/readingTools';
import { ctx, saveSettings, settings } from '../st/st';

export const lockLatestOnDeleteOn = signal<boolean>(true);
const guarding = computed(() => perfAllowed.value && lockLatestOnDeleteOn.value);

const DELETE_TRIGGER_SELECTOR = [
  '.mes_edit_delete',
  '.mes_delete',
  '#dialogue_del_mes_ok',
  '#delete_button',
  '.del_checkbox',
].join(', ');

const POPUP_CONFIRM_SELECTOR = [
  'dialog.popup .popup-button-ok',
  'dialog.popup .popup-button-custom',
  '.popup .popup-button-ok',
  '.popup .popup-button-custom',
  '.dialogue_button',
].join(', ');

let installed = false;
let lastChatKey = '';
let deleteIntentUntil = 0;
let guardUntil = 0;
let userInteracted = false;
// 保存可能比稳定窗口慢。只有最新一次移除能续锁，取消后仍须认领迟到的通知。
let completionKey: string | undefined;
let stabilizationTimers: number[] = [];
let rafIds: number[] = [];

function currentChatKey(): string {
  try {
    const c = ctx();
    const chatId = c.chatId ?? c.getCurrentChatId?.() ?? '';
    const entity = c.groupId || c.characterId || '';
    return `${entity}::${chatId}`;
  } catch {
    return '';
  }
}

export function clearStabilization(): void {
  completionKey = undefined;
  for (const t of stabilizationTimers) window.clearTimeout(t);
  stabilizationTimers = [];
  for (const id of rafIds) {
    if (typeof window.cancelAnimationFrame === 'function') window.cancelAnimationFrame(id);
  }
  rafIds = [];
  guardUntil = 0;
}

function pinChatToLatestFloor(chatEl: HTMLElement, forceBottom = false): void {
  if (!guarding.peek() || virtualChat() || userInteracted) return;

  // 生成状态栏也可能是聊天区最后的 div。
  let lastMes = chatEl.lastElementChild;
  while (lastMes && !lastMes.classList.contains('mes')) lastMes = lastMes.previousElementSibling;
  if (!lastMes) return;

  // 确保新末尾楼层退出离屏休眠态，按真实高度落位而非占位高度
  lastMes.classList.remove('stm-mes-hibernate');

  const needSnap = shouldSnapBackAfterDelete({
    enabled: lockLatestOnDeleteOn.value,
    scrollTop: chatEl.scrollTop,
    scrollHeight: chatEl.scrollHeight,
    clientHeight: chatEl.clientHeight,
    userInteracted,
    forceBottom,
  });
  if (!needSnap) return;

  const bottom = computeBottomScrollTop(chatEl.scrollHeight, chatEl.clientHeight);
  if (Math.abs(chatEl.scrollTop - bottom) <= 1) return;
  chatEl.scrollTop = bottom;

  // 二次核对：若末尾楼层底部仍超出可视区下沿（如 iOS 键盘刚收起视口高度变化），补一次无动画对齐
  const chatRect = chatEl.getBoundingClientRect();
  const lastRect = lastMes.getBoundingClientRect();
  if (chatRect.height > 0 && lastRect.bottom > chatRect.bottom + 6) {
    try {
      lastMes.scrollIntoView({ block: 'end', behavior: 'auto' });
    } catch {
      lastMes.scrollIntoView(false);
    }
    chatEl.scrollTop = computeBottomScrollTop(chatEl.scrollHeight, chatEl.clientHeight);
  }
}

export function engageLatestFloorLock(chatEl?: HTMLElement | null): void {
  if (!guarding.peek() || virtualChat()) return;
  const chat = chatEl ?? document.getElementById('chat');
  if (!chat) return;

  clearStabilization();
  userInteracted = false;
  guardUntil = performance.now() + 450;

  pinChatToLatestFloor(chat, true);

  if (typeof window.requestAnimationFrame === 'function') {
    const r1 = window.requestAnimationFrame(() => {
      pinChatToLatestFloor(chat, true);
      const r2 = window.requestAnimationFrame(() => {
        pinChatToLatestFloor(chat, false);
      });
      rafIds.push(r2);
    });
    rafIds.push(r1);
  }

  for (const ms of [50, 130, 220, 360]) {
    stabilizationTimers.push(
      window.setTimeout(() => {
        if (performance.now() <= guardUntil && !userInteracted) {
          pinChatToLatestFloor(chat, false);
        }
      }, ms),
    );
  }
}

export function setLockLatestOnDeleteEnabled(on: boolean): void {
  lockLatestOnDeleteOn.value = on;
  const s = settings();
  s.lockLatestOnDelete = on;
  saveSettings();
  if (!on) {
    deleteIntentUntil = 0;
    clearStabilization();
  }
}

export function installDeleteScrollGuard(): void {
  if (installed) return;
  const chat = document.getElementById('chat');
  if (!chat) {
    window.setTimeout(installDeleteScrollGuard, 900);
    return;
  }
  installed = true;

  const s = settings();
  lockLatestOnDeleteOn.value = s.lockLatestOnDelete !== false;
  lastChatKey = currentChatKey();
  let observedLength = ctx().chat.length;
  let pendingCompletions = 0;
  let replacement: { key: string; index: number; background: number } | undefined;

  // 1. 捕获删楼按钮与确认弹窗点击意图，并提前安全失焦待删楼层内的编辑框（防 iOS 卸载聚焦节点导致滚动归零）
  document.addEventListener(
    'click',
    (e) => {
      if (!guarding.peek() || virtualChat()) return;
      const target = e.target instanceof Element ? e.target : null;
      if (!target) return;

      if (target.closest(DELETE_TRIGGER_SELECTOR)) {
        replacement = undefined;
        deleteIntentUntil = performance.now() + 15_000;
        if (target.closest('#dialogue_del_mes_ok')) {
          const active = document.activeElement;
          if (active instanceof HTMLElement && chat.contains(active)) active.blur();
        }
        return;
      }

      if (performance.now() <= deleteIntentUntil && target.closest(POPUP_CONFIRM_SELECTOR)) {
        deleteIntentUntil = performance.now() + 6_000;
        const active = document.activeElement;
        if (active instanceof HTMLElement && chat.contains(active)) active.blur();
      }
    },
    true,
  );

  // 2. 阶段一：DOM 节点同步移除当帧立即锁底（消除等待后端 patchChatMessages 期间闪回 1 楼）
  const deletionObserver = new MutationObserver((records) => {
    const nowKey = currentChatKey();
    const sameChat = Boolean(nowKey && nowKey === lastChatKey);
    lastChatKey = nowKey;
    const length = ctx().chat.length;
    const shortened = length < observedLength;
    observedLength = length;
    if (!lockLatestOnDeleteOn.value) return;

    let removedMes = 0;
    let addedMes = 0;
    for (const r of records) {
      for (const n of Array.from(r.removedNodes)) {
        if (n instanceof HTMLElement && n.classList.contains('mes')) removedMes++;
      }
      for (const n of Array.from(r.addedNodes)) {
        if (n instanceof HTMLElement && n.classList.contains('mes')) addedMes++;
      }
    }
    if (removedMes === 0) return;

    const remainingMesCount = chat.querySelectorAll(':scope > .mes').length;
    const manual = isChatMesRemovalMutation({
      enabled: lockLatestOnDeleteOn.value,
      removedMesCount: removedMes,
      addedMesCount: addedMes,
      remainingMesCount,
      sameChatIdentity: sameChat,
      hasDeleteIntent: performance.now() < deleteIntentUntil,
    });
    if (manual) {
      deleteIntentUntil = 0;
      engageLatestFloorLock(chat);
    }
    // 命令删除只在正式事件锁底，但等待保存期间也要尊重手势。
    if (manual || (sameChat && shortened && !addedMes)) {
      pendingCompletions++;
      completionKey = nowKey;
    }
  });
  guarding.subscribe(on => {
    deleteIntentUntil = 0;
    clearStabilization();
    if (on && !virtualChat()) {
      lastChatKey = currentChatKey();
      observedLength = ctx().chat.length;
      deletionObserver.observe(chat, { childList: true });
    } else deletionObserver.disconnect();
  });

  // 3. 阶段二：酒馆 MESSAGE_DELETED 正式事件兜底（覆盖 /del 斜杠命令及任意第三方脚本删楼）
  const c = ctx();
  const es = c.eventSource;
  const et = c.eventTypes ?? {};
  // 重生成先移除旧回复，再按原楼号补上。仅跳过本次末楼替换，手动删楼优先。
  const resetReplacement = () => { replacement = undefined; };
  if (et.GENERATION_STARTED) {
    es?.on(et.GENERATION_STARTED, (type: string, params: { quiet_prompt?: string }, dry: boolean) => {
      if (dry) return;
      if (params?.quiet_prompt || type === 'quiet' || type === 'impersonate') {
        if (replacement) replacement.background++;
        return;
      }
      resetReplacement();
      if (type !== 'regenerate' || virtualChat()) return;
      deleteIntentUntil = 0;
      clearStabilization();
      const messages = ctx().chat;
      const last = messages.at(-1);
      if (last && !last.is_user && !last.is_system) {
        replacement = { key: currentChatKey(), index: messages.length - 1, background: 0 };
      }
    });
  }
  if (et.GENERATION_STOPPED) es?.on(et.GENERATION_STOPPED, resetReplacement);
  if (et.GENERATION_ENDED) es?.on(et.GENERATION_ENDED, () => {
    if (replacement?.background) replacement.background--;
    else resetReplacement();
  });
  if (et.MESSAGE_DELETED) {
    es?.on(et.MESSAGE_DELETED, (length: number, meta?: { deletedFromIndex?: number }) => {
      // 同步通知可能先于 MutationObserver。新删楼不能消费旧聊天的待办通知。
      const currentLength = ctx().chat.length;
      const fresh = currentLength < observedLength;
      observedLength = currentLength;
      // 跨档保存可以乱序完成，两次事件甚至都只带当前档的长度。
      // 不猜首个通知属于谁，待这一批全部完成才核验最新一轮是否仍可锁底。
      if (pendingCompletions && !fresh) {
        pendingCompletions--;
        if (pendingCompletions) return;
        const key = completionKey;
        completionKey = undefined;
        if (key !== currentChatKey()) return;
      }
      const pending = replacement;
      resetReplacement();
      deleteIntentUntil = 0;
      if (pending && pending.index === length && pending.key === currentChatKey() &&
          (meta?.deletedFromIndex ?? length) === length && ctx().chat.length === length) return;
      engageLatestFloorLock(chat);
    });
  }
  if (et.CHAT_CHANGED) {
    es?.on(et.CHAT_CHANGED, () => {
      resetReplacement();
      lastChatKey = currentChatKey();
      observedLength = ctx().chat.length;
      deleteIntentUntil = 0;
      clearStabilization();
    });
  }

  // 4. 稳定窗口期内拦截 WebView 静默把 scrollTop 弹回 0；玩家一旦手动触碰立即放行
  chat.addEventListener(
    'scroll',
    () => {
      if (performance.now() > guardUntil || userInteracted || !lockLatestOnDeleteOn.value) return;
      pinChatToLatestFloor(chat, false);
    },
    { passive: true },
  );

  const cancelOnUserScroll = () => {
    if (completionKey !== undefined || performance.now() < guardUntil) {
      userInteracted = true;
      clearStabilization();
    }
  };
  chat.addEventListener('touchstart', cancelOnUserScroll, { passive: true });
  chat.addEventListener('touchmove', cancelOnUserScroll, { passive: true });
  chat.addEventListener('wheel', cancelOnUserScroll, { passive: true });
  chat.addEventListener('pointerdown', cancelOnUserScroll, { passive: true });
  chat.addEventListener('keydown', e => {
    if (!['PageUp', 'PageDown', 'Home', 'End', 'ArrowUp', 'ArrowDown', ' '].includes(e.key)) return;
    const target = e.target;
    if (target instanceof HTMLElement && (target.isContentEditable || target.closest('input, textarea, select'))) return;
    cancelOnUserScroll();
  }, { capture: true });
}
