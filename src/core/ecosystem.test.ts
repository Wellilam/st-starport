import { describe, expect, it } from 'vitest';
import {
  decodeCardIllustTarget,
  decodeWardrobeSnapKey,
  describeNpcAffinity,
  encodeCardIllustTarget,
  encodeWardrobeSnapKey,
  formatPlayDuration,
  groupWardrobeFolders,
} from './ecosystem';

describe('ecosystem pure helpers', () => {
  it('groups flat and two-level nested wardrobe folders without duplicates', () => {
    const res = groupWardrobeFolders([
      '现代日常/校园',
      '现代日常/职场',
      '现代日常/校园',
      '西幻奇谭',
      '',
      '古风仙侠/宗门',
    ]);
    expect(res).toEqual([
      { topCategory: '现代日常', fullNames: ['现代日常/校园', '现代日常/职场'] },
      { topCategory: '西幻奇谭', fullNames: ['西幻奇谭'] },
      { topCategory: '古风仙侠', fullNames: ['古风仙侠/宗门'] },
    ]);
    expect(groupWardrobeFolders(null)).toEqual([]);
  });

  it('formats persona playtime durations cleanly', () => {
    expect(formatPlayDuration(0)).toBe('');
    expect(formatPlayDuration(-500)).toBe('');
    expect(formatPlayDuration(30_000)).toBe('<1分钟');
    expect(formatPlayDuration(25 * 60_000)).toBe('25分钟');
    expect(formatPlayDuration(120 * 60_000)).toBe('2小时');
    expect(formatPlayDuration(155 * 60_000)).toBe('2小时35分');
  });

  it('maps BaiBaiBook inner and outer NPC affinity levels [-2..2]', () => {
    expect(describeNpcAffinity('inner', 2)).toEqual({ text: '感情深厚', tone: 'accent' });
    expect(describeNpcAffinity('inner', -1)).toEqual({ text: '心存抵触', tone: 'bad' });
    expect(describeNpcAffinity('outer', -1)).toEqual({ text: '冷淡疏远', tone: 'dim' });
    expect(describeNpcAffinity('outer', 1)).toEqual({ text: '友善亲近', tone: 'ok' });
    expect(describeNpcAffinity('inner', null)).toBeNull();
    expect(describeNpcAffinity('outer', 99)).toBeNull();
  });

  it('encodes and decodes per-card illustration targets and wardrobe snapshots', () => {
    const styleKey = encodeCardIllustTarget({ kind: 'style', id: 'preset_liuli' });
    expect(styleKey).toBe('style:preset_liuli');
    expect(decodeCardIllustTarget(styleKey)).toEqual({ kind: 'style', id: 'preset_liuli' });

    const planKey = encodeCardIllustTarget({ kind: 'plan', id: 'plan_beast' });
    expect(decodeCardIllustTarget(planKey)).toEqual({ kind: 'plan', id: 'plan_beast' });

    const gptKey = encodeCardIllustTarget({ kind: 'gpt', id: 'gpt-cinematic-illust' });
    expect(gptKey).toBe('gpt:gpt-cinematic-illust');
    expect(decodeCardIllustTarget(gptKey)).toEqual({ kind: 'gpt', id: 'gpt-cinematic-illust' });
    expect(decodeCardIllustTarget('invalid')).toBeNull();

    const snapKey = encodeWardrobeSnapKey('user_1.png', 'snap_winter');
    expect(snapKey).toBe('user_1.png::snap_winter');
    expect(decodeWardrobeSnapKey(snapKey)).toEqual({ avatarId: 'user_1.png', presetId: 'snap_winter' });
    expect(decodeWardrobeSnapKey('broken')).toBeNull();
  });
});
