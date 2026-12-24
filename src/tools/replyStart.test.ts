import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { installReplyStart } from './replyStart';
import { trackReading } from './chatReading';

const events = ['GENERATION_STARTED','GENERATION_ENDED','GENERATION_STOPPED','MESSAGE_RECEIVED','CHAT_CHANGED'];
const listeners = new Map<string, (...args: unknown[]) => void>();
const messages = [{ mes: '历史' }, { mes: '上一条' }];
const host = {
  chat: messages,
  eventTypes: Object.fromEntries(events.map(key => [key, key])),
  eventSource: { on: listeners.set.bind(listeners) },
};
let enabled: boolean, key: string, reading: ReturnType<typeof trackReading>;
vi.mock('../st/st', () => ({ ctx: () => host }));
vi.mock('./chatFeatures', () => ({ chatOption: () => enabled }));
vi.mock('./chatReading', async importOriginal => ({
  ...await importOriginal<typeof import('./chatReading')>(), readingRevision: () => reading.revision(),
}));
vi.mock('./deleteScrollGuard', () => ({ clearStabilization: vi.fn() }));
const emit = (event: string, ...args: unknown[]) => listeners.get(event)!(...args);
const chat = Object.assign(new EventTarget(), {
  scrollTop: 800, scrollHeight: 1200, clientHeight: 400, clientTop: 1, clientWidth: 320,
  getBoundingClientRect: () => ({ top: 30 }),
  querySelector: vi.fn(() => ({ getBoundingClientRect: () => ({ top: -269 }) })),
  scrollTo: vi.fn(),
});
beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal('document', new EventTarget());
  vi.stubGlobal('requestAnimationFrame', (fn: () => void) => setTimeout(fn, 16));
  key = 'a';
  enabled = true;
  chat.scrollTop = 800;
  messages.splice(1, messages.length, { mes: '上一条' });
  reading = trackReading(chat as unknown as HTMLElement);
  installReplyStart(chat as unknown as HTMLElement, () => key, vi.fn());
});
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); vi.clearAllMocks(); });

it.each([true,false])('waits for both completion and the new floor, streaming %s', streaming => {
  emit('GENERATION_STARTED','normal');
  emit('GENERATION_STARTED','quiet');
  emit('GENERATION_ENDED');
  messages.push({ mes: '新回复' });
  chat.dispatchEvent(new Event('scroll'));
  if (streaming) emit('MESSAGE_RECEIVED',2,'normal');
  else emit('GENERATION_ENDED');
  vi.runAllTimers();
  expect(chat.scrollTo).not.toHaveBeenCalled();
  if (streaming) emit('GENERATION_ENDED');
  else emit('MESSAGE_RECEIVED',2,'normal');
  vi.runAllTimers();
  expect(chat.querySelector).toHaveBeenCalledWith(':scope > .mes[mesid="2"]');
  expect(chat.scrollTo).toHaveBeenCalledExactlyOnceWith({top:500,behavior:'instant'});
});

it.each(['regenerate','swipe','continue'])('aligns a changed last message on %s', type => {
  emit('GENERATION_STARTED', type);
  messages[1].mes = '改写后的长回复';
  emit('MESSAGE_RECEIVED',1,type);
  emit('GENERATION_ENDED');
  vi.runAllTimers();
  expect(chat.scrollTo).toHaveBeenCalledOnce();
});

it.each(['off','history','quiet','dry','stale','touchmove','wheel','pointerdown','CHAT_CHANGED','GENERATION_STOPPED','switch','next','disabled'])
('leaves the viewport alone on %s', reason => {
  enabled = reason !== 'off';
  if (reason === 'history') chat.scrollTop = 40;
  emit('GENERATION_STARTED',reason === 'quiet' ? 'quiet' : 'normal',{},reason === 'dry');
  if (reason !== 'stale') messages.push({ mes: '新回复' });
  emit('MESSAGE_RECEIVED',messages.length-1,'normal');
  emit('GENERATION_ENDED');
  if (reason === 'switch') key = 'b';
  if (reason === 'next') emit('GENERATION_STARTED','regenerate');
  if (reason === 'disabled') enabled = false;
  if (listeners.has(reason)) emit(reason);
  chat.dispatchEvent(new Event(reason));
  vi.runAllTimers();
  expect(chat.scrollTo).not.toHaveBeenCalled();
});
