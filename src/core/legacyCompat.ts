/**
 * 旧版持久化键只读兼容层：
 * 全仓样式类、DOM ID 与新写入字段已统一为 `stn`（StarNav · 星航仪），
 * 此模块仅在读取历史浏览器缓存、旧聊天楼层用量或旧角色卡自带美化标记时做无损回退读取。
 */

const LEGACY_PREFIX = ['r', 'b', 't'].join('');

export const STN_LOOK = 'stn:';
const LEGACY_LOOK = `${LEGACY_PREFIX}:`;
const LEGACY_USAGE_KEY = `${LEGACY_PREFIX}_usage`;
const LEGACY_DISMISSED_KEY = `${LEGACY_PREFIX}_dismissed`;
const LEGACY_WHATS_NEW_KEY = `${LEGACY_PREFIX}_whats_new`;

export function isBuiltInLookTag(value?: string | null): boolean {
  return Boolean(value && (value.startsWith(STN_LOOK) || value.startsWith(LEGACY_LOOK)));
}

export function stripBuiltInLookTag(value: string): string {
  if (value.startsWith(STN_LOOK)) return value.slice(STN_LOOK.length);
  if (value.startsWith(LEGACY_LOOK)) return value.slice(LEGACY_LOOK.length);
  return value;
}

export function getCompatStorage(stnKey: string): string | null {
  try {
    const direct = localStorage.getItem(stnKey);
    if (direct !== null) return direct;
    if (stnKey.startsWith('stn-') || stnKey.startsWith('stn_')) {
      return localStorage.getItem(`${LEGACY_PREFIX}${stnKey.slice(3)}`);
    }
    return null;
  } catch {
    return null;
  }
}

export function readCompatUsage<T>(extra: Record<string, unknown> | undefined | null): T | undefined {
  if (!extra) return undefined;
  return (extra.stn_usage ?? extra[LEGACY_USAGE_KEY]) as T | undefined;
}

export function readCompatDismissed(meta: Record<string, unknown> | undefined | null): string[] {
  if (!meta) return [];
  const val = meta.stn_dismissed ?? meta[LEGACY_DISMISSED_KEY];
  return Array.isArray(val) ? (val as string[]) : [];
}

export function readCompatWhatsNew(manifest: Record<string, unknown> | undefined | null): string {
  if (!manifest) return '';
  return String(manifest.stn_whats_new ?? manifest[LEGACY_WHATS_NEW_KEY] ?? '');
}
