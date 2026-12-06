/**
 * 顶栏右上角人设头像「轻量快切浮层」：
 * - 只展示最核心的人设秒切列表、分组筛选与当前人设衣柜状态快照，绝不一股脑堆砌大段描述与世界书详情；
 * - 置顶展示当前角色卡绑定 / Luker 专属人设，点一下即安全切换并自动收起；
 * - 需要编辑详情时点右上角「进衣柜 ›」直达完整内置人设衣柜。
 */
import { signal } from '@preact/signals';
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { matchSearch } from '../core/text';
import { personaTick as shellPersonaTick } from '../shell/Shell';
import { lockChatPersona, markManualChatPersonaChoice, personaIds, personaName, personaThumb, personaTitle, switchUserAvatarSafely } from '../st/personas';
import { APP_NAME, ctx, currentCharacter, loaded, toast } from '../st/st';
import { applyWardrobeSnapshot, ecosystemTick, openPersonaWardrobe, readLukerDedicatedPersonas, wardrobeFolders, wardrobeMetaOf } from '../tools/ecosystem';
import { bindPersona, boundPersonas, personaTick as partsPersonaTick, unbindPersona } from './pages/parts';

interface QuickPopoverState {
  open: boolean;
  anchorRect: { top: number; right: number; bottom: number } | null;
}

export const personaPopoverState = signal<QuickPopoverState>({ open: false, anchorRect: null });

export function personaPopoverOpen(): boolean {
  return personaPopoverState.value.open;
}

export function closePersonaPopover(): void {
  if (personaPopoverState.value.open) {
    personaPopoverState.value = { open: false, anchorRect: null };
  }
}

export function togglePersonaPopover(anchor?: HTMLElement | null): void {
  if (personaPopoverState.value.open) {
    closePersonaPopover();
    return;
  }
  const r = anchor?.getBoundingClientRect();
  personaPopoverState.value = {
    open: true,
    anchorRect: r ? { top: r.top, right: r.right, bottom: r.bottom } : null,
  };
}

