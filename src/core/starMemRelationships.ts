import type { StarMemArchive, StarMemCharacterRecord, StarMemRelationshipChange, StarMemTimelineEvent, StarMemVectorDoc } from './starmem';
import { privatePassage } from './starMemCare';

const normalized = (text: string) => text.trim().normalize('NFKC').toLowerCase();
export const relationshipField = /^(?:关系|关系网|关系变化|关系演变|态度变化)(?:\s*[:：]|$)/u;

/** 人物索引与追问共用一份称呼表。重名的别称不认领，只有关系、尚未单独建档的人也可被索引。 */
export function relationshipNames(a: StarMemArchive) {
  const names = new Map<string, string | null>();
  const records = Object.values(a.characters);
  const formal = new Set(records.map(rec => normalized(rec.name)));
  for (const rec of records) {
    for (const raw of [rec.name, ...(rec.aliases ?? [])]) {
      const alias = normalized(raw);
      if (formal.has(alias) && alias !== normalized(rec.name)) continue;
      if (!names.has(alias)) names.set(alias, rec.name);
      else if (names.get(alias) !== rec.name) names.set(alias, null);
    }
  }
  for (const rec of records) {
    for (const target of [...Object.keys(rec.relations), ...(rec.relationshipHistory ?? []).map(r => r.to)]) {
      if (!relationshipField.test(target) && !names.has(normalized(target))) names.set(normalized(target), target);
    }
  }
  return names;
}

/** 只消费每个名字实际出现的区间，避免「林小舟」被拆出第二个人「小舟」。 */
export function relationshipMentions(text: string, aliases: Map<string, string | null>) {
  const hits = [];
  for (const [alias, owner] of aliases) {
    if (alias.length < 2) continue;
    for (let i = text.indexOf(alias); i >= 0; i = text.indexOf(alias, i + alias.length)) {
      const end = i + alias.length;
      if ((/^[a-z0-9]/.test(alias) && /[a-z0-9]/.test(text[i-1] ?? '')) ||
          (/[a-z0-9]$/.test(alias) && /[a-z0-9]/.test(text[end] ?? ''))) continue;
      hits.push({owner, start:i, end});
    }
  }
  hits.sort((a,b) => a.start - b.start || b.end - a.end);
  const names = new Set<string>();
  let ambiguous = false, end = 0;
  for (const hit of hits) {
    if (hit.start < end) continue;
    end = hit.end;
    if (hit.owner) names.add(hit.owner);
    else ambiguous = true;
  }
  return { names, ambiguous };
}

/** 编辑历史只同步由该历史推导出的现状，保留手写或锁定的关系。 */
export function editRelationshipHistory(rec: StarMemCharacterRecord, edit: (changes: StarMemRelationshipChange[]) => void) {
  const changes = rec.relationshipHistory ??= [];
  const latest = () => new Map(changes.filter(r => r.certainty === '客观事实').map(r => [r.to, r.afterState]));
  const before = latest();
  edit(changes);
  changes.sort((a,b) => a.floor - b.floor);
  if (rec.locked || rec.lockedFields?.includes('relations')) return;
  const after = latest();
  for (const to of new Set([...before.keys(), ...after.keys()])) {
    if (before.get(to) === after.get(to) || rec.relations[to] !== before.get(to)) continue;
    if (after.has(to)) rec.relations[to] = after.get(to)!;
    else delete rec.relations[to];
  }
}

/** 老档把发生楼写成了提取批次末楼。仅当原记录 ID 与关联事件的楼号相互印证时校正显示。 */
export function relationshipSource(r: StarMemRelationshipChange, events: Map<string, StarMemTimelineEvent>) {
  const event = r.relatedEventId && events.get(r.relatedEventId);
  if (!event) return undefined;
  if (event.floor === r.floor) return event;
  if (r.floor === r.endFloor && event.floor >= r.startFloor && event.floor < r.endFloor &&
      event.floor === Number(/^rel_(\d+)_/.exec(r.id)?.[1])) return event;
}

