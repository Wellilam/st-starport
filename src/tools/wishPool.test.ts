import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { buildWishOfflineZip } from '../core/wishPool';
import { IS_PRIVATE_EDITION } from '../privateSlot';
import { installedVersion } from './update';
import { buildWishPayload, collectSafeWishClientEnv, submitWishToCloud } from './wishPool';

vi.mock('./update', () => ({ installedVersion: vi.fn() }));

const version = '3.11.0-test.37';
const post = vi.fn<typeof fetch>();
beforeEach(() => {
  vi.mocked(installedVersion).mockReturnValue(version);
  vi.stubGlobal('window', {
    innerWidth: 390, innerHeight: 844, location: { href: 'https://private.invalid/?key=secret' },
    SillyTavern: { getContext: () => ({ name2: '角色名', chat: [{ mes: '聊天内容' }] }) },
  });
  vi.stubGlobal('navigator', { userAgent: 'Mobile Safari/604.1 https://private.invalid/sk-secret' });
  vi.stubGlobal('localStorage', { getItem: () => null, setItem: vi.fn() });
  vi.stubGlobal('fetch', post.mockResolvedValue(Response.json({ ok: true, wishId: 'test' })));
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.resetAllMocks();
});

it('不将清单中的任意文本或原始浏览器标识当成版本与环境发出', () => {
  vi.mocked(installedVersion).mockReturnValue('3.7.1 https://private.invalid/sk-secret');
  expect(collectSafeWishClientEnv()).toEqual({
    starportVersion: 'unknown', edition: IS_PRIVATE_EDITION ? 'private' : 'public',
    viewport: '390×844', mobile: true, browser: 'Safari',
  });
  vi.mocked(installedVersion).mockReturnValue('3.7.1');
  expect(collectSafeWishClientEnv().starportVersion).toBe('3.7.1');
});

it.each([true, false])('附带环境为 %s 时，模拟投递与 ZIP 都遵守预览和开关', async includeEnv => {
  const env = collectSafeWishClientEnv();
  window.innerHeight = 420;
  const image = { name: '角色名-聊天内容.png', mime: 'image/png', base64: btoa('png'), sizeBytes: 3, previewDataUrl: 'secret' };
  const payload = buildWishPayload({
    category: 'bug', title: '', content: '反馈', author: '', contact: '', includeEnv,
  }, [image], env);
  await submitWishToCloud(payload, 'https://test.invalid/api/wish');
  const options = post.mock.calls[0][1]!;
  expect(options.referrerPolicy).toBe('no-referrer');
  const body = JSON.parse(String(options.body));
  expect(body.images[0].name).toBe('image-1.png');
  expect(options.body).not.toMatch(/secret|private\.invalid|角色名|聊天内容|previewDataUrl/);
  const { archive } = buildWishOfflineZip(payload);
  if (includeEnv) {
    expect(body.clientEnv).toEqual(env);
    expect(body.clientEnv.starportVersion).toBe(version);
    expect(archive.markdown).toContain('viewport: "390×844"');
  } else {
    expect(body).not.toHaveProperty('clientEnv');
    expect(archive.markdown).not.toMatch(/starport_version:|viewport:|edition:|mobile:|browser:|环境/);
  }
});
