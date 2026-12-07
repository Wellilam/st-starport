/**
 * 聊天正文局部精修与 AI 单段重写运行时桥接（v2.0 精准防误触版）：
 * 1. 默认「先划选（框选）文字」触发：选中聊天内任意一句/一段话时，旁侧浮现轻量「✦ 精修 / AI重写」胶囊（或在选区上再点两下直接打开），
 *    直接按所选文字定位原文，哪怕复杂 HTML / 美化卡片也 100% 不会认错段落；
 * 2. 支持在设置或弹窗顶栏勾选切换「直接双击段落 / 三击段落」快捷免划选触发；
 * 3. 保存时严格对齐酒馆原生 `messageEditDone` 链路（同步更新 `mes.mes` 与 `mes.swipes[swipe_id]`、派发 `MESSAGE_EDITED`、重绘并落盘，带 8 秒撤销）。
 */
import { signal } from '@preact/signals';
import {
  buildParagraphRewritePrompt,
  cleanRewrittenParagraph,
  computeSelectionPillPosition,
  locateParagraphInRawMessage,
  locateUnprotectedSubstring,
  normalizeProseForMatch,
  spliceParagraphEdit,
  type LocatedParagraph,
  type SelectionBoxRect,
} from '../core/paraEdit';
import { APP_NAME, chatBusy, ctx, saveSettings, settings, toast } from '../st/st';
import { callDirectorModel, generateIllustrationForMessage, getIllustConfig } from './illust/engine';
import { addQuoteMarkFromChatFloor, openNotebook } from './notebook';

export type ParaEditTrigger = 'select' | 'dblclick' | 'triple' | 'off';

export interface ParaEditorState {
  open: boolean;
  mesId: number;
  charName: string;
  isUser: boolean;
  renderedPreview: string;
  located: LocatedParagraph | null;
}

const INITIAL_STATE: ParaEditorState = {
  open: false,
  mesId: -1,
  charName: '',
  isUser: false,
  renderedPreview: '',
  located: null,
};

export const paraEditorState = signal<ParaEditorState>({ ...INITIAL_STATE });

export function paraEditorOpen(): boolean {
  return paraEditorState.value.open;
}

export function closeParaEditor(): void {
  document.querySelectorAll('.stm-para-active').forEach((el) => el.classList.remove('stm-para-active'));
  paraEditorState.value = { ...INITIAL_STATE };
}

export function getParaEditTrigger(): ParaEditTrigger {
  const v = settings().paraEditTrigger;
  if (v === 'select' || v === 'dblclick' || v === 'triple' || v === 'off') return v;
  return 'select';
}

export function setParaEditTrigger(mode: ParaEditTrigger): void {
  settings().paraEditTrigger = mode;
  saveSettings();
}

export function getParaEditChannelId(): string {
  return settings().paraEditChannelId || 'auto-sub';
}

export function setParaEditChannelId(id: string): void {
  settings().paraEditChannelId = id || 'auto-sub';
  saveSettings();
}

export interface SelectionIllustState {
  open: boolean;
  mesId: number;
  charName: string;
  selectedText: string;
  anchorText: string;
}

const INITIAL_SEL_ILLUST_STATE: SelectionIllustState = {
  open: false,
  mesId: -1,
  charName: '',
  selectedText: '',
  anchorText: '',
};

export const selectionIllustState = signal<SelectionIllustState>({ ...INITIAL_SEL_ILLUST_STATE });

export function selectionIllustOpen(): boolean {
  return selectionIllustState.value.open;
}

export function openSelectionIllust(payload: Omit<SelectionIllustState, 'open'>): void {
  selectionIllustState.value = { ...payload, open: true };
}

export function closeSelectionIllust(): void {
  document.querySelectorAll('.stm-para-active').forEach((el) => el.classList.remove('stm-para-active'));
  selectionIllustState.value = { ...INITIAL_SEL_ILLUST_STATE };
}

const IGNORE_SELECTOR = [
  'a', 'button', 'input', 'textarea', 'select', 'label',
  'summary', 'details', 'code', 'pre', 'img', 'svg', 'canvas', 'audio', 'video', 'iframe',
  '.stm-illust-mount', '.custom-stn-think', '.stn-think', '.stn-bird', '.mes_buttons', '.mes_edit_buttons', '.stm-sel-pill',
].join(', ');

