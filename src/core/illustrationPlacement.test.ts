import { expect, it } from 'vitest';
import {
  applySwipeIllustrationsToMessage, findIllustrationParagraph, illustrationHint,
  collectAllMessageIllustrations, hasGallerySlots, pruneDeletedImageKeysFromMessage, removeIllustrationFromMessageEverywhere,
  resolveSwipeIllustrations, type MessageIllustration,
} from './illust';

const anchor = '她在窗前拆开了来自北方的红色信封';
const before = '他把茶壶搁在桌上。';
const after = '院外的风铃响起来。';
const rewritten = '姑娘倚着玻璃撕开朱砂色的家书。';
const picture = { id: 'pic', imageUrl: 'a.png', plan: { anchorText: anchor, captionZh: '窗前红色信封' } } as MessageIllustration;

it('保存和重挂插图时省去全部版本的参考图，保留提示词、成品位置和原输入', () => {
  const ref = 'data:image/png;base64,' + 'A'.repeat(4 * 1024 * 1024);
  const assembled = { ...picture.assembled, fullPrompt: 'portrait', refImages: [{name:'A', imageUrl:ref}] };
  const version = { ...picture, imageUrl: 'user/images/test/a.png', assembled };
  const item = { ...version, versions: [version] };
  const msg = { mes: anchor };
  applySwipeIllustrationsToMessage(msg, [item]);
  const raw = JSON.stringify(msg);
  expect(raw.length).toBeLessThan(4096);
  expect(raw).not.toContain('refImages');
  const stored = resolveSwipeIllustrations(JSON.parse(raw))[0];
  expect(stored.versions?.[0].assembled.fullPrompt).toBe('portrait');
  expect(stored.imageUrl).toBe(version.imageUrl);
  expect(item.versions[0].assembled.refImages[0].imageUrl.length).toBe(ref.length);
});

it('画廊能找出只剩在其他回复历史中的旧图，按 ID 删除时保留其他图和其他插件字段', () => {
  const old = { ...picture, imageUrl: 'data:image/png;base64,AAAA' };
  const keep = { ...picture, id: 'keep' };
  const msg = { swipe_id: 0, swipe_info: [{}, {extra: {starmap_illust_history: [old, keep], other: 1}}] };
  expect(hasGallerySlots(msg)).toBe(true);
  expect(collectAllMessageIllustrations(msg).map(x => x.item.id)).toEqual(['pic', 'keep']);
  expect(removeIllustrationFromMessageEverywhere(msg, { illustId:'pic' }).removedUrls).toEqual([old.imageUrl]);
  expect(msg.swipe_info[1].extra).toEqual({starmap_illust_history: [keep], other: 1});
});

it('清理失效路径同时处理回复历史和顶层镜像，只计一次', () => {
  const imageUrl = 'user/images/test/deleted.png';
  const extra = {starmap_illust_history: [{ ...picture, imageUrl }]};
  const msg = { swipe_id: 0, extra, swipe_info: [{extra: structuredClone(extra)}] };
  expect(pruneDeletedImageKeysFromMessage(msg, new Set([imageUrl]))).toBe(1);
  expect(hasGallerySlots(msg)).toBe(false);
  expect(JSON.stringify(msg)).not.toContain('deleted.png');
});

it('同一张卡的历史版本顺序不同时，按路径删除指定版本，保留同下标的其他成品', () => {
  const other = { ...picture, imageUrl: 'b.png' };
  const item = { ...other, versions:[picture, other] };
  const msg = { extra:{starmap_illust:[item]}, swipe_info:[{extra:{starmap_illust_history:[{...item,versions:[other,picture]}]}}] };
  expect(removeIllustrationFromMessageEverywhere(msg,{illustId:'pic::v0',imageUrl:'a.png'}).removedUrls).toEqual(['a.png']);
  expect(msg.swipe_info[0].extra.starmap_illust_history[0].versions).toEqual([other]);
  expect(JSON.stringify(msg)).not.toContain('a.png');
});

