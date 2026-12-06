import { describe, expect, it } from 'vitest';
import {
  buildFloorCatalogEntries,
  extractFloorCatalogTitle,
  extractSafeStyleCss,
  partitionChatFloors,
} from './readingTools';

describe('readingTools pure algorithms', () => {
  it('extracts Floor #0 <style> blocks cleanly and ignores script tags', () => {
    const mes = `
      <style>
        .card-header { color: #d4af37; }
      </style>
      <div class="card-header">序幕</div>
      <script>alert(1)</script>
      <style>.card-footer { opacity: 0.8; }</style>
    `;
    const css = extractSafeStyleCss(mes);
    expect(css).toContain('.card-header { color: #d4af37; }');
    expect(css).toContain('.card-footer { opacity: 0.8; }');
    expect(css).not.toContain('alert(1)');
  });

  it('partitions long chat floor lists into offscreen hibernate and bottom awake tail', () => {
    const shortList = [0, 1, 2, 3, 4];
    expect(partitionChatFloors(shortList, 8, 12)).toEqual({ hibernate: [], awake: [0, 1, 2, 3, 4] });

    const longList = Array.from({ length: 15 }, (_, i) => i);
    const part = partitionChatFloors(longList, 5, 10);
    expect(part.hibernate).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
    expect(part.awake).toEqual([10, 11, 12, 13, 14]);
  });

  it('extracts scene headers, chapters, markdown headings, and narrative snippets with zero tokens', () => {
    const scene = extractFloorCatalogTitle(
      '<thinking>先构思剧情</thinking>\n〔5 月 19 日 星期日 20:55 - 拉萨瑞吉度假酒店门廊〕\n“那敢情好！”白玛洛珠笑道。',
    );
    expect(scene.hasHeading).toBe(true);
    expect(scene.title).toContain('5 月 19 日');
    expect(scene.title).not.toContain('先构思剧情');

    const chapter = extractFloorCatalogTitle('第三章 风雪夜归人\n外头的雪越下越大了。');
    expect(chapter.hasHeading).toBe(true);
    expect(chapter.title).toBe('第三章 风雪夜归人');

    const narrative = extractFloorCatalogTitle('白玛洛珠盘腿坐在羊毛藏毯上，看着微信群里弹出的消息乐出了声。随后他起了身。');
    expect(narrative.hasHeading).toBe(false);
    expect(narrative.title).toContain('白玛洛珠盘腿坐在羊毛藏毯上');
  });

  it('builds floor catalog entries with AI/all/bookmark filters and #floor number search', () => {
    const chat = [
      { name: '高位禁锢', is_user: false, mes: '〔序幕 · 雪域初逢〕\n风吹过经幡。' },
      { name: '我', is_user: true, mes: '跟陆老板约好明早七点半去早市淘蜜蜡。' },
      { name: '高位禁锢', is_user: false, mes: '第二章 冲赛康早市\n天刚蒙蒙亮，巷口已经热闹起来。' },
    ];
    const bookmarks = { '2': '早市淘老蜜蜡名场面' };

    const aiOnly = buildFloorCatalogEntries(chat, { bookmarks, filter: 'ai' });
    expect(aiOnly.totalCount).toBe(3);
    expect(aiOnly.aiCount).toBe(2);
    expect(aiOnly.bookmarkCount).toBe(1);
    expect(aiOnly.items.map((x) => x.mesId)).toEqual([0, 2]);
    expect(aiOnly.items[1].displayTitle).toBe('早市淘老蜜蜡名场面');

    const starred = buildFloorCatalogEntries(chat, { bookmarks, filter: 'bookmarked' });
    expect(starred.items.map((x) => x.mesId)).toEqual([2]);

    const byFloorNum = buildFloorCatalogEntries(chat, { bookmarks, filter: 'all', query: '#1' });
    expect(byFloorNum.items.map((x) => x.mesId)).toEqual([1]);
  });
});
