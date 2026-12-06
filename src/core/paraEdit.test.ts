import { describe, expect, it } from 'vitest';
import {
  buildParagraphRewritePrompt,
  cleanRewrittenParagraph,
  locateParagraphInRawMessage,
  locateUnprotectedSubstring,
  normalizeProseForMatch,
  spliceParagraphEdit,
} from './paraEdit';

describe('paraEdit core', () => {
  const sampleRaw = [
    '<thinking>',
    '车厢里的冷气开得很足，先铺垫气氛。',
    '</thinking>',
    '<水印>作者防盗水印</水印>',
    '车厢里的冷气开得很足，玻璃窗上凝着一层薄雾。',
    '',
    '陆承焕偏过头看你，*指尖在方向盘上轻轻敲了两下*：“怎么不说话？”',
    '',
    '“……”',
    '',
    '“……”',
    '',
    '<status>',
    'location: 轿车后座',
    '</status>',
  ].join('\n');

  it('ignores <thinking>, <水印>, and <status> while locating exact Markdown paragraph', () => {
    const hit = locateParagraphInRawMessage(
      sampleRaw,
      '陆承焕偏过头看你，指尖在方向盘上轻轻敲了两下：“怎么不说话？”',
    );
    expect(hit).not.toBeNull();
    expect(hit!.rawSlice).toBe('陆承焕偏过头看你，*指尖在方向盘上轻轻敲了两下*：“怎么不说话？”');
    expect(hit!.prevContext).toContain('玻璃窗上凝着一层薄雾');
    expect(hit!.confidence).toBe(1);

    // First paragraph exists both inside <thinking> and in story body — must never match inside <thinking>!
    const first = locateParagraphInRawMessage(sampleRaw, '车厢里的冷气开得很足，玻璃窗上凝着一层薄雾。');
    expect(first).not.toBeNull();
    expect(first!.start).toBeGreaterThan(sampleRaw.indexOf('</水印>'));
  });

  it('disambiguates duplicate short paragraphs by occurrenceIndex', () => {
    const firstDots = locateParagraphInRawMessage(sampleRaw, '“……”', 0);
    const secondDots = locateParagraphInRawMessage(sampleRaw, '“……”', 1);
    expect(firstDots).not.toBeNull();
    expect(secondDots).not.toBeNull();
    expect(secondDots!.start).toBeGreaterThan(firstDots!.start);
  });

  it('returns null for synthetic regex UI text not present in raw message', () => {
    const miss = locateParagraphInRawMessage(sampleRaw, '当前好感度：85% · 点击展开背包详情');
    expect(miss).toBeNull();
  });

  it('splices edited text and cleanly collapses blank lines on paragraph deletion', () => {
    const hit = locateParagraphInRawMessage(
      sampleRaw,
      '陆承焕偏过头看你，指尖在方向盘上轻轻敲了两下：“怎么不说话？”',
    )!;
    const edited = spliceParagraphEdit(sampleRaw, hit.start, hit.end, '陆承焕收回视线，只是淡淡应了一声。');
    expect(edited).toContain('<thinking>\n车厢里的冷气开得很足');
    expect(edited).toContain('陆承焕收回视线，只是淡淡应了一声。');
    expect(edited).toContain('<status>\nlocation: 轿车后座\n</status>');

    const deleted = spliceParagraphEdit(sampleRaw, hit.start, hit.end, '');
    expect(deleted).not.toContain('方向盘');
    expect(deleted).not.toMatch(/\n{3,}/);
  });

  it('normalizes HTML ruby tags and cleans rewritten LLM output', () => {
    expect(normalizeProseForMatch('<p><ruby>星图<rt>starmap</rt></ruby><em>微光</em></p>')).toBe('星图微光');
    const { system, user } = buildParagraphRewritePrompt({
      charName: '陆承焕',
      userName: '沈梨',
      prevContext: '前文',
      targetParagraph: '原段',
      nextContext: '后文',
      instruction: '改冷淡一点',
    });
    expect(system).toContain('沈梨');
    expect(user).toContain('改冷淡一点');
    expect(cleanRewrittenParagraph('<thinking>先想一下</thinking>\n好的，重写如下：\n他只是垂眸看了你一眼。')).toBe('他只是垂眸看了你一眼。');
  });

  it('locates short selected substring outside <thinking> and <status>', () => {
    const subHit = locateUnprotectedSubstring(sampleRaw, '车厢里的冷气');
    expect(subHit).not.toBeNull();
    expect(subHit!.start).toBeGreaterThan(sampleRaw.indexOf('</水印>'));
    expect(subHit!.rawSlice).toBe('车厢里的冷气');
    expect(locateUnprotectedSubstring(sampleRaw, '轿车后座')).toBeNull();
  });
});
