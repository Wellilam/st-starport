import {beforeEach,afterEach,it,expect,vi} from 'vitest';
import {computeStoryFingerprint,defaultIllustConfig,BUILTIN_BONUS_THEMES,type DirectorScenePlan} from '../../core/illust';
import {resetIllustGatesForTest} from '../../core/illustRateLimit';
import {settings,type Any} from '../../st/st';
import {apiVaultEntries,ensureApiVaultLoaded} from '../studio/apiVault';
import {listImageTasks,acknowledgeImageTask,floorImageTask} from './astraImageTasks';
import {captureIllustrationTarget} from './bonusRun';
import {readStoryDrafts, needsOrderCheck} from './storyDraft';
import {emptyRosterFields} from '../../core/charRoster';
const plan:DirectorScenePlan={cast:'scenery',anchorText:'岸上',captionZh:'港口',sceneTags:'harbor, blue sky, rain, boats',interactionTags:'',charDynamicTags:'',userDynamicTags:''};
let room:Any,engine:typeof import('./engine');
const png='iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';
const mk=(id:string)=>({id,nativeProfileId:id,name:'站点 '+id,mode:'cc' as const,group:'测试',source:'custom',url:'https://'+id+'.invalid/v1',apiKey:'fixture-'+id,model:'gpt-image-2',updatedAt:1});
const msg=()=>({mes:'岸上有许多船只，天空晴朗，夕阳的光打在船身上。',swipe_id:0,extra:{},is_user:false});
let requested:{host:string;model:string;auth:string;prompt:string;negative?:string}[],uploads:number,downloads:number;
let naiPreviewOrder=false;
let onGenerate:(request:RequestInit,url:string)=>Promise<Response>;
beforeEach(async()=>{
 room={extensionSettings:{},chat:[msg(),msg(),msg()],chatMetadata:{},chatId:'route-test',characterId:0,name1:'User',name2:'Sailor',characters:[{name:'Sailor',avatar:'fixture.png'}],
 getRequestHeaders:()=>({'Content-Type':'application/json'}),saveChatDebounced:()=>{},saveSettingsDebounced:()=>{},eventTypes:{},eventSource:{on:()=>{},emit:()=>{}}};
 const w={SillyTavern:{getContext:()=>room},location:{origin:'https://tavern.invalid'},addEventListener:()=>{},dispatchEvent:()=>{},toastr:{info:()=>{},warning:()=>{},success:()=>{},error:()=>{}}};
 vi.stubGlobal('window',w);vi.stubGlobal('document',{addEventListener:()=>{},querySelector:()=>null,querySelectorAll:()=>[],getElementById:()=>null});
 requested=[];uploads=0;downloads=0;naiPreviewOrder=false;
 onGenerate=async()=>Response.json({data:[{b64_json:png}]});
 vi.stubGlobal('fetch',vi.fn(async(input:string,init:RequestInit={})=>{
  if(input==='/api/images/upload')return Response.json({path:'/user/images/fixture/'+(++uploads)+'.png'});
  if(input==='https://asset.invalid/preview.png' || input==='https://asset.invalid/final.png'){
   downloads++;return new Response(Uint8Array.from(atob(png), c=>c.charCodeAt(0)),{headers:{'Content-Type':'image/png'}});
  }
  if(input.startsWith('https://') && input.endsWith('/user/subscription'))return Response.json({});
  if(input.startsWith('https://') && input.endsWith('/ai/generate-image')){
   const b=JSON.parse(init.body as string);
   requested.push({host:new URL(input).host,model:b.model,auth:new Headers(init.headers).get('Authorization')||'',prompt:b.input,negative:b.parameters.negative_prompt});
   return naiPreviewOrder?Response.json({state:'running',data:[{b64_json:png}]}):
    new Response(Uint8Array.from(atob(png),c=>c.charCodeAt(0)),{headers:{'Content-Type':'image/png'}});
  }
  if(input.startsWith('https://') && input.endsWith('/images/generations')){const b=JSON.parse(init.body as string);requested.push({host:new URL(input).host,model:b.model,auth:new Headers(init.headers).get('Authorization')||'',prompt:b.prompt});return onGenerate(init,input);}
  throw Error('unexpected fixture request '+input);
 }));
 engine=await import('./engine');
 await ensureApiVaultLoaded();apiVaultEntries.value=['a','b','c','d'].map(mk);
 settings().illust={...defaultIllustConfig(),enabled:true,autoGenerate:true,concurrency:1,backend:'openai',oaiApiRef:undefined,oaiApiKey:'initial-not-for-routing',oaiApiUrl:'https://global.invalid/v1',oaiModel:'gpt-image-2',oaiProtocol:'images',autoLockCharacters:false,
 sceneSettings:{sfw:{backend:'openai',model:'gpt-image-2'},nsfw:{backend:'openai',model:'gpt-image-2'},nsfwWords:'otherlane',
 rules:[{keywords:'rain',positive:'seagulls',negative:'blur',styleId:'gpt-rule',remove:''}],
 lines:{sfw:{backend:'openai',ref:'vault:a',backups:[{ref:'vault:b'}]},nsfw:{backend:'openai',ref:'vault:c',backups:[{ref:'vault:d'}]}}}};
 settings().stylePresets={'gpt-rule':{id:'gpt-rule',name:'Rule style',prefixTags:'museum print',negativeTags:'watermark',updatedAt:'2026'}};
},15000);
afterEach(()=>{vi.unstubAllGlobals();resetIllustGatesForTest();});

function storyDirector(scenes = [plan]) {
  room.generateRaw = vi.fn(async () => JSON.stringify({ scenes }));
  room.saveChat = vi.fn(async () => true);
  settings().illust!.maxImages = 3;
  settings().illust!.sceneSettings!.lines = undefined;
  return room.generateRaw;
}

it('待画：先保存 Tag，刷新后只补失败图，成功图、原文和重试种子不变', async () => {
  const director = storyDirector([plan, { ...plan, sceneTags: 'lighthouse, night', anchorText: '夕阳' }]);
  const original = room.chat[1].mes;
  const snapshots: string[] = [];
  room.saveChat = async () => { snapshots.push(JSON.stringify(room.chat[1])); return true; };
  onGenerate = async () => requested.length === 1 ? Response.json({ data: [{ b64_json: png }] })
    : new Response('rejected', { status: 403 });
  await engine.generateIllustrationForMessage(1);
  expect(snapshots.length).toBeGreaterThan(0);
  expect(readStoryDrafts(JSON.parse(snapshots[0]))).toHaveLength(2);
  expect(JSON.stringify(room.chat[1])).not.toContain('initial-not-for-routing');
  room.chat[1] = JSON.parse(snapshots.at(-1)!);
  const [failed] = readStoryDrafts(room.chat[1]);
  expect(failed).toMatchObject({ number: 2, state: 'failed', plan: { sceneTags: 'lighthouse, night' } });
  expect(failed.last?.model).toBe('gpt-image-2');
  expect(engine.readMessageIllustrations(room.chat[1])).toHaveLength(1);
  expect(await engine.generateIllustrationForMessage(1,{isAutoTrigger:true})).toBeNull();
  onGenerate = async () => Response.json({ data: [{ b64_json: png }] });
  const [result] = await Promise.all([engine.retryStoryDraft(1,failed), engine.retryStoryDraft(1,failed)]);
  expect(result?.seed).toBe(failed.seed);
  expect(result).toBeTruthy();
  expect(requested).toHaveLength(3);
  expect(requested[2].prompt).toBe(requested[1].prompt);
  expect(director).toHaveBeenCalledOnce();
  expect(room.chat[1].mes).toBe(original);
  expect(readStoryDrafts(room.chat[1])).toHaveLength(0);
  expect(engine.readMessageIllustrations(room.chat[1])).toHaveLength(2);
  expect(readStoryDrafts(JSON.parse(snapshots.at(-1)!))).toHaveLength(0);
  expect(engine.readMessageIllustrations(JSON.parse(snapshots.at(-1)!))).toHaveLength(2);
  await engine.retryStoryDraft(1,failed);
  expect(requested).toHaveLength(3);
}, 12000);

it('待画：保存失败不提交，修改和删除仅影响当前回复，旧按钮不可用', async () => {
  storyDirector();
  room.chat[1].swipe_info = [{extra:{}}];
  room.saveChat = async () => false;
  await engine.generateIllustrationForMessage(1);
  expect(requested).toHaveLength(0);
  const message = room.chat[1];
  const [draft] = readStoryDrafts(message);
  expect(draft.state).toBe('unsaved');
  room.saveChat = async () => true;
  message.swipe_id = 1;
  expect(readStoryDrafts(message)).toHaveLength(0);
  expect(await engine.retryStoryDraft(1,draft)).toBeNull();
  message.swipe_id = 0;
  const text = message.mes;
  message.mes += '换了剧情';
  expect(readStoryDrafts(message)).toHaveLength(0);
  message.mes = text;
  expect(await engine.updateStoryDraft(1,draft,{plan:{...draft.plan,sceneTags:'sunset'},negative:'blur'})).toBe(true);
  expect(await engine.updateStoryDraft(1,draft,null)).toBe(false);
  const [edit] = readStoryDrafts(message);
  expect(edit.plan.sceneTags).toBe('sunset');
  expect(edit.negative).toBe('blur');
  expect(await engine.updateStoryDraft(1,edit,null)).toBe(true);
  expect(readStoryDrafts(JSON.parse(JSON.stringify(message)))).toEqual([]);
  expect(requested).toHaveLength(0);
});

