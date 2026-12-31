import { SearchBox } from '../SearchField';
import { useState } from 'preact/hooks';
import { exportDiagnostics } from '../../tools/diag';
import { openBonusBoxDialog } from '../../tools/illust/engine';
import { openNaiInspector } from '../../tools/illust/naiInspect';
import { openFloorCatalog } from '../FloorCatalogDialog';
import { currentCharacter } from '../../st/st';
import { openCharFolderManager, openStarWriter } from '../views';
import { findTasks, taskGroups, taskEnabled, type Task } from './catalog';
import { openCurrent, type CurrentPage } from './navigation';

function visit(route: Task['route']) {
  switch (route) {
    case 'orbit': return void import('../Orbit').then(m=>m.openOrbit());
    case 'catalog': return openFloorCatalog();
    case 'bonus': return openBonusBoxDialog(undefined, 'draw');
    case 'theater': return void import('../../tools/composer').then((m) => m.openComposer('小剧场'));
    case 'inspect': return void openNaiInspector({ preferredTab: 'params' });
    case 'folders': return openCharFolderManager();
    case 'writer': return openStarWriter(currentCharacter()?.avatar ? String(currentCharacter()!.avatar) : undefined);
    case 'diagnostics': return void exportDiagnostics();
    default: openCurrent(route);
  }
}

function Shortcut({ item, group }: { item: Task; group?: string }) {
  return (
    <button type="button" class="stm-current-line" onClick={() => visit(item.route)}>
      <span class="stm-current-label">{item.label}{group && <small>{group}</small>}</span>
      {item.hint && <span class="stm-current-value">{item.hint}</span>}
      <i class="fa-solid fa-chevron-right" aria-hidden="true" />
    </button>
  );
}

// 每次从子页返回，恢复原来的查询与展开项。离开该次“找功能”后自然释放。
type Filter = { text: string; group: number; limit: number };
const filters = new WeakMap<CurrentPage, Filter>();
export function Finder({ page }: { page: CurrentPage }) {
  const [filter, setFilter] = useState<Filter>(() => filters.get(page) ?? { text: '', group: -1, limit: 6 });
  function update(next: Partial<Filter>) {
    const value = { ...filter, ...next };
    filters.set(page, value);
    setFilter(value);
  }
  const results = findTasks(filter.text);
  return (
    <div class="stm-current-find">
      <SearchBox className="stm-current-search" value={filter.text} placeholder="搜索功能，如画风、头像、变量"
        ariaLabel="搜索功能" onSearch={text => update({ text, limit: 6 })} />
      {filter.text.trim() ? <>
        <div class="stm-current-count" role="status">{results.length ? `找到 ${results.length} 项` : '没有找到相关功能，换个词试试'}</div>
        <div class="stm-current-box">
          {results.slice(0, filter.limit).map(({ entry, group }) => <Shortcut item={entry} group={group} key={entry.label} />)}
          {results.length > filter.limit && <button type="button" class="stm-current-more" onClick={() => update({ limit: filter.limit + 6 })}>查看更多</button>}
        </div>
      </> : <div class="stm-current-box">
        {taskGroups.map(({ name, desc, icon, entries: tasks }, i) => {
          const entries = tasks.filter(taskEnabled);
          if (!entries.length) return null;
          const open = filter.group === i;
          return (
            <section class="stm-current-lane" key={name}>
              <button type="button" aria-expanded={open} aria-controls={`stm-ct-lane-${i}`} onClick={() => update({ group: open ? -1 : i })}>
                <i class={`fa-solid ${icon}`} aria-hidden="true" />
                <span>{name}{!open && <small>{desc}</small>}</span>
                <i class="fa-solid fa-chevron-down" aria-hidden="true" />
              </button>
              <div id={`stm-ct-lane-${i}`} hidden={!open}>{open && entries.map((entry) => <Shortcut item={entry} key={entry.label} />)}</div>
            </section>
          );
        })}
      </div>}
    </div>
  );
}
