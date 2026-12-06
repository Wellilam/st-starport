/**
 * 变量与实时台账：同时支持 MVU 楼层变量树 与 柏宝书（ST-BaiBai-Book）剧情记忆台账。
 * - 装有柏宝书且当前聊天有记录时：置顶展示故事时间/地点、主角实时穿搭与状态、NPC 双轨好感（内心好恶 + 外在态度）、行囊物品与柏宝书变量；
 * - 用 MVU 的角色卡：按第一层分组列出所有变量的当前值与本轮变化，点一行展开说明与世界书/预设引用；
 * - 顶部楼层选择器同时联动柏宝书快照与 MVU 变量，可随时回看任意一楼当时的状态。
 */
import { useEffect, useMemo, useState } from 'preact/hooks';
import { describeNpcAffinity } from '../core/ecosystem';
import { matchSearch } from '../core/text';
import { flattenVars, formatValue, type Leaf, type VarChange } from '../core/vars';
import { ctx } from '../st/st';
import { readBaiBaiBookFullLedger, subscribeBaiBaiBook, type BaiBaiBookViewData } from '../tools/ecosystem';
import {
  chatLocalVars,
  collectFloors,
  findReferences,
  floorDiffs,
  loadTextSources,
  varsTick,
  wholeTreeReaders,
  type TextSource,
} from '../tools/vars/vars';
import { currentChat } from '../tools/flow/capture';
import { Empty, Tag } from './common';

interface Row {
  path: string;
  /** Path without the group prefix. */
  name: string;
  value: unknown;
  desc?: string;
  change?: VarChange;
}

interface Group { key: string; rows: Row[]; changed: number }

function buildGroups(leaves: Leaf[], changes: VarChange[]): Group[] {
  const byPath = new Map(changes.map((c) => [c.path, c]));
  const groups = new Map<string, Group>();
  const add = (path: string, r: Omit<Row, 'name'>) => {
    const dot = path.indexOf('.');
    const key = dot > 0 ? path.slice(0, dot) : '';
    const g = groups.get(key) ?? { key, rows: [], changed: 0 };
    g.rows.push({ ...r, name: dot > 0 ? path.slice(dot + 1) : path });
    if (r.change) g.changed++;
    groups.set(key, g);
  };
  for (const l of leaves) add(l.path, { path: l.path, value: l.value, desc: l.desc, change: byPath.get(l.path) });
  // Removed this turn: still listed (greyed) so it doesn't silently vanish.
  for (const c of changes) if (c.kind === 'removed') add(c.path, { path: c.path, value: undefined, desc: c.desc, change: c });
  // Ungrouped first, then groups in their original order.
  return [...groups.values()].sort((a, b) => Number(!!a.key) - Number(!!b.key));
}

function VarRow({ r, sources }: { r: Row; sources: TextSource[] | null }) {
  const [open, setOpen] = useState(false);
  const refs = useMemo(() => (open && sources ? findReferences(r.path, sources) : []), [open, r.path, sources]);
  const ch = r.change;
  const removed = ch?.kind === 'removed';
  return (
    <div class={`stn-vrow ${ch ? 'changed' : ''} ${removed ? 'removed' : ''} ${open ? 'open' : ''}`}>
      <button type="button" class="stn-vrow-main" onClick={() => setOpen(!open)} title={r.desc || r.path}>
        <span class="stn-vrow-mark" />
        <span class="stn-vrow-name">{r.name}</span>
        <span class="stn-vrow-value">{removed ? '已删除' : formatValue(r.value, open ? 2000 : 80)}</span>
      </button>
      {ch && !removed && (
        <div class="stn-vrow-was">{ch.kind === 'added' ? '本轮新加的' : <>原来 {formatValue(ch.before, 80)}</>}</div>
      )}
      {removed && <div class="stn-vrow-was">原来 {formatValue(ch!.before, 80)}</div>}
      {open && (
        <div class="stn-vrow-detail">
          {r.desc && <div class="stn-vrow-desc">{r.desc}</div>}
          <div class="stn-vrow-path">{r.path}</div>
          {sources === null
            ? <small class="stn-muted">正在查找用到它的地方…</small>
            : refs.length
              ? <div class="stn-vrow-refs"><small class="stn-muted">用到它的：</small>{refs.slice(0, 8).map((x, i) => <span key={i} class="stn-vrow-ref" title={`里面写了「${x.term}」`}>{x.source.label}</span>)}{refs.length > 8 && <small class="stn-muted">等 {refs.length} 处</small>}</div>
              : <small class="stn-muted">世界书和预设里没有直接写到它。</small>}
        </div>
      )}
    </div>
  );
}