function findProseBlock(target: HTMLElement, mesText: HTMLElement): HTMLElement | null {
  const p = target.closest<HTMLElement>('p, li, blockquote');
  if (p && mesText.contains(p)) return p;
  let cur: HTMLElement | null = target;
  while (cur && cur !== mesText) {
    if (['DIV', 'SECTION', 'SPAN', 'FONT', 'Q', 'EM', 'I', 'B', 'STRONG'].includes(cur.tagName)) {
      const txt = (cur.innerText || cur.textContent || '').trim();
      if (txt && txt.length <= 1600 && !cur.querySelector('p')) return cur;
    }
    cur = cur.parentElement;
  }
  return null;
}

function openForTextOrBlock(mesEl: HTMLElement, mesText: HTMLElement, blockEl: HTMLElement | null, explicitText?: string): void {
  const mesId = Number(mesEl.getAttribute('mesid'));
  if (!Number.isFinite(mesId) || mesId < 0) return;
  const c = ctx();
  const mes = c.chat?.[mesId];
  if (!mes || (mes.is_system && (mes.extra?.isSmallSys || mes.extra?.type))) return;

  const renderedText = (explicitText?.trim()) || (blockEl ? (blockEl.innerText || blockEl.textContent || '').trim() : '');
  if (!renderedText) return;

  const targetNorm = normalizeProseForMatch(renderedText);
  if (!targetNorm) return;

  let occurrenceIndex = 0;
  if (blockEl && !explicitText) {
    const candidates = Array.from(mesText.querySelectorAll<HTMLElement>('p, li, blockquote'));
    let seen = 0;
    for (const el of candidates) {
      if (el === blockEl) {
        occurrenceIndex = seen;
        break;
      }
      if (normalizeProseForMatch(el.innerText || el.textContent || '') === targetNorm) {
        seen++;
      }
    }
  }

  const rawMes = String(mes.mes ?? '');
  let located = locateParagraphInRawMessage(rawMes, renderedText, occurrenceIndex);
  // 若用户只框选了某一段里的一小句话，进一步尝试定位受保护区域外的原文字面子串或完整自然段
  if (!located && explicitText) {
    located = locateUnprotectedSubstring(rawMes, explicitText);
    if (!located && blockEl) {
      const fullBlockText = (blockEl.innerText || blockEl.textContent || '').trim();
      if (fullBlockText) located = locateParagraphInRawMessage(rawMes, fullBlockText, 0);
    }
  }

  try { window.getSelection()?.removeAllRanges(); } catch { /* ignore */ }

  document.querySelectorAll('.stm-para-active').forEach((el) => el.classList.remove('stm-para-active'));
  if (blockEl) blockEl.classList.add('stm-para-active');

  paraEditorState.value = {
    open: true,
    mesId,
    charName: String(mes.name ?? ''),
    isUser: Boolean(mes.is_user),
    renderedPreview: renderedText,
    located,
  };
}

async function applyRawMessageUpdate(mesId: number, nextRaw: string): Promise<void> {
  const c = ctx();
  const mes = c.chat?.[mesId];
  if (!mes) throw new Error('未找到对应消息楼层');

  mes.mes = nextRaw;
  if (Array.isArray(mes.swipes) && mes.swipe_id !== undefined && mes.swipe_id >= 0 && mes.swipe_id < mes.swipes.length) {
    mes.swipes[mes.swipe_id] = nextRaw;
  }
  if (mes.extra && 'display_text' in mes.extra) {
    delete mes.extra.display_text;
  }
  if (c.chatMetadata) {
    c.chatMetadata.tainted = true;
  }

  if (c.eventTypes?.MESSAGE_EDITED) {
    await c.eventSource?.emit(c.eventTypes.MESSAGE_EDITED, mesId);
  }
  c.updateMessageBlock?.(mesId, mes);
  await c.saveChat?.();
}

