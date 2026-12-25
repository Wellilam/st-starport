/** 按项更新只接收提示词字段。排序、开关、分组及预设本身的设置归本地所有。 */
type Prompt = Record<string, unknown> & { identifier?: string; name?: string; content?: string };
type Preset = {
  prompts: Prompt[];
  prompt_order: { character_id: number; order: { identifier: string; enabled: boolean }[] }[];
};
/** 同一条目在不同角色分组可以有不同开关。只同步草稿没有改过的那一组。 */
export function reconcilePresetSwitches(
  buckets: Preset['prompt_order'], base: Preset, live: Preset, staged: ReadonlyMap<string, unknown>,
) {
  for (const bucket of buckets) {
    const original = base.prompt_order.find(b => Number(b.character_id) === Number(bucket.character_id));
    const current = live.prompt_order.find(b => Number(b.character_id) === Number(bucket.character_id));
    if (!original || !current) continue;
    const before = new Map(original.order.map(o => [o.identifier, o.enabled]));
    const after = new Map(current.order.map(o => [o.identifier, o.enabled]));
    for (const item of bucket.order) {
      const id = item.identifier;
      if (!staged.has(id) && before.get(id) === item.enabled && after.has(id)) item.enabled = after.get(id)!;
    }
  }
}

interface Change {
  label: string;
  detail: string;
  before?: string;
  after?: string;
  blocked?: boolean;
  targetId?: string;
  patch?: Prompt;
}

const fields = ['name', 'content', 'role', 'injection_position', 'injection_depth', 'injection_order',
  'injection_trigger', 'forbid_overrides'] as const;
const title = (p: Prompt) => p.name?.trim() || '';
const id = (p: Prompt) => p.identifier || '';
function lookup(prompts: Prompt[], key: (p: Prompt) => string) {
  const map = new Map<string, number>();
  prompts.forEach((p, i) => {
    const k = key(p);
    if (k) map.set(k, map.has(k) ? -1 : i);
  });
  return map;
}

function describe(p: Prompt, keys: string[]) {
  const meta = keys.filter(k => k !== 'content').map(k => k + ' = ' + (JSON.stringify(p[k]) ?? '未设置'));
  return [...meta, p.content ?? ''].join('\n');
}

export function presetChanges(local: Preset, incoming: Prompt[], baseline?: Prompt[]): Change[] {
  const original = local.prompts;
  for (const list of [original, incoming, baseline ?? []]) {
    if (!Array.isArray(list) || list.some(p => !p || typeof p !== 'object' ||
      ['identifier', 'name', 'content'].some(k => p[k] != null && typeof p[k] !== 'string'))) {
      throw new Error('预设条目格式异常，无法安全比较。');
    }
  }
  const ids = lookup(original, id), names = lookup(original, title);
  const newIds = lookup(incoming, id), newNames = lookup(incoming, title);
  const oldIds = lookup(baseline ?? [], id), oldNames = lookup(baseline ?? [], title);
  const ordered = new Set(local.prompt_order.flatMap(b => b.order.map(o => o.identifier)));
  const seen = new Set<number>();
  const rows: Change[] = [];
  for (const next of incoming) {
    if (next.marker) continue;
    const key = id(next), name = title(next), label = name || key || '无名条目';
    const direct = ids.get(key);
    const index = direct ?? names.get(name);
    const current = index === undefined ? undefined : original[index];
    const baseIndex = oldIds.get(id(current ?? next)) ?? oldNames.get(title(current ?? next));
    const base = baseIndex === undefined ? undefined : baseline![baseIndex];
    if (index !== undefined) seen.add(index);
    if (newIds.get(key) === -1 || index === -1 || baseIndex === -1 ||
        (direct === undefined && (newNames.get(name) === -1 || (current && newIds.has(id(current))))) ||
        (current && (!id(current) || ids.get(id(current)) === -1 || current.marker)) ||
        (!current && (!key || ordered.has(key) || next.system_prompt))) {
      rows.push({ label, detail: '标识重复、缺失或匹配不唯一，已跳过', blocked: true, before: current?.content, after: next.content });
      continue;
    }
    const keys = fields.filter(k => Object.hasOwn(next, k) && JSON.stringify(next[k]) !== JSON.stringify(current?.[k]));
    if (current && !keys.length) continue;
    if (typeof next.content !== 'string' || ('name' in next && !name) ||
        ('role' in next && (typeof next.role !== 'string' || !['user', 'assistant', 'system'].includes(next.role))) ||
        ['injection_position', 'injection_depth', 'injection_order'].some(k => k in next && !Number.isFinite(next[k])) ||
        ('forbid_overrides' in next && typeof next.forbid_overrides !== 'boolean') ||
        ('injection_trigger' in next && !(Array.isArray(next.injection_trigger) && next.injection_trigger.every(t => typeof t === 'string')))) {
      rows.push({ label, detail: '提示词字段不完整或格式异常，已跳过', blocked: true, before: current?.content, after: next.content });
      continue;
    }
    const patch: Prompt = Object.fromEntries(keys.map(k => [k, next[k]]));
    if (!current) Object.assign(patch, { identifier: key, system_prompt: false, marker: false });
    let detail = current ? (direct === undefined ? '修改 · 唯一同名' : '修改 · 标识一致') : '新增 · 追加到末尾，默认关闭';
    if (base && !current) detail = '冲突 · 本地已删除，勾选后重新添加';
    if (baseline && current && (!base || keys.some(k => JSON.stringify(base[k]) !== JSON.stringify(current[k])))) {
      detail = base && keys.every(k => JSON.stringify(base[k]) === JSON.stringify(next[k]))
        ? '仅本地修改 · 勾选后还原' : '冲突 · 本地和新版均有改动';
    }
    rows.push({ label, detail, targetId: current?.identifier, patch, before: current && describe(current, keys), after: describe(next, keys) });
  }
  original.forEach((p, i) => {
    if (!seen.has(i) && !p.marker && !p.system_prompt) {
      rows.push({ label: title(p) || id(p), detail: '仅本地 · 保留', blocked: true, before: p.content });
    }
  });
  return rows;
}

export function applyPresetChanges<T extends Preset>(local: T, changes: Change[], selected: Set<number>): T {
  const result = structuredClone(local);
  const positions = lookup(result.prompts, id);
  const names = lookup(result.prompts, title);
  changes.forEach(({ patch, targetId }, i) => {
    if (!selected.has(i) || !patch) return;
    if (targetId) {
      const index = positions.get(targetId);
      if (index == null || index < 0) throw new Error('本地条目尚未保存或标识重复，请先核对原预设。');
      Object.assign(result.prompts[index], structuredClone(patch));
    } else {
      if (positions.has(patch.identifier!) || names.has(title(patch)) ||
          result.prompt_order.some(b => b.order.some(o => o.identifier === patch.identifier)) ||
          !result.prompt_order.some(b => [100000, 100001].includes(Number(b.character_id)))) {
        throw new Error('无法安全追加条目，请先保存本地改动并检查标识和排序。');
      }
      result.prompts.push(structuredClone(patch));
      for (const bucket of result.prompt_order) {
        if ([100000, 100001].includes(Number(bucket.character_id))) {
          bucket.order.push({ identifier: patch.identifier!, enabled: false });
        }
      }
    }
  });
  return result;
}
