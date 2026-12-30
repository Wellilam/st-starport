import { describe, expect, it } from 'vitest';
import {
  buildStarMemInjectionPrompts, collectStarMemVectorDocs, createDefaultStarMemConfig,
  createEmptyStarMemArchive, filterStarMemVectorDocsForScene, strictStarMemView,
  type StarMemArchive, type StarMemTimelineEvent,
} from './starmem';
import { runStarMemHybridAlgoRecall } from './starmemAlgoRecall';

const question = '当初青雀交给船工的暗号是什么？';
const scene = { mainCharName: '林岚', userName: '旅人' };

function event(id: string, floor: number, summary: string, cues?: string[]): StarMemTimelineEvent {
  return { id, floor, summary, location: '码头', present: ['林岚'], time: '', cause: '', effect: '', cues };
}

function story(key = 'arc') {
  const a = createEmptyStarMemArchive(key, '林岚');
  a.stage.present = ['林岚'];
  a.stage.updatedFloor = a.lastRecordedFloor = 620;
  a.characters.沈霜 = {
    name: '沈霜', aliases: ['青雀'], identity: '', currentMood: '', attitudeToUser: '', unresolvedMind: '',
    recentAnswered: [], relations: {}, memories: [], updatedFloor: 510,
  };
  a.timeline = [
    event('open', 5, '沈霜把刻有缺口的铜片放进旧柜，叮嘱等到落潮才取。'),
    event('lead', 306, '青雀把暗号交给了船工，等人来取旧柜里的东西。'),
    event('noise', 386, '林岚和观测员约好灯塔的轮值暗号。'),
    ...Array.from({ length: 48 }, (_, i) =>
      event('bg' + i, 30 + Math.round(i * 585 / 48), '林岚在码头校对潮汐表第' + i + '页')),
  ].sort((x, y) => x.floor - y.floor);
  return a;
}

function input(archive: StarMemArchive, currentInput = question) {
  const docs = filterStarMemVectorDocsForScene(archive, collectStarMemVectorDocs(archive),
    { ...scene, latestUserInput: currentInput });
  return { archive, docs, currentInput, excludeNames: [scene.userName], topK: 2 };
}

