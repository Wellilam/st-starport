import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { installReplyStart } from './replyStart';
import { trackReading } from './chatReading';

const events = ['GENERATION_STARTED','GENERATION_ENDED','GENERATION_STOPPED','MESSAGE_RECEIVED','CHARACTER_MESSAGE_RENDERED','CHAT_CHANGED'];
const listeners = new Map<string, (...args: unknown[]) => void>();
const messages = [{ mes: '历史' }, { mes: '上一条' }];
const host = {
  chat: messages,
  eventTypes: Object.fromEntries(events.map(key => [key, key])),
  eventSource: { on: listeners.set.bind(listeners) },
};
let enabled: boolean, key: string, reading: ReturnType<typeof trackReading>;
vi.mock('../st/st', () => ({ ctx: () => host }));
vi.mock('../ui/views', () => ({ shellActive: { peek: () => true } }));
vi.mock('./chatFeatures', () => ({ chatOption: () => enabled }));
vi.mock('./chatReading', async importOriginal => ({
  ...await importOriginal<typeof import('./chatReading')>(), readingRevision: () => reading.revision(), readingChat: () => reading.busy(),
}));
vi.mock('./deleteScrollGuard', () => ({ clearStabilization: vi.fn() }));
const emit = (event: string, ...args: unknown[]) => listeners.get(event)!(...args);
const viewport = {
  scrollTop: 800, scrollHeight: 1200, clientHeight: 400, clientTop: 1, clientWidth: 320,
  getBoundingClientRect: () => ({ top: 30 }),
  querySelector: vi.fn(() => ({ getBoundingClientRect: () => ({ top: -269 }) })),
  scrollTo: vi.fn(),
};
let chat: EventTarget & typeof viewport;
beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal('document', new EventTarget());
  vi.stubGlobal('requestAnimationFrame', (fn: () => void) => setTimeout(fn, 16));
  key = 'a';
  enabled = true;
  chat = Object.assign(new EventTarget(), viewport);
  messages.splice(1, messages.length, { mes: '上一条' });
  reading = trackReading(chat as unknown as HTMLElement);
  installReplyStart(chat as unknown as HTMLElement, () => key, vi.fn());
});
afterEach(() => { emit('CHAT_CHANGED'); vi.useRealTimers(); vi.unstubAllGlobals(); vi.clearAllMocks(); });

it.each([true, false])('重生成时保留历史阅读位置，回复开头设置为 %s', on => {
  enabled = on;
  chat.scrollTop = 100;
  chat.dispatchEvent(new Event('pointerdown'));
  emit('GENERATION_STARTED', 'regenerate');
  emit('GENERATION_STARTED', 'quiet');
  emit('GENERATION_ENDED');
  chat.scrollTop = 800;
  chat.dispatchEvent(new Event('scroll'));
  expect(chat.scrollTo).toHaveBeenCalledExactlyOnceWith({ top: 100, behavior: 'instant' });
  chat.scrollTop = 100;
  messages[1].mes = '新回复';
  emit('MESSAGE_RECEIVED', 1, 'regenerate');
  emit('GENERATION_ENDED');
  vi.runAllTimers();
  chat.scrollTop = 800;
  chat.dispatchEvent(new Event('scroll'));
  expect(chat.scrollTo).toHaveBeenCalledOnce();
});

it.each([true, false])('重生成和静默任务共用一次结束通知，先结束 %s，仍能定位回复开头', endFirst => {
  emit('GENERATION_STARTED', 'regenerate');
  emit('GENERATION_STARTED', 'quiet');
  emit('GENERATION_STARTED', 'quiet', { quiet_prompt: '后台' });
  if (endFirst) emit('GENERATION_ENDED', 2);
  vi.runAllTimers();
  expect(chat.scrollTo).not.toHaveBeenCalled();
  messages[1].mes = '重新生成的长回复';
  emit('MESSAGE_RECEIVED', 1, 'normal');
  emit('CHARACTER_MESSAGE_RENDERED', 1, 'normal');
  if (!endFirst) emit('GENERATION_ENDED', 2);
  vi.runAllTimers();
  expect(chat.scrollTo).toHaveBeenCalledExactlyOnceWith({ top: 500, behavior: 'instant' });
});

it.each([true, false])('重生成与静默任务共用结束通知，先结束 %s，回复落楼后不再拉回历史', endFirst => {
  chat.scrollTop = 100;
  emit('GENERATION_STARTED', 'regenerate');
  emit('GENERATION_STARTED', 'quiet');
  if (endFirst) emit('GENERATION_ENDED', 2);
  vi.runAllTimers();
  messages[1].mes = '更新的正文';
  emit('MESSAGE_RECEIVED', 1, 'regenerate');
  requestAnimationFrame(() => { chat.scrollTop = 800; });
  emit('CHARACTER_MESSAGE_RENDERED', 1, 'regenerate');
  if (!endFirst) emit('GENERATION_ENDED', 2);
  chat.scrollTo.mockImplementationOnce(({ top }: ScrollToOptions) => { chat.scrollTop = top!; });
  vi.runAllTimers();
  expect(chat.scrollTop).toBe(100);
  chat.scrollTop = 800;
  chat.dispatchEvent(new Event('scroll'));
  expect(chat.scrollTo).toHaveBeenCalledOnce();
});

it('重生成结束但没有收到回复时释放滚动监听', () => {
  chat.scrollTop = 90;
  emit('GENERATION_STARTED', 'regenerate');
  emit('GENERATION_STARTED', 'quiet');
  emit('GENERATION_ENDED', 2);
  vi.runAllTimers();
  chat.scrollTop = 800;
  chat.dispatchEvent(new Event('scroll'));
  expect(chat.scrollTo).not.toHaveBeenCalled();
});

it('重生成落楼的第一帧就纠正宿主贴底，不等下一次滚动事件', () => {
  chat.scrollTop = 130;
  emit('GENERATION_STARTED', 'regenerate');
  requestAnimationFrame(() => { chat.scrollTop = 800; });
  emit('CHARACTER_MESSAGE_RENDERED', 1, 'regenerate');
  vi.advanceTimersByTime(16);
  expect(chat.scrollTo).toHaveBeenCalledExactlyOnceWith({ top: 130, behavior: 'instant' });
});

it('重生成等待期间上滑后，宿主自动贴底时回到用户新选的位置', () => {
  emit('GENERATION_STARTED', 'regenerate');
  chat.dispatchEvent(new Event('wheel'));
  chat.scrollTop = 320;
  chat.dispatchEvent(new Event('scroll'));
  expect(chat.scrollTo).not.toHaveBeenCalled();
  vi.advanceTimersByTime(320);
  chat.scrollTop = 800;
  chat.dispatchEvent(new Event('scroll'));
  expect(chat.scrollTo).toHaveBeenCalledExactlyOnceWith({ top: 320, behavior: 'instant' });
});

it.each(['GENERATION_STOPPED', 'CHAT_CHANGED', 'switch', 'pointerdown', 'next'])('重生成定位在 %s 时让出控制', reason => {
  chat.scrollTop = 80;
  emit('GENERATION_STARTED', 'regenerate');
  if (reason === 'switch') key = 'other';
  else if (reason === 'next') emit('GENERATION_STARTED', 'normal');
  else if (reason === 'pointerdown') chat.dispatchEvent(new Event('pointerdown'));
  else emit(reason);
  chat.scrollTop = 800;
  chat.dispatchEvent(new Event('scroll'));
  expect(chat.scrollTo).not.toHaveBeenCalled();
});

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
