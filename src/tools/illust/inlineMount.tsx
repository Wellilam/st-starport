import { chatToolEnabled, selectionToolEnabled } from '../chatFeatures';
import { shellActive } from '../../ui/views';
import { naiUnconfirmedHint } from '../../core/naiTransport';
import { VersionCompare } from '../../ui/VersionCompare';
import { bonusPromptChanged, captureIllustrationTarget, stillOnIllustrationTarget } from './bonusRun';
import { readStoryDrafts, needsOrderCheck, type StoryDraft } from './storyDraft';
import { staleBonusRedraw } from '../../core/bonusScene';
/**
 * 聊天消息楼层插图挂载器：
 * 1. 在每条 AI 消息右上角操作栏挂载「🎨 插图」按钮；
 * 2. 开启「AI 回复自动配图」时，监听 MESSAGE_RECEIVED 自动为最新 AI 回复生成插图；
 * 3. 根据配置（默认 `inline` 轻小说原句下方内嵌）利用 `findBestParagraphIndex` 匹配 `.mes_text` 段落，
 *    将交互式插图卡片精准挂在对应描写段落正下方（找不到原句时自动挂在 `.mes_text` 末尾兜底）；
 * 4. 插图卡支持：点击大图灯箱预览、展开分槽 Tag 微调重绘、一键设为当前 User 头像、用此图新建人设、下载与删除。
 */
import { render } from 'preact';
import { readRenderedStoryTextForFloor } from './domStory';
import { ZoomImage } from './ZoomImage';
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { signal } from '@preact/signals';
import {
  matchStylePreset,
  advanceAutoIllustSessionForChat,
  autoIllustMessageId,
  createLiveAutoIllustSession,
  DISPLAY_SIZE_HEIGHTS,
  drawRandomBonusThemes,
  extractStoryBodyForDirector,
  findBestParagraphIndex,
  findIllustrationParagraph,
  findLatestConversationalFloorIndex,
  fmtPct1,
  formatNaiSpendCompact,
  formatNaiSpendShort,
  formatNaiSpendTooltip,
  formatNaiTierLabel,
  ILLUST_WIDE_FIT_OPTIONS,
  isAiStoryChatMessage,
  isErroredOrRateLimitedFloorMessage,
  isStoryChatMessage,
  listDirectorModeOptions,
  NAI_MODELS,
  normalizeBonusSettings,
  normalizeDirectorPresets,
  OAI_IMAGE_MODELS,
  reconcileContinuedIllustrations,
  resolveAutoIllustTargetFloor,
  stripBaiBaiImageLines,
  resolveSwipeIllustrations,
  shouldTriggerAutoBonusOnFloor,
  syncPlanSlotsFromPresentCharacters,
  toNaiCharCaptionPrompt,
  type CastKind,
  type DirectorScenePlan,
  type LiveAutoIllustSession,
  type MessageIllustration,
  type SceneCharacterAppearance,
} from '../../core/illust';
import { APP_NAME, confirmText, ctx, currentCharacter, settings, toast, type Any, type IllustBackendId } from '../../st/st';
import {
  trialStyles,
  activeUserInfo,
  addIllustrationToUserRotation,
  backfillChatGalleryArchiveFromCurrentChat,
  bindImageAsCharacterRef,
  cancelFloorGeneration,
  cancelIllustCardGeneration,
  createNewUserPersonaFromIllustration,
  fetchNaiSubscriptionQuota,
  floorErrors,
  generateBonusBlindBoxForMessage,
  generateIllustrationForMessage,
  generateSelectionPlanDrafts,
  generatingFloorAnchors,
  generatingFloors,
  generatingIllusts,
  getDirectorPresets,
  getIllustConfig,
  trackReplyOutfits,
  handleMessageSwipedOrRegenerated,
  illustErrors,
  illustTick,
  writtenIllustFloor,
  naiQuotaLoading,
  naiQuotaError,
  naiQuotaSnap,
  openBonusBoxDialog,
  previewAssembledPromptForPlan,
  previewTrialParameters,
  pruneChatIllustrationsByImagePaths,
  pruneChatTimelineForCurrentFloors,
  readMessageIllustrations,
  reconcileMissingChatIllustrations,
  resetGalleryReconciliation,
  refreshNaiSubscriptionQuota,
  removeIllustrationAndFile,
  setAutoGeneratePaused,
  setFloorBonusDeckUnwrapped,
  setIllustrationAsCurrentUserAvatar,
  setMessageIllustrationCollapsed,
  switchIllustrationVersion,
  detachMovedIllustrationJobs,
  dismissFloorError,
  pendingBonusCount,
  floorGenerationSignal,
  retryFloorIllustration,
  retryStoryDraft,
  updateStoryDraft,
  updateIllustConfig,
} from './engine';
import { BonusDeckStage } from './BonusDeckStage';
import { openStarPaint } from '../../ui/views';
import { collectStoryParagraphBlocks, MOUNT_CLS, mountHostInStory, storySegments, STATUS_MOUNT_CLS } from './domStory';
import { openNaiInspector } from './naiInspect';
import { downloadCleanImage, downloadOriginalImage } from './cleanDownload';
import './styleTrial.css';
import { StudioFold } from '../../ui/pages/StudioFold';
import { SearchBox } from '../../ui/SearchField';
import { CheckRow, Tag } from '../../ui/common';
import { MoreMenu, type MoreItem } from '../../ui/Menu';
import { GenerationRecord } from '../../ui/GenerationRecord';
import { NaiQuotaBar } from '../../ui/NaiQuotaBar';

const BTN_CLS = 'stm-mes-illust-btn';
const BONUS_BTN_CLS = 'stm-mes-bonus-btn';
const REDRAW_BTN_CLS = 'stm-mes-redraw-btn';

/** 全屏灯箱预览状态 */
export const lightboxIllust = signal<MessageIllustration | null>(null);
export const lightboxContext = signal<{ messageId: number; illustId: string } | null>(null);

export function openIllustrationLightbox(item: MessageIllustration, messageId?: number): void {
  lightboxIllust.value = item;
  lightboxContext.value = typeof messageId === 'number' && messageId >= 0 ? { messageId, illustId: item.id } : null;
}

const CAST_LABELS: Record<CastKind, string> = {
  char: '角色',
  user: '玩家',
  both: '双人',
  scenery: '空镜',
};

function StyleTrial({ styles, busy, start, preview }: {
  preview: (styles: ReturnType<typeof trialStyles>) => ReturnType<typeof previewTrialParameters>;
  styles: ReturnType<typeof trialStyles>;
  busy: boolean;
  start: (ids: string[]) => void;
}) {
  const [selected, setSelected] = useState<string[]>([]);
  const [query, setQuery] = useState('');
  const shown = styles.filter(style => matchStylePreset(style, query));
  const queue = selected.map(id => styles.find(style => style.id === id)).filter(style => !!style);
  const params = preview(queue);
  return (
    <StudioFold mobile embedded title="排队试画师串" meta={`已选 ${selected.length} 组`}>
      <div class="stm-trial-controls">
        <SearchBox compact value={query} onSearch={setQuery} placeholder="搜索画师串" />
        <span>每串按顺序出一张，支持种子时整批共用。尺寸对照原图，步数和种子对照当前设置，箭头右侧为本次值。</span>
        <span>尺寸 {params.size} · 种子 {params.seed}</span>
        {queue.map((style, i) => <span key={style.id}>{i + 1} · {style.name} · 步数 {params.steps[i]}</span>)}
        {queue.length !== selected.length && <span>有画师串已失效，请关闭重绘后重新选择。</span>}
        <strong>共 {selected.length} 张，可能逐张扣费。停止后已提交的请求仍可能计费。</strong>
        <button type="button" class="stn-btn stn-btn-small stn-btn-primary" disabled={busy || !selected.length || queue.length !== selected.length}
          onClick={() => start(selected)}>开始试串（{selected.length} 张）</button>
        {shown.length === 0 && <span>{styles.length ? '没有匹配的画师串' : '当前模型没有兼容的画师串'}</span>}
        {shown.map(style => {
          const index = selected.indexOf(style.id);
          return <CheckRow key={style.id} label={(index < 0 ? '' : (index + 1) + ' · ') + style.name}
            checked={index >= 0} onChange={on => setSelected(ids => on ? [...ids, style.id] : ids.filter(id => id !== style.id))} />;
        })}
      </div>
    </StudioFold>
  );
}

/** 会话内手动展开/折叠状态记忆（避免楼层重绘冲掉手动开关） */
const manualCollapseMap = new Map<string, boolean>();
/** 会话内单张插图卡展开的 NovelAI 剩余点数抽屉记忆 */
const manualQuotaOpenSet = new Set<string>();

