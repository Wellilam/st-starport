import { describe, expect, it } from 'vitest';
import { computeSmartFolderSuggestions, extractBracketPrefix, normalizeFolderName } from './charFolders';

describe('charFolders smart suggestions & helpers', () => {
  it('extracts bracket series prefixes while ignoring noisy markers', () => {
    expect(extractBracketPrefix('【深空学院】陆沉')).toBe('深空学院');
    expect(extractBracketPrefix('[18+] 测试卡')).toBe('');
    expect(normalizeFolderName('  古风   仙侠  ')).toBe('古风 仙侠');
  });

  it('suggests prefix series and clean genre tags while skipping spam tags', () => {
    const cards = [
      { avatar: 'a.png', name: '【山海录】白泽', tags: ['male', 'nsfw', '古风'] },
      { avatar: 'b.png', name: '【山海录】重明', tags: ['male', '古风'] },
      { avatar: 'c.png', name: '沈清晏', tags: ['古风', '18+'] },
    ];
    const res = computeSmartFolderSuggestions(cards, []);
    expect(res.map((x) => x.name)).toEqual(['山海录', '古风']);
  });
});
