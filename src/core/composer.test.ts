import { describe, expect, it, vi } from 'vitest';
import { collectReplies, defaultComposer, insertion, resolveComposerInitialTab } from './composer';

describe('输入与快捷回复', () => {
  const keys = defaultComposer().keys;
  it('保留选区和光标位置', () => {
    expect(insertion('你好吗', 1, 3, keys[3])).toEqual({ start: 1, end: 3, value: '「好吗」', cursor: 4 });
    expect(insertion('', 0, 0, keys[0]).cursor).toBe(1);
    expect(insertion('姓名', 0, 2, keys[8]).value).toBe('{{User}}');
  });
  it('行中换行移到行末，末行追加', () => {
    expect(insertion('abc\nd', 1, 1, keys[7]).start).toBe(3);
    expect(insertion('abc\nd', 4, 4, keys[7]).start).toBe(5);
  });
  it('只列可见回复，跨配置去重，点击后才执行', () => {
    const executeQuickReply = vi.fn();
    const set = { name: '对话', qrList: [{ label: '继续' }, { label: '隐藏', isHidden: true }] };
    const config = { setList: [{ isVisible: true, set }, { isVisible: false, set: { ...set, name: '隐藏组' } }] };
    const replies = collectReplies({ quickReplyApi: { settings: { config, chatConfig: config }, executeQuickReply } }, vi.fn());
    expect(replies.map(r => r.label)).toEqual(['继续']);
    expect(executeQuickReply).not.toHaveBeenCalled();
    replies[0].run();
    expect(executeQuickReply).toHaveBeenCalledWith('对话', '继续');
  });
  it('双马尾直挂入口随按钮显隐，与酒馆助手或扩展已登记入口去重', () => {
    const click = vi.fn();
    const launcher = { id: 'tt-qr-bar-btn', style: {display: ''}, matches: (s: string) => s.includes('#qr--bar'), click };
    const doc = {getElementById: (id: string) => id === launcher.id ? launcher : null} as unknown as Document;
    const emit = vi.fn();
    const direct = collectReplies({ document: doc }, emit);
    expect(direct.map(r => r.label)).toEqual(['⚙ 双马尾插件']);
    expect(click).not.toHaveBeenCalled();
    direct[0].run();
    expect(click).toHaveBeenCalledTimes(1);
    const TavernHelper = { getAllEnabledScriptButtons: () => ({ a: [{button_id:'btn',button_name:'⚙ 双马尾插件'}] }) };
    expect(collectReplies({ document: doc, TavernHelper }, emit).map(r => r.id)).toEqual(['script:btn']);
    expect(collectReplies({document:doc, qrAssistantExtensionApi:[{dom_id:launcher.id}]}, emit)).toHaveLength(1);
    launcher.style.display = 'none';
    expect(collectReplies({ document:doc }, emit)).toEqual([]);
  });

  it('同名脚本按 ID 分开，禁用任务不显示', () => {
    const emit = vi.fn();
    const host = {
      TavernHelper: { getAllEnabledScriptButtons: () => ({ a: ['a','b'].map(button_id => ({ button_id, button_name: '切换' })) }) },
      XBTasks: { character: [{ name: '整理', buttonActivated: true }] }, xbqte: vi.fn(),
    };
    const replies = collectReplies(host, emit, { tasks: { enabled: false } });
    expect(replies).toHaveLength(2);
    replies[1].run();
    expect(emit).toHaveBeenCalledWith('b');
    collectReplies(host, emit)[2].run();
    expect(host.xbqte).toHaveBeenCalledWith('整理');
  });

  it('记住上次停留分页并按小剧场开关过滤有效分页', () => {
    expect(resolveComposerInitialTab({ lastTab: '小剧场' })).toBe('小剧场');
    expect(resolveComposerInitialTab({ showTheaterTab: false, lastTab: '小剧场' })).toBe('快捷回复');
    expect(resolveComposerInitialTab({ showTheaterTab: true, lastTab: '输入助手' })).toBe('输入助手');
    expect(resolveComposerInitialTab({ showTheaterTab: true, lastTab: '小剧场' }, '快捷回复')).toBe('快捷回复');
    expect(resolveComposerInitialTab({ showTheaterTab: false, lastTab: '快捷回复' }, '小剧场')).toBe('快捷回复');
  });
});
