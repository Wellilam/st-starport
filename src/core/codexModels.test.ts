import { describe, expect, it, vi } from 'vitest';
import { applicable, catalogPages, matchingPage } from './codexModels';
import type { Recipe } from './starYuanCodex';

const row = (id: number, modelShort: string) => ({id, modelShort, title: 'NAI V5 Full'} as Recipe);
describe('法典适用模型', () => {
  it('只认明确型号，保留本机补标并区分 Medium', () => {
    expect(applicable(row(1, 'V4.5'), {})).toEqual(['未标注']);
    expect(applicable(row(1, 'nai-diffusion-5-full-medium'), {})).toEqual(['NAI V5 Full Medium']);
    expect(applicable(row(1, 'NAI 4.5 Curated'), {1:['NAI V5 Full']})).toEqual(['NAI V5 Full', 'NAI V4.5 Curated']);
  });
  it('带搜索与发布者读完各页，再按多选并集分页，不动跨页勾选', async () => {
    const rows = Array.from({length: 15}, (_, i) => row(i, i === 0 ? '' : i === 14 ? 'V5 Full' : 'nai-diffusion-4-5-full'));
    const selected = new Map([[0, rows[0]], [14, rows[14]]]);
    const load = vi.fn(async (q: string) => ({ total: 15, contributors: [], items: q.endsWith('page=1') ? rows.slice(0,12) : rows.slice(12) }));
    const params = new URLSearchParams('q=ink&contributor=77&page=1');
    const data = await catalogPages(params, true, load);
    expect(load).toHaveBeenLastCalledWith('q=ink&contributor=77&page=2');
    expect(matchingPage(data.items, ['NAI V4.5 Full','NAI V5 Full'], {}, 2)).toEqual({total:14, items:rows.slice(13)});
    expect(matchingPage(data.items, ['未标注'], {}, 1).items).toEqual([rows[0]]);
    expect(matchingPage(data.items, ['未标注'], {0:['NAI V5 Full']}, 1).total).toBe(0);
    expect((await catalogPages(params, false, load)).items).toEqual(rows.slice(12));
    expect([...selected.keys()]).toEqual([0,14]);
  });
  it('分页重复时提示重试', async () => {
    await expect(catalogPages(new URLSearchParams(), true, async () => ({total:2, contributors:[], items:[row(1,'')]}))).rejects.toThrow('分页');
  });
});
