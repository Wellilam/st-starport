import {beforeEach,afterEach,it,expect,vi} from 'vitest';
import {defaultIllustConfig,BUILTIN_BONUS_THEMES,type DirectorScenePlan} from '../../core/illust';
import {resetIllustGatesForTest} from '../../core/illustRateLimit';
import {settings,type Any} from '../../st/st';
import {apiVaultEntries,ensureApiVaultLoaded} from '../studio/apiVault';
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

it('上传失败保留内联图，聊天改名后仍可从图库找到',async()=>{
 const original=fetch;
 vi.stubGlobal('fetch',(url:string,init:RequestInit)=>url==='/api/images/upload'?new Response('',{status:500}):original(url,init));
 const image=await engine.generateIllustrationForMessage(0,{overridePlan:plan});
 expect(image?.imageUrl).toMatch(/^data:image/);
 room.chatId='renamed';
 expect(engine.listCurrentChatGalleryIllustrations().map(r=>r.item.imageUrl)).toContain(image!.imageUrl);
 expect(requested).toHaveLength(1);
});
it('无 Web Locks 时非活动标签不重复自动提交',async()=>{
 vi.stubGlobal('navigator',{});
 document.hasFocus=()=>false;
 await engine.generateIllustrationForMessage(0,{isAutoTrigger:true,overridePlan:plan});
 expect(requested).toHaveLength(0);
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
it('垫图请求断线后不得转为文生图再次提交',async()=>{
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
 try{
  await engine.generateIllustrationForMessage(0,{overridePlan:plan});
  expect(post.mock.calls.map(([url])=>url)).toEqual(['https://global.invalid/v1/images/edits']);
 }finally{vi.restoreAllMocks()}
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
