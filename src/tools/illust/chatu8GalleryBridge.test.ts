import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { toBase64Utf8 } from '../../core/base64';
import { collectChatu8ChatIllustrations, invalidateChatu8GalleryCache, listChatu8ServerGroups, md5Hex } from './chatu8GalleryBridge';

const request = vi.fn<typeof fetch>();
const cfg: Record<string, unknown> = { jiuguanchucun: 'false' };
const host = {
  extensionSettings: {} as Record<string, unknown>,
  accountStorage: {},
  currentUser: { handle: 'A' },
  getRequestHeaders: () => ({ 'X-CSRF-Token': 'fixture' }),
};
const chat = (tag: string) => [{ mes: '<image>' + tag + '</image>' }];
const group = (name: string) => ({ images: [{ path: 'user/images/chatu8/' + name + '.png', uuid: name }] });
const key = md5Hex('春天');
const file = (name: string) => JSON.stringify({ [key]: group(name) });
const urls = (tag: string, done?: () => void) => collectChatu8ChatIllustrations(chat(tag), done).map(x => x.item.imageUrl);

beforeEach(() => {
  vi.stubGlobal('window', { location: { origin: 'https://host.invalid' }, SillyTavern: { getContext: () => host } });
  vi.stubGlobal('fetch', request);
  host.currentUser.handle = 'A';
  host.extensionSettings = { 'st-chatu8': cfg };
  delete cfg.jiuguanStorage;
  invalidateChatu8GalleryCache();
});
afterEach(() => {
  request.mockReset();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

it('无插件或没有插图标记时不取索引', () => {
  collectChatu8ChatIllustrations([{ mes: '正文' }]);
  host.extensionSettings = {};
  expect(urls('春天')).toEqual([]);
  expect(request).not.toHaveBeenCalled();
});

it('全目录与本档并发时共用一次下载，跨目录补缺不混入聊天', async () => {
  cfg.jiuguanStorage = { [key]: group('old'), [md5Hex('冬日')]: group('winter') };
  request.mockResolvedValue(Response.json({ [key]: group('new'), [md5Hex('秋天')]: group('autumn') }));
  const all = listChatu8ServerGroups();
  const notify = vi.fn();
  urls('春天', notify);
  expect((await all).map(g => g.images?.[0].uuid).sort()).toEqual(['autumn', 'new', 'winter']);
  expect(notify).toHaveBeenCalledOnce();
  expect(urls('春天')).toEqual(['/user/images/chatu8/new.png']);
  expect(request).toHaveBeenCalledOnce();
});

it('上传未完成时不轮询，到合并上传窗口后按需重查，旧回包不覆盖新查询', async () => {
  vi.useFakeTimers({ toFake: ['Date'] });
  let finish!: (r: Response) => void;
  request.mockResolvedValueOnce(Response.json({})).mockReturnValueOnce(new Promise(resolve => { finish = resolve; }))
    .mockResolvedValueOnce(new Response(file('ready')));
  const notify = vi.fn();
  urls('春天', notify);
  await vi.waitFor(() => expect(notify).toHaveBeenCalledOnce());
  expect(urls('春天')).toEqual([]);
  vi.setSystemTime(Date.now() + 16_000);
  expect(request).toHaveBeenCalledOnce();
  urls('春天', notify);
  expect(request).toHaveBeenCalledTimes(2);
  invalidateChatu8GalleryCache();
  urls('春天', notify);
  await vi.waitFor(() => expect(notify).toHaveBeenCalledTimes(2));
  finish(new Response(file('old')));
  await new Promise(resolve => setTimeout(resolve, 0));
  expect(urls('春天')).toEqual(['/user/images/chatu8/ready.png']);
  expect(notify).toHaveBeenCalledTimes(2);
});

it('跨目录读取中账号存储被替换时不返回旧目录或旧设置', async () => {
  cfg.jiuguanStorage = { [key]: group('old') };
  request.mockResolvedValue(new Response(file('foreign')));
  const all = listChatu8ServerGroups();
  host.accountStorage = {};
  expect(await all).toEqual([]);
});

it.each(['json', 'base64', 'data'])('只读外置 %s，当前存储开关关闭也能看历史图，合并并发读取', async mode => {
  const payload = file('雪');
  request.mockResolvedValue(new Response(mode === 'json' ? payload : (mode === 'data' ? 'data:image/png;base64,' : '') + toBase64Utf8(payload)));
  const refresh = vi.fn();
  const msgs = [{ mes: '', swipe_id: 1, extra: { images: { 0: [{ tag: ' 春天 ' }] } } }];
  const before = JSON.stringify([cfg, msgs]);
  expect(collectChatu8ChatIllustrations(msgs,refresh)).toEqual([]);
  collectChatu8ChatIllustrations(msgs,refresh);
  await vi.waitFor(() => expect(refresh).toHaveBeenCalledOnce());
  expect(collectChatu8ChatIllustrations(msgs)[0]).toMatchObject({
    floor: 0, isHistory: true, item: { imageUrl: '/user/images/chatu8/%E9%9B%AA.png', assembled: { fullPrompt: '春天' } },
  });
  expect(request).toHaveBeenCalledOnce();
  expect(request).toHaveBeenCalledWith('/user/images/chatu8List/图片缓存列表.png', expect.objectContaining({
    method: 'GET', credentials: 'same-origin', redirect: 'error', headers: host.getRequestHeaders(),
  }));
  expect(JSON.stringify([cfg,msgs])).toBe(before);
});

it('迁移期间同组以外置为准，未迁移的组沿用旧设置，过滤视频后保持所选图片', async () => {
  const old = Object.freeze({ [key]: group('old'), [md5Hex('夏天')]: group('other') });
  cfg.jiuguanStorage = old;
  request.mockResolvedValue(Response.json({ [key]: { images: [
    { isVideo: true, path: 'user/images/movie.mp4' }, ...group('selected').images, ...group('more').images,
  ], index: 1 } }));
  const msgs = [...chat('春天'),...chat('夏天')];
  const notify = vi.fn();
  expect(collectChatu8ChatIllustrations(msgs,notify)[0].item.imageUrl).toContain('/old.png');
  await vi.waitFor(() => expect(notify).toHaveBeenCalledOnce());
  const [first,second] = collectChatu8ChatIllustrations(msgs);
  expect(first.item.imageUrl).toContain('/selected.png');
  expect(first.item.versions?.map(v => v.imageUrl)).toEqual(['/user/images/chatu8/more.png','/user/images/chatu8/selected.png']);
  expect(second.item.imageUrl).toContain('/other.png');
  expect(cfg.jiuguanStorage).toBe(old);
});

it('切档后按新楼层重扫，旧档异步回包不创建任何楼层或补写消息', async () => {
  let finish!: (r:Response) => void;
  request.mockReturnValue(new Promise(resolve=>{finish = resolve;}));
  const a = chat('春天'), b = [{mes:'正文'}, ...chat('夏天')];
  const notify = vi.fn();
  collectChatu8ChatIllustrations(a,notify);
  collectChatu8ChatIllustrations(b,notify);
  finish(Response.json({[key]:group('a'),[md5Hex('夏天')]:group('b')}));
  await vi.waitFor(() => expect(notify).toHaveBeenCalledOnce());
  expect(collectChatu8ChatIllustrations(b).map(x=>[x.floor,x.item.imageUrl])).toEqual([[1,'/user/images/chatu8/b.png']]);
  expect(a).toEqual(chat('春天'));
  expect(b).toEqual([{mes:'正文'},...chat('夏天')]);
});

it('同标签切账号，丢弃旧账号的迟到响应',async()=>{
  let finish!: (r:Response) => void;
  request.mockReturnValueOnce(new Promise(resolve=>{finish = resolve;})).mockResolvedValueOnce(new Response(file('new')));
  const old = vi.fn(), current = vi.fn();
  urls('春天',old);
  host.currentUser.handle = 'B';
  expect(urls('春天',current)).toEqual([]);
  await vi.waitFor(()=>expect(current).toHaveBeenCalledOnce());
  finish(new Response(file('old')));
  await new Promise(resolve=>setTimeout(resolve,0));
  expect(urls('春天')).toEqual(['/user/images/chatu8/new.png']);
  expect(old).not.toHaveBeenCalled();
});

it.each([404,503,'broken','offline'])('外置索引 %s 时保留旧图，按需刷新后能恢复', async status => {
  const warn = vi.spyOn(console,'warn').mockImplementation(()=>{});
  cfg.jiuguanStorage = { [key]:group('legacy') };
  if (status === 'offline') request.mockRejectedValueOnce(new TypeError('offline'));
  else request.mockResolvedValueOnce(typeof status === 'number' ? new Response(null,{ status }) : new Response('not json!'));
  request.mockResolvedValueOnce(new Response(file('ready')));
  expect(urls('春天')[0]).toContain('/legacy.png');
  await new Promise(resolve=>setTimeout(resolve,0));
  expect(urls('春天')[0]).toContain('/legacy.png');
  expect(request).toHaveBeenCalledOnce();
  expect(warn).toHaveBeenCalledTimes(status === 404 ? 0 : 1);
  invalidateChatu8GalleryCache();
  const notify = vi.fn();
  urls('春天',notify);
  await vi.waitFor(()=>expect(notify).toHaveBeenCalledOnce());
  expect(urls('春天')[0]).toContain('/ready.png');
});

it('不从外置文件引入外链、越界路径、缓存目录或缩略图',async()=>{
  request.mockResolvedValue(Response.json({[key]:{images:[
    'https://external.invalid/user/images/a.png','/user/images/%2e%2e/fake.png','/user/images/chatu8List/index.png',
    '/user/images/chatu8/thumb_abcde12345.png','/user/images/chat/ok.png',
  ].map(path=>({path}))}}));
  const notify = vi.fn();
  urls('春天',notify);
  await vi.waitFor(()=>expect(notify).toHaveBeenCalledOnce());
  expect(collectChatu8ChatIllustrations(chat('春天'))[0].item).toMatchObject({ imageUrl:'/user/images/chat/ok.png' });
  expect(collectChatu8ChatIllustrations(chat('春天'))[0].item.versions).toBeUndefined();
});
