import { computed, effect, signal } from '@preact/signals';
import type { DeviceMenus, MenuArea, MenuLayout } from '../core/menuLayout';
import { saveSettings, settings } from '../st/st';
import { compactLayout } from '../ui/views';

const revision = signal(0);
export const menuInventoryRevision = signal(0);

export function currentMenus(): DeviceMenus {
  void revision.value;
  return settings().menuPrefs?.[compactLayout.value ? 'phone' : 'desktop'] ?? {};
}

export function saveMenus(next: DeviceMenus) {
  const prefs = settings().menuPrefs ??= {};
  const device = compactLayout.peek() ? 'phone' : 'desktop';
  if (Object.keys(next).length) prefs[device] = next;
  else delete prefs[device];
  saveSettings();
  revision.value++;
}

export function saveMenuLayout(area: MenuArea, layout: MenuLayout) {
  saveMenus({ ...currentMenus(), enabled: true, [area]: layout });
}

export function installMenus(ensureEntries: () => boolean) {
  const enabled = computed(() => !!currentMenus().enabled);
  effect(() => {
    if (!enabled.value) return;
    let disposed = false;
    let stop: (() => void) | undefined;
    void import('../shell/menuRuntime').then(({ applyMenus }) => {
      if (!disposed) stop = applyMenus(ensureEntries);
    }).catch(error => console.error('[StarPort] 菜单管理加载失败', error));
    return () => { disposed = true; stop?.(); };
  });
}
