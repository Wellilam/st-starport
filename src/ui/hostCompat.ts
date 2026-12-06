/**
 * 宿主与第三方界面壳（Luker / Claude Web 2.0 / 移动端抽屉）兼容辅助：
 * 1. 打开星航面板前，自动收起会挡在前面的魔法棒菜单、Claude Web 设置窗或酒馆「扩展」抽屉；
 * 2. 纯 DOM 轻量探测，不依赖任何特定主题内部私有 API。
 */

function isVisibleElement(el: HTMLElement | null): el is HTMLElement {
  if (!el || el.hidden) return false;
  const cs = typeof getComputedStyle === 'function' ? getComputedStyle(el) : null;
  if (cs && (cs.display === 'none' || cs.visibility === 'hidden' || cs.pointerEvents === 'none')) return false;
  if (typeof el.getClientRects === 'function' && el.getClientRects().length === 0) return false;
  return true;
}

/**
 * 打开工具箱面板前收起挡在最上层的宿主菜单/设置抽屉：
 * - 隐藏 `#extensionsMenu`（魔法棒弹出菜单）；
 * - 收起 Claude Web 2.0 的手机左侧推拉遮罩（`body[data-clawd-menu]`）；
 * - 若从设置页点进工具箱、处于窄屏全屏模式，或 Claude Web 设置窗（`data-cw-v4-settings`）正盖在屏幕上，
 *   自动点掉 `.cw-v4-close` 或收起酒馆 `#rm_extensions_block.openDrawer`。
 */
export function dismissBlockingHostOverlays(opts?: { fromSettings?: boolean }): void {
  if (typeof document === 'undefined') return;

  // 1. 收起魔法棒菜单
  const wandMenu = document.getElementById('extensionsMenu');
  if (wandMenu) {
    const jq = (globalThis as { jQuery?: (el: unknown) => { hide?: () => void } }).jQuery;
    if (typeof jq === 'function') jq(wandMenu)?.hide?.();
    else wandMenu.style.display = 'none';
  }

  // 2. 收起 Claude Web 2.0 手机侧滑栏遮罩
  if (document.body?.hasAttribute('data-clawd-menu')) {
    const scrim = document.querySelector<HTMLElement>('.clawd-mobile-scrim')
      ?? document.querySelector<HTMLElement>('.clawd-mobile-menu-button');
    if (isVisibleElement(scrim)) scrim.click();
  }

  // 3. 收起挡在前面的设置窗 / 扩展抽屉
  const narrow = typeof window !== 'undefined' && (window.innerWidth || 1280) <= 1000;
  const cwSettingsOpen = document.documentElement?.hasAttribute('data-cw-v4-settings') ?? false;
  if (opts?.fromSettings || narrow || cwSettingsOpen) {
    const cwClose = document.querySelector<HTMLElement>('.cw-v4-shell:not([hidden]) .cw-v4-close');
    if (isVisibleElement(cwClose)) {
      cwClose.click();
      return;
    }
    const extPanel = document.getElementById('rm_extensions_block');
    if (extPanel?.classList.contains('openDrawer')) {
      const toggle = document.querySelector<HTMLElement>('#extensions-settings-button > .drawer-toggle');
      if (toggle) {
        const jq = (globalThis as { jQuery?: (el: unknown) => { trigger?: (ev: string) => void } }).jQuery;
        if (typeof jq === 'function') jq(toggle)?.trigger?.('click');
        else toggle.click();
      }
    }
  }
}
