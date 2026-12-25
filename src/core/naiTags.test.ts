import { describe, expect, it } from 'vitest';
import { buildDirectorPrompt, splitCleanTags, toNaiCharCaptionPrompt, validateAndAssemblePrompts, type DirectorScenePlan } from './illust';
import { anchorToRosterEntry, composeRosterStaticTags, normalizeRosterEntry } from './charRoster';
import { dedupeNaiGlobalTags, removeLockedNaiTags, splitNaiTags } from './naiTags';

const fixed = '1.3::white hair, very long hair::, half crown braid, black hair bows, side-swept bangs, long sidelocks, 1.5::amber eyes::, tareme, -1::freckles, facepaint::';
const dynamic = 'pure white hair, waist-length long hair, twin braids, black hair ribbons, parted bangs, sidelocks, golden eyes, droopy eyes, 1.2::blue eyes, smile, blue scarf::, freckles, looking at viewer, white dress';
const anchor = { name: 'Alice', subjectTag: '1girl' as const, tags: fixed, updatedAt: '2026' };
const plan: DirectorScenePlan = {
  cast: 'char', anchorText: 'Alice waved.', captionZh: '挥手', charDynamicTags: dynamic, userDynamicTags: '',
  interactionTags: 'upper body, visual novel cg', sceneTags: 'garden, otome game cg',
  presentCharacters: [{ name: 'Alice', dynamicTags: dynamic, nl: 'She smiles and waves.' }],
  nlSummary: 'A garden at dawn.',
};
const style = { id: 'test', name: 'test', updatedAt: '2026', prefixTags: '1.3::visual novel cg, otome game cg::', suffixTags: 'masterpiece, visual novel cg', negativeTags: '' };