describe('星忆本地混合召回 · 追问意图与实际额度', () => {
  const history = '青雀历次交给船工的暗号分别是什么？';
  const recall = (latestUserInput: string, vectorRecallTopK: number, expandHistory = true, strictPov = false) => {
    const a = story();
    a.timeline[0].present = ['沈霜'];
    return buildStarMemInjectionPrompts(a, {
      ...scene, latestUserInput, latestChatFloor: 620,
      config: { ...createDefaultStarMemConfig(), vectorRecallTopK, expandHistory, strictPov },
    });
  };

  it.each([6, 12, 20, 23, 24, 25, 30])('额度 %i 下，复盘保留旧事，关闭扩展或限制视角时不补回', k => {
    const result = recall(history, k);
    expect(result.semanticInjectedKeys).toContain('tl:open');
    expect(result.recallPrompt).toContain('铜片');
    expect(result.recallPrompt).toContain('同一件事只计一次');
    for (const other of [recall(history, k, false), recall(history, k, true, true)]) {
      expect(other.semanticInjectedKeys).not.toContain('tl:open');
      expect(other.recallPrompt).not.toContain('铜片');
    }
  });

  it.each([
    '青雀交给船工的暗号是什么？',
    '明天青雀要给船工发几次暗号？',
    '不要回顾青雀历次交给船工的暗号。',
    '青雀和船工现在的暗号分别是什么？',
  ])('普通问题仍须匹配主题：%s', q => {
    for (const k of [23, 24]) {
      const result = recall(q, k);
      expect(result.semanticInjectedKeys).not.toContain('tl:open');
      expect(result.recallPrompt).not.toMatch(/铜片|同一件事只计一次/);
    }
  });

  it('到顶仍能承接回忆，零额度不注入', () => {
    const q = '你现在还记得青雀交给船工的暗号吗？';
    expect(recall(q, 24).semanticInjectedKeys).toEqual(recall(q, 23).semanticInjectedKeys);
    expect(recall(q, 24).recallPrompt).toContain('铜片');
    expect(recall(q, 0).semanticInjectedKeys ?? []).toEqual([]);
  });

  it('有足量直接命中时，扩容与固定两条路径都遵守原额度', () => {
    const a = story();
    for (let i = 0; i < 36; i++) {
      a.timeline.push(event('hist' + i, 10 + i * 9, '青雀在渡口把暗号交给船工，代号' + i));
    }
    a.timeline.sort((x, y) => x.floor - y.floor);
    for (const [vectorRecallTopK, limit] of [[6, 12], [12, 24], [20, 24], [23, 24], [24, 24], [25, 25], [30, 30]]) {
      for (const expandHistory of [true, false]) {
        const result = buildStarMemInjectionPrompts(a, {
          ...scene, latestUserInput: history, latestChatFloor: 620,
          config: { ...createDefaultStarMemConfig(), vectorRecallTopK, expandHistory },
        });
        expect(result.semanticInjectedKeys).toHaveLength(expandHistory ? limit : vectorRecallTopK);
      }
    }
  });

  it.each([true, false])('亲历复盘在相同额度下不依赖本地算法补齐，在场=%s', onStage => {
    const a = story();
    if (onStage) a.stage.present.push('沈霜');
    a.characters.沈霜.memories = Array.from({ length: 16 }, (_, i) => ({
      id: 'm' + i, floor: 10 + i * 15, summary: '', detail: (i < 6 ? '仓库钥匙交接记录' : '潮汐表页码') + i,
    }));
    for (const semanticScores of [undefined, new Map([['mem:沈霜:m0', 0.99]])]) {
      const build = (vectorRecallTopK: number, expandHistory = true, latestUserInput = '沈霜的仓库钥匙交接过几次？请逐次回顾。') => buildStarMemInjectionPrompts(a, {
        ...scene, latestUserInput, semanticScores,
        config: { ...createDefaultStarMemConfig(), maxMemoriesPerChar: 5, algoRecallEnabled: false, vectorRecallTopK, expandHistory },
      });
      const before = build(23);
      expect(before.recallPrompt.match(/仓库钥匙交接记录/g)).toHaveLength(onStage ? 5 : 4);
      for (const k of [24, 25, 30]) {
        const result = build(k);
        expect(result.recallPrompt).toBe(before.recallPrompt);
        expect(result.coverage).toBeUndefined();
      }
      expect(build(24, false).recallPrompt).toEqual(build(23, false).recallPrompt);
      expect(build(24, false).recallPrompt).not.toBe(before.recallPrompt);
      const future = '明天沈霜的仓库钥匙交接几次？';
      expect(build(23, true, future).recallPrompt).toBe(build(24, false, future).recallPrompt);
    }
  });

  it('到顶复盘保留经核验的原文，普通检索仍允许宿主压缩重复正文', () => {
    const a = story();
    const raw = [{ docKey: 'raw:5:0', kind: 'raw' as const, owner: '林岚', floor: 5, hash: 1,
      text: '[#5 林岚] 纸条上记录了轮换使用的暗号。', presentAtTime: ['林岚'] }];
    const build = (vectorRecallTopK: number, latestUserInput: string) => buildStarMemInjectionPrompts(a, {
      ...scene, latestUserInput, semanticDocs: raw, currentRawDocs: raw, semanticScores: new Map([['raw:5:0', 1]]),
      config: { ...createDefaultStarMemConfig(), vectorRecallTopK, expandHistory: true, vectorIndexRawText: true },
    });
    for (const k of [23, 24, 30]) {
      const result = build(k, history);
      expect(result.recallPrompt).toContain('纸条上记录');
      expect(result.coverage).toBeUndefined();
      expect(build(k, '现在的暗号是什么？').coverage).toHaveLength(1);
    }
  });
});

