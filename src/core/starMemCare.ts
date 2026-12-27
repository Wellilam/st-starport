import type { StarMemArchive, StarMemKnowingItem } from './starmem';
import { memoryGraph } from './starMemGraph';
import { milestoneReminder } from './starMemSchedule';

export interface PriorStory {
  sources?:{path:string;text:string}[];
  through: number;
  entries: { floor: number; text: string }[];
}

export function inspectMemory(archive: StarMemArchive) {
  const issues: { title: string; detail: string; tab: 'timeline'|'stage'|'threads'; query: string; keys: string[] }[] = [];
  for(const ref of memoryGraph(archive).broken) issues.push({
    title:'关系引用失效',detail:ref.name+' · #'+ref.floor+' 的来源不存在 · '+ref.id,
    tab:'timeline',query:'#'+ref.floor,keys:[ref.id],
  });
  const ids=new Set<string>();
  for (const ch of archive.chapters) {
    if (ch.needsReview) issues.push({ title: '章节纪要待核对', detail: '《' + ch.title + '》部分楼层已重修，旧纪要暂停发送。请校对后保存或重修剩余区间。',
      tab: 'timeline', query: ch.title, keys: ['ch:' + ch.id] });
  }
  for(const row of archive.timeline) {
    if(ids.has(row.id)) issues.push({title:'事件编号重复',detail:'#'+row.floor+' · '+row.summary,
      tab:'timeline',query:row.summary,keys:['tl:'+row.id]});
    ids.add(row.id);
  }
  const seen = new Map<string, StarMemArchive['timeline'][number]>();
  const facts = new Map<string, StarMemKnowingItem>();
  const normalize = (s: string) => s.normalize('NFKC').replace(/[\s，。、“”！？,.!?]/g, '');
  for (const row of archive.timeline) {
    const key = normalize(row.summary);
    if (!key) continue;
    const first = seen.get(key);
    if (first) issues.push({ title: '事件内容相同', detail: `#${first.floor} 和 #${row.floor} · ${row.summary}`, tab: 'timeline', query: row.summary.slice(0, 24), keys: ['tl:'+first.id,'tl:'+row.id] });
    else seen.set(key, row);
  }
  for (const row of archive.knowing) {
    const key = normalize(row.holder) + '\n' + normalize(row.fact).replace(/不(?=是|在|会|知情)|没(?=有)/, '');
    const first = facts.get(key);
    if (first && (first.certainty !== row.certainty || normalize(first.fact) !== normalize(row.fact))) {
      issues.push({ title: '知情记录待核对', detail: `${row.holder} · #${first.floor} ${first.certainty}「${first.fact}」与 #${row.floor} ${row.certainty}「${row.fact}」`, tab: 'stage', query: row.holder, keys: ['know:'+first.id,'know:'+row.id] });
    } else if (!first) facts.set(key, row);
  }
  for (const item of archive.stage.milestones) {
    if (milestoneReminder(item, archive) === 'review') {
      issues.push({ title: '日程待核对', detail: item.event + ' · 旧档日期或对应事项不明确，已暂停提醒',
        tab: 'stage', query: item.event, keys: [] });
    }
  }
  for (const row of archive.threads) {
    const gap = archive.lastRecordedFloor - row.updatedFloor;
    if (!row.locked && row.status === 'active' && gap >= 50) {
      issues.push({ title: '伏笔久未推进', detail: `${row.title} · 已过 ${gap} 楼，上次更新 #${row.updatedFloor}`, tab: 'threads', query: row.title, keys: ['th:'+row.id] });
    }
  }
  return issues;
}

// 输入为已规范化的独立副本。旧楼编号仅用于展示和查证，绝不进入新聊天的删楼、隐藏或补记计算。
export function continueStory(source: StarMemArchive, empty: StarMemArchive): StarMemArchive {
  const base = source.priorStory?.through ?? 0;
  const entries = [
    ...(source.priorStory?.entries ?? []),
    ...source.chapters.filter(c => !c.needsReview).map(c => ({ floor: base + c.toFloor, text: `《${c.title}》${c.summary}` })),
    ...source.timeline.map(t => ({ floor: base + t.floor, text: [t.time, t.location, t.summary].filter(Boolean).join(' · ') })),
  ].sort((a,b) => a.floor - b.floor);
  empty.priorStory = { through: Math.max(base + source.lastRecordedFloor, entries.at(-1)?.floor ?? 0), entries };
  if(source.priorStory?.sources) empty.priorStory.sources=source.priorStory.sources;
  // 搬家会把楼号归零。先按原档判定，以免失去批次信息后把已暂停的日程重新激活。
  empty.stage = { ...source.stage, updatedFloor: 0, milestoneHistory: [], milestones: source.stage.milestones
    .filter(m => milestoneReminder(m, source) === 'active').map(m => ({ ...m, updatedFloor: 0 })) };
  empty.knowing = source.knowing.map(k => ({ ...k, floor: 0 }));
  empty.threads = source.threads.map(t => ({ ...t, startedFloor: 0, updatedFloor: 0 }));
  for (const [name, c] of Object.entries(source.characters)) {
    empty.characters[name] = { ...c, updatedFloor: 0,
      memories: c.memories.map(m => ({ ...m, floor: 0 })),
      relationshipHistory: c.relationshipHistory?.map(r => ({ ...r, floor: 0, startFloor: 0, endFloor: 0 })),
    };
  }
  return empty;
}

