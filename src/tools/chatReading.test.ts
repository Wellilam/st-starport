import { expect, it } from 'vitest';
import { chatAtBottom, trackReading } from './chatReading';

it('状态栏重新挂载时不把向上翻过的距离算作贴底', () => {
  const chat = { scrollHeight: 1900, clientHeight: 600, scrollTop: 1220 } as HTMLElement;
  expect(chatAtBottom(chat)).toBe(false);
  chat.scrollTop = 1298;
  expect(chatAtBottom(chat)).toBe(true);
});

it('does not mistake host auto-scroll for manual reading', () => {
  const chat = new EventTarget();
  const state = trackReading(chat as HTMLElement, () => 1);
  chat.dispatchEvent(new Event('scroll'));
  expect(state.busy()).toBe(false);
  expect(state.revision()).toBe(0);
});

it.each(['touchstart', 'touchmove', 'wheel', 'pointerdown'])('yields through inertia after %s without cancelling events', type => {
  let time = 0;
  const chat = new EventTarget();
  const state = trackReading(chat as HTMLElement, () => time);
  const before = state.revision();
  expect(chat.dispatchEvent(new Event(type, { cancelable: true }))).toBe(true);
  expect(state.busy()).toBe(true);
  time = 160;
  chat.dispatchEvent(new Event('scroll'));
  time = 300;
  expect(state.busy()).toBe(true);
  time = 400;
  chat.dispatchEvent(new Event('scroll'));
  expect(state.busy()).toBe(false);
  expect(state.revision()).not.toBe(before);
});
