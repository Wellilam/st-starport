import { desktopGlobalTabOrder } from './tabPrefs';

export type MenuArea = 'options' | 'wand' | 'extensions' | 'top' | 'preset';
export type MenuDevice = 'phone' | 'desktop';
export interface MenuLayout {
  order?: string[];
  hidden?: string[];
  places?: Record<string, string>;
  groups?: string[];
  folded?: string[];
  columns?: 1 | 2;
}
export type DeviceMenus = Partial<Record<MenuArea, MenuLayout>> & { enabled?: boolean };
export type MenuPrefs = Partial<Record<MenuDevice, DeviceMenus>>;

export function menuGroups(layout: MenuLayout) {
  return ['常用', '常规', ...layout.groups ?? [], '更多'];
}

export function menuRows(keys: string[], layout: MenuLayout) {
  const groups = menuGroups(layout);
  const ordered = desktopGlobalTabOrder(keys, layout);
  return ordered.map(key => ({
    key,
    group: layout.places?.[key] ?? '常规',
    hidden: layout.hidden?.includes(key) ?? false,
  })).sort((a, b) => groups.indexOf(a.group) - groups.indexOf(b.group));
}

export function toggleMenuFold(layout: MenuLayout, group: string) {
  const folded = layout.folded ?? ['更多'];
  return { ...layout, folded: folded.includes(group) ? folded.filter(g => g !== group) : [...folded, group] };
}

export function removeMenuGroup(layout: MenuLayout, group: string): MenuLayout {
  return {
    ...layout,
    groups: layout.groups!.filter(g => g !== group),
    folded: (layout.folded ?? ['更多']).filter(g => g !== group),
    places: Object.fromEntries(Object.entries(layout.places ?? {}).filter(([, g]) => g !== group)),
  };
}

export function moveMenuRow(layout: MenuLayout, keys: string[], from: string, to: string): MenuLayout {
  // Keep the relative slots of temporarily unloaded extensions.
  const order = [...new Set([...layout.order ?? [], ...keys])];
  const target = order.indexOf(to);
  order.splice(order.indexOf(from), 1);
  order.splice(target, 0, from);
  return { ...layout, order, places: { ...layout.places, [from]: layout.places?.[to] ?? '常规' } };
}

export function uniqueEntries<T extends { key: string }>(items: T[]) {
  const seen = new Set<string>();
  const duplicate = new Set<string>();
  for (const { key } of items) {
    if (seen.has(key)) duplicate.add(key);
    seen.add(key);
  }
  return items.filter(({ key }) => key && !duplicate.has(key));
}
