import { afterEach, expect, it, vi } from 'vitest';
import { applyPresetChanges, presetChanges, reconcilePresetSwitches } from './presetUpdate';
import { importChatPreset } from '../tools/importChatPreset';

const choose = vi.hoisted(() => vi.fn());
const saveBlob = vi.hoisted(() => vi.fn());
vi.mock('../st/saveFile', () => ({ saveSingleBlob: saveBlob }));
vi.mock('../ui/ImportUpdates', () => ({ chooseUpdates: choose }));
afterEach(() => { vi.unstubAllGlobals(); choose.mockReset(); });

const prompt = (identifier: string, name: string, content = '本地') => ({ identifier, name, content, role: 'system' });
const local = () => ({
  prompts: [prompt('a', '甲'), prompt('b', '乙'), prompt('c', '丙')],
  prompt_order: [100001, 100000, 42].map(character_id => ({
    character_id, order: ['b', 'a'].map(identifier => ({ identifier, enabled: character_id === 100000, extra: true })),
  })),
  temperature: 0.7, custom_url: 'local', extensions: { regex_scripts: [{ id: 'r' }], unknown: 1 },
});

it('标识优先于名称，唯一同名沿用本地标识，保留未选、独有、开关、顺序和扩展', () => {
  const original = local();
  const before = structuredClone(original);
  const rows = presetChanges(original, [
    { ...prompt('b', '甲', '新乙'), enabled: true, extensions: { script: 'never' } },
    prompt('new-c', '丙', '新丙'), prompt('new', '丁', '新丁'),
  ]);
  expect(rows.map(r => r.targetId)).toEqual(['b', 'c', undefined, undefined]);
  const merged = applyPresetChanges(original, rows, new Set([0, 1, 2, 3]));
  expect(merged.prompts).toEqual([before.prompts[0], prompt('b', '甲', '新乙'), prompt('c', '丙', '新丙'),
    { ...prompt('new', '丁', '新丁'), marker: false, system_prompt: false }]);
  expect(merged.prompt_order.map(b => b.order)).toEqual(before.prompt_order.map((b, i) => i === 2 ? b.order :
    [...b.order, { identifier: 'new', enabled: false }]));
  expect(merged.extensions).toEqual(before.extensions);
  expect(applyPresetChanges(original, rows, new Set([1])).prompts[1]).toEqual(before.prompts[1]);
  expect(original).toEqual(before);
});

it('重复标识、同名多义、抢占标识匹配、占位槽和无效条目一律不能覆盖', () => {
  const base = local();
  base.prompts.push(prompt('d', '甲'));
  const rows = presetChanges(base, [prompt('x', '甲'), prompt('b', '乙', '一'), prompt('b', '乙', '二'),
    prompt('z', '丙', '冒用'), prompt('c', '丙'), { identifier: 'lost', name: '缺正文' },
    { ...prompt('m', '占位'), marker: true }, prompt('', '没有标识')]);
  expect(rows.every(r => r.blocked)).toBe(true);
  expect(applyPresetChanges(base, rows, new Set(rows.map((_, i) => i)))).toEqual(base);
});

it('基线区分双方改动和仅本地改动，所有差异都必须显式勾选', () => {
  const base = local();
  const old = [prompt('a', '甲', '原甲'), prompt('b', '乙', '原乙'), prompt('c', '丙')];
  const rows = presetChanges(base, [prompt('a', '甲', '新甲'), old[1], prompt('c', '丙', '新丙')], old);
  expect(rows[0].detail).toContain('冲突');
  expect(rows[1].detail).toContain('仅本地修改');
  expect(rows[2].detail).toContain('修改 · 标识一致');
  expect(applyPresetChanges(base, rows, new Set())).toEqual(base);
  expect(applyPresetChanges(base, rows, new Set([0])).prompts[0].content).toBe('新甲');
});

it('缝合台按角色分组同步未修改的开关，不串写另一组或覆盖用户手改', () => {
  const saved = local(), live = local(), draft = local();
  live.prompt_order[2].order[0].enabled = true;
  draft.prompt_order[1].order[1].enabled = false;
  reconcilePresetSwitches(draft.prompt_order, saved, live, new Map());
  expect(draft.prompt_order.map(b => b.order.map(o => o.enabled))).toEqual([[false, false], [true, false], [true, false]]);
});