export const asksForQuote = (input: string) =>
  /原话|原文|说了什么|说的什么|怎么说的|台词|原句|(?:口令|暗号).{0,6}(?:什么|多少|哪句|还记得|[?？])/.test(input);
const declineQuote = /别(?:再|去|给我|帮我)?(?:查|找|提|说|回忆|引用)|(?:不必|不用|不要|不想|无需).{0,12}(?:查|找|提|说|回忆|引用|原话|原文)/;

export function requestedQuoteFloor(input: string): number | undefined {
  if (declineQuote.test(input) || !(asksForQuote(input) || /口令|暗号|金额/.test(input))) return;
  const hits = new Set(Array.from(input.normalize('NFKC').matchAll(/(?:第\s*#?\s*(\d{1,7})\s*楼|#(\d{1,7})(?!\d))/g),
    m => Number(m[1] ?? m[2])));
  if (hits.size === 1) return [...hits][0];
}

// 只检索当前视角的事件索引。名字只能缩小范围，不能单独充当剧情线索。
export function quoteByClue(input: string, archive: StarMemArchive, visibleEvents: () => StarMemArchive['timeline'],
    canonical: (name: string) => string): number | undefined {
  if (!asksForQuote(input) || declineQuote.test(input) || /[#＃]|第.{1,10}楼|\d+\s*楼/.test(input)) return;
  const visible = visibleEvents();
  const norm = (s: string) => s.normalize('NFKC').toLowerCase();
  let topic = norm(input);
  const actors = new Set<string>();
  const names = [...Object.values(archive.characters).flatMap(c => [c.name, ...c.aliases ?? []]),
    ...new Set(visible.flatMap(t => t.present))].sort((a,b) => b.length - a.length);
  for (const name of names) {
    const key = norm(name);
    if (!key || !topic.includes(key)) continue;
    actors.add(canonical(name));
    topic = topic.replaceAll(key, ' ');
  }
  // 保留连续词，避免把问句两端的字拼成一个虚构的关键词。
  const words = topic.split(/说了什么|说的什么|怎么说的|还记得|能不能|帮我|查一下|找一下|原话|原文|台词|原句|当时|当初|那天|那晚|那次|那句|那段|时候|之前|以前|到底|什么|怎么|哪句|多少|[我你他她的在是了时吗呢啊呀还请查找把和与说]|[\p{P}\s]+/u)
    .filter(w => w.length >= 2);
  if (new Set(words).size < 2 && !words.some(w => w.length >= 3)) return;
  let floor: number | undefined;
  for (const t of visible) {
    const people = t.present.map(canonical);
    if ([...actors].some(n => !people.includes(n))) continue;
    const evidence = norm([t.location, t.time, t.summary, t.publicLine].join('\n'));
    if (!words.every(w => {
      if (evidence.includes(w)) return true;
      // “旧码头交接”可能分别记在地点和事件中，分开后两边都必须有依据。
      for (let i = 2; i <= w.length - 2; i++) {
        if (evidence.includes(w.slice(0,i)) && evidence.includes(w.slice(i))) return true;
      }
      return false;
    })) continue;
    // 即使另一个匹配事件缺失对白，仍然有歧义。
    if (floor !== undefined || !t.publicLine) return;
    floor = t.floor;
  }
  return floor;
}

export const asksForHistory = (input: string) =>
  /几次|多少次|哪几回|分别是(?:什么|哪|谁|何时)|历次|逐次|每一次|还记得.{0,18}[吗么？?]/.test(input);

export function historyLimit(input: string, regular: number, enabled: boolean): number {
  return enabled && asksForHistory(input) ? Math.max(regular, Math.min(24, regular * 2)) : regular;
}

export function knowledgeSource(k: StarMemKnowingItem): string {
  if (/保密|秘密|私下|独知|仅.+知/.test(k.source) || privatePassage(k.fact)) return '私密';
  if (/听说|转述|听闻|传闻|传言|告知|据说/.test(k.source)) return '转述';
  if (/亲历|目睹|亲眼|亲耳|在场/.test(k.source)) return '亲历';
  return '';
}

export function privatePassage(text: string): boolean {
  return /内心独白|心理活动|心声|私密|秘密|仅[^，。\n]{1,18}知晓|<\/?(?:think|thought|private|secret|analysis)\b/i.test(text);
}
