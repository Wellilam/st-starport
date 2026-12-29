import { describe, expect, it } from 'vitest';
import { menuRows, moveMenuRow, removeMenuGroup, toggleMenuFold, uniqueEntries, type MenuLayout } from './menuLayout';
import { searchGlobalResources, type GlobalSearchSources } from './globalSearch';

describe('菜单管理', () => {
  const keys = ['a', 'b', 'c', 'd'];
  it('keeps missing or ambiguous identifiers out of persisted choices', () => {
    expect(uniqueEntries(['dup', '', 'b', 'dup'].map(key => ({ key })))).toEqual([{ key: 'b' }]);
  });
  it('keeps unloaded slots, appends late entries and retains hidden choices', () => {
    const prefs = moveMenuRow({ hidden: ['b'], order: ['a', 'absent', 'b', 'c'] }, keys, 'c', 'a');
    const rows = menuRows([...keys, 'absent', 'new'], JSON.parse(JSON.stringify(prefs)));
    expect(rows.map(r => r.key)).toEqual(['c', 'a', 'absent', 'b', 'd', 'new']);
    expect(rows.filter(r => r.hidden).map(r => r.key)).toEqual(['b']);
    expect(rows.at(-1)).toEqual({ key: 'new', group: '常规', hidden: false });
  });
  it('orders pinned, standard, custom and more groups, including cross-group drags', () => {
    const prefs: MenuLayout = { places: { d: '常用', b: '写作', a: '更多' }, groups: ['写作'] };
    expect(menuRows(keys, prefs).map(r => r.key)).toEqual(['d', 'c', 'b', 'a']);
    const changed = moveMenuRow(prefs, keys, 'b', 'd');
    expect(menuRows(keys, changed).slice(0, 2).map(r => r.group)).toEqual(['常用', '常用']);
    expect(removeMenuGroup(prefs, '写作').places).toEqual({ d: '常用', a: '更多' });
  });
  it('retains collapsed groups and an explicitly opened more group after serialization', () => {
    const first = toggleMenuFold({ groups: ['写作'] }, '写作');
    expect(first.folded).toEqual(['更多', '写作']);
    const opened = toggleMenuFold(first, '更多');
    const restored = JSON.parse(JSON.stringify(opened));
    expect(restored.folded).toEqual(['写作']);
    expect(removeMenuGroup(restored, '写作').folded).toEqual([]);
  });
  it('finds the settings deep link by the original feature name', () => {
    const sources: GlobalSearchSources = { modules: [], cards: [], presets: [], worlds: [], personas: [], regexes: [], plugins: [], themes: [] };
    expect(searchGlobalResources('菜单精简器', sources).flatMap(g => g.items).map(i => i.shortcutId)).toContain('settings:menus');
  });
});
