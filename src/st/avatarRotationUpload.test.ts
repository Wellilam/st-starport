import { afterEach, describe, expect, it, vi } from 'vitest';
import { uint8ToBase64 } from '../core/illust';

describe('avatar rotation original-resolution upload', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.doUnmock('./st');
    vi.resetModules();
  });

  it('uploads exact original image bytes without compression and rejects unsupported formats', async () => {
    const uploaded: Array<{ url: string; body: { image: string; format: string; ch_name: string } }> = [];
    const fetchMock = vi.fn(async (input: string | URL, init?: RequestInit) => {
      uploaded.push({
        url: String(input),
        body: JSON.parse(String(init?.body ?? '{}')) as { image: string; format: string; ch_name: string },
      });
      return new Response(JSON.stringify({ path: `/user/images/starport_avatar_rotation/u-${uploaded.length}.png` }), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      });
    });

    vi.stubGlobal('location', { href: 'http://localhost:8000/', origin: 'http://localhost:8000' });
    vi.stubGlobal('fetch', fetchMock);
    vi.doMock('./st', () => ({
      ctx: () => ({ getRequestHeaders: () => ({ 'Content-Type': 'application/json' }) }),
      currentCharacter: () => undefined,
      peekSettings: () => ({}),
      saveSettings: vi.fn(),
      settings: () => ({}),
    }));

    const { uploadRotationImage } = await import('./avatarRotation');

    const cases: Array<{ mime: string; format: string; name: string; bytes: Uint8Array<ArrayBuffer> }> = [
      { mime: 'image/png', format: 'png', name: 'full.png', bytes: new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10, 1, 2, 3]) },
      { mime: 'image/jpeg', format: 'jpg', name: 'full.jpg', bytes: new Uint8Array([255, 216, 255, 224, 9, 8, 7]) },
      { mime: 'image/webp', format: 'webp', name: 'full.webp', bytes: new Uint8Array([82, 73, 70, 70, 4, 5, 6, 7]) },
      { mime: 'image/gif', format: 'gif', name: 'anim.gif', bytes: new Uint8Array([71, 73, 70, 56, 57, 97, 1, 0]) },
    ];

    for (const c of cases) {
      const file = new File([c.bytes], c.name, { type: c.mime });
      const res = await uploadRotationImage(file);
      expect(res.name).toBe(c.name);
      const sent = uploaded.at(-1)!;
      expect(sent.url).toBe('/api/images/upload');
      expect(sent.body.format).toBe(c.format);
      expect(sent.body.image).toBe(uint8ToBase64(c.bytes));
    }

    await expect(
      uploadRotationImage(new File(['<svg/>'], 'bad.svg', { type: 'image/svg+xml' })),
    ).rejects.toThrow('请选择 PNG、JPEG、WebP 或 GIF 图片。');
  });

  it('prefers full-resolution URL when copying a same-origin thumbnail and falls back on 404', async () => {
    const requested: string[] = [];
    const uploadedBytes: string[] = [];
    const hiResBytes = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10, 99, 99]);
    const thumbBytes = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10, 11, 22]);
    let hiResStatus = 200;

    const fetchMock = vi.fn(async (input: string | URL, init?: RequestInit) => {
      const url = String(input);
      requested.push(url);
      if (url === '/api/images/upload') {
        const body = JSON.parse(String(init?.body ?? '{}')) as { image: string };
        uploadedBytes.push(body.image);
        return new Response(JSON.stringify({ path: `/user/images/starport_avatar_rotation/c-${uploadedBytes.length}.png` }), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        });
      }
      if (url.endsWith('/User Avatars/alice.png')) {
        return new Response(hiResStatus === 200 ? hiResBytes : null, {
          status: hiResStatus,
          headers: { 'content-type': 'image/png' },
        });
      }
      if (url.includes('/thumbnail?type=persona&file=alice.png')) {
        return new Response(thumbBytes, {
          status: 200,
          headers: { 'content-type': 'image/png' },
        });
      }
      return new Response(null, { status: 404 });
    });

    vi.stubGlobal('location', { href: 'http://localhost:8000/', origin: 'http://localhost:8000' });
    vi.stubGlobal('fetch', fetchMock);
    vi.doMock('./st', () => ({
      ctx: () => ({ getRequestHeaders: () => ({ 'Content-Type': 'application/json' }) }),
      currentCharacter: () => undefined,
      peekSettings: () => ({}),
      saveSettings: vi.fn(),
      settings: () => ({}),
    }));

    const { copyCurrentRotationImage } = await import('./avatarRotation');

    const first = await copyCurrentRotationImage('/thumbnail?type=persona&file=alice.png');
    expect(first.original).toBe(true);
    expect(requested.slice(0, 2)).toEqual(['/User Avatars/alice.png', '/api/images/upload']);
    expect(uploadedBytes[0]).toBe(uint8ToBase64(hiResBytes));

    requested.length = 0;
    hiResStatus = 404;
    const second = await copyCurrentRotationImage('/thumbnail?type=persona&file=alice.png');
    expect(second.original).toBe(true);
    expect(requested[0]).toBe('/User Avatars/alice.png');
    expect(requested[1]).toBe('http://localhost:8000/thumbnail?type=persona&file=alice.png');
    expect(requested[2]).toBe('/api/images/upload');
    expect(uploadedBytes[1]).toBe(uint8ToBase64(thumbBytes));
  });
});
