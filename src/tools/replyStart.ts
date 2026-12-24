import { ctx, type Any } from '../st/st';
import { chatOption } from './chatFeatures';
import { readingRevision } from './chatReading';
import { clearStabilization } from './deleteScrollGuard';

export function installReplyStart(chat: HTMLElement, identity: () => string, cancelResume: () => void) {
  const { eventSource: events, eventTypes: types } = ctx();
  let round: {
    key: string; revision: number; tail: Any; text: string; index: number;
    background: number; ended: boolean; received?: number;
  } | undefined;
  const cancel = () => { round = undefined; };
  events.on(types.CHAT_CHANGED, cancel);
  events.on(types.GENERATION_STOPPED, cancel);
  chat.addEventListener('pointerdown', cancel, { passive: true });
  document.addEventListener('keydown', e => {
    if (round && ['PageUp', 'PageDown', 'Home', 'End', 'ArrowUp', 'ArrowDown'].includes(e.key)) cancel();
  });

  events.on(types.GENERATION_STARTED, (type: string, params: Any, dry: boolean) => {
    if (dry) return;
    if (params?.quiet_prompt || type === 'quiet' || type === 'impersonate') {
      if (round) round.background++;
      return;
    }
    cancel();
    if (!chatOption('replyStart') || chat.scrollHeight - chat.clientHeight - chat.scrollTop > 8) return;
    const messages = ctx().chat;
    const tail = messages.at(-1);
    round = { key: identity(), revision: readingRevision(), tail, text: tail?.mes, index: messages.length - 1, background: 0, ended: false };
  });

  // 收信与结束顺序不固定。后台任务也发结束事件，必须等本轮回复落楼。
  function align() {
    const current = round;
    const id = current?.received;
    if (!current?.ended || id === undefined) return;
    const message = ctx().chat[id];
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (round !== current) return;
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
  events.on(types.GENERATION_ENDED, () => {
    if (!round || round.ended) return;
    if (round.background) { round.background--; return; }
    round.ended = true;
    align();
  });
}
