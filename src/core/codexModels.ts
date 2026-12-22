import { NAI_MODELS } from './illust';
import type { Recipe } from './starYuanCodex';

export const labels = NAI_MODELS.map(m => m.label.split('（')[0].replace('Diffusion ', ''));
export const unknownModel = '未标注';
export const marksKey = 'starmap_tools.codex.models.v1';
export type Marks = Record<number, string[]>;

export function applicable(item: Pick<Recipe, 'modelShort' | 'id'>, marks: Marks) {
  const text = item.modelShort?.trim().toLowerCase();
  const index = NAI_MODELS.findIndex(({id, label}, i) => {
    const short = labels[i].replace(/^NAI (Anime )?V/, '');
    return [id, label, label.split('（')[0], labels[i], 'NAI ' + short, 'V' + short, short]
      .some(v => v.toLowerCase() === text);
  });
  const result = new Set(marks[item.id]);
  if (index >= 0) result.add(labels[index]);
  return result.size ? [...result] : [unknownModel];
}

export function matchingPage(rows: Recipe[], wanted: string[], marks: Marks, page: number) {
  const matches = rows.filter(row => applicable(row, marks).some(label => wanted.includes(label)));
  return { items: matches.slice((page - 1) * 12, page * 12), total: matches.length };
}

type Page = { items: Recipe[]; total: number; contributors: {qq: string; name: string}[] };
export async function catalogPages(params: URLSearchParams, all: boolean, load: (query: string) => Promise<Page>) {
  const data = await load(params.toString());
  if (!all) return data;
  const seen = new Set(data.items.map(item => item.id));
  for (let page = 2; data.items.length < data.total; page++) {
    params.set('page', String(page));
    const next = await load(params.toString());
    if (!next.items.length || next.total !== data.total || next.items.some(item => seen.has(item.id)))
      throw new Error('法典分页发生变化，请重新加载。');
    for (const item of next.items) seen.add(item.id);
    data.items.push(...next.items);
  }
  return data;
}