it.each(['pending','disconnect','upload'])('待画：%s 不重复下单，恢复时仍需检查订单', async mode => {
  const director = storyDirector();
  onGenerate = async () => {
    if (mode === 'disconnect') throw new TypeError('test-only-secret');
    if (mode === 'pending') return Response.json({status:'queued', task_id:'ignored'});
    return Response.json({data:[{b64_json:png}]});
  };
  const originalFetch = fetch;
  if (mode === 'upload') vi.stubGlobal('fetch', (url:string, opts:RequestInit) =>
    url === '/api/images/upload' ? new Response(null,{status:413}) : originalFetch(url,opts));
  await engine.generateIllustrationForMessage(1);
  const serialized = JSON.stringify(room.chat);
  expect(serialized).not.toContain('test-only-secret');
  expect(serialized).not.toContain(png);
  const [draft] = readStoryDrafts(JSON.parse(serialized)[1]);
  expect(needsOrderCheck(draft)).toBe(true);
  expect(draft.state).toBe(mode === 'upload' ? 'download' : 'check');
  room.Popup = {show:{confirm: vi.fn(async () => false)}};
  await engine.retryStoryDraft(1,readStoryDrafts(room.chat[1])[0]);
  expect(room.Popup.show.confirm).toHaveBeenCalledOnce();
  await engine.retryFloorIllustration(1);
  // The chat panel must not start a new paid batch over an unresolved order.
  expect(await engine.generateIllustrationForMessage(1)).toBeNull();
  expect(requested).toHaveLength(1);
  expect(director).toHaveBeenCalledOnce();
});

it('待画：首条回复只有顶层旧图时，保存和删除草稿均保留原图', async () => {
  storyDirector();
  const m = room.chat[1];
  m.extra.starmap_illust = [{id:'legacy',imageUrl:'user/images/fixture/old.png',plan}];
  const visible = () => engine.readMessageIllustrations(m).map(x => x.id);
  expect(visible()).toEqual(['legacy']);
  onGenerate = async () => new Response('rejected',{status:403});
  await engine.generateIllustrationForMessage(1);
  expect(visible()).toEqual(['legacy']);
  const [draft] = readStoryDrafts(m);
  expect(await engine.updateStoryDraft(1,draft,null)).toBe(true);
  expect(visible()).toEqual(['legacy']);
});

it('待画：整楼停止后仅已发请求需核单，发包前已保存种子', async () => {
  storyDirector([plan, {...plan, anchorText:'夕阳', sceneTags:'sunset, boats'}]);
  let saved = '';
  room.saveChat = async () => { saved = JSON.stringify(room.chat[1]); return true; };
  onGenerate = async () => {
    engine.cancelFloorGeneration(1, {quiet:true});
    throw new DOMException('停止', 'AbortError');
  };
  await engine.generateIllustrationForMessage(1);
  expect(requested).toHaveLength(1);
  const drafts = readStoryDrafts(JSON.parse(saved));
  expect(drafts.map(needsOrderCheck)).toEqual([true, false]);
  expect(drafts[0].seed).toEqual(expect.any(Number));
  expect(drafts[0].seed).toBe(readStoryDrafts(room.chat[1])[0].seed);
  expect(readStoryDrafts(room.chat[1]).map(needsOrderCheck)).toEqual([true, false]);
});

it('待画：仅安排延迟保存不算写入成功，不发付费请求', async () => {
  storyDirector();
  delete room.saveChat;
  await engine.generateIllustrationForMessage(1);
  expect(requested).toHaveLength(0);
  expect(readStoryDrafts(room.chat[1])).toMatchObject([{state:'unsaved'}]);
});

it('待画：取得发包名额后保存失败，不提交图片，保留可恢复的 Tag', async () => {
  storyDirector();
  room.saveChat = vi.fn().mockResolvedValueOnce(true).mockResolvedValue(false);
  await engine.generateIllustrationForMessage(1);
  expect(requested).toHaveLength(0);
  expect(readStoryDrafts(room.chat[1])).toMatchObject([{state:'unsaved'}]);
});

it('待画：同一回复改写后另行生图，恢复正文仍保留先前的失败草稿', async () => {
  storyDirector();
  const message = room.chat[1];
  const original = message.mes;
  onGenerate = async () => new Response('denied', {status:403});
  await engine.generateIllustrationForMessage(1);
  const [draft] = readStoryDrafts(message);
  message.mes += '晚风吹过。';
  expect(readStoryDrafts(message)).toEqual([]);
  resetIllustGatesForTest();
  onGenerate = async () => Response.json({ data:[{b64_json:png}] });
  expect(await engine.generateIllustrationForMessage(1)).toBeTruthy();
  expect(readStoryDrafts(message)).toEqual([]);
  message.mes = original;
  expect(readStoryDrafts(JSON.parse(JSON.stringify(message)))).toEqual([draft]);
});

it('待画：保存期间切换聊天，不出图、不写入新聊天', async () => {
  storyDirector();
  room.saveChat = async () => { room.chatId = 'other'; room.chat[1] = msg(); return true; };
  await engine.generateIllustrationForMessage(1);
  expect(requested).toHaveLength(0);
  expect(readStoryDrafts(room.chat[1])).toHaveLength(0);
});

it('待画：在另一条回复生图后，切回第一条仍可恢复原 Tag', async () => {
  storyDirector();
  const m = room.chat[1];
  onGenerate = async () => new Response('denied', {status:403});
  await engine.generateIllustrationForMessage(1);
  const first = readStoryDrafts(m)[0];
  m.swipe_id = 1;
  m.extra = structuredClone(m.extra);
  expect(readStoryDrafts(m)).toEqual([]);
  resetIllustGatesForTest();
  await engine.generateIllustrationForMessage(1);
  const second = readStoryDrafts(m)[0];
  expect(second.id).not.toBe(first.id);
  m.swipe_id = 0;
  m.extra = structuredClone(m.swipe_info[0].extra);
  expect(readStoryDrafts(m)).toEqual([first]);
  expect(await engine.retryStoryDraft(1,second)).toBeNull();
  expect(requested).toHaveLength(2);
});

it('待画：生图响应晚于换楼时，不把成品或待画 Tag 写入替换消息', async () => {
  storyDirector();
  onGenerate = async () => {
    room.chat[1] = msg();
    return Response.json({data:[{b64_json:png}]});
  };
  expect(await engine.generateIllustrationForMessage(1)).toBeNull();
  expect(requested).toHaveLength(1);
  expect(readStoryDrafts(room.chat[1])).toEqual([]);
  expect(engine.readMessageIllustrations(room.chat[1])).toEqual([]);
});
const taskPath = '/api/astra/image-tasks';
const hostedUrl = '/user/images/astra-illust/550e8400-e29b-41d4-a716-446655440000.png';
function mockTasks(respond: (path:string, order:Any) => Response | Promise<Response>) {
  const host = {isAstraHost:true, hasCapability:(key:string)=>['image-tasks','secret-relay-image','secret-relay-novelai'].includes(key),
    fetchCapabilities:async()=>({userHandle:'测试'}),orbitView:async()=>({account:'测试'})};
  vi.stubGlobal('__ASTRA_HOST__',host);
  room.getRequestHeaders=()=>({'X-CSRF-Token':'fixture','Content-Type':'application/json'});
  room.saveChat=vi.fn(async()=>true);
  const posts:Any[]=[],paths:string[]=[],extra:string[]=[];
  const headers: Headers[]=[];
  vi.stubGlobal('fetch',vi.fn(async (url:string,init:RequestInit={})=>{
    if(url==='/api/astra/relay/novelai' && JSON.parse(String(init.body)).action==='subscription')
      return Response.json({trainingStepsLeft:{fixedTrainingStepsLeft:100}});
    if(!url.startsWith(taskPath)) {extra.push(url);throw Error('unexpected '+url);}
    const path=url.slice(taskPath.length);
    headers.push(new Headers(init.headers));
    paths.push((init.method || 'GET')+path);
    if(!path && init.method==='POST')posts.push(JSON.parse(String(init.body)));
    if(path.endsWith('/ack'))return new Response(null,{status:204});
    return respond(path, posts.at(-1));
  }));
  return {posts,paths,extra,host,headers};
}
const ready=(order:Any)=>Response.json({id:order.id,kind:order.kind,target:order.target,state:'ready',url:hostedUrl,createdAt:123});

