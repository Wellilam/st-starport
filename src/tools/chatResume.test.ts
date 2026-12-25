import { afterEach, expect, it, vi } from 'vitest';
import { installChatResume } from './chatResume';

function setup(gap = 0, mobile = true, visible = false) {
  vi.useFakeTimers();
  const doc = Object.assign(new EventTarget(), { hidden: false });
  const win = Object.assign(new EventTarget(), {
    setTimeout, clearTimeout, cancelAnimationFrame: clearTimeout,
    requestAnimationFrame: (cb: () => void) => setTimeout(cb, 16),
  });
  vi.stubGlobal('document', doc);
  vi.stubGlobal('window', win);
  const floor = {
    isConnected: true, y: 10520,
    getBoundingClientRect: () => ({ top: floor.y - chat.scrollTop, bottom: floor.y + 800 - chat.scrollTop }),
  };
  const chat = {
    clientHeight: 640, scrollHeight: 12000, scrollTop: 11360 - gap,
    isConnected: true, querySelector: () => ({}),
    querySelectorAll: () => visible ? [floor] : [],
    getBoundingClientRect: () => ({ top: 0, bottom: 640 }),
    scrollTo: vi.fn(({top}) => { chat.scrollTop = top; }),
  };
  let key = 'chat1';
  installChatResume(chat as unknown as HTMLElement, () => key, () => mobile);
  const visibility = (hidden: boolean) => {
    doc.hidden = hidden;
    doc.dispatchEvent(new Event('visibilitychange'));
  };
  visibility(true);
  chat.scrollTop = 150;
  win.dispatchEvent(new Event('pagehide'));
  visibility(false);
  win.dispatchEvent(new Event('pageshow'));
  return { chat, doc, floor, visibility, switchChat: () => { key = 'chat2'; } };
}

afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

it('returns to the bottom after mobile foreground layout, then stops', () => {
  const { chat } = setup(1);
  vi.advanceTimersByTime(17);
  expect(chat.scrollTop).toBe(11360);
  chat.scrollHeight += 6000;
  vi.advanceTimersByTime(300);
  expect(chat.scrollTop).toBe(17360);
  vi.runAllTimers();
  expect(chat.scrollTo).toHaveBeenCalledTimes(2);
  expect(vi.getTimerCount()).toBe(0);
});

it.each(['pointerdown','touchstart','touchmove','wheel','keydown'])('yields to %s immediately', event => {
  const { chat, doc } = setup();
  vi.advanceTimersByTime(40);
  doc.dispatchEvent(new Event(event));
  chat.scrollTop = 50;
  vi.runAllTimers();
  expect(chat.scrollTop).toBe(50);
});

it('移动端回到切后台前读到的楼内位置，保留前方图片重排带来的位移', () => {
  const { chat, floor, visibility } = setup(600, true, true);
  vi.advanceTimersByTime(20);
  expect(chat.scrollTop).toBe(10760);
  floor.y += 120;
  chat.scrollHeight += 900;
  vi.runAllTimers();
  expect(chat.scrollTop).toBe(10880);
  chat.scrollTop = 10940;
  visibility(true);
  chat.scrollTop = 150;
  visibility(false);
  vi.runAllTimers();
  expect(chat.scrollTop).toBe(10940);
});

it.each(['touch', 'switch', 'removed', 'unchanged'])('阅读位置恢复尊重 %s', reason => {
  const { chat, floor, doc, switchChat } = setup(600, true, true);
  if (reason === 'touch') doc.dispatchEvent(new Event('touchmove'));
  if (reason === 'switch') switchChat();
  if (reason === 'removed') floor.isConnected = false;
  if (reason === 'unchanged') chat.scrollTop = 10760;
  vi.runAllTimers();
  expect(chat.scrollTo).not.toHaveBeenCalled();
});

it.each(['history', 'desktop', 'switch', 'detached', 'hidden'])('leaves %s alone', reason => {
  const { chat, switchChat, visibility } = setup(reason === 'history' ? 600 : 0, reason !== 'desktop');
  if (reason === 'switch') switchChat();
  if (reason === 'detached') chat.isConnected = false;
  if (reason === 'hidden') visibility(true);
  vi.runAllTimers();
  expect(chat.scrollTo).not.toHaveBeenCalled();
});
