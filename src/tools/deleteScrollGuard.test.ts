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
vi.mock('./hostPerf', () => ({ virtualChat: () => false }));

const chat = Object.assign(new EventTarget(), {
  scrollTop: 100, scrollHeight: 1500, clientHeight: 500,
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
  vi.stubGlobal('document', { getElementById: () => chat, addEventListener: vi.fn() });
  vi.stubGlobal('MutationObserver', class { observe() {} disconnect() {} });
  host.chatId = 'a';
  host.chat = [{ is_user: true }, { is_user: false }];
  chat.scrollTop = 100;
  installDeleteScrollGuard();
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
