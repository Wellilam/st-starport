import { beforeEach, describe, expect, it, vi } from 'vitest';

const host = vi.hoisted(() => ({
  chatId: 'A', avatar: 'one.png', chat: [] as Record<string, unknown>[],
  saveChat: vi.fn(), addOneMessage: vi.fn(), updateMessageBlock: vi.fn(),
  toast: vi.fn(), memo: vi.fn(), request: vi.fn(),
  selectedPreset: '主预设A',
  presetRegexMap: {} as Record<string, Record<string, unknown>[]>,
  hydratedPresets: new Set<string>(['主预设A']),
  ensurePresetHydrated: vi.fn(async (name: string) => {
    host.hydratedPresets.add(name);
    return {};
  }),
  theaterSettings: {
    includeWorldbook: false, includeChat: false, includeMvuState: false,
    autoSaveToNotebook: true, stream: true, drawMode: 'adhoc',
  } as Record<string, unknown>,
  globalRegex: [] as Record<string, unknown>[],
  powerUserSettings: {} as Record<string, unknown>,
  getPresetManager: () => ({
    getSelectedPresetName: () => host.selectedPreset,
    ensurePresetHydrated: host.ensurePresetHydrated,
    readPresetExtensionField: ({ name, path }: { name?: string; path: string }) => {
      const target = name || host.selectedPreset;
      if (path !== 'regex_scripts') return null;
      if (!host.hydratedPresets.has(target)) return null;
      return host.presetRegexMap[target] ?? [];
    },
    getCompletionPresetByName: (name: string) => (
      host.hydratedPresets.has(name)
        ? { extensions: { regex_scripts: host.presetRegexMap[name] ?? [] } }
        : { _summary: true }
    ),
  }),
}));
vi.mock('../st/st', () => ({
  ctx: () => host, currentCharacter: () => ({ avatar: host.avatar, name: '测试' }),
  settings: () => ({ theater: host.theaterSettings }),
  toast: host.toast,
}));
vi.mock('../st/personas', () => ({ currentPersona: () => '' }));
vi.mock('../st/saveFile', () => ({}));
vi.mock('../core/requestAudit', () => ({ startRequestAudit: () => ({ complete: vi.fn() }) }));
vi.mock('./notebook', () => ({ upsertMemo: host.memo }));
vi.mock('./studio/apiVault', () => ({
  ensureApiVaultLoaded: async () => {}, subApiAuth: async () => ({}),
  getLoadedStChatPresetName: () => host.selectedPreset,
  requestChatViaStProxy: host.request, requestChatViaStPreset: host.request,
}));
vi.mock('./illust/engine', () => ({ resolveSubApiEndpoint: () => ({ model: 'test' }) }));
vi.mock('./cards/cards', () => ({ globalRegexScripts: () => host.globalRegex }));
vi.mock('./studio/personaWeaver', () => ({}));
vi.mock('./vars/vars', () => ({}));

import {
  clearTheaterRecentDrafts, collectTheaterContext, continueTheaterGeneration, generateTheater,
  getChatPromptRegexStatus, getLinkedPresetRegexStatus, getTheaterConfig, hydrateTheaterPreset, injectTheaterIntoChat,
  renderTheaterContent, resetTheaterRegexRuntimeState, stopTheaterGeneration,
  theaterBusy, theaterOutput, theaterRecentDrafts, theaterSurfaceVisible,
} from './theater';

beforeEach(() => {
  vi.clearAllMocks();
  host.chatId = 'A';
  host.avatar = 'one.png';
  host.selectedPreset = '主预设A';
  host.presetRegexMap = {};
  host.hydratedPresets = new Set(['主预设A']);
  host.globalRegex = [];
  host.powerUserSettings = {};
  host.theaterSettings = {
    includeWorldbook: false, includeChat: false, includeMvuState: false,
    autoSaveToNotebook: true, stream: true, drawMode: 'adhoc',
  };
  host.chat = [{ mes: '原文', swipes: ['原文'], swipe_id: 0, swipe_info: [{}] }];
  theaterSurfaceVisible.value = true;
  resetTheaterRegexRuntimeState();
  clearTheaterRecentDrafts();
});