it.each(['http','path','network'])('成品上传失败时只提供原图下载，不重发也不内联到存档 (%s)',async kind=>{
  const warning=vi.fn(),error=vi.fn();
  Object.assign(window.toastr!,{warning,error});
  const link={href:'',download:'',click:vi.fn()};
  Object.assign(document,{createElement:()=>link});
  const original=fetch;
  vi.stubGlobal('fetch',vi.fn(async (url:string,init:RequestInit)=>{
    if(url!=='/api/images/upload')return original(url,init);
    if(kind==='network')throw new TypeError('offline');
    return kind==='http'?new Response(null,{status:413}):Response.json({path:'data:image/png;base64,'+png});
  }));
  expect(await engine.generateManualFloorIllustration(0,'boats, sea',{mode:'en-tags',cast:'scenery'})).toBeNull();
  expect(requested).toHaveLength(1);
  expect(JSON.stringify([room.chat,room.chatMetadata])).not.toContain(png);
  expect(room.chat[0].extra.starmap_illust).toBeUndefined();
  expect(error).not.toHaveBeenCalled();
  const download=warning.mock.calls.find(([, ,options])=>options?.timeOut===0);
  download![2].onclick();
  expect(link.href).toBe('data:image/png;base64,'+png);
  expect(link.click).toHaveBeenCalledOnce();
});

it.each(['image','novelai'])('Astra %s 托管原请求，落盘后确认，不下载或再上传',async kind=>{
  const {posts,paths,extra,headers}=mockTasks((_,order)=>ready(order));
  if(kind==='novelai')Object.assign(settings().illust!,{sceneSettings:undefined,backend:'novelai',naiTransport:'auto',naiApiKey:'fixture-nai',naiModel:'nai-diffusion-4-5-full'});
  let beforeAck:string[]=[];
  room.saveChat=vi.fn(async()=>{beforeAck=paths.slice();return true});
  const result=await engine.generateManualFloorIllustration(0,'boats, sea',{mode:'en-tags',cast:'scenery'});
  expect(extra).toEqual([]);
  expect(posts).toHaveLength(1);
  const order=posts[0];
  expect(order.kind).toBe(kind);
  expect(order.id).toMatch(/^[0-9a-f-]{36}$/);
  expect(order.target).toMatch(/^[a-f0-9]{64}$/);
  expect(order.request.apiKey).toBe(kind==='novelai'?'fixture-nai':'fixture-a');
  expect(order.request.payload[kind==='novelai'?'input':'prompt']).toContain('boats');
  expect(result?.imageUrl).toBe(hostedUrl);
  expect(beforeAck).toEqual(['POST']);
  expect(paths).toEqual(['POST','POST/'+order.id+'/ack']);
  for(const h of headers){
    expect(h.get('X-Astra-Account')).toBe(encodeURIComponent('测试'));
    expect(h.get('X-CSRF-Token')).toBe('fixture');
  }
});

it.each(['image','novelai'])('Astra %s 冷启动等能力确认，旧单冲突时不走旧接口',async kind=>{
  const {host,posts,extra,paths}=mockTasks(()=>new Response(null,{status:409}));
  if(kind==='novelai')Object.assign(settings().illust!,{sceneSettings:undefined,backend:'novelai',naiTransport:'auto',naiApiKey:'fixture-nai',naiModel:'nai-diffusion-4-5-full'});
  let discovered=false;
  host.hasCapability=key=>key==='image-tasks'?discovered:key.startsWith('secret-relay-');
  host.fetchCapabilities=async()=>{await Promise.resolve();discovered=true;return {userHandle:'测试'}};
  await engine.generateManualFloorIllustration(0,'boats, sea',{mode:'en-tags',cast:'scenery'});
  expect(posts.map(p=>p.kind)).toEqual([kind]);
  expect(paths).toEqual(['POST']);
  expect(extra).toEqual([]);
});

it('Astra 已接单后重新打开页面，探测失败不发新单也不换线',async()=>{
  const {host,paths,extra}=mockTasks((_,order)=>Response.json({...order,state:'pending',createdAt:123}));
  await engine.generateManualFloorIllustration(0,'boats, sea',{mode:'en-tags',cast:'scenery'});
  resetIllustGatesForTest();
  host.hasCapability=key=>key==='secret-relay-image';
  host.fetchCapabilities=vi.fn(async()=>{throw Error('offline')});
  await engine.generateManualFloorIllustration(0,'boats, sea',{mode:'en-tags',cast:'scenery'});
  expect(host.fetchCapabilities).toHaveBeenCalledTimes(1);
  expect(paths).toEqual(['POST']);
  expect(extra).toEqual([]);
});

it.each(['running','disconnect'])('Astra %s 后只用原 id 查询',async mode=>{
  const {posts,paths,extra}=mockTasks((path,order)=>{
    if(path)return ready(order);
    if(mode==='disconnect')throw new TypeError('lost receipt');
    return Response.json({...order,state:'running',url:hostedUrl});
  });
  const result=await engine.generateIllustrationForMessage(0,{overridePlan:plan});
  expect(result?.imageUrl).toBe(hostedUrl);
  expect(posts).toHaveLength(1);
  expect(paths).toEqual(['POST','GET/'+posts[0].id,'POST/'+posts[0].id+'/ack']);
  expect(extra).toEqual([]);
},10000);

it.each(['pending','uncertain','failed','other','external',409,429,502])('Astra %s 不换线、重发、挂图或确认',async state=>{
  const {posts,paths,extra}=mockTasks((_,order)=>Response.json({...order,
    state:state==='other'||state==='external'||typeof state==='number'?'ready':state,
    id:state==='other'||state===409?'550e8400-e29b-41d4-a716-446655440000':order.id,
    url:state==='external'?'https://example.invalid/a.png':hostedUrl
  },{status:typeof state==='number'?state:200}));
  expect(await engine.generateIllustrationForMessage(0,{overridePlan:plan})).toBeNull();
  expect(posts).toHaveLength(1);
  expect(paths).toEqual(['POST']);
  expect(extra).toEqual([]);
  expect(engine.readMessageIllustrations(room.chat[0])).toHaveLength(0);
  expect(room.saveChat).not.toHaveBeenCalled();
});

it.each(['chat','swipe','edit','account','saveFalse','saveThrow','saveSwitch'])('Astra %s 不误挂、未确认成品可手动领取',async mode=>{
  const {host,paths,posts,extra}=mockTasks((path,order)=>{
    if(order && paths.length>1) return Response.json({tasks:[{...order,state:'ready',url:hostedUrl}]});
    if(mode==='chat')room.chatId='other';
    if(mode==='swipe')room.chat[0].swipe_id++;
    if(mode==='edit')room.chat[0].mes+='修改';
    if(mode==='account')host.orbitView=async()=>({account:'other'});
    return ready(order);
  });
  room.saveChat=vi.fn(async()=>{
    if(mode==='saveThrow')throw Error('save failed');
    if(mode==='saveSwitch')room.chatId='other';
    return mode!=='saveFalse';
  });
  await engine.generateIllustrationForMessage(0,{overridePlan:plan});
  expect(paths).toEqual(['POST']);
  expect(extra).toEqual([]);
  expect(engine.readMessageIllustrations(room.chat[0])).toHaveLength(mode.startsWith('save')?1:0);
  if(mode==='account')await expect(listImageTasks(new AbortController().signal)).rejects.toThrow('账户');
  host.orbitView=async()=>({account:'测试'});
  const {tasks,account}=await listImageTasks(new AbortController().signal);
  expect(tasks[0].url).toBe(hostedUrl);
  await acknowledgeImageTask({id:tasks[0].id,account});
  expect(paths).toEqual(['POST','GET','POST/'+posts[0].id+'/ack']);
});