export function PersonaQuickPopover() {
  const st = personaPopoverState.value;
  void shellPersonaTick.value;
  void partsPersonaTick.value;
  void ecosystemTick.value;

  const [q, setQ] = useState('');
  const [groupFilter, setGroupFilter] = useState<string>('all');
  const [scopeMode, setScopeMode] = useState<'card' | 'switch' | 'chat'>('switch');
  const [busyId, setBusyId] = useState<string | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  const c = ctx();
  const char = currentCharacter();
  const curId = String(loaded.personas?.user_avatar ?? '');
  const lockedId = String(c.chatMetadata?.persona ?? '');
  const isLocked = Boolean(lockedId && lockedId === curId);

  useEffect(() => {
    if (!st.open) return;
    setQ('');
    setGroupFilter('all');
    if (c.getCurrentChatId?.()) setScopeMode('chat');
    else if (char) setScopeMode('card');
    else setScopeMode('switch');

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        closePersonaPopover();
      }
    };
    document.addEventListener('keydown', onKey, true);
    return () => document.removeEventListener('keydown', onKey, true);
  }, [st.open]);

  const allIds = st.open ? personaIds() : [];
  const cardBoundSet = useMemo(() => {
    const s = new Set<string>();
    if (char?.avatar) {
      for (const id of boundPersonas(char.avatar)) s.add(id);
      const rawDed: { avatar?: string; name?: string }[] = char?.data?.extensions?.luker?.dedicated_personas ?? [];
      if (Array.isArray(rawDed)) {
        for (const d of rawDed) {
          if (d?.avatar) s.add(String(d.avatar).trim());
        }
      }
      const dedNames = new Set(readLukerDedicatedPersonas(char).map((d) => d.name));
      if (dedNames.size > 0) {
        for (const id of allIds) {
          if (dedNames.has(personaName(id))) s.add(id);
        }
      }
      const charNameLower = String(char.name ?? '').trim().toLowerCase();
      if (charNameLower) {
        for (const id of allIds) {
          if (wardrobeMetaOf(id)?.boundCharacters.some((n) => n.toLowerCase() === charNameLower)) {
            s.add(id);
          }
        }
      }
    }
    return s;
  }, [st.open, char?.avatar, char?.name, allIds, partsPersonaTick.value, ecosystemTick.value]);

  const folders = useMemo(() => (st.open ? wardrobeFolders() : []), [st.open, ecosystemTick.value]);
  const hasFav = useMemo(() => allIds.some((id) => wardrobeMetaOf(id)?.favorite), [allIds, ecosystemTick.value]);

  const filteredIds = useMemo(() => {
    const query = q.trim();
    const list = allIds.filter((id) => {
      const meta = wardrobeMetaOf(id);
      if (groupFilter === 'fav' && !meta?.favorite) return false;
      if (groupFilter === 'card' && !cardBoundSet.has(id)) return false;
      if (groupFilter.startsWith('g:')) {
        const gName = groupFilter.slice(2);
        if (!meta?.groups.some((g) => g === gName || g.startsWith(`${gName}/`))) return false;
      }
      if (query) {
        return matchSearch(query, personaName(id), personaTitle(id), ...(meta?.groups ?? []));
      }
      return true;
    });
    // 当前正在用或绑定了当前卡的排最前面，打开浮层第一眼就能点到
    return list.sort((a, b) => {
      const aPin = (a === curId ? 2 : 0) + (cardBoundSet.has(a) ? 1 : 0);
      const bPin = (b === curId ? 2 : 0) + (cardBoundSet.has(b) ? 1 : 0);
      if (aPin !== bPin) return bPin - aPin;
      return 0;
    });
  }, [allIds, q, groupFilter, cardBoundSet, curId]);

  if (!st.open) return null;

  const curMeta = curId ? wardrobeMetaOf(curId) : null;
  const snapshots = curMeta?.presets ?? [];
  const defId = String(c.powerUserSettings?.default_persona ?? '');
  const curBadge = isLocked
    ? '本存档锁定'
    : char && cardBoundSet.has(curId)
      ? '本卡绑定'
      : curId && curId === defId
        ? '默认'
        : '临时选用';

  const bumpAll = () => {
    shellPersonaTick.value++;
    partsPersonaTick.value++;
    ecosystemTick.value++;
  };

  const handlePickPersona = async (id: string) => {
    if (busyId) return;
    setBusyId(id);
    try {
      if (scopeMode === 'chat' && c.getCurrentChatId?.()) {
        await lockChatPersona(id);
        toast('success', `本存档已切换并锁定为「${personaName(id)}」`);
      } else if (scopeMode === 'card' && char?.avatar) {
        const before = boundPersonas(char.avatar).slice();
        const was = curId;
        bindPersona(id, char.avatar);
        markManualChatPersonaChoice(id);
        if (lockedId) {
          await lockChatPersona(null, id);
        } else {
          await switchUserAvatarSafely(id);
        }
        toast('success', `已换为「${personaName(id)}」并绑给「${char.name}」。点此撤销。`, APP_NAME, {
          timeOut: 7000,
          onclick: async () => {
            unbindPersona(id, char.avatar);
            for (const b of before) bindPersona(b, char.avatar);
            if (was) {
              markManualChatPersonaChoice(was);
              await switchUserAvatarSafely(was);
            }
            bumpAll();
          },
        });
      } else {
        markManualChatPersonaChoice(id);
        if (lockedId) await lockChatPersona(null, id);
        else await switchUserAvatarSafely(id);
      }
      bumpAll();
      closePersonaPopover();
    } catch (e) {
      toast('error', `切换人设失败：${(e as Error).message}`);
    } finally {
      setBusyId(null);
    }
  };

  const handleUnlockChat = async () => {
    const fallback = (char?.avatar ? boundPersonas(char.avatar)[0] : '') || defId || curId;
    await lockChatPersona(null, fallback);
    bumpAll();
    toast('info', '已解除当前存档的人设锁定');
  };

  const handleApplySnapshot = async (presetId: string) => {
    if (!curId || busyId) return;
    setBusyId(`snap:${presetId}`);
    try {
      await applyWardrobeSnapshot(curId, presetId, false, true);
      bumpAll();
    } finally {
      setBusyId(null);
    }
  };

  const vw = typeof window !== 'undefined' ? window.innerWidth || 390 : 390;
  const isNarrow = vw <= 760;
  const posStyle = !isNarrow && st.anchorRect
    ? {
        top: `${Math.max(46, Math.round(st.anchorRect.bottom + 6))}px`,
        right: `${Math.max(10, Math.round(vw - st.anchorRect.right))}px`,
      }
    : undefined;

  return (
    <div class="stm-pquick-portal stn-scope">
      <div class="stm-pquick-scrim" onMouseDown={closePersonaPopover} />
      <section
        ref={cardRef}
        class={`stm-pquick-card ${isNarrow ? 'is-narrow' : ''}`}
        style={posStyle}
        role="dialog"
        aria-label="人设快切"
      >
        {/* 顶栏：当前人设极简状态 + 直达完整衣柜 */}
        <header class="stm-pquick-head">
          <div class="stm-pquick-cur">
            {curId && <img class="stm-pquick-cur-av" src={personaThumb(curId)} alt="" />}
            <div class="stm-pquick-cur-meta">
              <div class="stm-pquick-cur-line">
                <b>{curId ? personaName(curId) : '未选人设'}</b>
                <span class={`stm-pquick-badge ${isLocked ? 'warn' : ''}`}>{curBadge}</span>
              </div>
            </div>
          </div>
          <div class="stm-pquick-head-acts">
            {isLocked && (
              <button type="button" class="stm-pquick-TextBtn" onClick={() => { void handleUnlockChat(); }} title="解除本存档强制锁定">
                解锁
              </button>
            )}
            <button
              type="button"
              class="stm-pquick-wardrobe-btn"
              onClick={() => {
                closePersonaPopover();
                void openPersonaWardrobe();
              }}
            >
              <span>进衣柜</span>
              <i class="fa-solid fa-chevron-right" aria-hidden="true" />
            </button>
          </div>
        </header>

        {/* 若当前人设存了衣柜状态快照，给出一行秒切胶囊；没存快照则完全不占空间 */}
        {snapshots.length > 0 && (
          <div class="stm-pquick-snaps">
            <span class="stm-pquick-snaps-k">状态</span>
            <div class="stm-pquick-snaps-track">
              {snapshots.map((sp) => {
                const on = curMeta?.activePresetId === sp.id;
                return (
                  <button
                    key={sp.id}
                    type="button"
                    class={`stm-pquick-snap ${on ? 'active' : ''}`}
                    disabled={Boolean(busyId)}
                    onClick={() => { void handleApplySnapshot(sp.id); }}
                  >
                    {sp.name}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* 单行筛选胶囊（不折行） */}
        {(cardBoundSet.size > 0 || hasFav || folders.length > 0) && (
          <div class="stm-pquick-filters" role="tablist">
            <button type="button" class={groupFilter === 'all' ? 'active' : ''} onClick={() => setGroupFilter('all')}>
              全部 <small>{allIds.length}</small>
            </button>
            {cardBoundSet.size > 0 && (
              <button type="button" class={groupFilter === 'card' ? 'active' : ''} onClick={() => setGroupFilter('card')}>
                本卡 <small>{cardBoundSet.size}</small>
              </button>
            )}
            {hasFav && (
              <button type="button" class={groupFilter === 'fav' ? 'active' : ''} onClick={() => setGroupFilter('fav')}>
                收藏
              </button>
            )}
            {folders.map((f) => (
              <button
                key={f.topCategory}
                type="button"
                class={groupFilter === `g:${f.topCategory}` ? 'active' : ''}
                onClick={() => setGroupFilter(`g:${f.topCategory}`)}
              >
                {f.topCategory}
              </button>
            ))}
          </div>
        )}

        {/* 人设超过 6 个时显示紧凑搜索框 */}
        {allIds.length > 6 && (
          <div class="stm-pquick-search">
            <i class="fa-solid fa-magnifying-glass" aria-hidden="true" />
            <input
              type="search"
              placeholder="搜人设名称或分组…"
              value={q}
              onInput={(e) => setQ((e.currentTarget as HTMLInputElement).value)}
            />
          </div>
        )}

        {/* 纯净秒切列表：只显头像 + 名字 + 极简标记，点一下即换 */}
        <div class="stm-pquick-list" role="listbox">
          {filteredIds.map((id) => {
            const active = id === curId;
            const boundHere = cardBoundSet.has(id);
            const subTitle = personaTitle(id);
            return (
              <button
                key={id}
                type="button"
                role="option"
                aria-selected={active}
                disabled={Boolean(busyId)}
                class={`stm-pquick-row ${active ? 'active' : ''}`}
                onClick={() => { void handlePickPersona(id); }}
              >
                <img class="stm-pquick-av" src={personaThumb(id)} alt="" loading="lazy" />
                <span class="stm-pquick-name">
                  <span>{personaName(id)}</span>
                  {subTitle && <small>{subTitle}</small>}
                </span>
                {boundHere && <span class="stm-pquick-tag">本卡</span>}
                <span class="stm-pquick-check">
                  {busyId === id ? <span class="stn-spin" /> : active ? <i class="fa-solid fa-check" aria-hidden="true" /> : null}
                </span>
              </button>
            );
          })}
          {!filteredIds.length && <div class="stm-pquick-empty">无匹配人设</div>}
        </div>

        {/* 底部轻量切换作用范围开关（有打开角色卡时才展示） */}
        {char && (
          <footer class="stm-pquick-foot">
            <span class="stm-pquick-foot-k">点选时</span>
            <div class="stm-pquick-scope-seg" role="radiogroup" aria-label="切换范围">
              {c.getCurrentChatId?.() && (
                <button type="button" class={scopeMode === 'chat' ? 'active' : ''} onClick={() => setScopeMode('chat')} title="仅锁定在当前这一个聊天存档（推荐，一卡多线互不打架）">
                  锁本档
                </button>
              )}
              <button type="button" class={scopeMode === 'switch' ? 'active' : ''} onClick={() => setScopeMode('switch')} title="仅临时切换，不改卡片绑定也不锁死存档">
                仅切换
              </button>
              <button type="button" class={scopeMode === 'card' ? 'active' : ''} onClick={() => setScopeMode('card')} title="记为当前角色卡的关联人设">
                绑本卡
              </button>
            </div>
          </footer>
        )}
      </section>
    </div>
  );
}
