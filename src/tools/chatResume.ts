import { chatAtBottom } from './chatReading';

/** 只跨一次后台切换保存位置。读历史时跟随原楼层，避免浏览器回到进档时的偏移。 */
export function installChatResume(chat: HTMLElement, identity: () => string, mobile: () => boolean) {
  let saved = '';
  let anchor: { floor: HTMLElement; offset: number } | undefined;
  let hidden = false;
  let frame = 0;
  let timers: number[] = [];

  function cancel() {
    saved = '';
    anchor = undefined;

    if (frame) window.cancelAnimationFrame(frame);
    frame = 0;
    for (const id of timers) window.clearTimeout(id);
    timers = [];
  }

  function hide() {
    // pagehide and visibilitychange can describe the same transition.
    if (hidden) return;
    hidden = true;
    cancel();
    if (!mobile() || !chat.isConnected || !chat.clientHeight || !chat.querySelector(':scope > .mes')) return;
    if (!chatAtBottom(chat)) {
      const view = chat.getBoundingClientRect();
      for (const floor of chat.querySelectorAll<HTMLElement>(':scope > .mes')) {
        const rect = floor.getBoundingClientRect();
        if (rect.bottom > view.top && rect.top < view.bottom) {
          anchor = { floor, offset: rect.top - view.top };
          break;
        }
      }
      if (!anchor) return;
    }
    saved = identity();
  }

  function show() {
    if (document.hidden || !hidden) return;
    hidden = false;
    if (!saved) return;
    function align() {
      if (!saved || document.hidden || !mobile() || !chat.isConnected || identity() !== saved) {
        cancel();
        return;
      }
      if (!chat.clientHeight) return;
      if (anchor) {
        if (!anchor.floor.isConnected) return cancel();
        const delta = anchor.floor.getBoundingClientRect().top - chat.getBoundingClientRect().top - anchor.offset;
        if (Math.abs(delta) > 1) chat.scrollTo({ top: chat.scrollTop + delta, behavior: 'instant' });
        return;
      }
      const bottom = chat.scrollHeight - chat.clientHeight;
      if (bottom - chat.scrollTop > 1) chat.scrollTo({ top: bottom, behavior: 'instant' });
    }
    // Cover the first paint, delayed floor layout and viewport settling.
    // No observers or geometry reads during normal scrolling.
    frame = window.requestAnimationFrame(() => {
      frame = 0;
      align();
      if (!saved) return;
      timers = [80, 240, 520, 900].map(ms => window.setTimeout(() => {
        align();
        if (ms === 900) cancel();
      }, ms));
    });
  }

  document.addEventListener('visibilitychange', () => document.hidden ? hide() : show(), true);
  window.addEventListener('pagehide', hide);
  window.addEventListener('pageshow', show);
  for (const type of ['pointerdown', 'touchstart', 'touchmove', 'wheel', 'keydown']) {
    document.addEventListener(type, () => { if (saved) cancel(); }, { capture: true, passive: true });
  }
  return cancel;
}