it('垫图沿用 relay 文件格式，目标按原档、楼层、Swipe 与重绘 ID 隔离',async()=>{
  const {posts}=mockTasks((_,order)=>ready(order));
  const form=new FormData();
  form.append('image',new Blob(['hello'],{type:'image/png'}),'ref.png');
  form.append('prompt','fixture');
  for(const [chat,floor,swipe,id] of [['a',0,0,''],['a',0,0,''],['b',0,0,''],['a',1,0,''],['a',0,1,''],['a',0,0,'x']] as const){
    room.chatId=chat;room.chat[floor].swipe_id=swipe;
    const submit=floorImageTask(captureIllustrationTarget(room,floor),'avatar:test',id,new AbortController().signal,vi.fn(),vi.fn());
    await submit('image',{apiUrl:'https://fixture.invalid/images/edits',payload:form});
  }
  expect(posts[0].request).toMatchObject({files:[{name:'image',type:'image/png',data:btoa('hello')}],payload:{prompt:'fixture'}});
  expect(posts[0].target).toBe(posts[1].target);
  expect(new Set(posts.map(o=>o.target)).size).toBe(5);
});
it.each(['natural','tags'] as const)('manual negatives reach OpenAI %s only for this request',async mode=>{
 const config=settings().illust!;
 config.oaiPromptMode=mode;
 config.extraNegativeTags='red boats';
 const opts={mode:'en-tags',cast:'scenery'} as const;
 await engine.generateManualFloorIllustration(0,'harbor',{...opts,negativePrompt:'blue boats，BLUE BOATS'});
 await engine.generateManualFloorIllustration(1,'harbor',opts);
 expect(requested[0].prompt.match(/blue boats/gi)).toHaveLength(1);
 expect(requested[1].prompt).not.toContain('blue boats');
 if(mode==='natural') expect(requested[1].prompt).toContain('red boats');
 expect(config.extraNegativeTags).toBe('red boats');
});
it('manual NovelAI negatives merge with the preset once',async()=>{
 const config=settings().illust!;
 config.sceneSettings=undefined;
 config.backend='novelai';
 config.naiTransport='direct';
 config.naiApiKey='fixture';
 config.extraNegativeTags='red boats';
 await engine.generateManualFloorIllustration(0,'harbor',{mode:'en-tags',cast:'scenery',negativePrompt:'RED BOATS, blue boats'});
 expect(requested[0]?.negative,JSON.stringify(engine.floorErrors.value)).toContain('blue boats');
 expect(requested[0].negative!.match(/red boats/gi)).toHaveLength(1);
});
it('manual same-floor batch reaches two actual transports and persists both results, original keywords, references configuration and independent secrets',async()=>{
 const image=await engine.generateIllustrationForMessage(0,{overridePlans:[plan,plan]});
 expect(image,JSON.stringify(engine.floorErrors.value)).toBeTruthy();const out=engine.readMessageIllustrations(room.chat[0]);
 expect(out).toHaveLength(2);expect(uploads).toBe(2);
 expect(requested.map(x=>[x.host,x.model,x.auth]).sort()).toEqual([['a.invalid','gpt-image-2','Bearer fixture-a'],['b.invalid','gpt-image-2','Bearer fixture-b']]);
 expect(out.map(i=>i.assembled.sceneChoice?.styleId)).toEqual(['gpt-rule','gpt-rule']);expect(requested[0].prompt).toBe(requested[1].prompt);
 expect(out.map(i=>i.assembled.sceneChoice?.line?.name).sort()).toEqual(['站点 a','站点 b']);expect(JSON.stringify(out)).not.toContain('fixture-a');
 expect(settings().illust!.oaiApiKey).toBe('initial-not-for-routing');
});
it('整楼重画逐图沿用原分镜，按当前画风重新组装，保留原槽和历史版本',async()=>{
 const plans=[plan,{...plan,sceneTags:'otherlane, rain, lighthouse',captionZh:'灯塔'}];
 await engine.generateIllustrationForMessage(0,{overridePlans:plans,negativePrompt:'fixture avoid'});
 const originals=engine.readMessageIllustrations(room.chat[0]);
 expect(originals).toHaveLength(2);
 settings().stylePresets!['new-rule']={...settings().stylePresets!['gpt-rule'],id:'new-rule',name:'New style',prefixTags:'ink wash'};
 settings().illust!.sceneSettings!.rules![0].styleId='new-rule';
 requested=[];
 await engine.generateIllustrationForMessage(0,{redrawFloor:originals});
 const next=engine.readMessageIllustrations(room.chat[0]);
 expect(requested).toHaveLength(2);
 expect(next.map(x=>x.id)).toEqual(originals.map(x=>x.id));
 expect(next.map(x=>x.plan.sceneTags)).toEqual(originals.map(x=>x.plan.sceneTags));
 next.forEach((item,i)=>{
   expect(item.assembled.sceneChoice?.styleId).toBe('new-rule');
   expect(item.assembled.manualNegative).toBe('fixture avoid');
   expect(item.versions?.map(x=>x.imageUrl)).toEqual([originals[i].imageUrl,item.imageUrl]);
   expect(item.activeVersionIndex).toBe(1);
 });
 await engine.generateIllustrationForMessage(0,{redrawFloor:originals});
 expect(requested).toHaveLength(2);
});
it('整楼重画单张失败时只追加成功的版本，不重跑导演',async()=>{
 await engine.generateIllustrationForMessage(0,{overridePlans:[plan,plan]});
 const originals=engine.readMessageIllustrations(room.chat[0]);
 requested=[];
 onGenerate=async()=>requested.length===1?new Response('rejected',{status:403}):Response.json({data:[{b64_json:png}]});
 await engine.generateIllustrationForMessage(0,{redrawFloor:originals});
 const next=engine.readMessageIllustrations(room.chat[0]);
 expect(requested).toHaveLength(2);
 expect(next.map(x=>x.id)).toEqual(originals.map(x=>x.id));
 expect(next.filter((x,i)=>x.imageUrl===originals[i].imageUrl)).toHaveLength(1);
 expect(next.filter(x=>x.versions?.length===2)).toHaveLength(1);
 expect(engine.floorErrors.value[0]).toBeUndefined();
});
it.each(['取消','切换回复'])('整楼重画%s后不会把在途结果写回',async mode=>{
 await engine.generateIllustrationForMessage(0,{overridePlans:[plan,plan]});
 const originals=engine.readMessageIllustrations(room.chat[0]);
 expect(originals).toHaveLength(2);
 requested=[];
 onGenerate=async()=>{
   if(mode==='取消')engine.cancelFloorGeneration(0);
   else room.chat[0].swipe_id=1;
   return Response.json({data:[{b64_json:png}]});
 };
 await engine.generateIllustrationForMessage(0,{redrawFloor:originals});
 expect(requested.length).toBeGreaterThan(0);
 if(mode==='切换回复')expect(engine.readMessageIllustrations(room.chat[0])).toHaveLength(0);
 room.chat[0].swipe_id=0;
 expect(engine.readMessageIllustrations(room.chat[0])).toEqual(originals);
 expect(engine.generatingFloors.value[0]).toBeUndefined();
});
it('selection, auto-trigger and redraw honor the classified lane and append one new version instead of a duplicate',async()=>{
 const privatePlan={...plan,sceneTags:'otherlane, rain'};
 const old=await engine.generateIllustrationForMessage(0,{isAutoTrigger:true,overridePlan:privatePlan});
 expect(old,JSON.stringify(engine.floorErrors.value)).toBeTruthy();const next=await engine.generateIllustrationForMessage(1,{focusPassage:'岸上',overridePlan:plan});
 expect(next).toBeTruthy();
 const redrawn=await engine.generateIllustrationForMessage(0,{replaceIllustId:old!.id,overridePlan:privatePlan});
 expect(redrawn?.versions).toHaveLength(2);expect(engine.readMessageIllustrations(room.chat[0])).toHaveLength(1);
 expect(requested.map(i=>i.host)).toEqual(['c.invalid','a.invalid','d.invalid']);
});
it.each(['network','502','202','bad-json','403'])('never makes another billable POST after %s',async kind=>{
 onGenerate=async()=>{if(kind==='network')throw new TypeError('lost response');if(kind==='bad-json')return new Response('no image');if(kind==='202')return Response.json({id:'queued-job',status:'queued',data:[{url:'https://b.invalid/task-status/not-an-image'}]},{status:202});return new Response('failed',{status:Number(kind)});};
 expect(await engine.generateIllustrationForMessage(0,{overridePlan:plan})).toBeNull();
 expect(requested.map(x=>x.host)).toEqual(['a.invalid']);expect(uploads).toBe(0);
});
it('only posts the configured backup with its own key when primary has in-flight work, never replays or writes a canceled image',async()=>{
 let enter!:()=>void,finish!:()=>void;const incoming=new Promise<void>(r=>enter=r),hold=new Promise<void>(r=>finish=r);
 onGenerate=async(_init,url)=>{if(url.includes('a.invalid')){enter();await hold;}return Response.json({data:[{b64_json:png}]});};
 const a=engine.generateIllustrationForMessage(0,{overridePlan:plan});await incoming;
 expect(await engine.generateIllustrationForMessage(1,{overridePlan:plan})).toBeTruthy();
 engine.cancelAllIllustGenerations();finish();await a;
 expect(requested.map(r=>r.host)).toEqual(['a.invalid','b.invalid']);expect(engine.readMessageIllustrations(room.chat[0])).toHaveLength(0);
});

it('pins an already waiting task to its original profile identity when the vault is edited under the same ref',async()=>{
 settings().illust!.sceneSettings!.lines!.sfw!.backups=[];
 let enter!:()=>void,finish!:()=>void;const ready=new Promise<void>(r=>enter=r),hold=new Promise<void>(r=>finish=r);
 onGenerate=async()=>{enter();await hold;return Response.json({data:[{b64_json:png}]});};
 const active=engine.generateIllustrationForMessage(0,{overridePlan:plan});await ready;
 const pending=engine.generateIllustrationForMessage(1,{overridePlan:plan});
 await new Promise(r=>setTimeout(r,40));
 apiVaultEntries.value=apiVaultEntries.value.map(e=>e.id==='a'?{...e,url:'https://other.invalid/v1',apiKey:'fixture-other'}:e);
 finish();await active;expect(await pending).toBeNull();
 expect(requested.map(r=>r.host)).toEqual(['a.invalid']);expect(JSON.stringify(engine.floorErrors.value)).toContain('变更');
});

