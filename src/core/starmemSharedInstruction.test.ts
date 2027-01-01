import { describe, expect, it } from 'vitest';
import { createDefaultStarMemConfig, memoryRequestMessages, normalizeStarMemConfig } from './starmem';
import { defaultIllustConfig } from './illust';

const tasks = ['总结', '睡眠整理', 'LLM 召回', '扩展检索词'] as const;
const note = '优先记录已确认的约定。';
const input = [{ role: 'system' as const, content: '原任务规范' }, { role: 'user' as const, content: '本轮资料' }];

describe('星忆共用前置处理偏好', () => {
  it('长偏好保存和发送时保留末段', () => {
    const text = '记忆偏好。'.repeat(420) + '末段标记';
    const cfg = normalizeStarMemConfig({ sharedInstructionEnabled: true, sharedInstruction: text });
    expect(cfg.sharedInstruction.endsWith('末段标记')).toBe(true);
    expect(memoryRequestMessages(cfg, '总结', input)[1]!.content).toContain(text);
  });

  it('旧配置与默认值关闭、空白不发送，关闭后保存原文本', () => {
    expect(createDefaultStarMemConfig()).toMatchObject({ sharedInstructionEnabled: false, sharedInstruction: '' });
    const old = normalizeStarMemConfig({ customScribePrompt: '旧叮嘱' });
    expect(old).toMatchObject({ sharedInstructionEnabled: false, sharedInstruction: '', customScribePrompt: '旧叮嘱' });
    for (const raw of [{}, { sharedInstruction: note }, { sharedInstructionEnabled: true, sharedInstruction: '  ' }]) {
      for (const task of tasks) expect(memoryRequestMessages(normalizeStarMemConfig(raw), task, input)).toEqual(input);
    }
    const on = normalizeStarMemConfig({ sharedInstructionEnabled: true, sharedInstruction: '  '+note+'  ' });
    const saved = normalizeStarMemConfig(JSON.parse(JSON.stringify(on)));
    expect(saved).toMatchObject({ sharedInstructionEnabled: true, sharedInstruction: note });
    const off = normalizeStarMemConfig({ ...saved, sharedInstructionEnabled: false });
    expect(off.sharedInstruction).toBe(note);
    expect(memoryRequestMessages(off, '总结', input)).toEqual(input);
  });

  it.each(tasks)('只给 %s 的任务输入前置一次，不修改系统模板或原消息', task => {
    const cfg = normalizeStarMemConfig({ sharedInstructionEnabled: true, sharedInstruction: note });
    const request = memoryRequestMessages(cfg, task, input);
    expect(request).toHaveLength(2);
    expect(request[0]).toEqual(input[0]);
    expect(request[1]!.content).toMatch(/^【常驻记忆处理偏好】/);
    expect(request[1]!.content.endsWith(input[1]!.content)).toBe(true);
    expect(request[1]!.content.split(note)).toHaveLength(2);
    expect(memoryRequestMessages(cfg, task, request)).toEqual(request);
    expect(input[1]!.content).toBe('本轮资料');
  });

  it('保持已有模板、召回 topK、单项要求和连接测试；不同模块配置互不影响', () => {
    const illust = { ...defaultIllustConfig(), enableJailbreak: false, jailbreakPrompt: '星绘独立测试标记' };
    const unchanged = structuredClone(illust);
    const cfg = normalizeStarMemConfig({ sharedInstructionEnabled: true, sharedInstruction: note,
      systemTemplates: { recallInstruction: '只输出 <pick> 标签，最多 {{topK}} 条' }, recallInstruction: '关注地点', vectorRecallTopK: 4 });
    const request = memoryRequestMessages(cfg, 'LLM 召回', input);
    expect(request[0]!.content).toContain('只输出 <pick> 标签，最多 4 条');
    expect(request[0]!.content.split('关注地点')).toHaveLength(2);
    expect(request[1]!.content).not.toContain('星绘独立测试标记');
    expect(illust).toEqual(unchanged);
    expect(memoryRequestMessages(cfg, '连接测试', input)).toBe(input);
  });

  it('相同的旧版任务叮嘱不用再次发送', () => {
    const cfg = normalizeStarMemConfig({ sharedInstructionEnabled: true, sharedInstruction: note, dreamInstruction: note });
    const request = memoryRequestMessages(cfg, '睡眠整理', input);
    expect(request[0]!.content.split(note)).toHaveLength(2);
    expect(request[1]).toEqual(input[1]);
  });
});
