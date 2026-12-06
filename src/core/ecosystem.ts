/**
 * 全工具箱生态联动纯逻辑（零 DOM 依赖，可独立单测）：
 * 1. 人设衣柜 (`st-persona-wardrobe`) 两级嵌套分组（`大类/子分组`）解析与游玩时长格式化；
 * 2. 柏宝书 (`ST-BaiBai-Book`) 五档内心好感 / 外在态度文案映射与快照摘要提取；
 * 3. 角色卡专属「生图画风/方案」与「衣柜状态快照」键值编解码。
 */

export interface WardrobeFolderNode {
  topCategory: string;
  fullNames: string[];
}

/** 解析衣柜 `groups` 字符串列表，聚合为「一级分类 -> 完整组名列表」 */
export function groupWardrobeFolders(rawGroups: unknown): WardrobeFolderNode[] {
  if (!Array.isArray(rawGroups)) return [];
  const map = new Map<string, string[]>();
  for (const item of rawGroups) {
    const g = String(item ?? '').trim();
    if (!g) continue;
    const slash = g.indexOf('/');
    const top = slash > 0 ? g.slice(0, slash).trim() : g;
    const list = map.get(top) ?? [];
    if (!list.includes(g)) list.push(g);
    map.set(top, list);
  }
  return [...map.entries()].map(([topCategory, fullNames]) => ({ topCategory, fullNames }));
}

/** 格式化衣柜统计的游玩毫秒数为易读时长 */
export function formatPlayDuration(ms: unknown): string {
  const n = Number(ms);
  if (!Number.isFinite(n) || n <= 0) return '';
  const totalMin = Math.floor(n / 60000);
  if (totalMin < 1) return '<1分钟';
  if (totalMin < 60) return `${totalMin}分钟`;
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  return m > 0 ? `${h}小时${m}分` : `${h}小时`;
}

export const INNER_AFFINITY_LABELS: Record<number, { text: string; tone: 'bad' | 'dim' | 'ok' | 'accent' }> = {
  [-2]: { text: '强烈反感', tone: 'bad' },
  [-1]: { text: '心存抵触', tone: 'bad' },
  [0]: { text: '无明显好恶', tone: 'dim' },
  [1]: { text: '颇有好感', tone: 'ok' },
  [2]: { text: '感情深厚', tone: 'accent' },
};

export const OUTER_AFFINITY_LABELS: Record<number, { text: string; tone: 'bad' | 'dim' | 'ok' | 'accent' }> = {
  [-2]: { text: '明显敌对', tone: 'bad' },
  [-1]: { text: '冷淡疏远', tone: 'dim' },
  [0]: { text: '态度平淡', tone: 'dim' },
  [1]: { text: '友善亲近', tone: 'ok' },
  [2]: { text: '热情主动', tone: 'accent' },
};

export function describeNpcAffinity(
  kind: 'inner' | 'outer',
  level: unknown,
): { text: string; tone: 'bad' | 'dim' | 'ok' | 'accent' } | null {
  if (level === null || level === undefined || level === '') return null;
  const n = Number(level);
  if (!Number.isFinite(n)) return null;
  const tbl = kind === 'inner' ? INNER_AFFINITY_LABELS : OUTER_AFFINITY_LABELS;
  return tbl[n] ?? null;
}

export type CardIllustTarget =
  | { kind: 'style'; id: string }
  | { kind: 'plan'; id: string }
  | { kind: 'gpt'; id: string };

export function encodeCardIllustTarget(target: CardIllustTarget): string {
  return `${target.kind}:${target.id}`;
}

export function decodeCardIllustTarget(raw: unknown): CardIllustTarget | null {
  const s = String(raw ?? '').trim();
  if (s.startsWith('gpt:') && s.slice(4)) return { kind: 'gpt', id: s.slice(4) };
  if (s.startsWith('style:') && s.slice(6)) return { kind: 'style', id: s.slice(6) };
  if (s.startsWith('plan:') && s.slice(5)) return { kind: 'plan', id: s.slice(5) };
  return null;
}

export function encodeWardrobeSnapKey(avatarId: string, presetId: string): string {
  return `${avatarId}::${presetId}`;
}

export function decodeWardrobeSnapKey(raw: unknown): { avatarId: string; presetId: string } | null {
  const s = String(raw ?? '').trim();
  const idx = s.indexOf('::');
  if (idx <= 0 || idx + 2 >= s.length) return null;
  return { avatarId: s.slice(0, idx), presetId: s.slice(idx + 2) };
}
