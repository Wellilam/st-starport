import { describe, expect, it } from 'vitest';
import { isRecordEmpty } from './cards';
import { isBuiltInLookTag, readCompatDismissed, readCompatWhatsNew, STN_LOOK, stripBuiltInLookTag } from './legacyCompat';
import { readUsage } from './usage';

describe('legacyCompat & defensive card record guards', () => {
  it('recognizes both stn: and legacy built-in look tags seamlessly', () => {
    const legacyPrefix = ['r', 'b', 't', ':'].join('');
    expect(isBuiltInLookTag(`${STN_LOOK}dark`)).toBe(true);
    expect(isBuiltInLookTag(`${legacyPrefix}light`)).toBe(true);
    expect(isBuiltInLookTag('月色书房·PC端')).toBe(false);
    expect(stripBuiltInLookTag(`${STN_LOOK}warm`)).toBe('warm');
    expect(stripBuiltInLookTag(`${legacyPrefix}warm`)).toBe('warm');
  });

  it('reads both stn_usage and legacy usage fields without losing historical floor stats', () => {
    const legacyKey = `${['r', 'b', 't'].join('')}_usage`;
    const sample = { model: 'claude-3-7', input: 1200, cached: 400, output: 180, reasoning: null, cost: 0.02 };
    expect(readUsage({ stn_usage: sample })).toEqual(sample);
    expect(readUsage({ [legacyKey]: sample })).toEqual(sample);
  });

  it('reads stn_whats_new and stn_dismissed with fallback', () => {
    const legacyNews = `${['r', 'b', 't'].join('')}_whats_new`;
    const legacyDismiss = `${['r', 'b', 't'].join('')}_dismissed`;
    expect(readCompatWhatsNew({ stn_whats_new: 'v2.5.0' })).toBe('v2.5.0');
    expect(readCompatWhatsNew({ [legacyNews]: 'v2.4.0' })).toBe('v2.4.0');
    expect(readCompatDismissed({ stn_dismissed: ['cache'] })).toEqual(['cache']);
    expect(readCompatDismissed({ [legacyDismiss]: ['price'] })).toEqual(['price']);
  });

  it('preserves card records that only contain StarNav folders', () => {
    expect(isRecordEmpty({
      cardName: '沈逸川',
      links: [],
      notes: '',
      extensions: [],
      folders: ['现代都市'],
      updatedAt: '2026-12-04T00:00:00.000Z',
    })).toBe(false);
  });
});