function IllustCard({
  messageId,
  item,
  embeddedInBonusDeck = false,
}: {
  messageId: number;
  item: MessageIllustration;
  embeddedInBonusDeck?: boolean;
}) {
  const liveQuotaSnap = naiQuotaSnap.value;
  const quotaLoading = naiQuotaLoading.value;
  const cfg = getIllustConfig();
  const editorRef = useRef<HTMLDivElement>(null);
  const [editing, setEditing] = useState(false);
  const [quotaOpen, setQuotaOpen] = useState<boolean>(() => manualQuotaOpenSet.has(item.id));
  const [quickRailOpen, setQuickRailOpen] = useState(false);
  const railRef = useRef<HTMLDivElement>(null);
  const [collapsed, setCollapsed] = useState<boolean>(
    () => manualCollapseMap.get(item.id) ?? Boolean(item.collapsed ?? cfg.autoCollapse),
  );
  const [cast, setCast] = useState<CastKind>(item.plan.cast);
  const [orientation, setOrientation] = useState<'portrait' | 'landscape'>(item.plan.orientation ?? (item.width > item.height ? 'landscape' : 'portrait'));
  const [captionZh, setCaptionZh] = useState(item.plan.captionZh);
  const [anchorText, setAnchorText] = useState(item.plan.anchorText);
  const [charTags, setCharTags] = useState(
    () => item.plan.charDynamicTags || item.plan.presentCharacters?.[0]?.dynamicTags || '',
  );
  const [userTags, setUserTags] = useState(
    () => item.plan.userDynamicTags || item.plan.presentCharacters?.[1]?.dynamicTags || '',
  );
  const [presentChars, setPresentChars] = useState<SceneCharacterAppearance[]>(
    () => item.plan.presentCharacters?.map((c) => ({ ...c })) ?? [],
  );
  const [nlSummary, setNlSummary] = useState(() => item.plan.nlSummary ?? '');
  const [interTags, setInterTags] = useState(item.plan.interactionTags);
  const [sceneTags, setSceneTags] = useState(item.plan.sceneTags);
  const [busyAvatar, setBusyAvatar] = useState(false);

  const [instruction, setInstruction] = useState('');
  const [rewriting, setRewriting] = useState(false);
  const dp = getDirectorPresets();
  const directorModeOptions = useMemo(() => listDirectorModeOptions(dp), [dp]);
  const [tempDirectorModeId, setTempDirectorModeId] = useState<string>(
    () => item.plan.directorModeId || dp.activeModeId || 'default',
  );
  const rewrite = useRef<AbortController | null>(null);
  const stopRewrite = () => {
    rewrite.current?.abort();
    rewrite.current = null;
    setRewriting(false);
  };
  const loadFields = (plan: DirectorScenePlan) => {
    setCast(plan.cast);
    setOrientation(plan.orientation ?? (item.width > item.height ? 'landscape' : 'portrait'));
    setCaptionZh(plan.captionZh);
    setAnchorText(plan.anchorText);
    setCharTags(plan.charDynamicTags || plan.presentCharacters?.[0]?.dynamicTags || '');
    setUserTags(plan.userDynamicTags || plan.presentCharacters?.[1]?.dynamicTags || '');
    setPresentChars(plan.presentCharacters?.map((c) => ({ ...c })) ?? []);
    setNlSummary(plan.nlSummary ?? '');
    setInterTags(plan.interactionTags);
    setSceneTags(plan.sceneTags);
    if (plan.directorModeId) setTempDirectorModeId(plan.directorModeId);
  };
  useEffect(() => {
    loadFields(item.plan);
    setTempDirectorModeId(item.plan.directorModeId || getDirectorPresets().activeModeId || 'default');
    setInstruction('');
    setRewriting(false);
    return () => {
      rewrite.current?.abort();
      rewrite.current = null;
    };
  }, [messageId, item.id, item.activeVersionIndex, item.imageUrl]);

  useEffect(() => {
    if (typeof item.collapsed === 'boolean') {
      manualCollapseMap.set(item.id, item.collapsed);
      setCollapsed(item.collapsed);
    }
  }, [item.collapsed, item.id]);

  useEffect(() => {
    if (!quickRailOpen) return;
    const onOutside = (e: PointerEvent) => {
      if (railRef.current && !railRef.current.contains(e.target as Node)) {
        setQuickRailOpen(false);
      }
    };
    document.addEventListener('pointerdown', onOutside, true);
    return () => document.removeEventListener('pointerdown', onOutside, true);
  }, [quickRailOpen]);

  const cardBusy = generatingIllusts.value[item.id];
  const cardErr = illustErrors.value[item.id];
  const verCount = item.versions?.length ?? 1;
  const verIdx = typeof item.activeVersionIndex === 'number' ? item.activeVersionIndex : Math.max(0, verCount - 1);
  const wideFit = cfg.wideFitMode ?? 'compact';
  const maxHeightPx = wideFit === 'compact' || wideFit === 'ambient'
    ? DISPLAY_SIZE_HEIGHTS[cfg.displaySize ?? 'medium']
    : null;
  const nextWideFitCycle = (): NonNullable<typeof cfg.wideFitMode> => {
    const order = ILLUST_WIDE_FIT_OPTIONS.map((o) => o.id);
    const idx = order.indexOf(wideFit);
    return order[(idx + 1) % order.length] ?? 'compact';
  };
  const curFitMeta = ILLUST_WIDE_FIT_OPTIONS.find((o) => o.id === wideFit) ?? ILLUST_WIDE_FIT_OPTIONS[0];

  const toggleCollapse = (next: boolean) => {
    if (next) stopRewrite();
    manualCollapseMap.set(item.id, next);
    setCollapsed(next);
    setMessageIllustrationCollapsed(messageId, item.id, next);
  };

  const setQuotaOpenState = (next: boolean) => {
    if (next) manualQuotaOpenSet.add(item.id);
    else manualQuotaOpenSet.delete(item.id);
    setQuotaOpen(next);
  };

  const toggleQuotaDrawer = (forceOpen?: boolean) => {
    const next = typeof forceOpen === 'boolean' ? forceOpen : !quotaOpen;
    setQuotaOpenState(next);
    if (next && cfg.backend === 'novelai') {
      const cur = naiQuotaSnap.value;
      if (!cur || Date.now() - cur.fetchedAt > 20_000) {
        void fetchNaiSubscriptionQuota(cfg, { force: true });
      }
    }
  };

  const clearCardErr = () => {
    if (!illustErrors.value[item.id]) return;
    const next = { ...illustErrors.value };
    delete next[item.id];
    illustErrors.value = next;
  };

  const cardCharName = String(currentCharacter()?.name || ctx()?.chat?.[messageId]?.name || '');
  const cardUserName = activeUserInfo().name;

  const updatePresentCharsSynced = (nextList: SceneCharacterAppearance[], nextCastOverride?: CastKind) => {
    setPresentChars(nextList);
    if (nextList.length > 0) {
      const synced = syncPlanSlotsFromPresentCharacters(
        { cast: nextCastOverride ?? cast, charDynamicTags: charTags, userDynamicTags: userTags },
        nextList,
        { charName: cardCharName, userName: cardUserName },
      );
      setCharTags(synced.charDynamicTags);
      setUserTags(synced.userDynamicTags);
    }
  };

  const buildCurrentPlan = (): DirectorScenePlan => {
    const cleanedPresent =
      cast !== 'scenery'
        ? presentChars
            .map((c) => ({
              name: c.name.trim(),
              ...(c.form ? { form: c.form } : {}),
              ...(c.dynamicTags?.trim() ? { dynamicTags: c.dynamicTags.trim() } : {}),
              ...(c.nl?.trim() ? { nl: c.nl.trim() } : {}),
            }))
            .filter((c) => Boolean(c.name || c.dynamicTags))
        : [];
    const syncedSlots =
      cleanedPresent.length > 0
        ? syncPlanSlotsFromPresentCharacters(
            { cast, charDynamicTags: charTags, userDynamicTags: userTags },
            cleanedPresent,
            { charName: cardCharName, userName: cardUserName },
          )
        : null;
    const trimmedNl = nlSummary.trim();
    const effectiveMode = (tempDirectorModeId || item.plan.directorModeId || '').trim();
    return {
      cast,
      orientation,
      captionZh: captionZh.trim() || item.plan.captionZh,
      anchorText: anchorText.trim() || item.plan.anchorText,
      charDynamicTags: syncedSlots ? syncedSlots.charDynamicTags : charTags,
      userDynamicTags: syncedSlots ? syncedSlots.userDynamicTags : userTags,
      interactionTags: interTags,
      sceneTags: sceneTags,
      ...(effectiveMode ? { directorModeId: effectiveMode } : {}),
      ...(item.bonusMeta ? { bonusPresetId: item.bonusMeta.themeId } : {}),
      ...(item.plan.bonusPromptEdited ? { bonusPromptEdited: true } : {}),
      ...(trimmedNl ? { nlSummary: trimmedNl } : {}),
      ...(cleanedPresent.length > 0 ? { presentCharacters: cleanedPresent } : {}),
    };
  };

  const liveAssembledPreview = useMemo(() => {
    if (!editing) return null;
    try {
      const p = buildCurrentPlan();
      return previewAssembledPromptForPlan(messageId, p, p.anchorText, p.directorModeId, item);
    } catch {
      return null;
    }
  }, [
    editing,
    messageId,
    cast,
    orientation,
    captionZh,
    anchorText,
    charTags,
    userTags,
    presentChars,
    nlSummary,
    interTags,
    sceneTags,
    tempDirectorModeId,
    illustTick.peek(),
  ]);

  const refine = async (redraw: boolean) => {
    const note = instruction.trim();
    if (item.bonusMeta || rewrite.current || cardBusy) return;
    if (redraw && !note) return;
    const plan = buildCurrentPlan();
    const target = captureIllustrationTarget(ctx(), messageId);
    const controller = new AbortController();
    rewrite.current = controller;
    setRewriting(true);
    const version = item.activeVersionIndex;
    const url = item.imageUrl;
    const valid = () => {
      if (controller.signal.aborted || !stillOnIllustrationTarget(ctx(), target) || generatingIllusts.peek()[item.id]) return false;
      const live = readMessageIllustrations(ctx().chat[messageId]).find(t => t.id === item.id);
      return live && live.activeVersionIndex === version && live.imageUrl === url;
    };
    try {
      const selectedText = plan.anchorText?.trim() || readRenderedStoryTextForFloor(messageId) ||
        extractStoryBodyForDirector(String(target.text ?? ''), settings().thinkTags);
      const [draft] = await generateSelectionPlanDrafts({
        messageId,
        selectedText,
        anchorText: plan.anchorText,
        instruction: note || undefined,
        existingDrafts: note ? [plan] : undefined,
        directorModeId: tempDirectorModeId || plan.directorModeId,
        count: 1,
        refineOnly: true,
        signal: controller.signal,
      });
      if (!valid()) return;
      if (!draft) throw Error('没有收到可用的生图词');
      const next: DirectorScenePlan = {
        ...draft,
        directorModeId: tempDirectorModeId || draft.directorModeId || plan.directorModeId,
        anchorText: plan.anchorText,
        orientation: draft.orientation ?? plan.orientation,
      };
      if (next.presentCharacters?.length) {
        const slots = syncPlanSlotsFromPresentCharacters(next, next.presentCharacters, { charName: cardCharName, userName: cardUserName });
        next.charDynamicTags = slots.charDynamicTags;
        next.userDynamicTags = slots.userDynamicTags;
      }
      loadFields(next);
      setInstruction('');
      if (redraw) submitRedraw(next);
      else toast('success', '已更新本图提示词，可继续微调或重绘。');
    } catch (e) {
      if (valid()) toast('warning', '改词失败，原稿已保留。' + (e instanceof Error ? e.message : '请检查划线生图渠道。'), '星绘', { escapeHtml: true });
    } finally {
      if (rewrite.current === controller) stopRewrite();
    }
  };

  const submitRedraw = (nextPlan: DirectorScenePlan, trialStyleIds?: string[]) => {
    if (item.bonusMeta) {
      // Compare the unsynchronised inputs. Automatic alias/slot filling in
      // buildCurrentPlan is not evidence that the user edited a drawing tag.
      const edited = bonusPromptChanged(item.plan, {
        ...nextPlan, charDynamicTags: charTags, userDynamicTags: userTags, presentCharacters: presentChars,
      });
      if (!edited && staleBonusRedraw(item, cfg.bonus)) {
        toast('warning', '旧图的提示词与盲盒主题不符，请先修改画面内容或重新抽取该主题。');
        return;
      }
      if (edited) nextPlan.bonusPromptEdited = true;
    }
    setEditing(false);
    void generateIllustrationForMessage(messageId, {
      overridePlan: nextPlan,
      trialStyleIds,
      previewStyleIds: [liveAssembledPreview?.sceneChoice?.styleId],
      replaceIllustId: item.id,
      forceRandomSeed: !trialStyleIds,
      directorModeId: nextPlan.directorModeId || tempDirectorModeId,
    });
  };

  const onRedraw = () => {
    if (rewrite.current) return;
    if (!item.bonusMeta && instruction.trim()) void refine(true);
    else submitRedraw(buildCurrentPlan());
  };

  const onQuickRegenerate = () => {
    if (rewrite.current) return;
    if (staleBonusRedraw(item,cfg.bonus)) {
      setEditing(true);
      toast('warning', '这张旧图的提示词和盲盒主题不符。请先修改画面再重绘，或在盲盒中重新选择该主题。');
      return;
    }
    void generateIllustrationForMessage(messageId, {
      overridePlan: item.bonusMeta ? { ...item.plan, bonusPresetId: item.bonusMeta.themeId } : buildCurrentPlan(),
      replaceIllustId: item.id,
      forceRandomSeed: true,
    });
  };

  const onUseAvatar = async () => {
    if (busyAvatar) return;
    setBusyAvatar(true);
    try {
      await setIllustrationAsCurrentUserAvatar(item.imageUrl);
    } catch (e) {
      toast('error', (e as Error).message);
    } finally {
      setBusyAvatar(false);
    }
  };

  const onInspectImage = async () => {
    try {
      const res = await fetch(item.imageUrl, { cache: 'no-cache' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const blob = await res.blob();
      await openNaiInspector({ blob, fileName: `${item.plan.captionZh || 'illust'}.png` });
    } catch (e) {
      toast('error', `无法读取插图原文件：${(e as Error).message}`);
    }
  };

  if (!embeddedInBonusDeck && collapsed) {
    return (
      <div class="stm-illust-collapsed" onClick={() => toggleCollapse(false)} title="点击展开插图">
        <span>
          <i class={`fa-solid ${cardBusy ? 'fa-spinner fa-spin' : 'fa-image'}`} /> {item.plan.captionZh || '剧情插图'}
        </span>
        <span class="stm-collapsed-right">
          <small>{cardBusy ? '正在重新生成… · 点击展开' : `${verCount > 1 ? `${verIdx + 1}/${verCount} 版 · ` : ''}点击展开`}</small>
        </span>
      </div>
    );
  }

  const isNaiContext = cfg.backend === 'novelai' || item.backend === 'novelai' || Boolean(item.naiSpend);
  const moreItems: MoreItem[] = [
    ...(isNaiContext
      ? [
          {
            icon: 'fa-coins',
            text: quotaOpen ? '收起 Key 剩余点数' : '查看当前 Key 剩余点数',
            onClick: () => toggleQuotaDrawer(),
          },
        ]
      : []),
    {
      icon: 'fa-id-card-clip',
      text: '将此图设为角色参考图',
      onClick: () => { void bindImageAsCharacterRef(item.imageUrl, item.plan.presentCharacters?.[0]?.name); },
    },
    { icon: 'fa-user-check', text: busyAvatar ? '正在设为头像…' : '设为当前 User 头像', onClick: () => { void onUseAvatar(); } },
    { icon: 'fa-images', text: '加入当前 User 头像轮换池', onClick: () => { void addIllustrationToUserRotation(item.imageUrl, item.plan.captionZh); } },
    { icon: 'fa-user-plus', intent: 'create', text: '用此图新建 User 人设', onClick: () => { void createNewUserPersonaFromIllustration(item.imageUrl); } },
    { icon: 'fa-wand-magic-sparkles', text: '解析此图画师串与参数', onClick: () => { void onInspectImage(); } },
    {
      icon: 'fa-left-right',
      text: `宽屏排布：${curFitMeta.shortLabel}（点此切换填满方式）`,
      onClick: () => {
        const nextMode = nextWideFitCycle();
        const nextMeta = ILLUST_WIDE_FIT_OPTIONS.find((o) => o.id === nextMode);
        updateIllustConfig({ wideFitMode: nextMode });
        toast('info', `已切换插图宽屏排布为「${nextMeta?.label ?? nextMode}」`);
      },
    },
    ...(!embeddedInBonusDeck
      ? [{ icon: 'fa-eye-slash', text: '隐藏收起插图', onClick: () => toggleCollapse(true) }]
      : []),
    {
      icon: 'fa-shield-halved',
      intent: 'download', text: '去元数据纯净下载（防扒串）',
      onClick: () => { void downloadCleanImage(item.imageUrl, item.plan.captionZh || 'illust'); },
    },
    { icon: 'fa-download', intent: 'download', text: '下载保存原图（含参数）', onClick: () => downloadOriginalImage(item.imageUrl, item.plan.captionZh || 'illust') },
    { icon: 'fa-trash-can', intent: 'delete', text: '从本楼移除并清理原图', danger: true, onClick: () => { void removeIllustrationAndFile(messageId, item.id, { deleteDiskFile: true }); } },
  ];

  const oaiKnownModels = OAI_IMAGE_MODELS.map((m) => m.id as string);
  const curOaiModel = cfg.oaiModel || 'image-2';

  const isBonusCard = Boolean(item.bonusMeta) && !embeddedInBonusDeck;

  return (
    <figure
      data-stn-part="artwork" class={`stm-illust-card fit-${wideFit} ${cardBusy ? 'is-regenerating' : ''} ${isBonusCard ? 'is-bonus-frame' : ''}`}
      data-illust-id={item.id}
    >
      <div
        class="stm-illust-img-wrap"
        style={
          wideFit === 'ambient'
            ? ({ '--stm-ambient-url': `url("${item.imageUrl.replace(/"/g, '\\"')}")` } as Record<string, string>)
            : undefined
        }
        onClick={() => openIllustrationLightbox(item, messageId)}
        title="点击放大查看原图"
      >
        <img
          src={item.imageUrl}
          alt={item.plan.captionZh}
          loading="lazy"
          referrerPolicy="no-referrer"
          style={maxHeightPx ? { maxHeight: `${maxHeightPx}px`, objectFit: 'contain' } : undefined}
          onError={() => { void reconcileMissingChatIllustrations([item.imageUrl]); }}
        />
        <div
          ref={railRef}
          class={`stm-img-top-actions ${quickRailOpen ? 'is-open' : 'is-folded'} ${cardBusy ? 'is-busy' : ''}`}
          onClick={(e) => e.stopPropagation()}
          role="group"
          aria-label="插图快捷操作"
        >
          {!quickRailOpen ? (
            <button
              type="button"
              class="stm-img-orb-trigger"
              aria-expanded={false}
              aria-label="展开插图快捷操作"
              title={cardBusy ? cardBusy : '展开快捷操作（重绘 / 原图 / 隐藏）'}
              onClick={() => setQuickRailOpen(true)}
            >
              {cardBusy ? (
                <i class="fa-solid fa-rotate-right fa-spin" aria-hidden="true" />
              ) : (
                <span class="stm-orb-star" aria-hidden="true">✦</span>
              )}
            </button>
          ) : (
            <>
              <button
                type="button"
                class="stm-img-act-btn"
                disabled={Boolean(cardBusy)}
                title={cardBusy ? cardBusy : '重新生成此图（换新随机种子重画，旧图自动保留）'}
                aria-label="重新生成"
                onClick={() => {
                  setQuickRailOpen(false);
                  onQuickRegenerate();
                }}
              >
                <i class={`fa-solid fa-rotate-right ${cardBusy ? 'fa-spin' : ''}`} />
                <span>重绘</span>
              </button>
              <button data-stn-intent="download" data-stn-part="icon"
                type="button"
                class="stm-img-act-btn"
                title={cfg.cleanDownloadByDefault ? '去元数据纯净下载（已开启快捷下载默认去元）' : '下载保存原图（可在 ⋯ 菜单选去元数据纯净下载）'}
                aria-label={cfg.cleanDownloadByDefault ? '去元数据纯净下载' : '下载原图'}
                onClick={() => {
                  setQuickRailOpen(false);
                  if (cfg.cleanDownloadByDefault) {
                    void downloadCleanImage(item.imageUrl, item.plan.captionZh || 'illust');
                  } else {
                    downloadOriginalImage(item.imageUrl, item.plan.captionZh || 'illust');
                  }
                }}
              >
                <i class={`fa-solid ${cfg.cleanDownloadByDefault ? 'fa-shield-halved' : 'fa-download'}`} />
                <span>{cfg.cleanDownloadByDefault ? '纯净' : '原图'}</span>
              </button>
              <button
                type="button"
                class="stm-img-act-btn"
                title={embeddedInBonusDeck ? '收起合回 3D 盲盒' : '隐藏收起此插图（点击折叠细条可随时展开）'}
                aria-label={embeddedInBonusDeck ? '收起盲盒' : '隐藏插图'}
                onClick={() => {
                  setQuickRailOpen(false);
                  if (embeddedInBonusDeck) setFloorBonusDeckUnwrapped(messageId, false);
                  else toggleCollapse(true);
                }}
              >
                <i class="fa-solid fa-eye-slash" />
                <span>{embeddedInBonusDeck ? '合盒' : '隐藏'}</span>
              </button>
              <button
                type="button"
                class="stm-img-act-btn stm-img-rail-close"
                title="收起快捷条"
                aria-label="收起快捷条"
                onClick={() => setQuickRailOpen(false)}
              >
                <i class="fa-solid fa-xmark" />
              </button>
            </>
          )}
        </div>
        {verCount > 1 && (
          <div class="stm-ver-overlay" onClick={(e) => e.stopPropagation()} role="group" aria-label="切换重绘版本">
            <button type="button" class="stm-ver-btn" title="上一版重绘结果" aria-label="上一版" onClick={() => switchIllustrationVersion(messageId, item.id, -1)}>‹</button>
            <VersionCompare key={verIdx} item={item} active={verIdx}
              onLoad={cardBusy || rewriting ? undefined : version => {
                loadFields({ ...version.plan, anchorText: item.plan.anchorText, captionZh: item.plan.captionZh,
                  orientation: version.plan.orientation ?? (version.width > version.height ? 'landscape' : 'portrait') });
                setTempDirectorModeId(version.plan.directorModeId || dp.activeModeId || 'default');
                setInstruction('');
                setEditing(true);
                requestAnimationFrame(() => editorRef.current?.scrollIntoView({ block: 'nearest' }));
              }} />
            <button type="button" class="stm-ver-btn" title="下一版重绘结果" aria-label="下一版" onClick={() => switchIllustrationVersion(messageId, item.id, 1)}>›</button>
          </div>
        )}
      </div>
      <figcaption class="stm-illust-bar">
        <div class="stm-illust-meta">
          <span class="stm-illust-caption" title={item.plan.captionZh || '剧情插图'}>{item.plan.captionZh || '剧情插图'}</span>
          <Tag>{CAST_LABELS[item.plan.cast] ?? '插图'}</Tag>
          {item.naiSpend && (() => {
            const compactSpend = formatNaiSpendCompact(item.naiSpend);
            return (
              <button
                type="button"
                class={`stm-nai-card-spend ${quotaOpen ? 'is-open' : ''} ${compactSpend.isBatteryOnly ? 'is-battery' : ''}`}
                title={`${formatNaiSpendTooltip(item.naiSpend)}（点击展开当前 Key 实时剩余点数）`}
                aria-expanded={quotaOpen}
                onClick={(e) => {
                  e.stopPropagation();
                  toggleQuotaDrawer();
                }}
              >
                <i class={`fa-solid ${compactSpend.isBatteryOnly ? 'fa-battery-three-quarters' : 'fa-bolt'}`} aria-hidden="true" />
                <span>{compactSpend.text}</span>
              </button>
            );
          })()}
        </div>
        <div class="stm-illust-actions">
          <button
            type="button"
            class={`stn-btn stn-btn-small ${editing ? 'stn-btn-primary' : ''}`}
            disabled={!!cardBusy}
            onClick={() => { if (editing) stopRewrite(); setEditing(!editing); }}
            title="查看分槽提示词、切换模型并微调重绘（自动保留旧图版本）"
          >
            <i class="fa-solid fa-sliders" /> {editing ? '收起' : <>微调<span class="stm-illust-edit-tail">重绘</span></>}
          </button>
          <MoreMenu title={item.plan.captionZh || '剧情插图'} img={item.imageUrl} items={moreItems} />
        </div>
      </figcaption>

      {quotaOpen && (
        <div class="stm-card-quota-pop" onClick={(e) => e.stopPropagation()}>
          <div class="stm-nai-quota-items">
            {naiQuotaError.value ? <small role="alert">{naiQuotaError.value}</small>
              : !quotaLoading && liveQuotaSnap?.routeLabel && <small class="stm-nai-q-muted">额度查询 · {liveQuotaSnap.routeLabel}</small>}
            {liveQuotaSnap ? (
              <>
                <span class="stm-nai-q-pill">
                  <i class="fa-solid fa-coins" aria-hidden="true" />
                  <span>当前 Key 剩余</span>
                  <b>{liveQuotaSnap.totalAnlas.toLocaleString('zh-CN')}</b>
                  <small>Anlas（赠 {liveQuotaSnap.fixedAnlas.toLocaleString('zh-CN')} + 永 {liveQuotaSnap.purchasedAnlas.toLocaleString('zh-CN')}）</small>
                  {formatNaiTierLabel(liveQuotaSnap.tier) && (
                    <span class="stm-nai-tier-badge">{formatNaiTierLabel(liveQuotaSnap.tier)}</span>
                  )}
                </span>
                {liveQuotaSnap.batteryPercent !== null && (
                  <span class="stm-nai-q-pill is-battery">
                    <i class="fa-solid fa-battery-three-quarters" aria-hidden="true" />
                    <span>V5 电量</span>
                    <b>{fmtPct1(liveQuotaSnap.batteryPercent)}%</b>
                  </span>
                )}
              </>
            ) : quotaLoading ? (
              <span class="stm-nai-q-muted">
                <i class="fa-solid fa-spinner fa-spin" aria-hidden="true" /> 正在查询当前 Key 剩余 Anlas 与 V5 电量…
              </span>
            ) : item.naiSpend ? (
              <>
                <span class="stm-nai-q-pill">
                  <i class="fa-solid fa-coins" aria-hidden="true" />
                  <span>生图后剩余</span>
                  <b>{item.naiSpend.remainingAnlas.toLocaleString('zh-CN')}</b>
                  <small>Anlas（赠 {item.naiSpend.remainingFixedAnlas.toLocaleString('zh-CN')} + 永 {item.naiSpend.remainingPurchasedAnlas.toLocaleString('zh-CN')}）</small>
                </span>
                {item.naiSpend.remainingBatteryPercent !== null && (
                  <span class="stm-nai-q-pill is-battery">
                    <i class="fa-solid fa-battery-three-quarters" aria-hidden="true" />
                    <span>V5 电量</span>
                    <b>{fmtPct1(item.naiSpend.remainingBatteryPercent)}%</b>
                  </span>
                )}
              </>
            ) : (
              <span class="stm-nai-q-muted">点击右侧刷新读取当前 NovelAI Key 的剩余 Anlas 与 V5 电量</span>
            )}

            {item.naiSpend && (
              <span class="stm-nai-q-pill is-spend">
                <i class="fa-solid fa-bolt" aria-hidden="true" />
                <span>
                  本张：{formatNaiSpendShort(item.naiSpend)}
                  {item.naiSpend.anlasSpent > 0 ? `（赠 ${item.naiSpend.fixedSpent} / 永 ${item.naiSpend.purchasedSpent}）` : ''}
                </span>
              </span>
            )}
          </div>

          <div class="stm-card-quota-acts">
            <button data-stn-intent="refresh" data-stn-part="icon"
              type="button"
              class="stn-iconbtn stm-nai-q-refresh"
              disabled={quotaLoading}
              title="实时刷新当前 Key 剩余 Anlas 与 V5 电池额度"
              aria-label="刷新当前 Key 额度"
              onClick={() => { void refreshNaiSubscriptionQuota({ quiet: false }); }}
            >
              <i class={`fa-solid fa-rotate ${quotaLoading ? 'fa-spin' : ''}`} />
            </button>
            <button data-stn-part="icon"
              type="button"
              class="stn-iconbtn stm-nai-q-refresh"
              title="收起额度详情"
              aria-label="收起额度详情"
              onClick={() => setQuotaOpenState(false)}
            >
              <i class="fa-solid fa-xmark" />
            </button>
          </div>
        </div>
      )}

      {(cardBusy || cardErr) && (
        <div class={`stm-card-regen-status ${cardErr && !cardBusy ? 'is-error' : 'is-busy'}`} onClick={(e) => e.stopPropagation()}>
          {cardBusy && (
            <div class="stm-floor-busy-line">
              <div class="stm-floor-busy-main">
                <span class="stn-think-spin" />
                <span>{cardBusy}</span>
              </div>
              <div class="stm-floor-busy-acts">
                <button data-stn-intent="stop"
                  type="button"
                  class="stn-btn stn-btn-small stm-stop-btn"
                  title="立即停止本次重绘"
                  onClick={() => cancelIllustCardGeneration(item.id)}
                >
                  <i class="fa-solid fa-stop" /> 停止
                </button>
              </div>
            </div>
          )}
          {!cardBusy && cardErr && (
            <div class="stm-floor-err-box">
              <div class="stm-floor-err-main">
                <i class="fa-solid fa-triangle-exclamation" />
                <span>重新生成未完成：{cardErr}</span>
              </div>
              <div class="stm-floor-err-btns">
                <button data-stn-intent="retry" type="button" class="stn-btn stn-btn-small stn-btn-primary" onClick={onQuickRegenerate}>重试重绘</button>
                <button type="button" class="stn-btn stn-btn-small" onClick={() => setEditing(true)}>微调参数</button>
                <button type="button" class="stn-btn stn-btn-small stn-btn-quiet" onClick={clearCardErr}>关闭提示</button>
              </div>
            </div>
          )}
        </div>
      )}

      {editing && (
        <div ref={editorRef} class="stm-illust-editor" onClick={(e) => e.stopPropagation()}>
          <NaiQuotaBar compact />
          {!item.bonusMeta && (
            <div class="stm-floor-refine">
              <label class="stn-field">
                <span class="stn-field-label">AI 修改要求（可选）</span>
                <textarea class="text_pole" rows={2} value={instruction} disabled={rewriting}
                  placeholder="可选：输入 AI 修改要求（如：换成俯视特写，保留人物服装和背景），留空点重写即按所选模式换一版构图"
                  onInput={e => setInstruction(e.currentTarget.value)} />
              </label>
              <div class="stm-floor-refine-bar">
                <select
                  class="text_pole stn-select stm-floor-temp-mode"
                  aria-label="临时导演分镜模式"
                  title="仅对本图的「AI 重写」与本次重绘生效，不影响全局默认导演模式"
                  value={tempDirectorModeId}
                  disabled={rewriting || Boolean(cardBusy)}
                  onChange={(e) => setTempDirectorModeId((e.currentTarget as HTMLSelectElement).value)}
                >
                  {directorModeOptions.map((m) => (
                    <option key={m.id} value={m.id}>临时：{m.shortLabel}</option>
                  ))}
                </select>
                {rewriting
                  ? <button data-stn-intent="stop" type="button" class="stn-btn stn-btn-small" onClick={stopRewrite}>停止改词</button>
                  : <button type="button" class="stn-btn stn-btn-small stn-btn-primary" disabled={!!cardBusy}
                      onClick={() => void refine(false)}><i class="fa-solid fa-wand-magic-sparkles" /> AI 重写</button>}
              </div>
              <small class="stn-muted stm-floor-refine-hint">
                所选临时模式将同时用于「AI 重写」与本次重绘，不影响全局导演模式（沿用划线生图渠道，重写后可先检查提示词）。
              </small>
            </div>
          )}
          <fieldset class="stm-floor-slots" disabled={rewriting}>
          <div class="stm-illust-editor-grid">
            <label class="stn-field">
              <span class="stn-field-head"><span class="stn-field-label">生图通道</span></span>
              <select
                class="text_pole stn-select"
                value={cfg.backend}
                onChange={(e) => updateIllustConfig({ backend: (e.currentTarget as HTMLSelectElement).value as IllustBackendId }, { syncCardOverride: true })}
              >
                <option value="novelai">NovelAI</option>
                <option value="openai">GPT / Image-2 生图</option>
                <option value="sdwebui">SD WebUI</option>
                <option value="comfyui">ComfyUI</option>
              </select>
            </label>
            {cfg.backend === 'novelai' && (
              <label class="stn-field">
                <span class="stn-field-head"><span class="stn-field-label">NovelAI 模型</span></span>
                <select
                  class="text_pole stn-select"
                  value={cfg.naiModel}
                  onChange={(e) => updateIllustConfig({ naiModel: (e.currentTarget as HTMLSelectElement).value }, { syncCardOverride: true })}
                >
                  {NAI_MODELS.map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}
                </select>
              </label>
            )}
            {cfg.backend === 'openai' && (
              <label class="stn-field">
                <span class="stn-field-head"><span class="stn-field-label">GPT 生图模型</span></span>
                <select
                  class="text_pole stn-select"
                  value={curOaiModel}
                  onChange={(e) => updateIllustConfig({ oaiModel: (e.currentTarget as HTMLSelectElement).value }, { syncCardOverride: true })}
                >
                  {!oaiKnownModels.includes(curOaiModel) && <option value={curOaiModel}>{curOaiModel}（当前自定义）</option>}
                  {OAI_IMAGE_MODELS.map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}
                </select>
              </label>
            )}
          </div>
          <div class="stm-illust-editor-grid">
            <label class="stn-field">
              <span class="stn-field-head"><span class="stn-field-label">登场人物范围</span></span>
              <select
                class="text_pole stn-select"
                value={cast}
                onChange={(e) => {
                  const nextCast = (e.currentTarget as HTMLSelectElement).value as CastKind;
                  setCast(nextCast);
                  if (presentChars.length > 0 && nextCast !== 'scenery') {
                    updatePresentCharsSynced(presentChars, nextCast);
                  }
                }}
              >
                <option value="char">仅角色 (Char + solo)</option>
                <option value="user">仅玩家 (User + solo)</option>
                <option value="both">双人同框 (自动去 solo + 分区)</option>
                <option value="scenery">纯环境空镜 (no humans)</option>
              </select>
            </label>
            <label class="stn-field">
              <span class="stn-field-head"><span class="stn-field-label">画幅方向</span></span>
              <select class="text_pole stn-select" value={orientation} onChange={(e) => setOrientation((e.currentTarget as HTMLSelectElement).value as 'portrait' | 'landscape')}>
                <option value="portrait">竖版立绘 ({cfg.portraitWidth || 832}×{cfg.portraitHeight || 1216})</option>
                <option value="landscape">横版剧照 ({cfg.landscapeWidth || 1216}×{cfg.landscapeHeight || 832})</option>
              </select>
            </label>
          </div>
          <label class="stn-field">
            <span class="stn-field-head"><span class="stn-field-label">画面小标题</span></span>
            <input class="text_pole" value={captionZh} onInput={(e) => setCaptionZh((e.currentTarget as HTMLInputElement).value)} />
          </label>
          {cast !== 'scenery' && presentChars.length > 0 && (
            <div data-stn-part="subsection" class="stm-sel-chars-box" style={{ marginBottom: '6px' }}>
              <div class="stm-sel-chars-head">
                <span>出场人物与神态动作（直接写入对应角色分区）</span>
                <button data-stn-intent="create"
                  type="button"
                  class="stm-subapi-cfg-btn"
                  onClick={() => updatePresentCharsSynced([...presentChars, { name: '', dynamicTags: 'looking at viewer' }])}
                >
                  + 添加人物
                </button>
              </div>
              <div class="stm-sel-char-rows">
                {presentChars.map((ch, idx) => (
                  <div key={idx} class="stm-sel-char-row">
                    <input
                      type="text"
                      class="text_pole stn-input stm-sel-char-name"
                      placeholder="角色真名"
                      value={ch.name}
                      onInput={(e) => {
                        const val = (e.currentTarget as HTMLInputElement).value;
                        updatePresentCharsSynced(
                          presentChars.map((c, i) => (i === idx ? { ...c, name: val } : c)),
                        );
                      }}
                    />
                    <input
                      type="text"
                      class="text_pole stn-input stm-sel-char-tags"
                      placeholder="本幕神态、动作、临时服饰（英文 Tag，逗号分隔）"
                      value={ch.dynamicTags || ''}
                      onInput={(e) => {
                        const val = (e.currentTarget as HTMLInputElement).value;
                        updatePresentCharsSynced(
                          presentChars.map((c, i) => {
                            if (i !== idx) return c;
                            const { nl: _staleNl, ...rest } = c;
                            return { ...rest, dynamicTags: val };
                          }),
                        );
                      }}
                    />
                    <button data-stn-intent="remove" data-stn-part="icon"
                      type="button"
                      class="stm-sel-char-del"
                      title="移除此人物分槽"
                      onClick={() => updatePresentCharsSynced(presentChars.filter((_, i) => i !== idx))}
                    >
                      <i class="fa-solid fa-xmark" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
          {cast !== 'user' && cast !== 'scenery' && presentChars.length === 0 && (
            <label class="stn-field">
              <span class="stn-field-head"><span class="stn-field-label">角色动态神态 / 动作 / 临时服饰 Tag</span></span>
              <input class="text_pole" value={charTags} placeholder="例如 smiling, looking at viewer, white dress" onInput={(e) => setCharTags((e.currentTarget as HTMLInputElement).value)} />
            </label>
          )}
          {(cast === 'user' || cast === 'both') && presentChars.length === 0 && (
            <label class="stn-field">
              <span class="stn-field-head"><span class="stn-field-label">User 动态神态 / 动作 / 临时服饰 Tag</span></span>
              <input class="text_pole" value={userTags} placeholder="例如 surprised, holding umbrella" onInput={(e) => setUserTags((e.currentTarget as HTMLInputElement).value)} />
            </label>
          )}
          <label class="stn-field">
            <span class="stn-field-head"><span class="stn-field-label">镜头构图与互动姿势 Tag</span></span>
            <input class="text_pole" value={interTags} placeholder="例如 cowboy shot, facing each other, holding hands" onInput={(e) => setInterTags((e.currentTarget as HTMLInputElement).value)} />
          </label>
          <label class="stn-field">
            <span class="stn-field-head"><span class="stn-field-label">场景环境与光影氛围 Tag</span></span>
            <input class="text_pole" value={sceneTags} placeholder="例如 night, rain, warm indoor lighting" onInput={(e) => setSceneTags((e.currentTarget as HTMLInputElement).value)} />
          </label>
          {(Boolean(nlSummary.trim()) || (cfg.backend === 'novelai' && cfg.naiNaturalLanguage)) && (
            <label class="stn-field">
              <span class="stn-field-head"><span class="stn-field-label">英文自然语言画面补充（NAI 自然语言增强）</span></span>
              <input
                class="text_pole"
                value={nlSummary}
                placeholder="可留空；若与新改的 Tag 不符可直接清空或改写"
                onInput={(e) => setNlSummary((e.currentTarget as HTMLInputElement).value)}
              />
            </label>
          )}
          <label class="stn-field">
            <span class="stn-field-head"><span class="stn-field-label">锚定正文原句</span><small class="stn-field-hint">用于定位内嵌段落</small></span>
            <input class="text_pole" value={anchorText} onInput={(e) => setAnchorText((e.currentTarget as HTMLInputElement).value)} />
          </label>
          </fieldset>
          {liveAssembledPreview && (
            <details class="stm-illust-raw-preview">
              <summary>查看重绘将发送给 {liveAssembledPreview.sceneChoice?.backend ?? cfg.backend} 的实时合成提示词</summary>
              {liveAssembledPreview.sceneChoice && <small>{liveAssembledPreview.sceneChoice.adult ? 'NSFW' : 'SFW'} · {liveAssembledPreview.sceneChoice.model} · {liveAssembledPreview.sceneChoice.styleName} · 命中 {liveAssembledPreview.sceneChoice.matched.join(' / ') || '无'}</small>}
              {liveAssembledPreview.characterPrompts.length > 0 ? (
                <div data-stn-part="subsection" class="stm-sel-preview-box">
                  <div>
                    <b>全局底包 (Base Prompt)：</b>
                    <code>{liveAssembledPreview.basePrompt}</code>
                  </div>
                  <div class="stm-sel-preview-parts">
                    {liveAssembledPreview.characterPrompts.map((cp, idx) => (
                      <div key={idx}>
                        <b>角色分区 {idx + 1}：</b>
                        <code>{toNaiCharCaptionPrompt(cp.prompt, cfg.naiNaturalLanguage ? cp.nl : undefined)}</code>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <code>{liveAssembledPreview.fullPrompt}</code>
              )}
            </details>
          )}
          <details class="stm-illust-raw-preview">
            <summary>查看上次出图记录（{item.backend} · Seed: {item.seed}）</summary>
            {item.assembled?.sceneChoice && <small>{item.assembled.sceneChoice.adult ? 'NSFW' : 'SFW'} · {item.model} · {item.assembled.sceneChoice.styleName}</small>}
            <code>{item.assembled?.fullPrompt ?? '旧记录未保存提示词'}</code>
          </details>
          {liveAssembledPreview && <StyleTrial
            key={liveAssembledPreview.sceneChoice?.model ?? cfg.backend}
            styles={trialStyles(liveAssembledPreview.sceneChoice?.backend ?? cfg.backend,
              liveAssembledPreview.sceneChoice?.model ?? cfg.oaiModel, cfg.oaiPromptMode)}
            busy={!!cardBusy || rewriting || !!instruction.trim()}
            preview={styles => previewTrialParameters(cfg, buildCurrentPlan(), item, liveAssembledPreview, styles)}
            start={ids => submitRedraw(buildCurrentPlan(), ids)} />}
          {instruction.trim() && <small>试串前请先完成 AI 重写或清空改词要求。</small>}
          <div class="stm-illust-editor-foot">
            <button type="button" class="stn-btn stn-btn-small" onClick={() => { stopRewrite(); setInstruction(''); setEditing(false); }}>取消</button>
            <button type="button" class="stn-btn stn-btn-small stn-btn-primary" disabled={!!cardBusy || rewriting} onClick={onRedraw}>
              <i class="fa-solid fa-rotate" /> {rewriting ? '正在改词…' : instruction.trim() ? 'AI 重写并重绘' : '按修改后的槽位重绘'}
            </button>
          </div>
        </div>
      )}
    </figure>
  );
}

function StoryDraftCard({ messageId, draft }: { messageId: number; draft: StoryDraft }) {
  const [editing, setEditing] = useState(false);
  const [modified, setModified] = useState(false);
  const [showEmpty, setShowEmpty] = useState(false);
  const touched = useRef(new Set<string>());
  const [plan, setPlan] = useState(draft.plan);
  const [negative, setNegative] = useState(draft.negative ?? '');
  const [action, setAction] = useState('');
  const rewrite = useRef<AbortController | null>(null);
  useEffect(() => () => rewrite.current?.abort(), []);
  const busy = !!generatingFloors.value[messageId];
  const locked = busy || !!action;
  const pending = busy && draft.state === 'pending';
  const check = needsOrderCheck(draft);
  const current = () => readStoryDrafts(ctx().chat?.[messageId]).includes(draft);
  const openEditor = (next: typeof draft.plan, preview = false) => {
    setPlan(next);
    setNegative(draft.negative ?? '');
    setModified(preview);
    touched.current.clear();
    setShowEmpty(false);
    setEditing(true);
  };
  const closeEditor = () => {
    setModified(false);
    setEditing(false);
  };
  const toggleEditor = () => {
    // Folding an unfinished edit must neither save it nor send the old prompt.
    if (editing || modified) setEditing(!editing);
    else openEditor(draft.plan);
  };
  const run = async (label: string, task: () => Promise<unknown>) => {
    if (locked || !current()) return;
    setAction(label);
    try { await task(); }
    catch (error) {
      if (current() && !rewrite.current?.signal.aborted) {
        toast('warning', error instanceof Error ? error.message : '操作未完成，原 Tag 已保留。', APP_NAME, { escapeHtml: true });
      }
    } finally { setAction(''); }
  };
  const replan = async () => {
    const target = captureIllustrationTarget(ctx(), messageId);
    const controller = rewrite.current = new AbortController();
    const [fresh] = await generateSelectionPlanDrafts({
      messageId, selectedText: draft.plan.anchorText || readRenderedStoryTextForFloor(messageId) ||
        extractStoryBodyForDirector(String(target.text ?? ''), settings().thinkTags),
      anchorText: draft.plan.anchorText, directorModeId: draft.plan.directorModeId,
      count: 1, refineOnly: true, signal: controller.signal,
    });
    if (!current() || controller.signal.aborted || !stillOnIllustrationTarget(ctx(), target)) return;
    if (!fresh) throw Error('未收到可用的 Tag，原提示词已保留。');
    openEditor({ ...fresh, anchorText: draft.plan.anchorText, directorModeId: draft.plan.directorModeId }, true);
  };
  const save = async () => {
    const synced = plan.presentCharacters?.length ? syncPlanSlotsFromPresentCharacters(plan, plan.presentCharacters, {
      charName: currentCharacter()?.name, userName: activeUserInfo().name,
    }) : {};
    if (await updateStoryDraft(messageId, draft, { plan: { ...plan, ...synced }, negative: negative.trim() || undefined })) {
      closeEditor();
    }
  };
  let hasEmpty = false;
  const field = (label: string, value: string | undefined, change: (text: string) => void) => {
    // Never unmount the field under the cursor when its last character is erased.
    if (!value?.trim() && !touched.current.has(label)) {
      hasEmpty = true;
      if (!showEmpty) return null;
    }
    return <label class="stn-field" key={label}><span class="stn-field-label">{label}</span>
      <textarea data-stn-part="field" class="text_pole" rows={2} value={value ?? ''} disabled={locked}
        onInput={e => {
          touched.current.add(label);
          setModified(true);
          change(e.currentTarget.value);
        }} /></label>;
  };
  const status = pending ? '生成中' : modified ? '待保存' : draft.state === 'unsaved' ? '未保存'
    : draft.state === 'ready' ? '待生成' : check ? '核对订单' : '生图失败';
  const more: MoreItem[] = [
    { text: '重新提词', icon: 'fa-wand-magic-sparkles', onClick: () => void run('提词中', replan) },
    { text: '删除', icon: 'fa-trash-can', danger: true, intent: 'delete', onClick: () => void run('删除中', async () => {
      if (await confirmText('删除这份待画 Tag？', '只删除本张提示词，不影响其他插图或已提交的订单。', '删除')) {
        await updateStoryDraft(messageId, draft, null);
      }
    }) },
  ];
  const title = `插图 ${draft.number} · ${draft.plan.captionZh || '剧情配图'}`;
  return (
    <section class="stm-story-draft" data-draft-id={draft.id} aria-label={title}>
      <div class="stm-draft-heading">
        <span class="stm-draft-status" role="status" title={draft.reason || title}>
          <span class="stm-draft-prefix">插图 </span>{draft.number} · {action || status}
        </span>
        <button type="button" class="stn-btn stn-btn-small stn-btn-quiet" disabled={!!action}
          aria-expanded={editing} title={editing ? '收起 Tag' : '查看和编辑 Tag'} onClick={toggleEditor}>
          <i class={`fa-solid fa-caret-${editing ? 'down' : 'right'}`} aria-hidden="true" /> Tag
        </button>
        {!pending && <>
          <button data-stn-intent="retry" type="button" class="stn-btn stn-btn-small" disabled={locked || modified}
            title={modified ? '先保存或取消修改' : check ? '先核对订单，避免重复扣费' : '沿用已有 Tag 和种子，按当前设置生图'}
            onClick={() => void run('提交中', () => retryStoryDraft(messageId, draft))}>
            <i class="fa-solid fa-arrow-rotate-right" aria-hidden="true" />
            {draft.state === 'ready' ? '生成' : '重试'}
          </button>
          <MoreMenu anchored title={title} items={more} disabled={locked || modified} />
        </>}
      </div>
      {editing && <div class="stm-draft-editor">
        {!pending && <small>{draft.reason || (check ? '请先核对订单，避免重复扣费。' : 'Tag 已保留。')}</small>}
        {field('场景 Tag', plan.sceneTags, sceneTags => setPlan({ ...plan, sceneTags }))}
        {field('构图与互动', plan.interactionTags, interactionTags => setPlan({ ...plan, interactionTags }))}
        {plan.presentCharacters?.length ? plan.presentCharacters.map((actor, i) => {
          const patch = (change: Partial<SceneCharacterAppearance>) => setPlan({ ...plan,
            presentCharacters: plan.presentCharacters!.map((a, n) => n === i ? { ...a, ...change } : a) });
          return <div key={i}>
            {field(actor.name + ' · 动作与外观', actor.dynamicTags, dynamicTags => patch({ dynamicTags }))}
            {actor.nl !== undefined && field(actor.name + ' · 描述', actor.nl, nl => patch({ nl }))}
            {actor.negativeTags !== undefined && field(actor.name + ' · 负面词', actor.negativeTags, negativeTags => patch({ negativeTags }))}
          </div>;
        }) : plan.cast !== 'scenery' && <>
          {field('角色 Tag', plan.charDynamicTags, charDynamicTags => setPlan({ ...plan, charDynamicTags }))}
          {field('玩家 Tag', plan.userDynamicTags, userDynamicTags => setPlan({ ...plan, userDynamicTags }))}
        </>}
        {field('画面描述', plan.nlSummary, nlSummary => setPlan({ ...plan, nlSummary }))}
        {field('自定义负面词（留空沿用设置）', negative, setNegative)}
        {hasEmpty && <button type="button" class="stn-btn stn-btn-small stn-btn-quiet" aria-expanded={showEmpty}
          onClick={() => setShowEmpty(!showEmpty)}>{showEmpty ? '收起空字段' : '补充字段'}</button>}
        {draft.last && <small>{draft.last.model} · {draft.last.width} × {draft.last.height} · 种子 {draft.seed}</small>}
        <div class="stm-floor-err-btns">
          <button data-stn-intent="save" type="button" class="stn-btn stn-btn-small stn-btn-primary" disabled={locked}
            onClick={() => void run('保存中', save)}>保存 Tag</button>
          <button type="button" class="stn-btn stn-btn-small" disabled={locked} onClick={closeEditor}>取消</button>
        </div>
      </div>}
    </section>
  );
}

function FloorStatusBox({ messageId }: { messageId: number }) {
  const cfg = getIllustConfig();
  const busy = generatingFloors.value[messageId];
  const err = floorErrors.value[messageId];
  const unconfirmed = err === naiUnconfirmedHint;
  const retryCount = pendingBonusCount(messageId);
  const [manualOpen, setManualOpen] = useState(false);
  const [manualScene, setManualScene] = useState('upper body, looking at viewer, detailed background');
  const [manualCast, setManualCast] = useState<CastKind>('char');

  if (!busy && !err) return null;

  return (
    <div class={`stm-floor-status ${unconfirmed ? 'is-notice' : err ? 'is-error' : 'is-busy'}`}>
      {busy && (
        <div class="stm-floor-busy-line">
          <div class="stm-floor-busy-main">
            <span class="stn-think-spin" />
            <span>{busy}</span>
          </div>
          <div class="stm-floor-busy-acts">
            <button data-stn-intent="stop"
              type="button"
              class="stn-btn stn-btn-small stm-stop-btn"
              title="立即停止本楼正在进行的生图"
              onClick={() => cancelFloorGeneration(messageId)}
            >
              <i class="fa-solid fa-stop" /> 停止
            </button>
            {cfg.autoGenerate && !cfg.autoGeneratePaused && (
              <button
                type="button"
                class="stn-btn stn-btn-small"
                title="停止当前生图并临时暂停自动配图（后续可随时在侧栏或星绘顶栏一键恢复）"
                onClick={() => setAutoGeneratePaused(true, { stopRunning: true })}
              >
                <i class="fa-solid fa-pause" /> 暂停自动
              </button>
            )}
          </div>
        </div>
      )}
      {!busy && err && (
        <div class="stm-floor-err-box">
          <div class="stm-floor-err-main">
            {!unconfirmed && <i class="fa-solid fa-triangle-exclamation" />}
            <span>{unconfirmed ? err : '生图未完成：' + err}</span>
          </div>
          <div class="stm-floor-err-btns">
            <button data-stn-intent="retry" type="button" class="stn-btn stn-btn-small stn-btn-primary"
              onClick={() => { void retryFloorIllustration(messageId, retryCount > 0); }}>
              {retryCount ? `重试未完成的盲盒（${retryCount} 张）` : '重试生图'}
            </button>
            {!retryCount && <>
              <button
                type="button"
                class="stn-btn stn-btn-small"
                title="跳过导演模型，直接按本卡角色锁脸与通用构图调用生图接口"
                onClick={() => {
                  void generateIllustrationForMessage(messageId, {
                    overridePlan: {
                      cast: 'char',
                      anchorText: '',
                      captionZh: '角色插图',
                      charDynamicTags: '',
                      userDynamicTags: '',
                      interactionTags: 'upper body, looking at viewer',
                      sceneTags: 'detailed background, atmospheric lighting',
                    },
                  });
                }}
              >
                免导演直接出图
              </button>
              <button type="button" class="stn-btn stn-btn-small" onClick={() => setManualOpen(!manualOpen)}>{manualOpen ? '收起手写框' : '手写 Tag 出图'}</button>
            </>}
            <button type="button" class="stn-btn stn-btn-small stn-btn-quiet" onClick={() => dismissFloorError(messageId)}>关闭提示</button>
          </div>
          {!retryCount && manualOpen && (
            <div class="stm-floor-manual">
              <div class="stm-illust-editor-grid">
                <select class="text_pole" value={manualCast} onChange={(e) => setManualCast((e.currentTarget as HTMLSelectElement).value as CastKind)}>
                  <option value="char">仅角色 (Char)</option>
                  <option value="user">仅玩家 (User)</option>
                  <option value="both">双人同框</option>
                  <option value="scenery">纯环境空镜</option>
                </select>
                <input class="text_pole" value={manualScene} placeholder="输入英文动作与场景 Tag，逗号分隔" onInput={(e) => setManualScene((e.currentTarget as HTMLInputElement).value)} />
              </div>
              <button type="button" class="stn-btn stn-btn-small stn-btn-primary" onClick={() => {
                setManualOpen(false);
                void generateIllustrationForMessage(messageId, {
                  overridePlan: {
                    cast: manualCast,
                    anchorText: '',
                    captionZh: '手动指定插图',
                    charDynamicTags: '',
                    userDynamicTags: '',
                    interactionTags: '',
                    sceneTags: manualScene,
                  },
                });
              }}>直接调用生图后端</button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function IllustLightbox() {
  void illustTick.value;
  const rawItem = lightboxIllust.value;
  const lbCtx = lightboxContext.value;
  const liveItem = !rawItem
    ? null
    : lbCtx
      ? readMessageIllustrations(ctx().chat?.[lbCtx.messageId]).find((x) => x.id === lbCtx.illustId) ?? rawItem
      : rawItem;

  useEffect(() => {
    if (!liveItem) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof Element && e.target.closest('dialog.sp-im-sheet')) return;
      if (e.key === 'Escape') {
        e.stopPropagation();
        lightboxIllust.value = null;
        lightboxContext.value = null;
      } else if (lbCtx && (liveItem.versions?.length ?? 1) > 1 && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
        e.preventDefault();
        switchIllustrationVersion(lbCtx.messageId, lbCtx.illustId, e.key === 'ArrowLeft' ? -1 : 1);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [liveItem, lbCtx]);

  if (!liveItem) return null;
  const verCount = liveItem.versions?.length ?? 1;
  const verIdx = typeof liveItem.activeVersionIndex === 'number' ? liveItem.activeVersionIndex : Math.max(0, verCount - 1);
  const closeLb = () => {
    lightboxIllust.value = null;
    lightboxContext.value = null;
  };

  return (
    <div data-stn-part="viewer" class="stm-lightbox stn-scope" role="dialog" aria-modal="true" aria-label={liveItem.plan.captionZh || '插图预览'} onClick={closeLb}>
      <div class="stm-lightbox-inner" onClick={(e) => e.stopPropagation()}>
        <div class="stm-lightbox-stage">
          <ZoomImage key={liveItem.imageUrl} src={liveItem.imageUrl} alt={liveItem.plan.captionZh} />
          {verCount > 1 && (
            <div class="stm-ver-overlay" role="group" aria-label="切换重绘版本">
              {lbCtx && <button type="button" class="stm-ver-btn" title="上一版 (←)" aria-label="上一版" onClick={() => switchIllustrationVersion(lbCtx.messageId, lbCtx.illustId, -1)}>‹</button>}
              <VersionCompare key={verIdx} item={liveItem} active={verIdx} />
              {lbCtx && <button type="button" class="stm-ver-btn" title="下一版 (→)" aria-label="下一版" onClick={() => switchIllustrationVersion(lbCtx.messageId, lbCtx.illustId, 1)}>›</button>}
            </div>
          )}
          <button
            type="button"
            class="stm-lightbox-close"
            aria-label="关闭大图预览"
            title="关闭 (Esc)"
            onClick={closeLb}
          >
            <i class="fa-solid fa-xmark" />
          </button>
        </div>
        <div class="stm-lightbox-foot">
          <div class="stm-lightbox-meta">
            <b>{liveItem.plan.captionZh}</b>
            <small>
              {liveItem.assembled?.sceneChoice && <>{liveItem.assembled.sceneChoice.styleName}<br/></>}
              {liveItem.assembled?.sceneChoice?.line && <>{liveItem.assembled.sceneChoice.line.rank?'备用 '+liveItem.assembled.sceneChoice.line.rank:'主线路'} · {liveItem.assembled.sceneChoice.line.name} · {liveItem.assembled.sceneChoice.line.reason}<br/>{!!liveItem.assembled.sceneChoice.line.skipped?.length && <small>未用：{liveItem.assembled.sceneChoice.line.skipped.join('；')}<br/></small>}</>}
              {liveItem.backend} · {liveItem.model} · {liveItem.width}×{liveItem.height} · Seed {liveItem.seed}
              {liveItem.naiSpend && ` · ⚡ ${formatNaiSpendShort(liveItem.naiSpend)}（剩 ${liveItem.naiSpend.remainingAnlas.toLocaleString('zh-CN')} Anlas${liveItem.naiSpend.remainingBatteryPercent !== null ? ` / 电量 ${liveItem.naiSpend.remainingBatteryPercent}%` : ''}）`}
            </small>
          </div>
          <div class="stm-lightbox-btns">
            <GenerationRecord key={liveItem.imageUrl} url={liveItem.imageUrl} item={liveItem} />
            <button
              type="button"
              class="stn-btn stn-btn-small"
              onClick={() => {
                closeLb();
                openStarPaint('gallery');
              }}
            >
              <i class="fa-solid fa-images" /> 打开画廊
            </button>
            <button type="button" class="stn-btn stn-btn-small" onClick={() => { void setIllustrationAsCurrentUserAvatar(liveItem.imageUrl); }}>
              <i class="fa-solid fa-user-check" /> 设为当前 User 头像
            </button>
            <button data-stn-intent="add" type="button" class="stn-btn stn-btn-small" title="加入当前 User 的轮换池，不替换头像"
              onClick={() => { void addIllustrationToUserRotation(liveItem.imageUrl, liveItem.plan.captionZh); }}>
              <i class="fa-solid fa-images" /> 加入头像轮换池
            </button>
            <button data-stn-intent="download"
              type="button"
              class="stn-btn stn-btn-small"
              title="抹除文件头块与透明通道/RGB隐写水印，导出安全晒图用纯净 PNG"
              onClick={() => { void downloadCleanImage(liveItem.imageUrl, liveItem.plan.captionZh || 'illust'); }}
            >
              <i class="fa-solid fa-shield-halved" /> 去元下载
            </button>
            <button data-stn-intent="download" type="button" class="stn-btn stn-btn-small" onClick={() => downloadOriginalImage(liveItem.imageUrl, liveItem.plan.captionZh || 'illust')}>
              <i class="fa-solid fa-download" /> 下载原图
            </button>
            {lbCtx && (
              <button data-stn-intent="delete"
                type="button"
                class="stn-btn stn-btn-small stm-stop-btn"
                onClick={() => {
                  const targetFloor = lbCtx.messageId;
                  const targetId = lbCtx.illustId;
                  void (async () => {
                    if (!(await confirmText('删除这张插图？', '将从所在楼层移除并同步清理原图文件。', '删除'))) return;
                    closeLb();
                    await removeIllustrationAndFile(targetFloor, targetId, { deleteDiskFile: true });
                    toast('info', '已删除该插图');
                  })();
                }}
              >
                <i class="fa-solid fa-trash-can" /> 删除此图
              </button>
            )}
            <button type="button" class="stn-btn stn-btn-small stn-btn-primary" onClick={closeLb}>关闭</button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ------------------------------------------------ 单楼层 DOM 挂载同步 ---

function ensureMesButton(mesEl: Element, mesId: number, enabled: boolean): void {
  const existing = mesEl.querySelector<HTMLElement>(`.${BTN_CLS}`);
  if (!enabled) {
    existing?.remove();
    return;
  }
  const buttons = mesEl.querySelector('.mes_buttons');
  if (!buttons) return;

  const syncBtnState = (el: HTMLElement) => {
    el.dataset.mesid = String(mesId);
    const busy = Boolean(generatingFloors.value[mesId]);
    const failed = Boolean(floorErrors.value[mesId]);
    const hasDraft = readStoryDrafts(ctx().chat?.[mesId]).length > 0;
    el.classList.toggle('is-busy', busy);
    el.classList.toggle('is-error', failed && !busy);
    el.classList.toggle('fa-palette', !busy);
    el.classList.toggle('fa-spinner', busy);
    el.classList.toggle('fa-spin', busy);
    el.title = busy
      ? `第 #${mesId} 楼：${generatingFloors.value[mesId]}（点击立即停止）`
      : failed
        ? `第 #${mesId} 楼生成未完成（点击重试）`
        : hasDraft ? '查看本楼待画的 Tag' : `为第 #${mesId} 楼手动生成插图`;
    el.setAttribute('aria-label', el.title);
  };

  if (existing) {
    // 始终挂在每层楼的 .mes_buttons 外层可见位（不塞进折叠的 .extraMesButtons ⋯ 菜单），任何历史楼层都能一键单独生图
    if (existing.parentElement !== buttons) {
      buttons.insertBefore(existing, buttons.firstChild);
    }
    syncBtnState(existing);
    return;
  }

  const btn = document.createElement('div');
  btn.className = `mes_button ${BTN_CLS} fa-solid fa-palette interactable`;
  btn.tabIndex = 0;
  btn.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    const id = Number(btn.dataset.mesid);
    if (!Number.isFinite(id) || id < 0) return;
    if (generatingFloors.value[id]) {
      cancelFloorGeneration(id);
      return;
    }
    if (floorErrors.value[id]) void retryFloorIllustration(id);
    else if (readStoryDrafts(ctx().chat?.[id]).length) {
      mesEl.querySelector('.stm-story-draft')?.scrollIntoView({ block: 'center' });
      toast('info', '本楼有待画 Tag。可单张重试，或在卡片上重新提词。');
    } else void generateIllustrationForMessage(id);
  });
  btn.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      e.stopPropagation();
      btn.click();
    }
  });
  syncBtnState(btn);
  buttons.insertBefore(btn, buttons.firstChild);
}

async function redrawFloor(messageId: number): Promise<void> {
  const c = ctx();
  const target = captureIllustrationTarget(c, messageId);
  const items = readMessageIllustrations(c.chat[messageId]);
  if (!items.length || generatingFloors.peek()[messageId]) return;
  const { bonus } = getIllustConfig();
  if (items.some(item => staleBonusRedraw(item, bonus))) {
    toast('warning', '本楼有旧图的提示词与盲盒主题不符，请先修改该图再整楼重画。');
    return;
  }
  if (!await confirmText('整楼重画？',
    `沿用本楼 ${items.length} 张插图当前版本的提示词，按现在的画风和设置重新生图。每张使用新种子，原图保留在历史版本中。生图可能产生费用。`,
    `重画 ${items.length} 张`)) return;
  if (!stillOnIllustrationTarget(ctx(), target)) {
    toast('info', '回复已切换，未开始重画。');
    return;
  }
  await generateIllustrationForMessage(messageId, { redrawFloor: items });
}

function ensureMesExtraButton(mesEl: Element, mesId: number, show: boolean, action: 'bonus' | 'redraw'): void {
  const redraw = action === 'redraw';
  const cls = redraw ? REDRAW_BTN_CLS : BONUS_BTN_CLS;
  const title = redraw ? `整楼重画 · 第 #${mesId} 楼全部插图` : `抽取第 #${mesId} 楼番外特典盲盒`;
  const existing = mesEl.querySelector<HTMLElement>(`.${cls}`);
  if (!show) {
    existing?.remove();
    return;
  }
  const host = mesEl.querySelector('.extraMesButtons') ?? mesEl.querySelector('.mes_buttons');
  if (!host) return;
  if (existing) {
    existing.dataset.mesid = String(mesId);
    existing.title = title;
    existing.setAttribute('aria-label', existing.title);
    return;
  }
  const btn = document.createElement('div');
  btn.className = `mes_button ${cls} fa-solid ${redraw ? 'fa-images' : 'fa-gift'} interactable`;
  btn.tabIndex = 0;
  btn.dataset.mesid = String(mesId);
  btn.title = title;
  btn.setAttribute('aria-label', btn.title);
  btn.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    const id = Number(btn.dataset.mesid);
    if (!Number.isFinite(id) || id < 0) return;
    if (redraw) void redrawFloor(id);
    else openBonusBoxDialog(id, 'draw');
  });
  btn.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      e.stopPropagation();
      btn.click();
    }
  });
  host.insertBefore(btn, host.firstChild);
}

function clearMounts(mesText: Element): void {
  mesText.querySelectorAll(`.${MOUNT_CLS}`).forEach((el) => {
    render(null, el);
    el.remove();
  });
}

// 宿主的 updateMessageBlock 可以只换掉 .mes_text 内容，不另发 MESSAGE_UPDATED。
// 只监视已挂载的楼层；内部渲染不触发同步，整段被替换才补挂，不触发生图。
const releaseMounts = new WeakMap<Element, () => void>();
const HOST_EDITOR = '.mes_text #curEditTextarea, .mes_text textarea.edit_textarea';
function watchMounts(mesEl: Element): void {
  if (typeof MutationObserver === 'undefined') return;
  const hosts = Array.from(mesEl.querySelectorAll(`.${MOUNT_CLS}, .${STATUS_MOUNT_CLS}`));
  const observer = new MutationObserver(changes => {
    if (hosts.length) {
      if (hosts.every(host => mesEl.contains(host))) return;
    } else if (!changes.some(change => change.target instanceof Element &&
      (change.target.matches('.mes_text, .mes_block') || change.target.closest('.mes_text')))) return;
    if (mesEl.querySelector(HOST_EDITOR)) return;
    releaseMounts.get(mesEl)?.();
    const current = mesEl.getAttribute('mesid');
    if (mesEl.isConnected && current !== null) syncFloorsSoon(0, Number(current));
  });
  releaseMounts.set(mesEl, () => {
    observer.disconnect();
    releaseMounts.delete(mesEl);
    for (const host of hosts) {
      if (!mesEl.contains(host)) render(null, host);
    }
  });
  observer.observe(mesEl, { childList: true, subtree: true });
}

function syncSingleMessageDom(mesEl: Element, c: ReturnType<typeof ctx>, cfg: ReturnType<typeof getIllustConfig>): void {
  const rawId = mesEl.getAttribute('mesid');
  if (rawId === null) return;
  const mesId = Number(rawId);
  if (!Number.isFinite(mesId) || mesId < 0) return;

  const message = c.chat?.[mesId];
  if (mesEl.querySelector(HOST_EDITOR)) return;
  releaseMounts.get(mesEl)?.();
  if (!isStoryChatMessage(message)) {
    ensureMesButton(mesEl, mesId, false);
    ensureMesExtraButton(mesEl, mesId, false, 'bonus');
    ensureMesExtraButton(mesEl, mesId, false, 'redraw');
    clearMounts(mesEl);
    mesEl.querySelectorAll(`.${STATUS_MOUNT_CLS}`).forEach(el => { render(null, el); el.remove(); });
    return;
  }

  // 顶栏手动生图（🎨）与楼层 ⋯ 番外盲盒（🎁）均为主动触发入口，关闭三栏进入原生界面时同样保留。
  const floorButtons = cfg.enabled && chatToolEnabled('illust', true);
  ensureMesButton(mesEl, mesId, floorButtons);
  ensureMesExtraButton(mesEl, mesId, Boolean(floorButtons && !message.is_user && cfg.bonus?.showFloorBtn !== false), 'bonus');

  const mesText = mesEl.querySelector(':scope > .mes_block .mes_text') ?? mesEl.querySelector('.mes_text');
  if (!mesText) return;

  // 先清掉旧的状态条并临时移出插图挂载点，再按当前叶子段落精准挂载（包含「划线生图」的段落级原位状态条）
  mesEl.querySelectorAll(`.${STATUS_MOUNT_CLS}`).forEach((el) => {
    render(null, el);
    el.remove();
  });
  // 复用同楼同组的挂载根，避免生成别的图时重置正在微调的面板。
  const active = mesEl.ownerDocument.activeElement;
  const field = active && mesText.contains(active) && active.matches('textarea, input[type=text]') &&
    active.closest(`.${MOUNT_CLS}`) ? active as HTMLTextAreaElement | HTMLInputElement : null;
  const cursor = field && [field.selectionStart, field.selectionEnd, field.selectionDirection] as const;
  const reusable = new Map<string, HTMLElement>();
  mesText.querySelectorAll<HTMLElement>(`.${MOUNT_CLS}`).forEach(host => {
    const key = host.dataset.stmGroup;
    if (key && !reusable.has(key)) reusable.set(key, host);
    else render(null, host);
    host.remove();
  });
  const groupHost = (key: string) => {
    const host = reusable.get(key) ?? document.createElement('div');
    reusable.delete(key);
    host.dataset.stmGroup = key;
    host.className = `${MOUNT_CLS} stn-scope`;
    return host;
  };
  const releaseUnused = () => reusable.forEach(host => render(null, host));

  // 先清理旧挂载，再决定是否需要遍历正文。空楼仍要维护按钮和移除已失效的卡片。
  const hasStatus = Boolean(generatingFloors.value[mesId] || floorErrors.value[mesId]);
  const list = cfg.enabled ? readMessageIllustrations(message) : [];
  const drafts = cfg.enabled ? readStoryDrafts(message) : [];
  ensureMesExtraButton(mesEl, mesId, list.length > 0 && !generatingFloors.value[mesId], 'redraw');
  if (!hasStatus && !list.length && !drafts.length) {
    releaseUnused();
    // 正文被改写后挂载点可能暂时为零；撤销编辑也可能只更新 DOM 而没有宿主事件。
    if (cfg.enabled && resolveSwipeIllustrations(message, settings().thinkTags, true).length) watchMounts(mesEl);
    return;
  }

  const blocks = collectStoryParagraphBlocks(mesText);
  const segments = storySegments(blocks);
  const paraTexts = segments.map(s => s.text);

  // 1) 同步整楼加载中 / 报错状态条（单图重绘已在对应 IllustCard 底部原位渲染，不再跑到整楼末尾；划线生图直接挂在所选段落下方）
  if (hasStatus) {
    const statusHost = document.createElement('div');
    statusHost.className = `${STATUS_MOUNT_CLS} stn-scope`;
    const anchorHint = generatingFloorAnchors.value[mesId];
    const statusParaIdx = cfg.placement === 'inline' && anchorHint
      ? findBestParagraphIndex(paraTexts, anchorHint, { allowLooseKeywordMatch: true })
      : -1;
    if (statusParaIdx >= 0) {
      segments[statusParaIdx].lastNode.after(statusHost);
    } else if (mesText.parentElement) {
      mesText.after(statusHost);
    } else {
      mesText.appendChild(statusHost);
    }
    render(<FloorStatusBox messageId={mesId} />, statusHost);
  }

  // 2) 同步本楼层的所有插图卡片（支持轻小说式正文原句下方精准内嵌）
  if (!list.length && !drafts.length) {
    releaseUnused();
    watchMounts(mesEl);
    return;
  }

  // 聚合正文段落插图与当楼末尾的番外特典 3D 盲盒卡组
  // 有些宿主原地替换同一记录的 URL。给复用的组件传浅快照，防止 signals 将同引用误判为无变化。
  const snapshots = list.map(item => ({ ...item }));
  const storyItems = snapshots.filter((it) => !it.bonusMeta);
  const bonusItems = snapshots.filter((it) => Boolean(it.bonusMeta));

  const groupedByPara = new Map<number, MessageIllustration[]>();
  for (const item of storyItems) {
    const idx = cfg.placement === 'inline' ? findIllustrationParagraph(paraTexts, item) : -1;
    const arr = groupedByPara.get(idx) ?? [];
    arr.push(item);
    groupedByPara.set(idx, arr);
  }

  const draftsByPara = new Map<number, StoryDraft[]>();
  for (const draft of drafts) {
    const idx = cfg.placement === 'inline'
      ? findBestParagraphIndex(paraTexts, draft.plan.anchorText, { strict: true }) : -1;
    if (!groupedByPara.has(idx)) groupedByPara.set(idx, []);
    const group = draftsByPara.get(idx) ?? [];
    group.push(draft);
    draftsByPara.set(idx, group);
  }
  for (const [pIdx, items] of groupedByPara.entries()) {
    const host = groupHost(`story:${pIdx}`);
    if (pIdx >= 0) segments[pIdx].lastNode.after(host);
    else mountHostInStory(mesText, blocks, host);
    render(
      <>
        {items.map((it) => (
          <IllustCard key={it.id} messageId={mesId} item={it} />
        ))}
        {draftsByPara.get(pIdx)?.map(draft => (
          <StoryDraftCard key={draft.id} messageId={mesId} draft={draft} />
        ))}
      </>,
      host,
    );
  }

  if (bonusItems.length > 0) {
    // 宿主或画廊切换开合时，同步对齐首帧，不能等旧卡组的 useEffect 再切状态。
    const bonusHost = groupHost(bonusItems.some(it => it.bonusMeta?.unwrapped) ? 'bonus:open' : 'bonus:sealed');
    mountHostInStory(mesText, blocks, bonusHost);
    render(
      <BonusDeckStage
        messageId={mesId}
        items={bonusItems}
        renderCard={(it) => <IllustCard key={it.id} messageId={mesId} item={it} embeddedInBonusDeck />}
      />,
      bonusHost,
    );
  }
  releaseUnused();
  if (field?.isConnected && cursor && mesText.contains(field) && document.activeElement === document.body) {
    field.focus({ preventScroll: true });
    field.setSelectionRange(cursor[0], cursor[1], cursor[2] ?? undefined);
  }
  watchMounts(mesEl);
}

// 同一轮的状态、插图写回与宿主事件合并为一次 DOM 同步；未知范围或全局设置变更仍全量核对。
let syncTimer: ReturnType<typeof setTimeout> | null = null;
let syncAll = false;
let syncDeadline = 0;
const dirtyFloors = new Set<number>();
let chatArtEnabled = false;
function syncFloorsSoon(delay: number, id?: number): void {
  if (!chatArtEnabled) return;
  if (id === undefined || !Number.isSafeInteger(id) || id < 0) syncAll = true;
  else dirtyFloors.add(id);
  const deadline = Date.now() + delay;
  if (syncTimer) {
    // 定点更新不能把已排队的更早刷新一直往后推。显式全量同步仍尊重调用者延迟。
    if (id !== undefined && syncDeadline <= deadline) return;
    clearTimeout(syncTimer);
  }
  syncDeadline = deadline;
  syncTimer = setTimeout(() => {
    syncTimer = null;
    const selector = syncAll ? '#chat > .mes' : Array.from(dirtyFloors, i => `#chat > .mes[mesid="${i}"]`).join(',');
    syncAll = false;
    dirtyFloors.clear();
    const c = ctx();
    const cfg = getIllustConfig();
    document.querySelectorAll(selector).forEach(el => syncSingleMessageDom(el, c, cfg));
  }, delay);
}

export function syncAllChatIllustrationsSoon(delay = 20): void {
  syncFloorsSoon(delay);
}

function watchFloorState(state: typeof generatingFloors): void {
  let previous: Record<number, string> = {};
  state.subscribe(next => {
    const keys = new Set([...Object.keys(previous), ...Object.keys(next)]);
    for (const key of keys) {
      const id = Number(key);
      if (previous[id] !== next[id]) syncFloorsSoon(10, id);
    }
    previous = next;
  });
}

let installed = false;
export function installIllustChatIntegration(): void {
  if (installed) return;
  installed = true;

  // 宿主虚拟列表可能直接换楼，不发渲染事件。仅同步 DOM，不进入自动配图。
  const chat = document.getElementById('chat');
  if (chat && typeof MutationObserver !== 'undefined') {
    new MutationObserver(changes => {
      for (const change of changes) {
        for (const node of change.addedNodes) {
          if (!(node as Element).matches?.('.mes')) continue;
          const id = (node as Element).getAttribute('mesid');
          if (id !== null) syncFloorsSoon(10, Number(id));
        }
      }
    }).observe(chat, {childList:true});
  }

  let reconcileTimer: ReturnType<typeof setTimeout> | undefined;
  function scheduleReconciliation(delay: number) {
    clearTimeout(reconcileTimer);
    if (!chatArtEnabled) return;
    reconcileTimer = setTimeout(() => {
      if (chatArtEnabled && !document.hidden) void reconcileMissingChatIllustrations();
    }, delay);
  }
  function protectGallery() {
    clearTimeout(reconcileTimer);
    // Regenerate can pop the old reply before the first event. Protect it
    // even for disabled chat art, without walking the rest of that chat.
    const hasPictures = backfillChatGalleryArchiveFromCurrentChat(chatArtEnabled ? 'all' : 'tail');
    if (hasPictures) scheduleReconciliation(700);
  }
  function updateAvailability() {
    const enabled = chatToolEnabled('illust', true) || selectionToolEnabled('illust');
    if (chatArtEnabled === enabled) return;
    chatArtEnabled = enabled;
    if (enabled) { protectGallery(); syncAllChatIllustrationsSoon(); return; }
    clearTimeout(reconcileTimer);
    resetGalleryReconciliation();
    if (syncTimer) clearTimeout(syncTimer);
    syncTimer = null;
    dirtyFloors.clear();
    syncAll = false;
    for (const el of document.querySelectorAll('#chat > .mes')) {
      releaseMounts.get(el)?.();
      clearMounts(el);
      el.querySelectorAll(`.${STATUS_MOUNT_CLS}`).forEach(n => { render(null, n); n.remove(); });
      el.querySelectorAll(`.${BTN_CLS}, .${BONUS_BTN_CLS}, .${REDRAW_BTN_CLS}`).forEach(n => n.remove());
    }
  }
  getIllustConfig(); // Restore saved device preferences before checking availability.
  shellActive.subscribe(() => {
    updateAvailability();
    if (chatArtEnabled) syncAllChatIllustrationsSoon();
  });
  let lastTick = illustTick.peek();
  illustTick.subscribe(tick => {
    updateAvailability();
    const curCtx = lightboxContext.value;
    if (curCtx) {
      const msg = ctx().chat?.[curCtx.messageId];
      const alive = msg ? readMessageIllustrations(msg).find((x) => x.id === curCtx.illustId) : undefined;
      if (!alive) {
        lightboxIllust.value = null;
        lightboxContext.value = null;
      } else if (lightboxIllust.value !== alive) {
        lightboxIllust.value = alive;
      }
    }
    const floor = tick === lastTick + 1 ? writtenIllustFloor(tick) : undefined;
    if (floor !== null) syncFloorsSoon(15, floor);
    lastTick = tick;
  });
  watchFloorState(generatingFloors);
  watchFloorState(generatingFloorAnchors);
  watchFloorState(floorErrors);
  // 单图忙碌/失败由 IllustCard 自己订阅，不能因另一张图的进度重建整段会话。

  const bootCtx = ctx();
  const es = bootCtx.eventSource;
  const et = bootCtx.eventTypes ?? {};

  // 记录本轮真实对话生成生命周期（含开局基准楼层与快照）与已触发过自动生图的 (chatId, mesId, swipeId)，
  // 杜绝开局玩家消息尚未推入 chat[] 时渲染钩子误把上一轮旧 AI 楼层（如 #988）抢跑生图，同时兼容 TRT / Luker / 原版酒馆流式与非流式
  let activeAutoSession: LiveAutoIllustSession | null = null;
  // 停止后仍可能收到迟到的完成通知。保图只跟随原消息，直到下一轮开始。
  let continued: (LiveAutoIllustSession & { hadImages: boolean; images: Map<string, string> }) | null = null;
  const preserveContinued = () => {
    if (!continued) return false;
    const live = ctx();
    if (findLatestConversationalFloorIndex(live.chat) !== continued.preExistingTailIndex) return false;
    const msg = live.chat[continued.preExistingTailIndex];
    if (continued.chatScopeKey !== currentAutoChatScopeKey(live)) return false;
    if (msg !== continued.preExistingTailMsgRef) return true;
    // 无图时只让仍在进行的原续写进入自动配图校验。停止后不接受同楼迟到通知。
    if (!continued.images.size) return continued.hadImages || !activeAutoSession;
    reconcileContinuedIllustrations(msg, continued, settings().thinkTags);
    syncFloorsSoon(0, continued.preExistingTailIndex);
    return true;
  };
  let outfitJob: AbortController | undefined;
  let lastGenerationStoppedAt = 0;
  const autoTriggeredSwipeKeys = new Set<string>();
  let pendingAuto: {
    target: ReturnType<typeof captureIllustrationTarget>;
    stream: { isFinished: boolean; isStopped?: boolean } | null;
    cancelled: boolean;
    // Luker releases the send button before its final message listeners run.
    // The completed stream is not yet proof that the host has finished the reply.
    finalization?: { received: boolean; resume: () => void };
  } | null = null;
  const streamStopped = (sp: Any) => sp?.isStopped || sp?.abortController?.signal.aborted;
  let previousStoppedStream: object | null = null;
  let loadedLukerReply: Any;
  const resetAutoReply = (liveCtx: Any) => {
    // Astra 在 STARTED 之后才替换处理器。开局时已经中止的是上一轮的流。
    const sp = liveCtx.streamingProcessor;
    previousStoppedStream = streamStopped(sp) ? sp : null;
    pendingAuto = null;
    lastGenerationStoppedAt = 0;
  };
  const cancelAutoReply = (liveCtx: Any, floor: number) => {
    // 保留撤销标记，防止处理器清空后同楼的迟到通知被当成离线新回复。
    pendingAuto = { target: captureIllustrationTarget(liveCtx, floor), stream: null, cancelled: true };
    activeAutoSession = null;
  };

  const currentAutoChatScopeKey = (liveCtx: Any): string => {
    const cid = typeof liveCtx?.getCurrentChatId === 'function' ? String(liveCtx.getCurrentChatId() || '') : '';
    return cid || String(liveCtx?.chatId || liveCtx?.characterId || liveCtx?.groupId || 'chat');
  };

  const isHostStillGeneratingNow = (liveCtx: Any): boolean => {
    const sp = liveCtx?.streamingProcessor;
    if (sp && !sp.isFinished && !streamStopped(sp)) return true;
    if (typeof document !== 'undefined') {
      const stopEl = document.getElementById('mes_stop');
      if (stopEl && getComputedStyle(stopEl).display !== 'none') return true;
    }
    return false;
  };

  const syncSessionForIncomingUserTurn = () => {
    if (!activeAutoSession) return;
    const liveCtx = ctx();
    if (activeAutoSession.chatScopeKey !== currentAutoChatScopeKey(liveCtx)) return;
    const liveChat: Any[] = Array.isArray(liveCtx?.chat) ? liveCtx.chat : [];
    advanceAutoIllustSessionForChat(activeAutoSession, liveChat);
  };

  for (const k of ['CHAT_CHANGED', 'CHARACTER_MESSAGE_RENDERED', 'USER_MESSAGE_RENDERED', 'MESSAGE_UPDATED', 'MORE_MESSAGES_LOADED']) {
    if (et[k]) {
      es?.on(et[k], (arg1?: unknown, arg2?: unknown) => {
        if (k === 'CHAT_CHANGED' || k === 'MESSAGE_UPDATED') detachMovedIllustrationJobs();
        if (k === 'CHAT_CHANGED') {
          // 旧流的收信通知可能晚于切档。只拦截新档中已经存在的同号消息，允许新回复和重连补推。
          loadedLukerReply = pendingAuto?.finalization ? ctx().chat?.[pendingAuto.target.floor] : undefined;
          continued = null;
          activeAutoSession = null;
          outfitJob?.abort();
          resetAutoReply(ctx());
          autoTriggeredSwipeKeys.clear();
          resetGalleryReconciliation();
          protectGallery();
          illustTick.value++;
        }
        if (k === 'USER_MESSAGE_RENDERED') {
          syncSessionForIncomingUserTurn();
        }
        const id = typeof arg1 === 'number' || (typeof arg1 === 'string' && /^\d+$/.test(arg1)) ? Number(arg1) : undefined;
        syncFloorsSoon(30, k === 'CHAT_CHANGED' || k === 'MORE_MESSAGES_LOADED' ? undefined : id);
        if (k === 'CHARACTER_MESSAGE_RENDERED' && activeAutoSession !== null) {
          scheduleAutoIllustForReply(arg1, arg2, 'rendered');
        }
      });
    }
  }
  if (et.MESSAGE_SENT) {
    es?.on(et.MESSAGE_SENT, () => {
      syncSessionForIncomingUserTurn();
    });
  }
  if (et.MESSAGE_EDITED) {
    es?.on(et.MESSAGE_EDITED, (mesId: unknown) => {
      if (!pendingAuto || autoIllustMessageId(mesId) !== pendingAuto.target.floor) return;
      // 纯图片行变化仍属同一正文。保留撤销标记，拦住本轮迟到的完成通知。
      if (!stillOnIllustrationTarget(ctx(), pendingAuto.target)) {
        pendingAuto.cancelled = true;
        activeAutoSession = null;
      }
    });
  }
  if (!chatArtEnabled) protectGallery();

  if (et.MESSAGE_DELETED) {
    es?.on(et.MESSAGE_DELETED, () => {
      detachMovedIllustrationJobs();
      // 删除末尾后下一轮可能复用原楼号和 swipe；保留尚在聊天里的去重键。
      const length = ctx().chat?.length ?? 0;
      if (pendingAuto && pendingAuto.target.floor >= length) {
        pendingAuto.cancelled = true;
        activeAutoSession = null;
      }
      for (const key of autoTriggeredSwipeKeys) {
        if (Number(key.split('::').at(-2)) >= length) autoTriggeredSwipeKeys.delete(key);
      }
      pruneChatTimelineForCurrentFloors();
      backfillChatGalleryArchiveFromCurrentChat('tail');
      syncAllChatIllustrationsSoon(30);
    });
  }
  const mediaDeletedEvent = et.MEDIA_ATTACHMENT_DELETED || 'media_attachment_deleted';
  es?.on(mediaDeletedEvent, (deletedUrl: unknown) => {
    if (typeof deletedUrl === 'string' && deletedUrl.trim()) {
      const removed = pruneChatIllustrationsByImagePaths([deletedUrl]);
      if (removed > 0) syncAllChatIllustrationsSoon(0);
    }
  });

  // 右滑新 Roll (MESSAGE_SWIPED) 时：先把旧 Swipe 的插图锁回旧槽位，再立即清掉顶层 message.extra 并在 0ms 内移除旧 DOM，防止旧图被酒馆克隆进新回复
  if (et.MESSAGE_SWIPED) {
    es?.on(et.MESSAGE_SWIPED, (mesId: unknown, meta?: { pendingGeneration?: boolean; previousSwipeId?: number }) => {
      const id = typeof mesId === 'number' || (typeof mesId === 'string' && /^\d+$/.test(mesId)) ? Number(mesId) : NaN;
      if (Number.isSafeInteger(id) && id >= 0) {
        if (meta?.pendingGeneration) {
          continued = null;
          const liveCtx = ctx();
          resetAutoReply(liveCtx);
          const liveChat: Any[] = Array.isArray(liveCtx?.chat) ? liveCtx.chat : [];
          activeAutoSession = createLiveAutoIllustSession({
            chatScopeKey: currentAutoChatScopeKey(liveCtx),
            genType: 'swipe',
            chat: liveChat,
          });
        }
        if (continued?.preExistingTailIndex === id) preserveContinued();
        handleMessageSwipedOrRegenerated(id, {
          previousSwipeId: typeof meta?.previousSwipeId === 'number' ? meta.previousSwipeId : undefined,
          pendingGeneration: Boolean(meta?.pendingGeneration),
        });
      }
      syncFloorsSoon(0, id);
    });
  }

  // 点击「重新生成 (regenerate)」或「swipe 生成」启动瞬间：先确保本存档已有插图已归档进 chatMetadata（防酒馆 regenerate pop 消息后画廊丢图），再清理待生成槽位残留防旧图粘在新正文上
  // 只有正文请求能建立或取代自动配图会话。辅助请求可能与正文共用事件总线。
  const storyTypes = new Set(['normal', 'regenerate', 'swipe', 'continue', 'append', 'appendfinal']);
  const matchesReplyFloor = (chat: Any[], floor: number, raw: number) => {
    if (raw === floor) return true;
    if (!Number.isSafeInteger(raw) || raw < 0 || raw >= floor || floor >= chat.length) return false;
    // 偏小的编号若也明确指向历史 AI 回复，不能凭它替换预约正文。
    if (!chat[raw].is_user && !chat[raw].is_system && !chat[raw].extra?.isSmallSys) return false;
    // 部分宿主按可见消息编号。只在编号不符时核对前置系统消息数。
    let visible = floor;
    for (let i = 0; i < floor; i++) {
      if (chat[i].is_system || chat[i].extra?.isSmallSys) visible--;
    }
    return raw === visible;
  };
  const replyStream = (liveCtx: Any, floor: number) => {
    const sp = liveCtx.streamingProcessor;
    if (!sp || sp === previousStoppedStream) return null;
    if (sp.type && !storyTypes.has(String(sp.type).toLowerCase())) return null;
    if (sp.messageId != null && !matchesReplyFloor(liveCtx.chat, floor, autoIllustMessageId(sp.messageId))) return null;
    return sp;
  };
  if (et.GENERATION_STARTED) {
    es?.on(et.GENERATION_STARTED, (type: unknown, _opts: unknown, dryRun: unknown) => {
      if (dryRun) return;
      const genType = typeof type === 'string' ? type.trim().toLowerCase() : '';
      const liveCtx = ctx();
      const liveChat: Any[] = Array.isArray(liveCtx?.chat) ? liveCtx.chat : [];
      const scopeKey = currentAutoChatScopeKey(liveCtx);
      if (!genType || storyTypes.has(genType)) {
        resetAutoReply(liveCtx);
        activeAutoSession = createLiveAutoIllustSession({
          chatScopeKey: scopeKey,
          genType,
          chat: liveChat,
        });
        continued = null;
        if (['continue', 'append', 'appendfinal'].includes(activeAutoSession.genType)) {
          const tail = liveChat[activeAutoSession.preExistingTailIndex];
          const tags = settings().thinkTags;
          const visible = resolveSwipeIllustrations(tail, tags);
          continued = {
            ...activeAutoSession,
            // 隐藏的旧图只用来阻止重复下单，不能用它恢复图位。
            hadImages: visible.length > 0 || resolveSwipeIllustrations(tail, tags, true).length > 0,
            images: new Map(visible.map(item => [item.id, item.imageUrl])),
          };
        }
      }
      if (genType === 'regenerate' || genType === 'swipe') {
        const lastIdx = liveChat.length - 1;
        for (const k of [...autoTriggeredSwipeKeys]) {
          if (k.startsWith(`${scopeKey}::${Math.max(0, lastIdx)}::`)) {
            autoTriggeredSwipeKeys.delete(k);
          }
        }
        const lastMsg = lastIdx >= 0 ? liveChat[lastIdx] : null;
        if (lastMsg && !lastMsg.is_user) {
          const rawMes = typeof lastMsg.mes === 'string' ? lastMsg.mes.trim() : '';
          // 酒馆点击 Regenerate 时常在 GENERATION_STARTED 前先 pop 掉最后一条 AI 消息；此时 lastIdx 指向的是上一条已完结消息，绝不能误清上一楼的正文插图
          const isInPlacePlaceholder = !rawMes || rawMes === '...';
          if (genType === 'swipe' || isInPlacePlaceholder) {
            handleMessageSwipedOrRegenerated(lastIdx, {
              isRegenerate: genType === 'regenerate',
              pendingGeneration: true,
            });
          } else backfillChatGalleryArchiveFromCurrentChat('tail');
          syncFloorsSoon(0, lastIdx);
        }
      }
    });
  }

  if (et.GENERATION_STOPPED) {
    es?.on(et.GENERATION_STOPPED, () => {
      preserveContinued();
      outfitJob?.abort();
      const liveCtx = ctx();
      cancelAutoReply(liveCtx, pendingAuto?.target.floor ?? findLatestConversationalFloorIndex(liveCtx.chat));
      lastGenerationStoppedAt = Date.now();
      syncAllChatIllustrationsSoon(0);
    });
  }

  // 开启「AI 回复自动配图」或「番外特典盲盒自动掉落」时，每次回调实时读取最新 ctx().chat（禁止使用启动期快照），
  // 严格校验候选楼层属于本轮新落地的最新对话尾楼，等待流式输出完全结束后按 (chat, floor, swipe) 唯一去重触发一次生图
  function scheduleAutoIllustForReply(
    rawMesId: unknown,
    rawType: unknown,
    source: 'received' | 'rendered' | 'ended',
  ): void {
    const evtType = typeof rawType === 'string' ? rawType.trim().toLowerCase() : '';
    if (evtType && !storyTypes.has(evtType)) return;
    const keepImages = preserveContinued();
    if (Date.now() - lastGenerationStoppedAt < 1200) return;

    const cfg = getIllustConfig();
    // 原图跟随楼层，独立穿搭跟随每次有效续写。结束后不接同楼的重放通知。
    if (keepImages && (!activeAutoSession || !cfg.trackOutfits)) return;
    const wantAutoStory = Boolean(cfg.autoGenerate);
    const wantAutoBonus = Boolean(cfg.bonus && cfg.bonus.triggerMode !== 'off');
    if (!cfg.enabled || cfg.autoGeneratePaused || (!wantAutoStory && !wantAutoBonus && !cfg.trackOutfits)) {
      if (source === 'ended') activeAutoSession = null;
      return;
    }

    const liveCtx = ctx();
    const liveChat: Any[] = Array.isArray(liveCtx?.chat) ? liveCtx.chat : [];
    const scopeKey = currentAutoChatScopeKey(liveCtx);
    const id = resolveAutoIllustTargetFloor({
      chat: liveChat,
      rawMesId,
      source,
      session: activeAutoSession,
      currentChatScopeKey: scopeKey,
    });
    if (id === null) return;

    // onErrorStreaming 不发 STOPPED，仍会发出完整的结束、接收和渲染通知。
    const sp = replyStream(liveCtx, id);
    if (streamStopped(sp) && (!pendingAuto?.stream || pendingAuto.stream === sp)) {
      cancelAutoReply(liveCtx, id);
      return;
    }
    const isStillStreaming = Boolean(sp && !sp.isFinished);
    const m: Any = liveChat[id];
    if (!activeAutoSession && m === loadedLukerReply) return;
    const swipeId = typeof m?.swipe_id === 'number' ? m.swipe_id : 0;
    const runKey = `${scopeKey}::${id}::${swipeId}`;
    if (keepImages && m !== activeAutoSession?.preExistingTailMsgRef) return;
    if (!keepImages && autoTriggeredSwipeKeys.has(runKey)) return;
    if (!activeAutoSession && ['continue', 'append', 'appendfinal'].includes(evtType) &&
        resolveSwipeIllustrations(m, settings().thinkTags, true).length) {
      autoTriggeredSwipeKeys.add(runKey);
      return;
    }
    if (pendingAuto?.target.floor === id) {
      const { target, stream, cancelled, finalization } = pendingAuto;
      // 暂稿可能被宿主补过 Markdown 闭合符。仅同流的最终消息通知能确认非前缀终稿。
      if (cancelled || source === 'ended' || !stream || streamStopped(stream) ||
          (sp ? sp !== stream : !stream.isFinished)) return;
      const rawId = autoIllustMessageId(rawMesId);
      const confirmed = source === 'received' ? matchesReplyFloor(liveChat, id, rawId) : rawId === id;
      if (confirmed && stillOnIllustrationTarget(liveCtx, { ...target, text: m.mes })) {
        if (finalization) {
          // Luker awaits all MESSAGE_RECEIVED listeners (including reasoning
          // extraction) before CHARACTER_MESSAGE_RENDERED. A re-render alone
          // is not an acknowledgment of this reply, even at the same floor.
          if (source === 'received') {
            finalization.received = true;
            target.text = m.mes;
            return;
          }
          if (!finalization.received) return;
          target.text = m.mes;
          pendingAuto.stream = null;
          pendingAuto.finalization = undefined;
          finalization.resume();
        } else {
          target.text = m.mes;
          if (stream.isFinished) pendingAuto.stream = null;
        }
      }
      return;
    }
    // 流未结束时，仅 ENDED 可以新建预约。其他通知只能更新同流的已有预约。
    if (isStillStreaming && source !== 'ended') return;
    const target = captureIllustrationTarget(liveCtx, id);
    const session = activeAutoSession;
    // Luker captures GENERATION_ENDED from hideStopButton after stream.generate()
    // set isFinished, but before onFinishStreaming emits the final floor events.
    // Retain that stream identity instead of treating its provisional text as final.
    const awaitLukerFinal = Boolean((globalThis as Any).Luker && et.MESSAGE_RECEIVED && et.CHARACTER_MESSAGE_RENDERED &&
      session && sp?.isFinished);
    const pending: NonNullable<typeof pendingAuto> = {
      target, stream: session && (isStillStreaming || awaitLukerFinal) ? sp : null, cancelled: false,
    };
    pendingAuto = pending;

    // 多个完成通知共用同一份目标快照。延迟重试不能换绑新消息、其他会话或用户编辑过的正文。
    const attempt = (retryDepth = 0) => {
      if (pendingAuto !== pending || pending.cancelled) return;
      if (streamStopped(sp)) {
        cancelAutoReply(ctx(), id);
        return;
      }
      pendingAuto = null;
      if (activeAutoSession !== session || Date.now() - lastGenerationStoppedAt < 1200) return;
      const nowCtx = ctx();
      if (isStillStreaming && nowCtx.streamingProcessor && nowCtx.streamingProcessor !== sp &&
          (!sp.isFinished || replyStream(nowCtx, id))) return;
      if (isHostStillGeneratingNow(nowCtx)) {
        if (retryDepth < 40 && session) {
          pendingAuto = pending;
          setTimeout(() => attempt(retryDepth + 1), 580);
        }
        return;
      }
      // ENDED 可能先于最后一段流式正文。只允许原流的同一楼层、同一分支追加文本。
      if (!stillOnIllustrationTarget(nowCtx, target)) {
        const text = nowCtx.chat?.[id]?.mes;
        if (!pending.stream ||
            typeof text !== 'string' || typeof target.text !== 'string' ||
            !stripBaiBaiImageLines(text).startsWith(stripBaiBaiImageLines(target.text)) ||
            !stillOnIllustrationTarget(nowCtx, { ...target, text })) return;
        target.text = text;
      }

      const nowCfg = getIllustConfig();
      const nowWantStory = Boolean(nowCfg.autoGenerate);
      const nowWantBonus = Boolean(nowCfg.bonus && nowCfg.bonus.triggerMode !== 'off');
      if (!nowCfg.enabled || nowCfg.autoGeneratePaused || (!nowWantStory && !nowWantBonus && !nowCfg.trackOutfits)) return;

      const nowChat: Any[] = Array.isArray(nowCtx?.chat) ? nowCtx.chat : [];
      const nowScopeKey = currentAutoChatScopeKey(nowCtx);
      const verifiedId = resolveAutoIllustTargetFloor({
        chat: nowChat,
        rawMesId: id,
        source,
        session: activeAutoSession,
        currentChatScopeKey: nowScopeKey,
      });
      if (verifiedId === null || verifiedId !== id) return;

      const liveMsg: Any = nowChat[id];
      if (!isAiStoryChatMessage(liveMsg)) return;
      const nowSwipeId = typeof liveMsg?.swipe_id === 'number' ? liveMsg.swipe_id : 0;
      const nowKey = `${nowScopeKey}::${id}::${nowSwipeId}`;
      if (!keepImages && autoTriggeredSwipeKeys.has(nowKey)) return;

      const existingStoryIllusts = readMessageIllustrations(liveMsg).filter((it) => !it.bonusMeta);
      const hasStory = existingStoryIllusts.length > 0 || readStoryDrafts(liveMsg).length > 0;
      if (hasStory && nowWantStory && !nowWantBonus && !nowCfg.trackOutfits) {
        autoTriggeredSwipeKeys.add(nowKey);
        activeAutoSession = null;
        return;
      }

      const errGuard = isErroredOrRateLimitedFloorMessage(liveMsg, settings().thinkTags);
      if (errGuard.blocked) {
        console.info(`[StarPort] 主楼 #${id} 检测到 429 或报错输出（${errGuard.reason ?? 'error'}），跳过自动生图`);
        activeAutoSession = null;
        return;
      }

      autoTriggeredSwipeKeys.add(nowKey);
      activeAutoSession = null;

      void (async () => {
        if (nowCfg.trackOutfits) {
          outfitJob?.abort();
          const job = outfitJob = new AbortController();
          try { await trackReplyOutfits(target, job.signal); }
          catch (err) { if (!job.signal.aborted) toast('warning','穿搭分析失败 · ' + err); }
          if (job.signal.aborted || !stillOnIllustrationTarget(ctx(),target)) return;
          const latest = getIllustConfig();
          if (!latest.enabled || latest.autoGeneratePaused || (!latest.autoGenerate && !nowWantBonus)) return;
          if (latest.autoGenerate !== nowWantStory || latest.bonus?.triggerMode !== nowCfg.bonus?.triggerMode) return;
        }
        if (keepImages) return;
        const bonusCfg = normalizeBonusSettings(nowCfg.bonus);
        const triggerBonusNow = shouldTriggerAutoBonusOnFloor(bonusCfg);
        const activeMode = normalizeDirectorPresets(nowCfg.directorPresets).activeModeId;
        const canSameRound =
          Boolean(nowCfg.autoGenerate) && !hasStory &&
          triggerBonusNow &&
          bonusCfg.apiMode === 'same_round' &&
          activeMode !== 'comic';

        if (canSameRound) {
          const rolled = drawRandomBonusThemes(bonusCfg, { count: bonusCfg.drawCount });
          await generateIllustrationForMessage(id, {
            isAutoTrigger: true,
            sameRoundBonusThemes: rolled.length > 0 ? rolled : undefined,
          });
          return;
        }

        if (nowCfg.autoGenerate && !hasStory) {
          if (floorGenerationSignal(id)) return;
          const job = generateIllustrationForMessage(id, { isAutoTrigger: true });
          const storySignal = floorGenerationSignal(id);
          await job;
          if (storySignal?.aborted) return;
        }
        const afterCfg = getIllustConfig();
        if (
          stillOnIllustrationTarget(ctx(), target) &&
          afterCfg.enabled && afterCfg.bonus?.triggerMode !== 'off' &&
          !afterCfg.autoGeneratePaused &&
          Date.now() - lastGenerationStoppedAt >= 1200 &&
          triggerBonusNow
        ) {
          await generateBonusBlindBoxForMessage(id, { isAutoBonus: true });
        }
      })();
    };
    if (awaitLukerFinal) {
      // No wait timer or polling while host finalization is outstanding. The
      // authoritative events resume the existing deduped dispatch exactly once.
      pending.finalization = {
        received: source === 'received' && matchesReplyFloor(liveChat, id, autoIllustMessageId(rawMesId)),
        resume: () => setTimeout(() => attempt(), 260),
      };
    } else setTimeout(() => attempt(), 260);
  }

  es?.on('astra_offline_reply', (message: Any) => {
    const chat = ctx().chat;
    if (message.extra?.astraOffline && chat.at(-1) === message) {
      scheduleAutoIllustForReply(chat.length - 1, 'normal', 'received');
    }
  });

  if (et.MESSAGE_RECEIVED) {
    es?.on(et.MESSAGE_RECEIVED, (mesId: unknown, type: unknown) => {
      scheduleAutoIllustForReply(mesId, type, 'received');
    });
  }

  if (et.GENERATION_ENDED) {
    es?.on(et.GENERATION_ENDED, (chatLen?: unknown) => {
      if (!activeAutoSession) return;
      scheduleAutoIllustForReply(chatLen, undefined, 'ended');
    });
  }

  // 支持外部插件主动派发批量删图事件，并在切回页面或初始进入存档时静默核对磁盘文件是否已被移除
  if (typeof window !== 'undefined') {
    const onExternalDeleted = (ev: Event) => {
      const detail = (ev as CustomEvent<{ paths?: unknown; url?: unknown }>).detail;
      const list: string[] = [];
      if (Array.isArray(detail?.paths)) {
        for (const p of detail.paths) if (typeof p === 'string' && p.trim()) list.push(p);
      }
      if (typeof detail?.url === 'string' && detail.url.trim()) list.push(detail.url);
      if (list.length) {
        const removed = pruneChatIllustrationsByImagePaths(list);
        if (removed > 0) syncAllChatIllustrationsSoon(0);
      }
    };
    window.addEventListener('starmap:images-deleted', onExternalDeleted);
    window.addEventListener('bai-discord-gallery:images-deleted', onExternalDeleted);
  }
  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') scheduleReconciliation(500);
      else clearTimeout(reconcileTimer);
    });
  }

  syncAllChatIllustrationsSoon(80);
}
