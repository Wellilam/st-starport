import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { applySwipeIllustrationsToMessage, findIllustrationParagraph, resolveSwipeIllustrations, type MessageIllustration, defaultBonusSettings, defaultIllustConfig } from '../../core/illust';
import { settings } from '../../st/st';

// 使用真实事件绑定、目标校验和图片操作。这里没有可渲染的楼层，不加载记录面板。
vi.mock('../../ui/GenerationRecord', () => ({}));
const generate = vi.hoisted(() => vi.fn(async () => null));
const bonus = vi.hoisted(() => vi.fn(async () => null));
const track = vi.hoisted(() => vi.fn(async () => undefined));
vi.mock('./engine', async importOriginal => ({
  ...await importOriginal<typeof import('./engine')>(),
  generateIllustrationForMessage: generate,
  generateBonusBlindBoxForMessage: bonus,
  trackReplyOutfits: track,
}));

type Handler = (...args: unknown[]) => void;
const story = '白鸽飞过潮湿的街道。松林在细雨里静静地摇晃。';
const reply = (mes = story, is_user = false) => ({ mes, is_user, swipe_id: 0, extra: {} });
const events = new Map<string, Handler[]>();
const emit = (name: string, ...args: unknown[]) => events.get(name)?.forEach(fn => fn(...args));
const room = {
  chat: [reply('继续', true)], chatId: 'sample::room', chatMetadata: {}, extensionSettings: {},
  characterId: 1,
  streamingProcessor: null as null | {
    isFinished: boolean; isStopped?: boolean; abortController?: AbortController; messageId?: number; type?: string;
  },
  eventTypes: new Proxy({}, { get: (_, key) => key }),
  eventSource: { on: (key: string, handler: Handler) => events.set(key, [...(events.get(key) ?? []), handler]) },
};
let busy = false;
let observeChat: MutationCallback;
const chatRoot = {};
const scan = vi.fn(()=>[]);
const tick = (ms: number) => vi.advanceTimersByTimeAsync(ms);
const start = () => {
  emit('GENERATION_STARTED', 'normal', {}, false);
  room.chat.push(reply());
  emit('MESSAGE_RECEIVED', 1, 'normal');
  emit('CHARACTER_MESSAGE_RENDERED', 1, 'normal');
  emit('GENERATION_ENDED', 2);
};

