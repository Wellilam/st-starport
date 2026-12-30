// ACU naiv3.1.0 的基础表和恋爱模板列序不同。仅按表头读值，不能用概览、台词或第二列代填纪要。
export function acuText(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

const columns = [
  ['chronicle_text', '纪要', '纪要内容', '纪要正文', '事件纪要', '详细纪要', '正文'],
  ['time_span', '时间跨度', '时间', '阶段', '时段', '日期'],
  ['location', '地点', '位置', '场景', '场所'],
  ['code_index', '编码索引', '索引', '编号'],
  ['recall_tags', '召回标签', '召回锚点'],
];

export function acuHeaders(raw: unknown[], hidden: unknown): string[] {
  const headers = raw.map(value => acuText(value).toLowerCase());
  if (hidden === undefined) return headers;
  if (!Array.isArray(hidden)) return [];
  for (const item of hidden) {
    const physical = acuText(item).toLowerCase();
    const aliases = columns.find(group => group.includes(physical)) ?? [physical];
    // 自定义物理列无法从展示名可靠定位时，跳过这张表，不解析或执行用户 DDL。
    if (!physical || !headers.some(name => aliases.includes(name))) return [];
    for (let i = 0; i < headers.length; i++) if (aliases.includes(headers[i])) headers[i] = '';
  }
  return headers;
}

export function readAcuChronicles(headers: string[], rows: unknown[]) {
  const [body, time, place, code, tags] = columns.map(group => headers.findIndex(name => group.includes(name)));
  const rowId = headers.indexOf('row_id');
  const text = body >= 0 ? body : headers.findIndex(name => /^(事件内容|内容|事件|详情|描述|事件描述|事件详情)$/.test(name));
  if (text < 0) return [];
  return rows.flatMap((row, index) => {
    if (!index || !Array.isArray(row)) return [];
    const summary = acuText(row[text]);
    if (!summary) return [];
    const id = row[code >= 0 ? code : rowId];
    return [{ index, summary, time: acuText(row[time]), location: acuText(row[place]),
      code: Number.isFinite(id) ? String(id) : acuText(id), terms: acuRecallTerms(acuText(row[tags])) }];
  });
}

// [主]/[次] 是检索焦点。实体可能是物品或仅被提及，不能据此创建人物、见证、知情或伏笔。
function acuRecallTerms(raw: string): string[] {
  const entities: string[] = [], concepts: string[] = [], hooks: string[] = [], subtext: string[] = [];
  const fields = raw.replace(/[（(]([^()（）\r\n]*)[)）]/g, (_, names: string) =>
    ',' + names.replace(/[|｜;；]/g, ',')).split(/[|｜;；\r\n]/);
  for (const field of fields) {
    const pair = /^([^:：]+)[:：](.*)$/.exec(field);
    if (!pair) continue;
    const key = pair[1].trim().toLowerCase();
    let value = pair[2].trim();
    let target: string[];
    if (/^(实体|人物|角色|主体|对象|entities|entity)$/.test(key)) {
      target = entities;
      value = value.replace(/[\[【]\s*(主|核心|次|辅|背景|focal|secondary)\s*[\]】]/gi, '')
        .replace(/(^|[,，、])\s*(主|核心|次|辅|背景)\s*[:：]/g, '$1');
    } else if (/^(概念|主题|标签|分类|类型|concepts?|tags?)$/.test(key)) target = concepts;
    else if (/^(伏笔|线索|悬念|承诺|未解|hooks?|open_?hooks)$/.test(key)) target = hooks;
    else if (/^(暗指|潜台词|隐喻|隐含|言外之意|subtext|subtext_cues|metaphor|cues)$/.test(key)) target = subtext;
    else continue;
    for (const term of value.split(/[,，、/／]/)) {
      const text = term.trim().replace(/^【([^【】]+)】$/, '$1');
      if (text && !/^(无|暂无|没有|无伏笔|无线索|空|none|null|nil|na|[-—]+)$/i.test(text) && !/[:：()（）\[\]【】]/.test(text)) target.push(text);
    }
  }
  // 先各取一项，避免别名挤掉其他线索。长度、去重和总数沿用星忆的统一规则。
  const groups = [concepts, hooks, subtext, entities];
  return [...groups.flatMap(group => group.slice(0, 1)), ...groups.flatMap(group => group.slice(1))];
}
