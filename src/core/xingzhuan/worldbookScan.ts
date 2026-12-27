import type { XingZhuanWorldEntry } from './cardModel';

export const neutralLines = ['今天天气不错。', '你好，我们走吧。', '我想了想，点了点头。', '现在几点了？'] as const;

function scanRules(entry: XingZhuanWorldEntry) {
  const raw = entry.raw ?? {};
  const ext = raw.extensions as Record<string, unknown> | undefined;
  return {
    delay: Number(raw.delayUntilRecursion ?? ext?.delay_until_recursion ?? ext?.delayUntilRecursion ?? 0),
    prevent: raw.preventRecursion ?? ext?.prevent_recursion ?? ext?.preventRecursion,
    exclude: raw.excludeRecursion ?? ext?.exclude_recursion ?? ext?.excludeRecursion,
    depth: raw.scanDepth ?? ext?.scan_depth ?? ext?.scanDepth,
    sensitive: raw.caseSensitive ?? ext?.case_sensitive ?? ext?.caseSensitive,
    whole: raw.matchWholeWords ?? ext?.match_whole_words ?? ext?.matchWholeWords,
  };
}

// 静态体检不执行导入的正则、宏或模板。整词边界与酒馆的普通关键词规则一致。
const dynamicKey = (key: string) => /^\/.+\/[dgimsuvy]*$|\{\{|<%/.test(key);
function includesKey(text: string, key: string, rules: ReturnType<typeof scanRules>) {
  if (!key || dynamicKey(key)) return false;
  const needle = rules.sensitive ? key : key.toLowerCase();
  if (!rules.whole || /\s/.test(needle)) return text.includes(needle);
  for (let i = text.indexOf(needle); i >= 0; i = text.indexOf(needle, i + 1)) {
    if (!/\w/.test(text[i - 1] ?? '') && !/\w/.test(text[i + needle.length] ?? '')) return true;
  }
  return false;
}

export const scanText = (text: string) => ({ text, lower: text.toLowerCase() });

// 酒馆只在前一条装饰器不受支持时才采用紧随其后的 @@@ 备用指令。
function decorated(content: string) {
  let fallback = false, forced = false, blocked = false;
  if (!content.startsWith('@@')) return { forced, blocked, body: content };
  const lines = content.split('\n');
  let i = 0;
  for (; i < lines.length && lines[i]!.startsWith('@@'); i++) {
    const line = lines[i]!;
    if (line.startsWith('@@@') && !fallback) continue;
    const directive = line.startsWith('@@@') ? line.slice(1) : line;
    fallback = !/^@@(?:activate|dont_activate)/.test(directive);
    if (directive === '@@activate') forced = true;
    if (directive === '@@dont_activate') blocked = true;
  }
  return { forced, blocked: blocked && !forced, body: lines.slice(i).join('\n') };
}

export function matchEntryKeywords(entry: XingZhuanWorldEntry, source: string | ReturnType<typeof scanText>, level?: number) {
  const rules = scanRules(entry);
  if (!entry.enabled || entry.mode !== 'keyword' || entry.probability <= 0 || rules.depth === 0 ||
      (level !== undefined && (rules.delay > level || (level && rules.exclude))) || decorated(entry.content).blocked) return [];
  const text = typeof source === 'string' ? scanText(source) : source;
  const corpus = rules.sensitive ? text.text : text.lower;
  const matches = (key: string) => includesKey(corpus, key, rules);
  const primary = entry.keys.map(k => k.trim()).filter(matches);
  if (!primary.length) return primary;
  const secondary = entry.secondaryKeys.map(k => k.trim()).filter(Boolean);
  if (!secondary.length) return primary;
  const hits = secondary.filter(matches).length;
  const unknown = secondary.filter(dynamicKey).length;
  switch (entry.selectiveLogic) {
    case 1: return hits + unknown < secondary.length ? primary : [];
    case 2: return hits + unknown === 0 ? primary : [];
    case 3: return hits === secondary.length ? primary : [];
    default: return hits > 0 ? primary : [];
  }
}

export function scanNeutralWorldbook(entries: readonly XingZhuanWorldEntry[]) {
  const candidates = entries.flatMap(e => {
    if (!e.enabled || e.mode !== 'keyword' || !e.keys.length) return [];
    const { forced, blocked, body } = decorated(e.content);
    return forced || blocked || !body.trim() ? [] : [{ ...e, content: body }];
  });
  // 酒馆的首轮递归从世界书实际设定的最小正延迟层级开始。
  const level = entries.reduce((first, e) => {
    const delay = scanRules(e).delay;
    return delay > 0 && delay < first ? delay : first;
  }, Infinity);
  const results = new Map<string, string[]>();
  for (const line of neutralLines) {
    const sample = scanText(line);
    const direct = new Set<string>();
    const parents: { name: string; body: ReturnType<typeof scanText> }[] = [];
    for (const entry of candidates) {
      const keys = matchEntryKeywords(entry, sample, 0);
      if (!keys.length) continue;
      direct.add(entry.id);
      if (!scanRules(entry).prevent) parents.push({ name: entry.comment.trim() || '#' + entry.uid, body: scanText(entry.content) });
      const hits = results.get(entry.id) ?? [];
      hits.push(`「${line}」命中「${keys.join('、')}」`);
      results.set(entry.id, hits);
    }
    if (!parents.length) continue;
    // 每个样句独立，只把直接命中条目的正文加入一次。排除常驻内容和历史对话的干扰。
    const corpus = scanText([line, ...parents.map(p => p.body.text)].join('\n'));
    for (const entry of candidates) {
      if (direct.has(entry.id)) continue;
      const keys = matchEntryKeywords(entry, corpus, level);
      if (!keys.length) continue;
      const rules = scanRules(entry);
      const via = parents.filter(parent => {
        const body = rules.sensitive ? parent.body.text : parent.body.lower;
        return [...keys, ...entry.secondaryKeys].some(key => includesKey(body, key.trim(), rules));
      }).map(p => p.name);
      const hits = results.get(entry.id) ?? [];
      hits.push(`「${line}」${via.length ? '经「' + via.join('、') + '」' : '在递归时'}触发「${keys.join('、')}」`);
      results.set(entry.id, hits);
    }
  }
  return results;
}