const preview='https://asset.invalid/preview.png';
it.each([
 {status:'queued',task_id:'fixture-order',url:preview},
 {state:'processing',url:preview},
 [{state:'processing',url:preview}],
 {data:[{status:'in_progress',url:preview}]},
 {response:{result:{task:{state:'running'}}},url:preview},
])('does not GET valid preview bytes or save another picture for HTTP 200 pending receipts %#',async body=>{
 onGenerate=async()=>Response.json(body);
 expect(await engine.generateIllustrationForMessage(0,{overridePlan:plan})).toBeNull();
 expect(requested.map(r=>r.host)).toEqual(['a.invalid']);
 expect(downloads).toBe(0);expect(uploads).toBe(0);
 expect(engine.readMessageIllustrations(room.chat[0])).toHaveLength(0);
 expect(JSON.stringify(engine.floorErrors.value)).toContain('已接单');
});
it('retrieves and persists a genuinely completed image url even with a task id',async()=>{
 onGenerate=async()=>Response.json({status:'completed',task_id:'finished-fixture',data:[{url:'https://asset.invalid/final.png'}]});
 expect(await engine.generateIllustrationForMessage(0,{overridePlan:plan})).toBeTruthy();
 expect(requested).toHaveLength(1);expect(downloads).toBe(1);expect(uploads).toBe(1);
});
it('queued blind boxes are not persisted or offered in the common failed draw retry list',async()=>{
 onGenerate=async()=>Response.json({status:'queued',url:preview});
 const onBonusResult=vi.fn(), theme=BUILTIN_BONUS_THEMES[0];
 expect(await engine.generateIllustrationForMessage(0,{bonusDraw:{themes:[theme]},overridePlan:plan,onBonusResult})).toBeNull();
 expect(engine.pendingBonusCount(0)).toBe(0);
 expect(onBonusResult.mock.calls[0][0]).toMatchObject({requested:1,cards:[],summary:expect.stringContaining('线路已接单')});
 expect(downloads).toBe(0);expect(uploads).toBe(0);expect(requested).toHaveLength(1);
});
it('NovelAI direct routing does not save embedded PNGs from a nonterminal JSON order',async()=>{
 apiVaultEntries.value=['c','d'].map(id=>({...mk(id),model:'nai-diffusion-4-5-full'}));
 const config=settings().illust!;
 config.naiTransport='direct';
 config.sceneSettings!.nsfw={backend:'novelai',model:'nai-diffusion-4-5-full'};
 config.sceneSettings!.lines!.nsfw={backend:'novelai',ref:'vault:c',backups:[{ref:'vault:d'}]};
 const privatePlan={...plan,sceneTags:'otherlane, rain'};
 naiPreviewOrder=true;
 expect(await engine.generateIllustrationForMessage(0,{overridePlan:privatePlan})).toBeNull();
 expect(JSON.stringify(engine.floorErrors.value)).toContain('已接单');
 expect(requested.map(i=>i.host)).toEqual(['c.invalid']);expect(uploads).toBe(0);
 naiPreviewOrder=false;
 expect(await engine.generateIllustrationForMessage(1,{overridePlan:privatePlan})).toBeTruthy();
 expect(requested.map(i=>i.host)).toEqual(['c.invalid','d.invalid']);expect(uploads).toBe(1);
});

it.each(['network','502','202'])('单线路 %s 不重复提交或保存预览',async kind=>{
 settings().illust!.sceneSettings!.lines=undefined;
 onGenerate=async()=>{
  if(requested.length>1)return Response.json({data:[{b64_json:png}]});
  if(kind==='network')throw new TypeError('lost response');
  return Response.json({data:[{b64_json:png}]},{status:Number(kind)});
 };
 await engine.generateIllustrationForMessage(0,{overridePlan:plan});
 expect([requested.length,uploads]).toEqual([1,0]);
});
it('漫画只续失败页',async()=>{
 const comic={...plan,directorModeId:'comic'};
 onGenerate=async()=>requested.length===2?new Response('denied',{status:403}):Response.json({data:[{b64_json:png}]});
 await engine.generateIllustrationForMessage(0,{overridePlans:[comic,{...comic,sceneTags:'rain, mountains'}]});
 expect(uploads).toBe(1);
 await engine.retryFloorIllustration(0);
 expect(requested).toHaveLength(3);
 expect(requested[2].prompt).toBe(requested[1].prompt);
 expect(engine.readMessageIllustrations(room.chat[0])).toHaveLength(2);
});
it('下载失败不补抽',async()=>{
 onGenerate=async()=>Response.json({data:[{url:'http://127.0.0.1/x.png'}]});
 await engine.generateIllustrationForMessage(0,{bonusDraw:{themes:[BUILTIN_BONUS_THEMES[0]]},overridePlan:plan});
 expect(requested).toHaveLength(1);
 expect(engine.pendingBonusCount(0)).toBe(0);
});

it('聊天改名后仍能从画廊找到原来存档里的内联图和新上传的图片',async()=>{
 const legacy='data:image/png;base64,'+png;
 room.chat[1].extra.starmap_illust=[{id:'legacy',imageUrl:legacy,plan}];
 const image=await engine.generateIllustrationForMessage(0,{overridePlan:plan});
 expect(image?.imageUrl).toBe('user/images/fixture/1.png');
 room.chatId='renamed';
 expect(engine.listCurrentChatGalleryIllustrations().map(r=>r.item.imageUrl)).toEqual(expect.arrayContaining([legacy,image!.imageUrl]));
 expect(requested).toHaveLength(1);
});
it('无 Web Locks 时非活动标签不重复自动提交',async()=>{
 vi.stubGlobal('navigator',{});
 document.hasFocus=()=>false;
 await engine.generateIllustrationForMessage(0,{isAutoTrigger:true,overridePlan:plan});
 expect(requested).toHaveLength(0);
});

it.each(['swipe','text','chat','replace'])('点击后到获锁前变更 %s，取消原任务且不下单',async change=>{
 vi.stubGlobal('navigator',{locks:{request:async(_key:string,_opts:unknown,run:(lock:unknown)=>Promise<unknown>)=>{
  await Promise.resolve();
  if(change==='swipe')room.chat[0].swipe_id=1;
  if(change==='text')room.chat[0].mes+='改了正文';
  if(change==='chat')room.chatId='another';
  if(change==='replace')room.chat[0]=msg();
  return run({});
 }}});
 expect(await engine.generateIllustrationForMessage(0,{overridePlan:plan})).toBeNull();
 expect(requested).toHaveLength(0);
 expect(uploads).toBe(0);
});

it('同楼同文不同回复独立记衣，重读和删除单条都保留其他回复',()=>{
 const floor=room.chat[1];
 const put=(outfit:string)=>engine.recordChatFloorSnapshots([{name:'苏晚',snap:{mesId:1,outfit}}]);
 const visible=()=>engine.getCharacterTimelineSnapshots('苏晚').map(s=>s.outfit);
 put('red dress');
 floor.swipe_id=1;
 expect(visible()).toEqual([]);
 put('black coat');
 room.chatMetadata=structuredClone(room.chatMetadata);
 expect(visible()).toEqual(['black coat']);
 floor.swipe_id=0;
 expect(visible()).toEqual(['red dress']);
 engine.deleteChatCharacterSnapshot('苏晚',1);
 expect(visible()).toEqual([]);
 floor.swipe_id=1;
 expect(visible()).toEqual(['black coat']);
});

it('同一回复允许续写，修改长段中间后旧记录失效，删楼也清掉不可见的记录',()=>{
 const floor=room.chat[2];
 floor.mes='开头'.repeat(36)+'红裙'+'结尾'.repeat(36);
 engine.recordChatFloorSnapshots([{name:'苏晚',snap:{mesId:2,outfit:'red dress'}}]);
 floor.mes+='走到岸边。';
 expect(engine.getCharacterTimelineSnapshots('苏晚')).toHaveLength(1);
 floor.mes=floor.mes.replace('红裙','黑衣');
 expect(engine.getCharacterTimelineSnapshots('苏晚')).toEqual([]);
 room.chat.pop();
 expect(engine.pruneChatTimelineForCurrentFloors()).toBe(1);
 expect(room.chatMetadata.starmap_char_timeline_v1).toBeUndefined();
});

it('旧版时间线的指纹仍能校验，读取时不改原记录',()=>{
 const legacy={mesId:0,outfit:'jacket',storyHash:computeStoryFingerprint(room.chat[0].mes)};
 room.chatMetadata.starmap_char_timeline_v1={'苏晚':[legacy]};
 expect(engine.getCharacterTimelineSnapshots('苏晚')[0]).toMatchObject(legacy);
 room.chat[0].mes='完全改写到另一处场景。';
 expect(engine.getCharacterTimelineSnapshots('苏晚')).toEqual([]);
 expect(room.chatMetadata.starmap_char_timeline_v1['苏晚'][0]).toBe(legacy);
});