describe('weighted NovelAI scopes and fixed identity', () => {
  it.each([
    ['black hair', '1.3::long hair::', 'white hair'],
    ['short hair', '1.3::white hair::', 'long hair'],
  ])('只改变 %s 时，另一项保留原权重', (change, keep, drop) => {
    const roster = [normalizeRosterEntry({ name: 'Alice', sex: '1girl', hair: '1.3::long white hair::' })!];
    const result = validateAndAssemblePrompts({
      plan: { ...plan, charDynamicTags: change, presentCharacters: [{ name: 'Alice', dynamicTags: change, form: 'outfit_hair' }] },
      roster, charName: 'Alice', backend: 'novelai',
    }).characterPrompts[0].prompt;
    expect(result).toContain(keep);
    expect(result).toContain(change);
    expect(result).not.toContain(drop);
  });

  it('分离复合发色和发长，负权重仅排除指定特征', () => {
    expect(removeLockedNaiTags('1.2::long white hair, smile::', 'white hair', true)).toBe('1.2::long hair, smile::');
    expect(removeLockedNaiTags('dark blue very long hair', 'short hair', true)).toBe('dark blue hair');
    expect(removeLockedNaiTags('white hair, black hair, smile', '-1::black hair::', true)).toBe('white hair, smile');
  });

  it('keeps grouped weights intact, even when a member appeared earlier', () => {
    const group = '1.3::white hair, 0.7::blue eyes, smile::, black ribbon::';
    expect(splitNaiTags('white hair, ' + group + ', [soft light, bokeh]')).toEqual(['white hair', group, '[soft light, bokeh]']);
    expect(splitCleanTags(group + ', ' + group)).toEqual([group]);
    expect(splitNaiTags('1.3::white hair, 0.7::blue eyes::')).toEqual(['1.3::white hair, 0.7::blue eyes::::']);
    expect(removeLockedNaiTags('1.2::blue eyes, smile, blue scarf::', 'amber eyes', true)).toBe('1.2::smile, blue scarf::');
    expect(removeLockedNaiTags('2::white hair, smile', 'white hair', true)).toBe('2::smile::');
    expect(removeLockedNaiTags('hair down, hair between eyes, thick bangs, closed eyes, windblown hair, blue shirt', 'half crown braid, side-swept bangs, amber eyes, blue hair', true)).toBe('hair down, hair between eyes, thick bangs, closed eyes, windblown hair, blue shirt');
    expect(toNaiCharCaptionPrompt('1girl, 1.3::solo, white hair, 1girl::, smile')).toBe('girl, 1.3::white hair::, smile');
    expect(composeRosterStaticTags(anchorToRosterEntry(anchor, 'char', 'Alice')!)).toContain('1.3::white hair, very long hair::');
  });

  it('gives weighted global layers precedence over unweighted duplicates', () => {
    expect(dedupeNaiGlobalTags('visual novel cg, 1.3::visual novel cg, otome game cg::, otome game cg, masterpiece'))
      .toBe('1.3::visual novel cg, otome game cg::, masterpiece');
  });

  it.each([false, true])('cleans the real assembled character slot with NL=%s', naiNaturalLanguage => {
    const result = validateAndAssemblePrompts({ plan, charAnchor: anchor, charName: 'Alice', backend: 'novelai', naiNaturalLanguage, style });
    const p = result.characterPrompts[0].prompt;
    expect(p).toContain(fixed);
    expect(p).toContain('1.2::smile, blue scarf::');
    expect(p).toContain('looking at viewer, white dress');
    expect(p).not.toMatch(/pure white hair|waist-length long hair|twin braids|black hair ribbons|parted bangs|golden eyes|droopy eyes|blue eyes/);
    expect(result.basePrompt.match(/visual novel cg/g)).toHaveLength(1);
    expect(result.basePrompt.match(/otome game cg/g)).toHaveLength(1);
    expect(result.basePrompt).toContain(style.prefixTags);
    expect(toNaiCharCaptionPrompt(p, result.characterPrompts[0].nl).includes('She smiles and waves.')).toBe(naiNaturalLanguage);
  });

  it.each([2, 3])('isolates %s characters, including an unbound actor', count => {
    const roster = [
      normalizeRosterEntry({ name: 'Alice', sex: '1girl', rawTags: fixed })!,
      normalizeRosterEntry({ name: 'Bob', sex: '1boy', hair: 'short black hair', eyes: 'green eyes' })!,
    ];
    const actors = [
      plan.presentCharacters![0],
      { name: 'Bob', dynamicTags: 'long white hair, blue eyes, green jacket, sitting' },
      { name: 'Guest', dynamicTags: 'white hair, blue eyes, smiling, red scarf' },
    ].slice(0, count);
    const result = validateAndAssemblePrompts({ plan: { ...plan, cast: 'both', presentCharacters: actors }, roster, charName: 'Alice', userName: 'User', backend: 'novelai' });
    expect(result.characterPrompts).toHaveLength(count);
    expect(result.characterPrompts[0].prompt).toContain('1.3::white hair, very long hair::');
    expect(result.characterPrompts[1].prompt).toContain('short black hair');
    expect(result.characterPrompts[1].prompt).not.toMatch(/long white hair|blue eyes/);
    expect(result.characterPrompts[1].prompt).toContain('green jacket, sitting');
    if (count === 3) expect(result.characterPrompts[2].prompt).toContain('white hair, blue eyes, smiling, red scarf');
    expect(result.basePrompt).not.toMatch(/white hair|green jacket|blue eyes/);
  });

  it('retains complementary traits, changes clothes and only changes appearance for an adapted form', () => {
    const roster = [normalizeRosterEntry({ name: 'Alice', sex: '1girl', hair: '1.3::white hair, very long hair::, wavy hair', eyes: 'amber eyes', outfit: 'blue dress' })!];
    const changed = 'black hair, short hair, white coat, closed eyes, windblown hair, smiling';
    const result = (form?: 'outfit_hair') => validateAndAssemblePrompts({
      plan: { ...plan, charDynamicTags: changed, presentCharacters: [{ name: 'Alice', dynamicTags: changed, form }] },
      roster, charName: 'Alice', backend: 'novelai',
    }).characterPrompts[0].prompt;
    expect(result()).toContain('1.3::white hair, very long hair::');
    expect(result()).not.toMatch(/black hair|short hair|blue dress/);
    expect(result()).toContain('white coat, closed eyes, windblown hair, smiling');
    expect(result('outfit_hair')).toContain('black hair, short hair');
    expect(result('outfit_hair')).not.toMatch(/white hair|very long hair|blue dress/);
    expect(result('outfit_hair')).toContain('amber eyes');
  });

  it('gives the director non-conflicting fixed/dynamic instructions in both modes', () => {
    for (const wantNaturalLanguage of [false, true]) {
      const result = buildDirectorPrompt({ charName: 'Alice', userName: 'Bob', messageText: 'Alice waved.', charAnchor: anchor, backend: 'novelai', wantNaturalLanguage });
      expect(result.system).toContain('已有固定 Tag 只读参考');
      expect(result.user).toContain('常态 dynamicTags、charDynamicTags、userDynamicTags 和 nl 禁止复述');
      expect(result.user).toContain(fixed);
    }
  });

  it('does not apply the NovelAI-specific semantic filter to the SD backend', () => {
    const result = validateAndAssemblePrompts({ plan, charAnchor: anchor, charName: 'Alice', backend: 'sdwebui' });
    expect(result.fullPrompt).toContain('golden eyes');
  });
});
