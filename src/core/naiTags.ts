/** NovelAI comma tags: keep explicit weight scopes intact when splitting or filtering. */
type TagUnit = { text: string; open?: string; close?: string; children?: TagUnit[] };

function readUnits(raw: string): TagUnit[] {
  const units: TagUnit[] = [];
  // Numeric scopes may nest. Preserve brace/bracket emphasis too; parentheses
  // are ordinary Danbooru identity syntax, not NovelAI weight delimiters.
  const stack: string[] = [];
  let start = 0;
  const emit = (end: number) => {
    let text = raw.slice(start, end).trim().replace(/^["'`]+|["'`]+$/g, '').trim();
    if (!text || /^(?:null|undefined|none|n\/a)$/i.test(text)) return;
    // Numeric weights left open are scoped to the end of this source string,
    // not to whichever style/actor source is appended later.
    if (stack.length && stack.every(close => close === '::') && /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)::/.test(text)) {
      text += '::'.repeat(stack.length);
    }
    const numeric = text.match(/^([+-]?(?:\d+(?:\.\d*)?|\.\d+)::)([\s\S]*)::$/);
    const bracket = text.match(/^(\{)([\s\S]*)\}$/) || text.match(/^(\[)([\s\S]*)\]$/);
    const group = numeric || bracket;
    if (group) {
      units.push({ text, open: group[1], close: numeric ? '::' : group[1] === '{' ? '}' : ']', children: readUnits(group[2]) });
    } else units.push({ text });
  };
  for (let i = 0; i < raw.length; i++) {
    if (raw[i] === '\\') { i++; continue; }
    const weight = raw.slice(i).match(/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)::/);
    if (weight && (i === 0 || /[\s,:{'"\[]/.test(raw[i - 1]))) {
      stack.push('::'); i += weight[0].length - 1;
    } else if (raw.startsWith('::', i) && stack.at(-1) === '::') {
      stack.pop(); i++;
    } else if (raw[i] === '{' || raw[i] === '[') {
      stack.push(raw[i] === '{' ? '}' : ']');
    } else if (raw[i] === stack.at(-1)) {
      stack.pop();
    } else if (!stack.length && /[,，、；;\r\n]/.test(raw[i])) {
      emit(i); start = i + 1;
    }
  }
  emit(raw.length);
  return units;
}

export function splitNaiTags(raw: string): string[] {
  return readUnits(raw).map(unit => unit.text);
}

function leaves(unit: TagUnit): string[] {
  return unit.children ? unit.children.flatMap(leaves) : [unit.text];
}

function mapUnit(unit: TagUnit, map: (tag: string) => string | undefined): string | undefined {
  if (!unit.children) return map(unit.text);
  const remaining = unit.children.map(child => mapUnit(child, map)).filter((tag): tag is string => tag !== undefined);
  if (!remaining.length) return undefined;
  return remaining.length === unit.children.length && remaining.every((tag, i) => tag === unit.children![i].text)
    ? unit.text
    : unit.open + remaining.join(', ') + unit.close;
}

export function mapNaiTags(raw: string, map: (tag: string) => string | undefined): string {
  return readUnits(raw).map(unit => mapUnit(unit, map)).filter(Boolean).join(', ');
}

export function filterNaiTags(raw: string, keep: (tag: string) => boolean): string {
  return mapNaiTags(raw, tag => keep(tag) ? tag : undefined);
}

const key = (tag: string) => tag.toLowerCase().replace(/_/g, ' ').replace(/\s+/g, ' ').trim();
const COLORS = '(?:black|white|silver|grey|gray|blond|blonde|golden|gold|yellow|brown|red|orange|pink|purple|violet|blue|green|teal|cyan|aqua|amber|hazel|chestnut|auburn|platinum|multicolored|gradient)';
const hairColor = '(?:(?:pure|light|dark|pale|deep|bright|natural) )?' + COLORS;
const hairLength = '(?:very |extremely )?(?:short|long|medium|waist-length|hip-length|ankle-length|shoulder-length)';
const colorHair = new RegExp('^' + hairColor + ' hair$');
const lengthColorHair = new RegExp('^(?<length>' + hairLength + ') (?<color>' + hairColor + ') hair$');
const colorLengthHair = new RegExp('^(?<color>' + hairColor + ') (?<length>' + hairLength + ') hair$');
const colorEyes = new RegExp('^(?:(?:light|dark|pale|deep|bright|pure) )?' + COLORS + ' eyes$');

/** Narrow conflict axes, not a substring blacklist: dynamic eye expressions,
 * hair movement, clothing colors and complementary details remain independent. */
export function appearanceAxes(raw: string): string[] {
  const t = key(raw);
  const axes: string[] = [];
  if (lengthColorHair.test(t) || colorLengthHair.test(t)) return ['hair-color', 'hair-length'];
  if (colorHair.test(t) || /^(?:two-tone|multicolored|gradient|streaked) hair$/.test(t)) axes.push('hair-color');
  if (/^(?:(?:very |extremely |flowing )?(?:short|long|medium)(?: length)?|(?:waist|hip|ankle|shoulder)[ -]length(?: long)?|floor-length) hair$/.test(t) ||
      /^(?:bald|shaved head|buzz cut|pixie cut|bob cut)$/.test(t)) axes.push('hair-length');
  if (/^(?:half crown braid|crown braid|twin braids|single braid|braid|braided hair|french braid|side braid)$/.test(t)) axes.push('hair-braid');
  if (/^(?:twintails|(?:high |low |side )?ponytail|hair bun|single bun|double bun)$/.test(t)) axes.push('hair-tie');
  if (/^(?:hair up|hair down|updo|half updo)$/.test(t)) axes.push('hair-arrangement');
  if (/^(?:straight|wavy|curly|ringlets|spiky) hair$/.test(t)) axes.push('hair-texture');
  if (/^(?:(?:side-swept|swept|parted|straight|blunt|asymmetrical|center-parted|curtain) bangs)$/.test(t)) axes.push('bangs-style');
  if (/^(?:long |short )?sidelocks$/.test(t)) axes.push('sidelocks');
  if (colorEyes.test(t)) axes.push('eye-color');
  if (/^(?:tareme|tsurime|droopy eyes|downturned eyes|upturned eyes|almond-shaped eyes|round eyes)$/.test(t)) axes.push('eye-shape');
  if (/^(?:pale|fair|light|dark|brown|tan|tanned|white|porcelain|olive) skin$/.test(t) || t === 'tan') axes.push('skin-color');
  if (/^(?:petite|slender|slim|skinny|muscular|athletic|curvy|plump|stocky|thin|heavyset|(?:slender|muscular|athletic) build)$/.test(t)) axes.push('build');
  if (/^(?:very )?(?:tall|short)$/.test(t)) axes.push('height');
  return axes;
}

/** 染发和剪发可分别发生。只移除冲突部分，让外层权重继续作用于保留的特征。 */
export function remainingAppearanceTag(tag: string, replaced: Set<string>): string | undefined {
  const axes = appearanceAxes(tag);
  if (!axes.some(axis => replaced.has(axis))) return tag;
  if (axes.length === 1 || axes.every(axis => replaced.has(axis))) return undefined;
  const t = key(tag);
  const { length, color } = (t.match(lengthColorHair) ?? t.match(colorLengthHair))!.groups!;
  return (replaced.has('hair-color') ? length : color) + ' hair';
}

function positiveLeaves(unit: TagUnit): string[] {
  if (unit.open?.startsWith('-')) return [];
  return unit.children ? unit.children.flatMap(positiveLeaves) : [unit.text];
}

function equivalentKey(raw: string): string {
  return key(raw).replace(/\bhair (?:bows?|ribbons?)$/, 'hair ribbon')
    .replace(/^(?:droopy|downturned) eyes$/, 'tareme');
}

/** Fixed tags win even over differently weighted director duplicates. Preserve
 * the user's full scopes; prune individual leaves of generated weight groups. */
export function removeLockedNaiTags(dynamic: string, fixed: string, normalForm: boolean): string {
  const units = readUnits(fixed);
  const keys = new Set(units.flatMap(leaves).map(equivalentKey));
  const axes = new Set(normalForm ? units.flatMap(positiveLeaves).flatMap(appearanceAxes) : []);
  return mapNaiTags(dynamic, tag => keys.has(equivalentKey(tag)) ? undefined : axes.size ? remainingAppearanceTag(tag, axes) : tag);
}

/** Global layers may contain both a deliberate weighted style group and its
 * unweighted equivalent from the director/quality defaults. Retain the group
 * and any distinct explicit weights, not a second unweighted occurrence. */
export function dedupeNaiGlobalTags(raw: string): string {
  const units = readUnits(raw);
  const weightedKeys = new Set(units.filter(unit => unit.children).flatMap(leaves).map(key));
  const seen = new Set<string>();
  return units.filter(unit => {
    const k = key(unit.text);
    if (seen.has(k) || (!unit.children && weightedKeys.has(k))) return false;
    seen.add(k);
    return true;
  }).map(unit => unit.text).join(', ');
}