it('旧指纹只匹配第二条，重存、删除第一条都不影响第二条',()=>{
 const floor=room.chat[1], a=floor.mes, b='黑色外套沾满了露水，她停在书店的门口。';
 Object.assign(floor,{swipes:[a,b],swipe_id:1,mes:b});
 const legacy={mesId:1,storyHash:computeStoryFingerprint(b),outfit:'black coat'};
 room.chatMetadata.starmap_char_timeline_v1={'苏晚':[legacy]};
 expect(engine.getCharacterTimelineSnapshots('苏晚')).toMatchObject([{swipeId:1,outfit:'black coat'}]);
 expect(legacy).not.toHaveProperty('swipeId');
 Object.assign(floor,{swipe_id:0,mes:a});
 engine.recordChatFloorSnapshots([{name:'苏晚',snap:{mesId:1,outfit:'red dress'}}]);
 room.chatMetadata=structuredClone(room.chatMetadata);
 engine.deleteChatCharacterSnapshot('苏晚',1);
 Object.assign(floor,{swipe_id:1,mes:b});
 expect(engine.getCharacterTimelineSnapshots('苏晚')).toMatchObject([{outfit:'black coat'}]);
});

it.each(['same','unknown'])('旧档 %s 无法确认回复时保留原记录，不覆盖或混穿',mode=>{
 const floor=room.chat[1];
 floor.swipes=[floor.mes,floor.mes];
 const legacy={mesId:1,outfit:'jacket',storyHash:mode==='same'?computeStoryFingerprint(floor.mes):undefined};
 room.chatMetadata.starmap_char_timeline_v1={'苏晚':[legacy]};
 expect(engine.getCharacterTimelineSnapshots('苏晚')).toEqual([]);
 engine.recordChatFloorSnapshots([{name:'苏晚',snap:{mesId:1,outfit:'red dress'}}]);
 expect(engine.getCharacterTimelineSnapshots('苏晚')).toMatchObject([{outfit:'red dress'}]);
 engine.deleteChatCharacterSnapshot('苏晚',1);
 expect(room.chatMetadata.starmap_char_timeline_v1['苏晚']).toMatchObject([{outfit:'jacket'}]);
});

it.each([
 ['晚晚独自走到岸边望向远处的灯塔，天已黑了。',['柳青'],['苏晚']],
 ['苏晚的妹妹，独自走到岸边望向远处的灯塔。',['柳青'],['柳青']],
 ['晚晚身旁的旅人，独自走到岸边望向远处的灯塔。',['柳青'],['柳青']],
 ['她独自走到岸边望向远处的灯塔，天已黑了。',['柳青'],['柳青']],
 ['苏晚独自走到岸边，柳青在灯塔旁向她挥手。',['柳青','晚晚'],['柳青','晚晚']],
 ['苏晚望着柳青独自走到岸边，天已经黑了。',['柳青'],['柳青']],
] as const)('只纠正正文明确指名独处者的单人分镜 %s',async (text,actors,expected)=>{
 room.saveChat=async()=>true;
 room.chat[1].mes=text;
 room.generateRaw=async()=>JSON.stringify({scenes:[{...plan,cast:'char',anchorText:'岸边',
  presentCharacters:actors.map(name=>({name,dynamicTags:'standing'}))}]});
 engine.saveChatRosterEntries(['苏晚','柳青'].map((name,i)=>({
  id:name,name,aliases:i?[]:['晚晚'],fields:{...emptyRosterFields(),sex:'1girl',hair:i?'blue hair':'pink hair'},
  rawTags:'',nlLock:'',source:'manual',enabled:true,updatedAt:'2026-01-01',
 })));
 const image=await engine.generateIllustrationForMessage(1);
 expect(image?.plan?.presentCharacters?.map(actor=>actor.name)).toEqual(expected);
 expect(requested).toHaveLength(1);
});

it('同楼跨标签有锁时自动正文和盲盒无法并发抢占',async()=>{
 const held=new Set<string>();
 vi.stubGlobal('navigator',{locks:{request:async(key:string,_opts:unknown,run:(lock:unknown)=>Promise<unknown>)=>{
  if(held.has(key))return run(null);
  held.add(key);
  try{return await run({})}finally{held.delete(key)}
 }}});
 let release!:()=>void,enter!:()=>void;
 const wait=new Promise<void>(r=>release=r),ready=new Promise<void>(r=>enter=r);
 onGenerate=async()=>{enter();await wait;return Response.json({data:[{b64_json:png}]})};
 const task=engine.generateIllustrationForMessage(0,{overridePlan:plan,isAutoTrigger:true});
 await ready;
 try{
  expect(await engine.generateIllustrationForMessage(0,{bonusDraw:{themes:[BUILTIN_BONUS_THEMES[0]]},overridePlan:plan})).toBeNull();
  expect(held.size).toBe(1);
 }finally{release();await task}
 expect(requested).toHaveLength(1);
});
it.each([true,false])('垫图请求断线后不得转为文生图再次提交，托管 %s',async managed=>{
 settings().illust!.sceneSettings!.lines=undefined;
 settings().illust!.oaiSendRefImages=true;
 const core=await import('../../core/illust');
 const vibe=await import('./vibeRuntime');
 const assemble=core.validateAndAssemblePrompts;
 vi.spyOn(core,'validateAndAssemblePrompts').mockImplementation(opts=>({...assemble(opts),refImages:[{name:'模拟',imageUrl:'ref.png'}]}));
 vi.spyOn(vibe,'resolveRefImageToDataUrl').mockResolvedValue('data:image/png;base64,'+png);
 vi.spyOn(vibe,'buildCompositeRefSheetBlob').mockResolvedValue(new Blob(['png']));
 const post=vi.fn(async(_url:string)=>{throw new TypeError('lost response')});
 vi.stubGlobal('fetch',post);
 const tasks=managed?mockTasks((path,order)=>{
   if (!path) throw new TypeError('lost');
   return ready(order);
 }):undefined;
 try{
  await engine.generateIllustrationForMessage(0,{overridePlan:plan});
  if(tasks){
    expect(tasks.extra).toEqual([]);
    expect(tasks.posts).toHaveLength(1);
    const order=tasks.posts[0];
    expect(order.request.apiUrl).toBe('https://global.invalid/v1/images/edits');
    expect(order.request.files[0].name).toBe('image');
    expect(tasks.paths).toEqual(['POST','GET/'+order.id,'POST/'+order.id+'/ack']);
  }else expect(post.mock.calls.map(([url])=>url)).toEqual(['https://global.invalid/v1/images/edits']);
 }finally{vi.restoreAllMocks()}
});

it.each(['legacy','noProbe','chat','multi','trial'])('Astra %s 保留原有 relay 路径',async mode=>{
  const original=mode==='trial'?await prepareTrial(42):undefined;
  const {host}=mockTasks(()=>{throw Error('unexpected task')});
  if(mode==='legacy'||mode==='noProbe')host.hasCapability=(key:string)=>key==='secret-relay-image';
  if(mode==='noProbe')Reflect.deleteProperty(host,'fetchCapabilities');
  if(mode==='chat')settings().illust!.oaiProtocol='chat';
  const paths:string[]=[];
  vi.stubGlobal('fetch',async (url:string,init:RequestInit)=>{
    paths.push(url);
    if(url==='/api/images/upload')return Response.json({path:'/user/images/fixture/'+(++uploads)+'.png'});
    if(url!=='/api/astra/relay/image')throw Error('unexpected '+url);
    const body=JSON.parse(String(init.body));
    if(mode==='chat' && body.mode!=='chat')throw Error('chat mode lost');
    return Response.json({data:[{b64_json:png}]});
  });
  await engine.generateIllustrationForMessage(0,original??(mode==='multi'?{overridePlans:[plan,plan]}:{overridePlan:plan}));
  const n=mode==='multi'?2:mode==='trial'?3:1;
  expect(paths.filter(p=>p==='/api/astra/relay/image')).toHaveLength(n);
  expect(paths.filter(p=>p==='/api/images/upload')).toHaveLength(n);
  expect(paths).toHaveLength(2*n);
},15000);

it('Astra 登录账户与当前页面不一致时不发生成请求',async()=>{
  const {host,paths,extra}=mockTasks((_,order)=>ready(order));
  host.orbitView=async()=>({account:'other'});
  expect(await engine.generateIllustrationForMessage(0,{overridePlan:plan})).toBeNull();
  expect(paths).toEqual([]);
  expect(extra).toEqual([]);
});

it('批量收藏画风去重，保留已有收藏、最近使用和分组', () => {
  settings().styleShortcuts = { favorites: ['a'], recent: ['c'], groups: [{name: '常用', ids: ['a']}] };
  engine.setStyleFavorites(['a', 'b', 'b'], true);
  expect(settings().styleShortcuts?.favorites).toEqual(['a', 'b']);
  engine.setStyleFavorites(['a'], false);
  expect(settings().styleShortcuts).toEqual({ favorites: ['b'], recent: ['c'], groups: [{name: '常用', ids: ['a']}] });
});

