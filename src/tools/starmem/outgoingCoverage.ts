import type { AssembledStarMemInjection } from '../../core/starmem';
import { estimateTokens } from '../../core/text';
import type { Any } from '../../st/st';

// 只有宿主裁剪后的请求能证明正文还在。保留亲历者、楼号与知情限制，只替换完整重复的正文。
export function coveredRecall(built: AssembledStarMemInjection, history: Any[], outgoing: Any[]) {
  if (!built.coverage?.length || !built.recallPrompt) return;
  const slots = outgoing.filter(m => m?.role === 'system' && typeof m.content === 'string' &&
    (m.content.includes(built.recallPrompt) || m.content.includes(built.dynamicPrompt)));
  if (slots.length !== 1) return;
  const slot = slots[0];
  const combined = slot.content.includes(built.dynamicPrompt);
  const block = combined ? built.dynamicPrompt : built.recallPrompt;
  if (slot.content.indexOf(block) !== slot.content.lastIndexOf(block)) return;
  let { recallPrompt, dynamicPrompt } = built;
  const ref = '见该楼正文';
  for (const { floor, line, body } of built.coverage) {
    const source = history[floor];
    if (!source || source.is_system || source.extra?.isSmallSys || source.role === 'tool' ||
        typeof source.mes !== 'string' || !source.mes.includes(body) || estimateTokens(body) <= estimateTokens(ref)) continue;
    if (history.some((m,i) => i !== floor && m?.mes === source.mes)) continue;
    const role = source.is_user ? 'user' : 'assistant';
    const matches = outgoing.filter(m => m !== slot && m?.role === role && !m.tool_calls && !m.example &&
      (!m.name || m.name === source.name) && m.content === source.mes);
    if (matches.length !== 1 || [recallPrompt, dynamicPrompt].some(p =>
      !p.includes(line) || p.indexOf(line) !== p.lastIndexOf(line))) continue;
    const short = line.slice(0, -body.length) + ref;
    recallPrompt = recallPrompt.replace(line, () => short);
    dynamicPrompt = dynamicPrompt.replace(line, () => short);
  }
  if (recallPrompt === built.recallPrompt) return;
  const content = slot.content.replace(block, () => combined ? dynamicPrompt : recallPrompt);
  return { slot, content, recallPrompt, dynamicPrompt,
    recallTokens: estimateTokens(recallPrompt), dynamicTokens: estimateTokens(dynamicPrompt) };
}