describe('星忆本地混合召回 · 远距剧情与完整联想词', () => {
  it('在两条额度内保留直接命中，再经别名和同一物件接回 301 楼前的旧档', () => {
    const a = story();
    const result = runStarMemHybridAlgoRecall(input(a));
    expect(result.hits.slice(0, 2).map(h => h.docKey)).toEqual(['tl:lead', 'tl:open']);
    expect(result.hits[1].channels).toContain('弧线');
    const built = buildStarMemInjectionPrompts(a, {
      ...scene, latestUserInput: question, latestChatFloor: 620,
      config: { ...createDefaultStarMemConfig(), vectorRecallTopK: 2 },
    });
    expect(built.recallPrompt.split('\n').filter(line => line.startsWith('- '))).toEqual([
      expect.stringContaining('铜片'), expect.stringContaining('交给了船工'),
    ]);
  });

  it.each(['青雀是刚刚首航的渡轮。', '沈霜等人逛街。'])('同名或仅共享虚词不串线：%s', summary => {
    const a = story();
    a.timeline[0].summary = summary;
    const hits = runStarMemHybridAlgoRecall(input(a)).hits;
    expect(hits.find(h => h.docKey === 'tl:open')!.channels).not.toContain('弧线');
  });

  it.each([
    ['青雀', '青雀号渡轮的船员把维修工具放进旧柜。'],
    ['沈霜', '沈霜剧场的职员把维修工具放进旧柜。'],
    ['青雀', '沈霜剧场的职员把维修工具放进旧柜。'],
  ])('物名含人物称呼且共享旧柜也不挤掉轮值暗号：%s / %s', (name, summary) => {
    const a = story();
    a.timeline[0].summary = summary;
    a.timeline.find(e => e.id === 'noise')!.summary = '林岚和船工约好灯塔的轮值暗号。';
    const latestUserInput = question.replace('青雀', name);
    const hits = runStarMemHybridAlgoRecall(input(a, latestUserInput)).hits;
    expect(hits.find(h => h.docKey === 'tl:open')!.channels).not.toContain('弧线');
    const built = buildStarMemInjectionPrompts(a, {
      ...scene, latestUserInput, latestChatFloor: 620,
      config: { ...createDefaultStarMemConfig(), vectorRecallTopK: 2 },
    });
    expect(built.semanticInjectedKeys).toEqual(['tl:lead', 'tl:noise']);
    expect(built.recallPrompt).toContain('轮值暗号');
    expect(built.recallPrompt).not.toContain('维修工具');
  });

  it('同一别名独立指人时仍能接回远处旧事', () => {
    const a = story();
    a.timeline[0].summary = a.timeline[0].summary.replace('沈霜', '青雀');
    const result = runStarMemHybridAlgoRecall(input(a));
    expect(result.hits[1].docKey).toBe('tl:open');
    expect(result.hits[1].channels).toContain('弧线');
  });

  it('联想词里的同名片段不能充当第二条剧情线索', () => {
    const a = story();
    a.timeline[0].summary = '青雀是刚刚首航的渡轮。';
    for (const ev of a.timeline.filter(e => ['open', 'lead'].includes(e.id))) ev.cues = ['青雀传闻'];
    const hits = runStarMemHybridAlgoRecall(input(a)).hits;
    expect(hits.find(h => h.docKey === 'tl:open')!.channels).not.toContain('弧线');
  });

  it.each(['青雀', '白鸽'])('只排除实际有歧义的称呼，另一人也叫%s', alias => {
    const a = story(alias);
    a.characters.沈霜.aliases = ['青雀', '白鸽'];
    a.characters.楚非 = { ...a.characters.沈霜, name: '楚非', aliases: [alias] };
    const hits = runStarMemHybridAlgoRecall(input(a)).hits;
    expect(hits[0].docKey).toBe('tl:lead');
    expect(hits.find(h => h.docKey === 'tl:open')!.channels.includes('弧线')).toBe(alias !== '青雀');
  });

  it.each(['林岚', '北港'])('仅共享常驻主角或地名和物件不跨线：%s', name => {
    const a = story(name);
    for (const ev of a.timeline.filter(e => ['open', 'lead'].includes(e.id))) {
      ev.summary = ev.summary.replace(/沈霜|青雀/, name);
      ev.location = '北港';
    }
    const result = runStarMemHybridAlgoRecall(input(a, question.replace('青雀', name)));
    expect(result.hits[0].docKey).toBe('tl:lead');
    expect(result.hits.some(h => h.channels.includes('弧线'))).toBe(false);
  });

  it('前文能承接短问，但不能代替本轮点名，换题和寒暄不带回旧线', () => {
    const a = story();
    const recentTurns = [{ role: 'user' as const, text: '青雀交给船工的暗号呢？' }];
    const follow = runStarMemHybridAlgoRecall({ ...input(a, '后来呢？'), recentTurns });
    expect(follow.hits[0].docKey).toBe('tl:lead');
    expect(follow.hits.some(h => h.channels.includes('弧线'))).toBe(false);
    const change = runStarMemHybridAlgoRecall({ ...input(a, '换个话题，林岚的轮值暗号呢？'), recentTurns });
    expect(change.hits[0].docKey).toBe('tl:noise');
    expect(change.scores.has('tl:open')).toBe(false);
    expect(runStarMemHybridAlgoRecall({ ...input(a, '嗯嗯，早安'), recentTurns }).scores.size).toBe(0);
  });

  it('同楼伏笔图边、相邻楼与远距线索只取最强证据，倒序不会把加分传第二跳', () => {
    const a = story();
    const scores = [5, 6, 50].map(updatedFloor => {
      a.threads = [{ id: 'hook', title: '潮时', progress: '青雀交给船工一张纸条', status: 'active', startedFloor: 3, updatedFloor }];
      const opts = input(a);
      const result = runStarMemHybridAlgoRecall(opts);
      const reversed = runStarMemHybridAlgoRecall({ ...opts, docs: [...opts.docs].reverse() });
      expect(reversed.scores).toEqual(result.scores);
      const open = result.hits.find(h => h.docKey === 'tl:open')!;
      expect(open.channels.includes('事件关联')).toBe(updatedFloor === 5);
      expect(open.channels.filter(c => c === '弧线')).toHaveLength(1);
      return open.finalScore;
    });
    expect(new Set(scores).size).toBe(1);
  });

  it('完整联想词不受其他概念稀释，片段和缺失标签不享受同等待遇', () => {
    const a = story();
    const exact = event('exact', 4, '林岚把信纸藏在船底。', ['密信']);
    a.timeline.push(exact, event('other', 611, '林岚将另一封信件转交给货运站。', ['录音']));
    const query = '林岚，那封密信呢？';
    const single = runStarMemHybridAlgoRecall(input(a, query)).hits[0];
    exact.cues = ['密信', '包扎', '背叛', '暗杀', '委托'];
    const full = runStarMemHybridAlgoRecall(input(a, query)).hits[0];
    expect(full.docKey).toBe('tl:exact');
    expect(full.conceptScore).toBe(single.conceptScore);
    exact.cues[0] = '暗汐密信';
    const partial = runStarMemHybridAlgoRecall(input(a, query)).hits.find(h => h.docKey === 'tl:exact')!;
    expect(partial.conceptScore).toBeLessThan(full.conceptScore);
    delete exact.cues;
    expect(runStarMemHybridAlgoRecall(input(a, query)).hits[0].docKey).toBe('tl:other');
  });

  it('只读当前档可见候选，严格视角不从完整档案补回伏笔、隐藏线索或离场者亲历', () => {
    const a = story('林岚-A');
    a.timeline[0].present = ['沈霜'];
    a.timeline[0].cues = ['暗号'];
    a.threads.push({ id: 'hook', title: '潮时', progress: '青雀把暗号藏在旧柜', status: 'active', startedFloor: 3, updatedFloor: 7 });
    a.characters.楚非 = { ...a.characters.沈霜, name: '楚非', aliases: [],
      memories: [{ id: 'hidden', floor: 2, summary: '', detail: '沈霜把暗号放进旧柜' }] };
    const full = input(a);
    expect(collectStarMemVectorDocs(a).some(d => d.docKey === 'mem:楚非:hidden')).toBe(true);
    expect(full.docs.some(d => d.docKey === 'mem:楚非:hidden')).toBe(false);
    const before = structuredClone(full);
    const initial = runStarMemHybridAlgoRecall(full);
    expect(initial.scores.has('mem:楚非:hidden')).toBe(false);
    expect(initial.scores.has('th:hook')).toBe(true);
    const visible = input(strictStarMemView(a, scene));
    const strict = runStarMemHybridAlgoRecall({ ...visible, archive: a });
    expect(strict.scores.has('tl:open')).toBe(false);
    expect(strict.scores.has('th:hook')).toBe(false);
    const built = buildStarMemInjectionPrompts(a, {
      ...scene, latestUserInput: question, latestChatFloor: 620,
      config: { ...createDefaultStarMemConfig(), strictPov: true },
    });
    expect(built.recallPrompt).toContain('交给了船工');
    expect(built.recallPrompt).not.toMatch(/铜片|潮时|暗号放进旧柜/);
    for (const key of ['林岚-B', '顾舟-A']) {
      const other = story(key);
      other.cardName = key.split('-')[0];
      other.timeline[0].summary = '沈霜独自出航。';
      expect(runStarMemHybridAlgoRecall(input(other)).hits[1].docKey).not.toBe('tl:open');
    }
    expect(runStarMemHybridAlgoRecall(full).scores).toEqual(initial.scores);
    expect(full).toEqual(before);
  });
});
