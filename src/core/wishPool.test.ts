import { describe, expect, it } from 'vitest';
import { extractAllEntriesFromZip } from './illust';
import {
  buildWishMarkdownFiles,
  buildWishOfflineZip,
  deriveWishTitle,
  MAX_WISH_IMAGE_BYTES,
  normalizeWishEndpointUrl,
  sanitizeWishSlug,
  validateWishSubmission,
} from './wishPool';

describe('WishPool — Markdown & relative asset archive builder', () => {
  it('derives clean title from content when title is omitted and sanitizes unsafe path chars', () => {
    expect(deriveWishTitle('', '# 希望世界书支持按标签批量导出\n第二行详细说明')).toBe('希望世界书支持按标签批量导出');
    expect(deriveWishTitle('  预设 / 世界书 : 导入?  ', '正文')).toBe('预设 / 世界书 : 导入?');
    expect(sanitizeWishSlug('预设 / 世界书 : 导入?*<>')).toBe('预设-世界书-导入');
  });

  it('normalizes worker root URLs and explicit API paths', () => {
    expect(normalizeWishEndpointUrl('https://starport-wishes.demo.workers.dev')).toBe(
      'https://starport-wishes.demo.workers.dev/api/wish',
    );
    expect(normalizeWishEndpointUrl('https://starport-wishes.demo.workers.dev/')).toBe(
      'https://starport-wishes.demo.workers.dev/api/wish',
    );
    expect(normalizeWishEndpointUrl('https://wish.example.com/custom/hook')).toBe(
      'https://wish.example.com/custom/hook',
    );
    expect(normalizeWishEndpointUrl('not-a-url')).toBe('');
  });

  it('validates empty payloads, max image count, and per-image byte caps', () => {
    expect(validateWishSubmission({ category: 'wish', content: '   ', images: [] }).ok).toBe(false);
    expect(validateWishSubmission({ category: 'wish', content: '希望加个夜间定时提醒', images: [] }).ok).toBe(true);

    const tinyImg = { name: 'a.webp', mime: 'image/webp', base64: btoa('fake-webp-bytes'), sizeBytes: 15 };
    expect(
      validateWishSubmission({
        category: 'bug',
        content: '',
        images: [tinyImg],
      }).ok,
    ).toBe(true);

    expect(
      validateWishSubmission({
        category: 'bug',
        content: '超多图',
        images: [tinyImg, tinyImg, tinyImg, tinyImg, tinyImg],
      }).ok,
    ).toBe(false);

    const hugeBase64 = 'A'.repeat(Math.ceil(((MAX_WISH_IMAGE_BYTES + 2048) * 4) / 3));
    expect(
      validateWishSubmission({
        category: 'bug',
        content: '超大单图',
        images: [{ name: 'big.png', mime: 'image/png', base64: hugeBase64, sizeBytes: MAX_WISH_IMAGE_BYTES + 2048 }],
      }).ok,
    ).toBe(false);
  });

  it('builds wishes/YYYY-MM-DD_HHmmss_*.md with YAML frontmatter and ./assets/* image links, plus unpackable ZIP', async () => {
    const fixedDate = new Date('2026-12-07T11:20:35.000Z'); // 19:20:35 UTC+8
    const fakeImgBytes = new Uint8Array([82, 73, 70, 70, 1, 2, 3, 4]);
    const fakeB64 = btoa(String.fromCharCode(...fakeImgBytes));

    const built = buildWishMarkdownFiles(
      {
        category: 'wish',
        title: '世界书增加批量改深度',
        content: '希望能勾选多条世界书条目后一键把 @D 改成 2，调大预设的时候超级省时间！',
        author: '小星',
        images: [
          {
            name: 'shot1.webp',
            mime: 'image/webp',
            base64: fakeB64,
            width: 1080,
            height: 1420,
            sizeBytes: fakeImgBytes.byteLength,
          },
        ],
        clientEnv: {
          starportVersion: '3.1.8',
          edition: 'public',
          viewport: '390×844',
          mobile: true,
          browser: 'Safari',
        },
      },
      { now: fixedDate, shortId: 'ab12cd' },
    );

    expect(built.mdPath).toBe('wishes/2026-12-07_192035_许愿_世界书增加批量改深度_ab12cd.md');
    expect(built.assetFiles).toHaveLength(1);
    expect(built.assetFiles[0].path).toBe('wishes/assets/2026-12-07_ab12cd_1.webp');
    expect(built.markdown).toContain('status: "open"');
    expect(built.markdown).toContain('category: "wish"');
    expect(built.markdown).toContain('author: "小星"');
    expect(built.markdown).toContain('![附图 1](./assets/2026-12-07_ab12cd_1.webp)');

    const zipOut = buildWishOfflineZip(
      {
        category: 'wish',
        title: '世界书增加批量改深度',
        content: '测试离线 ZIP 结构',
        images: [{ name: 'shot1.webp', mime: 'image/webp', base64: fakeB64, sizeBytes: fakeImgBytes.byteLength }],
      },
      { now: fixedDate, shortId: 'ab12cd' },
    );
    const entries = await extractAllEntriesFromZip(zipOut.zipBytes);
    expect(entries.map((e) => e.path)).toEqual([
      'wishes/2026-12-07_192035_许愿_世界书增加批量改深度_ab12cd.md',
      'wishes/assets/2026-12-07_ab12cd_1.webp',
    ]);
  });
});