const trials = ['gpt-ink', 'gpt-rule', 'gpt-oil'];
async function prepareTrial(seed: number) {
  const original = await engine.generateIllustrationForMessage(0, {overridePlan: plan});
  engine.writeMessageIllustrations(0, [{...original!, seed}]);
  resetIllustGatesForTest();
  requested = [];
  for (const id of [trials[0], trials[2]]) {
    settings().stylePresets![id] = {id, name: id, prefixTags: id + ' painting', negativeTags: '', updatedAt: '2026'};
  }
  return {replaceIllustId: original!.id, overridePlan: plan, trialStyleIds: trials};
}

it.each([0, -1])('queues styles in click order on the primary line and preserves the original, seed %i', async seed => {
  const options = await prepareTrial(seed);
  const before = JSON.stringify(settings().illust);
  const payloads: Any[] = [];
  onGenerate = async init => {
    payloads.push(JSON.parse(String(init.body)));
    return Response.json({data:[{b64_json:png}]});
  };
  const result = await engine.generateIllustrationForMessage(0, {...options, trialStyleIds: trials.slice(0, 2)});
  for (const payload of payloads) {
    expect(payload.size).toBe('1024x1024');
    expect(payload).not.toHaveProperty('seed');
    expect(payload).not.toHaveProperty('steps');
  }
  expect(requested.map(r => r.host)).toEqual(['a.invalid', 'a.invalid']);
  expect(requested[0].prompt).toContain('gpt-ink painting');
  expect(requested[1].prompt).toContain('museum print');
  const versions = result!.versions!;
  expect(versions).toHaveLength(3);
  expect(versions[0].imageUrl).toContain('1.png');
  expect(versions[0].assembled.trialBatchId).toBeUndefined();
  expect(versions[1].assembled.trialBatchId).toBeTruthy();
  expect(versions[2].assembled.trialBatchId).toBe(versions[1].assembled.trialBatchId);
  expect(versions.slice(1).map(v => v.assembled.sceneChoice?.styleName)).toEqual(['gpt-ink', 'Rule style']);
  expect(versions[1].seed).toBe(seed === 0 ? 0 : versions[2].seed);
  expect(versions[2].seed).toBe(versions[1].seed);
  expect(versions[1].seed).toBeGreaterThanOrEqual(0);
  expect(versions[1].plan).toEqual(versions[2].plan);
  expect(engine.readMessageIllustrations(room.chat[0])).toHaveLength(1);
  expect(JSON.stringify(settings().illust)).toBe(before);
}, 15000);

it.each(['pending', 'disconnect', 'stop'])('keeps completed trial results and stops after %s', async outcome => {
  const options = await prepareTrial(42);
  const before = JSON.stringify([settings().illust, settings().stylePresets]);
  onGenerate = async () => {
    if (requested.length === 1) return Response.json({data:[{b64_json:png}]});
    if (outcome === 'stop') engine.cancelIllustCardGeneration(options.replaceIllustId);
    if (outcome === 'disconnect') throw new TypeError('lost');
    return Response.json({status:'queued', id:'order'}, {status:202});
  };
  await engine.generateIllustrationForMessage(0, options);
  expect(requested).toHaveLength(2);
  expect(JSON.stringify([settings().illust, settings().stylePresets])).toBe(before);
  expect(engine.readMessageIllustrations(room.chat[0])[0].versions).toHaveLength(2);
  if (outcome !== 'stop') expect(engine.illustErrors.value[options.replaceIllustId]).toContain('1/3');
}, 15000);

it('rejects the entire selection before billing when a style is incompatible', async () => {
  const options = await prepareTrial(0);
  settings().illust!.sceneSettings = undefined;
  settings().illust!.backend = 'sdwebui';
  expect(await engine.generateIllustrationForMessage(0, options)).toBeNull();
  expect(requested).toHaveLength(0);
  expect(engine.illustErrors.value[options.replaceIllustId]).toContain('不兼容');
});

it('sends identical SD parameters including seed zero, changing only the style', async () => {
  const options = await prepareTrial(0);
  Object.assign(settings().illust!, {sceneSettings: undefined, backend:'sdwebui', sdMode:'st-proxy', concurrency:4});
  const ids = engine.trialStyles('sdwebui', '', 'auto').slice(0, 2).map(s => s.id);
  const payloads: Any[] = [];
  vi.stubGlobal('fetch', async (url:string, init:RequestInit) => {
    if (url === '/api/images/upload') return Response.json({path:'/user/images/fixture/'+(++uploads)+'.png'});
    if (url !== '/api/sd/generate') throw Error(url);
    payloads.push(JSON.parse(init.body as string));
    return Response.json({images:[png]});
  });
  const result = await engine.generateIllustrationForMessage(0, {...options, trialStyleIds:ids});
  expect(payloads).toHaveLength(2);
  expect(payloads[0].seed).toBe(0);
  expect(payloads[0].prompt).not.toEqual(payloads[1].prompt);
  const params = payloads.map(({prompt, negative_prompt, ...rest}) => rest);
  expect(params[0]).toEqual(params[1]);

  expect(result!.versions!.slice(1).map(v => v.assembled.sceneChoice?.styleId)).toEqual(ids);
}, 15000);

it('previews only effective trial fields without a request or seed draw', async () => {
  await prepareTrial(-1);
  const item = engine.readMessageIllustrations(room.chat[0])[0];
  const cfg = {...engine.getIllustConfig(), seed: 12, steps: 28, oaiSizeMode: 'auto-gpt' as const};
  const styles = engine.trialStyles('openai', cfg.oaiModel, 'auto').slice(0, 1);
  const assembled = engine.previewAssembledPromptForPlan(0, plan);
  vi.mocked(fetch).mockClear();
  const random = vi.spyOn(Math, 'random');
  try {
    const preview = engine.previewTrialParameters(cfg, plan, item, assembled, styles);
    expect(preview).toEqual({size: '1024×1024 → 1536×1024', seed: '12 → 不发送', steps: ['28 → 不发送']});
    const plain = {...assembled, sceneChoice: undefined};
    const chat = engine.previewTrialParameters({...cfg, oaiProtocol:'chat'}, plan, item, plain, styles);
    expect(chat.size).toContain('仅提示');
    const comfy = engine.previewTrialParameters({...cfg, backend:'comfyui'}, plan, item, plain, styles);
    expect(comfy.steps).toEqual(['28 → 由工作流决定']);
    expect(comfy.seed).toBe('12 → 开始时随机，整批共用');
    const fixed = engine.previewTrialParameters({...cfg, backend:'comfyui', comfyWorkflowJson: JSON.stringify({
      '1': {class_type:'KSampler', inputs:{seed:71, steps:26}, _meta:{seed:'%seed%',steps:'%steps%',width:'%width%',height:'%height%'}},
      '2': {class_type:'SaveImage', inputs:{filename_prefix:'test_%seed%_%steps%'}},
    })}, plan, item, plain, styles);
    expect(fixed.seed).toBe('12 → 由工作流决定');
    expect(fixed.steps).toEqual(['28 → 由工作流决定']);
    expect(fixed.size).not.toMatch(/→ \d/);
    const bound = engine.previewTrialParameters({...cfg, backend:'comfyui', comfyWorkflowJson: JSON.stringify({
      '1': {class_type:'KSamplerAdvanced', inputs:{noise_seed:'%seed%', steps:'%steps%'}},
    })}, plan, item, plain, styles);
    expect(bound.seed).toBe(comfy.seed);
    expect(bound.steps).toEqual(['28']);
    const broken = engine.previewTrialParameters({...cfg, backend:'comfyui', comfyWorkflowJson:'{'}, plan, item, plain, styles);
    expect(broken.size).toBe('工作流 JSON 无效');
    const flux = {...cfg, oaiModel:'flux', oaiProtocol:'images' as const, oaiSendRefImages:true};
    const refs = {...plain, refImages:[{name:'fixture', imageUrl:'fixture.png'}]};
    expect(engine.previewTrialParameters(flux, plan, item, refs, styles).seed).toBe('12 → 垫图编辑时不发送');
    expect(engine.previewTrialParameters({...flux, oaiSendRefImages:false}, plan, item, refs, styles).seed).toBe('12 → 开始时随机，整批共用');
    expect(random).not.toHaveBeenCalled();
    expect(fetch).not.toHaveBeenCalled();
  } finally {
    random.mockRestore();
  }
});

