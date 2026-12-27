import type { StarMemArchive, StarMemDimensionKey, StarMemTimelineEvent } from './starmem';

// 事件指纹只用于同楼重提时恢复引用，不能据此合并不同楼层的相似事件。
export function eventFingerprint(floor:number,summary:string) {
  return floor+'|'+summary.normalize('NFKC').replace(/[\p{P}\s]/gu,'').toLowerCase();
}

// 只有同一楼、同一人物、内容在新旧记录中都唯一时才能继承编号。
// 新一轮生成的关系引用了临时编号，需要同步改回原编号。
export function relinkRerunSources(before: StarMemArchive, after: StarMemArchive, start: number, end: number,
    verified?: ReadonlySet<StarMemDimensionKey>) {
  function reuse<T extends {id:string; floor:number; locked?:boolean}>(old: T[], rows: T[], text: (row:T)=>string) {
    const ids = new Map<string,string>();
    for (const row of rows) {
      if (row.locked || row.floor < start || row.floor > end) continue;
      const key = text(row);
      const same = (r:T) => r.floor === row.floor && text(r) === key;
      const matches = old.filter(same);
      if (matches.length !== 1 || rows.filter(same).length !== 1) continue;
      const id = matches[0]!.id;
      if (rows.some(other => other.id === id)) continue;
      ids.set(row.id, id);
      row.id = id;
    }
    return ids;
  }
  const events = reuse(before.timeline, after.timeline, t => JSON.stringify([
    eventFingerprint(t.floor,t.summary), [...t.present].sort(), t.location, t.time, t.cause, t.effect, t.publicLine,
  ]));
  for (const c of Object.values(after.characters)) {
    const memories = reuse(before.characters[c.name]?.memories ?? [], c.memories, m =>
      JSON.stringify([m.summary, m.detail]));
    for (const r of c.relationshipHistory ?? []) {
      if (r.relatedEventId) r.relatedEventId = events.get(r.relatedEventId) ?? r.relatedEventId;
      if (r.relatedMemoryId) r.relatedMemoryId = memories.get(r.relatedMemoryId) ?? r.relatedMemoryId;
    }
  }
  // 若重修明确没有新事件，当前档和重修前快照里可能都已没有旧条目。
  // 把已重修的来源留在原快照内供手动回退，不能再用它自动补链。
  after.snapshots = after.snapshots.map(s => {
    if (s.kind !== 'dream' || s.state.lastRecordedFloor < start) return s;
    const removed = new Set(s.supersededSources);
    if (!verified || verified.has('timeline')) {
      for (const e of s.state.timeline) if (e.floor >= start && e.floor <= end && !e.locked) removed.add('tl:' + e.id);
    }
    if (!verified || verified.has('characters')) {
      for (const c of Object.values(s.state.characters)) for (const m of c.memories) {
        if (m.floor >= start && m.floor <= end && !m.locked && !m.pinned) removed.add('mem:' + c.name + ':' + m.id);
      }
    }
    return removed.size ? { ...s, supersededSources: [...removed] } : s;
  });
}

export function memoryGraph(a:StarMemArchive) {
  const links=new Map<string,Set<string>>();
  const byFloor=new Map<number,StarMemTimelineEvent[]>();
  const labels=new Map<string,string>();
  const broken:{name:string;id:string;floor:number}[]=[];
  function edge(from:string,to:string) {
    if(!links.has(from)) links.set(from,new Set());
    if(!links.has(to)) links.set(to,new Set());
    links.get(from)!.add(to);
    links.get(to)!.add(from);
  }
  for(const ev of a.timeline) {
    if(!byFloor.has(ev.floor)) byFloor.set(ev.floor,[]);
    byFloor.get(ev.floor)!.push(ev);
    labels.set('tl:'+ev.id,'事件 · '+ev.summary);
  }
  function attach(key:string,floor:number,label:string,owner?:string) {
    labels.set(key,label);
    if(!floor) return;
    const events=byFloor.get(floor)?.filter(t=>!owner || t.present.includes(owner));
    if(events?.length===1) edge('tl:'+events[0]!.id,key);
  }
  for(const k of a.knowing) attach('know:'+k.id,k.floor,k.holder+' · '+k.fact,k.holder);
  for(const th of a.threads) attach('th:'+th.id,th.updatedFloor,'伏笔 · '+th.title);
  for(const c of Object.values(a.characters)) {
    for(const m of c.memories) attach('mem:'+c.name+':'+m.id,m.floor,c.name+' · '+m.summary,c.name);
    for(const rel of c.relationshipHistory??[]) {
      const key='rel:'+c.name+':'+rel.id;
      const label=c.name+' → '+rel.to+' · '+rel.afterState;
      labels.set(key,label);
      if(!rel.relatedEventId && !rel.sourceHash) attach(key,rel.floor,label,c.name);
      for(const ref of [rel.relatedEventId && 'tl:'+rel.relatedEventId,rel.relatedMemoryId && 'mem:'+c.name+':'+rel.relatedMemoryId]) {
        if(!ref) continue;
        if(labels.has(ref)) edge(key,ref);
        else broken.push({name:c.name,id:ref,floor:rel.floor});
      }
    }
  }
  return {links,labels,broken};
}