export async function commitParagraphEdit(mesId: number, located: LocatedParagraph, newText: string): Promise<void> {
  const c = ctx();
  const mes = c.chat?.[mesId];
  if (!mes) throw new Error('该楼层已不存在');
  const prevRaw = String(mes.mes ?? '');
  if (prevRaw.slice(located.start, located.end) !== located.rawSlice) {
    const reloc = locateParagraphInRawMessage(prevRaw, located.rawSlice, 0);
    if (!reloc) throw new Error('该楼层原文刚刚发生了变动，请重新选取再改');
    located = reloc;
  }

  const nextRaw = spliceParagraphEdit(prevRaw, located.start, located.end, newText);
  if (nextRaw === prevRaw) {
    closeParaEditor();
    return;
  }

  await applyRawMessageUpdate(mesId, nextRaw);
  closeParaEditor();

  const isDelete = !newText.trim();
  toast('success', `${isDelete ? '已移除' : '已局部更新'}第 #${mesId + 1} 楼段落。点这里撤销。`, APP_NAME, {
    timeOut: 8000,
    onclick: () => {
      void applyRawMessageUpdate(mesId, prevRaw).then(() => {
        toast('info', `已恢复第 #${mesId + 1} 楼修改前的原文`);
      });
    },
  });
}

export async function rewriteParagraphWithAI(opts: {
  mesId: number;
  located: LocatedParagraph;
  currentDraft: string;
  instruction: string;
  channelChoiceId?: string;
  signal?: AbortSignal;
}): Promise<string> {
  const c = ctx();
  const mes = c.chat?.[opts.mesId];
  const charName = String(mes?.name ?? c.name2 ?? '角色');
  const userName = String(c.name1 ?? 'User');
  const { system, user } = buildParagraphRewritePrompt({
    charName,
    userName,
    prevContext: opts.located.prevContext,
    targetParagraph: opts.currentDraft.trim() || opts.located.rawSlice,
    nextContext: opts.located.nextContext,
    instruction: opts.instruction,
  });
  const rawReply = await callDirectorModel(system, user, undefined, {
    bypassPreset: true,
    channelChoiceId: opts.channelChoiceId ?? getParaEditChannelId(),
    signal: opts.signal,
  });
  const cleaned = cleanRewrittenParagraph(rawReply);
  if (!cleaned) throw new Error('模型返回为空，请重试或换一句微调要求');
  return cleaned;
}

export function triggerNativeFullMessageEdit(mesId: number): void {
  closeParaEditor();
  const btn = document.querySelector<HTMLElement>(`#chat .mes[mesid="${mesId}"] .mes_edit`);
  btn?.click();
}

let installed = false;