it.each([
  ['新增段落', ['夜幕降临', before, anchor, after], 2],
  ['前文重复', ['梦里，' + anchor, before, anchor, after], 2],
  ['原句移到前文，原位置整段改写', [anchor, before, rewritten, after], 2],
  ['完全重复', [anchor, before, anchor, after], 2],
  ['删除原段', [before, after], -1],
  ['仅两个双字词相同', ['她在舞台中央看见一条红色裙子。'], -1],
  ['前后文保留，整段重写', [before, rewritten, after], 1],
] as const)('%s', (_, lines, expected) => {
  const msg = { mes: [before, anchor, after].join('\n') };
  applySwipeIllustrationsToMessage(msg, [picture]);
  msg.mes = lines.join('\n');
  const list = resolveSwipeIllustrations(msg);
  expect(list.length).toBe(expected < 0 ? 0 : 1);
  if (list.length) expect(findIllustrationParagraph([...lines], list[0])).toBe(expected);
});

it('仅剩一侧上下文时保留原槽，其他图保存后仍能人工定位', () => {
  const msg = { mes: [before, anchor].join('\n'), swipe_id: 0 };
  applySwipeIllustrationsToMessage(msg, [picture]);
  const lines = [before, rewritten];
  msg.mes = lines.join('\n');
  expect(resolveSwipeIllustrations(msg)).toEqual([]);
  applySwipeIllustrationsToMessage(msg, [{ ...picture, id: 'other', plan: { ...picture.plan, anchorText: before } }]);
  const slots = resolveSwipeIllustrations(msg, [], true);
  expect(slots.map(x => x.id)).toEqual(['other', 'pic']);
  slots[1].placementHint = illustrationHint(lines, 1);
  applySwipeIllustrationsToMessage(msg, slots);
  expect(findIllustrationParagraph(lines, resolveSwipeIllustrations(msg)[1])).toBe(1);
  msg.swipe_id = 1;
  expect(resolveSwipeIllustrations(msg, [], true)).toEqual([]);
});

it('热读后原地调整锚点、相邻段落、Swipe 或正文均立即重新判定', () => {
  const msg = { mes: [before, anchor, after].join('\n'), swipe_id: 0 };
  applySwipeIllustrationsToMessage(msg, [{ ...picture, plan: { ...picture.plan } }]);
  const pic = resolveSwipeIllustrations(msg)[0];
  expect(pic.placementHint).toBeDefined();
  expect(resolveSwipeIllustrations(msg)[0]).toBe(pic);
  const hint = pic.placementHint!;
  const prev = hint.before;
  hint.text = '完全不同的文本';
  hint.before = '';
  expect(resolveSwipeIllustrations(msg)).toHaveLength(1);
  pic.plan.anchorText = '荒漠里只有孤独的骆驼';
  expect(resolveSwipeIllustrations(msg)).toHaveLength(0);
  expect(resolveSwipeIllustrations(msg, [], true)).toEqual([pic]);
  hint.before = prev;
  expect(resolveSwipeIllustrations(msg)).toHaveLength(1);
  msg.mes = '车站的人群渐渐散去。';
  expect(resolveSwipeIllustrations(msg)).toHaveLength(0);
  msg.mes = [before, anchor, after].join('\n');
  expect(resolveSwipeIllustrations(msg)).toHaveLength(1);
  msg.swipe_id = 1;
  expect(resolveSwipeIllustrations(msg)).toHaveLength(0);
});

it('手动移图的目标段消失后不跳回原锚点', () => {
  const msg = { mes: [anchor, before, after].join('\n') };
  applySwipeIllustrationsToMessage(msg, [{ ...picture, placementHint: illustrationHint([anchor, before, after], 2) }]);
  msg.mes = [anchor, before, rewritten].join('\n');
  expect(resolveSwipeIllustrations(msg)).toEqual([]);
});