beforeEach(async () => {
  vi.useFakeTimers();
  vi.resetModules();
  events.clear();
  generate.mockClear();
  bonus.mockClear();
  room.chatMetadata = {};
  track.mockClear();
  room.chat = [reply('继续', true)];
  room.chatId = 'sample::room';
  room.characterId = 1;
  room.extensionSettings = {};
  room.streamingProcessor = null;
  busy = false;
  vi.stubGlobal('MutationObserver',class {
    constructor(private cb:MutationCallback){}
    observe(root:unknown){if(root===chatRoot)observeChat=this.cb}
  });
  vi.stubGlobal('document', { addEventListener: vi.fn(), querySelectorAll: scan, getElementById: (id:string) => id==='chat'?chatRoot:busy ? {} : null });
  vi.stubGlobal('getComputedStyle', () => ({ display: 'block' }));
  vi.stubGlobal('window', { location: { origin: 'https://example.invalid' }, addEventListener: vi.fn(), SillyTavern: { getContext: () => room } });
  settings().illust = { ...defaultIllustConfig(), enabled: true, autoGenerate: true, autoGeneratePaused: false,
    bonus: { ...defaultBonusSettings(), triggerMode: 'off' } };
  const { installIllustChatIntegration } = await import('./inlineMount');
  installIllustChatIntegration();
}, 15000);
afterEach(() => {
  vi.clearAllTimers();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('宿主自动配图入口', () => {
  it('只接手宿主确认的离线尾楼，重复通知和切档后的迟到通知不再绘图', async () => {
    const offline = { ...reply(), extra: { astraOffline: true, astraGeneration: 'job' } };
    room.chat.push(offline);
    emit('astra_offline_reply', { ...offline });
    await tick(300);
    expect(generate).not.toHaveBeenCalled();
    emit('astra_offline_reply', offline);
    emit('astra_offline_reply', offline);
    await tick(300);
    emit('astra_offline_reply', offline);
    await tick(300);
    expect(generate).toHaveBeenCalledExactlyOnceWith(1, { isAutoTrigger:true });
  });
  it('离线回复遵循暂停设置，改过的正文不会启动已预约的配图', async () => {
    const offline = { ...reply(), extra: { astraOffline: true } };
    room.chat.push(offline);
    settings().illust!.autoGeneratePaused = true;
    emit('astra_offline_reply', offline);
    await tick(300);
    settings().illust!.autoGeneratePaused = false;
    emit('astra_offline_reply', offline);
    offline.mes = '修改后';
    await tick(300);
    expect(generate).not.toHaveBeenCalled();
  });
  it('独立穿搭只分析一次，不启动绘图', async () => {
    Object.assign(settings().illust!, {autoGenerate:false,trackOutfits:true});
    start();
    await tick(300);
    expect(track).toHaveBeenCalledTimes(1);
    expect(generate).not.toHaveBeenCalled();
  });
  it('多个完成通知只触发一次；删末条后同号的新消息仍能生成', async () => {
    start();
    await tick(265);
    emit('MESSAGE_RECEIVED', 1);
    await tick(265);
    expect(track).not.toHaveBeenCalled();
    expect(generate).toHaveBeenCalledTimes(1);
    room.chat.pop();
    emit('MESSAGE_DELETED', 1);
    start();
    await tick(265);
    expect(generate).toHaveBeenCalledTimes(2);
  });
  // Luker rc.2: generate() marks the stream finished, onFinishStreaming
  // persists it, then unblocks the UI (ENDED) before awaiting RECEIVED and RENDERED.
  // The native reasoning parser and extensions can still change the same message.
  it.each([0, 25000])('Luker 的已完成流在收信及渲染后才画最终正文，等待 %i ms', async delay => {
    vi.stubGlobal('Luker', {});
    settings().illust!.trackOutfits = true;
    emit('GENERATION_STARTED', 'normal');
    room.chat.push(reply('<think>临时思考</think>\n' + story));
    room.streamingProcessor = { isFinished: true, messageId: 1, type: 'normal' };
    emit('GENERATION_ENDED', 2);
    await tick(delay);
    expect(generate).not.toHaveBeenCalled();
    // The real MESSAGE_RECEIVED pipeline strips reasoning in place.
    room.chat[1].mes = story;
    emit('MESSAGE_RECEIVED', 1, 'normal');
    await tick(delay);
    expect(generate).not.toHaveBeenCalled();
    room.chat[1].mes += ' 雨停了。';
    emit('CHARACTER_MESSAGE_RENDERED', 1, 'normal');
    room.streamingProcessor = null;
    await tick(900);
    expect(track).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ text: room.chat[1].mes }), expect.anything());
    expect(generate).toHaveBeenCalledExactlyOnceWith(1, { isAutoTrigger: true });
    emit('MESSAGE_RECEIVED', 1, 'normal');
    emit('CHARACTER_MESSAGE_RENDERED', 1, 'normal');
    emit('GENERATION_ENDED', 2);
    await tick(900);
    expect(generate).toHaveBeenCalledTimes(1);
  });
  it.each(['received-first', 'rendered-first'])('Luker 完成事件缺失或早到 %s 仍由最终收信、渲染确认', async order => {
    vi.stubGlobal('Luker', {});
    emit('GENERATION_STARTED', 'normal');
    room.chat.push(reply());
    room.streamingProcessor = { isFinished: true, messageId: 1, type: 'normal' };
    if (order === 'rendered-first') {
      emit('CHARACTER_MESSAGE_RENDERED', 1, 'normal');
      emit('GENERATION_ENDED', 2);
      await tick(900);
      expect(generate).not.toHaveBeenCalled();
    }
    emit('MESSAGE_RECEIVED', 1, 'normal');
    await tick(900);
    expect(generate).not.toHaveBeenCalled();
    room.chat[1].mes += ' 此时才完成插件整理。';
    emit('CHARACTER_MESSAGE_RENDERED', 1, 'normal');
    room.streamingProcessor = null;
    await tick(900);
    expect(generate).toHaveBeenCalledExactlyOnceWith(1, { isAutoTrigger: true });
  });
  it.each([0, undefined])('Luker 未等到 ENDED 时，首个旧楼或缺号收信 %s 不能确认新楼', async raw => {
    vi.stubGlobal('Luker', {});
    room.chat.unshift(reply('上一楼 AI 回复'));
    emit('GENERATION_STARTED', 'normal');
    room.chat.push(reply());
    room.streamingProcessor = { isFinished: true, messageId: 2, type: 'normal' };
    emit('MESSAGE_RECEIVED', raw, 'normal');
    emit('CHARACTER_MESSAGE_RENDERED', 2, 'normal');
    await tick(900);
    expect(generate).not.toHaveBeenCalled();
    emit('MESSAGE_RECEIVED', 2, 'normal');
    emit('CHARACTER_MESSAGE_RENDERED', 2, 'normal');
    room.streamingProcessor = null;
    await tick(900);
    expect(generate).toHaveBeenCalledExactlyOnceWith(2, { isAutoTrigger: true });
  });
  it('Luker 等待终稿时切换存档，同号旧通知不能触发新存档配图', async () => {
    vi.stubGlobal('Luker', {});
    emit('GENERATION_STARTED', 'normal');
    room.chat.push(reply());
    room.streamingProcessor = { isFinished: true, messageId: 1, type: 'normal' };
    emit('GENERATION_ENDED', 2);
    room.chatId = 'other';
    room.chat = [room.chat[0], reply('另一个存档的尾楼')];
    emit('CHAT_CHANGED');
    room.streamingProcessor = null;
    emit('MESSAGE_RECEIVED', 1, 'normal');
    emit('CHARACTER_MESSAGE_RENDERED', 1, 'normal');
    await tick(900);
    expect(generate).not.toHaveBeenCalled();
    room.chat[1] = reply('新存档实际收到的新回复');
    emit('MESSAGE_RECEIVED', 1, 'normal');
    await tick(900);
    expect(generate).toHaveBeenCalledExactlyOnceWith(1, { isAutoTrigger: true });
  });
  it('Luker 手动配图先完成、或已经保存待画词，不重复下单', async () => {
    vi.stubGlobal('Luker', {});
    emit('GENERATION_STARTED', 'normal');
    room.chat.push(reply());
    room.streamingProcessor = { isFinished: true, messageId: 1, type: 'normal' };
    emit('GENERATION_ENDED', 2);
    const { newStoryDraft, writeStoryDrafts } = await import('./storyDraft');
    const msg = room.chat[1];
    writeStoryDrafts(msg, [newStoryDraft(msg, { anchorText: story, sceneTags: 'white dove' } as MessageIllustration['plan'], 0)]);
    emit('MESSAGE_RECEIVED', 1, 'normal');
    emit('CHARACTER_MESSAGE_RENDERED', 1, 'normal');
    room.streamingProcessor = null;
    await tick(900);
    expect(generate).not.toHaveBeenCalled();
  });
  it.each(['edit', 'swipe', 'chat', 'stop', 'pause', 'history', 'replace'])('Luker 等待最终落楼期间不接受 %s 误触发', async reason => {
    vi.stubGlobal('Luker', {});
    room.chat.unshift(reply('上一楼 AI 回复'));
    emit('GENERATION_STARTED', 'normal');
    room.chat.push(reply());
    room.streamingProcessor = { isFinished: true, messageId: 2, type: 'normal' };
    emit('GENERATION_ENDED', 3);
    if (reason === 'edit') { room.chat[2].mes += '手动编辑'; emit('MESSAGE_EDITED', 2); }
    if (reason === 'swipe') room.chat[2].swipe_id++;
    if (reason === 'chat') room.chatId = 'other';
    if (reason === 'stop') emit('GENERATION_STOPPED');
    if (reason === 'pause') settings().illust!.autoGeneratePaused = true;
    if (reason === 'replace') room.chat[2] = reply('换楼');
    emit('MESSAGE_RECEIVED', reason === 'history' ? 0 : 2, 'normal');
    emit('CHARACTER_MESSAGE_RENDERED', 2, 'normal');
    room.streamingProcessor = null;
    await tick(900);
    expect(generate).not.toHaveBeenCalled();
  });
  it('最后一个 ENDED 比流状态清理早到，等待结束再生成一次', async () => {
    room.streamingProcessor = { isFinished:false };
    start();
    await tick(270);
    expect(generate).not.toHaveBeenCalled();
    room.streamingProcessor.isFinished = true;
    await tick(580);
    expect(generate).toHaveBeenCalledExactlyOnceWith(1, { isAutoTrigger:true });
  });
  it('停止取消旧计时器，不封锁立即开始的真正新回合', async () => {
    start();
    emit('GENERATION_STOPPED');
    await tick(270);
    expect(generate).not.toHaveBeenCalled();
    room.chat.pop();
    emit('MESSAGE_DELETED', 1);
    start();
    await tick(270);
    expect(generate).toHaveBeenCalledTimes(1);
  });
  it.each(['error', 'early-ended', 'manual'])('中断的普通正文不下单，清流后的迟到通知也不复活 %s', async mode => {
    settings().illust!.trackOutfits = true;
    settings().illust!.bonus!.triggerMode = 'always';
    emit('GENERATION_STARTED', 'normal');
    const stream = { isFinished: false, isStopped: false, abortController: new AbortController(), messageId: 1 };
    room.streamingProcessor = stream;
    room.chat.push(reply());
    if (mode === 'early-ended') {
      emit('GENERATION_ENDED', 2);
      await tick(270);
    }
    stream.abortController.abort();
    stream.isStopped = mode !== 'manual';
    stream.isFinished = mode === 'manual';
    if (mode !== 'early-ended') {
      emit('GENERATION_ENDED', 2);
      if (mode === 'manual') emit('GENERATION_STOPPED');
      emit('MESSAGE_RECEIVED', 1, 'normal');
      emit('CHARACTER_MESSAGE_RENDERED', 1, 'normal');
    }
    room.streamingProcessor = null;
    await tick(25000);
    emit('GENERATION_STARTED', 'quiet');
    emit('GENERATION_ENDED', 2);
    emit('MESSAGE_RECEIVED', 1, 'normal');
    emit('CHARACTER_MESSAGE_RENDERED', 1, 'normal');
    await tick(900);
    expect(track).not.toHaveBeenCalled();
    expect(generate).not.toHaveBeenCalled();
    expect(bonus).not.toHaveBeenCalled();
    emit('GENERATION_STARTED', 'continue');
    room.chat[1].mes += '这次续写完整。';
    emit('MESSAGE_RECEIVED', 1, 'continue');
    await tick(900);
    expect(generate).toHaveBeenCalledExactlyOnceWith(1, expect.objectContaining({ isAutoTrigger: true }));
  });
  it.each(['old', 'other-floor', 'quiet', 'new-stream'])('正常回复不受无关中止影响 %s', async mode => {
    const stale = { isFinished: false, isStopped: true, abortController: new AbortController() };
    stale.abortController.abort();
    if (mode === 'old' || mode === 'new-stream') room.streamingProcessor = stale;
    emit('GENERATION_STARTED', 'normal');
    room.chat.push(reply());
    if (mode === 'other-floor') room.streamingProcessor = { ...stale, messageId: 0 };
    if (mode === 'quiet') {
      emit('GENERATION_STARTED', 'quiet');
      room.streamingProcessor = { ...stale, type: 'quiet' };
    }
    if (mode === 'new-stream') room.streamingProcessor = { isFinished: true, messageId: 1 };
    emit('GENERATION_ENDED', 2);
    emit('MESSAGE_RECEIVED', 1, 'normal');
    emit('CHARACTER_MESSAGE_RENDERED', 1, 'normal');
    await tick(900);
    expect(generate).toHaveBeenCalledExactlyOnceWith(1, { isAutoTrigger: true });
  });
  it('早到预约等到正文流完成后，辅助流的中止不取消它', async () => {
    const stream = { isFinished: false, messageId: 1 };
    room.streamingProcessor = stream;
    start();
    await tick(270);
    stream.isFinished = true;
    emit('GENERATION_STARTED', 'quiet');
    room.streamingProcessor = { isFinished: false, isStopped: true, type: 'quiet' };
    emit('GENERATION_ENDED', 2);
    await tick(900);
    expect(generate).toHaveBeenCalledExactlyOnceWith(1, { isAutoTrigger: true });
  });
  it('中止后切到另一聊天，同号的离线新回复仍能生成', async () => {
    emit('GENERATION_STARTED', 'normal');
    room.chat.push(reply());
    room.streamingProcessor = { isFinished: false, isStopped: true, messageId: 1 };
    emit('GENERATION_ENDED', 2);
    room.chatId = 'other';
    const offline = { ...reply(), extra: { astraOffline: true } };
    room.chat = [reply('继续', true), offline];
    emit('CHAT_CHANGED');
    emit('astra_offline_reply', offline);
    await tick(900);
    expect(generate).toHaveBeenCalledExactlyOnceWith(1, { isAutoTrigger: true });
  });
  it.each(['edit', 'swipe', 'replace', 'change', 'stop'])('等待宿主期间 %s 不得借重试换绑目标', async reason => {
    busy = true;
    start();
    await tick(270);
    expect(generate).not.toHaveBeenCalled();
    if (reason === 'edit') room.chat[1].mes += '改了正文';
    if (reason === 'swipe') room.chat[1].swipe_id = 1;
    if (reason === 'replace') room.chat[1] = reply();
    if (reason === 'change') room.chatId = 'other';
    if (reason === 'stop') emit('GENERATION_STOPPED');
    busy = false;
    await tick(600);
    expect(generate).not.toHaveBeenCalled();
  });
});

