import { afterEach, expect, it, vi } from 'vitest';
import { installAvatarZoom } from './avatarZoom';

afterEach(() => vi.unstubAllGlobals());

it.each([
  ['/characters/name.png', '/characters//characters/name.png', 'zoomFor_/characters/name'],
  ['/st/characters/name.png?t=189', '/characters/189', 'zoomFor_189'],
  ['/user/images/starport_avatar_rotation/a-b.png', '/characters//user/images/starport_avatar_rotation/a-b.png', 'zoomFor_/user/images/starport_avatar_rotation/a-b'],
])('放大镜首次预加载即使用楼层原图 %s，退出星港恢复原处理器', (src, wrong, id) => {
  const origin = 'https://host.test';
  const key = 'data-izoomify-url';
  const previous = { set: vi.fn() };
  const hooks = { [key]: previous };
  const body = { on: vi.fn(), off: vi.fn() };
  const $ = Object.assign(() => body, { attrHooks: hooks });
  class Avatar {
    closest() { return { querySelector: () => ({ src: origin + src, getAttribute: () => src }) }; }
  }
  vi.stubGlobal('Element', Avatar);
  vi.stubGlobal('location', { origin });
  vi.stubGlobal('document', { body, addEventListener: vi.fn(), getElementById: () => null });
  vi.stubGlobal('window', { jQuery: $ });
  const controller = new AbortController();
  installAvatarZoom(controller.signal);
  body.on.mock.calls[0][1]({ target: new Avatar() });

  // The native click handler sets both attributes and calls izoomify synchronously.
  const attrs = new Map([['src', wrong]]);
  const photo = {
    closest: () => ({ id }), matches: () => true,
    getAttribute: (k: string) => attrs.get(k),
    setAttribute: (k: string, v: string) => attrs.set(k, v),
  };
  const unrelated = { ...photo, closest: () => ({ id: 'other' }) };
  expect(hooks[key].set(unrelated, wrong, key)).toBeUndefined();
  expect(previous.set).toHaveBeenCalledWith(unrelated, wrong, key);
  if (hooks[key].set(photo, wrong, key) === undefined) attrs.set(key, wrong);
  expect([attrs.get('src'), attrs.get(key)]).toEqual([src, src]);
  controller.abort();
  expect(hooks[key]).toBe(previous);
  expect(body.off).toHaveBeenCalledWith('click.stnAvatarZoom');
});
