import type { StarMemArchive, StarMemMilestone, StarMemStage, StarMemThread } from './starmem';

export const scheduleClosures = ['撤销','已取消','已完成','已替代','暂缓','已过期','已失败'] as const;
export interface MilestoneChange {
  before: StarMemMilestone;
  floor: number;
  action: '改期' | '改为' | typeof scheduleClosures[number];
  condition?: string;
}

export function normalizeMilestone(m: StarMemMilestone, idx: number): StarMemMilestone {
  return {
    id: String(m.id || 'ms_' + idx), event: String(m.event).trim(), date: String(m.date ?? '').trim(),
    ...(typeof m.updatedFloor === 'number' ? { updatedFloor: m.updatedFloor } : {}),
    ...(typeof m.dayIndex === 'number' ? { dayIndex: m.dayIndex } : {}),
    ...(m.locked ? { locked: true } : {}),
  };
}

export function normalizeMilestoneHistory(rows?: MilestoneChange[]): MilestoneChange[] {
  if (!Array.isArray(rows)) return [];
  return rows.filter(c => c?.before?.id && String(c.before.event ?? '').trim() &&
      Number.isSafeInteger(c.floor) && c.floor >= 0 && ['改期','改为',...scheduleClosures].includes(c.action))
    .map(c => ({ before: normalizeMilestone(c.before, 0), floor: c.floor, action: c.action,
      ...(typeof c.condition === 'string' && c.condition.trim() ? { condition: c.condition.trim() } : {}) }));
}

// 一条约定只有一个现状。历史只存改变前的版本，撤销后不再保留可触发的日程。
export function milestoneTrails(stage: StarMemStage) {
  const groups = new Map<string, MilestoneChange[]>();
  for (const c of stage.milestoneHistory ?? []) {
    const id = c.before.id;
    if (!groups.has(id)) groups.set(id, []);
    groups.get(id)!.push(c);
  }
  return [...groups].map(([id, changes]) => ({
    id, changes, last: changes.at(-1)!, current: stage.milestones.find(m => m.id === id),
  })).sort((a,b) => b.last.floor - a.last.floor);
}

// 旧存档的承诺可能只有伏笔进展。只读相同编号、起始楼和标题的快照，不按近义词合并。
export function promiseTrails(archive: StarMemArchive) {
  const current = new Map<string,StarMemThread>();
  const duplicate = new Set<string>();
  const seen = new Set<string>();
  for (const t of archive.threads) {
    if (seen.has(t.id)) duplicate.add(t.id);
    seen.add(t.id);
    if (t.kind === 'promise' && t.updatedFloor > t.startedFloor) current.set(t.id,t);
  }
  const past = new Map<string,Map<number, StarMemThread>>();
  if (current.size) for (let i = archive.snapshots.length - 1; i >= 0; i--) {
    const s = archive.snapshots[i]!;
    if (s.kind === 'repair') break;
    if (s.state.lastRecordedFloor > archive.lastRecordedFloor || !Array.isArray(s.state.threads)) continue;
    for (const t of s.state.threads) {
      const now = current.get(t.id);
      if (!now || duplicate.has(t.id) || t.startedFloor !== now.startedFloor || t.title !== now.title ||
          t.updatedFloor >= now.updatedFloor || t.updatedFloor > s.state.lastRecordedFloor ||
          !t.progress || (t.progress === now.progress && t.status === now.status)) continue;
      if (!past.has(t.id)) past.set(t.id,new Map());
      const versions = past.get(t.id)!;
      if (!versions.has(t.updatedFloor)) versions.set(t.updatedFloor,t);
    }
  }
  return [...past].map(([id,versions]) => ({
    current: current.get(id)!, previous: [...versions.values()].sort((a,b) => a.updatedFloor - b.updatedFloor),
  })).sort((a,b) => b.current.updatedFloor - a.current.updatedFloor);
}

// 删楼或重修时将后续决定接回窗口前的版本。若原约也被移除，下一版就是起点。
export function rewindMilestones(stage: StarMemStage, start: number, end: number) {
  const inside = (f: number) => f >= start && f <= end;
  const origin = (m: StarMemMilestone) => m.updatedFloor ?? Number(/^ms_(\d+)_/.exec(m.id)?.[1] ?? 0);
  const remove = new Set<MilestoneChange>();
  for (const { changes, current } of milestoneTrails(stage)) {
    const first = changes.find(c => inside(c.floor));
    const next = changes.find(c => c.floor > end);
    if (next) {
      if (first) next.before = { ...first.before };
      if (inside(origin(next.before))) remove.add(next);
    } else if (first && !current?.locked) {
      if (!current) stage.milestones.push({ ...first.before });
      else stage.milestones[stage.milestones.indexOf(current)] = { ...first.before };
    }
  }
  if (stage.milestoneHistory) stage.milestoneHistory = stage.milestoneHistory.filter(c => !inside(c.floor) && !remove.has(c));
  stage.milestones = stage.milestones.filter(m => m.locked || !inside(origin(m)));
}

export function parseIsoDateFromText(raw: string, fallbackYear = 0): string {
  const s = String(raw ?? '').trim();
  if (!s) return '';
  const full = /(\d{4})\s*[年\-/.]\s*(\d{1,2})\s*[月\-/.]\s*(\d{1,2})\s*日?/.exec(s);
  if (full) {
    const y = Number(full[1]);
    const m = Number(full[2]);
    const d = Number(full[3]);
    if (m >= 1 && m <= 12 && d >= 1 && d <= 31) {
      return `${String(y).padStart(4, '0')}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    }
  }
  if (fallbackYear >= 1000) {
    const md = /(\d{1,2})\s*[月\-/.]\s*(\d{1,2})\s*日?/.exec(s);
    if (md) {
      const m = Number(md[1]);
      const d = Number(md[2]);
      if (m >= 1 && m <= 12 && d >= 1 && d <= 31) {
        return `${String(fallbackYear).padStart(4, '0')}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      }
    }
  }
  return '';
}

// 日期过去不能证明事情已办妥。只决定是否提醒，原始记录和手工锁仍保留。
export function milestoneReminder(m: StarMemMilestone, archive: Pick<StarMemArchive,'stage'|'threads'>) {
  if (m.locked) return 'active';
  const { stage, threads } = archive;
  const sameTitle = threads.filter(t => t.title === m.event);
  const thread = sameTitle.length === 1 ? sameTitle[0] : undefined;
  if (thread && thread.status !== 'active' && thread.status !== 'dormant' && thread.updatedFloor >= (m.updatedFloor ?? 0)) return 'closed';
  const today = parseIsoDateFromText(stage.date);
  const date = parseIsoDateFromText(m.date, Number(today.slice(0, 4)));
  if (today && date && date < today) return 'past';

  // 旧版只在自动编号里保留来源楼。不能靠名称相似认定两件事相同。
  const origin = /^ms_(\d+)_\d+$/.exec(m.id);
  if (origin) {
    if (today && !date && m.dayIndex === undefined) return 'review';
    if (m.updatedFloor !== undefined || thread) return 'active';
    const batch = threads.filter(t => t.startedFloor === Number(origin[1]));
    if (batch.some(t => t.status === 'cancelled') && batch.every(t => t.status !== 'active' && t.status !== 'dormant')) return 'review';
    // 旧档有日期却无对应承诺，后续批次未确认。到期时留待核对，避免强化为当天指令。
    if (today && date === today && stage.updatedFloor > Number(origin[1]) && batch.length &&
        !batch.some(t => t.kind === 'promise' && t.status === 'active')) return 'review';
  }
  return 'active';
}