it('回复中虚拟列表换楼及停止后只调度挂载',async()=>{
 await tick(1000);
 busy=true;
 emit('GENERATION_STARTED','normal',{},false);
 scan.mockClear();
 const floor={matches:(sel:string)=>sel==='.mes',getAttribute:()=> '0'};
 observeChat([{addedNodes:[floor]}] as unknown as MutationRecord[],{} as MutationObserver);
 await tick(100);
 expect(scan).toHaveBeenCalledWith('#chat > .mes[mesid="0"]');
 scan.mockClear();
 emit('GENERATION_STOPPED');
 emit('GENERATION_ENDED',1);
 await tick(2000);
 expect(scan).toHaveBeenCalledWith('#chat > .mes');
 expect(generate).not.toHaveBeenCalled();
});

describe('同楼续写保图', () => {
  const lines = [story, '她撑开一把淡绿色的纸伞。', '屋檐下有人向她挥手。'];
  const original = lines.join('\n');
  const pictures = lines.slice(0, 2).map((anchorText, n) => ({
    id: String(n), imageUrl: n + '.png', plan: { anchorText },
  } as MessageIllustration));
  const box = { id: 'box', imageUrl: 'box.png', plan: { anchorText: '' }, bonusMeta: { categoryId: 'gift' } } as MessageIllustration;
  const setup = () => {
    const msg = { ...reply(original), swipe_info: [{ extra: {} }, { extra: {} }] };
    room.chat.push(msg);
    applySwipeIllustrationsToMessage(msg, pictures);
    settings().illust!.bonus!.triggerMode = 'always';
    return msg;
  };
  const finish = async () => {
    emit('MESSAGE_RECEIVED', 1, 'continue');
    emit('CHARACTER_MESSAGE_RENDERED', 1, 'continue');
    emit('GENERATION_ENDED', 2);
    await tick(1500);
    emit('MESSAGE_RECEIVED', 1);
    await tick(300);
    expect(generate).not.toHaveBeenCalled();
    expect(bonus).not.toHaveBeenCalled();
  };

  it.each(['intact', 'slot', 'top', 'partial', 'info', 'stop'])('手动移动后续写，保留原图、顺序及位置 %s', async mode => {
    const msg = setup();
    const { galleryPlacement } = await import('./engine');
    galleryPlacement(1, pictures[0])!.select(2);
    const saved = structuredClone(resolveSwipeIllustrations(msg));
    emit('GENERATION_STARTED', 'continue', {}, false);
    if (mode === 'slot' || mode === 'stop') msg.swipe_info[0].extra = {};
    if (mode === 'info') msg.swipe_info = [];
    if (mode === 'top') msg.extra = {};
    if (mode === 'partial') msg.swipe_info[0].extra = { starmap_illust: saved.slice(1) };
    msg.mes += '\n雨停了。';
    if (mode === 'stop') {
      emit('GENERATION_STOPPED');
      expect(resolveSwipeIllustrations(msg)).toEqual(saved);
    }
    await finish();
    expect(resolveSwipeIllustrations(msg)).toEqual(saved);
    expect(msg.extra).toMatchObject({ starmap_illust: saved });
    expect(msg.swipe_info[0].extra).toMatchObject({ starmap_illust: saved });
    expect(resolveSwipeIllustrations(msg).map(it => findIllustrationParagraph(msg.mes.split('\n'), it))).toEqual([2, 1]);
  });

  it('续写中切换到同文空分支，完成通知不为它绘图，切回恢复双图', async () => {
    const msg = setup();
    const saved = structuredClone(resolveSwipeIllustrations(msg));
    emit('GENERATION_STARTED', 'continue', {}, false);
    msg.swipe_id = 1;
    msg.mes += '\n另一条分支。';
    emit('MESSAGE_SWIPED', 1, { previousSwipeId: 0 });
    expect(resolveSwipeIllustrations(msg, [], true)).toEqual([]);
    await finish();
    msg.swipe_id = 0;
    msg.mes = original + '\n真正的续写。';
    emit('MESSAGE_SWIPED', 1, { previousSwipeId: 1 });
    await finish();
    expect(resolveSwipeIllustrations(msg)).toEqual(saved);
  });

  it('保图不拦截后来单独推送的新回复', async () => {
    const msg = setup();
    emit('GENERATION_STARTED', 'continue', {}, false);
    msg.mes += '雨停了。';
    await finish();
    settings().illust!.bonus!.triggerMode = 'off';
    room.chat.push(reply('新的旅客走进车站，登上了去往北方的列车。'));
    emit('MESSAGE_RECEIVED', 2, 'normal');
    await tick(300);
    expect(generate).toHaveBeenCalledExactlyOnceWith(2, { isAutoTrigger: true });
  });

  it('无图续写切到另一分支后停止，迟到的通知不能给新分支下单', async () => {
    const msg = reply();
    room.chat.push(msg);
    emit('GENERATION_STARTED', 'continue', {}, false);
    msg.swipe_id = 1;
    msg.mes += '另一条分支。';
    emit('MESSAGE_SWIPED', 1, { previousSwipeId: 0 });
    emit('GENERATION_STOPPED');
    await tick(1500);
    await finish();
  });

  it.each(['continue', 'appendFinal', 'appendfinal'])('宿主只通知续写完成 %s 时，重放无类型通知也不追加盲盒', async type => {
    setup().mes += '雨停了。';
    emit('MESSAGE_RECEIVED', 1, type);
    await tick(300);
    emit('MESSAGE_RECEIVED', 1);
    await tick(300);
    expect(generate).not.toHaveBeenCalled();
    expect(bonus).not.toHaveBeenCalled();
  });

  it.each([true, false])('有图续写每轮单独跟踪一次穿搭，不追加正文图或盲盒，自动出图 %s', async auto => {
    const msg = setup();
    Object.assign(settings().illust!, {autoGenerate:auto, trackOutfits:true});
    if (!auto) settings().illust!.bonus!.triggerMode = 'off';
    for (const line of ['她换了大衣。', '她取下围巾。']) {
      emit('GENERATION_STARTED', 'continue', {}, false);
      msg.mes += line;
      emit('MESSAGE_RECEIVED', 1, 'appendFinal');
      await finish();
    }
    expect(track).toHaveBeenCalledTimes(2);
    expect(track).toHaveBeenNthCalledWith(1, expect.objectContaining({text:original + '她换了大衣。'}), expect.anything());
    expect(track).toHaveBeenNthCalledWith(2, expect.objectContaining({text:msg.mes}), expect.anything());
  });

  it.each(['stop', 'swipe', 'replace'])('有图续写中断后不触发穿搭或生图 %s', async mode => {
    const msg = setup();
    settings().illust!.trackOutfits = true;
    emit('GENERATION_STARTED', 'continue', {}, false);
    msg.mes += '她换上了大衣。';
    if (mode === 'stop') emit('GENERATION_STOPPED');
    if (mode === 'swipe') msg.swipe_id = 1;
    if (mode === 'replace') room.chat[1] = reply(msg.mes);
    await finish();
    expect(track).not.toHaveBeenCalled();
  });

  it.each(['intact', 'slot', 'top', 'only', 'stream'])('无锚点盲盒跟随原分支续写，保留同楼图序 %s', async mode => {
    const msg = setup();
    const list = mode === 'only' ? [box] : [...pictures, box];
    applySwipeIllustrationsToMessage(msg, list);
    emit('GENERATION_STARTED', 'continue', {}, false);
    if (mode === 'slot') msg.swipe_info[0].extra = {};
    if (mode === 'top') msg.extra = {};
    if (mode === 'stream') {
      msg.mes += '\n她朝窗外望去。';
      emit('CHARACTER_MESSAGE_RENDERED', 1, 'continue');
    }
    msg.mes += '\n雨停了。';
    await finish();
    expect(resolveSwipeIllustrations(msg).map(it => it.id)).toEqual(list.map(it => it.id));
    expect(msg.extra).toEqual(expect.objectContaining({ starmap_illust: resolveSwipeIllustrations(msg) }));
    msg.mes = '远方的海面有一艘帆船驶过。';
    expect(resolveSwipeIllustrations(msg)).toEqual([]);
  });

  it('续写不让原地重生成前的隐藏盲盒重新出现', async () => {
    const msg = setup();
    applySwipeIllustrationsToMessage(msg, [box]);
    msg.mes = '另一座城市的夜色里，陌生人缓缓推开了一扇大门。';
    expect(resolveSwipeIllustrations(msg)).toEqual([]);
    emit('GENERATION_STARTED', 'continue', {}, false);
    msg.mes += '远处响起了钟声。';
    await finish();
    expect(resolveSwipeIllustrations(msg)).toEqual([]);
  });

  it('无图续写仍可自动配图，切到其他 Swipe 时不接单', async () => {
    const msg = reply();
    room.chat.push(msg);
    emit('GENERATION_STARTED', 'appendfinal', {}, false);
    msg.swipe_id = 1;
    msg.mes += '另一条分支。';
    emit('GENERATION_ENDED', 2);
    await tick(300);
    expect(generate).not.toHaveBeenCalled();
    msg.swipe_id = 0;
    msg.mes = story + '雨停了。';
    emit('MESSAGE_RECEIVED', 1, 'appendfinal');
    await tick(300);
    expect(generate).toHaveBeenCalledExactlyOnceWith(1, { isAutoTrigger: true });
  });

  it('镜像出现重复项和陌生图片时只补回原有两张', async () => {
    const msg = setup();
    const saved = resolveSwipeIllustrations(msg);
    emit('GENERATION_STARTED', 'continue', {}, false);
    msg.swipe_info[0].extra = {};
    Object.assign(msg.extra, { starmap_illust: [...saved, saved[0], { ...saved[1], id: 'foreign' }] });
    msg.mes += '雨停了。';
    await finish();
    expect(resolveSwipeIllustrations(msg)).toEqual(saved);
  });

  it.each(['delete', 'rewrite', 'lost', 'replace'])('不能从旧快照复活图片或重新下单 %s', async mode => {
    const msg = setup();
    emit('GENERATION_STARTED', 'append', {}, false);
    msg.mes += '\n雨停了。';
    if (mode === 'replace') {
      room.chat[1] = reply(msg.mes);
    } else if (mode === 'delete') {
      const { deleteMessageIllustration } = await import('./engine');
      for (const pic of pictures) deleteMessageIllustration(1, pic.id);
    } else {
      msg.swipe_info[0].extra = {};
      if (mode === 'rewrite') msg.mes = '空旷的沙漠里只有风。';
      else msg.extra = {};
    }
    await finish();
    expect(resolveSwipeIllustrations(room.chat[1], [], true)).toEqual([]);
  });
});