function GroupBlock({ g, sources, onlyChanged }: { g: Group; sources: TextSource[] | null; onlyChanged: boolean }) {
  const rows = onlyChanged ? g.rows.filter((r) => r.change) : g.rows;
  if (!rows.length) return null;
  return (
    <section class="stn-vgroup">
      {g.key && <h4 class="stn-vgroup-title">{g.key}{g.changed > 0 && <span class="stn-vgroup-badge">{g.changed} 项变了</span>}</h4>}
      <div class="stn-vgroup-body">
        {rows.map((r) => <VarRow key={r.path} r={r} sources={sources} />)}
      </div>
    </section>
  );
}

function filterGroups(groups: Group[], q: string): Group[] {
  if (!q.trim()) return groups;
  return groups
    .map((g) => ({ ...g, rows: g.rows.filter((r) => matchSearch(q, r.path, formatValue(r.value, 400), r.desc)) }))
    .filter((g) => g.rows.length);
}

function LocalVars({ data }: { data: Record<string, unknown> }) {
  const leaves = useMemo(() => [...flattenVars(data).values()], [data]);
  if (!leaves.length) return null;
  return (
    <details class="stn-vlocal">
      <summary>聊天变量（/setvar）{leaves.length} 个</summary>
      <div class="stn-vgroup-body">
        {leaves.map((l) => (
          <div key={l.path} class="stn-vrow">
            <div class="stn-vrow-main static"><span class="stn-vrow-mark" /><span class="stn-vrow-name">{l.path}</span><span class="stn-vrow-value">{formatValue(l.value, 120)}</span></div>
          </div>
        ))}
      </div>
    </details>
  );
}

function affinityTagTone(tone: 'bad' | 'dim' | 'ok' | 'accent'): 'bad' | 'ok' | 'accent' | undefined {
  return tone === 'dim' ? undefined : tone;
}

