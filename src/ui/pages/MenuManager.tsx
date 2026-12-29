import { useEffect, useRef, useState } from 'preact/hooks';
import { menuGroups, menuRows, moveMenuRow, removeMenuGroup, toggleMenuFold, type MenuArea, type MenuLayout } from '../../core/menuLayout';
import { matchSearch } from '../../core/text';
import { menuEntries } from '../../shell/menuRuntime';
import { currentMenus, menuInventoryRevision, saveMenuLayout, saveMenus } from '../../tools/menuSettings';
import { compactLayout } from '../views';
import { Empty, SegmentChoices, TabStrip, TextField, Toggle } from '../common';
import { SearchBox } from '../SearchField';
import { Section } from './parts';
import './menuManager.css';

const tabs = [
  { id: 'options', title: '左下菜单' }, { id: 'wand', title: '魔法棒' }, { id: 'extensions', title: '扩展设置' },
  { id: 'top', title: '原版顶栏' }, { id: 'preset', title: '预设参数' },
] as const;

export function MenuManager({ onBack }: { onBack: () => void }) {
  const [area, setArea] = useState<MenuArea>('options');
  const [query, setQuery] = useState('');
  const [name, setName] = useState('');
  const drag = useRef('');
  const top = useRef<HTMLDivElement>(null);
  useEffect(() => { top.current!.scrollIntoView({ block: 'start' }); }, []);
  const prefs = currentMenus();
  const layout = prefs[area] ?? {};
  const save = (next: MenuLayout) => saveMenuLayout(area, next);
  const device = compactLayout.value ? '手机' : '电脑';
  const grouped = area !== 'preset' && area !== 'top';
  const groups = menuGroups(layout);
  void menuInventoryRevision.value;
  const entries = new Map(menuEntries(area).map(item => [item.key, item.title]));
  const keys = [...entries.keys()];
  const rows = menuRows(keys, layout);
  const visible = rows.filter(({ key, group }) => !query || matchSearch(query, entries.get(key)!, key, group));
  const move = (from: string, to: string) => save(moveMenuRow(layout, keys, from, to));
  const newGroup = name.trim();

  return <div class="stn-page stm-menu-manager" ref={top}>
    <div class="stm-menu-tools">
      <button type="button" class="stn-btn stn-btn-ghost" onClick={onBack}><i class="fa-solid fa-chevron-left" /> 常规设置</button>
      <button type="button" class="stn-btn stn-btn-small" data-stn-intent="reset" disabled={!Object.keys(prefs).length}
        onClick={() => { saveMenus({}); setQuery(''); setName(''); }}>恢复{device}默认</button>
    </div>
    <Section title="菜单管理" actions={<Toggle checked={!!prefs.enabled} title="启用菜单管理"
      onChange={enabled => saveMenus({ ...prefs, enabled })} />}
      hint={`当前编辑${device}布局，手机和电脑分开保存。隐藏不影响插件运行或参数。停用后保留布局。`}>
      {prefs.enabled && <>
        <TabStrip class="stm-resource-tabs stm-menu-tabs" label="管理范围" items={tabs} value={area}
          onSelect={id => { setArea(id); setQuery(''); setName(''); }} />
        {area === 'extensions' && <SegmentChoices label="扩展布局"
          options={[[0, '自动'], [1, '单栏'], [2, '双栏']]} value={layout.columns ?? 0}
          onSelect={n => save({ ...layout, columns: n === 0 ? undefined : n })} />}
        <p class="stm-menu-note">{area === 'preset' ? '只管理能识别的参数区块。原版区块仍跟随当前接口显示。'
          : area === 'top' ? '只调整原版顶栏。三栏继续使用星航台导航，页签可在小铅笔里整理。'
          : '拖动左侧手柄，或点箭头移动。选「常用」置顶，选「更多」收起。'}</p>
        {area === 'extensions' && <p class="stm-menu-note">窄栏会自动排成一列。扩展搜索会临时展开匹配项，插件管理列表始终保留。</p>}
        <SearchBox value={query} onSearch={setQuery} placeholder="搜索名称或分组" />
        {grouped && <details class="stm-menu-groups">
          <summary>管理分组</summary>
          <div class="stm-menu-tools">
            <TextField label="新分组" value={name} onInput={setName} placeholder="输入分组名" />
            <button type="button" data-stn-intent="create" class="stn-btn" disabled={!newGroup || groups.includes(newGroup)} onClick={() => {
              save({ ...layout, groups: [...layout.groups ?? [], newGroup] }); setName('');
            }}>新建</button>
          </div>
          {groups.slice(2).map(group => <div class="stm-menu-tools" key={group}>
            <strong>{group}</strong>
            <button class="stn-btn stn-btn-small" type="button" onClick={() => save(toggleMenuFold(layout, group))}>
              {(layout.folded ?? ['更多']).includes(group) ? '展开' : '收起'}
            </button>
            {group !== '更多' && <button type="button" class="stn-btn stn-btn-small" data-stn-intent="delete"
              onClick={() => save(removeMenuGroup(layout, group))}>解散</button>}
          </div>)}
          <p class="stm-menu-note">解散分组后，组内入口回到常规。</p>
        </details>}
        {!visible.length && <Empty>{query ? '没有匹配的入口' : '当前没有可管理的入口'}</Empty>}
        {visible.map(({ key, group, hidden }, index) => {
          const title = entries.get(key)!;
          const canMove = area !== 'preset';
          return <div class="stm-menu-item" key={key}
            onDragOver={e => { if (drag.current) e.preventDefault(); }}
            onDrop={e => {
              if (!drag.current) return;
              e.preventDefault();
              if (drag.current !== key && entries.has(drag.current)) move(drag.current, key);
              drag.current = '';
            }}>
            <div class="stm-menu-title">
              {canMove && <span draggable class="stm-menu-grip" title="拖动排序" onDragStart={e => {
                drag.current = key;
                e.dataTransfer!.setData('text/plain', key);
              }} onDragEnd={() => { drag.current = ''; }}><i class="fa-solid fa-grip-vertical" /></span>}
              <strong>{title}</strong>
              <Toggle checked={!hidden} title={`显示${title}`} onChange={on => save({ ...layout,
                hidden: on ? layout.hidden!.filter(k => k !== key) : [...layout.hidden ?? [], key],
              })} />
            </div>
            {canMove && <div class="stm-menu-actions">
              {grouped && <select class="text_pole stn-select" aria-label={title + '分组'} value={group}
                onChange={e => save({ ...layout, places: { ...layout.places, [key]: e.currentTarget.value } })}>
                {groups.map(g => <option value={g} key={g}>{g}</option>)}
              </select>}
              {([-1, 1] as const).map(dir => {
                const neighbor = visible[index + dir];
                const label = (dir < 0 ? '上移' : '下移') + title;
                return <button type="button" key={dir} class="stn-btn stn-btn-ghost" title={label} aria-label={label}
                  disabled={neighbor?.group !== group} onClick={() => move(key, neighbor.key)}>
                  <i class={dir < 0 ? 'fa-solid fa-arrow-up' : 'fa-solid fa-arrow-down'} />
                </button>;
              })}
            </div>}
          </div>;
        })}
        <p class="stm-menu-note">打开开关后，入口仍按酒馆原有条件显示。星港设置、三栏开关和扩展管理始终保留。重复或缺少可靠标识的入口维持原样。</p>
      </>}
    </Section>
  </div>;
}
