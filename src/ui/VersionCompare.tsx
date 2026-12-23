import { createPortal } from 'preact/compat';
import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import { CheckRow, Empty, SegmentChoices } from './common';
import { GenerationRecord } from './GenerationRecord';
import { IllustStudioIcon } from './pages/IllustStudioIcon';
import { ZoomImage } from '../tools/illust/ZoomImage';
import { settings } from '../st/st';
import { activateStylePreset, allStylePresets, getIllustConfig, illustTick, setStyleFavorites, trialStyles } from '../tools/illust/engine';
import type { IllustrationVersion, MessageIllustration } from '../core/illust';
import { shotStyleName } from './galleryRecord';
import './versionCompare.css';

type Props = {
  item: MessageIllustration;
  active: number;
  onLoad?: (version: IllustrationVersion) => void;
};

export function VersionCompare({ item, active, onLoad }: Props) {
  const versions = item.versions!;
  const [open, setOpen] = useState(false);
  return <>
    <button type="button" class="stm-ver-num" aria-haspopup="dialog" title="查看全部版本与试串对比"
      onClick={() => setOpen(true)}>{active + 1} / {versions.length} · {versions.length > 2 ? "总览" : "对比"}
      {shotStyleName(versions[active]) && <span>{shotStyleName(versions[active])}</span>}
    </button>
    {open && createPortal(<CompareDialog item={item} active={active} onLoad={onLoad}
      onClose={() => setOpen(false)} />, document.body)}
  </>;
}