export function personIndex(a: StarMemArchive, person: string, holders: (text: string) => string[]) {
  const names = relationshipNames(a);
  const resolve = (n: string) => names.get(normalized(n));
  const events = new Map(a.timeline.map(ev => [ev.id, ev]));
  const links = [];
  for (const rec of Object.values(a.characters)) {
    const outgoing = rec.name === person;
    const targets = new Set([...Object.keys(rec.relations), ...(rec.relationshipHistory ?? []).map(r => r.to)]);
    const peers = new Map<string, Set<string>>();
    for (const target of targets) {
      const to = resolve(target);
      if (!to || to === rec.name || (!outgoing && to !== person)) continue;
      if (!peers.has(to)) peers.set(to, new Set());
      peers.get(to)!.add(target);
    }
    for (const [to, aliases] of peers) {
      const history = (rec.relationshipHistory ?? [])
        .filter(r => aliases.has(r.to) && resolve(r.from) === rec.name)
        .map(r => ({ r, event: relationshipSource(r, events) }))
        .sort((a,b) => (a.event?.floor ?? a.r.floor) - (b.event?.floor ?? b.r.floor));
      const current = rec.relations[to] || [...aliases].map(t => rec.relations[t]).find(Boolean);
      if (history.length || current) links.push({from:rec.name, to, outgoing, current, history});
    }
  }
  return {
    links: links.sort((a,b) => Number(b.outgoing) - Number(a.outgoing)),
    events: a.timeline.filter(ev => ev.present.some(n => resolve(n) === person)),
    knowing: a.knowing.filter(k => holders(k.holder).some(n => resolve(n) === person)),
  };
}

export const rejectsRelationshipHistory = (input: string) =>
  /(?:不要|别|不用|无需|不必|不想|不准|禁止)(?:再|去|给我|特意|刻意|继续|提前|去做|做|要|让.{0,5})*(?:提|讲|回顾|回忆|追溯|回溯|复盘|梳理|解释|分析|写)|只(?:说|看|问)现在/u.test(input);

export function asksRelationshipHistory(input: string) {
  if (rejectsRelationshipHistory(input)) return false;
  return input.split(/[。！？!?；;\n]/u).some(sentence =>
    /关系|相处|感情|态度|看法|改观|亲近|亲疏|信任|疏远|戒备|依赖|敌意|敌对|反目|和好|决裂|喜欢|讨厌|心动|动心|爱上|亲密|误解|误会/u.test(sentence)
    && /为什么|为何|怎么会|怎么就|什么时候|何时|从哪|(?:怎么|如何|怎样).{0,6}(?:变|建立|走到|开始|发展)|经历了什么|发生了什么|回顾|梳理|复盘|追溯|回溯|由来|起因|(?:演变|变化|转折|改变|变成|变得|一路走).{0,16}(?:吗|呢|过程|经过|原因|是什么|有哪些)|(?:关系|感情|态度|看法)(?:的)?(?:演变|变化|转折)\s*$/u.test(sentence));
}

type Step = { key: string; floor: number; r: StarMemRelationshipChange; literal: boolean };