function BaiBaiLedgerSection({ book, q }: { book: BaiBaiBookViewData; q: string }) {
  const [openNpc, setOpenNpc] = useState<string | null>(null);
  const [showProtagAppearance, setShowProtagAppearance] = useState(false);

  const npcs = useMemo(() => {
    const sorted = [...book.npcs].sort((a, b) => Number(b.important) - Number(a.important));
    if (!q.trim()) return sorted;
    return sorted.filter((n) => matchSearch(q, n.name, n.title, n.relation, n.outfit, n.condition, n.location, n.desc, n.affinityNote));
  }, [book.npcs, q]);

  const items = useMemo(() => {
    if (!q.trim()) return book.items;
    return book.items.filter((it) => matchSearch(q, it.name, it.desc, it.location));
  }, [book.items, q]);

  const bookLeaves = useMemo(() => {
    const all = [...flattenVars(book.vars).values()];
    if (!q.trim()) return all;
    return all.filter((l) => matchSearch(q, l.path, formatValue(l.value, 300), l.desc));
  }, [book.vars, q]);

  const p = book.protagonist;
  const showScene = !q.trim() || matchSearch(q, book.time, book.location, p?.identity, p?.outfit, p?.condition, p?.appearance);

  return (
    <div class="stm-ledger">
      {showScene && (book.time || book.location || p) && (
        <section class="stn-vgroup stm-ledger-card">
          <h4 class="stn-vgroup-title"><i class="fa-solid fa-compass" /> 柏宝书 · 时空与主角状态</h4>
          {(book.time || book.location) && (
            <div class="stm-ledger-meta">
              {book.time && <span><i class="fa-regular fa-clock" /> {book.time}</span>}
              {book.location && <span><i class="fa-solid fa-location-dot" /> {book.location}</span>}
            </div>
          )}
          {p && (
            <div class="stm-ledger-protag">
              {(p.identity || p.gender) && (
                <div class="stm-ledger-kv"><span>身份</span><b>{[p.identity, p.gender].filter(Boolean).join(' · ')}</b></div>
              )}
              {p.outfit && <div class="stm-ledger-kv"><span>当前穿着</span><b>{p.outfit}</b></div>}
              {p.condition && <div class="stm-ledger-kv"><span>身体/状态</span><b>{p.condition}</b></div>}
              {p.appearance && (
                <div class="stm-ledger-kv">
                  <span>外貌特征</span>
                  <b class={showProtagAppearance ? '' : 'stn-clamp2'} onClick={() => setShowProtagAppearance(!showProtagAppearance)} style={{ cursor: 'pointer' }} title="点击展开/收起">
                    {p.appearance}
                  </b>
                </div>
              )}
            </div>
          )}
        </section>
      )}

      {npcs.length > 0 && (
        <section class="stn-vgroup">
          <h4 class="stn-vgroup-title"><i class="fa-solid fa-users" /> 登场人物与好感台账 ({npcs.length})</h4>
          <div class="stm-npc-list">
            {npcs.map((n) => {
              const inner = describeNpcAffinity('inner', n.affinityInner);
              const outer = describeNpcAffinity('outer', n.affinityOuter);
              const expanded = openNpc === n.id;
              return (
                <div key={n.id} class={`stm-npc-card ${expanded ? 'open' : ''}`} onClick={() => setOpenNpc(expanded ? null : n.id)}>
                  <div class="stm-npc-head">
                    <span class="stm-npc-name">
                      <b>{n.name}</b>
                      {n.important && <Tag tone="accent">关键</Tag>}
                      {n.relation && <span class="stm-npc-rel">{n.relation}</span>}
                      {n.title && <small class="stn-muted">{n.title}</small>}
                    </span>
                    <span class="stm-npc-aff">
                      {inner && <Tag tone={affinityTagTone(inner.tone)}>内心 · {inner.text}</Tag>}
                      {outer && <Tag tone={affinityTagTone(outer.tone)}>态度 · {outer.text}</Tag>}
                    </span>
                  </div>
                  {(n.outfit || n.condition || n.location) && (
                    <div class="stm-npc-sub">
                      {n.location && <span>📍 {n.location}</span>}
                      {n.outfit && <span>👔 {n.outfit}</span>}
                      {n.condition && <span>💫 {n.condition}</span>}
                    </div>
                  )}
                  {n.affinityNote && <div class="stm-npc-note">💭 {n.affinityNote}</div>}
                  {expanded && n.desc && <div class="stm-npc-desc">{n.desc}</div>}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {items.length > 0 && (
        <section class="stn-vgroup">
          <h4 class="stn-vgroup-title"><i class="fa-solid fa-toolbox" /> 物品与行囊 ({items.length})</h4>
          <div class="stm-item-grid">
            {items.map((it) => (
              <div key={it.id} class="stm-item-chip" title={[it.desc, !it.carried && it.location ? `存放于：${it.location}` : '随身携带'].filter(Boolean).join('\n')}>
                <span class="stm-item-name">
                  <i class={`fa-solid ${it.carried ? 'fa-bag-shopping' : 'fa-box-archive'}`} />
                  <b>{it.name}</b>
                  {it.qty !== null && it.qty !== 1 && <span class="stm-item-qty">×{it.qty}</span>}
                </span>
                {(!it.carried && it.location)
                  ? <small class="stn-muted">存放在 {it.location}</small>
                  : it.desc && <small class="stn-muted stn-clamp2">{it.desc}</small>}
              </div>
            ))}
          </div>
        </section>
      )}

      {bookLeaves.length > 0 && (
        <section class="stn-vgroup">
          <h4 class="stn-vgroup-title">柏宝书跟踪变量 ({bookLeaves.length})</h4>
          <div class="stn-vgroup-body">
            {bookLeaves.map((l) => (
              <div key={l.path} class="stn-vrow">
                <div class="stn-vrow-main static">
                  <span class="stn-vrow-mark" />
                  <span class="stn-vrow-name">{l.path}</span>
                  <span class="stn-vrow-value">{formatValue(l.value, 120)}</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export function VarsView() {
  const tick = varsTick.value; // re-render when chat variables change
  const chatId = currentChat.value;
  const [bookTick, setBookTick] = useState(0);
  useEffect(() => subscribeBaiBaiBook(() => setBookTick((v) => v + 1)), []);

  // 只在变量变了、换了聊天时重算；搜索框打字、切换楼层不重算（长聊天每楼都要比一遍）
  const floors = useMemo(() => collectFloors(), [tick, chatId]);
  const diffs = useMemo(() => floorDiffs(floors), [floors]);
  const [selected, setSelected] = useState<number | null>(null);
  // 换了聊天：回到最新一楼（不然会接着看上一个聊天选的楼号）
  useEffect(() => { setSelected(null); }, [chatId]);
  const [sources, setSources] = useState<TextSource[] | null>(null);
  const [q, setQ] = useState('');
  const [onlyChanged, setOnlyChanged] = useState(false);
  const local = chatLocalVars();

  useEffect(() => {
    let alive = true;
    loadTextSources().then((s) => { if (alive) setSources(s); }).catch(() => setSources([]));
    return () => { alive = false; };
  }, [chatId, floors.length]);

  const current = diffs.find((d) => d.floor.index === selected) ?? diffs[diffs.length - 1];
  const latest = current ? current === diffs[diffs.length - 1] : selected === null;
  const activeFloor = current ? current.floor.index : selected;
  const book = useMemo(() => readBaiBaiBookFullLedger(activeFloor), [activeFloor, tick, chatId, bookTick]);
  const hasBook = Boolean(
    book && (
      book.time ||
      book.location ||
      book.protagonist ||
      book.npcs.length > 0 ||
      book.items.length > 0 ||
      Object.keys(book.vars).length > 0
    ),
  );

  const leaves = useMemo(() => (current ? [...flattenVars(current.floor.statData ?? current.floor.vars).values()] : []), [current]);
  const changes = current?.prev ? current.changes : [];
  const groups = useMemo(() => buildGroups(leaves, changes), [leaves, changes]);
  const shown = filterGroups(groups, q);

  if (!current && !hasBook) {
    return (
      <div class="stn-vars">
        <Empty>
          这个聊天还没有变量或剧情台账。<br />
          用 MVU 的角色卡或开启「柏宝书」记忆提取后，这里会实时展示故事时空、人物好感、行囊物品与每一轮的变量变化。
        </Empty>
        <LocalVars data={local} />
      </div>
    );
  }

  const readers = sources ? wholeTreeReaders(sources) : [];
  const nChanged = changes.length;
  const chatLen = Array.isArray(ctx().chat) ? ctx().chat.length : 0;

  return (
    <div class="stn-vars">
      <div class="stn-vhead">
        <div class="stn-vhead-line">
          {current ? (
            <>
              <span class="stn-vhead-count">跟踪 <b>{leaves.length}</b> 个变量{hasBook ? <> · 人物 <b>{book!.npcs.length}</b></> : null}</span>
              <span class="stn-vhead-sub">
                {current.prev
                  ? nChanged ? <>本轮变了 <b class="stn-accent">{nChanged}</b> 个</> : '本轮没有变化'
                  : '这是初始值'}
              </span>
              <select class="text_pole stn-select stn-vfloor" value={current.floor.index} title="看某一楼当时的变量与台账" onChange={(e) => setSelected(Number((e.currentTarget as HTMLSelectElement).value))}>
                {[...diffs].reverse().map((d, i) => (
                  <option key={d.floor.index} value={d.floor.index}>
                    {i === 0 ? '最新 · ' : ''}第 {d.floor.index} 楼{d.prev ? (d.changes.length ? ` · 变了 ${d.changes.length} 个` : '') : ' · 初始值'}
                  </option>
                ))}
              </select>
            </>
          ) : (
            <>
              <span class="stn-vhead-count">柏宝书实时台账 · 人物 <b>{book!.npcs.length}</b> · 物品 <b>{book!.items.length}</b></span>
              {chatLen > 0 && (
                <select class="text_pole stn-select stn-vfloor" value={selected ?? chatLen - 1} title="回看某一楼当时的柏宝书台账" onChange={(e) => {
                  const v = Number((e.currentTarget as HTMLSelectElement).value);
                  setSelected(v >= chatLen - 1 ? null : v);
                }}>
                  {Array.from({ length: chatLen }, (_, idx) => chatLen - 1 - idx).map((floorIdx, i) => (
                    <option key={floorIdx} value={floorIdx}>
                      {i === 0 ? `最新 · 第 ${floorIdx} 楼` : `第 ${floorIdx} 楼`}
                    </option>
                  ))}
                </select>
              )}
            </>
          )}
        </div>
        {!latest && <small class="stn-muted">正在看第 {activeFloor} 楼当时的状态。<button type="button" class="stn-linkbtn" onClick={() => setSelected(null)}>回到最新</button></small>}
        {current && readers.length > 0 && <small class="stn-muted">「{readers.slice(0, 2).map((r) => r.label).join('」「')}」{readers.length > 2 ? ` 等 ${readers.length} 处` : ''}会把全部变量发给 AI，所以任何变化都会影响下一轮。</small>}
      </div>

      <div class="stn-vtools">
        <label class="stn-vsearch">
          <i class="fa-solid fa-magnifying-glass" />
          <input type="search" placeholder={hasBook ? '搜索人物、穿着、物品、变量…' : '搜索变量、值、说明'} value={q} onInput={(e) => setQ((e.currentTarget as HTMLInputElement).value)} />
        </label>
        {nChanged > 0 && (
          <div class="stn-vseg" role="tablist">
            <button type="button" class={!onlyChanged ? 'active' : ''} onClick={() => setOnlyChanged(false)}>全部</button>
            <button type="button" class={onlyChanged ? 'active' : ''} onClick={() => setOnlyChanged(true)}>只看变了的</button>
          </div>
        )}
      </div>

      {hasBook && book && (!onlyChanged || !current) && <BaiBaiLedgerSection book={book} q={q} />}
      {current && shown.map((g) => <GroupBlock key={g.key || '_'} g={g} sources={sources} onlyChanged={onlyChanged} />)}
      {current && !shown.length && !hasBook && <Empty>没有符合的变量。</Empty>}
      <LocalVars data={local} />
    </div>
  );
}