function CompareDialog({ item, active, onLoad, onClose }: Props & { onClose: () => void }) {
  const versions = item.versions!;
  const dialog = useRef<HTMLDialogElement>(null);
  const [left, setLeft] = useState(active === 0 ? 1 : active - 1);
  const [right, setRight] = useState(active);
  useLayoutEffect(() => { dialog.current!.showModal(); }, []);
  const [view, setView] = useState<'grid' | 'pair' | 'preview'>(versions.length > 2 ? 'grid' : 'pair');
  const [preview, setPreview] = useState(active);
  const [batch, setBatch] = useState(versions[active].assembled?.trialBatchId ?? '');
  const [filter, setFilter] = useState('all');
  const [selected, setSelected] = useState<number[]>([]);
  const scroll = useRef(0);
  useLayoutEffect(() => {
    dialog.current!.scrollTop = view === 'grid' ? scroll.current : 0;
  }, [view]);
  void illustTick.value;
  const styles = allStylePresets();
  const presets = new Map(styles.map(p => [p.id, p]));
  const favorites = new Set(settings().styleShortcuts?.favorites);
  const batches = [...new Set(versions.map(v => v.assembled?.trialBatchId).filter((id): id is string => !!id))];
  const rows = versions.map((v, index) => {
    const id = v.assembled?.sceneChoice?.styleId;
    const style = id ? presets.get(id) : undefined;
    return { v, index, style, name: shotStyleName(v) || '第 ' + (index + 1) + ' 版', favorite: !!style && favorites.has(style.id) };
  });
  const visible = rows.filter(r => (!batch || r.v.assembled?.trialBatchId === batch)
    && (filter === 'all' || (filter === 'saved' ? r.favorite : selected.includes(r.index))));
  const candidates = selected.length >= 2 ? selected.map(i => rows[i]) : versions.length === 2 ? rows : visible;
  const toSave = selected.flatMap(i => {
    const {style, favorite} = rows[i];
    return style && !favorite ? [style.id] : [];
  });
  const current = rows[preview];
  const cfg = getIllustConfig();
  const canApply = current.style && trialStyles(cfg.backend, cfg.oaiModel, cfg.oaiPromptMode, [current.style]).length > 0;
  function showPair() {
    scroll.current = dialog.current!.scrollTop;
    const first = selected[0] ?? candidates[0].index;
    setLeft(first);
    setRight(candidates.find(r => r.index !== first)!.index);
    setView('pair');
  }
  const a = versions[left];
  const b = versions[right];
  const prompts = [
    ['正向提示词', a.assembled?.fullPrompt ?? '', b.assembled?.fullPrompt ?? ''],
    ['负向提示词', a.assembled?.negativePrompt ?? '', b.assembled?.negativePrompt ?? ''],
  ];
  return <dialog data-stn-part="dialog" ref={dialog} class="stm-compare stn-scope" aria-label="版本总览与对比"
    onClose={onClose} onKeyDown={e => e.stopPropagation()} onClick={e => e.stopPropagation()}>
    <header>
      {view !== 'grid' && <button type="button" class="stn-btn stn-btn-small" onClick={() => setView('grid')}>总览</button>}
      <strong>{view === 'grid' ? '版本总览 · ' + visible.length : view === 'preview' ? current.name : '版本对比'}</strong>
      <button type="button" class="stn-btn stn-btn-small" onClick={() => dialog.current!.close()}>关闭</button>
    </header>
    {view === 'grid' ? <>
      {batches.length > 0 && <select aria-label="试串批次" data-stn-part="field" value={batch} onChange={e => {
        setBatch(e.currentTarget.value);
        setFilter('all');
        setSelected([]);
      }}>
        <option value="">全部版本（{versions.length}）</option>
        {batches.map((id, i) => <option value={id} key={id}>第 {i + 1} 轮试串 · {versions.filter(v => v.assembled?.trialBatchId === id).length} 张</option>)}
      </select>}
      <SegmentChoices label="筛选版本" options={[['all', '全部'], ['saved', '已收藏'], ['picked', '已选 ' + selected.length]]}
        value={filter} onSelect={setFilter} />
      {!visible.length && <Empty>{filter === 'saved' ? '暂无已收藏的画风' : '勾选图片下方的名称即可加入对比'}</Empty>}
      <div class="stm-ver-grid">
        {visible.map(({ index, v, style, name, favorite }) => <div key={index} data-stn-part="card" class={selected.includes(index) ? 'is-picked' : ''}>
          <button type="button" class="stn-btn stm-ver-thumb" aria-label={'放大第 ' + (index + 1) + ' 版 · ' + name}
            onClick={() => { scroll.current = dialog.current!.scrollTop; setPreview(index); setView('preview'); }}>
            <img src={v.imageUrl} alt={name} loading="lazy" decoding="async" referrerPolicy="no-referrer" />
          </button>
          <div class="stm-ver-caption">
            <CheckRow label={(index === active ? "当前 · " : "") + (shotStyleName(v) ? (index + 1) + " · " : "") + name} checked={selected.includes(index)}
              onChange={checked => setSelected(prev => checked ? [...prev, index] : prev.filter(i => i !== index))} />
            {style && <button type="button" class="stn-btn stn-btn-ghost" aria-label={'收藏画风 ' + style.name} aria-pressed={favorite}
              onClick={() => setStyleFavorites([style.id], !favorite)}>
              <IllustStudioIcon name="star" size={18} />
            </button>}
          </div>
        </div>)}
      </div>
      <footer class="stm-ver-actions">
        {selected.length > 0 && <small>已选 {selected.length}</small>}
        {selected.length > 0 && <button type="button" class="stn-btn stn-btn-small" onClick={() => { setSelected([]); setFilter('all'); }}>清空</button>}
        <button type="button" class="stn-btn stn-btn-small" disabled={!toSave.length} onClick={() => setStyleFavorites(toSave, true)}>收藏选中画风</button>
        <button type="button" class="stn-btn stn-btn-primary" disabled={candidates.length < 2} onClick={showPair}>并排对比</button>
      </footer>
    </> : view === 'preview' ? <>
      <div class="stm-ver-zoom"><ZoomImage key={current.v.imageUrl} src={current.v.imageUrl} alt={current.name} /></div>
      <div class="stm-ver-actions">
        {current.style && <button type="button" class="stn-btn stn-btn-small" disabled={!canApply || current.style.id === cfg.activeStyleId}
          onClick={() => activateStylePreset(current.style!.id)}>
          {!canApply ? '当前通道不兼容' : current.style.id === cfg.activeStyleId ? '当前画风' : '应用画风'}
        </button>}
        {onLoad && <button type="button" class="stn-btn stn-btn-small" onClick={() => {dialog.current!.close(); onLoad(current.v);}}>载入提示词</button>}
        <GenerationRecord url={current.v.imageUrl} item={{ ...item, ...current.v, activeVersionIndex: preview }} />
      </div>
      {onLoad && <p>载入会替换微调草稿，确认重绘后才会生成新版。</p>}
      {!current.style && <p>没有对应的本地画风，可查看生成记录。</p>}
      {current.style && current.style.name !== current.name && <p>当前预设名为「{current.style.name}」</p>}
    </> : <>
    <div class="stm-compare-pair" style={{ '--vc-ratio': Math.min(a.width / a.height, b.width / b.height) }}>
      {[left, right].map((index, side) => {
        const v = versions[index];
        return <div key={side}>
          <select data-stn-part="field" aria-label={side ? '对照版本' : '基准版本'} value={index}
            onChange={e => {
              const next = Number(e.currentTarget.value);
              if (next === (side ? left : right)) (side ? setLeft : setRight)(index);
              (side ? setRight : setLeft)(next);
            }}>
            {candidates.map(({v: shot, index: i}) => <option key={i} value={i}>第 {i + 1} 版{shotStyleName(shot) && ' · ' + shotStyleName(shot)}{i === active && ' · 当前'}</option>)}
          </select>
          <img src={v.imageUrl} alt={v.plan.captionZh} referrerPolicy="no-referrer" />
          {shotStyleName(v) && <strong>{shotStyleName(v)}</strong>}
          <div>{v.backend} · {v.model}</div>
          <div>{v.width} × {v.height}</div>
          <div>种子 {v.seed}</div>
          {onLoad && <button type="button" onClick={() => {
            dialog.current!.close();
            onLoad(v);
          }}>载入第 {index + 1} 版提示词</button>}
        </div>;
      })}
    </div>
    {onLoad && <p>载入会替换微调草稿，保留当前图片。确认重绘后才会生成新版。</p>}
    {prompts.map(([title, before, after]) => {
      const { added, removed } = compareTags(before, after);
      return <section key={title}>
        <strong>{title} · 第 {left + 1} 版 → 第 {right + 1} 版</strong>
        {added.length > 0 && <div class="stm-compare-add">＋ 新增　{added.join(', ')}</div>}
        {removed.length > 0 && <div class="stm-compare-remove">− 移除　{removed.join(', ')}</div>}
        {!added.length && !removed.length && <p>{before === after ? '没有变化' : '仅顺序或分隔格式变化'}</p>}
        {(before || after) && <details><summary>查看原文</summary>
          <p>第 {left + 1} 版　{before || '无'}</p>
          <p>第 {right + 1} 版　{after || '无'}</p>
        </details>}
      </section>;
    })}
    </>}
  </dialog>;
}

export function compareTags(before: string, after: string) {
  const remaining = new Map<string, number>();
  for (const tag of before.split(/[,，\n]/).map(t => t.trim()).filter(Boolean)) {
    remaining.set(tag, (remaining.get(tag) ?? 0) + 1);
  }
  const added: string[] = [];
  for (const tag of after.split(/[,，\n]/).map(t => t.trim()).filter(Boolean)) {
    const count = remaining.get(tag);
    if (count) remaining.set(tag, count - 1);
    else added.push(tag);
  }
  const removed = Array.from(remaining, ([tag, count]) => Array<string>(count).fill(tag)).flat();
  return { added, removed };
}
