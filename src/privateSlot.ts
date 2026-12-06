import { signal } from '@preact/signals';

declare const __PRIVATE_EDITION__: boolean;

/**
 * 私密完全体专属开关（公开版编译时会被 Vite 静态替换为 `false` 并彻底摇树剔除相关代码）
 */
export const IS_PRIVATE_EDITION: boolean = typeof __PRIVATE_EDITION__ !== 'undefined' ? __PRIVATE_EDITION__ : true;

/**
 * 私用版整合挂载槽（供个人私密版在 `src/private/` 内直接接入图库投递等私享功能）：
 * - 公开纯净版（`STARMAP_EDITION=public`）在编译期自动锁死为 `null`，不打包私用代码、不渲染任何多余按钮；
 * - 个人私密版保持开启，后续所有个人专属功能统一放进 `src/private/` 目录即可无缝融入界面。
 */
export interface PrivateGalleryAddon {
  id: string;
  label: string;
  icon?: string;
  title?: string;
  open: () => void;
}

export const privateGalleryAddon = signal<PrivateGalleryAddon | null>(null);

export function registerPrivateGalleryAddon(addon: PrivateGalleryAddon | null): void {
  if (!IS_PRIVATE_EDITION) return;
  privateGalleryAddon.value = addon;
}