// 每条原文都要在同一份整理前快照中找到引用它的关系。整理可能合并转折并更换关系编号。
export function restoreDreamSources(draft: StarMemArchive) {
  const snapshots = draft.snapshots.filter(s => s.kind === 'dream' && s.state.lastRecordedFloor <= draft.lastRecordedFloor).reverse();
  const present = new Set(draft.timeline.map(e => e.id));
  let events = 0;
  let memories = 0;
  for (const c of Object.values(draft.characters)) {
    const known = new Set(c.memories.map(m => m.id));
    const before = c.memories.length;
    for (const r of c.relationshipHistory ?? []) {
      let seekEvent = !!r.relatedEventId && !present.has(r.relatedEventId);
      let seekMemory = !!r.relatedMemoryId && !known.has(r.relatedMemoryId);
      for (const snapshot of snapshots) {
        if (!seekEvent && !seekMemory) break;
        const person = snapshot.state.characters[c.name];
        if (!person?.relationshipHistory?.some(old => old.to === r.to && old.floor === r.floor &&
            old.relatedEventId === r.relatedEventId && old.relatedMemoryId === r.relatedMemoryId)) continue;
        // 后一次整理可能只剩引用。事件和亲历各查到最近的原文就停，失效也不能绕回更早的版本。
        const event = seekEvent && snapshot.state.timeline.find(e => e.id === r.relatedEventId);
        const memory = seekMemory && person.memories.find(m => m.id === r.relatedMemoryId);
        if (!event && !memory) continue;
        if (event) seekEvent = false;
        if (memory) seekMemory = false;
        const repairs = draft.snapshots.filter(s => s.kind === 'repair' && s.createdAt >= snapshot.createdAt);
        if (event && !snapshot.supersededSources?.includes('tl:' + event.id) &&
            !repairs.some(s => s.state.timeline.some(t => t.id === event.id)) &&
            !draft.timeline.some(t => t.floor === event.floor && !snapshot.state.timeline.some(old => old.id === t.id))) {
          draft.timeline.push({ ...event, present: [...event.present] });
          present.add(event.id);
          events++;
        }
        if (memory && !snapshot.supersededSources?.includes('mem:' + c.name + ':' + memory.id) &&
            !repairs.some(s => s.state.characters[c.name]?.memories.some(m => m.id === memory.id)) &&
            !c.memories.some(m => m.floor === memory.floor && !m.id.startsWith('mem_drm_') && !person.memories.some(old => old.id === m.id))) {
          c.memories.push({ ...memory });
          known.add(memory.id);
          memories++;
        }
      }
    }
    if (c.memories.length !== before) c.memories.sort((a,b) => a.floor - b.floor);
  }
  if (events) draft.timeline.sort((a,b) => a.floor - b.floor);
  return { events, memories };
}

// 由相邻的 starMemGraph.wat 用 wabt 的 wat2wasm 编译后转 base64，随扩展离线加载。
const binary='AGFzbQEAAAABBgFgAn9/AAMCAQAFAwEAAQcWAgZtZW1vcnkCAAlwcm9wYWdhdGUAAAo2ATQBAX8CQANAIAAgAU8NASAAKAIEIQIgAiACKgIAIAAoAgAqAgCXOAIAIABBCGohAAwACwsL';
type Kernel={memory: WebAssembly.Memory; propagate:(start:number,end:number)=>void};
let kernel:Kernel|null|undefined;

// 只从已通过场景过滤的节点传播一次，邻接权重不产生新候选。
export function graphNeighbours(a:StarMemArchive, keys:string[], scores:number[]) {
  const {links}=memoryGraph(a);
  const index=new Map(keys.map((key,i)=>[key,i]));
  const edges:number[]=[];
  const n=keys.length;
  keys.forEach((key,i)=>{
    for(const adjacent of links.get(key)??[]) {
      const j=index.get(adjacent);
      if(j!==undefined) edges.push(i*4,(n+j)*4);
    }
  });
  if(!edges.length) return new Float32Array(n);
  if(kernel===undefined) {
    kernel=null;
    if(typeof WebAssembly!=='undefined') {
      try {
        kernel=new WebAssembly.Instance(new WebAssembly.Module(Uint8Array.from(atob(binary),c=>c.charCodeAt(0)))).exports as unknown as Kernel;
      } catch(error) {
        if(!(error instanceof WebAssembly.CompileError)) throw error;
        console.warn('[星忆] 浏览器限制 WebAssembly，改用本地图谱计算',error);
      }
    }
  }
  if(!kernel) {
    const out=new Float32Array(n);
    for(let i=0;i<edges.length;i+=2) {
      const j=edges[i+1]!/4-n;
      out[j]=Math.max(out[j]!,scores[edges[i]!/4]!);
    }
    return out;
  }
  const {memory,propagate}=kernel;
  const end=8*n+4*edges.length;
  if(end>memory.buffer.byteLength) memory.grow(Math.ceil((end-memory.buffer.byteLength)/65536));
  new Float32Array(memory.buffer,0,n).set(scores);
  const result=new Float32Array(memory.buffer,4*n,n);
  result.fill(0);
  new Uint32Array(memory.buffer,8*n,edges.length).set(edges);
  propagate(8*n,end);
  return result.slice();
}