it('isolates bound steps in click order and ignores unrelated recipe fields', async () => {
  const options = await prepareTrial(0);
  const cfg = settings().illust!;
  Object.assign(cfg, {sceneSettings: undefined, backend:'sdwebui', sdMode:'st-proxy', concurrency:4,
    steps:28, seed:77, landscapeWidth:1152, landscapeHeight:768, sdApiUrl:'https://sd.invalid', sdAuth:'fixture'});
  const styles = engine.trialStyles('sdwebui', '', 'auto').slice(0, 2);
  const recipe = {steps:17.6, seed:998, width:64, sdApiUrl:'https://other.invalid', sdAuth:'other', concurrency:1};
  settings().stylePresets![styles[0].id] = styles[0] = {...styles[0], boundRecipe:recipe};
  const before = JSON.stringify([cfg, settings().stylePresets]);
  const item = engine.readMessageIllustrations(room.chat[0])[0];
  const assembled = engine.previewAssembledPromptForPlan(0, plan);
  const current = engine.getIllustConfig();
  expect(engine.previewTrialParameters(current, plan, item, assembled, [...styles].reverse()).steps).toEqual(['28', '28 → 18']);
  expect(engine.previewTrialParameters(current, plan, item, assembled, styles)).toEqual({
    size:'1024×1024 → 1152×768', seed:'77 → 0', steps:['28 → 18','28'],
  });
  const bodies: Any[] = [];
  const uploadsAtSubmit: number[] = [];
  vi.stubGlobal('fetch', async (url:string, init:RequestInit) => {
    if (url === '/api/images/upload') return Response.json({path:'/user/images/fixture/'+(++uploads)+'.png'});
    if (url !== '/api/sd/generate') throw Error(url);
    uploadsAtSubmit.push(uploads);
    bodies.push(JSON.parse(init.body as string));
    return Response.json({images:[png]});
  });
  await engine.generateIllustrationForMessage(0, {...options, trialStyleIds:styles.map(s => s.id)});
  expect(uploadsAtSubmit).toEqual([1, 2]);
  expect(bodies).toEqual([18,28].map(steps => expect.objectContaining({
    steps, width:1152, height:768, seed:0, url:'https://sd.invalid', auth:'fixture',
  })));
  expect(JSON.stringify([cfg, settings().stylePresets])).toBe(before);
}, 15000);

it('shows and sends fixed V5 Medium steps with zero rescale for a bound style', async () => {
  const options = await prepareTrial(42);
  const cfg = settings().illust!;
  Object.assign(cfg, {sceneSettings: undefined, backend:'novelai', naiTransport:'direct', naiApiKey:'fixture',
    naiModel:'nai-diffusion-5-full-medium', steps:28, naiCfgRescale:0.65});
  const style = {...engine.trialStyles('novelai', '', 'auto')[0], boundRecipe:{steps:32}};
  settings().stylePresets![style.id] = style;
  const item = engine.readMessageIllustrations(room.chat[0])[0];
  const assembled = engine.previewAssembledPromptForPlan(0, plan);
  expect(engine.previewTrialParameters(engine.getIllustConfig(), plan, item, assembled, [style]).steps).toEqual(['28 → 14（模型固定）']);
  await engine.generateIllustrationForMessage(0, {...options, trialStyleIds:[style.id]});
  const calls = vi.mocked(fetch).mock.calls.filter(([url]) => String(url).endsWith('/ai/generate-image'));
  expect(calls).toHaveLength(1);
  expect(JSON.parse(String(calls[0][1]?.body)).parameters).toMatchObject({steps:14, seed:42, cfg_rescale:0});
  expect(cfg.naiCfgRescale).toBe(0.65);
});

it('does not submit directly after losing a ComfyUI proxy receipt', async () => {
  const options = await prepareTrial(7);
  Object.assign(settings().illust!, {sceneSettings: undefined, backend:'comfyui'});
  const ids = engine.trialStyles('comfyui', '', 'auto').slice(0, 2).map(s => s.id);
  const calls: string[] = [];
  const graphs: Any[] = [];
  vi.stubGlobal('fetch', async (url:string, init:RequestInit) => {
    calls.push(url);
    graphs.push(JSON.parse(JSON.parse(String(init.body)).prompt));
    throw new TypeError('lost');
  });
  await engine.generateIllustrationForMessage(0, {...options, trialStyleIds:ids});
  expect(calls).toEqual(['/api/sd/comfy/generate']);
  expect(graphs[0]['3'].inputs).toMatchObject({seed:7, steps:24});
  expect(engine.illustErrors.value[options.replaceIllustId]).toContain('0/2');
});

// Exercise the shared floor/preview/redraw path. The fake service returns its
// received captions in a PNG Comment chunk, not the application's local history.
it.each([[false,false], [true,false], [false,true], [true,true]])('sends exactly the previewed locked tags on initial floor generation and redraw (NL=%s, native=%s)', async (naiNaturalLanguage, native) => {
  const { toNaiCharCaptionPrompt } = await import('../../core/illust');
  const { parseAiImageChunks, readPngMetadataChunks } = await import('../../core/naiMeta');
  const { crc32Bytes } = await import('../../core/xingzhuan/pngCardCodec');
  Object.assign(settings().illust!, {sceneSettings:undefined, backend:'novelai', naiTransport:native?'server':'direct', naiMode:'st-proxy', naiCfgRescale:0,
    naiApiKey:native?'':'fixture', naiApiUrl:native?'https://image.novelai.net':'https://fixture.invalid', naiModel:'nai-diffusion-4-5-full',
    naiUseCharPrompts:true, naiNaturalLanguage, activeStyleId:'locked-tag-test'});
  settings().stylePresets!['locked-tag-test'] = {id:'locked-tag-test',name:'Test',updatedAt:'2026',
    prefixTags:'1.3::visual novel cg, otome game cg::', suffixTags:'masterpiece', negativeTags:''};
  engine.setCharAnchor('fixture.png',{name:'Sailor',subjectTag:'1girl',tags:'1.3::white hair, very long hair::, amber eyes'});
  const actorPlan: DirectorScenePlan = {...plan,cast:'char', charDynamicTags:'pure white hair, golden eyes, 1.2::blue eyes, smile::',
    presentCharacters:[{name:'Sailor',dynamicTags:'pure white hair, golden eyes, 1.2::blue eyes, smile::',nl:'She smiles at the sea.'}],
    sceneTags:'harbor, visual novel cg, otome game cg',nlSummary:'A quiet harbor.'};
  const original = Uint8Array.from(atob(png), c=>c.charCodeAt(0));
  const sent: Any[] = [], uploaded: string[] = [];
  vi.stubGlobal('fetch', vi.fn(async (url:string, init:RequestInit={})=>{
    if(url.endsWith('/user/subscription') || url==='/api/novelai/status') return Response.json({});
    if(url==='/api/novelai/import-vibe') return new Response(null,{status:400});
    if(url==='/api/images/upload') {
      uploaded.push(JSON.parse(String(init.body)).image);
      return Response.json({path:'/user/images/fixture/'+uploaded.length+'.png'});
    }
    if(!url.endsWith(native?'/api/novelai/generate-image':'/ai/generate-image')) throw Error(url);
    const body=JSON.parse(String(init.body)); sent.push(body);
    const comment=native?{v4_prompt:{caption:{base_caption:body.prompt,char_captions:body.characterPrompts.map((cp:Any)=>({char_caption:cp.prompt}))}}}:body.parameters;
    const data=new TextEncoder().encode('Comment\0'+JSON.stringify(comment));
    const chunk=new Uint8Array(data.length+12);
    const view=new DataView(chunk.buffer);
    view.setUint32(0,data.length);
    chunk.set(new TextEncoder().encode('tEXt'),4);
    chunk.set(data,8);
    view.setUint32(chunk.length-4,crc32Bytes([chunk.subarray(4,chunk.length-4)]));
    const response=new Uint8Array(original.length+chunk.length);
    response.set(original.subarray(0,original.length-12));
    response.set(chunk,original.length-12);
    response.set(original.subarray(original.length-12),original.length-12+chunk.length);
    return native?new Response(btoa(String.fromCharCode(...response))):new Response(response,{headers:{'Content-Type':'image/png'}});
  }));
  const verify = async (previous?: Awaited<ReturnType<typeof engine.generateIllustrationForMessage>>) => {
    const preview=engine.previewAssembledPromptForPlan(0,actorPlan,undefined,undefined,previous??undefined);
    expect(preview.characterPrompts).toHaveLength(1);
    const caption=toNaiCharCaptionPrompt(preview.characterPrompts[0].prompt,preview.characterPrompts[0].nl);
    expect(caption).toContain('1.3::white hair, very long hair::, amber eyes');
    expect(caption).not.toMatch(/pure white hair|golden eyes|blue eyes/);
    expect(caption).toContain('1.2::smile::');
    const result=await engine.generateIllustrationForMessage(0,{overridePlan:actorPlan,...(previous?{replaceIllustId:previous.id}:{})});
    expect(result,JSON.stringify(engine.floorErrors.value)).toBeTruthy();
    if(native) {
      expect(sent.at(-1).prompt).toBe(preview.basePrompt);
      expect(sent.at(-1).characterPrompts).toMatchObject([{prompt:caption}]);
    } else {
      expect(sent.at(-1).input).toBe(preview.basePrompt);
      expect(sent.at(-1).parameters.v4_prompt.caption).toMatchObject({base_caption:preview.basePrompt,char_captions:[{char_caption:caption}]});
    }
    const {chunks}=await readPngMetadataChunks(Uint8Array.from(atob(uploaded.at(-1)!.replace(/^data:image\/png;base64,/,'')),c=>c.charCodeAt(0)));
    const metadata=parseAiImageChunks(chunks);
    expect(metadata?.basePrompt).toBe(preview.basePrompt);
    expect(metadata?.charPartitions[0].prompt).toBe(caption);
    return result;
  };
  const first=await verify();
  await verify(first);
  expect(sent).toHaveLength(2);
});
