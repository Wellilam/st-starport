import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { installDeleteScrollGuard } from './deleteScrollGuard';

const events = ['GENERATION_STARTED', 'GENERATION_ENDED', 'GENERATION_STOPPED', 'MESSAGE_DELETED', 'CHAT_CHANGED'];
const listeners = new Map<string, (...args: unknown[]) => void>();
const emit = (name: string, ...args: unknown[]) => listeners.get(name)!(...args);
const host = {
  chatId: 'a', chat: [{ is_user: true }, { is_user: false }],
  eventTypes: Object.fromEntries(events.map(name => [name, name])),
  eventSource: { on: listeners.set.bind(listeners) },
};
vi.mock('../st/st', () => ({ ctx: () => host, settings: () => ({}) }));
vi.mock('./perfMode', () => ({ perfAllowed: { value: true } }));
let managed = false;
vi.mock('./hostPerf', () => ({ virtualChat: () => managed }));

class ChatElement extends EventTarget {
  isContentEditable = false;
  closest(selector: string) { return selector.includes('.mes_edit_delete') ? this : null; }
}
let click: (event: { target: ChatElement }) => void;
let observe: (records: { addedNodes: ChatElement[]; removedNodes: ChatElement[] }[]) => void;
const chat = Object.assign(new ChatElement(), {
  scrollTop: 100, scrollHeight: 1500, clientHeight: 500,
  querySelectorAll: () => [{}],
  getBoundingClientRect: () => ({ height: 0 }),
  lastElementChild: {
    classList: { contains: (name: string) => name === 'stn-gen' },
    previousElementSibling: {
      classList: { contains: (name: string) => name === 'mes', remove: vi.fn() },
      getBoundingClientRect: () => ({ bottom: 500 }),
    },
  },
});

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal('window', { setTimeout, clearTimeout });
  vi.stubGlobal('Element', ChatElement);
  vi.stubGlobal('HTMLElement', ChatElement);
  vi.stubGlobal('document', { getElementById: () => chat, addEventListener: (type: string, listener: typeof click) => {
    if (type === 'click') click = listener;
  } });
  vi.stubGlobal('MutationObserver', class {
    constructor(listener: typeof observe) { observe = listener; }
    observe() {}
    disconnect() {}
  });
  managed = false;
  host.chatId = 'a';
  host.chat = [{ is_user: true }, { is_user: false }];
  chat.scrollTop = 100;
  chat.isContentEditable = false;
  installDeleteScrollGuard();
  emit('CHAT_CHANGED');
});
afterEach(() => {
  emit('CHAT_CHANGED');
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it('重生成期间只跳过一次旧回复移除，随后删楼仍能跨过生成状态栏保护末楼', () => {
  emit('GENERATION_STARTED', 'regenerate');
  emit('GENERATION_STARTED', 'quiet');
  emit('GENERATION_ENDED');
  host.chat.pop();
  emit('MESSAGE_DELETED', 1, { deletedFromIndex: 1 });
  vi.runAllTimers();
  expect(chat.scrollTop).toBe(100);
  host.chat.push({ is_user: false });
  host.chat.pop();
  emit('MESSAGE_DELETED', 1);
  expect(chat.scrollTop).toBe(1000);
  chat.dispatchEvent(new Event('wheel'));
  chat.scrollTop = 250;
  vi.runAllTimers();
  expect(chat.scrollTop).toBe(250);
});

it.each(['dry', 'stop', 'end', 'switch', 'earlier', 'manual'])('保留实际删楼保护 %s', reason => {
  if (reason !== 'manual') emit('GENERATION_STARTED', 'regenerate', {}, reason === 'dry');
  if (reason === 'stop') emit('GENERATION_STOPPED');
  if (reason === 'end') emit('GENERATION_ENDED');
  if (reason === 'switch') host.chatId = 'b';
  const index = reason === 'earlier' ? 0 : 1;
  host.chat.splice(index, 1);
  emit('MESSAGE_DELETED', 1, { deletedFromIndex: index });
  expect(chat.scrollTop).toBe(1000);
});

function removeBeforeSave(manual = true) {
  const floor = Object.assign(new ChatElement(), { classList: { contains: (name: string) => name === 'mes' } });
  if (manual) click({ target: floor });
  host.chat.pop();
  observe([{ addedNodes: [], removedNodes: [floor] }]);
  expect(chat.scrollTop).toBe(manual ? 1000 : 100);
}

it.each(['wheel', 'touchstart', 'pointerdown', 'PageUp', 'switch'])('保存迟到时尊重第一阶段之后的 %s，后续命令仍生效', action => {
  removeBeforeSave();
  vi.advanceTimersByTime(600);
  if (action === 'switch') {
    host.chatId = 'b';
    host.chat.push({ is_user: false });
    emit('CHAT_CHANGED');
  } else if (action === 'PageUp') {
    chat.dispatchEvent(Object.assign(new Event('keydown'), { key: action }));
  } else {
    chat.dispatchEvent(new Event(action));
  }
  chat.scrollTop = 325;
  vi.advanceTimersByTime(500);
  emit('MESSAGE_DELETED', host.chat.length);
  vi.runAllTimers();
  expect(chat.scrollTop).toBe(325);
  host.chat.push({ is_user: false });
  host.chat.pop();
  emit('MESSAGE_DELETED', host.chat.length);
  expect(chat.scrollTop).toBe(1000);
});

it('无输入时正式事件仍能纠正保存期间的回顶', () => {
  removeBeforeSave();
  vi.advanceTimersByTime(600);
  chat.scrollTop = 0;
  emit('MESSAGE_DELETED', 1);
  expect(chat.scrollTop).toBe(1000);
  vi.runAllTimers();
});

it('切档后新命令先完成，旧通知不能重开新档已取消的锁', () => {
  removeBeforeSave();
  host.chatId = 'b';
  host.chat.push({ is_user: false });
  emit('CHAT_CHANGED');
  chat.scrollTop = 100;
  host.chat.pop();
  emit('MESSAGE_DELETED', 1);
  expect(chat.scrollTop).toBe(1000);
  chat.dispatchEvent(new Event('wheel'));
  chat.scrollTop = 250;
  emit('MESSAGE_DELETED', 1);
  vi.runAllTimers();
  expect(chat.scrollTop).toBe(250);
});

it.each([false, true])('两档删除都在等待保存，首个无归属通知不能抢先锁底，B 手动删除 %s', manual => {
  removeBeforeSave();
  host.chatId = 'b';
  host.chat.push({ is_user: false });
  emit('CHAT_CHANGED');
  chat.scrollTop = 100;
  removeBeforeSave(manual);
  vi.advanceTimersByTime(600);
  chat.scrollTop = 350;
  // A → B 与 B → A 的两次载荷均为同一个长度，首个通知无法证明 B 已完成。
  emit('MESSAGE_DELETED', 1);
  vi.runAllTimers();
  expect(chat.scrollTop).toBe(350);
  emit('MESSAGE_DELETED', 1);
  expect(chat.scrollTop).toBe(1000);
});

it.each([false, true])('两个完成通知之间主动翻页，第二个通知也让位，B 手动删除 %s', manual => {
  removeBeforeSave();
  host.chatId = 'b';
  host.chat.push({ is_user: false });
  emit('CHAT_CHANGED');
  chat.scrollTop = 100;
  removeBeforeSave(manual);
  emit('MESSAGE_DELETED', 1);
  vi.advanceTimersByTime(600);
  chat.dispatchEvent(new Event('wheel'));
  chat.scrollTop = 225;
  emit('MESSAGE_DELETED', 1);
  vi.runAllTimers();
  expect(chat.scrollTop).toBe(225);
});

it.each([false, true])('命令删除等待正式事件才锁底，期间手动翻页 %s', moved => {
  removeBeforeSave(false);
  if (moved) chat.dispatchEvent(new Event('wheel'));
  emit('MESSAGE_DELETED', 1);
  expect(chat.scrollTop).toBe(moved ? 100 : 1000);
});

it('虚拟列表由宿主独占滚动', () => {
  const remove = chat.lastElementChild.previousElementSibling.classList.remove;
  remove.mockClear();
  managed = true;
  chat.scrollTop = 75;
  emit('MESSAGE_DELETED', 1);
  expect(chat.scrollTop).toBe(75);
  expect(remove).not.toHaveBeenCalled();
});

it.each(['PageUp', 'PageDown', 'Home', 'End', 'ArrowUp', 'ArrowDown', ' '])('聊天区 %s 立即解除锁，编辑区按键保留保护', key => {
  host.chat.pop();
  emit('MESSAGE_DELETED', 1);
  chat.isContentEditable = true;
  chat.dispatchEvent(Object.assign(new Event('keydown'), { key }));
  chat.scrollTop = 0;
  vi.advanceTimersByTime(50);
  expect(chat.scrollTop).toBe(1000);
  chat.isContentEditable = false;
  chat.dispatchEvent(Object.assign(new Event('keydown'), { key }));
  chat.scrollTop = 250;
  vi.runAllTimers();
  expect(chat.scrollTop).toBe(250);
});
