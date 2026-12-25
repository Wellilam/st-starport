import { ILLUST_WIDE_FIT_OPTIONS } from '../core/illust';
import type { IllustWideFitMode } from '../st/st';
import { updateIllustConfig } from '../tools/illust/engine';

export function IllustWideFitSelect({ value }: { value?: IllustWideFitMode }) {
  return <select class="text_pole stn-select" value={value ?? 'compact'}
    onChange={e => updateIllustConfig({ wideFitMode: e.currentTarget.value as IllustWideFitMode })}>
    {ILLUST_WIDE_FIT_OPTIONS.map(opt => <option key={opt.id} value={opt.id}>{opt.label}</option>)}
  </select>;
}