/** 仅对当前视角已经放行的关系条目排序，不从事件、快照或其他人物档案补正文。 */
export function relationshipPlan(a: StarMemArchive, pair: Set<string>, pool: StarMemVectorDoc[],
    names: Map<string, string | null>, input: string, cap: number, user: string,
    verify?: (floor: number, r: StarMemRelationshipChange) => 'stale' | 'literal' | 'note') {
  const allowed = new Set(pool.filter(d => d.kind === 'rel-change').map(d => d.docKey));
  const events = new Map(a.timeline.map(ev => [ev.id, ev]));
  const priority = new Map<string, number>();
  const eligible = new Set<string>();
  const groups = [];
  const [first,second] = [...pair];
  const joint = /[与和跟、].{1,16}(?:关系|感情|相处|经历|之间)|两人|彼此|互相|双方|俩|他们|她们/u.test(input);
  let subject: string | undefined;
  if (!joint) {
    if (pair.has(user) && /你(?!们).{0,16}我(?!们)/u.test(input)) subject = first === user ? second : first;
    else if (pair.has(user) && /我(?!们)(?:对|是?怎么|为何|为什么|当初|最初|何时|从|什么时候)/u.test(input)) subject = user;
    else if (/对|为何|为什么|何时|什么时候|怎么会|怎么就|开始|变得/u.test(input)) subject = first;
  }
  for (const from of pair) {
    if (subject && subject !== from) continue;
    const to = [...pair].find(name => name !== from)!;
    const rec = a.characters[from];
    if (!rec) continue;
    const steps: Step[] = [];
    for (const r of rec.relationshipHistory ?? []) {
      const key = 'rel:' + from + ':' + r.id;
      if (!allowed.has(key) || names.get(normalized(r.to)) !== to || names.get(normalized(r.from)) !== from) continue;
      const event = relationshipSource(r, events);
      const floor = event?.floor ?? r.floor;
      if (!floor || floor > cap || (r.relatedEventId && !event) ||
          (!event && r.relatedMemoryId && !rec.memories.some(m => m.id === r.relatedMemoryId && m.floor <= cap)) || !r.evidence ||
          privatePassage([r.beforeState,r.afterState,r.reason,r.evidence].join(' '))) continue;
      const source = verify?.(floor,r);
      if (source === 'stale') continue;
      eligible.add(key);
      steps.push({key, floor, r, literal: source === 'literal'});
    }
    steps.sort((a,b) => a.floor - b.floor);
    if (steps.length < 2) continue;
    groups.push({from, to, steps});
    // 优先保住同一方向的起点与最近转折，再保留追问命中的变化和判断被纠正的地方。
    const last = steps.length - 1;
    steps.forEach(({key, r}, i) => {
      const match = [r.afterState, r.evidence].some(t => t.length >= 2 && input.includes(normalized(t)));
      const revision = r.certainty === '误解' || (i && steps[i-1]!.r.certainty !== '客观事实' && r.certainty === '客观事实');
      priority.set(key, i === last ? 2 * groups.length - 1 : !i ? 2 * groups.length : match ? 5 : revision ? 6 : 7 + last - i);
    });
  }
  return {groups, priority, eligible};
}

export function renderRelationshipHistory(plan: ReturnType<typeof relationshipPlan>, picked: string[]) {
  const keys = new Set<string>();
  const lines: string[] = [];
  for (const {from,to,steps} of plan.groups) {
    const selected = steps.filter(s => picked.includes(s.key));
    if (selected.length < 2) continue;
    lines.push(from + ' → ' + to);
    let previous: Step | undefined;
    for (const step of selected) {
      const {key, floor, r} = step;
      const gap = previous && (previous.r.afterState !== r.beforeState || steps.indexOf(previous) + 1 !== steps.indexOf(step));
      const view = r.certainty === '客观事实' ? '档案记述' : '仅' + from + '视角·' + r.certainty;
      const reason = r.reason && r.reason !== r.evidence ? '（记录缘由：' + r.reason + '）' : '';
      const excerpt = step.literal ? '原文片段核对相符：' + r.evidence.replace(/^#\d+楼?\s*/, '') : r.evidence;
      lines.push((gap ? '…中间变化待核对\n' : '') + '[#' + floor + ' ' + view + '] ' +
        (r.beforeState ? r.beforeState + ' → ' : '') + r.afterState + '｜' + excerpt + reason);
      keys.add(key);
      previous = step;
    }
  }
  const text = lines.length ? '<关系回溯>\n按当时言行理解变化，勿当原话、互相认同或真实内心。前后相邻不代表因果，现状以当前档案为准。只写本场可感知的部分。\n' +
    lines.join('\n') + '\n</关系回溯>' : '';
  return {keys, text};
}
