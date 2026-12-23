import { stripImageMetadataToCleanPngBlob } from '../tools/illust/cleanDownload';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { publishWork, collect, collectSelection, importedStyles, preselectedIds, remixBody, session, type Recipe } from './starYuanCodex';
import { inspectStylePresetsBackupFile, commitSelectiveStylePresetsImport } from '../tools/illust/engine';
import { importNaiv4vibeFiles } from '../tools/illust/vibeRuntime';

vi.mock('../tools/illust/cleanDownload', () => ({ stripImageMetadataToCleanPngBlob: vi.fn() }));
vi.mock('../tools/illust/engine', () => ({
  inspectStylePresetsBackupFile: vi.fn(), commitSelectiveStylePresetsImport: vi.fn(), illustTick: { value: 0 },
}));
vi.mock('../tools/illust/vibeRuntime', () => ({ importNaiv4vibeFiles: vi.fn() }));

describe('星渊收藏和回传', () => {
  afterEach(() => {
    session.value = '';
    vi.unstubAllGlobals();
    vi.resetAllMocks();
  });

  it('文生图仅提交一张纯净图和确认字段，原样重试复用作品链接', async () => {
    session.value = 'mock-only';
    const image = new Blob(['old private prompt'], { type: 'image/jpeg' });
    const clean = vi.mocked(stripImageMetadataToCleanPngBlob);
    clean.mockRejectedValueOnce(new Error('清理失败')).mockResolvedValueOnce(new Blob(['pixels'], { type: 'image/png' }));
    const fields = { title: '', prompt: ' sky ', negativePrompt: '', model: 'A', sampler: '', seed: '0',
      steps: '28', cfgScale: '0', chat: 'private', refImages: ['local'] };
    const send = vi.fn(async (url: string, init: RequestInit) => {
      expect(url).toBe('https://nai.graxiv.com/api/works');
      expect(init).toMatchObject({ method: 'POST', credentials: 'omit', redirect: 'error' });
      expect(init.headers).toEqual({ Authorization: 'Bearer mock-only' });
      const form = init.body as FormData;
      expect([...form.keys()]).toEqual(['image', 'prompt', 'model', 'seed', 'steps', 'cfgScale']);
      expect(form.get('prompt')).toBe('sky');
      expect(form.get('seed')).toBe('0');
      expect(form.get('cfgScale')).toBe('0');
      expect(await (form.get('image') as Blob).text()).toBe('pixels');
      return Response.json({ ok: true, duplicate: true, work: { webPath: '/#works/42' } });
    });
    vi.stubGlobal('fetch', send);
    await expect(publishWork(image, { ...fields, prompt: '  ' })).rejects.toThrow('正向');
    await expect(publishWork(image, fields)).rejects.toThrow('清理失败');
    expect(send).not.toHaveBeenCalled();
    expect(clean).toHaveBeenCalledWith(image);
    await expect(publishWork(image, fields)).resolves.toEqual({ href: 'https://nai.graxiv.com/#works/42', duplicate: true });
    expect(send).toHaveBeenCalledTimes(1);
  });

  it('保留原图须逐次选择，取消和重试不会影响下一次纯净分享', async () => {
    session.value = 'mock-only';
    const image = new Blob(['artist:private'], { type: 'image/webp' });
    const fields = { title: '', prompt: 'edited', negativePrompt: '', model: '', sampler: '', seed: '', steps: '', cfgScale: '' };
    const clean = vi.mocked(stripImageMetadataToCleanPngBlob).mockResolvedValue(new Blob(['clean']));
    const send = vi.fn(async (url: string, init: RequestInit) => {
      const form = init.body as FormData;
      const original = url.endsWith('/works/original');
      expect(form.get('prompt')).toBe('edited');
      expect(await (form.get('image') as Blob).text()).toBe(original ? 'artist:private' : 'clean');
      return Response.json({ ok: true, work: { webPath: '/#works/1', originalUrl: original ? '/api/works/1/original' : undefined } });
    });
    vi.stubGlobal('fetch', send);
    const stop = new AbortController();
    const cancelled = publishWork(image, fields, { signal: stop.signal });
    stop.abort();
    await expect(cancelled).rejects.toMatchObject({ name: 'AbortError' });
    expect(send).not.toHaveBeenCalled();
    send.mockRejectedValueOnce(new Error('断线'));
    await expect(publishWork(image, fields, { keepMetadata: true })).rejects.toThrow('断线');
    await publishWork(image, fields, { keepMetadata: true });
    await publishWork(image, fields);
    expect(send.mock.calls.map(([url]) => new URL(url).pathname)).toEqual(['/api/works/original', '/api/works/original', '/api/works']);
    expect(clean).toHaveBeenCalledTimes(2);
  });

  it('登录过期只清会话，不自动重发或回传配方', async () => {
    const send = vi.fn(async () => Response.json({ error: '重新登录' }, { status: 401 }));
    vi.stubGlobal('fetch', send);
    session.value = 'expired';
    vi.mocked(stripImageMetadataToCleanPngBlob).mockResolvedValue(new Blob(['clean']));
    const fields = { title: '', prompt: 'sky', negativePrompt: '', model: '', sampler: '', seed: '-1', steps: '', cfgScale: '' };
    await expect(publishWork(new Blob(['pixels']), fields)).rejects.toThrow('重新登录');
    expect(session.value).toBe('');
    expect(send).toHaveBeenCalledTimes(1);
  });

  it('按来源去重并保留最新的本地名称，兼容网站 ZIP，删除最后一份才可再导入', () => {
    const style = { id: 'codex_style_8', name: '同名', prefixTags: 'ink', negativeTags: '', updatedAt: '', addedAt: 1 };
    const copy = { ...style, id: 'style_copy', name: '改名', catalogRef: 'codex:8', addedAt: 3 };
    const other = { ...style, id: 'codex_style_9' };
    const local = { ...style, id: 'codex_style_8_copy' };
    expect([...importedStyles([copy, style, other, local])]).toEqual([[8, copy], [9, other]]);
    expect(importedStyles([style]).get(8)).toEqual(style);
    expect(importedStyles([local]).has(8)).toBe(false);
  });

  it('预选按账号取全量编号，去重保序，未成功入库时不上报', async () => {
    session.value = 'test';
    const ids = Array.from({length: 16}, (_, i) => 16 - i);
    const net = vi.fn().mockResolvedValueOnce(Response.json({ok:true,ids:[...ids, 3]}))
      .mockResolvedValueOnce(Response.json({entry:{id:99}}))
      .mockResolvedValueOnce(Response.json({error:'已撤下'}, {status:404}));
    vi.stubGlobal('fetch', net);
    expect(await preselectedIds()).toEqual(ids);
    expect(net).toHaveBeenCalledWith(expect.stringMatching(/\/api\/codex\/preselection$/),
      expect.objectContaining({method:'GET', headers:{Authorization:'Bearer test'}}));
    const progress = vi.fn();
    const result = await collectSelection([16, 15], true, new AbortController().signal, progress);
    expect(result.saved).toEqual([]);
    expect(result.text).toContain('#16 配方来源不符');
    expect(result.text).toContain('#15 已撤下');
    expect(progress.mock.calls).toEqual([[1], [2]]);
    expect(net).toHaveBeenCalledTimes(3);
    expect(commitSelectiveStylePresetsImport).not.toHaveBeenCalled();
  });

  it('预选在本套完成时才计数，停止后只同步已入库的条目', async () => {
    session.value = 'test';
    const net = vi.fn().mockResolvedValueOnce(Response.json({entry:{id:22}}))
      .mockResolvedValueOnce(new Response('zip')).mockResolvedValueOnce(Response.json({ok:true}));
    vi.stubGlobal('fetch', net);
    const style = {id:'codex_style_22', name:'墨色', prefixTags:'ink', negativeTags:'', updatedAt:''};
    vi.mocked(inspectStylePresetsBackupFile).mockResolvedValue({presets:[style], coverFiles:new Map()});
    vi.mocked(commitSelectiveStylePresetsImport).mockResolvedValue({added:1, overwritten:0, skipped:0, coverCount:0,
      idRemap:new Map([[style.id, 'local_22']])});
    const stop = new AbortController();
    const result = await collectSelection([22, 1], true, stop.signal, done => {
      expect(done).toBe(1);
      expect(commitSelectiveStylePresetsImport).toHaveBeenCalledTimes(1);
      stop.abort();
    });
    expect(result.saved).toEqual([22]);
    expect(net).toHaveBeenLastCalledWith(expect.stringMatching(/\/api\/codex\/imports$/),
      expect.objectContaining({method:'POST', body:'{"ids":[22]}'}));
    expect(net).toHaveBeenCalledTimes(3);
  });

  it('中间一项失败后继续，只上报实际入库的编号，不回传提示词', async () => {
    session.value = 'test';
    const net = vi.fn().mockResolvedValueOnce(new Response('zip'))
      .mockResolvedValueOnce(Response.json({ error: '不可用' }, { status: 404 }))
      .mockResolvedValueOnce(new Response('zip')).mockResolvedValueOnce(Response.json({ ok: true }));
    vi.stubGlobal('fetch', net);
    for (const id of [1, 3]) {
      const style = { id: 'codex_style_' + id, name: '本地名称', prefixTags: '私人词', negativeTags: '', updatedAt: '' };
      vi.mocked(inspectStylePresetsBackupFile).mockResolvedValueOnce({ presets: [style], coverFiles: new Map() });
      vi.mocked(commitSelectiveStylePresetsImport).mockResolvedValueOnce({ added: 1, overwritten: 0, skipped: 0, coverCount: 0,
        idRemap: new Map([[style.id, 'local_' + id]]) });
    }
    const result = await collectSelection([1, 2, 3].map(id => ({ id } as Recipe)), true, new AbortController().signal, vi.fn());
    expect(result.saved).toEqual([1, 3]);
    expect(result.text).toContain('#2 不可用');
    expect(net).toHaveBeenLastCalledWith(expect.stringMatching(/\/api\/codex\/imports$/),
      expect.objectContaining({ method: 'POST', body: '{"ids":[1,3]}' }));
    expect(importNaiv4vibeFiles).not.toHaveBeenCalled();
  });

  it('停止保留完成项，Vibe 后置失败和网页同步失败都不重复建画风', async () => {
    session.value = 'test';
    const stop = new AbortController();
    const style = { id: 'codex_style_8', name: '墨色', prefixTags: 'ink', negativeTags: '', updatedAt: '' };
    vi.mocked(inspectStylePresetsBackupFile).mockResolvedValue({ presets: [style], coverFiles: new Map() });
    vi.mocked(commitSelectiveStylePresetsImport).mockResolvedValue({ added: 1, overwritten: 0, skipped: 0, coverCount: 0,
      idRemap: new Map([[style.id, 'local_copy']]) });
    vi.mocked(importNaiv4vibeFiles).mockRejectedValue(new Error('空间不足'));
    const net = vi.fn().mockResolvedValueOnce(new Response('zip')).mockResolvedValueOnce(
      Response.json({ identifier: 'novelai-vibe-transfer', image: 'dGVzdA==' })).mockResolvedValueOnce(new Response('', { status: 503 }));
    vi.stubGlobal('fetch', net);
    const result = await collectSelection([{ id: 8, vibeBundleUrl: '/vibe' }, { id: 9 }] as Recipe[], true, stop.signal, () => stop.abort());
    expect(result.saved).toEqual([8]);
    expect(result.text).toContain('Vibe 保存失败');
    expect(result.text).toContain('网页记录未同步');
    expect(commitSelectiveStylePresetsImport).toHaveBeenCalledTimes(1);
    expect(net).toHaveBeenCalledTimes(3);
  });

  it('回传仅包含编辑过的画风和采样配置', () => {
    expect(remixBody({ id: 'local', name: '墨色', prefixTags: 'ink', negativeTags: 'blur', updatedAt: '',
      previewPath: '/user/files/private.webp', catalogRef: 'codex:8', tags: ['个人收藏'],
      boundRecipe: { steps: 25, cfgScale: 5, sampler: 'test', vibeIds: ['local-ref'] },
    })).toEqual({ title: '墨色', prefixTags: 'ink', negativeTags: 'blur', suffixTags: '', steps: 25, cfgScale: 5, sampler: 'test' });
  });

  it('保留来源，Vibe 指向实际副本，不覆盖原画风', async () => {
    const input = { id: 'codex_style_8', name: '墨色', prefixTags: 'ink', negativeTags: '', updatedAt: '' };
    vi.mocked(inspectStylePresetsBackupFile).mockResolvedValue({ presets: [input], coverFiles: new Map() });
    vi.mocked(commitSelectiveStylePresetsImport).mockResolvedValue({ added: 1, overwritten: 0, skipped: 0, coverCount: 0,
      idRemap: new Map([[input.id, 'local_copy']]) });
    vi.mocked(importNaiv4vibeFiles).mockResolvedValue({ imported: 1, skippedDuplicates: 0, autoBound: 1, extractedStyles: 0 });
    vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce(new Response('zip')).mockResolvedValueOnce(
      Response.json({ identifier: 'novelai-vibe-transfer', image: 'dGVzdA==' })));
    try {
      await collect({ id: 8 } as Recipe, true);
      expect(commitSelectiveStylePresetsImport).toHaveBeenCalledWith([expect.objectContaining({ catalogRef: 'codex:8' })],
        expect.any(Map), { mode: 'merge', dupStrategy: 'copy' });
      expect(importNaiv4vibeFiles).toHaveBeenCalledWith(expect.any(Array), expect.any(Function), 'local_copy');
    } finally { vi.unstubAllGlobals(); }
  });
});