export function installParagraphQuickEdit(): void {
  if (installed) return;
  installed = true;

  // 1. 划选文字悬浮三联胶囊（「✦ 精修 | 🎨 生图 | ★ 摘录」）+ 「先选中文字再连点两下」保留快照
  type SelectionSnap = { mesEl: HTMLElement; mesText: HTMLElement; blockEl: HTMLElement | null; text: string };
  let pillEl: HTMLDivElement | null = null;
  let editBtnEl: HTMLButtonElement | null = null;
  let sepEl: HTMLSpanElement | null = null;
  let illustBtnEl: HTMLButtonElement | null = null;
  let sep2El: HTMLSpanElement | null = null;
  let quoteBtnEl: HTMLButtonElement | null = null;
  let pendingSelection: SelectionSnap | null = null;
  let recentSelection: (SelectionSnap & { expiresAt: number }) | null = null;
  let selTimer: ReturnType<typeof setTimeout> | undefined;
  let followObstacleTimer: ReturnType<typeof setTimeout> | undefined;

  const toBoxRect = (r: DOMRect): SelectionBoxRect => ({
    left: r.left,
    top: r.top,
    right: r.right,
    bottom: r.bottom,
    width: r.width,
    height: r.height,
  });

  const collectThirdPartySelectionObstacles = (selfEl: HTMLElement | null): SelectionBoxRect[] => {
    const out: SelectionBoxRect[] = [];
    const nodes = document.querySelectorAll<HTMLElement>(
      '#be-float-bar, .be-float-bar, [id*="excerpt"][id*="bar"], [class*="excerpt"][class*="float"]',
    );
    for (const node of nodes) {
      if (node === selfEl || node.hidden) continue;
      const st = getComputedStyle(node);
      if (st.display === 'none' || st.visibility === 'hidden' || Number(st.opacity) === 0) continue;
      const r = node.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) out.push(toBoxRect(r));
    }
    return out;
  };

  const triggerSelectionIllust = (snap: SelectionSnap) => {
    const mesId = Number(snap.mesEl.getAttribute('mesid'));
    if (!Number.isFinite(mesId) || mesId < 0) return;
    const blockText = (snap.blockEl ? (snap.blockEl.innerText || snap.blockEl.textContent || '') : snap.text).trim();
    const charName = String(ctx().chat?.[mesId]?.name ?? '');
    try { window.getSelection()?.removeAllRanges(); } catch { /* ignore */ }
    const cfg = getIllustConfig();
    if (cfg.selectionPreviewMode !== false) {
      document.querySelectorAll('.stm-para-active').forEach((el) => el.classList.remove('stm-para-active'));
      if (snap.blockEl) snap.blockEl.classList.add('stm-para-active');
      openSelectionIllust({
        mesId,
        charName,
        selectedText: snap.text,
        anchorText: blockText || snap.text,
      });
      return;
    }
    if (snap.blockEl) {
      snap.blockEl.classList.add('stm-para-active');
      setTimeout(() => snap.blockEl?.classList.remove('stm-para-active'), 1400);
    }
    toast('info', '正在围绕框选段落拆解画面并生图…', APP_NAME, { timeOut: 3200 });
    void generateIllustrationForMessage(mesId, {
      focusPassage: snap.text,
      anchorOverride: blockText || snap.text,
      channelChoiceId: cfg.selectionChannelId || 'auto-sub',
    });
  };

  const captureLiveSelection = (): SelectionSnap | null => {
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed || sel.rangeCount === 0) return null;
    const text = sel.toString().trim();
    if (text.length < 2 || text.length > 2400) return null;
    const range = sel.getRangeAt(0);
    const startNode = range.startContainer instanceof HTMLElement ? range.startContainer : range.startContainer.parentElement;
    if (!startNode) return null;
    const mesText = startNode.closest<HTMLElement>('#chat .mes .mes_text');
    const mesEl = mesText?.closest<HTMLElement>('.mes');
    if (!mesText || !mesEl || startNode.closest(IGNORE_SELECTOR)) return null;
    const blockEl = findProseBlock(startNode, mesText);
    return { mesEl, mesText, blockEl, text };
  };

  const hidePill = (preserveRecentMs = 750) => {
    clearTimeout(followObstacleTimer);
    if (pendingSelection && preserveRecentMs > 0) {
      recentSelection = { ...pendingSelection, expiresAt: performance.now() + preserveRecentMs };
    }
    pendingSelection = null;
    if (pillEl) pillEl.hidden = true;
  };

  const consumeSnap = (): SelectionSnap | null => {
    const snap = pendingSelection ?? (recentSelection && performance.now() <= recentSelection.expiresAt ? recentSelection : null);
    recentSelection = null;
    hidePill(0);
    return snap;
  };

  const triggerSelectionQuote = (snap: SelectionSnap) => {
    const mesId = Number(snap.mesEl.getAttribute('mesid'));
    if (!Number.isFinite(mesId) || mesId < 0) return;
    try { window.getSelection()?.removeAllRanges(); } catch { /* ignore */ }
    const saved = addQuoteMarkFromChatFloor(mesId, snap.text);
    if (!saved) return;
    if (snap.blockEl) {
      snap.blockEl.classList.add('stm-para-active');
      setTimeout(() => snap.blockEl?.classList.remove('stm-para-active'), 1100);
    }
    toast('success', '已摘录到金句手账 · 点此打开手账查看', APP_NAME, {
      timeOut: 4500,
      onclick: () => openNotebook('quotes'),
    });
  };

  const ensurePill = (): HTMLDivElement => {
    if (pillEl && document.body.contains(pillEl)) return pillEl;
    pillEl = document.createElement('div');
    pillEl.className = 'stm-sel-pill stn-scope';
    pillEl.setAttribute('role', 'toolbar');
    pillEl.setAttribute('aria-label', '选区快捷操作');
    pillEl.hidden = true;

    editBtnEl = document.createElement('button');
    editBtnEl.type = 'button';
    editBtnEl.className = 'stm-sel-pill-act';
    editBtnEl.title = '局部精修重写选中段落';
    editBtnEl.innerHTML = '<span class="stm-sel-pill-star">✦</span><span>精修</span>';
    editBtnEl.addEventListener('click', (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      const snap = consumeSnap();
      if (snap) openForTextOrBlock(snap.mesEl, snap.mesText, snap.blockEl, snap.text);
    });

    sepEl = document.createElement('span');
    sepEl.className = 'stm-sel-pill-sep';
    sepEl.setAttribute('aria-hidden', 'true');

    illustBtnEl = document.createElement('button');
    illustBtnEl.type = 'button';
    illustBtnEl.className = 'stm-sel-pill-act';
    illustBtnEl.title = '围绕选中文字划线生图';
    illustBtnEl.innerHTML = '<i class="fa-solid fa-palette stm-sel-pill-pal" aria-hidden="true"></i><span>生图</span>';
    illustBtnEl.addEventListener('click', (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      const snap = consumeSnap();
      if (snap) triggerSelectionIllust(snap);
    });

    sep2El = document.createElement('span');
    sep2El.className = 'stm-sel-pill-sep';
    sep2El.setAttribute('aria-hidden', 'true');

    quoteBtnEl = document.createElement('button');
    quoteBtnEl.type = 'button';
    quoteBtnEl.className = 'stm-sel-pill-act';
    quoteBtnEl.title = '一键收藏到金句摘录手账';
    quoteBtnEl.innerHTML = '<i class="fa-solid fa-star stm-sel-pill-mark" aria-hidden="true"></i><span>摘录</span>';
    quoteBtnEl.addEventListener('click', (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      const snap = consumeSnap();
      if (snap) triggerSelectionQuote(snap);
    });

    pillEl.addEventListener('pointerdown', (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
    });

    pillEl.append(editBtnEl, sepEl, illustBtnEl, sep2El, quoteBtnEl);
    document.body.appendChild(pillEl);
    return pillEl;
  };

  const applyPillLayout = (pill: HTMLDivElement, range: Range, estW: number) => {
    const clientRects = Array.from(range.getClientRects()).filter((r) => r.width > 0 || r.height > 0);
    const bounding = range.getBoundingClientRect();
    const firstDomRect = clientRects[0] ?? bounding;
    const lastDomRect = clientRects[clientRects.length - 1] ?? bounding;
    const vw = window.innerWidth || 390;
    const vh = window.innerHeight || 800;
    const pillW = pill.offsetWidth || estW;
    const pillH = pill.offsetHeight || 34;
    const pos = computeSelectionPillPosition({
      firstRect: toBoxRect(firstDomRect),
      lastRect: toBoxRect(lastDomRect),
      pillWidth: pillW,
      pillHeight: pillH,
      viewportWidth: vw,
      viewportHeight: vh,
      obstacleRects: collectThirdPartySelectionObstacles(pill),
    });
    pill.style.left = `${pos.left}px`;
    pill.style.top = `${pos.top}px`;
  };

  const updateSelectionPill = () => {
    const canEdit = getParaEditTrigger() !== 'off';
    const canIllust = getIllustConfig().enabled !== false;
    if (paraEditorOpen() || selectionIllustOpen() || chatBusy()) {
      hidePill(0);
      return;
    }
    const snap = captureLiveSelection();
    if (!snap) {
      hidePill(750);
      return;
    }
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) {
      hidePill(750);
      return;
    }
    const range = sel.getRangeAt(0);
    const rect = range.getBoundingClientRect();
    if (!rect.width && !rect.height) {
      hidePill(750);
      return;
    }

    pendingSelection = snap;
    recentSelection = { ...snap, expiresAt: performance.now() + 2500 };

    const pill = ensurePill();
    if (editBtnEl) editBtnEl.hidden = !canEdit;
    if (illustBtnEl) illustBtnEl.hidden = !canIllust;
    if (sepEl) sepEl.hidden = !(canEdit && canIllust);
    if (sep2El) sep2El.hidden = !(canEdit || canIllust);
    if (quoteBtnEl) quoteBtnEl.hidden = false;

    const btnCount = (canEdit ? 1 : 0) + (canIllust ? 1 : 0) + 1;
    const estW = btnCount * 68;
    pill.hidden = false;
    applyPillLayout(pill, range, estW);

    // 兼容第三方划线书摘条（如 #be-float-bar）在 selectionchange 后延迟挂载，85ms 二次对齐实现并排避让
    clearTimeout(followObstacleTimer);
    followObstacleTimer = setTimeout(() => {
      if (!pill.hidden && pendingSelection) {
        const liveSel = window.getSelection();
        if (liveSel && !liveSel.isCollapsed && liveSel.rangeCount > 0) {
          applyPillLayout(pill, liveSel.getRangeAt(0), estW);
        }
      }
    }, 85);
  };

  document.addEventListener('selectionchange', () => {
    clearTimeout(selTimer);
    selTimer = setTimeout(updateSelectionPill, 120);
  });
  window.addEventListener('scroll', () => hidePill(0), true);

  // 2. 连点触发：
  //    - 默认模式（select）：用户先框选（勾选）一段话，随后连点两下（双击）或点悬浮胶囊，100% 按选区精准打开；
  //    - 快捷模式（dblclick / triple）：免框选，直接在段落上双击或三击即可打开。
  let downX = 0;
  let downY = 0;
  let lastTapTime = 0;
  let lastTapX = 0;
  let lastTapY = 0;
  let lastBlock: HTMLElement | null = null;
  let tapStreak = 0;

  document.addEventListener('pointerdown', (e) => {
    downX = e.clientX;
    downY = e.clientY;
    // 在浏览器因第一下轻点收起选区之前，提前抓取当前实时选区快照，确保「选中后双击」无论手速快慢都能 100% 命中
    const live = captureLiveSelection();
    if (live) {
      recentSelection = { ...live, expiresAt: performance.now() + 900 };
    }
  }, { passive: true });

  document.addEventListener('pointerup', (e) => {
    const mode = getParaEditTrigger();
    if (mode === 'off') return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if (paraEditorOpen() || selectionIllustOpen() || chatBusy()) return;

    if (Math.hypot(e.clientX - downX, e.clientY - downY) > 14) {
      tapStreak = 0;
      lastBlock = null;
      return;
    }

    const target = e.target as HTMLElement | null;
    if (!target || target.closest('.stm-sel-pill')) return;
    const mesText = target.closest<HTMLElement>('#chat .mes .mes_text');
    if (!mesText || target.closest(IGNORE_SELECTOR)) {
      tapStreak = 0;
      lastBlock = null;
      return;
    }

    const mesEl = mesText.closest<HTMLElement>('.mes');
    const block = findProseBlock(target, mesText);
    if (!mesEl) {
      tapStreak = 0;
      lastBlock = null;
      return;
    }

    const now = performance.now();
    const sameTarget = (block && block === lastBlock) || (!block && !lastBlock);
    const nearPrev = sameTarget
      && (now - lastTapTime) <= 420
      && Math.hypot(e.clientX - lastTapX, e.clientY - lastTapY) <= 26;

    tapStreak = nearPrev ? tapStreak + 1 : 1;
    lastTapTime = now;
    lastTapX = e.clientX;
    lastTapY = e.clientY;
    lastBlock = block;

    // 已经选中（勾选）文字时，连点两下（双击）直接精准编辑所选内容（哪怕第一下点击刚刚触发了浏览器收起选区也能命中）
    const activeSel = pendingSelection
      ?? (recentSelection && now <= recentSelection.expiresAt ? recentSelection : null);
    if (activeSel && activeSel.mesEl === mesEl && tapStreak >= 2) {
      tapStreak = 0;
      lastBlock = null;
      recentSelection = null;
      hidePill(0);
      openForTextOrBlock(activeSel.mesEl, activeSel.mesText, activeSel.blockEl, activeSel.text);
      return;
    }

    if (mode === 'select' || !block) return;
    const needed = mode === 'triple' ? 3 : 2;
    if (tapStreak >= needed) {
      tapStreak = 0;
      lastBlock = null;
      recentSelection = null;
      hidePill(0);
      openForTextOrBlock(mesEl, mesText, block);
    }
  }, { passive: true });
}