describe('柏宝绘与星绘并发', () => {
  const scene = '<bbi_image>rain<size>portrait</size></bbi_image>';
  const prop = '<bbi_image>ticket<size>portrait</size><prop>{"title":"车票"}</prop></bbi_image>';
  it.each([scene, prop])('结束前后写入 %s，乱序通知只提交一次', async card => {
    emit('GENERATION_STARTED', 'normal');
    room.chat.push(reply());
    emit('CHARACTER_MESSAGE_RENDERED', 1, 'normal');
    room.chat[1].extra = { image: 'pending' };
    emit('MESSAGE_UPDATED', 1);
    emit('GENERATION_ENDED', 2);
    emit('MESSAGE_RECEIVED', 1, 'normal');
    room.chat[1].mes += '\n' + card;
    emit('MESSAGE_UPDATED', 1);
    await tick(900);
    expect(generate).toHaveBeenCalledExactlyOnceWith(1, { isAutoTrigger: true });
  });
  it.each(['quiet', 'background', 'raw'])('辅助请求 %s 不覆盖正文预约', async type => {
    start();
    emit('GENERATION_STARTED', type, {}, false);
    emit('GENERATION_ENDED', 2);
    await tick(900);
    expect(generate).toHaveBeenCalledExactlyOnceWith(1, { isAutoTrigger: true });
  });
  it('流状态清理前正文仍在追加，等到终稿才提交', async () => {
    room.streamingProcessor = { isFinished: false };
    start();
    room.chat[1].mes += '雨停了。';
    await tick(270);
    expect(generate).not.toHaveBeenCalled();
    room.streamingProcessor.isFinished = true;
    await tick(600);
    expect(generate).toHaveBeenCalledExactlyOnceWith(1, { isAutoTrigger: true });
  });

  it.each(['MESSAGE_RECEIVED', 'CHARACTER_MESSAGE_RENDERED'])('宿主补闭合的暂稿由同流 %s 确认终稿，只画一次', async event => {
    settings().illust!.trackOutfits = true;
    room.streamingProcessor = { isFinished: false };
    emit('GENERATION_STARTED', 'normal');
    room.chat.push(reply('白鸽飞过潮湿的街道。*松林*'));
    emit('GENERATION_ENDED', 2);
    room.chat[1].mes = '白鸽飞过潮湿的街道。*松林在风中摇晃。*';
    room.streamingProcessor.isFinished = true;
    emit(event, 1, 'normal');
    emit('GENERATION_ENDED', 2);
    room.streamingProcessor = null;
    await tick(900);
    expect(track).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ text: room.chat[1].mes }), expect.anything());
    expect(generate).toHaveBeenCalledExactlyOnceWith(1, { isAutoTrigger: true });
    emit('MESSAGE_RECEIVED', 1, 'normal');
    await tick(900);
    expect(generate).toHaveBeenCalledTimes(1);
  });

  it('同楼对象通知早于流标志清理，等待期间仍保留终稿', async () => {
    room.streamingProcessor = { isFinished: false };
    start();
    room.chat[1].mes = '松林在风中摇晃。';
    emit('MESSAGE_RECEIVED', { messageId: 1 }, 'normal');
    await tick(270);
    expect(generate).not.toHaveBeenCalled();
    room.streamingProcessor.isFinished = true;
    await tick(600);
    expect(generate).toHaveBeenCalledExactlyOnceWith(1, { isAutoTrigger: true });
  });

  it.each([1, 2])('仅有可见楼号的接收通知，按前面 %i 条系统消息确认同流终稿', async count => {
    settings().illust!.trackOutfits = true;
    const system = { ...reply('系统通知'), is_system: true };
    room.chat.unshift(system);
    if (count === 2) room.chat.unshift({ ...reply('小字通知'), extra: { isSmallSys: true } });
    room.streamingProcessor = { isFinished: false, messageId: 1 };
    emit('GENERATION_STARTED', 'normal');
    const id = room.chat.push(reply('白鸽飞过潮湿的街道。*松林*')) - 1;
    emit('GENERATION_ENDED', room.chat.length);
    room.chat[id].mes = '白鸽飞过潮湿的街道。*松林在风中摇晃。*';
    room.streamingProcessor.isFinished = true;
    emit('MESSAGE_RECEIVED', id - count, 'normal');
    room.streamingProcessor = null;
    await tick(900);
    expect(generate).toHaveBeenCalledExactlyOnceWith(id, { isAutoTrigger: true });
    emit('MESSAGE_RECEIVED', id, 'normal');
    await tick(900);
    expect(track).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ text: room.chat[id].mes }), expect.anything());
    expect(generate).toHaveBeenCalledExactlyOnceWith(id, { isAutoTrigger: true });
  });

  it.each(['history', 'collision', 'rendered', 'edit', 'swipe', 'chat', 'stream'])('有系统消息也不接受 %s 换绑终稿', async reason => {
    const system = { ...reply('系统通知'), is_system: true };
    room.chat.unshift(system, reply('过去的回复。'));
    if (reason === 'collision') room.chat[2] = reply('上一条 AI 回复与可见编号重合。');
    room.streamingProcessor = { isFinished: false };
    emit('GENERATION_STARTED', 'normal');
    room.chat.push(reply('白鸽飞过潮湿的街道。*松林*'));
    emit('GENERATION_ENDED', 4);
    room.chat[3].mes = '白鸽飞过潮湿的街道。*松林在风中摇晃。*';
    room.streamingProcessor.isFinished = true;
    if (reason === 'edit') emit('MESSAGE_EDITED', 3);
    if (reason === 'swipe') room.chat[3].swipe_id++;
    if (reason === 'chat') room.chatId = 'other';
    if (reason === 'stream') room.streamingProcessor = { isFinished: true };
    emit(reason === 'rendered' ? 'CHARACTER_MESSAGE_RENDERED' : 'MESSAGE_RECEIVED', reason === 'history' ? 1 : 2, 'normal');
    await tick(900);
    expect(generate).not.toHaveBeenCalled();
  });

  it('明确编辑撤销早到的预约，重复通知不能复活，真正的新续写仍能画', async () => {
    room.streamingProcessor = { isFinished: false };
    start();
    room.chat[1].mes += '手动追加';
    emit('MESSAGE_EDITED', 1);
    room.streamingProcessor.isFinished = true;
    await tick(900);
    emit('GENERATION_ENDED', 2);
    emit('MESSAGE_RECEIVED', 1, 'normal');
    emit('CHARACTER_MESSAGE_RENDERED', 1, 'normal');
    await tick(900);
    expect(generate).not.toHaveBeenCalled();
    room.streamingProcessor = null;
    emit('GENERATION_STARTED', 'continue');
    room.chat[1].mes += '新的续写。';
    emit('MESSAGE_RECEIVED', 1, 'continue');
    await tick(900);
    expect(generate).toHaveBeenCalledExactlyOnceWith(1, { isAutoTrigger: true });
  });

  it('其他楼编辑和本楼纯图片编辑不取消预约', async () => {
    room.streamingProcessor = { isFinished: false };
    start();
    emit('MESSAGE_EDITED', 0);
    room.chat[1].mes += '\n' + prop;
    emit('MESSAGE_EDITED', 1);
    room.streamingProcessor.isFinished = true;
    await tick(900);
    expect(generate).toHaveBeenCalledExactlyOnceWith(1, { isAutoTrigger: true });
  });

  it('删除待画楼后，旧流的完成通知不能给重建的同号楼配图', async () => {
    room.streamingProcessor = { isFinished: false };
    start();
    room.chat.pop();
    emit('MESSAGE_DELETED', 1);
    room.chat.push(reply());
    room.streamingProcessor.isFinished = true;
    emit('MESSAGE_RECEIVED', 1, 'normal');
    emit('GENERATION_ENDED', 2);
    await tick(900);
    expect(generate).not.toHaveBeenCalled();
  });

  it.each(['chat', 'character', 'swipe', 'replace', 'stream', 'stop', 'pause', 'ended', 'raw', 'history'])(
    '非前缀终稿不能借 %s 换绑或跳过校验', async reason => {
      room.streamingProcessor = { isFinished: false };
      start();
      room.chat[1].mes = '大海在黑夜中泛起微光。';
      room.streamingProcessor.isFinished = true;
      if (reason === 'chat') room.chatId = 'another room';
      if (reason === 'character') room.characterId++;
      if (reason === 'swipe') room.chat[1].swipe_id++;
      if (reason === 'replace') room.chat[1] = reply(room.chat[1].mes);
      if (reason === 'stream') room.streamingProcessor = { isFinished: true };
      if (reason === 'stop') room.streamingProcessor.isStopped = true;
      if (reason === 'pause') settings().illust!.autoGeneratePaused = true;
      if (reason !== 'ended') emit('MESSAGE_RECEIVED', reason === 'history' ? 0 : 1, reason === 'raw' ? 'raw' : 'normal');
      emit('GENERATION_ENDED', 2);
      await tick(900);
      expect(generate).not.toHaveBeenCalled();
    },
  );
});