describe('小剧场存档归属', () => {
  it.each(['append-last', 'add-swipe', 'new-message'] as const)('宿主拒绝 %s 时恢复聊天并保留面板', async mode => {
    const before = structuredClone(host.chat);
    host.saveChat.mockResolvedValueOnce(false);
    expect(await injectTheaterIntoChat('新剧场', mode)).toBe(false);
    expect(host.chat).toStrictEqual(before);
    expect(host.addOneMessage).not.toHaveBeenCalled();
    expect(host.updateMessageBlock).not.toHaveBeenCalled();
    expect(host.toast.mock.calls.map(c => c[0])).toEqual(['error']);
  });

  it('兼容保存成功返回 void，追加后正文和当前回复同步', async () => {
    host.saveChat.mockResolvedValueOnce(undefined);
    expect(await injectTheaterIntoChat('内容', 'append-last')).toBe(true);
    expect(host.chat[0]).toMatchObject({ mes: '原文\n\n内容', swipes: ['原文\n\n内容'] });
    expect(host.updateMessageBlock).toHaveBeenCalledOnce();
  });

  it('同角色另一档和同名角色都不能把原档暂存带入续写', async () => {
    host.request.mockResolvedValueOnce('第一段').mockResolvedValueOnce('第二段');
    await generateTheater('测试');
    host.chatId = 'B';
    expect(await continueTheaterGeneration()).toBe('');
    host.chatId = 'A';
    host.avatar = 'two.png';
    expect(await continueTheaterGeneration()).toBe('');
    expect(host.request).toHaveBeenCalledOnce();
    host.avatar = 'one.png';
    expect(await continueTheaterGeneration()).toContain('第二段');
    expect(theaterRecentDrafts.value).toHaveLength(1);
  });

  it('请求返回时已切卡，不写到新角色手账', async () => {
    host.request.mockImplementationOnce(async () => { host.avatar = 'two.png'; return '旧档结果'; });
    expect(await generateTheater('测试')).toBe('');
    expect(host.memo).not.toHaveBeenCalled();
    expect(theaterOutput.value).toBe('');
  });

  it('停止后旧请求迟到，不覆盖新稿或解除新请求的忙状态', async () => {
    let resolveOld!: (s: string) => void;
    let resolveNew!: (s: string) => void;
    host.request.mockImplementationOnce(({ onStreamText }) => {
      onStreamText('旧稿');
      return new Promise<string>(r => { resolveOld = r; });
    }).mockImplementationOnce(({ onStreamText }) => {
      onStreamText('新稿');
      return new Promise<string>(r => { resolveNew = r; });
    });
    const first = generateTheater('第一轮');
    await vi.waitFor(() => expect(theaterOutput.value).toBe('旧稿'));
    stopTheaterGeneration();
    const second = generateTheater('第二轮');
    await vi.waitFor(() => expect(theaterOutput.value).toBe('新稿'));
    resolveOld('迟到');
    await first;
    expect(theaterBusy.value).toBe(true);
    expect(theaterOutput.value).toBe('新稿');
    resolveNew('新稿完成');
    await second;
    expect(theaterRecentDrafts.value.map(d => [d.status, d.content])).toEqual([['done', '新稿完成'], ['stopped', '旧稿']]);
  });
});

