import { ILLUST_EXTRA_KEY, ILLUST_EXTRA_SWIPE_KEY, stripBaiBaiImageLines, type DirectorScenePlan } from '../../core/illust';
import { fingerprintApiKey } from '../../core/oaiImageProxy';
import type { Any } from '../../st/st';

// No gallery entry until there is an image. Never persist a provider config, raw
// error, attachment or request body. A pending job after a reload is ambiguous.
export interface StoryDraft {
  id: string;
  number: number;
  swipe: number;
  story: string;
  plan: DirectorScenePlan;
  negative?: string;
  state: 'pending' | 'failed' | 'check' | 'download' | 'unsaved' | 'ready';
  reason?: string;
  seed?: number;
  styleId?: string;
  last?: { backend: string; model: string; width: number; height: number; steps: number; negative: string };
}

const KEY = 'starmap_illust_drafts';

function storyKey(message: Any): string {
  return fingerprintApiKey(stripBaiBaiImageLines(String(message?.mes ?? '')));
}

export function newStoryDraft(message: Any, plan: DirectorScenePlan, index: number, negative?: string): StoryDraft {
  return {
    id: 'draft_' + Date.now().toString(36) + '_' + index + '_' + Math.random().toString(36).slice(2),
    number: index + 1, swipe: message.swipe_id ?? 0, story: storyKey(message),
    plan: structuredClone(plan), negative, state: 'ready',
  };
}

function swipeDrafts(message: Any): StoryDraft[] {
  const swipe = message?.swipe_id ?? 0;
  const raw = message?.swipe_info?.[swipe]?.extra?.[KEY] ?? message?.extra?.[KEY];
  if (!Array.isArray(raw) || !raw.length) return [];
  return raw.filter((d): d is StoryDraft => d && typeof d.id === 'string' &&
    d.swipe === swipe && typeof d.story === 'string' && !!d.story &&
    typeof d.plan?.anchorText === 'string' && typeof d.plan.sceneTags === 'string' &&
    (!d.plan.presentCharacters || (Array.isArray(d.plan.presentCharacters) &&
      d.plan.presentCharacters.every((p: Any) => typeof p?.name === 'string'))));
}

export function readStoryDrafts(message: Any): StoryDraft[] {
  const drafts = swipeDrafts(message);
  if (!drafts.length) return [];
  const story = storyKey(message);
  return drafts.filter(d => d.story === story);
}

export function writeStoryDrafts(message: Any, drafts: StoryDraft[]): void {
  const swipe = message.swipe_id ?? 0;
  // Editing a reply hides its earlier drafts. Replace only this revision's list.
  const story = storyKey(message);
  const saved = [...swipeDrafts(message).filter(d => d.story !== story), ...drafts];
  // ST can replace message.extra when switching replies. Give the original
  // reply its own copy even if this is its first illustration.
  if (saved.length) {
    if (!Array.isArray(message.swipe_info)) message.swipe_info = [];
    if (message.swipe_info[swipe] == null) {
      // resolveSwipeIllustrations reads a legacy top-level image only while
      // swipe zero has no slot. Preserve that exact fallback when creating it.
      const top = message.extra;
      const legacy = swipe === 0 && message.swipe_info[0] === undefined &&
        (top?.[ILLUST_EXTRA_SWIPE_KEY] === undefined || top[ILLUST_EXTRA_SWIPE_KEY] === 0) &&
        Array.isArray(top?.[ILLUST_EXTRA_KEY]) ? top[ILLUST_EXTRA_KEY] : undefined;
      message.swipe_info[swipe] = { extra: legacy ? { [ILLUST_EXTRA_KEY]: legacy } : {} };
    }
  }
  const slot = message.swipe_info?.[swipe];
  const extras = [message.extra ??= {}];
  if (slot) extras.push(slot.extra ??= {});
  for (const extra of extras) {
    if (saved.length) extra[KEY] = saved;
    else delete extra[KEY];
  }
}

export function needsOrderCheck(draft: StoryDraft): boolean {
  return ['pending', 'check', 'download'].includes(draft.state);
}