describe('并发配图的楼层边界', () => {
  it.each(['stop', 'character', 'pause', 'edit'])('辅助请求插入后仍尊重 %s', async reason => {
    start();
    emit('GENERATION_STARTED', 'raw');
    if (reason === 'stop') emit('GENERATION_STOPPED');
    if (reason === 'character') {
      room.chatId = 'another character';
      emit('CHAT_CHANGED');
    }
    if (reason === 'pause') settings().illust!.autoGeneratePaused = true;
    if (reason === 'edit') room.chat[1].mes += '手动追加';
    emit('GENERATION_ENDED', 2);
    await tick(900);
    expect(generate).not.toHaveBeenCalled();
  });
  it('后台通知不补历史尾楼，重抽仅提交新分支一次', async () => {
    room.chat.push(reply());
    emit('GENERATION_STARTED', 'raw');
    emit('MESSAGE_RECEIVED', 1, 'raw');
    emit('GENERATION_ENDED', 2);
    await tick(900);
    expect(generate).not.toHaveBeenCalled();
    emit('GENERATION_STARTED', 'swipe');
    room.chat[1].swipe_id = 1;
    room.chat[1].mes = '一条新的回复。';
    emit('MESSAGE_RECEIVED', 1, 'swipe');
    emit('GENERATION_STARTED', 'background');
    emit('CHARACTER_MESSAGE_RENDERED', 1, 'swipe');
    emit('GENERATION_ENDED', 2);
    await tick(900);
    expect(generate).toHaveBeenCalledExactlyOnceWith(1, { isAutoTrigger: true });
  });
});