function hostFixture() {
  const saved = local(), live = local();
  live.prompts[1].content = '未保存';
  live.prompts.reverse();
  live.prompt_order[0].order.reverse();
  const list = { presets: [saved], preset_names: { A: 0 } };
  const pm = { getPresetList: () => list, savePreset: vi.fn(), getSelectedPresetName: () => 'A' };
  const host = { mainApi: 'openai', chatCompletionSettings: live, getPresetManager: () => pm,
    eventTypes: {}, eventSource: { emit: vi.fn() }, saveSettingsDebounced: vi.fn() };
  vi.stubGlobal('SillyTavern', { getContext: () => host });
  vi.stubGlobal('document', { querySelector: () => ({ getAttribute: () => null }), querySelectorAll: () => [] });
  return { host, pm, saved, live, list };
}

it('非当前预设的连续空格参与精确匹配，保留同目录的单空格版本', async () => {
  const { host, pm, list } = hostFixture();
  const untouched = local();
  list.presets.push(untouched, local());
  Object.assign(list.preset_names, { 'A B': 1, 'A  B': 2 });
  choose.mockResolvedValue(new Set([0]));
  await importChatPreset(host, 'A  B', { prompts: [prompt('a', '甲', '已更新')] });
  expect(pm.savePreset.mock.calls[0][0]).toBe('A  B');
  expect(list.presets[1]).toEqual(local());
  expect(list.presets[2].prompts[0].content).toBe('已更新');
});

it('备份原件读取存盘版，去除敏感连接信息，不夹带面板草稿', async () => {
  const { host, saved, pm } = hostFixture();
  Object.assign(saved, { proxy_password: 'example', custom_include_headers: 'example' });
  choose.mockImplementation(async ({ backup }) => { await backup(); return null; });
  await importChatPreset(host, 'A', { prompts: [prompt('a', '甲', '已更新')] });
  expect(JSON.parse(await saveBlob.mock.calls[0][0].text())).toEqual(local());
  expect(pm.savePreset).not.toHaveBeenCalled();
});

it('同名按项更新只提交提示词，不引入连接或触发整套导入。面板和存盘各自保留未选内容', async () => {
  const { host, pm, saved, live, list } = hostFixture();
  choose.mockResolvedValue(new Set([0]));
  expect(await importChatPreset(host, 'a', { prompts: [prompt('a', '甲', '新甲')], custom_url: 'new' })).toBe(true);
  expect(host.eventSource.emit).not.toHaveBeenCalled();
  const expected = { ...saved, prompts: [prompt('a', '甲', '新甲'), ...saved.prompts.slice(1)] };
  expect(pm.savePreset).toHaveBeenCalledWith('A', expected, { skipUpdate: true });
  expect(list.presets[0]).toEqual(expected);
  expect(live.prompts.map(p => p.content)).toEqual(['本地', '未保存', '新甲']);
  expect(live.prompt_order[0].order[0].identifier).toBe('a');
});

it.each(['新增', '删除'])('面板已%s条目时不会按行号改写磁盘的其他条目', async action => {
  const { pm, host, live } = hostFixture();
  if (action === '新增') live.prompts.unshift(prompt('x', '未保存条目'));
  else {
    live.prompts.pop();
    for (const bucket of live.prompt_order) bucket.order = bucket.order.filter(row => row.identifier !== 'a');
  }
  choose.mockResolvedValue(new Set([0]));
  const next = action === '新增' ? prompt('x', '未保存条目', '替换') : prompt('a', '甲', '替换');
  await expect(importChatPreset(host, 'A', { prompts: [next] })).rejects.toThrow(/未保存|无法安全追加/);
  expect(pm.savePreset).not.toHaveBeenCalled();
});

it.each(['取消', '面板变化', '原件变化', '切换连接', '卡内同名'])('预设对比期间%s不写入', async action => {
  const { pm, host, saved, live } = hostFixture();
  choose.mockImplementation(() => {
    if (action === '取消') return null;
    if (action === '原件变化') saved.temperature++;
    if (action === '面板变化') live.prompts[0].content = '另一份';
    if (action === '切换连接') host.mainApi = 'changed';
    if (action === '卡内同名') Object.assign(host, { presets: { getSelected: () => ({ name: 'A', origin: { kind: 'character' } }) } });
    return new Set([0]);
  });
  const result = importChatPreset(host, 'A', { prompts: [prompt('a', '甲', '新甲')] });
  if (action === '取消') expect(await result).toBe(false);
  else await expect(result).rejects.toThrow();
  expect(pm.savePreset).not.toHaveBeenCalled();
});