describe('小剧场预设正则水合与思考清理', () => {
  it('主预设与小剧场预设不同时，水合后严格应用小剧场预设的正则而不是主预设', async () => {
    host.selectedPreset = '主预设A';
    host.presetRegexMap = {
      主预设A: [{
        scriptName: 'A专属',
        findRegex: '/<tag>([\\s\\S]*?)<\\/tag>/g',
        replaceString: '<div class="from-a">$1</div>',
        markdownOnly: true,
        promptOnly: false,
        placement: [2],
        disabled: false,
      }],
      打工喵预设B: [{
        scriptName: 'B专属',
        findRegex: '/<tag>([\\s\\S]*?)<\\/tag>/g',
        replaceString: '<div class="from-b">$1</div>',
        markdownOnly: true,
        promptOnly: false,
        placement: [2],
        disabled: false,
      }],
    };
    host.theaterSettings = {
      ...host.theaterSettings,
      presetMode: 'named-preset',
      presetName: '打工喵预设B',
      applyRegexInRender: true,
      renderUseStPresetRegex: true,
      hideThinkingInRender: true,
    };

    const cfg = getTheaterConfig();
    // 初始未水合：不会误用主预设 A
    const before = renderTheaterContent('<tag>内容</tag>', cfg);
    expect(before.matchedRegexNames).toEqual([]);
    expect(before.html).not.toContain('from-a');

    // 等待惰性预设水合完成
    await hydrateTheaterPreset('打工喵预设B');
    expect(host.ensurePresetHydrated).toHaveBeenCalledWith('打工喵预设B');

    const status = getLinkedPresetRegexStatus(cfg);
    expect(status).toMatchObject({ presetName: '打工喵预设B', isDedicatedPreset: true, activeDisplayCount: 1 });

    const after = renderTheaterContent('<tag>内容</tag>', cfg);
    expect(after.matchedRegexNames).toEqual(['B专属']);
    expect(after.html).toContain('from-b');
    expect(after.html).not.toContain('from-a');
  });

  it('跨预设读取聊天记录时保留 CoT 清理并拦截主预设整楼清空和私有包裹标签', async () => {
    host.selectedPreset = '主预设A';
    host.chat = [
      { is_user: true, is_system: false, name: '小橘', mes: '今晚想吃什么？' },
      { is_user: false, is_system: false, name: '林深', mes: '<cot_a>思考中</cot_a>我们去吃关东煮吧。' },
    ];
    host.presetRegexMap = {
      主预设A: [
        { scriptName: '不发历史用户输入', findRegex: '^([\\s\\S]*)$', replaceString: '', promptOnly: true, placement: [1], minDepth: 1 },
        { scriptName: '包裹最新输入', findRegex: '/^([\\s\\S]*)$/', replaceString: '<a_only>$1</a_only>', promptOnly: true, placement: [1] },
        { scriptName: '清理A思考', findRegex: '/<cot_a>[\\s\\S]*?<\\/cot_a>/g', replaceString: '', promptOnly: true, placement: [2] },
      ],
      打工喵预设B: [],
    };
    host.hydratedPresets.add('打工喵预设B');
    host.theaterSettings = {
      ...host.theaterSettings,
      presetMode: 'named-preset',
      presetName: '打工喵预设B',
      includeChat: true,
      chatLimit: 6,
      applyStPromptRegexToChat: true,
    };

    const promptStatus = getChatPromptRegexStatus(getTheaterConfig());
    expect(promptStatus).toMatchObject({ mainPresetName: '主预设A', mainPromptCount: 1, totalPromptCount: 1 });

    const snap = await collectTheaterContext(getTheaterConfig());
    expect(snap.recentMessages).toHaveLength(2);
    expect(snap.recentMessages[0].text).toBe('今晚想吃什么？');
    expect(snap.recentMessages[0].text).not.toContain('<a_only>');
    expect(snap.recentMessages[1].text).toBe('我们去吃关东煮吧。');
  });

  it('hideThinkingInRender 优先保留预设自定义折叠美化，无预设规则时自动隐藏残留思考', () => {
    const sample = '<thinking>内部推演</thinking>\n\n小剧场正式正文。';
    // 默认开启兜底隐藏
    const hidden = renderTheaterContent(sample, getTheaterConfig());
    expect(hidden.thinkingHidden).toBe(true);
    expect(hidden.transformedText).toBe('小剧场正式正文。');

    // 关闭开关时保留原文
    host.theaterSettings = { ...host.theaterSettings, hideThinkingInRender: false };
    const kept = renderTheaterContent(sample, getTheaterConfig());
    expect(kept.thinkingHidden).toBe(false);
    expect(kept.transformedText).toContain('<thinking>内部推演</thinking>');

    // 预设自带 CoT 折叠美化时优先执行预设正则
    host.presetRegexMap = {
      主预设A: [{
        scriptName: '折叠思考',
        findRegex: '/<thinking>([\\s\\S]*?)<\\/thinking>/g',
        replaceString: '<details><summary>思考</summary>$1</details>',
        markdownOnly: true,
        promptOnly: false,
        placement: [2],
        disabled: false,
      }],
    };
    host.theaterSettings = {
      ...host.theaterSettings,
      presetMode: 'current-preset',
      renderUseStPresetRegex: true,
      hideThinkingInRender: true,
    };
    const folded = renderTheaterContent(sample, getTheaterConfig());
    expect(folded.matchedRegexNames).toEqual(['折叠思考']);
    expect(folded.thinkingHidden).toBe(false);
    expect(folded.html).toContain('<details><summary>思考</summary>内部推演</details>');
  });

  it('全局或自定义 HTML 美化卡片不会被专用预设的去假思维链正则误删', () => {
    const calendarScript = {
      scriptName: '【日程表】卡片美化',
      findRegex: '/<calendar_widget>([\\s\\S]*?)<\\/calendar_widget>/',
      replaceString: '<!DOCTYPE html><html><head><style>body{margin:0;}</style></head><body><div class="calendar-card">$1</div></body></html>',
      markdownOnly: true,
      promptOnly: false,
      placement: [2],
      disabled: false,
    };
    const fakeCotRule = {
      scriptName: '【打工喵】去假思维链',
      findRegex: '/^[\\s\\S]*?(?=<content>)/',
      replaceString: '',
      markdownOnly: true,
      promptOnly: false,
      placement: [2],
      disabled: false,
    };
    const sample = [
      '</details>',
      '<summary>**✰诗绪里行程**</summary>',
      '<calendar_widget>',
      'Date: 8/27|周五',
      'Event: character|行政楼身份信息核验|去核验|09:00|行政楼|整理手套',
      '</calendar_widget>',
      '</details>',
      '',
      '<content>',
      '「时间：4023年08月24日周四 | 20:34」',
      '你那卷着浴巾的手指还来不及完全扯上。',
    ].join('\n');

    host.presetRegexMap = {
      主预设A: [],
      打工喵预设B: [fakeCotRule],
    };
    host.hydratedPresets.add('打工喵预设B');

    // 场景 1：卡片规则在全局正则 + 去假思维链在专用预设正则
    host.globalRegex = [calendarScript];
    host.theaterSettings = {
      ...host.theaterSettings,
      presetMode: 'named-preset',
      presetName: '打工喵预设B',
      applyRegexInRender: true,
      renderUseStGlobalRegex: true,
      renderUseStPresetRegex: true,
      hideThinkingInRender: true,
      regexRules: [],
    };
    const resGlobal = renderTheaterContent(sample, getTheaterConfig());
    expect(resGlobal.isHtml).toBe(true);
    expect(resGlobal.matchedRegexNames).toEqual(['【日程表】卡片美化', '【打工喵】去假思维链']);
    expect(resGlobal.html).toContain('calendar-card');
    expect(resGlobal.html).toContain('行政楼身份信息核验');
    expect(resGlobal.html).not.toContain('✰诗绪里行程');
    expect(resGlobal.html).toContain('你那卷着浴巾的手指还来不及完全扯上。');

    // 场景 2：卡片规则放在小剧场自定义正则（cfg.regexRules）+ 去假思维链在专用预设正则
    host.globalRegex = [];
    host.theaterSettings = {
      ...host.theaterSettings,
      renderUseStGlobalRegex: false,
      regexRules: [{
        id: 'calendar_custom',
        name: '【日程表】卡片美化',
        findRegex: calendarScript.findRegex,
        replaceString: calendarScript.replaceString,
        trimStrings: [],
        enabled: true,
        substituteRegex: 0,
      }],
    };
    const resCustom = renderTheaterContent(sample, getTheaterConfig());
    expect(resCustom.isHtml).toBe(true);
    expect(resCustom.matchedRegexNames).toEqual(['【日程表】卡片美化', '【打工喵】去假思维链']);
    expect(resCustom.html).toContain('calendar-card');
    expect(resCustom.html).toContain('行政楼身份信息核验');
    expect(resCustom.html).not.toContain('✰诗绪里行程');
    expect(resCustom.html).toContain('你那卷着浴巾的手指还来不及完全扯上。');
  });

  it('全局或预设同组内去假思维链排在 HTML 美化卡片之前时，仍优先渲染并保护卡片', () => {
    const widgetRule = {
      scriptName: '日程卡片美化',
      findRegex: '/<calendar_widget>([\\s\\S]*?)<\\/calendar_widget>/',
      replaceString: '<!DOCTYPE html><html><head><style>body{margin:0;}</style></head><body><div class="calendar-card">$1</div></body></html>',
      markdownOnly: true,
      promptOnly: false,
      placement: [2],
      disabled: false,
    };
    const stripBeforeThinkingRule = {
      scriptName: '去假思维链',
      findRegex: '/^[\\s\\S]*?<\\/thinking>/',
      replaceString: '',
      markdownOnly: true,
      promptOnly: false,
      placement: [2],
      disabled: false,
    };
    const cardBeforeThinkingSample = [
      '<details>',
      '<summary>行程</summary>',
      '<calendar_widget>',
      'Date: 8/27|周五',
      'Event: character|日程示例|整理材料|09:00|会议室|准备记录',
      '</calendar_widget>',
      '</details>',
      '',
      '<thinking>',
      '内部推演',
      '</thinking>',
      '',
      '<content>',
      '正式正文',
    ].join('\n');
    const normalOrderSample = [
      '<thinking>',
      '内部推演',
      '</thinking>',
      '',
      '<details>',
      '<summary>行程</summary>',
      '<calendar_widget>',
      'Date: 8/27|周五',
      'Event: character|日程示例|整理材料|09:00|会议室|准备记录',
      '</calendar_widget>',
      '</details>',
      '',
      '<content>',
      '正式正文',
    ].join('\n');

    // 场景 1：同组全局正则，去假思维链排在卡片正则之前（卡片在 </thinking> 之前）
    host.globalRegex = [stripBeforeThinkingRule, widgetRule];
    host.presetRegexMap = { 主预设A: [], 专用预设B: [] };
    host.hydratedPresets.add('专用预设B');
    host.theaterSettings = {
      ...host.theaterSettings,
      presetMode: 'named-preset',
      presetName: '专用预设B',
      applyRegexInRender: true,
      renderUseStGlobalRegex: true,
      renderUseStPresetRegex: false,
      hideThinkingInRender: true,
      regexRules: [],
    };
    const resGlobalSameGroup = renderTheaterContent(cardBeforeThinkingSample, getTheaterConfig());
    expect(resGlobalSameGroup.isHtml).toBe(true);
    expect(resGlobalSameGroup.matchedRegexNames).toEqual(['日程卡片美化', '去假思维链']);
    expect(resGlobalSameGroup.html).toContain('calendar-card');
    expect(resGlobalSameGroup.html).toContain('日程示例');
    expect(resGlobalSameGroup.html).not.toContain('内部推演');
    expect(resGlobalSameGroup.html).not.toContain('<summary>行程</summary>');
    expect(resGlobalSameGroup.html).toContain('正式正文');

    // 场景 2：同组预设正则，去假思维链排在卡片正则之前（卡片在 </thinking> 之前）
    host.globalRegex = [];
    host.presetRegexMap = { 主预设A: [], 专用预设B: [stripBeforeThinkingRule, widgetRule] };
    host.theaterSettings = {
      ...host.theaterSettings,
      renderUseStGlobalRegex: false,
      renderUseStPresetRegex: true,
    };
    const resPresetSameGroup = renderTheaterContent(cardBeforeThinkingSample, getTheaterConfig());
    expect(resPresetSameGroup.isHtml).toBe(true);
    expect(resPresetSameGroup.matchedRegexNames).toEqual(['日程卡片美化', '去假思维链']);
    expect(resPresetSameGroup.html).toContain('calendar-card');
    expect(resPresetSameGroup.html).toContain('日程示例');
    expect(resPresetSameGroup.html).not.toContain('内部推演');
    expect(resPresetSameGroup.html).not.toContain('<summary>行程</summary>');
    expect(resPresetSameGroup.html).toContain('正式正文');

    // 场景 3：正常顺序（</thinking> 在卡片之前），同组规则同样正常工作
    const resNormalOrder = renderTheaterContent(normalOrderSample, getTheaterConfig());
    expect(resNormalOrder.isHtml).toBe(true);
    expect(resNormalOrder.matchedRegexNames).toEqual(['日程卡片美化', '去假思维链']);
    expect(resNormalOrder.html).toContain('calendar-card');
    expect(resNormalOrder.html).toContain('日程示例');
    expect(resNormalOrder.html).not.toContain('内部推演');
    expect(resNormalOrder.html).toContain('正式正文');
  });
});
