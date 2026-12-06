const NOISY_TAG_RE = /^(?:male|female|nsfw|sfw|18\+|r18|oc|pov|anypov|malepov|femalepov|v?\d+(?:\.\d+)*|card|bot|char|english|chinese|中文|国创|原创|男|女|单人|自用|测试|test)$/i;

export interface SmartFolderSuggestion {
  name: string;
  reason: 'prefix' | 'tag';
  avatars: string[];
}

export function normalizeFolderName(raw: string): string {
  return String(raw ?? '').replace(/\s+/g, ' ').trim().slice(0, 28);
}

export function extractBracketPrefix(cardName: string): string {
  const s = String(cardName ?? '').trim();
  const m = s.match(/^(?:【([^】]{2,12})】|\[([^\]]{2,12})\]|「([^」]{2,12})」)/);
  const hit = (m?.[1] || m?.[2] || m?.[3] || '').trim();
  if (!hit || NOISY_TAG_RE.test(hit)) return '';
  return hit;
}

export function computeSmartFolderSuggestions(
  cards: { avatar: string; name: string; tags: string[] }[],
  existingFolders: string[],
): SmartFolderSuggestion[] {
  const existLower = new Set(existingFolders.map((f) => f.toLowerCase()));
  const out: SmartFolderSuggestion[] = [];

  // 1. 同【系列】前缀自动识别（至少 2 张）
  const byPrefix = new Map<string, string[]>();
  for (const c of cards) {
    const pfx = extractBracketPrefix(c.name);
    if (!pfx || existLower.has(pfx.toLowerCase())) continue;
    const arr = byPrefix.get(pfx) ?? [];
    arr.push(c.avatar);
    byPrefix.set(pfx, arr);
  }
  for (const [name, avatars] of byPrefix) {
    if (avatars.length >= 2) {
      out.push({ name, reason: 'prefix', avatars });
      existLower.add(name.toLowerCase());
    }
  }

  // 2. 高价值干净题材标签提炼（过滤掉男女/R18/版本号等噪音，保留 3~120 张的优质主题词）
  const byTag = new Map<string, string[]>();
  for (const c of cards) {
    for (const rawTag of c.tags) {
      const t = normalizeFolderName(rawTag);
      if (!t || t.length < 2 || t.length > 10) continue;
      if (NOISY_TAG_RE.test(t) || existLower.has(t.toLowerCase())) continue;
      const arr = byTag.get(t) ?? [];
      arr.push(c.avatar);
      byTag.set(t, arr);
    }
  }
  const tagCandidates = [...byTag.entries()]
    .filter(([, avs]) => avs.length >= 3 && avs.length <= Math.max(40, Math.floor(cards.length * 0.45)))
    .sort((a, b) => b[1].length - a[1].length)
    .slice(0, 8);

  for (const [name, avatars] of tagCandidates) {
    out.push({ name, reason: 'tag', avatars });
  }

  return out.slice(0, 10);
}
