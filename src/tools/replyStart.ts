import { ctx, type Any } from '../st/st';
import { shellActive } from '../ui/views';
import { chatOption } from './chatFeatures';
import { chatAtBottom, readingChat, readingRevision } from './chatReading';
import { clearStabilization } from './deleteScrollGuard';

export function installReplyStart(chat: HTMLElement, identity: () => string, cancelResume: () => void) {
  const { eventSource: events, eventTypes: types } = ctx();
  let round: {
    key: string; revision: number; tail: Any; text: string; index: number;
    background: number; ended: boolean; received?: number;
    regenerating: boolean; alignStart: boolean; historyTop?: number; browsing?: boolean;
  } | undefined;
  const cancel = () => {
    if (round?.regenerating) chat.removeEventListener('scroll', keepHistory);
    round = undefined;
  };
  const manual = () => {
    if (!round?.regenerating) return cancel();
    round.alignStart = false;
    round.browsing = true;
    round.historyTop = undefined;
  };
  // 重生成插入占位楼和成品时，宿主可能分别滚到末尾或新消息开头。
  // 只纠正这两种自动定位，不改宿主的全局滚动设置。
  function keepHistory() {
    if (!round?.regenerating) return;
    if (!shellActive.peek() || identity() !== round.key) return cancel();
    // 用户翻到别处，后续新回复落楼时沿用刚刚停下的位置。
    if (round.browsing && readingChat()) {
      round.historyTop = chatAtBottom(chat) ? undefined : chat.scrollTop;
      return;
    }
    if (round.historyTop === undefined || chat.scrollTop <= round.historyTop + 1) return;
    if (!chatAtBottom(chat)) {
      const floor = chat.querySelector<HTMLElement>(`:scope > .mes[mesid="${round.index}"]`);
      if (!floor || Math.abs(floor.getBoundingClientRect().top - chat.getBoundingClientRect().top) > 2) return;
    }
    chat.scrollTo({ top: round.historyTop, behavior: 'instant' });
  }
  events.on(types.CHAT_CHANGED, cancel);
  events.on(types.GENERATION_STOPPED, cancel);
  for (const type of ['pointerdown', 'touchmove', 'wheel']) chat.addEventListener(type, manual, { passive: true });
  document.addEventListener('keydown', e => {
    if (round && ['PageUp', 'PageDown', 'Home', 'End', 'ArrowUp', 'ArrowDown'].includes(e.key)) cancel();
  });

  events.on(types.GENERATION_STARTED, (type: string, params: Any, dry: boolean) => {
    if (dry) return;
    if (params?.quiet_prompt || type === 'quiet' || type === 'impersonate') {
      // 并行静默任务可能与重生成共用唯一一次结束通知。
      if (round && !round.regenerating) round.background++;
      return;
    }
    cancel();
    const regenerating = type === 'regenerate' && shellActive.peek() && chat.clientHeight > 0;
    const alignStart = chatOption('replyStart') && chatAtBottom(chat);
    if (!regenerating && !alignStart) return;
    const messages = ctx().chat;
    const tail = messages.at(-1);
    round = { key: identity(), revision: readingRevision(), tail, text: tail?.mes, index: messages.length - 1,
      background: 0, ended: false, regenerating, alignStart };
    if (regenerating) {
      if (!chatAtBottom(chat)) round.historyTop = chat.scrollTop;
      cancelResume();
      chat.addEventListener('scroll', keepHistory, { passive: true });
    }
  });

  // 收信与结束顺序不固定。后台任务也发结束事件，必须等本轮回复落楼。
  function align() {
    const current = round;
    const id = current?.received;
    if (!current?.ended) return;
    if (id === undefined) {
      // 流式回复可能稍后才收信。先释放滚动监听，保留本轮供落楼时核对。
      if (current.regenerating) requestAnimationFrame(() => {
        if (round === current && current.received === undefined) chat.removeEventListener('scroll', keepHistory);
      });
      return;
    }
    const message = ctx().chat[id];
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (round !== current) return;
      if (!current.alignStart) {
        keepHistory();
        cancel();
        return;
      }
      cancel();
      if (identity() !== current.key || readingRevision() !== current.revision || !chatOption('replyStart')) return;
      const messages = ctx().chat;
      if (id !== messages.length - 1 || messages[id] !== message || !message || message.is_user ||
          message.is_system || !message.mes?.trim() || (message === current.tail && message.mes === current.text)) return;
      const floor = chat.querySelector<HTMLElement>(`:scope > .mes[mesid="${id}"]`);
      if (!floor || !chat.clientHeight) return;
      const offset = floor.getBoundingClientRect().top - chat.getBoundingClientRect().top - chat.clientTop;
      if (offset >= 0) return;
      cancelResume();
      clearStabilization();
      chat.scrollTo({ top: chat.scrollTop + offset, behavior: 'instant' });
    }));
  }
  events.on(types.MESSAGE_RECEIVED, (id: number, type: string) => {
    if (!round || type === 'first_message' || type === 'impersonate' || type === 'quiet') return;
    if (Number(id) < round.index || Number(id) !== ctx().chat.length - 1) return;
    round.received = Number(id);
    align();
  });
  // Luker 在落楼前排了下一帧贴底。同帧校正，避免先闪到末楼才收到 scroll。
  if (types.CHARACTER_MESSAGE_RENDERED) events.on(types.CHARACTER_MESSAGE_RENDERED, (id: number) => {
    const current = round;
    if (current?.historyTop === undefined || Number(id) !== current.index) return;
    requestAnimationFrame(() => { if (round === current) keepHistory(); });
  });
  events.on(types.GENERATION_ENDED, () => {
    if (!round || round.ended) return;
    if (round.background) { round.background--; return; }
    round.ended = true;
    align();
  });
}
