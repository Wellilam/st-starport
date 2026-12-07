const V="st-prompt-stitcher",zs="third-party/st-prompt-stitcher",Vs="1.5.2",Hs="st_ps_last_update_check_ts",qs="st_ps_update_available_cache",He=Object.freeze({main:{label:"Main 主提示词",isPureMarker:!1},worldInfoBefore:{label:"世界书 (角色前)",isPureMarker:!0},personaDescription:{label:"User 人设描述",isPureMarker:!0},charDescription:{label:"角色设定描述",isPureMarker:!0},charPersonality:{label:"角色性格",isPureMarker:!0},scenario:{label:"场景设定",isPureMarker:!0},enhanceDefinitions:{label:"Enhance 增强定义",isPureMarker:!1},nsfw:{label:"Auxiliary 辅助提示词",isPureMarker:!1},worldInfoAfter:{label:"世界书 (角色后)",isPureMarker:!0},dialogueExamples:{label:"示例对话",isPureMarker:!0},chatHistory:{label:"聊天记录 (Chat History)",isPureMarker:!0},jailbreak:{label:"底部指令 (Post-History)",isPureMarker:!1}}),Js=Object.freeze(["main","worldInfoBefore","charDescription","charPersonality","scenario","enhanceDefinitions","nsfw","worldInfoAfter","dialogueExamples","chatHistory","jailbreak"]),Ys=Object.freeze(["main","worldInfoBefore","personaDescription","charDescription","charPersonality","scenario","enhanceDefinitions","nsfw","worldInfoAfter","dialogueExamples","chatHistory","jailbreak"]),qe=Object.freeze({0:"角色前",1:"角色后",2:"注释前",3:"注释后",4:"@D 深度",5:"示例前",6:"示例后",7:"➡️ 锚点"}),Xs=Object.freeze({0:"system",1:"user",2:"assistant"}),Zs=Object.freeze({system:0,user:1,assistant:2}),as=Object.freeze({enabled:!0,showTopbarButton:!0,showWandButton:!0,autoCheckUpdate:!0,lastWorkspaceView:"stitch",ledger:{presets:{},worldbooks:{}}}),e={initialized:!1,disposers:[],modalOpen:!1,workspaceView:"stitch",manageDomain:"preset",manageSearch:"",managePresetFilter:"all_ordered",manageWbFilter:"all",manageSelectedPresetIds:new Set,manageLastClickedPresetId:"",manageSelectedWbUids:new Set,manageLastClickedWbUid:null,manageBatchTargetRow:"1",wbAutoSyncOrderOnMove:!0,wbOrderSortDir:"asc",mode:"preset",convertDir:"preset_to_wb",mobilePane:"left",hostPresetNames:[],hostWorldbookNames:[],apiFetchedWorldbookNames:[],hasFetchedWorldbookListFromApi:!1,hostAccountHandle:"",loadedHostPresets:new Map,loadedHostWorldbooks:new Map,externalFiles:new Map,presetSourceType:"host",presetSourceKey:"",presetSourceFilter:"custom",presetSourceSearch:"",presetSourceGroupMode:"auto",expandedPresetSourceGroupKeys:new Set,sourceGroupsInitializedFor:"",selectedPresetItemIds:new Set,selectedPresetRegexIds:new Set,selectedPresetScriptIds:new Set,lastClickedPresetItemId:"",expandedPresetPreviewIds:new Set,expandedPresetRegexPreviewIds:new Set,expandedPresetScriptPreviewIds:new Set,presetTargetName:"",presetDraft:null,presetAnchorTargetId:"chatHistory",presetAnchorPos:"before",presetDefaultEnable:!0,presetAddSourcePrefix:!1,presetSaveMode:"save_as",presetNewName:"",presetNewNameDirty:!1,presetSwitchActiveAfterSave:!0,presetShowHistoryDrawer:!1,presetTargetGroupMode:"auto",expandedPresetTargetGroupKeys:new Set,targetGroupsInitializedFor:"",expandedTargetPresetIds:new Set,expandedTargetRegexIds:new Set,expandedTargetScriptIds:new Set,wbSourceType:"host",wbSourceKey:"",wbSourceFilter:"all",wbSourceSearch:"",selectedWbItemUids:new Set,lastClickedWbUid:null,expandedWbPreviewUids:new Set,wbTargetName:"",wbUserExplicitlyPickedBlank:!1,wbDraft:null,wbAnchorTargetUid:"__BOTTOM__",wbAnchorPos:"after",wbConflictStrategy:"coexist",wbAddSourcePrefix:!1,wbSaveMode:"save_as",wbNewName:"",wbNewNameDirty:!1,wbShowHistoryDrawer:!1,expandedTargetWbUids:new Set,convToWbTriggerMode:"constant",convToWbDefaultKey:"",convToWbPositionMode:"auto",convToWbDepth:4,convToPresetPositionMode:"auto",convToPresetDepth:4,dragContext:null,pointerDrag:null,pickerOpenFor:"",pickerTab:"preset",pickerSearch:"",insertPickerOpen:!1,insertPickerSearch:"",insertPickerPending:null,insertPickerSelectedRegexIds:new Set,insertPickerSelectedScriptIds:new Set,insertPickerSyncScriptVars:!1,insertPickerSyncPromptGroups:!0,insertPickerMacroMode:"unwrap",justInsertedPresetIds:new Set,justInsertedRegexIds:new Set,justInsertedScriptIds:new Set,justInsertedWbUids:new Set,pendingScrollToInserted:!1,updateAvailable:!1,updateDismissedThisSession:!1,updateScopeGlobal:!1,isCheckingUpdate:!1,isUpdatingExtension:!1,updateCheckTimerId:null,hasShownAutoUpdateToast:!1,hostWorldInfoModule:null,hostPopupModule:null,prevBackHandler:null};function Q(){const a=globalThis.SillyTavern?.getContext?.();if(!a)throw new Error(`[${V}] SillyTavern.getContext() 不可用`);return a}function Qs(){return!!(globalThis.__TAURITAVERN__||globalThis.__TAURITAVERN_MAIN_READY__||globalThis.__TAURI_RUNNING__||globalThis.__TAURI__)}async function er(){const a=globalThis.__TAURITAVERN__?.ready??globalThis.__TAURITAVERN_MAIN_READY__;if(a&&typeof a.then=="function")try{await Promise.race([a,new Promise(n=>setTimeout(n,8e3))])}catch(n){console.warn(`[${V}] 等待 TauriTavern 就绪告警:`,n)}}async function is(){if(!e.hostWorldInfoModule)try{e.hostWorldInfoModule=await import("/scripts/world-info.js")}catch{try{e.hostWorldInfoModule=await import("/scripts/world-info.js")}catch{}}if(!e.hostPopupModule)try{e.hostPopupModule=await import("/scripts/popup.js")}catch{try{e.hostPopupModule=await import("/scripts/popup.js")}catch{}}}function N(a){return String(a??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;")}function _(a){return N(a)}function k(a){if(a==null)return a;if(typeof globalThis.structuredClone=="function")try{return globalThis.structuredClone(a)}catch{}return JSON.parse(JSON.stringify(a))}function C(a,n,r="预设与世界书缝合管理"){const s=globalThis.toastr;if(s&&typeof s[a]=="function"){s[a](n,r);return}console.log(`[${V}] [${a}] ${r}: ${n}`)}function ne(){const a=Q().extensionSettings;(!a[V]||typeof a[V]!="object")&&(a[V]=k(as));const n=a[V];for(const[r,s]of Object.entries(as))n[r]===void 0&&(n[r]=k(s));return(!n.ledger||typeof n.ledger!="object")&&(n.ledger={presets:{},worldbooks:{}}),(!n.ledger.presets||typeof n.ledger.presets!="object")&&(n.ledger.presets={}),(!n.ledger.worldbooks||typeof n.ledger.worldbooks!="object")&&(n.ledger.worldbooks={}),n}function je(){try{Q().saveSettingsDebounced?.()}catch(a){console.warn(`[${V}] saveSettingsDebounced 失败:`,a)}}function ye(){try{const a=Q();if(typeof a.getRequestHeaders=="function")return{...a.getRequestHeaders(),"Content-Type":"application/json"}}catch{}return{"Content-Type":"application/json"}}function Je(a,n){const r=String(a||"export.json").endsWith(".json")?String(a):`${a}.json`,s=JSON.stringify(n,null,2),i=new Blob([s],{type:"application/json;charset=utf-8"}),t=URL.createObjectURL(i),o=document.createElement("a");o.href=t,o.download=r,o.style.display="none",document.body.appendChild(o),o.click(),setTimeout(()=>{o.remove(),URL.revokeObjectURL(t)},1500)}function Ye(a,n="未命名"){return String(a??"").trim().replace(/\.(jsonl|json)$/i,"").replace(/[\\/:*?"<>|]+/g,"_").replace(/\s+/g," ").trim()||n}function le(){try{return Q().getPresetManager?.("openai")||null}catch{return null}}function ue(){const a=le();if(!a)return"";try{return String(a.getSelectedPresetName?.()||"").trim()}catch{return""}}const tr=Object.freeze([["chat_completion_source","chat_completion_source",!0],["temperature","temp_openai",!1],["frequency_penalty","freq_pen_openai",!1],["presence_penalty","pres_pen_openai",!1],["top_p","top_p_openai",!1],["top_k","top_k_openai",!1],["top_a","top_a_openai",!1],["min_p","min_p_openai",!1],["repetition_penalty","repetition_penalty_openai",!1],["max_context_unlocked","max_context_unlocked",!1],["group_models","group_models",!0],["sort_models","sort_models",!0],["openai_model","openai_model",!0],["claude_model","claude_model",!0],["openrouter_model","openrouter_model",!0],["openrouter_use_fallback","openrouter_use_fallback",!0],["openrouter_providers","openrouter_providers",!0],["openrouter_quantizations","openrouter_quantizations",!0],["openrouter_allow_fallbacks","openrouter_allow_fallbacks",!0],["openrouter_middleout","openrouter_middleout",!0],["tool_reasoning_mode","tool_reasoning_mode",!1],["ai21_model","ai21_model",!0],["mistralai_model","mistralai_model",!0],["cohere_model","cohere_model",!0],["perplexity_model","perplexity_model",!0],["groq_model","groq_model",!0],["chutes_model","chutes_model",!0],["siliconflow_model","siliconflow_model",!0],["siliconflow_endpoint","siliconflow_endpoint",!0],["minimax_model","minimax_model",!0],["minimax_endpoint","minimax_endpoint",!0],["electronhub_model","electronhub_model",!0],["nanogpt_model","nanogpt_model",!0],["nanogpt_provider","nanogpt_provider",!0],["nanogpt_payg_override","nanogpt_payg_override",!0],["deepseek_model","deepseek_model",!0],["aimlapi_model","aimlapi_model",!0],["xai_model","xai_model",!0],["pollinations_model","pollinations_model",!0],["pollinations_endpoint","pollinations_endpoint",!0],["moonshot_model","moonshot_model",!0],["fireworks_model","fireworks_model",!0],["cometapi_model","cometapi_model",!0],["custom_model","custom_model",!0],["custom_url","custom_url",!0],["custom_include_body","custom_include_body",!0],["custom_exclude_body","custom_exclude_body",!0],["custom_include_headers","custom_include_headers",!0],["custom_prompt_post_processing","custom_prompt_post_processing",!0],["google_model","google_model",!0],["vertexai_model","vertexai_model",!0],["zai_model","zai_model",!0],["zai_endpoint","zai_endpoint",!0],["workers_ai_model","workers_ai_model",!0],["workers_ai_account_id","workers_ai_account_id",!0],["openai_max_context","openai_max_context",!1],["openai_max_tokens","openai_max_tokens",!1],["names_behavior","names_behavior",!1],["send_if_empty","send_if_empty",!1],["impersonation_prompt","impersonation_prompt",!1],["new_chat_prompt","new_chat_prompt",!1],["new_group_chat_prompt","new_group_chat_prompt",!1],["new_example_chat_prompt","new_example_chat_prompt",!1],["continue_nudge_prompt","continue_nudge_prompt",!1],["bias_preset_selected","bias_preset_selected",!1],["reverse_proxy","reverse_proxy",!0],["wi_format","wi_format",!1],["scenario_format","scenario_format",!1],["personality_format","personality_format",!1],["group_nudge_prompt","group_nudge_prompt",!1],["stream_openai","stream_openai",!1],["prompts","prompts",!1],["prompt_order","prompt_order",!1],["show_external_models","show_external_models",!0],["proxy_password","proxy_password",!0],["assistant_prefill","assistant_prefill",!1],["assistant_impersonation","assistant_impersonation",!1],["use_sysprompt","use_sysprompt",!1],["vertexai_auth_mode","vertexai_auth_mode",!0],["vertexai_region","vertexai_region",!0],["vertexai_express_project_id","vertexai_express_project_id",!0],["squash_system_messages","squash_system_messages",!1],["media_inlining","media_inlining",!1],["inline_image_quality","inline_image_quality",!1],["continue_prefill","continue_prefill",!1],["continue_postfix","continue_postfix",!1],["function_calling","function_calling",!1],["tool_call_recurse_limit","tool_call_recurse_limit",!1],["show_thoughts","show_thoughts",!1],["reasoning_effort","reasoning_effort",!1],["verbosity","verbosity",!1],["enable_web_search","enable_web_search",!1],["seed","seed",!1],["n","n",!1],["bypass_status_check","bypass_status_check",!0],["request_images","request_images",!1],["request_image_aspect_ratio","request_image_aspect_ratio",!1],["request_image_resolution","request_image_resolution",!1],["azure_base_url","azure_base_url",!0],["azure_deployment_name","azure_deployment_name",!0],["azure_api_version","azure_api_version",!0],["azure_openai_model","azure_openai_model",!0]]);function ns(a){if(!a)return null;let n=a;if(typeof n=="string")try{n=JSON.parse(n)}catch{return null}return n&&typeof n=="object"&&!Array.isArray(n)?n:null}function We(a){const n=String(a||"").trim();if(!n)return null;const r=le();if(!r)return null;try{const{presets:s,preset_names:i}=r.getPresetList?.("openai")||r.getPresetList?.()||{};let t=null;if(Array.isArray(s)&&i){let o=-1;if(Array.isArray(i))o=i.indexOf(n),o<0&&(o=i.findIndex(d=>String(d||"").trim().toLowerCase()===n.toLowerCase()));else if(typeof i=="object")if(i[n]!==void 0)o=Number(i[n]);else{const d=Object.keys(i).find(c=>c.trim().toLowerCase()===n.toLowerCase());d!==void 0&&(o=Number(i[d]))}Number.isInteger(o)&&o>=0&&s[o]&&(t=ns(s[o]))}if(!t){const o=r.getAllPresets?.();(!Array.isArray(o)||o.includes(n))&&(t=ns(r.getCompletionPresetByName?.(n)))}return t?k(t):null}catch(s){return console.warn(`[${V}] 读取预设 "${n}" 失败:`,s),null}}function Xe(a){const n=String(a||"").trim();if(!n)return null;const r=ue();if(!r||r.toLowerCase()!==n.toLowerCase())return null;const s=We(r)||We(n)||e.loadedHostPresets.get(n)||{};try{const t=Q()?.chatCompletionSettings;if(t&&typeof t=="object"&&!Array.isArray(t)&&Array.isArray(t.prompts)&&t.prompts.length>0){const o=k(s),d=t.bind_preset_to_connection!==!1;for(const[u,m,w]of tr)w&&!d&&o[u]!==void 0||(t[m]!==void 0?o[u]=k(t[m]):t[u]!==void 0&&(o[u]=k(t[u])));const c={...s.extensions||{},...t.extensions||{}};o.extensions=k(c);const p=H(o),l=p.prompt_order?.find(u=>Number(u?.character_id)===100001),g=p.prompt_order?.find(u=>Number(u?.character_id)===1e5);if(Array.isArray(l?.order)&&Array.isArray(g?.order)){const u=new Map(l.order.map(m=>[String(m?.identifier||""),!!m?.enabled]));for(const m of g.order){const w=String(m?.identifier||"");u.has(w)&&(m.enabled=u.get(w))}}return p}}catch{}const i=le();if(i&&typeof i.getPresetSettings=="function")try{const t=i.getPresetSettings(r);if(t&&typeof t=="object"&&!Array.isArray(t)&&Array.isArray(t.prompts)&&t.prompts.length>0){const o={...s.extensions||{},...t.extensions||{}};return H(k({...s,...t,extensions:o}))}}catch(t){console.warn(`[${V}] pm.getPresetSettings 读取异常:`,t)}return null}function vt(){const a=ue();if(!a)return null;const n=Xe(a);return n&&e.loadedHostPresets.set(a,k(n)),n}function Ce(){const a=le(),n=new Set,r=[],s=i=>{const t=String(i??"").trim();!t||t==="---"||t.startsWith("--")||t.startsWith("—")||n.has(t)||(n.add(t),r.push(t))};if(a){try{const i=a.getAllPresets?.();if(Array.isArray(i))for(const t of i)s(t)}catch(i){console.warn(`[${V}] pm.getAllPresets 读取异常:`,i)}try{const i=(a.getPresetList?.("openai")||a.getPresetList?.())?.preset_names;if(Array.isArray(i))for(const t of i)s(t);else if(i&&typeof i=="object")for(const t of Object.keys(i))s(t)}catch(i){console.warn(`[${V}] pm.getPresetList 读取异常:`,i)}}return document.querySelectorAll("#settings_preset_openai option").forEach(i=>{i.value===""||i.disabled||s(i.textContent)}),e.hostPresetNames=r,r}function be(a){const n=String(a||"").trim();if(!n)return null;const r=Xe(n);if(r)return e.loadedHostPresets.set(n,k(r)),k(r);const s=We(n);if(s){const i=H(k(s));return e.loadedHostPresets.set(n,i),k(i)}return e.loadedHostPresets.has(n)?k(e.loadedHostPresets.get(n)):null}async function os(){if(e.hostAccountHandle)return e.hostAccountHandle;try{const a=await fetch("/api/bootstrap/metadata",{credentials:"same-origin",cache:"no-store",headers:{Accept:"application/json"}});if(a.ok){const n=await a.json();if(typeof n?.account=="string"&&n.account.trim())return e.hostAccountHandle=n.account.trim(),e.hostAccountHandle}}catch{}return""}async function _t(a,{forceBackendRefresh:n=!1}={}){const r=String(a||"").trim();if(!r)return null;const s=Xe(r);if(s)return e.loadedHostPresets.set(r,k(s)),k(s);if(n){const i=We(r);if(i){const t=H(k(i));return e.loadedHostPresets.set(r,t),k(t)}}else{const i=be(r);if(i)return i}try{const i=Q();if(typeof i.readPresetDocument=="function"){const t=await i.readPresetDocument("openai",r);if(t&&typeof t=="object"&&!Array.isArray(t)){const o=H(k(t));return e.loadedHostPresets.set(r,o),k(o)}}}catch{}try{const i=await os(),t=i?[`/api/presets/get?account=${encodeURIComponent(i)}&apiId=openai&name=${encodeURIComponent(r)}`,`/api/presets/get?apiId=openai&name=${encodeURIComponent(r)}`]:[`/api/presets/get?apiId=openai&name=${encodeURIComponent(r)}`];for(const o of t){const d=await fetch(o,{headers:ye(),cache:"no-store"});if(!d.ok)continue;const c=await d.json(),p=c&&typeof c=="object"&&c.value&&typeof c.value=="object"?c.value:c;if(p&&typeof p=="object"&&!Array.isArray(p)){const l=H(p);return e.loadedHostPresets.set(r,l),k(l)}}}catch(i){console.warn(`[${V}] 异步拉取预设 "${r}" 跳过:`,i)}return be(r)}function ds(a,n){const r=le();if(!r)return!1;try{const{presets:s,preset_names:i}=r.getPresetList?.("openai")||r.getPresetList?.()||{};if(!Array.isArray(s)||!i)return!1;let t=-1;if(Array.isArray(i))t=i.findIndex(o=>String(o||"").trim().toLowerCase()===String(a||"").trim().toLowerCase());else if(typeof i=="object"){const o=Object.keys(i).find(d=>d.trim().toLowerCase()===String(a||"").trim().toLowerCase());o!==void 0&&(t=Number(i[o]))}if(Number.isInteger(t)&&t>=0&&t<s.length)return s[t]=k(n),!0}catch{}return!1}function sr(a=350){try{const n=Q(),r=n?.eventSource,s=n?.event_types?.OAI_PRESET_CHANGED_AFTER||"oai_preset_changed_after";return!r||typeof r.once!="function"?Promise.resolve():new Promise(i=>{let t=!1,o=0;const d=()=>{if(!t){t=!0,o&&clearTimeout(o);try{r.removeListener?.(s,d)}catch{}i()}};o=setTimeout(d,a),r.once(s,d)})}catch{return Promise.resolve()}}async function $t(a,n,{switchActive:r=!0,silentDiskAndMemoryOnly:s=!1}={}){const i=Ye(a,"缝合预设"),t=H(k(n)),o=le(),d=ue(),c=!!d&&d.toLowerCase()===i.toLowerCase(),p=m=>{try{const w=Q(),v=ue();if(w?.chatCompletionSettings&&v&&v.toLowerCase()===String(m||"").toLowerCase()){const b={...w.chatCompletionSettings.extensions||{},...t.extensions||{},regex_scripts:k(t.extensions?.regex_scripts||[])};t.extensions?.tavern_helper!==void 0&&(b.tavern_helper=k(t.extensions.tavern_helper)),t.extensions?.baibaiToolkit!==void 0&&(b.baibaiToolkit=k(t.extensions.baibaiToolkit)),t.extensions?.luker!==void 0&&(b.luker=k(t.extensions.luker)),w.chatCompletionSettings.extensions=b,w.promptManager?.serviceSettings&&typeof w.promptManager.serviceSettings=="object"&&(w.promptManager.serviceSettings.extensions=k(b)),w.eventTypes?.OAI_PRESET_IMPORT_READY&&w.eventSource?.emit?.(w.eventTypes.OAI_PRESET_IMPORT_READY,{presetName:v,data:t})}}catch{}};if(o&&typeof o.savePreset=="function"){const m=!!We(i);if(s||!r&&!c&&m){await o.savePreset(i,t,{skipUpdate:!0}),ds(i,t),Ce();const b=e.hostPresetNames.includes(i)?i:e.hostPresetNames.find(y=>y.toLowerCase()===i.toLowerCase())||i;return e.loadedHostPresets.set(b,k(t)),p(b),b}const w=sr(350);await o.savePreset(i,t,{skipUpdate:!1,select:!!r}),await w,Ce();const v=e.hostPresetNames.includes(i)?i:e.hostPresetNames.find(b=>b.toLowerCase()===i.toLowerCase())||i;if(e.loadedHostPresets.set(v,k(t)),!r&&d&&d.toLowerCase()!==v.toLowerCase())try{const b=o.findPreset?.(d);b!=null&&b!==""&&await o.selectPreset?.(b)}catch{}return p(v),v}const l=await fetch("/api/presets/save",{method:"POST",headers:ye(),body:JSON.stringify({preset:t,name:i,apiId:"openai"})});if(!l.ok)throw new Error(`保存预设失败 (HTTP ${l.status})`);const g=await l.json(),u=String(g?.name||i);return ds(u,t),e.loadedHostPresets.set(u,k(t)),Ce(),p(u),u}function Ze(a){const n=String(a??"").trim();return!!(!n||n==="---"||n.startsWith("--")||n.startsWith("—")||/^[-—\s]*pick to edit/i.test(n)||/^[-—\s]*world info not found/i.test(n)||/^[-—\s]*select/i.test(n)||n.includes("未找到世界书")||n.includes("选择以编辑")||n.includes("请选择"))}function Be(){const a=new Set,n=[],r=s=>{const i=String(s??"").trim();Ze(i)||a.has(i)||(a.add(i),n.push(i))};if(Array.isArray(e.apiFetchedWorldbookNames))for(const s of e.apiFetchedWorldbookNames)r(s);try{const s=Q();if(typeof s.getWorldInfoNames=="function"){const i=s.getWorldInfoNames();if(Array.isArray(i))for(const t of i)r(t)}if(Array.isArray(s.world_names))for(const i of s.world_names)r(i)}catch{}if(Array.isArray(globalThis.world_names))for(const s of globalThis.world_names)r(s);if(Array.isArray(e.hostWorldInfoModule?.world_names))for(const s of e.hostWorldInfoModule.world_names)r(s);if(n.length===0)for(const s of["#world_editor_select option","#world_info option","#character_world option","#persona_description_lorebook option"])document.querySelectorAll(s).forEach(i=>{i.value===""||i.disabled||r(i.textContent)});return e.hostWorldbookNames=n,n}async function rr({force:a=!1}={}){if(!a){const n=Be();if(n.length>0)return e.hasFetchedWorldbookListFromApi=!0,n;if(e.hasFetchedWorldbookListFromApi&&e.hostWorldbookNames.length>0)return e.hostWorldbookNames}e.hasFetchedWorldbookListFromApi=!0;try{const n=await fetch("/api/worldinfo/list",{method:"POST",headers:ye(),body:JSON.stringify({}),cache:"no-store"});if(n.ok){const r=await n.json(),s=Array.isArray(r)?r.map(i=>typeof i=="string"?i.trim():String(i?.file_id||i?.name||"").trim()).filter(i=>!Ze(i)):Array.isArray(r?.names)?r.names.map(i=>String(i||"").trim()).filter(i=>!Ze(i)):[];if(s.length>0)return e.apiFetchedWorldbookNames=s,Be()}}catch{}return Be()}function ar(a){try{const n=document.getElementById("WorldInfo");if(!(n&&!n.classList?.contains("closedDrawer")))return null;const r=document.querySelector("#world_editor_select option:checked")?.textContent?.trim();if(!r||r!==a)return null;const s=e.hostWorldInfoModule?.worldInfoCache;if(s?.has?.(a)){const i=s.get(a);if(i&&typeof i=="object")return ee(i)}}catch{}return null}async function Ke(a,{forceRefresh:n=!1}={}){const r=String(a||"").trim().replace(/\.json$/i,"");if(!r||r==="__NEW_BLANK__"||Ze(r))return{entries:{}};if(!n&&e.loadedHostWorldbooks.has(r))return k(e.loadedHostWorldbooks.get(r));const s=i=>{const t=ar(r);if(!t)return i;const o=Object.keys(t.entries||{}).length,d=Object.keys(i.entries||{}).length;return o!==d||JSON.stringify(t)!==JSON.stringify(i)?t:i};try{const i=await fetch("/api/worldinfo/get",{method:"POST",headers:ye(),body:JSON.stringify({name:r}),cache:"no-store"});if(i.ok){const t=await i.json(),o=t&&typeof t=="object"&&t.value&&typeof t.value=="object"?t.value:t;if(o&&typeof o=="object"){const d=s(ee(o));return e.loadedHostWorldbooks.set(r,d),k(d)}}}catch{}try{const i=Q();if(typeof i.loadWorldInfo=="function"){n&&e.hostWorldInfoModule?.worldInfoCache?.delete?.(r);const t=await i.loadWorldInfo(r);if(t&&typeof t=="object"){const o=ee(t);return e.loadedHostWorldbooks.set(r,o),k(o)}}}catch(i){console.warn(`[${V}] loadWorldInfo("${r}") 失败:`,i)}try{const i=await os();if(i){const t=await fetch(`/api/worldinfo/get?account=${encodeURIComponent(i)}&name=${encodeURIComponent(r)}`,{headers:ye(),cache:"no-store"});if(t.ok){const o=await t.json(),d=o&&typeof o=="object"&&o.value&&typeof o.value=="object"?o.value:o;if(d&&typeof d=="object"){const c=ee(d);return e.loadedHostWorldbooks.set(r,c),k(c)}}}}catch{}if(e.loadedHostWorldbooks.has(r))return k(e.loadedHostWorldbooks.get(r));throw new Error(`读取世界书 "${r}" 失败`)}async function cs(a,n){const r=Ye(a,"缝合世界书"),s=ee(k(n)),i=Q();let t=!1;if(typeof i.saveWorldInfo=="function")try{await i.saveWorldInfo(r,s,!0),t=!0}catch(o){console.warn(`[${V}] ctx.saveWorldInfo 回退到 /api/worldinfo/edit:`,o)}if(!t){const o=await fetch("/api/worldinfo/edit",{method:"POST",headers:ye(),body:JSON.stringify({name:r,data:s})});if(!o.ok)throw new Error(`保存世界书失败 (HTTP ${o.status})`)}e.loadedHostWorldbooks.set(r,k(s));try{await is(),e.hostWorldInfoModule?.worldInfoCache?.delete?.(r),typeof i.updateWorldInfoList=="function"?await i.updateWorldInfoList():typeof e.hostWorldInfoModule?.updateWorldInfoList=="function"&&await e.hostWorldInfoModule.updateWorldInfoList()}catch(o){console.warn(`[${V}] 刷新世界书下拉列表提示:`,o)}return Be(),e.hostWorldbookNames.includes(r)||e.hostWorldbookNames.push(r),r}function St(a){return!a||typeof a!="object"?!1:a.marker===!0?!0:!!He[a.identifier]?.isPureMarker}function ps(a){return!a||typeof a!="object"?!1:St(a)||a.system_prompt===!0?!0:!!He[a.identifier]}function se(a){if(!a||!Array.isArray(a.prompt_order))return null;const n=a.prompt_order.find(r=>Number(r?.character_id)===100001)||a.prompt_order.find(r=>Number(r?.character_id)===1e5)||a.prompt_order[0];return Array.isArray(n?.order)?n.order:null}function H(a){const n=a&&typeof a=="object"?a:{};Array.isArray(n.prompts)||(n.prompts=[]);const r=new Set(n.prompts.map(d=>String(d?.identifier||"")).filter(Boolean));for(const[d,c]of Object.entries(He))r.has(d)||(c.isPureMarker?n.prompts.push({identifier:d,name:c.label,system_prompt:!0,marker:!0}):n.prompts.push({identifier:d,name:c.label,system_prompt:!0,marker:!1,role:"system",content:""}),r.add(d));Array.isArray(n.prompt_order)||(n.prompt_order=[]);const s=(d,c)=>{let p=n.prompt_order.find(l=>Number(l?.character_id)===d);if(!p){const l=se(n);p={character_id:d,order:l?k(l):c.map(g=>({identifier:g,enabled:g!=="enhanceDefinitions"}))},n.prompt_order.push(p)}Array.isArray(p.order)||(p.order=c.map(l=>({identifier:l,enabled:l!=="enhanceDefinitions"})))};s(1e5,Js),s(100001,Ys),(!n.extensions||typeof n.extensions!="object"||Array.isArray(n.extensions))&&(n.extensions={});const i=Array.isArray(n.extensions.regex_scripts)?n.extensions.regex_scripts:Array.isArray(n.regex_scripts)?n.regex_scripts:Array.isArray(n.extensions.regex)?n.extensions.regex:[],t=new Set;n.extensions.regex_scripts=i.filter(d=>d&&typeof d=="object"&&!Array.isArray(d)).map((d,c)=>rt(d,c,t));const o=q(n);if(o.present){const d=new Set,c=o.scripts.filter(p=>p&&typeof p=="object"&&!Array.isArray(p)).map((p,l)=>Qe(p,l,d));ge(n.extensions,{scripts:c,variables:o.variables,baseContainer:o})}return n}function ls(a){return!a||typeof a!="object"||Array.isArray(a)?{}:(a.type==="script"||a.type==="folder")&&a.value&&typeof a.value=="object"&&!Array.isArray(a.value)?{...k(a.value),type:a.type}:k(a)}function ve(a){if(!a||typeof a!="object"||Array.isArray(a))return!1;const n=(a.type==="script"||a.type==="folder")&&a.value&&typeof a.value=="object"&&!Array.isArray(a.value)?{...a.value,type:a.type}:a;return n.type==="script"&&typeof n.content=="string"||n.type==="folder"&&(Array.isArray(n.scripts)||Array.isArray(n.value))?!0:typeof n.content=="string"&&(Object.hasOwn(n,"button")||Object.hasOwn(n,"buttons")||Object.hasOwn(n,"export_with"))&&!Object.hasOwn(n,"key")&&!Object.hasOwn(n,"uid")&&!Object.hasOwn(n,"findRegex")}function q(a){const n=a?.extensions?.tavern_helper??a?.tavern_helper;if(n==null)return{present:!1,isTupleArray:!1,scripts:[],variables:{},restObj:{},restTuples:[]};if(Array.isArray(n)){let r=[],s={};const i=[];for(const t of n)if(Array.isArray(t)&&t.length>=2){const[o,d]=t;o==="scripts"&&Array.isArray(d)?r=k(d):o==="variables"&&d&&typeof d=="object"&&!Array.isArray(d)?s=k(d):i.push(k(t))}return{present:!0,isTupleArray:!0,scripts:r,variables:s,restObj:{},restTuples:i}}if(typeof n=="object"){const r=k(n),s=Array.isArray(r.scripts)?r.scripts:[],i=r.variables&&typeof r.variables=="object"&&!Array.isArray(r.variables)?r.variables:{};return delete r.scripts,delete r.variables,{present:!0,isTupleArray:!1,scripts:s,variables:i,restObj:r,restTuples:[]}}return{present:!1,isTupleArray:!1,scripts:[],variables:{},restObj:{},restTuples:[]}}function ge(a,{scripts:n=[],variables:r={},baseContainer:s=null}={}){if(!a||typeof a!="object")return;const i=Array.isArray(n)&&n.length>0,t=r&&typeof r=="object"&&Object.keys(r).length>0;if(!(!s?.present&&!i&&!t)){if(s?.isTupleArray){a.tavern_helper=[...s.restTuples||[],["scripts",k(n)],["variables",k(r||{})]];return}a.tavern_helper={...s?.restObj||{},scripts:k(n),variables:k(r||{})}}}function us(a,n){if(a&&typeof a=="object"&&!Array.isArray(a)){const r=Array.isArray(a.buttons)?a.buttons.filter(s=>s&&typeof s=="object").map(s=>({...s,name:String(s.name??"").trim(),visible:s.visible!==!1})).filter(s=>s.name):[];return{...a,enabled:a.enabled!==!1,buttons:r}}return Array.isArray(n)?{enabled:!0,buttons:n.filter(r=>r&&typeof r=="object").map(r=>({...r,name:String(r.name??"").trim(),visible:r.visible!==!1})).filter(r=>r.name)}:{enabled:!0,buttons:[]}}function Qe(a,n=0,r=null){const s=ls(a),i=(d,c="sc",p=0)=>{const l=String(d||"").trim();if(l&&(!r||!r.has(l)))return r&&r.add(l),l;let g="",u=0;do g=`st_ps_${c}_${Date.now().toString(36)}_${n}_${p}_${Math.random().toString(36).slice(2,6)}${u?`_${u}`:""}`,u+=1;while(r&&r.has(g));return r&&r.add(g),g};if(s.type==="folder"||Array.isArray(s.scripts)||Array.isArray(s.value)){const d=i(s.id,"fd",0),c=(Array.isArray(s.scripts)?s.scripts:Array.isArray(s.value)?s.value:[]).filter(l=>l&&typeof l=="object"&&!Array.isArray(l)).map((l,g)=>{const u=ls(l),m=i(u.id,"sc",g+1),w=us(u.button,u.buttons);return{...u,type:"script",id:m,name:String(u.name??`子脚本_${g+1}`).trim(),enabled:u.enabled!==!1,content:String(u.content??""),info:String(u.info??""),button:w,data:u.data&&typeof u.data=="object"&&!Array.isArray(u.data)?u.data:{},export_with:u.export_with&&typeof u.export_with=="object"?{...u.export_with,data:u.export_with.data!==!1,button:u.export_with.button!==!1}:{data:!0,button:!0}}}),p={...s,type:"folder",id:d,name:String(s.name??`脚本夹_${n+1}`).trim(),enabled:s.enabled!==!1,icon:String(s.icon??"fa-folder"),color:String(s.color??""),scripts:c};return Object.hasOwn(s,"value")&&!Object.hasOwn(s,"scripts")?delete p.value:Object.hasOwn(s,"value")&&(p.value=k(c)),p}const t=i(s.id,"sc",0),o=us(s.button,s.buttons);return{...s,type:"script",id:t,name:String(s.name??`助手脚本_${n+1}`).trim(),enabled:s.enabled!==!1,content:String(s.content??""),info:String(s.info??""),button:o,data:s.data&&typeof s.data=="object"&&!Array.isArray(s.data)?s.data:{},export_with:s.export_with&&typeof s.export_with=="object"?{...s.export_with,data:s.export_with.data!==!1,button:s.export_with.button!==!1}:{data:!0,button:!0}}}function Le(a){return q(a).variables||{}}function oe(a){if(!a||typeof a!="object")return[];const n=q(a);if(!n.scripts.length)return[];const r=new Set;return n.scripts.filter(s=>s&&typeof s=="object"&&!Array.isArray(s)).map((s,i)=>{const t=Qe(s,i,r);if(t.type==="folder"){const l=Array.isArray(t.scripts)?t.scripts:[],g=[];let u=0,m=0;for(const v of l){const b=String(v.content||"");if(u+=b.length,m+=b?b.split(/\r?\n/).length:0,v.button?.enabled!==!1&&Array.isArray(v.button?.buttons))for(const y of v.button.buttons)y?.name&&g.push(y.name)}const w=l.map((v,b)=>`// [${b+1}/${l.length}] ${v.name} (${v.enabled!==!1?"启用":"停用"})
${String(v.content||"")}`).join(`

`);return{id:t.id,isFolder:!0,name:t.name,enabled:t.enabled!==!1,content:w,info:"",childCount:l.length,lineCount:m,charCount:u,buttonNames:g,scopeLabel:`脚本夹·${l.length}项`,raw:t}}const o=String(t.content||""),d=o?o.split(/\r?\n/).length:0,c=t.button?.enabled!==!1&&Array.isArray(t.button?.buttons)?t.button.buttons.map(l=>String(l?.name||"").trim()).filter(Boolean):[],p=c.length===0?"无按钮":c.length===1?`按钮:${c[0]}`:`按钮:${c[0]}+${c.length-1}`;return{id:t.id,isFolder:!1,name:t.name,enabled:t.enabled!==!1,content:o,info:String(t.info||""),childCount:0,lineCount:d,charCount:o.length,buttonNames:c,scopeLabel:p,raw:t}})}function xt(a){const n=String(a??""),r=[];let s=0;for(;s<n.length-1;){if(n[s]==="{"&&n[s+1]==="{"){const i=s;let t=s+2,o=1;for(;t<n.length-1&&o>0;)n[t]==="{"&&n[t+1]==="{"?(o+=1,t+=2):n[t]==="}"&&n[t+1]==="}"?(o-=1,t+=2):t+=1;if(o===0){r.push({start:i,end:t,inner:n.slice(i+2,t-2),raw:n.slice(i,t)}),s=t;continue}}s+=1}return r}function kt(a){const n=String(a??""),r=n.trim();if(!r)return{kind:"other"};if(r.startsWith("//"))return{kind:"comment"};if(r.toLowerCase()==="trim")return{kind:"trim"};const s=n.indexOf("::");if(s<0)return{kind:"other"};const i=n.slice(0,s).trim().toLowerCase(),t=n.slice(s+2);if(i==="setvar"||i==="addvar"||i==="setglobalvar"||i==="addglobalvar"){const o=t.indexOf("::"),d=(o>=0?t.slice(0,o):t).trim(),c=o>=0?t.slice(o+2):"";return d?{kind:"write",op:i,varName:d,valBody:c,isReset:c.trim().length===0}:{kind:"other"}}if(i==="getvar"||i==="getglobalvar"||i==="var"){const o=t.indexOf("::"),d=(o>=0?t.slice(0,o):t).trim();return d?{kind:"read",op:i,varName:d}:{kind:"other"}}return{kind:"other"}}function et(a,n){const r=xt(a);for(const s of r){const i=kt(s.inner);i.kind==="read"?n.add(i.varName):i.kind==="write"&&i.valBody?et(i.valBody,n):s.inner.includes("{{")&&et(s.inner,n)}}function Ae(a){const n=String(a??"");if(!n.includes("{{"))return{setVarsNonEmpty:[],resetVars:[],getVars:[],isPureSetvarWrapper:!1,isPureResetHeader:!1};const r=xt(n),s=[],i=[],t=new Set;let o=0;const d=[];for(const u of r){u.start>o&&d.push(n.slice(o,u.start)),o=u.end;const m=kt(u.inner);m.kind==="write"?m.isReset?i.push(m.varName):(s.push({name:m.varName,body:m.valBody,op:m.op}),et(m.valBody,t)):m.kind==="read"?t.add(m.varName):m.kind==="trim"||m.kind==="comment"||(d.push(u.raw),u.inner.includes("{{")&&et(u.inner,t))}o<n.length&&d.push(n.slice(o));const c=d.join("").trim(),p=[...t],l=c.length===0&&s.length>0&&p.length===0,g=c.length===0&&s.length===0&&i.length>0&&p.length===0;return{setVarsNonEmpty:s,resetVars:i,getVars:p,isPureSetvarWrapper:l,isPureResetHeader:g}}function bs(a){const n=String(a??"");if(!n.includes("{{"))return n;const r=xt(n);if(r.length===0)return n;let s=0;const i=[];for(const t of r){t.start>s&&i.push(n.slice(s,t.start)),s=t.end;const o=kt(t.inner);if(o.kind==="write"){if(!o.isReset){const d=o.valBody.replace(/^\r?\n/,"").replace(/\r?\n$/,"");i.push(d)}}else o.kind==="trim"||i.push(t.raw)}return s<n.length&&i.push(n.slice(s)),i.join("").replace(/^\s*\r?\n/,"").trim()}function At(a){const n=new Map,r=new Map,s=new Map,i=new Map,t=(o,d,c)=>{const p=String(d||"").trim().toLowerCase();p&&(o.has(p)||o.set(p,new Set),o.get(p).add(c))};for(const o of a||[]){if(!o||o.isPureMarker)continue;const d=Ae(o.content);n.set(o.identifier,d);for(const c of d.setVarsNonEmpty)t(s,c.name,o.identifier);for(const c of d.resetVars)t(i,c,o.identifier);for(const c of d.getVars)t(r,c,o.identifier)}return{byItemId:n,readersByVar:r,writersByVar:s,resetsByVar:i}}function It(a,n,r){if(!Array.isArray(a)||a.length===0)return{isolatedWrapperItems:[],companionChainItems:[],unfedGateItems:[],suggestedEnabledWriterItems:[]};const s=Array.isArray(n)?n:[],i=new Map(s.map(y=>[y.identifier,y])),t=At(s),o=E(r),d=At(o),c=new Set(a.map(y=>y.identifier)),p=new Set,l=new Set;for(const y of a){const f=t.byItemId.get(y.identifier)||Ae(y.content);for(const A of f.getVars)p.add(A.trim().toLowerCase());for(const A of f.setVarsNonEmpty)l.add(A.name.trim().toLowerCase())}const g=[],u=new Set;for(const y of a){const f=t.byItemId.get(y.identifier)||Ae(y.content);if(!f.isPureSetvarWrapper)continue;const A=f.setVarsNonEmpty.filter($=>{const I=$.name.trim().toLowerCase();return!p.has(I)&&!d.readersByVar.has(I)});if(A.length>0){g.push({item:y,varNames:A.map($=>$.name)});for(const $ of A){const I=$.name.trim().toLowerCase();for(const P of t.readersByVar.get(I)||[])c.has(P)||u.add(P);for(const P of t.resetsByVar.get(I)||[])t.byItemId.get(P)?.isPureResetHeader&&!c.has(P)&&u.add(P)}}}const m=s.filter(y=>u.has(y.identifier)),w=[],v=new Set;for(const y of a){const f=t.byItemId.get(y.identifier)||Ae(y.content);if(f.getVars.length===0)continue;const A=f.getVars.filter($=>{const I=$.trim().toLowerCase();return!l.has(I)&&!d.writersByVar.has(I)});if(A.length>0){w.push({item:y,missingReadVars:A});for(const $ of A){const I=$.trim().toLowerCase();for(const P of t.writersByVar.get(I)||[]){const T=i.get(P);T&&T.enabled&&!c.has(P)&&v.add(P)}for(const P of t.resetsByVar.get(I)||[])t.byItemId.get(P)?.isPureResetHeader&&!c.has(P)&&v.add(P)}}}const b=s.filter(y=>v.has(y.identifier));return{isolatedWrapperItems:g,companionChainItems:m,unfedGateItems:w,suggestedEnabledWriterItems:b}}function Nt(a){const n=String(a||"").trim();return n.replace(/^[┏┗┌└╔╚╭╰]+/,"").replace(/[┓┛┐┘╗╝╮╯]+$/,"").replace(/^[-─━═<【〖]+/,"").replace(/[-─━═>】〗]+$/,"").trim()||n}function tt(a){const n=String(a||"").trim();return n?!!(/^[┏┌╔╭]/.test(n)||/开始[】〗>\-─━═]*$/u.test(n)&&!n.includes("打开前置开始")):!1}function Pt(a){const n=String(a||"").trim();return n?!!(/^[┗└╚╰]/.test(n)||/结束[】〗>\-─━═]*$/u.test(n)&&!n.includes("打开后置结束")):!1}function Tt(a){if(!a||a.isBuiltin||a.isPureMarker||a.charCount>0)return!1;const n=String(a.name||"").trim();return!n||tt(n)||Pt(n)?!1:/^(?:——|──|━━|══|--|<==|【|〖|◈|❖|✦|▼|▲)/.test(n)}const Ie=/^(?:未命名分组|新建分组|默认分组|分组|柏宝组|unnamed|group)$/iu;function Re(a){return String(a??"").trim()}function gs(a,n){if(!a||typeof a!="object"||!Array.isArray(n)||!n.length)return null;const r=n.map(l=>l.identifier),s=new Set(r),i=[{raw:a?.extensions?.baibaiToolkit?.presetPromptGroups,native:!0},{raw:a?.extensions?.baibai_toolkit?.presetPromptGroups,native:!1},{raw:a?.extensions?.baibai?.presetPromptGroups,native:!1},{raw:a?.baibaiToolkit?.presetPromptGroups,native:!1},{raw:a?.presetPromptGroups,native:!1}];for(const l of i){const g=l.raw;if(!g||typeof g!="object")continue;const u=Array.isArray(g.groups)?g.groups:g.groups&&typeof g.groups=="object"?Object.entries(g.groups).map(([y,f])=>f&&typeof f=="object"?{id:y,...f}:null):[];if(!u.length)continue;const m=new Map,w=[];if(u.forEach((y,f)=>{if(!y||typeof y!="object")return;const A=String(y.id??y.groupId??y.key??`bbt_grp_${f}`).trim();if(!A||m.has(A))return;const $=Re(y.name??y.title??y.label??y.groupName??y.folderName??""),I={id:A,name:$||"未命名分组",hasCustomName:!!($&&!Ie.test($)),order:w.length,collapsed:y.collapsed!==!1,enabled:y.enabled!==!1&&y.disabled!==!0,isNativeBaibai:l.native,rawGroup:y};m.set(A,I),w.push(I)}),!w.length)continue;const v={},b=g.prompts&&typeof g.prompts=="object"?g.prompts:null;if(b)for(const[y,f]of Object.entries(b)){if(!s.has(y))continue;const A=typeof f=="string"?f.trim():String(f?.groupId??f?.group_id??f?.id??"").trim();A&&m.has(A)&&(v[y]={groupId:A})}for(const y of w){const f=y.rawGroup,A=f.promptIds??f.identifiers??f.memberIdentifiers??f.items??f.prompts;if(Array.isArray(A))for(const $ of A){const I=typeof $=="string"?$.trim():String($?.identifier??$?.id??"").trim();I&&s.has(I)&&!v[I]&&(v[I]={groupId:y.id})}else if(f.startIdentifier&&f.endIdentifier){const $=r.indexOf(String(f.startIdentifier)),I=r.indexOf(String(f.endIdentifier));if($>=0&&I>=0){const P=String(f.mode||"inclusive").toLowerCase()==="exclusive",T=Math.min($,I)+(P?1:0),M=Math.max($,I)-(P?1:0);for(let h=T;h<=M;h+=1){const B=r[h];B&&!v[B]&&(v[B]={groupId:y.id})}}}}if(Object.keys(v).length>0)return{groups:w,prompts:v,isNativeBaibai:l.native}}const t=Array.isArray(a?.extensions?.luker?.prompt_groups)?a.extensions.luker.prompt_groups:Array.isArray(a?.extensions?.prompt_groups)?a.extensions.prompt_groups:Array.isArray(a?.prompt_groups)?a.prompt_groups:[];if(t.length>0){const l=new Map;t.forEach((b,y)=>{if(!b||typeof b!="object")return;const f=String(b.id??`luker_grp_${y}`).trim();f&&l.set(f,{...b,id:f})});const g=b=>{const y=[];let f=b,A=0;for(;f&&A<16;){const $=Re(f.name??f.title??f.label??"");$&&y.unshift($),f=f.parentId?l.get(String(f.parentId)):null,A+=1}return y.join(" / ")},u=[],m={},w=[...l.values()].sort((b,y)=>{const f=A=>{let $=0,I=A;for(;I?.parentId&&l.has(String(I.parentId))&&$<16;)$+=1,I=l.get(String(I.parentId));return $};return f(y)-f(b)}),v=new Set;for(const b of w){const y=Array.isArray(b.identifiers)?b.identifiers:Array.isArray(b.promptIds)?b.promptIds:Array.isArray(b.memberIdentifiers)?b.memberIdentifiers:[],f=[];for(const A of y){const $=String(A||"").trim();$&&s.has($)&&!m[$]&&(m[$]={groupId:b.id},f.push($))}f.length>0&&v.add(b.id)}if(v.size>0){for(const b of l.values()){if(!v.has(b.id))continue;const y=g(b);u.push({id:b.id,name:y||"未命名分组",hasCustomName:!!(y&&!Ie.test(y)),order:u.length,collapsed:b.collapsed!==!1,enabled:b.enabled!==!1&&b.disabled!==!0,isNativeBaibai:!1})}if(u.length>0)return{groups:u,prompts:m,fromLuker:!0}}}const o=a?.extensions?.entryGrouping;if(o){const l=Array.isArray(o)?o:Array.isArray(o.groups)?o.groups:Array.isArray(o.entries)?o.entries:Array.isArray(o.entryGroups)?o.entryGroups:Array.isArray(o.items)?o.items:[];if(l.length>0){const g=new Set,u=[],m={};if(l.forEach((w,v)=>{if(!w||typeof w!="object")return;const b=String(w.id||`compat_grp_${v}`),y=Re(w.name??w.title??w.label??w.groupName??"");let f=[];if(Array.isArray(w.memberIdentifiers||w.identifiers||w.promptIds))f=(w.memberIdentifiers||w.identifiers||w.promptIds).map(A=>String(A||"")).filter(A=>s.has(A)&&!g.has(A));else if(w.startIdentifier&&w.endIdentifier){const A=r.indexOf(String(w.startIdentifier)),$=r.indexOf(String(w.endIdentifier));if(A>=0&&$>=0){const I=String(w.mode||"inclusive").toLowerCase()==="exclusive",P=Math.min(A,$)+(I?1:0),T=Math.max(A,$)-(I?1:0);P<=T&&(f=r.slice(P,T+1).filter(M=>!g.has(M)))}}if(f.length){u.push({id:b,name:y||"未命名分组",hasCustomName:!!(y&&!Ie.test(y)),order:u.length,collapsed:!0,enabled:w.enabled!==!1,isNativeBaibai:!1});for(const A of f)g.add(A),m[A]={groupId:b}}}),u.length>0)return{groups:u,prompts:m,fromCompat:!0}}}const d=new Map,c=[],p={};for(const l of n){const g=l?.raw;if(!g||typeof g!="object")continue;const u=g.groupName??g.group_name??g.folder??g.extensions?.groupName??g.extensions?.baibaiGroup??(typeof g.group=="string"?g.group:g.group?.name),m=Re(u);if(!m)continue;let w=d.get(m);w||(w={id:`inline_grp_${c.length}_${m}`,name:m,hasCustomName:!Ie.test(m),order:c.length,collapsed:!0,enabled:!0,isNativeBaibai:!1},d.set(m,w),c.push(w)),p[l.identifier]={groupId:w.id}}return c.length>0?{groups:c,prompts:p,fromInline:!0}:null}function ir(a){if(!Array.isArray(a)||a.length===0)return"";const n=a[0];if(!n)return"";if(tt(n.name)||Tt(n)){const r=Nt(n.name);if(r&&!Ie.test(r))return r}return""}function J(a,n){const r=Array.isArray(a)?a:[];if(r.length===0)return{hasGroups:!1,hasExplicitGroup:!1,groupCount:0,entries:[]};const s=gs(n,r),i=new Map;if(Array.isArray(s?.groups)){for(const m of s.groups)if(m&&m.id){const w=Re(m.name)||"未命名分组";i.set(String(m.id),{id:String(m.id),name:w,hasCustomName:m.hasCustomName!==void 0?!!m.hasCustomName:!Ie.test(w),enabled:m.enabled!==!1,isNativeBaibai:!!m.isNativeBaibai})}}const t=s?.prompts&&typeof s.prompts=="object"?s.prompts:{},o=new Array(r.length).fill(null);r.forEach((m,w)=>{const v=t?.[m.identifier],b=typeof v=="string"?v.trim():String(v?.groupId||"").trim();if(b&&i.has(b)){const y=i.get(b);o[w]={baseKey:`bbt:${y.id}`,groupName:y.name,hasCustomName:y.hasCustomName,sourceGroupId:y.id,groupEnabled:y.enabled,isBaibaiGroup:!0,isNativeBaibai:y.isNativeBaibai}}});let d=0;for(;d<r.length;){if(o[d]||r[d].isPureMarker){d+=1;continue}const m=r[d];if(tt(m.name)){const w=Nt(m.name);let v=-1;for(let b=d+1;b<Math.min(r.length,d+120)&&!(o[b]||r[b].isPureMarker);b+=1)if(Pt(r[b].name)){v=b;break}if(v>d){const b=`vis_pair:${d}:${w}`;for(let y=d;y<=v;y+=1)o[y]={baseKey:b,groupName:w,sourceGroupId:"",isBaibaiGroup:!1};d=v+1;continue}}if(Tt(m)){const w=Nt(m.name);let v=d;for(let b=d+1;b<Math.min(r.length,d+80)&&!(o[b]||r[b].isPureMarker||r[b].isBuiltin||tt(r[b].name)||Pt(r[b].name)||Tt(r[b]));b+=1)v=b;if(v>d){const b=`vis_div:${d}:${w}`;for(let y=d;y<=v;y+=1)o[y]={baseKey:b,groupName:w,sourceGroupId:"",isBaibaiGroup:!1};d=v+1;continue}}d+=1}const c=[],p=new Map;let l=0,g=0;for(;g<r.length;){const m=o[g];if(!m){c.push({kind:"item",item:r[g]}),g+=1;continue}const w=[r[g]];let v=g+1;for(;v<r.length&&o[v]?.baseKey===m.baseKey;)w.push(r[v]),v+=1;if(!m.isBaibaiGroup&&w.length<2){for(const A of w)c.push({kind:"item",item:A});g=v;continue}const b=(p.get(m.baseKey)||0)+1;p.set(m.baseKey,b);const y=b===1?m.baseKey:`${m.baseKey}#${b}`,f=m.isBaibaiGroup&&m.hasCustomName===!1&&ir(w)||m.groupName;c.push({kind:"group",groupKey:y,groupName:f,sourceGroupId:m.sourceGroupId,groupEnabled:m.groupEnabled!==!1,isBaibaiGroup:m.isBaibaiGroup,isNativeBaibai:!!m.isNativeBaibai,items:w}),l+=1,g=v}const u=c.some(m=>m.kind==="group"&&m.isBaibaiGroup);return{hasGroups:u||l>=2||l>=1&&r.length>=12,hasExplicitGroup:u,groupCount:l,entries:c}}function Dt(a){const n=new Map,r=E(a),s=J(r,a);for(const i of s.entries)if(i.kind==="group"&&i.groupName)for(const t of i.items)t.isPureMarker||n.set(t.identifier,i.groupName);return n}function fs(a,n,r){const s=String(r||"").trim();if(!s||!Array.isArray(n)||n.length===0)return;(!a.extensions||typeof a.extensions!="object")&&(a.extensions={}),(!a.extensions.baibaiToolkit||typeof a.extensions.baibaiToolkit!="object")&&(a.extensions.baibaiToolkit={});const i=a.extensions.baibaiToolkit;(!i.presetPromptGroups||typeof i.presetPromptGroups!="object")&&(i.presetPromptGroups={version:1,groups:[],prompts:{}});const t=i.presetPromptGroups;Array.isArray(t.groups)||(t.groups=[]),(!t.prompts||typeof t.prompts!="object")&&(t.prompts={});let o=t.groups.find(d=>String(d?.name||"").trim().toLowerCase()===s.toLowerCase());o||(o={id:`st_ps_grp_${Date.now().toString(36)}_${Math.random().toString(36).slice(2,6)}`,name:s,order:t.groups.length,collapsed:!0,enabled:!0},t.groups.push(o));for(const d of n)t.prompts[d]={groupId:o.id}}function de(a){if(!e.presetDraft?.data)return;const n=new Set((Array.isArray(a)?a:[a]).map(i=>String(i||"").trim()).filter(Boolean));if(n.size===0)return;const r=E(e.presetDraft.data).filter(i=>i.inOrder),s=J(r,e.presetDraft.data);for(const i of s.entries)i.kind==="group"&&i.items.some(t=>n.has(t.identifier))&&e.expandedPresetTargetGroupKeys.add(i.groupKey)}function st(a){(!a.extensions||typeof a.extensions!="object")&&(a.extensions={}),(!a.extensions.baibaiToolkit||typeof a.extensions.baibaiToolkit!="object")&&(a.extensions.baibaiToolkit={});const n=a.extensions.baibaiToolkit;if(!n.presetPromptGroups||typeof n.presetPromptGroups!="object"){const s=E(a).filter(t=>t.inOrder),i=gs(a,s);n.presetPromptGroups=i?{version:1,groups:i.groups.map((t,o)=>({id:t.id,name:t.name,order:o,collapsed:t.collapsed!==!1,enabled:t.enabled!==!1})),prompts:k(i.prompts)}:{version:1,groups:[],prompts:{}}}const r=n.presetPromptGroups;return Array.isArray(r.groups)||(r.groups=[]),(!r.prompts||typeof r.prompts!="object")&&(r.prompts={}),r}function nr(a,n){const r=st(a);for(const i of n)delete r.prompts[i];const s=new Set(Object.values(r.prompts).map(i=>String(i?.groupId||"")).filter(Boolean));r.groups=r.groups.filter(i=>s.has(String(i?.id||""))).map((i,t)=>({...i,order:t}))}function or(a,n){const r=st(a),s=r.groups.find(o=>String(o?.id||"")===String(n));if(!s)return!1;const i=s.enabled===!1;s.enabled=i;const t=new Set(Object.entries(r.prompts).filter(([,o])=>(typeof o=="string"?o:String(o?.groupId||""))===String(n)).map(([o])=>String(o)));if(Array.isArray(a?.extensions?.luker?.prompt_groups)){const o=a.extensions.luker.prompt_groups.find(d=>String(d?.id||"")===String(n));o&&(o.enabled=i)}if(t.size>0){const o=new Set((a.prompts||[]).filter(d=>d&&St(d)).map(d=>String(d.identifier||"")));for(const d of a.prompt_order||[])if(Array.isArray(d?.order))for(const c of d.order){const p=String(c?.identifier||"");t.has(p)&&!o.has(p)&&(c.enabled=i)}}return i}function dr(a,n,r){const s=String(r||"").trim();if(!s)return!1;const i=st(a).groups.find(o=>String(o?.id||"")===String(n));let t=!1;if(i&&(i.name=s,t=!0),Array.isArray(a?.extensions?.luker?.prompt_groups)){const o=a.extensions.luker.prompt_groups.find(d=>String(d?.id||"")===String(n));o&&(o.name=s,t=!0)}return t}function cr(a,n){const r=st(a),s=String(n||"");r.groups=r.groups.filter(i=>String(i?.id||"")!==s).map((i,t)=>({...i,order:t}));for(const[i,t]of Object.entries(r.prompts))(typeof t=="string"?t:String(t?.groupId||""))===s&&delete r.prompts[i];Array.isArray(a?.extensions?.luker?.prompt_groups)&&(a.extensions.luker.prompt_groups=a.extensions.luker.prompt_groups.filter(i=>String(i?.id||"")!==s))}function ms(a,n){const r=a?.extensions?.baibaiToolkit?.presetPromptGroups;if(!(!r||typeof r!="object")){if(r.prompts&&typeof r.prompts=="object")for(const s of n)delete r.prompts[s];if(Array.isArray(r.groups)&&r.prompts){const s=new Set(Object.values(r.prompts).map(i=>String(i?.groupId||"")).filter(Boolean));r.groups=r.groups.filter(i=>!String(i?.id||"").startsWith("st_ps_grp_")||s.has(String(i.id)))}}}function Mt(a){return!a||typeof a!="object"||Array.isArray(a)?!1:Object.hasOwn(a,"findRegex")||Object.hasOwn(a,"scriptName")||Object.hasOwn(a,"regex")&&Object.hasOwn(a,"replaceString")}function rt(a,n=0,r=null){const s=a&&typeof a=="object"?k(a):{};let i=String(s.id||"").trim();(!i||r&&r.has(i))&&(i=`st_ps_rx_${Date.now().toString(36)}_${n}_${Math.random().toString(36).slice(2,6)}`),r&&r.add(i);const t=String(s.scriptName??s.name??`正则脚本_${n+1}`).trim(),o=String(s.findRegex??s.regex??""),d=String(s.replaceString??s.replace??""),c=Array.isArray(s.trimStrings)?s.trimStrings.map(l=>String(l??"")):typeof s.trimStrings=="string"&&s.trimStrings.trim()?s.trimStrings.split(`
`):[],p=Array.isArray(s.placement)&&s.placement.length>0?s.placement.map(l=>Number(l)).filter(Number.isInteger):[2];return{...s,id:i,scriptName:t,findRegex:o,replaceString:d,trimStrings:c,placement:p,disabled:!!s.disabled,markdownOnly:!!s.markdownOnly,promptOnly:!!s.promptOnly,runOnEdit:s.runOnEdit!==void 0?!!s.runOnEdit:!0,substituteRegex:Number.isFinite(Number(s.substituteRegex))?Number(s.substituteRegex):0,minDepth:s.minDepth===null||s.minDepth===void 0||s.minDepth===""?null:Number(s.minDepth),maxDepth:s.maxDepth===null||s.maxDepth===void 0||s.maxDepth===""?null:Number(s.maxDepth)}}function pr(a){const n=Array.isArray(a?.placement)?a.placement:[2],r=[];n.includes(2)&&r.push("AI输出"),n.includes(1)&&r.push("用户输入"),n.includes(5)&&r.push("世界书"),n.includes(6)&&r.push("思维链"),r.length===0&&r.push("AI输出");const s=a?.markdownOnly?"仅显示":a?.promptOnly?"仅提示词":"";return s?`${r[0]}·${s}`:r.join("/")}function ie(a){if(!a||typeof a!="object")return[];const n=Array.isArray(a?.extensions?.regex_scripts)?a.extensions.regex_scripts:Array.isArray(a?.regex_scripts)?a.regex_scripts:[],r=new Set;return n.filter(s=>s&&typeof s=="object"&&!Array.isArray(s)).map((s,i)=>{const t=rt(s,i,r);return{id:t.id,scriptName:t.scriptName,findRegex:t.findRegex,replaceString:t.replaceString,placement:t.placement,enabled:!t.disabled,markdownOnly:t.markdownOnly,promptOnly:t.promptOnly,scopeLabel:pr(t),raw:t}})}function hs(a,n){if(!a||a.isPureMarker||!Array.isArray(n)||n.length===0)return[];const r=String(a.content||""),s=ce(a.name||""),i=new Set(["br","hr","div","span","b","i","u","p","a","ul","ol","li"]),t=new Set,o=r.matchAll(/<\/?([A-Za-z][A-Za-z0-9_-]{1,24})\b/g);for(const p of o){const l=String(p[1]||"").toLowerCase();l&&!i.has(l)&&t.add(l)}const d=new Set(["预设","模块","条目","提示","提示词","指令","规则","通用","全局","轻量"]),c=(s.match(/[\u4e00-\u9fa5]{2,8}|[A-Za-z]{3,16}/g)||[]).map(p=>p.toLowerCase()).filter(p=>!d.has(p));return n.filter(p=>{const l=String(p.findRegex||"").toLowerCase(),g=String(p.scriptName||"").toLowerCase();for(const u of t)if(l.includes(u)||g.includes(u))return!0;for(const u of c)if(u.length>=2&&(g.includes(u)||l.includes(u)))return!0;return!1})}function E(a){if(!a||typeof a!="object")return[];const n=Array.isArray(a.prompts)?a.prompts:[],r=new Map;for(const d of n){const c=String(d?.identifier||"").trim();c&&r.set(c,d)}const s=se(a)||[],i=new Set,t=[],o=(d,c,p)=>{const l=String(d.identifier),g=St(d),u=ps(d),m=He[l],w=String(d.content??""),v=Number(d.injection_position??0)===1?1:0,b=Number.isFinite(Number(d.injection_depth))?Number(d.injection_depth):4,y=Number.isFinite(Number(d.injection_order))?Number(d.injection_order):100,f=["system","user","assistant"].includes(String(d.role||"").toLowerCase())?String(d.role).toLowerCase():"system";return{identifier:l,name:String(d.name||m?.label||l),slotLabel:m?.label||"",role:f,content:w,charCount:w.length,enabled:!!c,inOrder:p,isPureMarker:g,isBuiltin:u,injectionPosition:v,injectionDepth:b,injectionOrder:y,forbidOverrides:!!d.forbid_overrides,raw:d}};for(const d of s){const c=String(d?.identifier||"").trim();if(!c||i.has(c))continue;const p=r.get(c);p&&(i.add(c),t.push(o(p,d?.enabled!==!1,!0)))}for(const[d,c]of r.entries())i.has(d)||(i.add(d),t.push(o(c,c?.enabled===!0,!1)));return t}function lr(a,n=0){let r="",s=0;do{const i=Math.random().toString(36).slice(2,7);r=`st_ps_${Date.now().toString(36)}_${n}_${i}${s?`_${s}`:""}`,s+=1}while(a.has(r));return a.add(r),r}function ur(a,n,r,s,i=[]){const t=Array.isArray(a)?[...a]:[],o=new Set(t.map(g=>String(g?.identifier||""))),d=n.filter(g=>!o.has(g.identifier));if(d.length===0)return t;if(r==="__TOP__")return t.unshift(...d),t;if(r==="__BOTTOM__"||!r)return t.push(...d),t;const c=t.findIndex(g=>String(g?.identifier||"")===r);if(c>=0){const g=s==="after"?c+1:c;return t.splice(g,0,...d),t}const p=i.findIndex(g=>String(g?.identifier||"")===r);if(p>=0){const g=s==="after"?p+1:p;for(let u=g;u<i.length;u+=1){const m=String(i[u]?.identifier||""),w=t.findIndex(v=>String(v?.identifier||"")===m);if(w>=0)return t.splice(w,0,...d),t}}const l=t.findIndex(g=>g?.identifier==="chatHistory");return l>=0?(t.splice(l,0,...d),t):(t.push(...d),t)}function Ee(){const a=e.presetDraft,n=e.presetTargetName;if(!a||!n||a.baseName!==n)return;const r=be(n);if(!r)return;const s=H(k(r)),i=new Map((a.baseSnapshot?.prompts||[]).map(u=>[String(u?.identifier||""),u])),t=new Map((s.prompts||[]).map(u=>[String(u?.identifier||""),u]));a.data.prompts=(a.data.prompts||[]).map(u=>{const m=String(u?.identifier||"");if(a.stagedMeta?.has(m))return u;const w=i.get(m),v=t.get(m);return w&&v&&JSON.stringify(u)===JSON.stringify(w)?k(v):u});const o=se(a.baseSnapshot)||[],d=se(a.data)||[],c=se(s)||[],p=new Map(o.map(u=>[String(u?.identifier||""),!!u?.enabled])),l=new Map(d.map(u=>[String(u?.identifier||""),!!u?.enabled])),g=new Map(c.map(u=>[String(u?.identifier||""),!!u?.enabled]));for(const u of a.data.prompt_order||[])if(Array.isArray(u?.order))for(const m of u.order){const w=String(m?.identifier||"");!w||a.stagedMeta?.has(w)||p.has(w)&&l.get(w)===p.get(w)&&g.has(w)&&(m.enabled=g.get(w))}a.baseSnapshot=k(s)}function L(a=!1){const n=e.presetTargetName;if(!n){e.presetDraft=null;return}const r=be(n);if(!a&&e.presetDraft&&e.presetDraft.baseName===n&&(e.presetDraft.hydrated||!r))return;if(!r){e.presetDraft=null;return}const s=H(k(r));e.presetDraft={baseName:n,baseSnapshot:k(s),data:s,stagedMeta:new Map,stagedRegexMeta:new Map,stagedScriptMeta:new Map,dirty:!1,hydrated:!0};const i=E(s).filter(t=>t.inOrder).map(t=>t.identifier);e.presetAnchorTargetId!=="__TOP__"&&e.presetAnchorTargetId!=="__BOTTOM__"&&!i.includes(e.presetAnchorTargetId)&&(i.includes("chatHistory")?(e.presetAnchorTargetId="chatHistory",e.presetAnchorPos="before"):(e.presetAnchorTargetId=i[i.length-1]||"__BOTTOM__",e.presetAnchorPos="after"))}function ws(a,{sourceName:n="外部素材",sourceKind:r="preset",groupNameMap:s=null,syncPromptGroups:i=!1}={}){if(L(!1),!e.presetDraft||!Array.isArray(a)||a.length===0)return[];const t=e.presetDraft.data,o=k(se(t)||[]),d=new Set(t.prompts.map(u=>String(u?.identifier||"")).filter(Boolean)),c=[],p=[],l=new Map,g=String(n||"外部素材").trim();a.forEach((u,m)=>{const w=lr(d,m),v=String(u.name||u.identifier||`模块_${m+1}`).trim(),b=e.presetAddSourcePrefix&&g?`[${g}] `:"",y=v.startsWith(`[${g}]`)?v:`${b}${v}`,f=["system","user","assistant"].includes(String(u.role||"").toLowerCase())?String(u.role).toLowerCase():"system",A=Number(u.injectionPosition??u.injection_position??0)===1?1:0,$=Number.isFinite(Number(u.injectionDepth??u.injection_depth))?Number(u.injectionDepth??u.injection_depth):4,I=Number.isFinite(Number(u.injectionOrder??u.injection_order))?Number(u.injectionOrder??u.injection_order):100;if(t.prompts.push({identifier:w,name:y,system_prompt:!1,marker:!1,role:f,content:String(u.content??""),injection_position:A,injection_depth:$,injection_order:I,injection_trigger:Array.isArray(u.raw?.injection_trigger)?k(u.raw.injection_trigger):[],forbid_overrides:!!(u.forbidOverrides??u.raw?.forbid_overrides??!1)}),p.push({identifier:w,enabled:!0}),c.push(w),e.presetDraft.stagedMeta.set(w,{sourceName:g,sourceKind:r,name:y}),i&&s&&typeof s.get=="function"){const P=String(u.identifier||""),T=P?s.get(P):"";T&&(l.has(T)||l.set(T,[]),l.get(T).push(w))}});for(const[u,m]of l.entries())fs(t,m,u);return t.prompt_order=t.prompt_order.map(u=>({...u,order:ur(u?.order||[],k(p),e.presetAnchorTargetId,e.presetAnchorPos,o)})),c.length>0&&e.presetAnchorPos==="after"&&(e.presetAnchorTargetId=c[c.length-1]),e.presetDraft.dirty=!0,c}function ys(a,n){const r=new Map(n.map((i,t)=>[String(i?.identifier||""),t])),s=new Map(n.map(i=>[String(i?.identifier||""),!!i?.enabled]));for(const i of a.prompt_order||[])Array.isArray(i?.order)&&(Number(i.character_id)===100001?i.order=k(n):i.order=[...i.order].map(t=>{const o=String(t?.identifier||"");return s.has(o)?{...t,enabled:s.get(o)}:t}).sort((t,o)=>{const d=r.get(String(t?.identifier||"")),c=r.get(String(o?.identifier||""));return d===void 0&&c===void 0?0:d===void 0?1:c===void 0?-1:d-c}))}function br(a,n,r="before"){if(!e.presetDraft||!n)return[];const s=Array.isArray(a)?a:[a],i=new Set(s.map(p=>String(p||"")).filter(Boolean));if(i.size===0)return[];if(i.size===1&&i.has(String(n)))return[];const t=e.presetDraft.data,o=k(se(t)||[]),d=o.filter(p=>i.has(String(p?.identifier||"")));if(d.length===0)return[];const c=o.filter(p=>!i.has(String(p?.identifier||"")));if(n==="__TOP__")c.unshift(...d);else if(n==="__BOTTOM__")c.push(...d);else{const p=c.findIndex(l=>String(l?.identifier||"")===String(n));p>=0?c.splice(r==="after"?p+1:p,0,...d):c.push(...d)}return ys(t,c),e.presetDraft.dirty=!0,d.map(p=>String(p.identifier))}function Ot(a,n){if(!e.presetDraft)return[];const r=Array.isArray(a)?a:[a],s=new Set(r.map(l=>String(l||"")).filter(Boolean));if(s.size===0)return[];const i=e.presetDraft.data,t=k(se(i)||[]),o=t.filter(l=>s.has(String(l?.identifier||"")));if(o.length===0)return[];const d=t.filter(l=>!s.has(String(l?.identifier||""))),c=Math.max(1,Math.trunc(Number(n)||1)),p=Math.max(0,Math.min(d.length,c-1));return d.splice(p,0,...o),ys(i,d),e.presetDraft.dirty=!0,o.map(l=>String(l.identifier))}function gr(a,n){if(!e.presetDraft||!Array.isArray(a)||a.length===0)return 0;const r=new Set(a.map(i=>String(i||"")).filter(Boolean));let s=0;for(const i of e.presetDraft.data.prompt_order||[])if(Array.isArray(i?.order))for(const t of i.order){const o=String(t?.identifier||"");r.has(o)&&!!t.enabled!=!!n&&(t.enabled=!!n,s+=1)}return s>0&&(e.presetDraft.dirty=!0),r.size}function fr(a,n){if(!e.presetDraft||!a)return;const r=e.presetDraft.data;for(const s of r.prompt_order){if(!Array.isArray(s?.order))continue;const i=s.order.findIndex(d=>String(d?.identifier||"")===a);if(i<0)continue;const t=n==="up"?i-1:i+1;if(t<0||t>=s.order.length)continue;const o=s.order[i];s.order[i]=s.order[t],s.order[t]=o}e.presetDraft.dirty=!0,de([a])}function mr(a){if(!e.presetDraft||!a)return;const n=(se(e.presetDraft.data)||[]).find(s=>String(s?.identifier||"")===a),r=n?!n.enabled:!0;for(const s of e.presetDraft.data.prompt_order){if(!Array.isArray(s?.order))continue;const i=s.order.find(t=>String(t?.identifier||"")===a);i?i.enabled=r:s.order.push({identifier:a,enabled:r})}e.presetDraft.dirty=!0}function at(a){if(!e.presetDraft||!a)return;const n=e.presetDraft.data,r=n.prompts.find(s=>String(s?.identifier||"")===a);if(!(!r||ps(r))){n.prompts=n.prompts.filter(s=>String(s?.identifier||"")!==a);for(const s of n.prompt_order)Array.isArray(s?.order)&&(s.order=s.order.filter(i=>String(i?.identifier||"")!==a));ms(n,new Set([String(a)])),e.presetDraft.stagedMeta.delete(a),e.expandedTargetPresetIds.delete(a),e.presetAnchorTargetId===a&&(e.presetAnchorTargetId="chatHistory",e.presetAnchorPos="before"),e.presetDraft.dirty=!0}}function it(a,{sourceName:n="外部预设",sourceKind:r="preset_regex"}={}){if(L(!1),!e.presetDraft||!Array.isArray(a)||a.length===0)return[];const s=e.presetDraft;(!s.data.extensions||typeof s.data.extensions!="object")&&(s.data.extensions={}),Array.isArray(s.data.extensions.regex_scripts)||(s.data.extensions.regex_scripts=[]);const i=s.data.extensions.regex_scripts,t=new Set(i.map(c=>String(c?.id||"")).filter(Boolean)),o=String(n||"外部预设").trim(),d=[];return a.forEach((c,p)=>{const l=k(c.raw||c),g=String(l.scriptName||c.scriptName||`正则_${p+1}`).trim(),u=e.presetAddSourcePrefix&&o?`[${o}] `:"",m=g.startsWith(`[${o}]`)?g:`${u}${g}`,w=i.find(b=>ce(b?.scriptName).toLowerCase()===ce(g).toLowerCase()&&String(b?.findRegex||"")===String(l.findRegex||""));if(w){const b=String(w.id),y=rt({...l,id:b,scriptName:m},p);Object.assign(w,y),d.push(b),s.stagedRegexMeta.set(b,{sourceName:o,sourceKind:r,name:m});return}const v=rt({...l,id:"",scriptName:m},i.length+p,t);i.push(v),d.push(v.id),s.stagedRegexMeta.set(v.id,{sourceName:o,sourceKind:r,name:m})}),d.length>0&&(s.dirty=!0),d}function hr(a,n){if(!e.presetDraft||!a)return;const r=e.presetDraft.data?.extensions?.regex_scripts;if(!Array.isArray(r))return;const s=r.findIndex(o=>String(o?.id||"")===String(a));if(s<0)return;const i=n==="up"?s-1:s+1;if(i<0||i>=r.length)return;const t=r[s];r[s]=r[i],r[i]=t,e.presetDraft.dirty=!0}function wr(a){if(!e.presetDraft||!a)return;const n=e.presetDraft.data?.extensions?.regex_scripts;if(!Array.isArray(n))return;const r=n.find(s=>String(s?.id||"")===String(a));r&&(r.disabled=!r.disabled,e.presetDraft.dirty=!0)}function nt(a){if(!e.presetDraft||!a)return;const n=String(a),r=e.presetDraft.data?.extensions?.regex_scripts;Array.isArray(r)&&(e.presetDraft.data.extensions.regex_scripts=r.filter(s=>String(s?.id||"")!==n)),e.presetDraft.stagedRegexMeta?.delete(n),e.expandedTargetRegexIds.delete(n),e.justInsertedRegexIds.delete(n),e.presetDraft.dirty=!0}function yr(a){const n=new Set;for(const r of a||[]){if(!r||typeof r!="object")continue;r.id&&n.add(String(r.id));const s=Array.isArray(r.scripts)?r.scripts:Array.isArray(r.value)?r.value:[];for(const i of s)i?.id&&n.add(String(i.id))}return n}function ot(a,{sourceName:n="外部预设",sourceKind:r="preset_script",sourceVariables:s=null,syncVariables:i=!1}={}){if(L(!1),!e.presetDraft||!Array.isArray(a)||a.length===0)return[];const t=e.presetDraft;(!t.data.extensions||typeof t.data.extensions!="object")&&(t.data.extensions={}),t.stagedScriptMeta||(t.stagedScriptMeta=new Map);const o=q(t.data),d=k(o.scripts||[]),c=k(o.variables||{}),p=yr(d),l=String(n||"外部预设").trim(),g=[],u=[];if(i&&s&&typeof s=="object")for(const[m,w]of Object.entries(s))Object.hasOwn(c,m)||(c[m]=k(w),u.push(m));return a.forEach((m,w)=>{const v=k(m.raw||m),b=String(v.name||m.name||`助手脚本_${w+1}`).trim(),y=e.presetAddSourcePrefix&&l?`[${l}] `:"",f=b.startsWith(`[${l}]`)?b:`${y}${b}`,A=d.findIndex(P=>(P?.type||"script")===(v.type||"script")&&ce(P?.name).toLowerCase()===ce(b).toLowerCase());if(A>=0){const P=String(d[A].id||"");p.delete(P);const T=Qe({...v,id:P,name:f},w,p);d[A]=T,g.push(T.id),t.stagedScriptMeta.set(T.id,{sourceName:l,sourceKind:r,name:f,addedVarKeys:w===0?u:[]});return}const $=k(v);$.id="",Array.isArray($.scripts)&&($.scripts=$.scripts.map(P=>({...P,id:""}))),Array.isArray($.value)&&($.value=$.value.map(P=>({...P,id:""})));const I=Qe({...$,name:f},d.length+w,p);d.push(I),g.push(I.id),t.stagedScriptMeta.set(I.id,{sourceName:l,sourceKind:r,name:f,addedVarKeys:w===0?u:[]})}),ge(t.data.extensions,{scripts:d,variables:c,baseContainer:{...o,present:!0}}),g.length>0&&(t.dirty=!0),g}function vr(a,n){if(!e.presetDraft||!a)return;const r=q(e.presetDraft.data),s=r.scripts;if(!Array.isArray(s)||s.length<2)return;const i=s.findIndex(d=>String(d?.id||"")===String(a));if(i<0)return;const t=n==="up"?i-1:i+1;if(t<0||t>=s.length)return;const o=s[i];s[i]=s[t],s[t]=o,ge(e.presetDraft.data.extensions,{scripts:s,variables:r.variables,baseContainer:r}),e.presetDraft.dirty=!0}function _r(a){if(!e.presetDraft||!a)return;const n=q(e.presetDraft.data),r=n.scripts,s=r.find(i=>String(i?.id||"")===String(a));s&&(s.enabled=s.enabled===!1,ge(e.presetDraft.data.extensions,{scripts:r,variables:n.variables,baseContainer:n}),e.presetDraft.dirty=!0)}function vs(a,n,r){if(!e.presetDraft||!a)return;const s=q(e.presetDraft.data),i=s.scripts,t=i.find(o=>String(o?.id||"")===String(a));t&&(n==="name"?t.name=String(r??""):n==="content"&&t.type!=="folder"&&(t.content=String(r??"")),ge(e.presetDraft.data.extensions,{scripts:i,variables:s.variables,baseContainer:s}),e.presetDraft.dirty=!0)}function dt(a){if(!e.presetDraft||!a)return;const n=String(a),r=e.presetDraft.stagedScriptMeta?.get(n),s=q(e.presetDraft.data),i=s.scripts.filter(o=>String(o?.id||"")!==n),t=k(s.variables||{});if(Array.isArray(r?.addedVarKeys))for(const o of r.addedVarKeys)delete t[o];!q(e.presetDraft.baseSnapshot).present&&i.length===0&&Object.keys(t).length===0?delete e.presetDraft.data.extensions?.tavern_helper:ge(e.presetDraft.data.extensions,{scripts:i,variables:t,baseContainer:s}),e.presetDraft.stagedScriptMeta?.delete(n),e.expandedTargetScriptIds.delete(n),e.justInsertedScriptIds.delete(n),e.presetDraft.dirty=!0}function $r(a,n,r=[],s=[],i=[]){const t=new Set((n||[]).map(b=>String(b||"")).filter(Boolean)),o=new Set((r||[]).map(b=>String(b||"")).filter(Boolean)),d=new Set((s||[]).map(b=>String(b||"")).filter(Boolean)),c=H(k(a||{})),p=c.prompts.length,l=(c.extensions?.regex_scripts||[]).length,g=q(c),u=g.scripts.length;c.prompts=c.prompts.filter(b=>!t.has(String(b?.identifier||""))),c.prompt_order=c.prompt_order.map(b=>({...b,order:Array.isArray(b?.order)?b.order.filter(y=>!t.has(String(y?.identifier||""))):[]})),t.size>0&&ms(c,t),Array.isArray(c.extensions?.regex_scripts)&&o.size>0&&(c.extensions.regex_scripts=c.extensions.regex_scripts.filter(b=>!o.has(String(b?.id||""))));let m=0;if(g.present&&(d.size>0||i&&i.length>0)){const b=g.scripts.filter(f=>!d.has(String(f?.id||"")));m=u-b.length;const y=k(g.variables||{});for(const f of i||[])delete y[f];ge(c.extensions,{scripts:b,variables:y,baseContainer:g})}const w=p-c.prompts.length,v=l-(c.extensions?.regex_scripts||[]).length;return{nextPreset:c,removedCount:w+v+m,removedPromptCount:w,removedRxCount:v,removedScCount:m}}function Sr(a,n){if(Number.isInteger(Number(n))&&Number(n)>=0&&Number(n)<=7)return Number(n);if(typeof a=="number"&&Number.isFinite(a))return Math.max(0,Math.min(7,Math.trunc(a)));const r=String(a||"").trim().toLowerCase();return r==="before_char"||r==="before"?0:r==="after_char"||r==="after"?1:r==="an_top"||r==="antop"?2:r==="an_bottom"||r==="anbottom"?3:r==="at_depth"||r==="atdepth"?4:0}function ct(a){return Array.isArray(a)?a.map(n=>String(n??"").trim()).filter(Boolean):typeof a=="string"&&a.trim()?a.split(/[,，]/).map(n=>n.trim()).filter(Boolean):[]}function Ue(a,n=0){const r=a&&typeof a=="object"?a:{},s=r.extensions&&typeof r.extensions=="object"?r.extensions:{},i=ct(r.key!==void 0?r.key:r.keys),t=ct(r.keysecondary!==void 0?r.keysecondary:r.secondary_keys),o=String(r.comment??r.name??"").trim(),d=String(r.content??""),c=!!r.constant,p=r.disable!==void 0?!!r.disable:r.enabled!==void 0?!r.enabled:!1,l=Number.isFinite(Number(r.order??r.insertion_order))?Number(r.order??r.insertion_order):100,g=Sr(r.position,s.position),u=Number.isFinite(Number(r.depth??s.depth))?Number(r.depth??s.depth):4,m=[0,1,2].includes(Number(r.role??s.role))?Number(r.role??s.role):0,w=Number.isInteger(Number(r.uid??r.id))&&Number(r.uid??r.id)>=0?Number(r.uid??r.id):n,v=Number.isFinite(Number(r.displayIndex??s.display_index))?Number(r.displayIndex??s.display_index):w,b=String(r.outletName??s.outlet_name??""),y=k(s);return y.display_index=v,b&&(y.outlet_name=b),{uid:w,displayIndex:v,key:i,keysecondary:t,comment:o,content:d,constant:c,vectorized:!!r.vectorized,selective:r.selective!==void 0?!!r.selective:!0,selectiveLogic:Number.isFinite(Number(r.selectiveLogic??s.selectiveLogic))?Number(r.selectiveLogic??s.selectiveLogic):0,addMemo:r.addMemo!==void 0?!!r.addMemo:!0,order:l,position:g,disable:p,ignoreBudget:!!r.ignoreBudget,excludeRecursion:!!(r.excludeRecursion??s.exclude_recursion),preventRecursion:!!(r.preventRecursion??s.prevent_recursion),matchPersonaDescription:!!(r.matchPersonaDescription??s.match_persona_description),matchCharacterDescription:!!(r.matchCharacterDescription??s.match_character_description),matchCharacterPersonality:!!(r.matchCharacterPersonality??s.match_character_personality),matchCharacterDepthPrompt:!!(r.matchCharacterDepthPrompt??s.match_character_depth_prompt),matchScenario:!!(r.matchScenario??s.match_scenario),matchCreatorNotes:!!(r.matchCreatorNotes??s.match_creator_notes),delayUntilRecursion:Number.isFinite(Number(r.delayUntilRecursion??s.delay_until_recursion))?Number(r.delayUntilRecursion??s.delay_until_recursion):0,probability:Number.isFinite(Number(r.probability??s.probability))?Number(r.probability??s.probability):100,useProbability:r.useProbability!==void 0?!!r.useProbability:!0,depth:u,outletName:b,group:String(r.group??s.group??""),groupOverride:!!(r.groupOverride??s.group_override),groupWeight:Number.isFinite(Number(r.groupWeight??s.group_weight))?Number(r.groupWeight??s.group_weight):100,scanDepth:r.scanDepth??s.scan_depth??null,caseSensitive:r.caseSensitive??r.case_sensitive??null,matchWholeWords:r.matchWholeWords??s.match_whole_words??null,useGroupScoring:r.useGroupScoring??s.use_group_scoring??null,automationId:String(r.automationId??s.automation_id??""),role:m,sticky:r.sticky??s.sticky??null,cooldown:r.cooldown??s.cooldown??null,delay:r.delay??s.delay??null,triggers:Array.isArray(r.triggers)?[...r.triggers]:[],extensions:y}}function _s(a){return!a||typeof a!="object"||Array.isArray(a)?!1:Object.hasOwn(a,"content")||Object.hasOwn(a,"key")||Object.hasOwn(a,"keys")||Object.hasOwn(a,"comment")||Object.hasOwn(a,"constant")||Object.hasOwn(a,"uid")||Object.hasOwn(a,"insertion_order")}function $s(a){if(!a||typeof a!="object")return{};if(Array.isArray(a))return a;const n=a.value&&typeof a.value=="object"?a.value:a,r=[n.entries,n.originalData?.entries,n.data?.character_book?.entries,n.character_book?.entries,n.data?.character_book,n.character_book,n.world_info?.entries,n.lorebook?.entries,n.book?.entries,n.data?.entries];for(const i of r)if(Array.isArray(i)&&i.some(_s)||i&&typeof i=="object"&&!Array.isArray(i)&&Object.keys(i).length>0)return i;for(const i of r)if(Array.isArray(i)||i&&typeof i=="object")return i;const s=Object.values(n);return s.length>0&&s.every(i=>i===null||_s(i))?n:{}}function ee(a){const n={},r=$s(a),s=new Set,i=t=>{if(Number.isInteger(t)&&t>=0&&!s.has(t))return s.add(t),t;let o=0;for(;s.has(o);)o+=1;return s.add(o),o};return Array.isArray(r)?r.forEach((t,o)=>{if(!t||typeof t!="object"||Array.isArray(t))return;const d=Ue(t,o),c=i(d.uid);d.uid=c,n[String(c)]=d}):r&&typeof r=="object"&&Object.entries(r).forEach(([t,o],d)=>{if(!o||typeof o!="object"||Array.isArray(o))return;const c=Number.isInteger(Number(t))&&Number(t)>=0?Number(t):d,p=Ue(o,c),l=i(p.uid);p.uid=l,n[String(l)]=p}),{entries:n}}function jt(a){return{uid:a.uid,displayIndex:Number(a.displayIndex??a.extensions?.display_index??a.uid),title:String(a.comment||a.key?.[0]||`条目 #${a.uid}`),comment:String(a.comment||""),keys:Array.isArray(a.key)?a.key:[],secondaryKeys:Array.isArray(a.keysecondary)?a.keysecondary:[],content:String(a.content||""),charCount:String(a.content||"").length,constant:!!a.constant,enabled:!a.disable,position:Number(a.position??0),depth:Number(a.depth??4),order:Number(a.order??100),role:Number(a.role??0),outletName:String(a.outletName||a.extensions?.outlet_name||""),raw:a}}function Y(a,n=null){const r=ee(a||{});if(Array.isArray(n)&&n.length>0){const s=[],i=new Set;for(const t of n){const o=r.entries[String(t)];!o||i.has(o.uid)||(i.add(o.uid),s.push(jt(o)))}for(const t of Object.values(r.entries))i.has(t.uid)||s.push(jt(t));return s}return Object.values(r.entries).sort((s,i)=>Number(s.order??100)-Number(i.order??100)||Number(s.displayIndex??s.uid)-Number(i.displayIndex??i.uid)||s.uid-i.uid).map(jt)}function ce(a){return String(a||"").replace(/^\[(?:来自:)?[^\]]+\]\s*/u,"").trim()}function Ss(a,n){const r=Y(n),s=new Map,i=new Set;for(const c of r){const p=ce(c.comment).toLowerCase();p&&s.set(p,c);for(const l of c.keys){const g=l.trim().toLowerCase();g&&i.add(g)}}const t=new Map;let o=0,d=0;for(const c of a){const p=ce(c.comment).toLowerCase(),l=p&&s.get(p)||null,g=(c.keys||[]).filter(u=>i.has(u.trim().toLowerCase()));l&&(o+=1),g.length>0&&(d+=1),t.set(c.uid,{sameTitle:!!l,sameTitleUid:l?.uid??null,overlapKeys:g})}return{sameTitleCount:o,overlappingKeyCount:d,byUid:t}}function Fe(){if(!e.wbDraft)return;const a=e.wbDraft.data.entries;e.wbDraft.uidOrder.forEach((n,r)=>{const s=a[String(n)];s&&(s.displayIndex=r,(!s.extensions||typeof s.extensions!="object")&&(s.extensions={}),s.extensions.display_index=r)})}function xs({start:a=10,step:n=10,direction:r=e.wbOrderSortDir||"asc"}={}){if(!e.wbDraft)return;const s=e.wbDraft.data.entries,i=e.wbDraft.uidOrder.length,t=Math.max(a,i*n);e.wbDraft.uidOrder.forEach((o,d)=>{const c=s[String(o)];c&&(c.order=r==="desc"?Math.max(0,t-d*n):a+d*n)}),Fe()}function Ge(){e.wbDraft&&(e.wbAutoSyncOrderOnMove?xs({start:10,step:10,direction:e.wbOrderSortDir||"asc"}):Fe())}function Ne(){const a=e.wbDraft,n=e.wbTargetName||"__NEW_BLANK__";if(!a||n==="__NEW_BLANK__"||a.baseName!==n||!e.loadedHostWorldbooks.has(n))return;const r=ee(k(e.loadedHostWorldbooks.get(n)||{entries:{}})),s=a.baseSnapshot?.entries||{},i=r.entries||{},t=a.data?.entries||{},o=new Set([...Object.values(i).map(p=>Number(p.uid)).filter(Number.isInteger),...Object.values(t).map(p=>Number(p.uid)).filter(Number.isInteger)]),d=()=>{let p=0;for(;o.has(p);)p+=1;return o.add(p),p};for(const[p,l]of[...a.stagedMeta?.entries()||[]])if(Object.hasOwn(i,String(p))&&!Object.hasOwn(s,String(p))){const g=t[String(p)];if(!g)continue;const u=d(),m=k(g);m.uid=u,delete t[String(p)],t[String(u)]=m,a.stagedMeta.delete(p),a.stagedMeta.set(u,l),a.uidOrder=a.uidOrder.map(w=>w===p?u:w)}for(const p of Object.keys(s)){const l=Number(p);!Object.hasOwn(i,p)&&!a.stagedMeta?.has(l)&&(delete t[p],a.uidOrder=a.uidOrder.filter(g=>g!==l))}const c=Y(r);for(const p of c){const l=String(p.uid),g=i[l];g&&(!Object.hasOwn(s,l)&&!Object.hasOwn(t,l)?(t[l]=k(g),a.uidOrder.includes(p.uid)||a.uidOrder.push(p.uid)):Object.hasOwn(s,l)&&Object.hasOwn(t,l)&&!a.stagedMeta?.has(p.uid)&&JSON.stringify(t[l])===JSON.stringify(s[l])&&(t[l]=k(g)))}a.baseSnapshot=k(r),a.hydrated=!0}function U(a=!1){const n=e.wbTargetName||"__NEW_BLANK__",r=n==="__NEW_BLANK__"||e.loadedHostWorldbooks.has(n);if(!a&&e.wbDraft&&e.wbDraft.baseName===n&&(e.wbDraft.hydrated||!r))return;const s=n==="__NEW_BLANK__"?{entries:{}}:e.loadedHostWorldbooks.get(n)||{entries:{}},i=ee(k(s)),t=Y(i).map(o=>o.uid);e.wbDraft={baseName:n,baseSnapshot:k(i),data:i,uidOrder:t,stagedMeta:new Map,dirty:!1,hydrated:r},e.wbAnchorTargetUid!=="__TOP__"&&e.wbAnchorTargetUid!=="__BOTTOM__"&&!t.includes(Number(e.wbAnchorTargetUid))&&(e.wbAnchorTargetUid=t.length>0?t[t.length-1]:"__BOTTOM__",e.wbAnchorPos="after")}function ks(a,{sourceName:n="外部世界书",sourceKind:r="worldbook"}={}){if(U(!1),!e.wbDraft||!Array.isArray(a)||a.length===0)return{createdUids:[],skippedCount:0,overwrittenCount:0};const s=e.wbDraft,i=s.data.entries,t=new Set(Object.values(i).map(m=>Number(m.uid)).filter(Number.isInteger)),o=()=>{let m=0;for(;t.has(m)||Object.hasOwn(i,String(m));)m+=1;return t.add(m),m},d=new Map;for(const m of Object.values(i)){const w=ce(m.comment).toLowerCase();w&&!d.has(w)&&d.set(w,m)}const c=[],p=[];let l=0,g=0;const u=String(n||"外部世界书").trim();for(const m of a){const w=k(m.raw||m),v=String(w.comment||m.title||"").trim(),b=ce(v).toLowerCase(),y=b?d.get(b):null;if(y&&e.wbConflictStrategy==="skip_same_title"){l+=1;continue}const f=e.wbAddSourcePrefix&&u?`[${u}] `:"",A=v.startsWith(`[${u}]`)?v:`${f}${v}`;if(y&&e.wbConflictStrategy==="overwrite_same_title"){const P=y.uid,T=Ue({...w,uid:P,comment:A},P);i[String(P)]=T,g+=1,c.push(P),s.stagedMeta.set(P,{sourceName:u,sourceKind:r,name:A||`条目 #${P}`});continue}const $=o(),I=Ue({...w,uid:$,comment:A},$);i[String($)]=I,c.push($),p.push($),s.stagedMeta.set($,{sourceName:u,sourceKind:r,name:A||`条目 #${$}`})}if(p.length>0){if(e.wbAnchorTargetUid==="__TOP__")s.uidOrder.unshift(...p);else if(e.wbAnchorTargetUid==="__BOTTOM__")s.uidOrder.push(...p);else{const m=Number(e.wbAnchorTargetUid),w=s.uidOrder.indexOf(m);if(w>=0){const v=e.wbAnchorPos==="after"?w+1:w;s.uidOrder.splice(v,0,...p)}else s.uidOrder.push(...p)}Ge(),e.wbAnchorPos==="after"&&(e.wbAnchorTargetUid=p[p.length-1])}return c.length>0&&(s.dirty=!0),{createdUids:c,skippedCount:l,overwrittenCount:g}}function xr(a,n,r="before"){if(!e.wbDraft||n===void 0||n===null)return[];const s=Array.isArray(a)?a:[a],i=new Set(s.map(c=>Number(c)).filter(c=>Number.isInteger(c)));if(i.size===0)return[];if(n!=="__TOP__"&&n!=="__BOTTOM__"&&i.size===1&&i.has(Number(n)))return[];const t=e.wbDraft.uidOrder,o=t.filter(c=>i.has(c));if(o.length===0)return[];const d=t.filter(c=>!i.has(c));if(n==="__TOP__")d.unshift(...o);else if(n==="__BOTTOM__")d.push(...o);else{const c=Number(n),p=d.indexOf(c);p>=0?d.splice(r==="after"?p+1:p,0,...o):d.push(...o)}return e.wbDraft.uidOrder=d,Ge(),e.wbDraft.dirty=!0,o}function Wt(a,n){if(!e.wbDraft)return[];const r=Array.isArray(a)?a:[a],s=new Set(r.map(p=>Number(p)).filter(p=>Number.isInteger(p)));if(s.size===0)return[];const i=e.wbDraft.uidOrder,t=i.filter(p=>s.has(p));if(t.length===0)return[];const o=i.filter(p=>!s.has(p)),d=Math.max(1,Math.trunc(Number(n)||1)),c=Math.max(0,Math.min(o.length,d-1));return o.splice(c,0,...t),e.wbDraft.uidOrder=o,Ge(),e.wbDraft.dirty=!0,t}function As(a="asc"){if(!e.wbDraft)return;const n=e.wbDraft.data.entries,r=new Map(e.wbDraft.uidOrder.map((i,t)=>[i,t])),s=a==="desc"?-1:1;e.wbOrderSortDir=a==="desc"?"desc":"asc",e.wbDraft.uidOrder=[...e.wbDraft.uidOrder].sort((i,t)=>{const o=n[String(i)],d=n[String(t)],c=Number(o?.order??100),p=Number(d?.order??100);return c!==p?s*(c-p):(r.get(i)??0)-(r.get(t)??0)}),Fe(),e.wbDraft.dirty=!0}function kr(a,n,{resortList:r=!0}={}){if(!e.wbDraft)return!1;const s=Number(a),i=e.wbDraft.data?.entries?.[String(s)];if(!i)return!1;const t=Number(n);return Number.isFinite(t)?(i.order=Math.trunc(t),r?As(e.wbOrderSortDir||"asc"):Fe(),e.wbDraft.dirty=!0,!0):!1}function Ar(a,n){if(!e.wbDraft||!Array.isArray(a)||a.length===0)return 0;let r=0;for(const s of a){const i=e.wbDraft.data?.entries?.[String(Number(s))];i&&(i.disable=!n,r+=1)}return r>0&&(e.wbDraft.dirty=!0),r}function Ir(a,n){if(!e.wbDraft)return;const r=e.wbDraft.uidOrder,s=r.indexOf(Number(a));if(s<0)return;const i=n==="up"?s-1:s+1;if(i<0||i>=r.length)return;const t=r[s];r[s]=r[i],r[i]=t,Ge(),e.wbDraft.dirty=!0}function pt(a){if(!e.wbDraft)return;const n=Number(a);delete e.wbDraft.data.entries[String(n)],e.wbDraft.uidOrder=e.wbDraft.uidOrder.filter(r=>r!==n),e.wbDraft.stagedMeta.delete(n),e.expandedTargetWbUids.delete(n),Number(e.wbAnchorTargetUid)===n&&(e.wbAnchorTargetUid=e.wbDraft.uidOrder[0]??"__BOTTOM__"),Ge(),e.wbDraft.dirty=!0}function Nr(a,n,r=""){const s=new Set((n||[]).map(o=>Number(o)).filter(o=>Number.isInteger(o))),i=ee(k(a||{entries:{}}));let t=0;for(const[o,d]of Object.entries(i.entries)){const c=s.has(Number(d?.uid)),p=!!r&&d?.extensions?.st_prompt_stitcher?.batchId===r;(c||p)&&(delete i.entries[o],t+=1)}return{nextWorld:i,removedCount:t}}function Ct(a,{triggerMode:n="constant",defaultKeyword:r="",positionMode:s="auto",customDepth:i=4}={}){return a.map((t,o)=>{const d=n!=="keyword",c=String(t.name||t.identifier||`预设模块_${o+1}`).trim(),p=d?[]:ct(r||c);let l=1,g=Number.isFinite(Number(i))?Number(i):4;s==="auto"?Number(t.injectionPosition)===1?(l=4,g=Number.isFinite(Number(t.injectionDepth))?Number(t.injectionDepth):g):l=1:l=Number(s);const u=Zs[String(t.role||"system").toLowerCase()]??0;return{uid:o,title:c,comment:c,keys:p,raw:Ue({uid:o,comment:c,key:p,content:String(t.content??""),constant:d,disable:!1,position:l,depth:g,role:u,order:100+o},o)}})}function Is(a,{positionMode:n="auto",customDepth:r=4}={}){return a.map((s,i)=>{const t=Xs[Number(s.role??0)]||"system";let o=0,d=Number.isFinite(Number(r))?Number(r):4;return n==="auto"?Number(s.position)===4?(o=1,d=Number.isFinite(Number(s.depth))?Number(s.depth):d):o=0:n==="depth"?o=1:o=0,{identifier:`conv_wb_${s.uid}_${i}`,name:String(s.comment||s.title||`世界书条目_${i+1}`).trim(),role:t,content:String(s.content??""),enabled:s.enabled!==!1,injectionPosition:o,injectionDepth:d,injectionOrder:Number.isFinite(Number(s.order))?Number(s.order):100,forbidOverrides:!1,raw:{}}})}function Pr(a){const n=String(a||"").replace(/[^A-Za-z0-9+/=]/g,""),r=atob(n),s=new Uint8Array(r.length);for(let i=0;i<r.length;i+=1)s[i]=r.charCodeAt(i);return new TextDecoder("utf-8").decode(s)}function Tr(a){const n=new Uint8Array(a);if(n.length<24||n[0]!==137||n[1]!==80||n[2]!==78||n[3]!==71)throw new Error("不是有效的 PNG 图像文件");const r=new DataView(a),s=new TextDecoder("latin1");let i=8,t="",o="";for(;i+12<=n.length;){const c=r.getUint32(i,!1),p=s.decode(n.subarray(i+4,i+8)),l=i+8,g=l+c;if(g+4>n.length)break;if(p==="tEXt"||p==="iTXt"){const u=n.subarray(l,g),m=u.indexOf(0);if(m>0){const w=s.decode(u.subarray(0,m)).toLowerCase();if(w==="chara"||w==="ccv3"){let v=m+1;if(p==="iTXt"){let y=0;for(v=m+3;v<u.length&&y<2;)u[v]===0&&(y+=1),v+=1}const b=s.decode(u.subarray(v)).trim();w==="ccv3"?o=b:t||(t=b)}}}if(p==="IEND")break;i=g+4}const d=o||t;if(!d)throw new Error("该 PNG 图片中未找到角色卡数据 (chara / ccv3)");return d.startsWith("{")?d:Pr(d)}function Dr(a,n){const r=String(n||"").replace(/^\uFEFF/,"").trim();if(!r)throw new Error("文件内容为空");let s=JSON.parse(r);if(typeof s?.json_data=="string"&&s.json_data.trim().startsWith("{"))try{const l=JSON.parse(s.json_data);l&&typeof l=="object"&&(s={...s,...l})}catch{}if(!s||typeof s!="object")throw new Error("JSON 顶层不是有效对象");const i=String(a||"外部文件.json").replace(/\.(json|png)$/i,"").trim()||"外部文件";if(Array.isArray(s.prompts)){const l=H(s);return{kind:"preset",subKind:"openai_preset",sourceTitle:i,presetData:l}}if(Mt(s)||Array.isArray(s)&&s.some(Mt)||Array.isArray(s?.regex_scripts)&&s.regex_scripts.some(Mt)){const l=Array.isArray(s)?s:Array.isArray(s?.regex_scripts)?s.regex_scripts:[s],g=H({prompts:[],extensions:{regex_scripts:l}});return{kind:"preset",subKind:"regex_bundle",sourceTitle:`${i} (本地正则)`,presetData:g}}const t=ve(s)?[s]:Array.isArray(s)&&s.some(ve)?s.filter(ve):Array.isArray(s?.scripts)&&s.scripts.some(ve)?s.scripts.filter(ve):Array.isArray(s?.tavern_helper?.scripts)&&s.tavern_helper.scripts.some(ve)?s.tavern_helper.scripts.filter(ve):null;if(t&&t.length>0){const l=s?.tavern_helper?.variables&&typeof s.tavern_helper.variables=="object"?s.tavern_helper.variables:s?.variables&&typeof s.variables=="object"?s.variables:{},g=H({prompts:[],extensions:{tavern_helper:{scripts:t,variables:l}}});return{kind:"preset",subKind:"helper_script_bundle",sourceTitle:`${i} (本地脚本)`,presetData:g}}const o=s?.data?.character_book||s?.character_book;if(o&&(Array.isArray(o)||Array.isArray(o.entries)||o.entries&&typeof o.entries=="object")){const l=String(s?.data?.name||s?.name||i).trim(),g=ee(Array.isArray(o)?{entries:o}:{entries:o.entries});return{kind:"worldbook",subKind:"character_book",sourceTitle:`${l} (卡内世界书)`,worldData:g}}const d=$s(s),c=Object.hasOwn(s,"entries")||Object.hasOwn(s,"originalData")||Object.hasOwn(s,"world_info")||Object.hasOwn(s,"lorebook")||Object.hasOwn(s,"book"),p=Array.isArray(d)?d.length:Object.keys(d||{}).length;if(c||p>0){const l=ee(s);return{kind:"worldbook",subKind:"worldbook",sourceTitle:String(s?.name||i).trim()||i,worldData:l}}throw s?.data?.name||s?.spec==="chara_card_v2"||s?.spec==="chara_card_v3"?new Error("该角色卡未内嵌世界书 (character_book 为空)"):new Error("未识别的文件结构：仅支持 Chat Completion 预设、世界书或带世界书的角色卡 (.json / .png)")}function Bt(a){if(!a)return[];const n=ne().ledger.presets[a];return Array.isArray(n)?n:[]}function Mr({basePresetName:a,savedPresetName:n,stagedMeta:r,stagedRegexMeta:s,stagedScriptMeta:i,finalPresetData:t}){const o=ne(),d=new Set((t?.prompts||[]).map(v=>String(v?.identifier||""))),c=new Set((t?.extensions?.regex_scripts||[]).map(v=>String(v?.id||""))),p=q(t),l=new Set((p.scripts||[]).map(v=>String(v?.id||"")).filter(Boolean));let u=(v=>k(v||[]).map(b=>({...b,itemIds:(b.itemIds||[]).filter(y=>d.has(y)),regexIds:(b.regexIds||[]).filter(y=>c.has(y)),scriptIds:(b.scriptIds||[]).filter(y=>l.has(y)),addedVarKeys:Array.isArray(b.addedVarKeys)?b.addedVarKeys:[]})).filter(b=>b.itemIds.length>0||b.regexIds&&b.regexIds.length>0||b.scriptIds&&b.scriptIds.length>0))(a&&a!==n?o.ledger.presets[a]:o.ledger.presets[n]);const m=new Map,w=(v,b)=>{const y=String(v||"外部预设");return m.has(y)||m.set(y,{sourceName:y,sourceKind:b||"preset",itemIds:[],regexIds:[],scriptIds:[],addedVarKeys:[],itemNames:[]}),m.get(y)};for(const[v,b]of(r||new Map).entries()){if(!d.has(v))continue;const y=w(b.sourceName,b.sourceKind);y.itemIds.push(v);const f=t.prompts.find(A=>A.identifier===v);y.itemNames.push(String(f?.name||b.name||v))}for(const[v,b]of(s||new Map).entries()){if(!c.has(v))continue;const y=w(b.sourceName,b.sourceKind);y.regexIds.push(v);const f=(t?.extensions?.regex_scripts||[]).find(A=>String(A?.id||"")===v);y.itemNames.push(`[正则] ${String(f?.scriptName||b.name||v)}`)}for(const[v,b]of(i||new Map).entries()){if(!l.has(v))continue;const y=w(b.sourceName,b.sourceKind);y.scriptIds.push(v);for(const A of b?.addedVarKeys||[])y.addedVarKeys.includes(A)||y.addedVarKeys.push(A);const f=(p.scripts||[]).find(A=>String(A?.id||"")===v);y.itemNames.push(`[脚本] ${String(f?.name||b.name||v)}`)}for(const v of m.values())u.unshift({batchId:`pbatch_${Date.now().toString(36)}_${Math.random().toString(36).slice(2,6)}`,sourceName:v.sourceName,sourceKind:v.sourceKind,stitchedAt:new Date().toISOString(),itemIds:v.itemIds,regexIds:v.regexIds,scriptIds:v.scriptIds,addedVarKeys:v.addedVarKeys,itemNames:v.itemNames});o.ledger.presets[n]=u,je()}function Or(a,n){const r=ne(),s=r.ledger.presets[a];Array.isArray(s)&&(r.ledger.presets[a]=s.filter(i=>i.batchId!==n),je())}function Kt(a){if(!a||a==="__NEW_BLANK__")return[];const n=ne().ledger.worldbooks[a];return Array.isArray(n)?n:[]}function jr({baseBookName:a,savedBookName:n,stagedMeta:r,finalWorldData:s}){const i=ne(),t=new Set(Object.values(s?.entries||{}).map(c=>Number(c.uid)));let o=[];a&&a!=="__NEW_BLANK__"&&a!==n?o=k(i.ledger.worldbooks[a]||[]).map(c=>({...c,uids:(c.uids||[]).filter(p=>t.has(Number(p)))})).filter(c=>c.uids.length>0):o=(i.ledger.worldbooks[n]||[]).map(c=>({...c,uids:(c.uids||[]).filter(p=>t.has(Number(p)))})).filter(c=>c.uids.length>0);const d=new Map;for(const[c,p]of(r||new Map).entries()){if(!t.has(Number(c)))continue;const l=`${p.sourceKind}::${p.sourceName}`;d.has(l)||d.set(l,{sourceName:p.sourceName,sourceKind:p.sourceKind,uids:[],itemNames:[]});const g=d.get(l);g.uids.push(Number(c));const u=s.entries[String(c)];g.itemNames.push(String(u?.comment||p.name||`#${c}`))}for(const c of d.values()){const p=`wbatch_${Date.now().toString(36)}_${Math.random().toString(36).slice(2,6)}`;for(const l of c.uids){const g=s.entries[String(l)];g&&(g.extensions={...g.extensions||{},st_prompt_stitcher:{batchId:p,sourceName:c.sourceName}})}o.unshift({batchId:p,sourceName:c.sourceName,sourceKind:c.sourceKind,stitchedAt:new Date().toISOString(),uids:c.uids,itemNames:c.itemNames})}i.ledger.worldbooks[n]=o,je()}function Wr(a,n){const r=ne(),s=r.ledger.worldbooks[a];Array.isArray(s)&&(r.ledger.worldbooks[a]=s.filter(i=>i.batchId!==n),je())}async function Cr(){if(!e.isUpdatingExtension){e.isUpdatingExtension=!0,Es(),e.modalOpen&&x();try{const a=await fetch("/api/extensions/update",{method:"POST",headers:ye(),body:JSON.stringify({extensionName:zs,global:e.updateScopeGlobal})});if(!a.ok)throw new Error(`HTTP ${a.status}`);try{if(sessionStorage.removeItem(qs),sessionStorage.removeItem(Hs),"caches"in window){const n=await caches.keys();await Promise.all(n.map(r=>caches.delete(r)))}}catch{}C("success","更新完成，正在刷新页面…"),setTimeout(()=>{window.location.reload()},800)}catch(a){e.isUpdatingExtension=!1,C("error",`自动更新失败：${a?.message||a}`),Es(),e.modalOpen&&x()}}}function Lt(){return[...e.externalFiles.values()].filter(a=>a.kind==="preset")}function Rt(){return[...e.externalFiles.values()].filter(a=>a.kind==="worldbook")}function re(){return e.mode==="preset"||e.mode==="convert"&&e.convertDir==="preset_to_wb"}function z(){return e.workspaceView==="manage"?e.manageDomain==="preset":e.mode==="preset"||e.mode==="convert"&&e.convertDir==="wb_to_preset"}function Et(){Ce(),Be();const a=ue(),n=Lt(),r=Rt();if((!e.presetTargetName||!e.hostPresetNames.includes(e.presetTargetName))&&(e.presetTargetName=a||e.hostPresetNames[0]||"",e.presetNewNameDirty=!1),e.presetNewNameDirty||(e.presetNewName=`${e.presetTargetName||"默认预设"}_缝合`),e.presetSourceType==="host"){if(!e.presetSourceKey||!e.hostPresetNames.includes(e.presetSourceKey)){const s=e.hostPresetNames.find(i=>i!==e.presetTargetName);e.presetSourceKey=s||a||e.hostPresetNames[0]||""}}else if(!e.presetSourceKey||!e.externalFiles.has(e.presetSourceKey))if(n.length>0)e.presetSourceKey=n[0].id;else{e.presetSourceType="host";const s=e.hostPresetNames.find(i=>i!==e.presetTargetName);e.presetSourceKey=s||a||e.hostPresetNames[0]||""}if((!e.wbTargetName||e.wbTargetName==="__NEW_BLANK__"&&!e.wbUserExplicitlyPickedBlank&&e.hostWorldbookNames.length>0||e.wbTargetName!=="__NEW_BLANK__"&&!e.hostWorldbookNames.includes(e.wbTargetName))&&(e.wbTargetName=e.hostWorldbookNames[0]||"__NEW_BLANK__",e.wbNewNameDirty=!1),e.wbTargetName==="__NEW_BLANK__"&&e.wbSaveMode==="overwrite"&&(e.wbSaveMode="save_as"),e.wbSourceType==="host"){if(!e.wbSourceKey||!e.hostWorldbookNames.includes(e.wbSourceKey)){const s=e.hostWorldbookNames.find(i=>i!==e.wbTargetName);e.wbSourceKey=s||e.hostWorldbookNames[0]||""}}else if(!e.wbSourceKey||!e.externalFiles.has(e.wbSourceKey))if(r.length>0)e.wbSourceKey=r[0].id;else{e.wbSourceType="host";const s=e.hostWorldbookNames.find(i=>i!==e.wbTargetName);e.wbSourceKey=s||e.hostWorldbookNames[0]||""}if(!e.wbNewNameDirty)if(e.wbTargetName&&e.wbTargetName!=="__NEW_BLANK__")e.wbNewName=`${e.wbTargetName}_缝合`;else{const s=re()?fe()||"预设提取":ze()||"新建世界书";e.wbNewName=`${s}_世界书`}L(!1),U(!1)}function F(){return e.presetSourceType==="external"?e.externalFiles.get(e.presetSourceKey)?.presetData||null:e.presetSourceKey?be(e.presetSourceKey):null}function fe(){return e.presetSourceType==="external"?e.externalFiles.get(e.presetSourceKey)?.sourceTitle||"":e.presetSourceKey||""}function Ut(){return e.wbSourceType==="external"?e.externalFiles.get(e.wbSourceKey)?.worldData||null:e.wbSourceKey&&e.loadedHostWorldbooks.get(e.wbSourceKey)||null}function ze(){return e.wbSourceType==="external"?e.externalFiles.get(e.wbSourceKey)?.sourceTitle||"":e.wbSourceKey||""}async function G({forceRefreshWorldbooks:a=!1}={}){vt(),await rr({force:a}),Et();const n=[];e.presetSourceType==="host"&&e.presetSourceKey&&n.push(_t(e.presetSourceKey)),e.presetTargetName&&n.push(_t(e.presetTargetName)),e.wbSourceType==="host"&&e.wbSourceKey&&(a||!e.loadedHostWorldbooks.has(e.wbSourceKey))&&n.push(Ke(e.wbSourceKey,{forceRefresh:a}).catch(r=>{console.warn(`[${V}] 加载源世界书 "${e.wbSourceKey}" 失败:`,r)})),e.wbTargetName&&e.wbTargetName!=="__NEW_BLANK__"&&(a||!e.loadedHostWorldbooks.has(e.wbTargetName))&&n.push(Ke(e.wbTargetName,{forceRefresh:a}).catch(r=>{console.warn(`[${V}] 加载目标世界书 "${e.wbTargetName}" 失败:`,r)})),n.length>0&&await Promise.all(n),L(!1),U(!1)}function _e(){if(e.presetSourceFilter==="regex_only"||e.presetSourceFilter==="script_only")return[];const a=F(),n=E(a),r=e.presetSourceSearch.trim().toLowerCase();return n.filter(s=>{if(e.presetSourceFilter==="custom"||e.presetSourceFilter==="prompt_only"){if(s.isBuiltin)return!1}else if(e.presetSourceFilter==="with_builtin"){if(s.isPureMarker||s.isBuiltin&&!s.content.trim())return!1}else if(e.presetSourceFilter==="enabled"&&(s.isPureMarker||!s.enabled))return!1;return!(r&&!`${s.name}
${s.identifier}
${s.content}`.toLowerCase().includes(r))})}function Ft(){if(e.presetSourceFilter==="prompt_only"||e.presetSourceFilter==="script_only")return[];const a=F(),n=ie(a),r=e.presetSourceSearch.trim().toLowerCase();return n.filter(s=>!(e.presetSourceFilter==="enabled"&&!s.enabled||r&&!`${s.scriptName}
${s.findRegex}
${s.replaceString}`.toLowerCase().includes(r)))}function Gt(){if(e.presetSourceFilter==="prompt_only"||e.presetSourceFilter==="regex_only")return[];const a=F(),n=oe(a),r=e.presetSourceSearch.trim().toLowerCase();return n.filter(s=>!(e.presetSourceFilter==="enabled"&&!s.enabled||r&&!`${s.name}
${s.buttonNames.join(" ")}
${s.info}
${s.content}`.toLowerCase().includes(r)))}function $e(){const a=F();return E(a).filter(n=>!n.isPureMarker&&e.selectedPresetItemIds.has(n.identifier))}function Pe(){const a=F();return ie(a).filter(n=>e.selectedPresetRegexIds.has(n.id))}function Te(){const a=F();return oe(a).filter(n=>e.selectedPresetScriptIds.has(n.id))}function zt(){const a=Ut(),n=Y(a),r=e.wbSourceSearch.trim().toLowerCase();return n.filter(s=>!(e.wbSourceFilter==="constant"&&!s.constant||e.wbSourceFilter==="keyword"&&s.constant||e.wbSourceFilter==="enabled"&&!s.enabled||r&&!`${s.title}
${s.keys.join(" ")}
${s.content}`.toLowerCase().includes(r)))}function Se(){const a=Ut();return Y(a).filter(n=>e.selectedWbItemUids.has(n.uid))}function Vt(a){if(!a)return"";try{const n=new Date(a),r=s=>String(s).padStart(2,"0");return`${r(n.getMonth()+1)}-${r(n.getDate())} ${r(n.getHours())}:${r(n.getMinutes())}`}catch{return""}}function X(a,n){a==="preset"&&n==="preset"?e.mode="preset":a==="worldbook"&&n==="worldbook"?e.mode="worldbook":a==="preset"&&n==="worldbook"?(e.mode="convert",e.convertDir="preset_to_wb"):(e.mode="convert",e.convertDir="wb_to_preset")}function Ht(){return re()?e.presetSourceType==="external"?{kindBadge:"本地预设",name:e.externalFiles.get(e.presetSourceKey)?.sourceTitle||"未选本地预设",selectedVal:`preset_ext::${e.presetSourceKey}`,defaultTab:"external"}:{kindBadge:"预设",name:e.presetSourceKey||"未选预设",selectedVal:`preset_host::${e.presetSourceKey}`,defaultTab:"preset"}:e.wbSourceType==="external"?{kindBadge:"本地世界书",name:e.externalFiles.get(e.wbSourceKey)?.sourceTitle||"未选本地世界书",selectedVal:`wb_ext::${e.wbSourceKey}`,defaultTab:"external"}:{kindBadge:"世界书",name:e.wbSourceKey||"未选世界书",selectedVal:`wb_host::${e.wbSourceKey}`,defaultTab:"worldbook"}}function lt(){return z()?{kindBadge:"预设",name:e.presetTargetName||"未选预设",selectedVal:`preset_target::${e.presetTargetName}`,defaultTab:"preset"}:{kindBadge:"世界书",name:e.wbTargetName==="__NEW_BLANK__"?"+ 新建空白世界书":e.wbTargetName||"未选世界书",selectedVal:`wb_target::${e.wbTargetName||"__NEW_BLANK__"}`,defaultTab:"worldbook"}}function me(a,{compactMobile:n=!1}={}){const r=a==="source",s=r?Ht():lt(),i=e.pickerOpenFor===a,t=n?r?"从A":"进B":s.kindBadge;return`
    <button type="button"
            class="st-ps-picker-trigger ${i?"is-open":""}"
            data-action="toggle-resource-picker"
            data-side="${a}"
            title="${_(`[${s.kindBadge}] ${s.name}（点击搜索或切换）`)}">
      <span class="st-ps-trig-kind ${r?"":"is-target"}">${N(t)}</span>
      <span class="st-ps-trig-name">${N(s.name)}</span>
      <i class="fa-solid ${i?"fa-chevron-up":"fa-chevron-down"}"></i>
    </button>
  `}function Br(){const a=e.pickerOpenFor;if(a!=="source"&&a!=="target")return"";const n=a==="source",r=n?Ht():lt(),s=ue(),i=Lt(),t=Rt(),o=e.pickerSearch.trim().toLowerCase(),d=e.hostPresetNames.map($=>({tab:"preset",kindLabel:"预设",title:$,badge:$===s?"当前使用":"",val:n?`preset_host::${$}`:`preset_target::${$}`})),c=[...n?[]:[{tab:"worldbook",kindLabel:"新建",title:"+ 新建空白世界书",badge:"空白底板",val:"wb_target::__NEW_BLANK__"}],...e.hostWorldbookNames.map($=>({tab:"worldbook",kindLabel:"世界书",title:$,badge:"",val:n?`wb_host::${$}`:`wb_target::${$}`}))],p=n?[...i.map($=>({tab:"external",kindLabel:"本地预设",title:$.sourceTitle,badge:$.fileName||"",val:`preset_ext::${$.id}`})),...t.map($=>({tab:"external",kindLabel:"本地世界书",title:$.sourceTitle,badge:$.fileName||"",val:`wb_ext::${$.id}`}))]:[],l=$=>!o||$.title.toLowerCase().includes(o),g=d.filter(l),u=c.filter(l),m=p.filter(l);let w=e.pickerTab;!n&&w==="external"&&(w="preset");let v=[];w==="preset"?v=g:w==="worldbook"?v=u:w==="external"?v=m:v=[...g,...u,...m];const b=120,y=!o&&!e.pickerShowAll&&v.length>b;let f=y?v.slice(0,b):v;if(y&&r.selectedVal&&!f.some($=>$.val===r.selectedVal)){const $=v.find(I=>I.val===r.selectedVal);$&&(f=[$,...f])}const A=v.length===0?`<div class="st-ps-picker-empty">
          ${w==="external"&&p.length===0?"尚未打开本地文件，可点击下方按钮免导入打开本地预设 / 世界书 JSON 或角色卡 PNG":o?`当前分类下未找到包含「${N(e.pickerSearch)}」的项（可切上方「全部」查看）`:"当前分类暂无条目"}
        </div>`:f.map($=>{const I=$.val===r.selectedVal;return`
              <button type="button"
                      class="st-ps-picker-item ${I?"is-selected":""}"
                      data-action="pick-resource-item"
                      data-side="${a}"
                      data-val="${_($.val)}">
                <span class="st-ps-picker-item-kind ${$.tab==="worldbook"?"is-wb":$.tab==="external"?"is-ext":""}">${N($.kindLabel)}</span>
                <span class="st-ps-picker-item-title">${N($.title)}</span>
                ${$.badge?`<span class="st-ps-meta-tag">${N($.badge)}</span>`:""}
                ${I?'<span class="st-ps-picker-check">✓</span>':""}
              </button>
            `}).join("")+(y?`<button type="button" class="menu_button interactable st-ps-compact-btn" style="width:100%;margin-top:6px;justify-content:center;" data-action="expand-all-picker-items">已显示前 ${b} 项，点此展开全部 ${v.length} 项（或直接输入关键词搜索）</button>`:"");return`
    <div class="st-ps-picker-backdrop" data-action="close-resource-picker">
      <div class="st-ps-picker-popover" data-stop-picker-close="1">
        <div class="st-ps-picker-head">
          <span class="st-ps-picker-title">
            ${n?"选择来源 A":"选择目标 B"}
          </span>
          <div style="display:inline-flex;align-items:center;gap:4px;flex-shrink:0;">
            <button type="button" class="menu_button interactable st-ps-compact-btn" data-action="refresh-host-lists" title="重新从酒馆同步最新预设与世界书条目">
              <i class="fa-solid fa-rotate"></i>
              <span>刷新</span>
            </button>
            <button type="button" class="st-ps-icon-act" data-action="close-resource-picker" title="关闭">
              <i class="fa-solid fa-xmark"></i>
            </button>
          </div>
        </div>

        <div class="st-ps-picker-toolbar">
          <div class="st-ps-picker-tabs">
            <button type="button" class="st-ps-picker-tab ${w==="preset"?"is-active":""}" data-action="set-picker-tab" data-tab="preset">
              只看预设 (${g.length})
            </button>
            <button type="button" class="st-ps-picker-tab ${w==="worldbook"?"is-active":""}" data-action="set-picker-tab" data-tab="worldbook">
              只看世界书 (${u.length})
            </button>
            ${n?`<button type="button" class="st-ps-picker-tab ${w==="external"?"is-active":""}" data-action="set-picker-tab" data-tab="external">
                    本地文件 (${m.length})
                  </button>`:""}
            <button type="button" class="st-ps-picker-tab ${w==="all"?"is-active":""}" data-action="set-picker-tab" data-tab="all">
              全部 (${g.length+u.length+m.length})
            </button>
          </div>

          <input type="search"
                 class="text_pole st-ps-picker-search"
                 placeholder="输入名称搜索哪个预设、哪个世界书…"
                 value="${_(e.pickerSearch)}"
                 data-input="resource-picker-search" />
        </div>

        <div class="st-ps-picker-list" data-scroll-id="resource-picker-list">
          ${A}
        </div>

        ${n?`<div class="st-ps-picker-foot">
                <button type="button" class="menu_button interactable st-ps-compact-btn" data-action="open-external-json" data-expect="${w==="worldbook"?"worldbook":"preset"}">
                  <i class="fa-solid fa-folder-open"></i>
                  <span>+ 免导入打开本地 JSON / 角色卡 PNG</span>
                </button>
              </div>`:""}
      </div>
    </div>
  `}async function Kr(a,n){const r=String(n||"");if(r){if(a==="source"){const s=z()?"preset":"worldbook";r.startsWith("preset_ext::")?(e.presetSourceType="external",e.presetSourceKey=r.slice(12),e.selectedPresetItemIds.clear(),e.selectedPresetRegexIds.clear(),e.selectedPresetScriptIds.clear(),X("preset",s)):r.startsWith("preset_host::")?(e.presetSourceType="host",e.presetSourceKey=r.slice(13),e.selectedPresetItemIds.clear(),e.selectedPresetRegexIds.clear(),e.selectedPresetScriptIds.clear(),X("preset",s)):r.startsWith("wb_ext::")?(e.wbSourceType="external",e.wbSourceKey=r.slice(8),e.selectedWbItemUids.clear(),X("worldbook",s)):r.startsWith("wb_host::")&&(e.wbSourceType="host",e.wbSourceKey=r.slice(9),e.selectedWbItemUids.clear(),X("worldbook",s)),e.pickerOpenFor="",e.pickerShowAll=!1,await G({forceRefreshWorldbooks:!1}),x();return}if(a==="target"){const s=re()?"preset":"worldbook";r.startsWith("preset_target::")?(e.presetTargetName=r.slice(15),e.presetNewNameDirty=!1,e.manageDomain="preset",e.manageSelectedPresetIds.clear(),X(s,"preset"),e.pickerOpenFor="",e.pickerShowAll=!1,await G({forceRefreshWorldbooks:!1}),L(!0)):r.startsWith("wb_target::")&&(e.wbTargetName=r.slice(11),e.wbUserExplicitlyPickedBlank=e.wbTargetName==="__NEW_BLANK__",e.wbNewNameDirty=!1,e.manageDomain="worldbook",e.manageSelectedWbUids.clear(),e.wbShowAllManageRows=!1,e.wbTargetName==="__NEW_BLANK__"&&(e.wbSaveMode="save_as"),X(s,"worldbook"),e.pickerOpenFor="",e.pickerShowAll=!1,await G({forceRefreshWorldbooks:!1}),U(!0)),x()}}}function Ns(){const a=e.presetDraft;if(!a)return[];const n=a.stagedMeta&&a.stagedMeta.size>0,r=a.stagedRegexMeta&&a.stagedRegexMeta.size>0,s=a.stagedScriptMeta&&a.stagedScriptMeta.size>0;if(!n&&!r&&!s)return[];const i=new Map((a.data?.prompts||[]).map(l=>[String(l?.identifier||""),l])),t=new Map((a.data?.extensions?.regex_scripts||[]).map(l=>[String(l?.id||""),l])),o=q(a.data),d=new Map((o.scripts||[]).map(l=>[String(l?.id||""),l])),c=new Map,p=(l,g)=>{const u=String(l||"外部预设");return c.has(u)||c.set(u,{sourceName:u,sourceKind:g||"preset",itemIds:[],regexIds:[],scriptIds:[],items:[]}),c.get(u)};for(const[l,g]of(a.stagedMeta||new Map).entries()){if(!i.has(l))continue;const u=i.get(l),m=p(g?.sourceName,g?.sourceKind);m.itemIds.push(l),m.items.push({id:l,kind:"prompt",name:String(u?.name||g?.name||l)})}for(const[l,g]of(a.stagedRegexMeta||new Map).entries()){if(!t.has(l))continue;const u=t.get(l),m=p(g?.sourceName,g?.sourceKind);m.regexIds.push(l),m.items.push({id:l,kind:"regex",name:`[正则] ${String(u?.scriptName||g?.name||l)}`})}for(const[l,g]of(a.stagedScriptMeta||new Map).entries()){if(!d.has(l))continue;const u=d.get(l),m=p(g?.sourceName,g?.sourceKind);m.scriptIds.push(l),m.items.push({id:l,kind:"script",name:`[脚本] ${String(u?.name||g?.name||l)}`})}return[...c.values()]}function Ps(){const a=e.wbDraft;if(!a||!a.stagedMeta||a.stagedMeta.size===0)return[];const n=a.data?.entries||{},r=new Map;for(const[s,i]of a.stagedMeta.entries()){const t=n[String(s)];if(!t)continue;const o=String(i?.sourceName||"外部世界书");r.has(o)||r.set(o,{sourceName:o,sourceKind:i?.sourceKind||"worldbook",uids:[],items:[]});const d=r.get(o);d.uids.push(Number(s)),d.items.push({uid:Number(s),name:String(t?.comment||i?.name||`#${s}`)})}return[...r.values()]}function ut(){const a=e.insertPickerPending;if(re()){const r=E(F()).filter(s=>!s.isPureMarker);if(a?.mode==="single"&&a.itemId){const s=r.find(i=>i.identifier===a.itemId);return s?[s]:[]}if(a?.mode==="group"&&Array.isArray(a.itemIds)){const s=new Set(a.itemIds);return r.filter(i=>s.has(i.identifier))}return $e()}const n=Y(Ut());if(a?.mode==="single"&&Number.isInteger(a.uid)){const r=n.find(s=>s.uid===a.uid);return r?[r]:[]}return Se()}function Lr(){if(z()){L(!1);const r=e.presetDraft?E(e.presetDraft.data).filter(i=>i.inOrder):[];if(e.presetAnchorTargetId==="__TOP__")return"列表最顶部";if(e.presetAnchorTargetId==="__BOTTOM__")return"列表最末尾";const s=r.find(i=>i.identifier===e.presetAnchorTargetId);return`在「${s?s.slotLabel||s.name:e.presetAnchorTargetId}」${e.presetAnchorPos==="before"?"之前":"之后"}`}U(!1);const a=e.wbDraft?Y(e.wbDraft.data,e.wbDraft.uidOrder):[];if(e.wbAnchorTargetUid==="__TOP__")return"列表最顶部";if(e.wbAnchorTargetUid==="__BOTTOM__")return"列表最末尾";const n=a.find(r=>r.uid===Number(e.wbAnchorTargetUid));return`在「${n?n.title:`#${e.wbAnchorTargetUid}`}」${e.wbAnchorPos==="before"?"之前":"之后"}`}function Ts(a){if(!re()||!z())return[];const n=ie(F());if(n.length===0)return[];const r=new Map;for(const s of Pe())r.set(s.id,s);for(const s of a||[])for(const i of hs(s,n))r.has(i.id)||r.set(i.id,i);return[...r.values()]}function Rr(){if(!e.insertPickerOpen)return"";const a=ut();if(a.length===0)return"";const n=z(),r=re(),s=r?F():null,i=r?E(s):[],t=n&&r?ie(s):[],o=n&&r?oe(s):[],d=n&&r?Le(s):{},c=Object.keys(d||{}).length,p=Ts(a),l=new Set(p.map(D=>D.id)),g=t.filter(D=>e.insertPickerSelectedRegexIds.has(D.id)).length,u=o.filter(D=>e.insertPickerSelectedScriptIds.has(D.id)).length;n&&L(!1);const m=n&&r?It(a,i,e.presetDraft?.data):{isolatedWrapperItems:[],companionChainItems:[],unfedGateItems:[],suggestedEnabledWriterItems:[]},w=n&&r?Dt(s):new Map,v=a.filter(D=>w.has(D.identifier)).length,b=lt(),y=e.insertPickerSearch.trim().toLowerCase(),f=String(a[0]?.name||a[0]?.title||"已选条目").trim(),A=e.insertPickerPending?.groupLabel?`（分组：${e.insertPickerPending.groupLabel}）`:"",$=a.length===1?`即将放入 1 项：「${f}」${A}`:`即将放入 ${a.length} 项：「${f}」等${A}`;let I=[],P=!1,T="__BOTTOM__",M="after";if(n){const D=e.presetDraft,j=D?E(D.data).filter(O=>O.inOrder):[];P=j.some(O=>O.identifier==="chatHistory"),T=e.presetAnchorTargetId||"chatHistory",M=e.presetAnchorPos||"before",I=j.map((O,Z)=>({idx:Z+1,id:O.identifier,title:O.slotLabel||O.name,badge:O.isPureMarker?"系统槽":O.isBuiltin?"内置":O.role,isStaged:!!D?.stagedMeta?.has(O.identifier)}))}else{U(!1);const D=e.wbDraft,j=D?Y(D.data,D.uidOrder):[];T=String(e.wbAnchorTargetUid??"__BOTTOM__"),M=e.wbAnchorPos||"after",I=j.map((O,Z)=>({idx:Z+1,id:String(O.uid),title:O.title,badge:O.position===4?`@D${O.depth}`:qe[O.position]||"角色前",isStaged:!!D?.stagedMeta?.has(O.uid)}))}const h=I.filter(D=>!y||D.title.toLowerCase().includes(y)||String(D.idx)===y),B=Lr(),W=m.isolatedWrapperItems.length>0?`<div class="st-ps-macro-guard-box">
          <div class="st-ps-macro-guard-title">
            <span class="st-ps-macro-tag">变量壳检测</span>
            <span>所选条目中有 ${m.isolatedWrapperItems.length} 条内容包裹在 <code>{{setvar}}</code> 变量壳内（B 中无对应输出口，直接原样放入不会发给 AI）：</span>
          </div>
          <div class="st-ps-macro-guard-opts">
            <button type="button"
                    class="st-ps-regex-chip ${e.insertPickerMacroMode==="unwrap"?"is-selected":""}"
                    data-action="set-insert-macro-mode"
                    data-macro-mode="unwrap">
              <span class="st-ps-regex-chip-box">${e.insertPickerMacroMode==="unwrap"?"✓":""}</span>
              <span>自动剥去 setvar 外壳转为直出提示词（推荐）</span>
            </button>
            ${m.companionChainItems.length>0?`<button type="button"
                          class="st-ps-regex-chip ${e.insertPickerMacroMode==="bundle_chain"?"is-selected":""}"
                          data-action="set-insert-macro-mode"
                          data-macro-mode="bundle_chain"
                          title="${_(`连带缝入：${m.companionChainItems.map(D=>D.name).join("、")}`)}">
                    <span class="st-ps-regex-chip-box">${e.insertPickerMacroMode==="bundle_chain"?"✓":""}</span>
                    <span>保留变量壳，连带缝入总闸门与清零头 (+${m.companionChainItems.length}条)</span>
                  </button>`:""}
            <button type="button"
                    class="st-ps-regex-chip ${e.insertPickerMacroMode==="keep_raw"?"is-selected":""}"
                    data-action="set-insert-macro-mode"
                    data-macro-mode="keep_raw">
              <span class="st-ps-regex-chip-box">${e.insertPickerMacroMode==="keep_raw"?"✓":""}</span>
              <span>保持原样不处理</span>
            </button>
          </div>
        </div>`:m.unfedGateItems.length>0&&m.suggestedEnabledWriterItems.length>0?`<div class="st-ps-macro-guard-box">
            <div class="st-ps-macro-guard-title">
              <span class="st-ps-macro-tag">总闸门检测</span>
              <span>所选条目读取了 ${m.unfedGateItems[0].missingReadVars.length} 个宏变量，尚未包含对应的 <code>{{setvar}}</code> 子条目：</span>
            </div>
            <div class="st-ps-macro-guard-opts">
              <button type="button"
                      class="st-ps-beam-btn is-primary"
                      data-action="picker-include-gate-writers"
                      title="${_(m.suggestedEnabledWriterItems.map(D=>D.name).join("、"))}">
                + 一键并入源预设已启用的关联变量条目与清零头 (+${m.suggestedEnabledWriterItems.length}条)
              </button>
            </div>
          </div>`:"",K=h.length===0?`<div class="st-ps-picker-empty">未在 B 中找到包含「${N(e.insertPickerSearch)}」的条目</div>`:h.map(D=>`
          <div class="st-ps-pos-pick-row ${D.isStaged?"is-staged":""}">
            <span class="st-ps-idx">${D.idx}</span>
            <span class="st-ps-picker-item-title" title="${_(D.title)}">${N(D.title)}</span>
            <span class="st-ps-meta-tag">${N(D.badge)}</span>
            ${D.isStaged?'<span class="st-ps-staged-tag">新插入</span>':""}
            <div class="st-ps-pos-pick-acts">
              <button type="button"
                      class="st-ps-pos-chip"
                      data-action="confirm-insert-pos"
                      data-target="${_(D.id)}"
                      data-pos="before">
                插在它前面
              </button>
              <button type="button"
                      class="st-ps-pos-chip is-active"
                      data-action="confirm-insert-pos"
                      data-target="${_(D.id)}"
                      data-pos="after">
                插在它后面
              </button>
            </div>
          </div>`).join("");return`
    <div class="st-ps-picker-backdrop" data-action="close-insert-pos-picker">
      <div class="st-ps-picker-popover st-ps-pos-picker-popover" data-stop-picker-close="1">
        <div class="st-ps-picker-head">
          <div style="min-width:0;flex:1;">
            <div class="st-ps-picker-title">选择放进 B（${N(b.name)}）的哪个位置</div>
            <div class="st-ps-muted st-ps-ellipsis" style="font-size:11.5px;margin-top:2px;">${N($)}</div>
          </div>
          <button type="button" class="st-ps-icon-act" data-action="close-insert-pos-picker" title="关闭">
            <i class="fa-solid fa-xmark"></i>
          </button>
        </div>

        <div class="st-ps-picker-toolbar">
          <div class="st-ps-pos-quick-bar">
            <button type="button"
                    class="st-ps-picker-tab is-active"
                    data-action="confirm-insert-pos"
                    data-target="${_(T)}"
                    data-pos="${_(M)}">
              当前插槽：${N(B)}
            </button>
            ${n&&P&&!(T==="chatHistory"&&M==="before")?`<button type="button"
                          class="st-ps-picker-tab"
                          data-action="confirm-insert-pos"
                          data-target="chatHistory"
                          data-pos="before">
                    聊天记录之前（常用）
                  </button>`:""}
            <button type="button"
                    class="st-ps-picker-tab"
                    data-action="confirm-insert-pos"
                    data-target="__TOP__"
                    data-pos="before">
              放到 B 最顶部
            </button>
            <button type="button"
                    class="st-ps-picker-tab"
                    data-action="confirm-insert-pos"
                    data-target="__BOTTOM__"
                    data-pos="after">
              放到 B 最末尾
            </button>
            ${n&&v>0?`<label class="st-ps-inline-opt-label" title="将源预设的分组文件夹名称同步写入目标预设 B，方便折叠管理">
                    <input type="checkbox" class="st-ps-cb" ${e.insertPickerSyncPromptGroups?"checked":""} data-change="toggle-insert-picker-sync-groups" />
                    <span>同步分组文件夹 (${v})</span>
                  </label>`:""}
          </div>

          ${W}

          <input type="search"
                 class="text_pole st-ps-picker-search"
                 placeholder="搜索 B 里的条目名称，点右侧「插在它前面 / 后面」…"
                 value="${_(e.insertPickerSearch)}"
                 data-input="insert-pos-picker-search" />

          ${n&&t.length>0?`<div class="st-ps-regex-picker-box">
                  <div class="st-ps-regex-picker-head">
                    <span>可勾选要一起缝过来的预设正则（已选 ${g}/${t.length}）</span>
                    <div style="display:inline-flex;align-items:center;gap:8px;">
                      <button type="button" class="st-ps-text-act" data-action="picker-select-all-regexes">全选</button>
                      <button type="button" class="st-ps-text-act" data-action="picker-clear-all-regexes">不带正则</button>
                    </div>
                  </div>
                  <div class="st-ps-regex-chip-list">
                    ${t.map(D=>{const j=e.insertPickerSelectedRegexIds.has(D.id),O=l.has(D.id);return`
                          <button type="button"
                                  class="st-ps-regex-chip ${j?"is-selected":""}"
                                  data-action="toggle-picker-regex-chip"
                                  data-regex-id="${_(D.id)}"
                                  title="${_(`查找：${D.findRegex}`)}">
                            <span class="st-ps-regex-chip-box">${j?"✓":""}</span>
                            <span class="st-ps-ellipsis">${N(D.scriptName)}</span>
                            ${O?'<span class="st-ps-rx-tag is-link">关联</span>':""}
                          </button>
                        `}).join("")}
                  </div>
                </div>`:""}

          ${n&&o.length>0?`<div class="st-ps-regex-picker-box">
                  <div class="st-ps-regex-picker-head">
                    <span>可勾选要一起缝过来的预设绑定脚本（已选 ${u}/${o.length}）</span>
                    <div style="display:inline-flex;align-items:center;gap:8px;">
                      ${u>0&&c>0?`<label class="st-ps-inline-opt-label" title="将源预设 tavern_helper.variables 中缺失的变量键合并到 B（不覆盖 B 已有同名变量）">
                              <input type="checkbox" class="st-ps-cb" ${e.insertPickerSyncScriptVars?"checked":""} data-change="toggle-insert-picker-sync-script-vars" />
                              <span>同步初始变量(${c})</span>
                            </label>`:""}
                      <button type="button" class="st-ps-text-act" data-action="picker-select-all-scripts">全选</button>
                      <button type="button" class="st-ps-text-act" data-action="picker-clear-all-scripts">不带脚本</button>
                    </div>
                  </div>
                  <div class="st-ps-regex-chip-list">
                    ${o.map(D=>{const j=e.insertPickerSelectedScriptIds.has(D.id);return`
                          <button type="button"
                                  class="st-ps-regex-chip ${j?"is-selected":""}"
                                  data-action="toggle-picker-script-chip"
                                  data-script-id="${_(D.id)}"
                                  title="${_(`${D.name} · ${D.scopeLabel} · ${D.lineCount}行`)}">
                            <span class="st-ps-regex-chip-box">${j?"✓":""}</span>
                            <span class="st-ps-ellipsis">${N(D.name)}</span>
                            <span class="st-ps-script-tag">脚本</span>
                          </button>
                        `}).join("")}
                  </div>
                </div>`:""}
        </div>

        <div class="st-ps-picker-list" data-scroll-id="insert-pos-picker-list">
          ${K}
        </div>
      </div>
    </div>
  `}function Ds(){const a=Lt(),n=F(),r=E(n),s=At(r),i=ie(n),t=oe(n),o=_e(),d=Ft(),c=Gt(),p=$e(),l=Pe(),g=Te(),u=z(),m=p.length+(u?l.length+g.length:0),w=J(o,n),v=`${e.presetSourceType}::${e.presetSourceKey}::${e.presetSourceFilter}`;if(e.sourceGroupsInitializedFor!==v&&(e.sourceGroupsInitializedFor=v,e.expandedPresetSourceGroupKeys.clear(),w.groupCount>0&&w.groupCount<=3))for(const h of w.entries)h.kind==="group"&&e.expandedPresetSourceGroupKeys.add(h.groupKey);const b=e.presetSourceSearch.trim().length>0,y=w.hasGroups&&(e.presetSourceGroupMode==="grouped"||e.presetSourceGroupMode==="auto"&&(w.hasExplicitGroup||o.length>=10)),f=h=>{const B=e.selectedPresetItemIds.has(h.identifier),W=e.expandedPresetPreviewIds.has(h.identifier),K=h.injectionPosition===1?`@D${h.injectionDepth}`:"相对",D=u&&!h.isPureMarker?hs(h,i):[],j=h.isPureMarker?null:s.byItemId.get(h.identifier);let O="";if(j?.isPureSetvarWrapper){const Z=j.setVarsNonEmpty.map(he=>he.name).join("、");O=`<span class="st-ps-macro-tag" title="内容包裹在 {{setvar::${_(Z)}}} 中；单缝进 B 时将提示自动剥壳或连带缝入输出口">变量壳</span>`}else j?.isPureResetHeader?O=`<span class="st-ps-macro-tag is-soft" title="初始化清零 ${j.resetVars.length} 个宏变量">变量清零(${j.resetVars.length})</span>`:j&&j.getVars.length>0&&(O=`<span class="st-ps-macro-tag is-gate" title="读取并输出宏变量：${_(j.getVars.slice(0,8).join("、"))}${j.getVars.length>8?"…":""}">变量出口(${j.getVars.length})</span>`);return`
      <div class="st-ps-row ${B?"is-checked":""} ${h.isPureMarker?"is-marker":""}" data-preset-item-id="${_(h.identifier)}">
        <div class="st-ps-row-head" data-action="${h.isPureMarker?"":"toggle-preset-item"}" data-item-id="${_(h.identifier)}">
          <input type="checkbox" class="st-ps-cb" ${B?"checked":""} ${h.isPureMarker?"disabled":""} tabindex="-1" />
          <div class="st-ps-row-main">
            <div class="st-ps-row-title-line">
              <span class="st-ps-row-title" title="${_(h.name)}">${N(h.name)}</span>
            </div>
            <div class="st-ps-row-meta-line">
              ${O}
              ${D.length>0?`<span class="st-ps-rx-tag is-link" title="自动匹配到关联正则：${_(D.map(Z=>Z.scriptName).join("、"))}（缝入时可顺带带上）">关联正则(${D.length})</span>`:""}
              <span class="st-ps-meta-tag">${N(h.role)}</span>
              ${h.isPureMarker?'<span class="st-ps-meta-tag">系统槽</span>':`<span class="st-ps-meta-tag">${N(K)}</span>`}
              ${!h.isPureMarker&&!h.enabled?'<span class="st-ps-meta-tag is-dim">未启用</span>':""}
              ${h.isPureMarker?"":`<span class="st-ps-char-count">${h.charCount}字</span>`}
            </div>
          </div>
          ${h.isPureMarker?"":`<div class="st-ps-row-btns">
                  <button type="button" class="st-ps-icon-act" data-action="toggle-preset-preview" data-item-id="${_(h.identifier)}" title="${W?"收起内容":"查看内容"}">
                    <i class="fa-solid ${W?"fa-chevron-up":"fa-chevron-down"}"></i>
                  </button>
                  <button type="button" class="st-ps-icon-act is-insert" data-action="quick-insert-preset-item" data-item-id="${_(h.identifier)}" title="选择位置放进 B">
                    <i class="fa-solid fa-plus"></i>
                  </button>
                </div>`}
        </div>
        ${W?`<pre class="st-ps-code-box">${N(h.content||"（空）")}</pre>`:""}
      </div>
    `},A=y?w.entries.map(h=>{if(h.kind==="item")return f(h.item);const B=h.items.filter(O=>!O.isPureMarker),W=B.filter(O=>e.selectedPresetItemIds.has(O.identifier)).length,K=B.filter(O=>O.enabled).length,D=B.length>0&&W===B.length,j=b||e.expandedPresetSourceGroupKeys.has(h.groupKey);return`
            <div class="st-ps-group-card ${j?"is-open":""} ${W>0?"has-checked":""}" data-source-group-key="${_(h.groupKey)}">
              <div class="st-ps-group-head" data-action="toggle-source-preset-group" data-group-key="${_(h.groupKey)}">
                <input type="checkbox"
                       class="st-ps-cb"
                       ${D?"checked":""}
                       ${B.length===0?"disabled":""}
                       data-action="toggle-check-source-group"
                       data-group-key="${_(h.groupKey)}"
                       title="整组全选 / 取消全选" />
                <i class="fa-solid ${j?"fa-chevron-down":"fa-chevron-right"} st-ps-group-caret"></i>
                <div class="st-ps-group-main">
                  <div class="st-ps-group-title-row">
                    <span class="st-ps-group-title" title="${_(h.groupName)}">${N(h.groupName)}</span>
                  </div>
                  <div class="st-ps-group-meta-row">
                    <span class="st-ps-meta-tag">${B.length}条·开${K}</span>
                    ${W>0?`<span class="st-ps-staged-tag">已选${W}</span>`:""}
                  </div>
                </div>
                ${B.length>0?`<div class="st-ps-group-acts">
                        <button type="button"
                                class="st-ps-icon-act is-insert"
                                data-action="quick-insert-source-group"
                                data-group-key="${_(h.groupKey)}"
                                title="整组放进 B（共 ${B.length} 条）">
                          <i class="fa-solid fa-plus"></i>
                        </button>
                      </div>`:""}
              </div>
              ${j?`<div class="st-ps-group-body">
                      ${h.items.map(f).join("")}
                    </div>`:""}
            </div>
          `}).join(""):o.map(f).join(""),$=u&&d.length>0?`
        <div class="st-ps-section-divider">
          <span>预设绑定正则 (${d.length})</span>
          <button type="button" class="st-ps-text-act" data-action="select-all-visible-preset-regex">全选正则</button>
        </div>
        ${d.map(h=>{const B=e.selectedPresetRegexIds.has(h.id),W=e.expandedPresetRegexPreviewIds.has(h.id);return`
              <div class="st-ps-row ${B?"is-checked":""}" data-preset-regex-id="${_(h.id)}">
                <div class="st-ps-row-head" data-action="toggle-preset-regex" data-regex-id="${_(h.id)}">
                  <input type="checkbox" class="st-ps-cb" ${B?"checked":""} tabindex="-1" />
                  <div class="st-ps-row-main">
                    <div class="st-ps-row-title-line">
                      <span class="st-ps-row-title" title="${_(h.scriptName)}">${N(h.scriptName)}</span>
                    </div>
                    <div class="st-ps-row-meta-line">
                      <span class="st-ps-rx-tag">正则</span>
                      <span class="st-ps-meta-tag">${N(h.scopeLabel)}</span>
                      ${h.enabled?"":'<span class="st-ps-meta-tag is-dim">未启用</span>'}
                    </div>
                  </div>
                  <div class="st-ps-row-btns">
                    <button type="button" class="st-ps-icon-act" data-action="toggle-preset-regex-preview" data-regex-id="${_(h.id)}" title="${W?"收起正则详情":"查看查找与替换表达式"}">
                      <i class="fa-solid ${W?"fa-chevron-up":"fa-chevron-down"}"></i>
                    </button>
                    <button type="button" class="st-ps-icon-act is-insert" data-action="quick-insert-preset-regex" data-regex-id="${_(h.id)}" title="直接把此条预设正则缝进 B">
                      <i class="fa-solid fa-plus"></i>
                    </button>
                  </div>
                </div>
                ${W?`<div class="st-ps-detail-box">
                        <div class="st-ps-detail-keys">查找正则：<code>${N(h.findRegex||"（空）")}</code></div>
                        <pre class="st-ps-code-box">替换为：${N(h.replaceString||"（空 / 隐藏匹配内容）")}</pre>
                      </div>`:""}
              </div>
            `}).join("")}
      `:"",I=u&&c.length>0?`
        <div class="st-ps-section-divider">
          <span>预设绑定脚本 (${c.length})</span>
          <button type="button" class="st-ps-text-act" data-action="select-all-visible-preset-script">全选脚本</button>
        </div>
        ${c.map(h=>{const B=e.selectedPresetScriptIds.has(h.id),W=e.expandedPresetScriptPreviewIds.has(h.id);return`
              <div class="st-ps-row ${B?"is-checked":""}" data-preset-script-id="${_(h.id)}">
                <div class="st-ps-row-head" data-action="toggle-preset-script" data-script-id="${_(h.id)}">
                  <input type="checkbox" class="st-ps-cb" ${B?"checked":""} tabindex="-1" />
                  <div class="st-ps-row-main">
                    <div class="st-ps-row-title-line">
                      <span class="st-ps-row-title" title="${_(h.name)}">${N(h.name)}</span>
                    </div>
                    <div class="st-ps-row-meta-line">
                      <span class="st-ps-script-tag">${h.isFolder?"脚本夹":"脚本"}</span>
                      <span class="st-ps-meta-tag" title="${_(h.buttonNames.join(" / "))}">${N(h.scopeLabel)}</span>
                      ${h.enabled?"":'<span class="st-ps-meta-tag is-dim">未启用</span>'}
                      <span class="st-ps-char-count">${h.lineCount}行</span>
                    </div>
                  </div>
                  <div class="st-ps-row-btns">
                    <button type="button" class="st-ps-icon-act" data-action="toggle-preset-script-preview" data-script-id="${_(h.id)}" title="${W?"收起脚本代码":"预览脚本源码与按钮"}">
                      <i class="fa-solid ${W?"fa-chevron-up":"fa-chevron-down"}"></i>
                    </button>
                    <button type="button" class="st-ps-icon-act is-insert" data-action="quick-insert-preset-script" data-script-id="${_(h.id)}" title="直接把此条预设脚本缝进 B">
                      <i class="fa-solid fa-plus"></i>
                    </button>
                  </div>
                </div>
                ${W?`<div class="st-ps-detail-box">
                        ${h.buttonNames.length?`<div class="st-ps-detail-keys">快捷按钮：<code>${N(h.buttonNames.join(" · "))}</code></div>`:""}
                        ${h.info?`<div class="st-ps-detail-keys">说明：${N(h.info)}</div>`:""}
                        <pre class="st-ps-code-box">${N(h.content||"（空脚本）")}</pre>
                      </div>`:""}
              </div>
            `}).join("")}
      `:"",P=o.length>0||u&&(d.length>0||c.length>0)?`${A}${$}${I}`:`<div class="st-ps-empty">
        ${e.presetSourceType==="external"&&a.length===0?"点击「从A」或「+ 本地 JSON」可免导入打开预设 JSON、独立正则 JSON 或酒馆助手脚本 JSON":e.presetSourceFilter==="regex_only"?"当前源预设未内嵌预设正则（可点「+ 本地 JSON」打开独立正则 JSON 文件直接缝入）":e.presetSourceFilter==="script_only"?"当前源预设未内嵌酒馆助手脚本（可点「+ 本地 JSON」打开独立脚本 JSON 文件直接缝入）":"没有匹配的条目（若写在 Main 或底部指令槽，将筛选切到「含内置非空」）"}
      </div>`,T=u&&(i.length>0||t.length>0)||w.hasGroups,M=y&&w.entries.filter(h=>h.kind==="group").every(h=>e.expandedPresetSourceGroupKeys.has(h.groupKey));return`
    <div class="st-ps-pane">
      <div class="st-ps-pane-top">
        <div class="st-ps-bar-row st-ps-nowrap-row st-ps-desktop-only-row">
          <span class="st-ps-pair-tag">从 A</span>
          ${me("source")}
          <button type="button" class="menu_button interactable st-ps-compact-btn" data-action="open-external-json" data-expect="preset">
            <i class="fa-solid fa-folder-open"></i>
            <span>+ 本地 JSON</span>
          </button>
        </div>

        <div class="st-ps-bar-row st-ps-nowrap-row">
          <input type="search" class="text_pole st-ps-search" placeholder="搜索 A 的条目、正则或脚本…" value="${_(e.presetSourceSearch)}" data-input="preset-source-search" />
          <select class="text_pole st-ps-ed-select" data-change="preset-filter-select" title="筛选提示词、正则与脚本">
            <option value="custom" ${e.presetSourceFilter==="custom"?"selected":""}>自定义+组件</option>
            ${u?`<option value="prompt_only" ${e.presetSourceFilter==="prompt_only"?"selected":""}>只看提示词</option>
                   <option value="regex_only" ${e.presetSourceFilter==="regex_only"?"selected":""}>只看正则 (${i.length})</option>
                   <option value="script_only" ${e.presetSourceFilter==="script_only"?"selected":""}>只看脚本 (${t.length})</option>`:""}
            <option value="with_builtin" ${e.presetSourceFilter==="with_builtin"?"selected":""}>含内置非空</option>
            <option value="enabled" ${e.presetSourceFilter==="enabled"?"selected":""}>仅已启用</option>
            <option value="all" ${e.presetSourceFilter==="all"?"selected":""}>全部条目</option>
          </select>
          <button type="button" class="st-ps-text-act" data-action="select-all-visible-preset">全选</button>
          ${m>0?`<button type="button" class="st-ps-beam-btn is-primary" data-action="open-insert-pos-picker" title="把已选条目、预设正则与预设脚本放进 B">放进 B (${m})</button>
                 <button type="button" class="st-ps-text-act" data-action="clear-selected-preset">清空</button>`:""}
        </div>
        ${T?`<div class="st-ps-bar-row st-ps-wrap-tabs-row">
                ${u&&(i.length>0||t.length>0)?`<button type="button" class="st-ps-picker-tab ${e.presetSourceFilter==="custom"?"is-active":""}" data-action="set-preset-filter" data-filter="custom">
                        全部组件
                      </button>
                      <button type="button" class="st-ps-picker-tab ${e.presetSourceFilter==="prompt_only"?"is-active":""}" data-action="set-preset-filter" data-filter="prompt_only">
                        只选提示词
                      </button>
                      ${i.length>0?`<button type="button" class="st-ps-picker-tab ${e.presetSourceFilter==="regex_only"?"is-active":""}" data-action="set-preset-filter" data-filter="regex_only">
                              只选正则 (${i.length}${l.length?` · 选${l.length}`:""})
                            </button>`:""}
                      ${t.length>0?`<button type="button" class="st-ps-picker-tab ${e.presetSourceFilter==="script_only"?"is-active":""}" data-action="set-preset-filter" data-filter="script_only">
                              只选脚本 (${t.length}${g.length?` · 选${g.length}`:""})
                            </button>`:""}`:""}
                ${w.hasGroups&&o.length>0?`<span class="st-ps-subbar-spacer"></span>
                      <button type="button"
                              class="st-ps-picker-tab ${y?"is-active":""}"
                              data-action="toggle-source-group-mode"
                              title="切换分组折叠视图与平铺视图">
                        <i class="fa-solid fa-layer-group"></i>
                        <span>${y?`分组(${w.groupCount})`:"平铺"}</span>
                      </button>
                      ${y?`<button type="button"
                                    class="st-ps-text-act"
                                    data-action="${M?"collapse-all-source-groups":"expand-all-source-groups"}">
                              ${M?"收起全部":"展开全部"}
                            </button>`:""}`:""}
              </div>`:""}
      </div>

      <div class="st-ps-list" data-scroll-id="left-preset">
        ${P}
      </div>
    </div>
  `}function Ms(){const a=Rt(),n=zt(),r=Se(),s=z(),i=!s&&e.wbDraft?e.wbDraft.data:{entries:{}},t=s?{byUid:new Map}:Ss(n,i),o=120,d=!e.wbSourceSearch.trim()&&!e.wbShowAllManageRows&&n.length>o&&r.length===0,c=d?n.slice(0,o):n,p=n.length===0?`<div class="st-ps-empty">
          ${e.wbSourceType==="external"&&a.length===0?"点击右上角「+ 本地 JSON」选择世界书或角色卡 JSON":"没有匹配的世界书条目"}
        </div>`:c.map(l=>{const g=e.selectedWbItemUids.has(l.uid),u=e.expandedWbPreviewUids.has(l.uid),m=t.byUid.get(l.uid),w=l.position===4?`@D${l.depth}`:qe[l.position]||"角色前";return`
              <div class="st-ps-row ${g?"is-checked":""}" data-wb-uid="${l.uid}">
                <div class="st-ps-row-head" data-action="toggle-wb-item" data-uid="${l.uid}">
                  <input type="checkbox" class="st-ps-cb" ${g?"checked":""} tabindex="-1" />
                  <span class="st-ps-lamp ${l.constant?"is-const":"is-key"}" title="${l.constant?"常驻 (Constant)":"关键词触发"}"></span>
                  <div class="st-ps-row-main">
                    <div class="st-ps-row-title-line">
                      <span class="st-ps-row-title" title="${_(l.title)}">${N(l.title)}</span>
                    </div>
                    <div class="st-ps-row-meta-line">
                      <span class="st-ps-meta-tag">${N(w)}</span>
                      ${m?.sameTitle?'<span class="st-ps-meta-tag is-warn">同名</span>':""}
                      ${m?.overlapKeys?.length?`<span class="st-ps-meta-tag is-warn" title="重合词: ${_(m.overlapKeys.join(", "))}">词重合</span>`:""}
                      <span class="st-ps-char-count">${l.charCount}字</span>
                    </div>
                  </div>
                  <div class="st-ps-row-btns">
                    <button type="button" class="st-ps-icon-act" data-action="toggle-wb-preview" data-uid="${l.uid}" title="${u?"收起":"查看内容"}">
                      <i class="fa-solid ${u?"fa-chevron-up":"fa-chevron-down"}"></i>
                    </button>
                    <button type="button" class="st-ps-icon-act is-insert" data-action="quick-insert-wb-item" data-uid="${l.uid}" title="直接插入右侧当前位置">
                      <i class="fa-solid fa-plus"></i>
                    </button>
                  </div>
                </div>
                ${u?`<div class="st-ps-detail-box">
                        ${l.keys.length?`<div class="st-ps-detail-keys">触发词：${N(l.keys.join(", "))}</div>`:""}
                        <pre class="st-ps-code-box">${N(l.content||"（空）")}</pre>
                      </div>`:""}
              </div>
            `}).join("")+(d?`<div style="padding:8px 4px;display:flex;justify-content:center;">
              <button type="button" class="menu_button interactable st-ps-compact-btn" data-action="expand-all-manage-wb-rows">
                已渲染前 ${o} 条防卡顿，点击展开全部 ${n.length} 条目（搜索与 #跳行不受影响）
              </button>
            </div>`:"");return`
    <div class="st-ps-pane">
      <div class="st-ps-pane-top">
        <div class="st-ps-bar-row st-ps-nowrap-row st-ps-desktop-only-row">
          <span class="st-ps-pair-tag">从 A</span>
          ${me("source")}
          <button type="button" class="menu_button interactable st-ps-compact-btn" data-action="open-external-json" data-expect="worldbook">
            <i class="fa-solid fa-folder-open"></i>
            <span>+ 本地 JSON</span>
          </button>
        </div>

        <div class="st-ps-bar-row st-ps-nowrap-row">
          <input type="search" class="text_pole st-ps-search" placeholder="搜索 A 的条目、触发词…" value="${_(e.wbSourceSearch)}" data-input="wb-source-search" />
          <select class="text_pole st-ps-ed-select" data-change="wb-filter-select" title="筛选条目">
            <option value="all" ${e.wbSourceFilter==="all"?"selected":""}>全部条目</option>
            <option value="constant" ${e.wbSourceFilter==="constant"?"selected":""}>常驻蓝灯</option>
            <option value="keyword" ${e.wbSourceFilter==="keyword"?"selected":""}>关键词绿灯</option>
            <option value="enabled" ${e.wbSourceFilter==="enabled"?"selected":""}>仅已启用</option>
          </select>
          <button type="button" class="st-ps-text-act" data-action="select-all-visible-wb">全选</button>
          ${r.length>0?`<button type="button" class="st-ps-beam-btn is-primary" data-action="open-insert-pos-picker" title="点击选择放进 B 的哪个位置">放进 B (${r.length})</button>
                 <button type="button" class="st-ps-text-act" data-action="clear-selected-wb">清空</button>`:""}
        </div>
      </div>

      <div class="st-ps-list" data-scroll-id="left-wb">
        ${p}
      </div>
    </div>
  `}function Os({fromWorldbookConvert:a=!1}={}){L(!1);const n=e.presetDraft,r=a?Se().length:$e().length,s=a?0:Pe().length,i=a?0:Te().length,t=r+s+i,o=n?E(n.data).filter(T=>T.inOrder):[],d=n?ie(n.data):[],c=n?oe(n.data):[],p=n?J(o,n.data):{hasGroups:!1,groupCount:0,entries:[]},l=`${e.presetTargetName||""}`;if(e.targetGroupsInitializedFor!==l&&(e.targetGroupsInitializedFor=l,e.expandedPresetTargetGroupKeys.clear(),p.groupCount>0&&p.groupCount<=3))for(const T of p.entries)T.kind==="group"&&e.expandedPresetTargetGroupKeys.add(T.groupKey);const g=p.hasGroups&&(e.presetTargetGroupMode==="grouped"||e.presetTargetGroupMode==="auto"&&(p.hasExplicitGroup||o.length>=16)),u=Bt(e.presetTargetName),m=Ns(),w=n?n.stagedMeta.size+(n.stagedRegexMeta?.size||0)+(n.stagedScriptMeta?.size||0):0,v=w+u.reduce((T,M)=>T+(M.itemIds?.length||0)+(M.regexIds?.length||0)+(M.scriptIds?.length||0),0),b=new Map,y=new Map,f=new Map;for(const T of u){for(const M of T.itemIds||[])b.has(M)||b.set(M,T);for(const M of T.regexIds||[])y.has(M)||y.set(M,T);for(const M of T.scriptIds||[])f.has(M)||f.set(M,T)}const A=e.presetShowHistoryDrawer?`<div class="st-ps-drawer-box">
        <div class="st-ps-drawer-head">
          <span>拆回管理（支持拆回本次新放入条目/正则/脚本与历史缝合批次）</span>
          <div style="display:inline-flex;align-items:center;gap:6px;">
            ${w>0?`<button type="button" class="st-ps-inline-unsew-btn" data-action="unstitch-all-staged-preset">全部拆回新插入 (${w})</button>`:""}
            <button type="button" class="st-ps-icon-act" data-action="toggle-preset-history-drawer" title="收起">
              <i class="fa-solid fa-xmark"></i>
            </button>
          </div>
        </div>
        ${m.length===0&&u.length===0?'<div class="st-ps-muted">当前预设暂无新放入条目或历史缝合批次（从 A 放入条目、正则或脚本后可在此一键拆回）</div>':[...m.map(T=>`
              <div class="st-ps-history-item is-staged-batch">
                <div class="st-ps-history-meta">
                  <span class="st-ps-staged-tag">本次新放入</span>
                  <b>${N(T.sourceName)}</b>
                  <span class="st-ps-meta-tag">${T.items.length}项</span>
                  <div class="st-ps-muted st-ps-ellipsis">${N(T.items.map(M=>M.name).join(" / "))}</div>
                </div>
                <button type="button" class="menu_button interactable st-ps-compact-btn st-ps-btn-danger" data-action="unstitch-staged-preset-source" data-source-name="${_(T.sourceName)}">拆回</button>
              </div>`),...u.map(T=>`
              <div class="st-ps-history-item">
                <div class="st-ps-history-meta">
                  <span class="st-ps-meta-tag">已保存批次</span>
                  <b>${N(T.sourceName)}</b>
                  <span class="st-ps-meta-tag">${(T.itemIds?.length||0)+(T.regexIds?.length||0)+(T.scriptIds?.length||0)}项</span>
                  <span class="st-ps-muted">${N(Vt(T.stitchedAt))}</span>
                  <div class="st-ps-muted st-ps-ellipsis">${N((T.itemNames||[]).join(" / "))}</div>
                </div>
                <button type="button" class="menu_button interactable st-ps-compact-btn st-ps-btn-danger" data-action="unstitch-preset-batch" data-batch-id="${_(T.batchId)}">拆回</button>
              </div>`)].join("")}
      </div>`:"",$=T=>`
    <div class="st-ps-insert-line">
      <span class="st-ps-insert-badge">插入点：${N(T)}</span>
      <div class="st-ps-insert-actions">
        ${e.presetAnchorTargetId==="__TOP__"||e.presetAnchorTargetId==="__BOTTOM__"?"":`<button type="button" class="st-ps-beam-btn" data-action="set-preset-anchor-pos" data-pos="${e.presetAnchorPos==="before"?"after":"before"}">改插${e.presetAnchorPos==="before"?"后":"前"}</button>`}
        ${t>0?`<button type="button" class="st-ps-beam-btn is-primary" data-action="${a?"stage-wb-into-preset":"stage-preset-into-preset"}">+ 插入已选 (${t})</button>`:""}
      </div>
    </div>
  `;let I="";if(!n)I='<div class="st-ps-empty">未找到目标预设</div>';else{e.presetAnchorTargetId==="__TOP__"&&(I+=$("列表最顶部"));const T=new Map(o.map((h,B)=>[h.identifier,B])),M=h=>{const B=T.get(h.identifier)??0,W=e.presetAnchorTargetId===h.identifier,K=n.stagedMeta.has(h.identifier),D=e.justInsertedPresetIds.has(h.identifier),j=n.stagedMeta.get(h.identifier),O=K?null:b.get(h.identifier),Z=e.expandedTargetPresetIds.has(h.identifier),he=h.isPureMarker?null:Ae(h.content);let pe="";W&&e.presetAnchorPos==="before"&&(pe+=$(`在「${h.slotLabel||h.name}」之前`));const De=h.identifier==="worldInfoBefore"||h.identifier==="worldInfoAfter";return pe+=`
        <div class="st-ps-row st-ps-target-row ${W?"is-anchor-target":""} ${K?"is-staged":""} ${D?"is-just-inserted":""} ${h.isPureMarker?"is-marker":""}"
             data-drag-kind="preset"
             data-target-preset-id="${_(h.identifier)}">
          <div class="st-ps-row-head" data-action="select-preset-anchor-row" data-item-id="${_(h.identifier)}">
            <span class="st-ps-drag-handle" title="按住上下拖动调整顺序"><i class="fa-solid fa-grip-vertical"></i></span>
            <input type="number" min="1" max="${o.length}" class="st-ps-idx-input" value="${B+1}" data-row-jump-kind="preset" data-item-id="${_(h.identifier)}" title="当前第 ${B+1} 行，输入新行号回车直接移到该位置" />
            <input type="checkbox" class="st-ps-cb" ${h.enabled?"checked":""} data-action="toggle-target-preset-enable" data-item-id="${_(h.identifier)}" title="启用/禁用此条目" />
            <div class="st-ps-row-main">
              <div class="st-ps-row-title-line">
                <span class="st-ps-row-title" title="${_(h.slotLabel||h.name)}">${N(h.slotLabel||h.name)}</span>
              </div>
              <div class="st-ps-row-meta-line">
                ${De?'<span class="st-ps-wi-slot-tag">世界书槽</span>':h.isPureMarker?'<span class="st-ps-meta-tag">系统槽</span>':h.isBuiltin?'<span class="st-ps-meta-tag">内置</span>':`<span class="st-ps-meta-tag">${N(h.role)}</span>`}
                ${!h.isPureMarker&&h.injectionPosition===1?`<span class="st-ps-meta-tag">@D${h.injectionDepth}</span>`:""}
                ${he?.isPureSetvarWrapper?'<span class="st-ps-macro-tag" title="内容包裹在 {{setvar}} 中，可点右侧编辑一键剥壳直出">变量壳</span>':""}
                ${K?`<span class="st-ps-staged-tag" title="来自：${_(j?.sourceName||"")}">新插入</span>`:""}
              </div>
            </div>
            ${K?`<button type="button" class="st-ps-inline-unsew-btn" data-action="delete-draft-preset-item" data-item-id="${_(h.identifier)}" title="从 B 中拆回此条">拆回</button>`:O?`<button type="button" class="st-ps-inline-unsew-btn" data-action="unstitch-preset-batch" data-batch-id="${_(O.batchId)}" title="来自「${_(O.sourceName)}」，点击整批拆回">拆回</button>`:""}
            <div class="st-ps-row-btns">
              <button type="button" class="st-ps-icon-act" data-action="move-draft-preset-item" data-dir="up" data-item-id="${_(h.identifier)}" title="上移"><i class="fa-solid fa-arrow-up"></i></button>
              <button type="button" class="st-ps-icon-act" data-action="move-draft-preset-item" data-dir="down" data-item-id="${_(h.identifier)}" title="下移"><i class="fa-solid fa-arrow-down"></i></button>
              ${h.isPureMarker?"":`<button type="button" class="st-ps-icon-act" data-action="toggle-target-preset-expand" data-item-id="${_(h.identifier)}" title="展开查看或微调"><i class="fa-solid ${Z?"fa-chevron-up":"fa-pen-to-square"}"></i></button>`}
              ${h.isBuiltin||K||O?"":`<button type="button" class="st-ps-icon-act is-del" data-action="delete-draft-preset-item" data-item-id="${_(h.identifier)}" title="从当前底板移除"><i class="fa-solid fa-xmark"></i></button>`}
            </div>
          </div>
          ${Z&&!h.isPureMarker?`<div class="st-ps-inline-editor">
                  <div class="st-ps-editor-row">
                    <input type="text" class="text_pole st-ps-ed-title" value="${_(h.name)}" data-input="edit-draft-preset-name" data-item-id="${_(h.identifier)}" ${h.isBuiltin?"disabled":""} />
                    <select class="text_pole st-ps-ed-select" data-change="edit-draft-preset-role" data-item-id="${_(h.identifier)}" ${h.isBuiltin?"disabled":""}>
                      <option value="system" ${h.role==="system"?"selected":""}>system</option>
                      <option value="user" ${h.role==="user"?"selected":""}>user</option>
                      <option value="assistant" ${h.role==="assistant"?"selected":""}>assistant</option>
                    </select>
                    <select class="text_pole st-ps-ed-select" data-change="edit-draft-preset-injpos" data-item-id="${_(h.identifier)}" ${h.isBuiltin?"disabled":""}>
                      <option value="0" ${h.injectionPosition===0?"selected":""}>相对顺序</option>
                      <option value="1" ${h.injectionPosition===1?"selected":""}>@D 深度</option>
                    </select>
                    ${h.injectionPosition===1?`<input type="number" min="0" max="99" class="text_pole st-ps-ed-depth" value="${h.injectionDepth}" data-input="edit-draft-preset-depth" data-item-id="${_(h.identifier)}" />`:""}
                    ${he?.isPureSetvarWrapper?`<button type="button" class="st-ps-beam-btn is-primary" data-action="unwrap-draft-preset-setvar" data-item-id="${_(h.identifier)}" title="剥去外层 {{setvar::...}} 壳，保留内部正文直接发送给 AI">剥去 setvar 变量壳</button>`:""}
                  </div>
                  <textarea class="text_pole st-ps-ed-textarea" rows="4" data-input="edit-draft-preset-content" data-item-id="${_(h.identifier)}">${N(h.content)}</textarea>
                </div>`:""}
        </div>
      `,W&&e.presetAnchorPos==="after"&&(pe+=$(`在「${h.slotLabel||h.name}」之后`)),pe};g?I+=p.entries.map(h=>{if(h.kind==="item")return M(h.item);const B=h.items.filter(D=>n.stagedMeta.has(D.identifier)).length,W=h.items.filter(D=>!D.isPureMarker&&D.enabled).length,K=e.expandedPresetTargetGroupKeys.has(h.groupKey);return`
            <div class="st-ps-group-card ${K?"is-open":""} ${B>0?"has-checked":""}" data-target-group-key="${_(h.groupKey)}">
              <div class="st-ps-group-head" data-action="toggle-target-preset-group" data-group-key="${_(h.groupKey)}">
                <i class="fa-solid ${K?"fa-chevron-down":"fa-chevron-right"} st-ps-group-caret"></i>
                <div class="st-ps-group-main">
                  <div class="st-ps-group-title-row">
                    <span class="st-ps-group-title" title="${_(h.groupName)}">${N(h.groupName)}</span>
                  </div>
                  <div class="st-ps-group-meta-row">
                    <span class="st-ps-meta-tag">${h.items.length}条·开${W}</span>
                    ${B>0?`<span class="st-ps-staged-tag">新插入${B}</span>`:""}
                  </div>
                </div>
                ${h.isBaibaiGroup&&h.sourceGroupId?`<div class="st-ps-group-acts">
                        <button type="button" class="st-ps-enable-pill ${h.groupEnabled!==!1?"is-on":"is-off"}" data-action="toggle-baibai-group-enable" data-group-id="${_(h.sourceGroupId)}" title="整组启用 / 停用（与分组同步）">${h.groupEnabled!==!1?"组已开":"整组关"}</button>
                      </div>`:""}
              </div>
              ${K?`<div class="st-ps-group-body">
                      ${h.items.map(M).join("")}
                    </div>`:""}
            </div>
          `}).join(""):I+=o.map(M).join(""),e.presetAnchorTargetId==="__BOTTOM__"&&(I+=$("列表最末尾")),d.length>0&&(I+=`
        <div class="st-ps-section-divider">
          <span>预设绑定正则 (${d.length})</span>
        </div>
      `,d.forEach((h,B)=>{const W=!!n.stagedRegexMeta?.has(h.id),K=e.justInsertedRegexIds.has(h.id),D=n.stagedRegexMeta?.get(h.id),j=W?null:y.get(h.id),O=e.expandedTargetRegexIds.has(h.id);I+=`
          <div class="st-ps-row st-ps-target-row ${W?"is-staged":""} ${K?"is-just-inserted":""}"
               data-target-regex-id="${_(h.id)}">
            <div class="st-ps-row-head" data-action="toggle-target-regex-expand" data-regex-id="${_(h.id)}">
              <span class="st-ps-idx">R${B+1}</span>
              <input type="checkbox" class="st-ps-cb" ${h.enabled?"checked":""} data-action="toggle-target-regex-enable" data-regex-id="${_(h.id)}" title="启用/禁用此条预设正则" />
              <div class="st-ps-row-main">
                <div class="st-ps-row-title-line">
                  <span class="st-ps-row-title" title="${_(h.scriptName)}">${N(h.scriptName)}</span>
                </div>
                <div class="st-ps-row-meta-line">
                  <span class="st-ps-rx-tag">正则</span>
                  <span class="st-ps-meta-tag">${N(h.scopeLabel)}</span>
                  ${W?`<span class="st-ps-staged-tag" title="来自：${_(D?.sourceName||"")}">新插入</span>`:""}
                </div>
              </div>
              ${W?`<button type="button" class="st-ps-inline-unsew-btn" data-action="delete-draft-preset-regex" data-regex-id="${_(h.id)}" title="从 B 中拆回此条正则">拆回</button>`:j?`<button type="button" class="st-ps-inline-unsew-btn" data-action="unstitch-preset-batch" data-batch-id="${_(j.batchId)}" title="来自「${_(j.sourceName)}」，点击整批拆回">拆回</button>`:""}
              <div class="st-ps-row-btns">
                <button type="button" class="st-ps-icon-act" data-action="move-draft-preset-regex" data-dir="up" data-regex-id="${_(h.id)}" title="上移"><i class="fa-solid fa-arrow-up"></i></button>
                <button type="button" class="st-ps-icon-act" data-action="move-draft-preset-regex" data-dir="down" data-regex-id="${_(h.id)}" title="下移"><i class="fa-solid fa-arrow-down"></i></button>
                <button type="button" class="st-ps-icon-act" data-action="toggle-target-regex-expand" data-regex-id="${_(h.id)}" title="展开微调正则"><i class="fa-solid ${O?"fa-chevron-up":"fa-pen-to-square"}"></i></button>
                ${W||j?"":`<button type="button" class="st-ps-icon-act is-del" data-action="delete-draft-preset-regex" data-regex-id="${_(h.id)}" title="移除此条预设正则"><i class="fa-solid fa-xmark"></i></button>`}
              </div>
            </div>
            ${O?`<div class="st-ps-inline-editor">
                    <div class="st-ps-editor-row">
                      <input type="text" class="text_pole st-ps-ed-title" placeholder="正则名称" value="${_(h.scriptName)}" data-input="edit-draft-regex-name" data-regex-id="${_(h.id)}" />
                      <input type="text" class="text_pole st-ps-ed-title" placeholder="查找正则 (如 /<thinking>[\\s\\S]*?<\\/thinking>/g)" value="${_(h.findRegex)}" data-input="edit-draft-regex-find" data-regex-id="${_(h.id)}" />
                    </div>
                    <textarea class="text_pole st-ps-ed-textarea" rows="3" placeholder="替换为（留空表示隐藏/删除匹配内容）" data-input="edit-draft-regex-replace" data-regex-id="${_(h.id)}">${N(h.replaceString)}</textarea>
                  </div>`:""}
          </div>
        `})),c.length>0&&(I+=`
        <div class="st-ps-section-divider">
          <span>预设绑定脚本 (${c.length})</span>
        </div>
      `,c.forEach((h,B)=>{const W=!!n.stagedScriptMeta?.has(h.id),K=e.justInsertedScriptIds.has(h.id),D=n.stagedScriptMeta?.get(h.id),j=W?null:f.get(h.id),O=e.expandedTargetScriptIds.has(h.id);I+=`
          <div class="st-ps-row st-ps-target-row ${W?"is-staged":""} ${K?"is-just-inserted":""}"
               data-target-script-id="${_(h.id)}">
            <div class="st-ps-row-head" data-action="toggle-target-script-expand" data-script-id="${_(h.id)}">
              <span class="st-ps-idx">S${B+1}</span>
              <input type="checkbox" class="st-ps-cb" ${h.enabled?"checked":""} data-action="toggle-target-script-enable" data-script-id="${_(h.id)}" title="启用/禁用此条预设脚本" />
              <div class="st-ps-row-main">
                <div class="st-ps-row-title-line">
                  <span class="st-ps-row-title" title="${_(h.name)}">${N(h.name)}</span>
                </div>
                <div class="st-ps-row-meta-line">
                  <span class="st-ps-script-tag">${h.isFolder?"脚本夹":"脚本"}</span>
                  <span class="st-ps-meta-tag">${N(h.scopeLabel)}</span>
                  <span class="st-ps-char-count">${h.lineCount}行</span>
                  ${W?`<span class="st-ps-staged-tag" title="来自：${_(D?.sourceName||"")}">新插入</span>`:""}
                </div>
              </div>
              ${W?`<button type="button" class="st-ps-inline-unsew-btn" data-action="delete-draft-preset-script" data-script-id="${_(h.id)}" title="从 B 中拆回此条脚本">拆回</button>`:j?`<button type="button" class="st-ps-inline-unsew-btn" data-action="unstitch-preset-batch" data-batch-id="${_(j.batchId)}" title="来自「${_(j.sourceName)}」，点击整批拆回">拆回</button>`:""}
              <div class="st-ps-row-btns">
                <button type="button" class="st-ps-icon-act" data-action="move-draft-preset-script" data-dir="up" data-script-id="${_(h.id)}" title="上移"><i class="fa-solid fa-arrow-up"></i></button>
                <button type="button" class="st-ps-icon-act" data-action="move-draft-preset-script" data-dir="down" data-script-id="${_(h.id)}" title="下移"><i class="fa-solid fa-arrow-down"></i></button>
                <button type="button" class="st-ps-icon-act" data-action="toggle-target-script-expand" data-script-id="${_(h.id)}" title="展开查看或微调脚本"><i class="fa-solid ${O?"fa-chevron-up":"fa-pen-to-square"}"></i></button>
                ${W||j?"":`<button type="button" class="st-ps-icon-act is-del" data-action="delete-draft-preset-script" data-script-id="${_(h.id)}" title="移除此条预设脚本"><i class="fa-solid fa-xmark"></i></button>`}
              </div>
            </div>
            ${O?`<div class="st-ps-inline-editor">
                    <div class="st-ps-editor-row">
                      <input type="text" class="text_pole st-ps-ed-title" placeholder="脚本名称" value="${_(h.name)}" data-input="edit-draft-script-name" data-script-id="${_(h.id)}" />
                    </div>
                    ${h.buttonNames.length?`<div class="st-ps-detail-keys">快捷按钮：<code>${N(h.buttonNames.join(" · "))}</code></div>`:""}
                    ${h.isFolder?`<div class="st-ps-detail-keys">脚本文件夹（共包含 ${h.childCount} 个子脚本）</div>`:`<textarea class="text_pole st-ps-ed-textarea" rows="5" placeholder="酒馆助手脚本源码" data-input="edit-draft-script-content" data-script-id="${_(h.id)}">${N(h.content)}</textarea>`}
                  </div>`:""}
          </div>
        `}))}const P=!!(n&&(n.dirty||t>0));return`
    <div class="st-ps-pane">
      <div class="st-ps-pane-top">
        <div class="st-ps-bar-row st-ps-nowrap-row">
          <span class="st-ps-pair-tag is-target st-ps-desktop-only-inline">放进 B</span>
          <div class="st-ps-desktop-only-inline" style="flex:1;min-width:0;display:flex;">
            ${me("target")}
          </div>
          <span class="st-ps-mobile-target-hint">目标 B：<b>${N(e.presetTargetName||"未选")}</b></span>
          ${p.hasGroups?`<button type="button" class="menu_button interactable st-ps-compact-btn ${g?"is-active":""}" data-action="toggle-target-group-mode" title="切换 B 的分组折叠视图与平铺视图">
                  <i class="fa-solid fa-layer-group"></i>
                  <span>${g?`组(${p.groupCount})`:"平铺"}</span>
                </button>`:""}
          <button type="button" class="menu_button interactable st-ps-compact-btn ${e.presetShowHistoryDrawer?"is-active":""}" data-action="toggle-preset-history-drawer" title="拆回新放入条目或历史批次">
            <i class="fa-solid fa-clock-rotate-left"></i>
            <span>拆回${v?`(${v})`:""}</span>
          </button>
          ${n?.dirty?'<button type="button" class="menu_button interactable st-ps-compact-btn" data-action="reset-preset-draft" title="放弃未保存改动">重置</button>':""}
          <button type="button" class="menu_button interactable st-ps-compact-btn" data-action="backup-base-preset" title="导出原预设 JSON 备份">备份</button>
        </div>

        ${A}

        ${a?`<div class="st-ps-bar-row st-ps-nowrap-row">
                <select class="text_pole st-ps-select" data-change="conv-to-preset-pos-mode">
                  <option value="auto" ${e.convToPresetPositionMode==="auto"?"selected":""}>保持原世界书 @D 深度，其余相对顺序</option>
                  <option value="relative" ${e.convToPresetPositionMode==="relative"?"selected":""}>全部转为相对顺序</option>
                  <option value="depth" ${e.convToPresetPositionMode==="depth"?"selected":""}>全部转为 @D 深度</option>
                </select>
                ${e.convToPresetPositionMode==="depth"?`<input type="number" min="0" max="99" class="text_pole st-ps-ed-depth" value="${e.convToPresetDepth}" data-input="conv-to-preset-depth" title="@D 深度" />`:""}
              </div>`:""}
      </div>

      <div class="st-ps-list" data-scroll-id="right-preset">
        ${I}
      </div>

      <div class="st-ps-footer">
        <div class="st-ps-footer-single">
          <input type="text"
                 class="text_pole st-ps-save-input"
                 value="${_(e.presetNewName)}"
                 placeholder="另存新预设名称…"
                 title="点「另存」时使用的新预设名称；点「保存」则直接存入当前目标 B"
                 data-input="preset-new-name" />
          <button type="button"
                  class="menu_button interactable st-ps-compact-btn"
                  data-action="${a?"download-wb-to-preset":"download-stitched-preset"}"
                  ${n?"":"disabled"}
                  title="仅导出 JSON 文件">导出</button>
          <button type="button"
                  class="menu_button interactable st-ps-compact-btn st-ps-saveas-btn"
                  data-action="${a?"execute-wb-to-preset":"execute-preset-stitch"}"
                  data-save-mode="save_as"
                  ${P?"":"disabled"}
                  title="按左侧输入框名称另存为新预设（不改动原预设 B）">另存</button>
          <button type="button"
                  class="menu_button interactable st-ps-btn-accent st-ps-save-btn"
                  data-action="${a?"execute-wb-to-preset":"execute-preset-stitch"}"
                  data-save-mode="overwrite"
                  ${P?"":"disabled"}
                  title="直接保存到当前目标预设 B（${_(e.presetTargetName)}）">
            <span>保存</span>
          </button>
        </div>
      </div>
    </div>
  `}function js({fromPresetConvert:a=!1}={}){U(!1);const n=e.wbDraft,r=e.wbTargetName==="__NEW_BLANK__",s=a?Ct($e(),{triggerMode:e.convToWbTriggerMode,defaultKeyword:e.convToWbDefaultKey,positionMode:e.convToWbPositionMode,customDepth:e.convToWbDepth}):Se(),i=s.length,t=n?Y(n.data,n.uidOrder):[];[`<option value="__TOP__" ${e.wbAnchorTargetUid==="__TOP__"?"selected":""}>[列表最顶部]</option>`,...t.map((b,y)=>`<option value="${b.uid}" ${Number(e.wbAnchorTargetUid)===b.uid?"selected":""}>${y+1}. ${N(b.title)}</option>`),`<option value="__BOTTOM__" ${e.wbAnchorTargetUid==="__BOTTOM__"?"selected":""}>[列表最末尾]</option>`].join("");const o=n?Ss(s,n.data):{sameTitleCount:0,overlappingKeyCount:0},d=Kt(e.wbTargetName),c=Ps(),p=n?n.stagedMeta.size:0,l=p+d.reduce((b,y)=>b+(y.uids?.length||0),0),g=new Map;for(const b of d)for(const y of b.uids||[]){const f=Number(y);Number.isInteger(f)&&!g.has(f)&&g.set(f,b)}const u=e.wbShowHistoryDrawer?`<div class="st-ps-drawer-box">
        <div class="st-ps-drawer-head">
          <span>拆回管理（支持拆回本次新放入条目与历史缝合批次）</span>
          <div style="display:inline-flex;align-items:center;gap:6px;">
            ${p>0?`<button type="button" class="st-ps-inline-unsew-btn" data-action="unstitch-all-staged-wb">全部拆回新插入 (${p})</button>`:""}
            <button type="button" class="st-ps-icon-act" data-action="toggle-wb-history-drawer" title="收起">
              <i class="fa-solid fa-xmark"></i>
            </button>
          </div>
        </div>
        ${c.length===0&&(r||d.length===0)?'<div class="st-ps-muted">当前世界书暂无新放入条目或历史缝合批次（从 A 放入条目后可在此一键拆回）</div>':[...c.map(b=>`
              <div class="st-ps-history-item is-staged-batch">
                <div class="st-ps-history-meta">
                  <span class="st-ps-staged-tag">本次新放入</span>
                  <b>${N(b.sourceName)}</b>
                  <span class="st-ps-meta-tag">${b.uids.length}条</span>
                  <div class="st-ps-muted st-ps-ellipsis">${N(b.items.map(y=>y.name).join(" / "))}</div>
                </div>
                <button type="button" class="menu_button interactable st-ps-compact-btn st-ps-btn-danger" data-action="unstitch-staged-wb-source" data-source-name="${_(b.sourceName)}">拆回</button>
              </div>`),...d.map(b=>`
              <div class="st-ps-history-item">
                <div class="st-ps-history-meta">
                  <span class="st-ps-meta-tag">已保存批次</span>
                  <b>${N(b.sourceName)}</b>
                  <span class="st-ps-meta-tag">${(b.uids||[]).length}条</span>
                  <span class="st-ps-muted">${N(Vt(b.stitchedAt))}</span>
                  <div class="st-ps-muted st-ps-ellipsis">${N((b.itemNames||[]).join(" / "))}</div>
                </div>
                <button type="button" class="menu_button interactable st-ps-compact-btn st-ps-btn-danger" data-action="unstitch-wb-batch" data-batch-id="${_(b.batchId)}">拆回</button>
              </div>`)].join("")}
      </div>`:"",m=b=>`
    <div class="st-ps-insert-line">
      <span class="st-ps-insert-badge">插入点：${N(b)}</span>
      <div class="st-ps-insert-actions">
        ${e.wbAnchorTargetUid==="__TOP__"||e.wbAnchorTargetUid==="__BOTTOM__"?"":`<button type="button" class="st-ps-beam-btn" data-action="set-wb-anchor-pos" data-pos="${e.wbAnchorPos==="before"?"after":"before"}">改插${e.wbAnchorPos==="before"?"后":"前"}</button>`}
        ${i>0?`<button type="button" class="st-ps-beam-btn is-primary" data-action="${a?"stage-preset-into-wb":"stage-wb-into-wb"}">+ 插入已选 (${i})</button>`:""}
      </div>
    </div>
  `;let w="";n?t.length===0?w=`
      ${m("空白世界书起始处")}
      <div class="st-ps-empty">当前底板为空，勾选左侧条目后点击「插入此处」或直接点击底部「另存世界书」</div>
    `:(e.wbAnchorTargetUid==="__TOP__"&&(w+=m("列表最顶部")),t.forEach((b,y)=>{const f=e.wbAnchorTargetUid!=="__TOP__"&&e.wbAnchorTargetUid!=="__BOTTOM__"&&Number(e.wbAnchorTargetUid)===b.uid,A=n.stagedMeta.has(b.uid),$=e.justInsertedWbUids.has(b.uid),I=n.stagedMeta.get(b.uid),P=A?null:g.get(b.uid),T=e.expandedTargetWbUids.has(b.uid),M=b.position===4?`@D${b.depth}`:b.position===7&&b.outletName?`➡️ ${b.outletName}`:qe[b.position]||"角色前";f&&e.wbAnchorPos==="before"&&(w+=m(`在「${b.title}」之前`)),w+=`
        <div class="st-ps-row st-ps-target-row ${f?"is-anchor-target":""} ${A?"is-staged":""} ${$?"is-just-inserted":""}"
             data-drag-kind="wb"
             data-target-wb-uid="${b.uid}">
          <div class="st-ps-row-head" data-action="select-wb-anchor-row" data-uid="${b.uid}">
            <span class="st-ps-drag-handle" title="按住上下拖动调整条目顺序"><i class="fa-solid fa-grip-vertical"></i></span>
            <input type="number" min="1" max="${t.length}" class="st-ps-idx-input" value="${y+1}" data-row-jump-kind="wb" data-uid="${b.uid}" title="当前第 ${y+1} 行，输入新行号回车直接移到该位置" />
            <input type="checkbox" class="st-ps-cb" ${b.enabled?"checked":""} data-action="toggle-target-wb-enable" data-uid="${b.uid}" title="启用/禁用" />
            <span class="st-ps-lamp ${b.constant?"is-const":"is-key"} interactable" data-action="toggle-target-wb-lamp" data-uid="${b.uid}" title="点击切换 常驻 / 关键词"></span>
            <div class="st-ps-row-main">
              <div class="st-ps-row-title-line">
                <span class="st-ps-row-title" title="${_(b.title)}">${N(b.title)}</span>
              </div>
              <div class="st-ps-row-meta-line">
                <span class="st-ps-meta-tag">${N(M)}</span>
                <label class="st-ps-order-chip" title="酒馆世界书 Order 顺序权重（默认越小越先发给 AI，直接输入数字回车即生效）">
                  <span>Order</span>
                  <input type="number" class="st-ps-order-input" value="${b.order}" data-order-uid="${b.uid}" />
                </label>
                ${A?`<span class="st-ps-staged-tag" title="来自：${_(I?.sourceName||"")}">新插入</span>`:""}
              </div>
            </div>
            ${A?`<button type="button" class="st-ps-inline-unsew-btn" data-action="delete-draft-wb-item" data-uid="${b.uid}" title="从 B 中拆回此条">拆回</button>`:P?`<button type="button" class="st-ps-inline-unsew-btn" data-action="unstitch-wb-batch" data-batch-id="${_(P.batchId)}" title="来自「${_(P.sourceName)}」，点击整批拆回">拆回</button>`:""}
            <div class="st-ps-row-btns">
              <button type="button" class="st-ps-icon-act" data-action="move-draft-wb-item" data-dir="up" data-uid="${b.uid}" title="上移"><i class="fa-solid fa-arrow-up"></i></button>
              <button type="button" class="st-ps-icon-act" data-action="move-draft-wb-item" data-dir="down" data-uid="${b.uid}" title="下移"><i class="fa-solid fa-arrow-down"></i></button>
              <button type="button" class="st-ps-icon-act" data-action="toggle-target-wb-expand" data-uid="${b.uid}" title="展开查看或微调"><i class="fa-solid ${T?"fa-chevron-up":"fa-pen-to-square"}"></i></button>
              ${A||P?"":`<button type="button" class="st-ps-icon-act is-del" data-action="delete-draft-wb-item" data-uid="${b.uid}" title="删除此条"><i class="fa-solid fa-xmark"></i></button>`}
            </div>
          </div>
          ${T?`<div class="st-ps-inline-editor">
                  <div class="st-ps-editor-row">
                    <input type="text" class="text_pole st-ps-ed-title" placeholder="条目标题" value="${_(b.comment)}" data-input="edit-draft-wb-comment" data-uid="${b.uid}" />
                    <input type="text" class="text_pole st-ps-ed-title" placeholder="触发关键词（逗号分隔）" value="${_(b.keys.join(", "))}" data-input="edit-draft-wb-keys" data-uid="${b.uid}" />
                    <select class="text_pole st-ps-ed-select" data-change="edit-draft-wb-pos" data-uid="${b.uid}">
                      <option value="0" ${b.position===0?"selected":""}>角色前</option>
                      <option value="1" ${b.position===1?"selected":""}>角色后</option>
                      <option value="2" ${b.position===2?"selected":""}>注释前</option>
                      <option value="3" ${b.position===3?"selected":""}>注释后</option>
                      <option value="4" ${b.position===4?"selected":""}>@D 深度</option>
                      <option value="5" ${b.position===5?"selected":""}>示例前</option>
                      <option value="6" ${b.position===6?"selected":""}>示例后</option>
                      <option value="7" ${b.position===7?"selected":""}>➡️ 锚点 (Outlet)</option>
                    </select>
                    ${b.position===4?`<input type="number" min="0" max="99" class="text_pole st-ps-ed-depth" value="${b.depth}" data-input="edit-draft-wb-depth" data-uid="${b.uid}" />`:b.position===7?`<input type="text" class="text_pole st-ps-ed-title" placeholder="锚点名 (对应 {{outlet::名}})" value="${_(b.outletName||"")}" data-input="edit-draft-wb-outlet" data-uid="${b.uid}" />`:""}
                  </div>
                  <textarea class="text_pole st-ps-ed-textarea" rows="4" data-input="edit-draft-wb-content" data-uid="${b.uid}">${N(b.content)}</textarea>
                </div>`:""}
        </div>
      `,f&&e.wbAnchorPos==="after"&&(w+=m(`在「${b.title}」之后`))}),e.wbAnchorTargetUid==="__BOTTOM__"&&(w+=m("列表最末尾"))):w='<div class="st-ps-empty">未初始化目标世界书</div>';const v=!!(n&&(n.dirty||i>0));return`
    <div class="st-ps-pane">
      <div class="st-ps-pane-top">
        <div class="st-ps-bar-row st-ps-nowrap-row">
          <span class="st-ps-pair-tag is-target st-ps-desktop-only-inline">放进 B</span>
          <div class="st-ps-desktop-only-inline" style="flex:1;min-width:0;display:flex;">
            ${me("target")}
          </div>
          <span class="st-ps-mobile-target-hint">目标 B：<b>${N(r?"新建空白世界书":e.wbTargetName)}</b></span>
          <button type="button" class="menu_button interactable st-ps-compact-btn ${e.wbShowHistoryDrawer?"is-active":""}" data-action="toggle-wb-history-drawer" title="拆回新放入条目或历史批次">
            <i class="fa-solid fa-clock-rotate-left"></i>
            <span>拆回${l?`(${l})`:""}</span>
          </button>
          ${n?.dirty?'<button type="button" class="menu_button interactable st-ps-compact-btn" data-action="reset-wb-draft">重置</button>':""}
          ${r?"":'<button type="button" class="menu_button interactable st-ps-compact-btn" data-action="backup-base-wb">备份</button>'}
        </div>

        ${u}

        ${a?`<div class="st-ps-bar-row st-ps-nowrap-row">
                <select class="text_pole st-ps-ed-select" data-change="conv-to-wb-trigger">
                  <option value="constant" ${e.convToWbTriggerMode==="constant"?"selected":""}>转为常驻</option>
                  <option value="keyword" ${e.convToWbTriggerMode==="keyword"?"selected":""}>转为关键词</option>
                </select>
                ${e.convToWbTriggerMode==="keyword"?`<input type="text" class="text_pole st-ps-search" placeholder="触发词（留空用标题）" value="${_(e.convToWbDefaultKey)}" data-input="conv-to-wb-key" />`:""}
                <select class="text_pole st-ps-select" data-change="conv-to-wb-pos">
                  <option value="auto" ${e.convToWbPositionMode==="auto"?"selected":""}>保留 @D 深度，其余角色后</option>
                  <option value="0" ${e.convToWbPositionMode==="0"?"selected":""}>统一设为角色前</option>
                  <option value="1" ${e.convToWbPositionMode==="1"?"selected":""}>统一设为角色后</option>
                  <option value="4" ${e.convToWbPositionMode==="4"?"selected":""}>统一设为 @D 深度</option>
                </select>
                ${e.convToWbPositionMode==="4"?`<input type="number" min="0" max="99" class="text_pole st-ps-ed-depth" value="${e.convToWbDepth}" data-input="conv-to-wb-depth" />`:""}
              </div>`:o.sameTitleCount||o.overlappingKeyCount?`<div class="st-ps-bar-row st-ps-nowrap-row">
                  <span class="st-ps-collision-inline">撞车：${o.sameTitleCount} 同名 / ${o.overlappingKeyCount} 词重合</span>
                  <select class="text_pole st-ps-select" data-change="wb-conflict-strategy">
                    <option value="coexist" ${e.wbConflictStrategy==="coexist"?"selected":""}>同名共存（自动新 UID）</option>
                    <option value="skip_same_title" ${e.wbConflictStrategy==="skip_same_title"?"selected":""}>跳过同名条目</option>
                    <option value="overwrite_same_title" ${e.wbConflictStrategy==="overwrite_same_title"?"selected":""}>覆盖同名条目</option>
                  </select>
                </div>`:""}
        ${t.length>0?`<div class="st-ps-bar-row st-ps-wrap-tabs-row">
                <label class="st-ps-inline-opt-label" title="拖动或输入 #行号 移动时，自动按 10, 20, 30… 重算 Order；关闭则仅改酒馆「自定义」排序 displayIndex">
                  <input type="checkbox" class="st-ps-cb" ${e.wbAutoSyncOrderOnMove?"checked":""} data-change="toggle-wb-auto-sync-order" />
                  <span>移位同步Order</span>
                </label>
                <button type="button" class="st-ps-picker-tab ${e.wbOrderSortDir==="asc"?"is-active":""}" data-action="sort-wb-by-order" data-dir="asc" title="按 Order 从小到大排（AI 从上到下阅读顺序）">Order ↗</button>
                <button type="button" class="st-ps-picker-tab ${e.wbOrderSortDir==="desc"?"is-active":""}" data-action="sort-wb-by-order" data-dir="desc" title="按 Order 从大到小排">Order ↘</button>
                <button type="button" class="st-ps-text-act" data-action="renumber-wb-orders" title="按当前行序重新编号为 10, 20, 30…">顺排Order</button>
              </div>`:""}
      </div>

      <div class="st-ps-list" data-scroll-id="right-wb">
        ${w}
      </div>

      <div class="st-ps-footer">
        <div class="st-ps-footer-single">
          <input type="text"
                 class="text_pole st-ps-save-input"
                 value="${_(e.wbNewName)}"
                 placeholder="${r?"输入新建世界书名…":"另存新世界书名…"}"
                 title="${r?"新建世界书名称":"点「另存」时使用的新世界书名称；点「保存」则直接存入当前目标 B"}"
                 data-input="wb-new-name" />
          <button type="button"
                  class="menu_button interactable st-ps-compact-btn"
                  data-action="${a?"download-preset-to-wb":"download-stitched-wb"}"
                  ${n?"":"disabled"}>导出</button>
          ${r?"":`<button type="button"
                        class="menu_button interactable st-ps-compact-btn st-ps-saveas-btn"
                        data-action="${a?"execute-preset-to-wb":"execute-wb-stitch"}"
                        data-save-mode="save_as"
                        ${v?"":"disabled"}
                        title="按左侧输入框名称另存为新世界书（不改动原世界书 B）">另存</button>`}
          <button type="button"
                  class="menu_button interactable st-ps-btn-accent st-ps-save-btn"
                  data-action="${a?"execute-preset-to-wb":"execute-wb-stitch"}"
                  data-save-mode="${r?"save_as":"overwrite"}"
                  ${v?"":"disabled"}
                  title="${r?"保存新建世界书":`直接保存到当前目标世界书 B（${_(e.wbTargetName)}）`}">
            <span>${r?"保存新世界书":"保存"}</span>
          </button>
        </div>
      </div>
    </div>
  `}function bt(a){const n=e.manageSearch.trim(),r=n.toLowerCase(),s=n.match(/^#?(\d+)$/),i=s?Number(s[1])-1:-1;return a.filter((t,o)=>{if(e.managePresetFilter==="custom_only"&&t.isBuiltin||e.managePresetFilter==="enabled_only"&&!t.enabled)return!1;if(r){if(i>=0&&o===i)return!0;if(!`${t.slotLabel||""}
${t.name}
${t.identifier}
${t.content}`.toLowerCase().includes(r))return!1}return!0})}function qt(a){const n=e.manageSearch.trim(),r=n.toLowerCase(),s=n.match(/^#?(\d+)$/),i=s?Number(s[1])-1:-1;return a.filter((t,o)=>{if(e.manageWbFilter==="constant"&&!t.constant||e.manageWbFilter==="keyword"&&t.constant||e.manageWbFilter==="enabled"&&!t.enabled)return!1;if(r){if(i>=0&&o===i)return!0;if(!`${t.title}
${t.keys.join(" ")}
${t.content}
order:${t.order}`.toLowerCase().includes(r))return!1}return!0})}function Er(){if(e.manageDomain==="preset"){L(!1);const f=e.presetDraft,A=f?E(f.data).filter(S=>S.inOrder):[],$=bt(A),I=f?ie(f.data):[],P=f?oe(f.data):[],T=new Map(A.map((S,R)=>[S.identifier,R])),M=f?J($,f.data):{hasGroups:!1,groupCount:0,entries:[]},h=`manage::${e.presetTargetName||""}`;if(e.targetGroupsInitializedFor!==h&&(e.targetGroupsInitializedFor=h,e.expandedPresetTargetGroupKeys.clear(),M.groupCount>0&&M.groupCount<=4))for(const S of M.entries)S.kind==="group"&&e.expandedPresetTargetGroupKeys.add(S.groupKey);const B=e.manageSearch.trim().length>0,W=!B&&M.hasGroups&&(e.presetTargetGroupMode==="grouped"||e.presetTargetGroupMode==="auto"&&(M.hasExplicitGroup||$.length>=16)),K=W&&M.entries.filter(S=>S.kind==="group").every(S=>e.expandedPresetTargetGroupKeys.has(S.groupKey)),D=new Set(A.map(S=>S.identifier));for(const S of[...e.manageSelectedPresetIds])D.has(S)||e.manageSelectedPresetIds.delete(S);const j=e.manageSelectedPresetIds.size,O=Bt(e.presetTargetName),Z=Ns(),he=(f?f.stagedMeta.size+(f.stagedRegexMeta?.size||0)+(f.stagedScriptMeta?.size||0):0)+O.reduce((S,R)=>S+(R.itemIds?.length||0)+(R.regexIds?.length||0)+(R.scriptIds?.length||0),0),pe=new Map,De=new Map,wt=new Map;for(const S of O){for(const R of S.itemIds||[])pe.has(R)||pe.set(R,S);for(const R of S.regexIds||[])De.has(R)||De.set(R,S);for(const R of S.scriptIds||[])wt.has(R)||wt.set(R,S)}const Fs=e.presetShowHistoryDrawer?`<div class="st-ps-drawer-box">
          <div class="st-ps-drawer-head">
            <span>拆回管理（支持拆回历史缝合批次）</span>
            <button type="button" class="st-ps-icon-act" data-action="toggle-preset-history-drawer" title="收起">
              <i class="fa-solid fa-xmark"></i>
            </button>
          </div>
          ${Z.length===0&&O.length===0?'<div class="st-ps-muted">当前预设暂无缝合拆回批次</div>':[...Z.map(S=>`
                <div class="st-ps-history-item is-staged-batch">
                  <div class="st-ps-history-meta">
                    <span class="st-ps-staged-tag">未保存新放入</span>
                    <b>${N(S.sourceName)}</b>
                    <span class="st-ps-meta-tag">${S.items.length}项</span>
                    <div class="st-ps-muted st-ps-ellipsis">${N(S.items.map(R=>R.name).join(" / "))}</div>
                  </div>
                  <button type="button" class="menu_button interactable st-ps-compact-btn st-ps-btn-danger" data-action="unstitch-staged-preset-source" data-source-name="${_(S.sourceName)}">拆回</button>
                </div>`),...O.map(S=>`
                <div class="st-ps-history-item">
                  <div class="st-ps-history-meta">
                    <span class="st-ps-meta-tag">已保存批次</span>
                    <b>${N(S.sourceName)}</b>
                    <span class="st-ps-meta-tag">${(S.itemIds?.length||0)+(S.regexIds?.length||0)+(S.scriptIds?.length||0)}项</span>
                    <span class="st-ps-muted">${N(Vt(S.stitchedAt))}</span>
                    <div class="st-ps-muted st-ps-ellipsis">${N((S.itemNames||[]).join(" / "))}</div>
                  </div>
                  <button type="button" class="menu_button interactable st-ps-compact-btn st-ps-btn-danger" data-action="unstitch-preset-batch" data-batch-id="${_(S.batchId)}">拆回</button>
                </div>`)].join("")}
        </div>`:"",Gs=j>0?`<div class="st-ps-batch-move-bar">
            <span class="st-ps-staged-tag">已选 ${j} 项</span>
            <span class="st-ps-muted">批量移到第</span>
            <input type="number" min="1" max="${A.length}" class="st-ps-idx-input is-batch" value="${_(e.manageBatchTargetRow)}" data-input="manage-batch-target-row" />
            <span class="st-ps-muted">行</span>
            <button type="button" class="st-ps-beam-btn is-primary" data-action="execute-manage-batch-move">跳转</button>
            <button type="button" class="st-ps-beam-btn" data-action="execute-manage-batch-edge" data-edge="top">置顶</button>
            <button type="button" class="st-ps-beam-btn" data-action="execute-manage-batch-edge" data-edge="bottom">置底</button>
            <button type="button" class="st-ps-beam-btn" data-action="execute-manage-batch-enable" data-enable="1">全启用</button>
            <button type="button" class="st-ps-beam-btn" data-action="execute-manage-batch-enable" data-enable="0">全停用</button>
            <button type="button" class="st-ps-beam-btn" data-action="assign-manage-baibai-group" title="将已选条目归入或新建柏宝箱兼容分组（与 ST-BaiBai-Tools 同步）">建组/归组</button>
            <button type="button" class="st-ps-beam-btn" data-action="detach-manage-baibai-group" title="将已选条目移出所属柏宝箱分组">移出分组</button>
            <button type="button" class="st-ps-text-act" data-action="clear-manage-selection">取消</button>
          </div>`:"",yt=S=>{const R=T.get(S.identifier)??0,ae=e.manageSelectedPresetIds.has(S.identifier),te=f.stagedMeta.has(S.identifier),Me=e.justInsertedPresetIds.has(S.identifier),Oe=te?null:pe.get(S.identifier),Ve=e.expandedTargetPresetIds.has(S.identifier),ke=S.identifier==="worldInfoBefore"||S.identifier==="worldInfoAfter",rs=S.isPureMarker?null:Ae(S.content);return`
        <div class="st-ps-row st-ps-manage-row ${ae?"is-checked":""} ${te?"is-staged":""} ${Me?"is-just-inserted":""} ${S.isPureMarker?"is-marker":""}"
             data-drag-kind="preset"
             data-target-preset-id="${_(S.identifier)}">
          <div class="st-ps-row-head" data-action="toggle-manage-preset-select" data-item-id="${_(S.identifier)}">
            <input type="checkbox" class="st-ps-cb st-ps-manage-cb" ${ae?"checked":""} tabindex="-1" title="勾选后可多条一起移动或开关（支持 Shift 连选）" />
            <span class="st-ps-drag-handle" title="按住直接拖动排序（多选时整组一起拖动）"><i class="fa-solid fa-grip-vertical"></i></span>
            <input type="number" min="1" max="${A.length}" class="st-ps-idx-input" value="${R+1}" data-row-jump-kind="preset" data-item-id="${_(S.identifier)}" title="当前第 ${R+1} 行，输入目标行号回车即可秒跳" />
            <button type="button" class="st-ps-enable-pill ${S.enabled?"is-on":"is-off"}" data-action="toggle-target-preset-enable" data-item-id="${_(S.identifier)}" title="点击切换启用 / 停用">${S.enabled?"已开":"停用"}</button>
            <div class="st-ps-row-main">
              <div class="st-ps-row-title-line">
                <span class="st-ps-row-title" title="${_(S.slotLabel||S.name)}">${N(S.slotLabel||S.name)}</span>
              </div>
              <div class="st-ps-row-meta-line">
                ${ke?'<span class="st-ps-wi-slot-tag">世界书槽</span>':S.isPureMarker?'<span class="st-ps-meta-tag">系统槽</span>':S.isBuiltin?'<span class="st-ps-meta-tag">内置</span>':`<span class="st-ps-meta-tag">${N(S.role)}</span>`}
                ${!S.isPureMarker&&S.injectionPosition===1?`<span class="st-ps-meta-tag">@D${S.injectionDepth}</span>`:""}
                ${rs?.isPureSetvarWrapper?'<span class="st-ps-macro-tag">变量壳</span>':""}
                ${S.isPureMarker?"":`<span class="st-ps-char-count">${S.charCount}字</span>`}
              </div>
            </div>
            ${te?`<button type="button" class="st-ps-inline-unsew-btn" data-action="delete-draft-preset-item" data-item-id="${_(S.identifier)}">拆回</button>`:Oe?`<button type="button" class="st-ps-inline-unsew-btn" data-action="unstitch-preset-batch" data-batch-id="${_(Oe.batchId)}">拆回</button>`:""}
            <div class="st-ps-row-btns is-always">
              <button type="button" class="st-ps-icon-act st-ps-desktop-only-inline" data-action="move-preset-item-edge" data-edge="top" data-item-id="${_(S.identifier)}" title="移到最顶部"><i class="fa-solid fa-angles-up"></i></button>
              <button type="button" class="st-ps-icon-act" data-action="move-draft-preset-item" data-dir="up" data-item-id="${_(S.identifier)}" title="上移一行"><i class="fa-solid fa-arrow-up"></i></button>
              <button type="button" class="st-ps-icon-act" data-action="move-draft-preset-item" data-dir="down" data-item-id="${_(S.identifier)}" title="下移一行"><i class="fa-solid fa-arrow-down"></i></button>
              <button type="button" class="st-ps-icon-act st-ps-desktop-only-inline" data-action="move-preset-item-edge" data-edge="bottom" data-item-id="${_(S.identifier)}" title="移到最末尾"><i class="fa-solid fa-angles-down"></i></button>
              ${S.isPureMarker?"":`<button type="button" class="st-ps-icon-act" data-action="toggle-target-preset-expand" data-item-id="${_(S.identifier)}" title="展开编辑"><i class="fa-solid ${Ve?"fa-chevron-up":"fa-pen-to-square"}"></i></button>`}
              ${S.isBuiltin||te||Oe?"":`<button type="button" class="st-ps-icon-act is-del" data-action="delete-draft-preset-item" data-item-id="${_(S.identifier)}" title="删除此条目"><i class="fa-solid fa-xmark"></i></button>`}
            </div>
          </div>
          ${Ve&&!S.isPureMarker?`<div class="st-ps-inline-editor">
                  <div class="st-ps-editor-row">
                    <input type="text" class="text_pole st-ps-ed-title" value="${_(S.name)}" data-input="edit-draft-preset-name" data-item-id="${_(S.identifier)}" ${S.isBuiltin?"disabled":""} />
                    <select class="text_pole st-ps-ed-select" data-change="edit-draft-preset-role" data-item-id="${_(S.identifier)}" ${S.isBuiltin?"disabled":""}>
                      <option value="system" ${S.role==="system"?"selected":""}>system</option>
                      <option value="user" ${S.role==="user"?"selected":""}>user</option>
                      <option value="assistant" ${S.role==="assistant"?"selected":""}>assistant</option>
                    </select>
                    <select class="text_pole st-ps-ed-select" data-change="edit-draft-preset-injpos" data-item-id="${_(S.identifier)}" ${S.isBuiltin?"disabled":""}>
                      <option value="0" ${S.injectionPosition===0?"selected":""}>相对顺序</option>
                      <option value="1" ${S.injectionPosition===1?"selected":""}>@D 深度</option>
                    </select>
                    ${S.injectionPosition===1?`<input type="number" min="0" max="99" class="text_pole st-ps-ed-depth" value="${S.injectionDepth}" data-input="edit-draft-preset-depth" data-item-id="${_(S.identifier)}" />`:""}
                    ${rs?.isPureSetvarWrapper?`<button type="button" class="st-ps-beam-btn is-primary" data-action="unwrap-draft-preset-setvar" data-item-id="${_(S.identifier)}">剥去 setvar 变量壳</button>`:""}
                  </div>
                  <textarea class="text_pole st-ps-ed-textarea" rows="5" data-input="edit-draft-preset-content" data-item-id="${_(S.identifier)}">${N(S.content)}</textarea>
                </div>`:""}
        </div>
      `};let we="";f?$.length===0?we='<div class="st-ps-empty">没有匹配的预设条目</div>':W?we=M.entries.map(S=>{if(S.kind==="item")return yt(S.item);const R=S.items.filter(ke=>e.manageSelectedPresetIds.has(ke.identifier)).length,ae=S.items.length>0&&R===S.items.length,te=S.items.filter(ke=>!ke.isPureMarker&&ke.enabled).length,Me=e.expandedPresetTargetGroupKeys.has(S.groupKey),Oe=(T.get(S.items[0]?.identifier)??0)+1,Ve=(T.get(S.items[S.items.length-1]?.identifier)??0)+1;return`
            <div class="st-ps-group-card ${Me?"is-open":""} ${R>0?"has-checked":""}">
              <div class="st-ps-group-head" data-action="toggle-target-preset-group" data-group-key="${_(S.groupKey)}">
                <input type="checkbox"
                       class="st-ps-cb st-ps-manage-cb"
                       ${ae?"checked":""}
                       data-action="toggle-manage-check-preset-group"
                       data-group-key="${_(S.groupKey)}"
                       title="整组全选（勾选后可整组一起拖动或跳行）" />
                <i class="fa-solid ${Me?"fa-chevron-down":"fa-chevron-right"} st-ps-group-caret"></i>
                <div class="st-ps-group-main">
                  <div class="st-ps-group-title-row">
                    <span class="st-ps-group-title" title="${_(S.groupName)}">${N(S.groupName)}</span>
                  </div>
                  <div class="st-ps-group-meta-row">
                    <span class="st-ps-meta-tag">#${Oe}~${Ve}</span>
                    <span class="st-ps-meta-tag">${S.items.length}条·开${te}</span>
                    ${R>0?`<span class="st-ps-staged-tag">已选${R}</span>`:""}
                  </div>
                </div>
                ${S.isBaibaiGroup&&S.sourceGroupId?`<div class="st-ps-group-acts">
                        <button type="button" class="st-ps-enable-pill ${S.groupEnabled!==!1?"is-on":"is-off"}" data-action="toggle-baibai-group-enable" data-group-id="${_(S.sourceGroupId)}" title="整组启用 / 停用（与分组同步）">${S.groupEnabled!==!1?"组已开":"整组关"}</button>
                        <button type="button" class="st-ps-group-btn" data-action="rename-baibai-group" data-group-id="${_(S.sourceGroupId)}" data-group-name="${_(S.groupName)}" title="重命名此分组"><i class="fa-solid fa-pen"></i><span>改名</span></button>
                        <button type="button" class="st-ps-group-btn is-del" data-action="ungroup-baibai-group" data-group-id="${_(S.sourceGroupId)}" data-group-name="${_(S.groupName)}" title="解散分组（保留全部条目）"><i class="fa-solid fa-link-slash"></i><span>解组</span></button>
                      </div>`:""}
              </div>
              ${Me?`<div class="st-ps-group-body">${S.items.map(yt).join("")}</div>`:""}
            </div>
          `}).join(""):we=$.map(yt).join(""):we='<div class="st-ps-empty">未找到当前预设</div>',f&&I.length>0&&!B&&(we+=`
        <div class="st-ps-section-divider">
          <span>预设绑定正则 (${I.length})</span>
        </div>
        ${I.map((S,R)=>{const ae=e.expandedTargetRegexIds.has(S.id),te=De.get(S.id);return`
              <div class="st-ps-row st-ps-manage-row" data-target-regex-id="${_(S.id)}">
                <div class="st-ps-row-head" data-action="toggle-target-regex-expand" data-regex-id="${_(S.id)}">
                  <span class="st-ps-idx">R${R+1}</span>
                  <button type="button" class="st-ps-enable-pill ${S.enabled?"is-on":"is-off"}" data-action="toggle-target-regex-enable" data-regex-id="${_(S.id)}">${S.enabled?"已开":"停用"}</button>
                  <div class="st-ps-row-main">
                    <div class="st-ps-row-title-line"><span class="st-ps-row-title">${N(S.scriptName)}</span></div>
                    <div class="st-ps-row-meta-line"><span class="st-ps-rx-tag">正则</span><span class="st-ps-meta-tag">${N(S.scopeLabel)}</span></div>
                  </div>
                  ${te?`<button type="button" class="st-ps-inline-unsew-btn" data-action="unstitch-preset-batch" data-batch-id="${_(te.batchId)}">拆回</button>`:""}
                  <div class="st-ps-row-btns is-always">
                    <button type="button" class="st-ps-icon-act" data-action="move-draft-preset-regex" data-dir="up" data-regex-id="${_(S.id)}"><i class="fa-solid fa-arrow-up"></i></button>
                    <button type="button" class="st-ps-icon-act" data-action="move-draft-preset-regex" data-dir="down" data-regex-id="${_(S.id)}"><i class="fa-solid fa-arrow-down"></i></button>
                    <button type="button" class="st-ps-icon-act" data-action="toggle-target-regex-expand" data-regex-id="${_(S.id)}"><i class="fa-solid ${ae?"fa-chevron-up":"fa-pen-to-square"}"></i></button>
                  </div>
                </div>
                ${ae?`<div class="st-ps-inline-editor">
                        <div class="st-ps-editor-row">
                          <input type="text" class="text_pole st-ps-ed-title" value="${_(S.scriptName)}" data-input="edit-draft-regex-name" data-regex-id="${_(S.id)}" />
                          <input type="text" class="text_pole st-ps-ed-title" value="${_(S.findRegex)}" data-input="edit-draft-regex-find" data-regex-id="${_(S.id)}" />
                        </div>
                        <textarea class="text_pole st-ps-ed-textarea" rows="3" data-input="edit-draft-regex-replace" data-regex-id="${_(S.id)}">${N(S.replaceString)}</textarea>
                      </div>`:""}
              </div>`}).join("")}
      `),f&&P.length>0&&!B&&(we+=`
        <div class="st-ps-section-divider">
          <span>预设绑定脚本 (${P.length})</span>
        </div>
        ${P.map((S,R)=>{const ae=e.expandedTargetScriptIds.has(S.id),te=wt.get(S.id);return`
              <div class="st-ps-row st-ps-manage-row" data-target-script-id="${_(S.id)}">
                <div class="st-ps-row-head" data-action="toggle-target-script-expand" data-script-id="${_(S.id)}">
                  <span class="st-ps-idx">S${R+1}</span>
                  <button type="button" class="st-ps-enable-pill ${S.enabled?"is-on":"is-off"}" data-action="toggle-target-script-enable" data-script-id="${_(S.id)}">${S.enabled?"已开":"停用"}</button>
                  <div class="st-ps-row-main">
                    <div class="st-ps-row-title-line"><span class="st-ps-row-title">${N(S.name)}</span></div>
                    <div class="st-ps-row-meta-line"><span class="st-ps-script-tag">${S.isFolder?"脚本夹":"脚本"}</span><span class="st-ps-meta-tag">${N(S.scopeLabel)}</span><span class="st-ps-char-count">${S.lineCount}行</span></div>
                  </div>
                  ${te?`<button type="button" class="st-ps-inline-unsew-btn" data-action="unstitch-preset-batch" data-batch-id="${_(te.batchId)}">拆回</button>`:""}
                  <div class="st-ps-row-btns is-always">
                    <button type="button" class="st-ps-icon-act" data-action="move-draft-preset-script" data-dir="up" data-script-id="${_(S.id)}"><i class="fa-solid fa-arrow-up"></i></button>
                    <button type="button" class="st-ps-icon-act" data-action="move-draft-preset-script" data-dir="down" data-script-id="${_(S.id)}"><i class="fa-solid fa-arrow-down"></i></button>
                    <button type="button" class="st-ps-icon-act" data-action="toggle-target-script-expand" data-script-id="${_(S.id)}"><i class="fa-solid ${ae?"fa-chevron-up":"fa-pen-to-square"}"></i></button>
                  </div>
                </div>
                ${ae?`<div class="st-ps-inline-editor">
                        <div class="st-ps-editor-row">
                          <input type="text" class="text_pole st-ps-ed-title" value="${_(S.name)}" data-input="edit-draft-script-name" data-script-id="${_(S.id)}" />
                        </div>
                        ${S.isFolder?`<div class="st-ps-detail-keys">脚本文件夹（共 ${S.childCount} 项）</div>`:`<textarea class="text_pole st-ps-ed-textarea" rows="5" data-input="edit-draft-script-content" data-script-id="${_(S.id)}">${N(S.content)}</textarea>`}
                      </div>`:""}
              </div>`}).join("")}
      `);const ss=!!(f&&f.dirty);return`
      <div class="st-ps-pane st-ps-manage-pane">
        <div class="st-ps-pane-top">
          <div class="st-ps-bar-row st-ps-manage-top-row">
            <div class="st-ps-domain-seg">
              <button type="button" class="st-ps-domain-btn is-active" data-action="set-manage-domain" data-domain="preset">管理预设</button>
              <button type="button" class="st-ps-domain-btn" data-action="set-manage-domain" data-domain="worldbook">管理世界书</button>
            </div>
            <div class="st-ps-manage-picker-slot">
              ${me("target")}
            </div>
            <div class="st-ps-manage-top-acts">
              ${he>0?`<button type="button" class="menu_button interactable st-ps-compact-btn ${e.presetShowHistoryDrawer?"is-active":""}" data-action="toggle-preset-history-drawer">
                      <i class="fa-solid fa-clock-rotate-left"></i>
                      <span>拆回(${he})</span>
                    </button>`:""}
              ${f?.dirty?'<button type="button" class="menu_button interactable st-ps-compact-btn" data-action="reset-preset-draft">重置</button>':""}
              <button type="button" class="menu_button interactable st-ps-compact-btn" data-action="backup-base-preset">备份</button>
            </div>
          </div>

          ${Fs}

          <div class="st-ps-bar-row">
            <input type="search" class="text_pole st-ps-search" placeholder="搜索预设条目名称、内容或输入 #行号…" value="${_(e.manageSearch)}" data-input="manage-search" />
            <select class="text_pole st-ps-ed-select" data-change="manage-preset-filter">
              <option value="all_ordered" ${e.managePresetFilter==="all_ordered"?"selected":""}>全部顺序槽 (${A.length})</option>
              <option value="custom_only" ${e.managePresetFilter==="custom_only"?"selected":""}>只看自定义条目</option>
              <option value="enabled_only" ${e.managePresetFilter==="enabled_only"?"selected":""}>仅看已启用</option>
            </select>
          </div>

          <div class="st-ps-subbar st-ps-wrap-tabs-row">
            ${M.hasGroups&&!B?`<button type="button" class="st-ps-picker-tab ${W?"is-active":""}" data-action="toggle-target-group-mode">
                    <i class="fa-solid fa-layer-group"></i>
                    <span>${W?`分组(${M.groupCount})`:"平铺"}</span>
                  </button>
                  ${W?`<button type="button" class="st-ps-text-act" data-action="${K?"collapse-all-target-groups":"expand-all-target-groups"}">${K?"收起全部":"展开全部"}</button>`:""}`:""}
            <span class="st-ps-subbar-spacer"></span>
            <button type="button" class="st-ps-text-act" data-action="manage-select-all-visible">全选</button>
          </div>

          ${Gs}
        </div>

        <div class="st-ps-list" data-scroll-id="manage-list">
          ${we}
        </div>

        <div class="st-ps-footer">
          <div class="st-ps-footer-single">
            <span class="st-ps-muted st-ps-desktop-only-inline">提示：按住 ⠿ 可直接拖动排序，点左侧行号可直接输入目标第几行回车秒跳</span>
            <input type="text" class="text_pole st-ps-save-input" value="${_(e.presetNewName)}" placeholder="另存新预设名称…" data-input="preset-new-name" />
            <button type="button" class="menu_button interactable st-ps-compact-btn" data-action="download-stitched-preset" ${f?"":"disabled"}>导出</button>
            <button type="button" class="menu_button interactable st-ps-compact-btn st-ps-saveas-btn" data-action="execute-preset-stitch" data-save-mode="save_as" ${ss?"":"disabled"}>另存</button>
            <button type="button" class="menu_button interactable st-ps-btn-accent st-ps-save-btn" data-action="execute-preset-stitch" data-save-mode="overwrite" ${ss?"":"disabled"}>
              <span>保存预设</span>
            </button>
          </div>
        </div>
      </div>
    `}U(!1);const a=e.wbDraft,n=e.wbTargetName==="__NEW_BLANK__",r=a?Y(a.data,a.uidOrder):[],s=qt(r),i=new Map(r.map((f,A)=>[f.uid,A])),t=new Set(r.map(f=>f.uid));for(const f of[...e.manageSelectedWbUids])t.has(f)||e.manageSelectedWbUids.delete(f);const o=e.manageSelectedWbUids.size,d=Kt(e.wbTargetName),c=Ps(),p=(a?a.stagedMeta.size:0)+d.reduce((f,A)=>f+(A.uids?.length||0),0),l=new Map;for(const f of d)for(const A of f.uids||[]){const $=Number(A);Number.isInteger($)&&!l.has($)&&l.set($,f)}const g=e.wbShowHistoryDrawer?`<div class="st-ps-drawer-box">
        <div class="st-ps-drawer-head">
          <span>拆回管理（支持拆回历史缝合批次）</span>
          <button type="button" class="st-ps-icon-act" data-action="toggle-wb-history-drawer"><i class="fa-solid fa-xmark"></i></button>
        </div>
        ${c.length===0&&d.length===0?'<div class="st-ps-muted">当前世界书暂无缝合拆回批次</div>':d.map(f=>`
              <div class="st-ps-history-item">
                <div class="st-ps-history-meta">
                  <span class="st-ps-meta-tag">已保存批次</span>
                  <b>${N(f.sourceName)}</b>
                  <span class="st-ps-meta-tag">${(f.uids||[]).length}条</span>
                  <div class="st-ps-muted st-ps-ellipsis">${N((f.itemNames||[]).join(" / "))}</div>
                </div>
                <button type="button" class="menu_button interactable st-ps-compact-btn st-ps-btn-danger" data-action="unstitch-wb-batch" data-batch-id="${_(f.batchId)}">拆回</button>
              </div>`).join("")}
      </div>`:"",u=o>0?`<div class="st-ps-batch-move-bar">
          <span class="st-ps-staged-tag">已选 ${o} 条</span>
          <span class="st-ps-muted">批量移到第</span>
          <input type="number" min="1" max="${r.length}" class="st-ps-idx-input is-batch" value="${_(e.manageBatchTargetRow)}" data-input="manage-batch-target-row" />
          <span class="st-ps-muted">行</span>
          <button type="button" class="st-ps-beam-btn is-primary" data-action="execute-manage-batch-move">跳转</button>
          <button type="button" class="st-ps-beam-btn" data-action="execute-manage-batch-edge" data-edge="top">置顶</button>
          <button type="button" class="st-ps-beam-btn" data-action="execute-manage-batch-edge" data-edge="bottom">置底</button>
          <button type="button" class="st-ps-beam-btn" data-action="execute-manage-batch-enable" data-enable="1">全启用</button>
          <button type="button" class="st-ps-beam-btn" data-action="execute-manage-batch-enable" data-enable="0">全停用</button>
          <button type="button" class="st-ps-text-act" data-action="clear-manage-selection">取消</button>
        </div>`:"",m=120,w=!e.manageSearch.trim()&&!e.wbShowAllManageRows&&s.length>m&&o===0,v=w?s.slice(0,m):s,b=!a||r.length===0?'<div class="st-ps-empty">当前世界书暂无条目，可在上方切换其它世界书</div>':s.length===0?'<div class="st-ps-empty">没有匹配的世界书条目</div>':v.map(f=>{const A=i.get(f.uid)??0,$=e.manageSelectedWbUids.has(f.uid),I=a.stagedMeta.has(f.uid),P=e.justInsertedWbUids.has(f.uid),T=I?null:l.get(f.uid),M=e.expandedTargetWbUids.has(f.uid),h=f.position===4?`@D${f.depth}`:f.position===7&&f.outletName?`➡️ ${f.outletName}`:qe[f.position]||"角色前";return`
              <div class="st-ps-row st-ps-manage-row ${$?"is-checked":""} ${I?"is-staged":""} ${P?"is-just-inserted":""}"
                   data-drag-kind="wb"
                   data-target-wb-uid="${f.uid}">
                <div class="st-ps-row-head" data-action="toggle-manage-wb-select" data-uid="${f.uid}">
                  <input type="checkbox" class="st-ps-cb st-ps-manage-cb" ${$?"checked":""} tabindex="-1" title="勾选后可多条一起拖动或跳行（支持 Shift 连选）" />
                  <span class="st-ps-drag-handle" title="按住直接拖动排序（多选时整组一起拖动）"><i class="fa-solid fa-grip-vertical"></i></span>
                  <input type="number" min="1" max="${r.length}" class="st-ps-idx-input" value="${A+1}" data-row-jump-kind="wb" data-uid="${f.uid}" title="当前第 ${A+1} 行，输入目标行号回车即可秒跳" />
                  <button type="button" class="st-ps-enable-pill ${f.enabled?"is-on":"is-off"}" data-action="toggle-target-wb-enable" data-uid="${f.uid}" title="点击切换启用 / 停用">${f.enabled?"已开":"停用"}</button>
                  <span class="st-ps-lamp ${f.constant?"is-const":"is-key"} interactable" data-action="toggle-target-wb-lamp" data-uid="${f.uid}" title="点击切换常驻蓝灯 / 关键词绿灯"></span>
                  <div class="st-ps-row-main">
                    <div class="st-ps-row-title-line">
                      <span class="st-ps-row-title" title="${_(f.title)}">${N(f.title)}</span>
                    </div>
                    <div class="st-ps-row-meta-line">
                      <span class="st-ps-meta-tag">${N(h)}</span>
                      <label class="st-ps-order-chip" title="酒馆原生 Order 权重数字（默认越小越先发给 AI，直接输入回车自动归位）">
                        <span>Order</span>
                        <input type="number" class="st-ps-order-input" value="${f.order}" data-order-uid="${f.uid}" />
                      </label>
                      ${f.keys.length?`<span class="st-ps-meta-tag is-dim st-ps-ellipsis" style="max-width:180px;" title="触发词：${_(f.keys.join(", "))}">${N(f.keys.slice(0,3).join(", "))}</span>`:""}
                      <span class="st-ps-char-count">${f.charCount}字</span>
                    </div>
                  </div>
                  ${T?`<button type="button" class="st-ps-inline-unsew-btn" data-action="unstitch-wb-batch" data-batch-id="${_(T.batchId)}">拆回</button>`:""}
                  <div class="st-ps-row-btns is-always">
                    <button type="button" class="st-ps-icon-act st-ps-desktop-only-inline" data-action="move-wb-item-edge" data-edge="top" data-uid="${f.uid}" title="移到最顶部"><i class="fa-solid fa-angles-up"></i></button>
                    <button type="button" class="st-ps-icon-act" data-action="move-draft-wb-item" data-dir="up" data-uid="${f.uid}" title="上移一行"><i class="fa-solid fa-arrow-up"></i></button>
                    <button type="button" class="st-ps-icon-act" data-action="move-draft-wb-item" data-dir="down" data-uid="${f.uid}" title="下移一行"><i class="fa-solid fa-arrow-down"></i></button>
                    <button type="button" class="st-ps-icon-act st-ps-desktop-only-inline" data-action="move-wb-item-edge" data-edge="bottom" data-uid="${f.uid}" title="移到最末尾"><i class="fa-solid fa-angles-down"></i></button>
                    <button type="button" class="st-ps-icon-act" data-action="toggle-target-wb-expand" data-uid="${f.uid}" title="展开编辑"><i class="fa-solid ${M?"fa-chevron-up":"fa-pen-to-square"}"></i></button>
                    <button type="button" class="st-ps-icon-act is-del" data-action="delete-draft-wb-item" data-uid="${f.uid}" title="删除此条"><i class="fa-solid fa-xmark"></i></button>
                  </div>
                </div>
                ${M?`<div class="st-ps-inline-editor">
                        <div class="st-ps-editor-row">
                          <input type="text" class="text_pole st-ps-ed-title" placeholder="条目标题" value="${_(f.comment)}" data-input="edit-draft-wb-comment" data-uid="${f.uid}" />
                          <input type="text" class="text_pole st-ps-ed-title" placeholder="触发关键词（逗号分隔）" value="${_(f.keys.join(", "))}" data-input="edit-draft-wb-keys" data-uid="${f.uid}" />
                          <select class="text_pole st-ps-ed-select" data-change="edit-draft-wb-pos" data-uid="${f.uid}">
                            <option value="0" ${f.position===0?"selected":""}>角色前</option>
                            <option value="1" ${f.position===1?"selected":""}>角色后</option>
                            <option value="2" ${f.position===2?"selected":""}>注释前</option>
                            <option value="3" ${f.position===3?"selected":""}>注释后</option>
                            <option value="4" ${f.position===4?"selected":""}>@D 深度</option>
                            <option value="5" ${f.position===5?"selected":""}>示例前</option>
                            <option value="6" ${f.position===6?"selected":""}>示例后</option>
                            <option value="7" ${f.position===7?"selected":""}>➡️ 锚点 (Outlet)</option>
                          </select>
                          ${f.position===4?`<input type="number" min="0" max="99" class="text_pole st-ps-ed-depth" value="${f.depth}" data-input="edit-draft-wb-depth" data-uid="${f.uid}" />`:f.position===7?`<input type="text" class="text_pole st-ps-ed-title" placeholder="锚点名 (对应 {{outlet::名}})" value="${_(f.outletName||"")}" data-input="edit-draft-wb-outlet" data-uid="${f.uid}" />`:""}
                        </div>
                        <textarea class="text_pole st-ps-ed-textarea" rows="5" data-input="edit-draft-wb-content" data-uid="${f.uid}">${N(f.content)}</textarea>
                      </div>`:""}
              </div>
            `}).join("")+(w?`<div style="padding:8px 4px;display:flex;justify-content:center;">
              <button type="button" class="menu_button interactable st-ps-compact-btn" data-action="expand-all-manage-wb-rows">
                已渲染前 ${m} 条防卡顿，点击展开全部 ${s.length} 条目（搜索与 #跳行不受影响）
              </button>
            </div>`:""),y=!!(a&&a.dirty);return`
    <div class="st-ps-pane st-ps-manage-pane">
      <div class="st-ps-pane-top">
        <div class="st-ps-bar-row st-ps-manage-top-row">
          <div class="st-ps-domain-seg">
            <button type="button" class="st-ps-domain-btn" data-action="set-manage-domain" data-domain="preset">管理预设</button>
            <button type="button" class="st-ps-domain-btn is-active" data-action="set-manage-domain" data-domain="worldbook">管理世界书</button>
          </div>
          <div class="st-ps-manage-picker-slot">
            ${me("target")}
          </div>
          <div class="st-ps-manage-top-acts">
            ${p>0?`<button type="button" class="menu_button interactable st-ps-compact-btn ${e.wbShowHistoryDrawer?"is-active":""}" data-action="toggle-wb-history-drawer">
                    <i class="fa-solid fa-clock-rotate-left"></i>
                    <span>拆回(${p})</span>
                  </button>`:""}
            ${a?.dirty?'<button type="button" class="menu_button interactable st-ps-compact-btn" data-action="reset-wb-draft">重置</button>':""}
            ${n?"":'<button type="button" class="menu_button interactable st-ps-compact-btn" data-action="backup-base-wb">备份</button>'}
          </div>
        </div>

        ${g}

        <div class="st-ps-bar-row">
          <input type="search" class="text_pole st-ps-search" placeholder="搜索世界书标题、触发词、内容或 #行号…" value="${_(e.manageSearch)}" data-input="manage-search" />
          <select class="text_pole st-ps-ed-select" data-change="manage-wb-filter">
            <option value="all" ${e.manageWbFilter==="all"?"selected":""}>全部条目 (${r.length})</option>
            <option value="constant" ${e.manageWbFilter==="constant"?"selected":""}>常驻蓝灯</option>
            <option value="keyword" ${e.manageWbFilter==="keyword"?"selected":""}>关键词绿灯</option>
            <option value="enabled" ${e.manageWbFilter==="enabled"?"selected":""}>仅已启用</option>
          </select>
        </div>

        <div class="st-ps-subbar st-ps-wrap-tabs-row">
          <label class="st-ps-inline-opt-label" title="拖动或输入 #行号 调位置时，自动按 10, 20, 30… 重算 Order；关闭后调行号仅改酒馆「自定义」排序 displayIndex">
            <input type="checkbox" class="st-ps-cb" ${e.wbAutoSyncOrderOnMove?"checked":""} data-change="toggle-wb-auto-sync-order" />
            <span>移位同步Order</span>
          </label>
          <button type="button" class="st-ps-picker-tab ${e.wbOrderSortDir==="asc"?"is-active":""}" data-action="sort-wb-by-order" data-dir="asc" title="按 Order 从小到大排（AI 从上到下真实阅读顺序）">Order ↗</button>
          <button type="button" class="st-ps-picker-tab ${e.wbOrderSortDir==="desc"?"is-active":""}" data-action="sort-wb-by-order" data-dir="desc" title="按 Order 从大到小排">Order ↘</button>
          <button type="button" class="st-ps-text-act" data-action="renumber-wb-orders" title="将当前从上到下顺序重新编号为 10, 20, 30…">一键顺排Order</button>
          <span class="st-ps-subbar-spacer"></span>
          <button type="button" class="st-ps-text-act" data-action="manage-select-all-visible">全选</button>
        </div>

        ${u}
      </div>

      <div class="st-ps-list" data-scroll-id="manage-list">
        ${b}
      </div>

      <div class="st-ps-footer">
        <div class="st-ps-footer-single">
          <span class="st-ps-muted st-ps-desktop-only-inline">提示：保存自动同步酒馆「自定义排序」与实际 Order 顺序，不分页可整本自由拖拽或输行号秒跳</span>
          <input type="text" class="text_pole st-ps-save-input" value="${_(e.wbNewName)}" placeholder="${n?"新建世界书名…":"另存新世界书名…"}" data-input="wb-new-name" />
          <button type="button" class="menu_button interactable st-ps-compact-btn" data-action="download-stitched-wb" ${a?"":"disabled"}>导出</button>
          ${n?"":`<button type="button" class="menu_button interactable st-ps-compact-btn st-ps-saveas-btn" data-action="execute-wb-stitch" data-save-mode="save_as" ${y?"":"disabled"}>另存</button>`}
          <button type="button" class="menu_button interactable st-ps-btn-accent st-ps-save-btn" data-action="execute-wb-stitch" data-save-mode="${n?"save_as":"overwrite"}" ${y?"":"disabled"}>
            <span>${n?"保存新世界书":"保存世界书"}</span>
          </button>
        </div>
      </div>
    </div>
  `}function x(){const a=document.getElementById("stm_ps_workbench_modal");if(!a)return;const n=new Map;a.querySelectorAll("[data-scroll-id]").forEach(u=>{n.set(u.getAttribute("data-scroll-id"),u.scrollTop)}),Et();const r=e.workspaceView==="manage",s=re()?$e().length+(z()?Pe().length+Te().length:0):Se().length;let i="",t="",o="";r?o=Er():e.mode==="preset"?(i=Ds(),t=Os({fromWorldbookConvert:!1})):e.mode==="worldbook"?(i=Ms(),t=js({fromPresetConvert:!1})):e.convertDir==="preset_to_wb"?(i=Ds(),t=js({fromPresetConvert:!0})):(i=Ms(),t=Os({fromWorldbookConvert:!0}));const d="",c=z()?(e.presetDraft?.stagedMeta?.size||0)+(e.presetDraft?.stagedRegexMeta?.size||0)+(e.presetDraft?.stagedScriptMeta?.size||0):e.wbDraft?.stagedMeta?.size||0,p=re(),l=z(),g=r?e.manageDomain==="preset"?"单独管理预设":"单独管理世界书":`${p?"预设":"世界书"} → ${l?"预设":"世界书"}`;if(a.innerHTML=`
    <div class="st-ps-backdrop" data-action="backdrop-close">
      <div class="st-ps-window" role="dialog" aria-modal="true" aria-label="预设与世界书缝合管理">
        <div class="st-ps-header">
          <div class="st-ps-title">
            <i class="fa-solid fa-scissors"></i>
            <span>预设与世界书缝合管理</span>
            <span class="st-ps-ver">v${Vs}</span>
            <span class="st-ps-auto-mode-badge">${N(g)}</span>
          </div>

          <div class="st-ps-header-center">
            <div class="st-ps-nav">
              <button type="button" class="st-ps-nav-btn ${r?"":"is-active"}" data-action="set-workspace-view" data-view="stitch">双栏缝合</button>
              <button type="button" class="st-ps-nav-btn ${r?"is-active":""}" data-action="set-workspace-view" data-view="manage">单独排序管理</button>
            </div>
          </div>

          <div class="st-ps-header-right">
            <button type="button" class="menu_button interactable st-ps-head-refresh-btn" data-action="refresh-host-lists" title="从酒馆重新同步最新预设与世界书条目">
              <i class="fa-solid fa-rotate"></i>
              <span>刷新</span>
            </button>
            <button type="button" class="menu_button interactable st-ps-head-icon" data-action="close-workbench" title="关闭">
              <i class="fa-solid fa-xmark"></i>
            </button>
          </div>
        </div>

        ${d}

        ${r?`<div class="st-ps-manage-wrap">${o}</div>`:`
              <div class="st-ps-mobile-stitch-subhead">
                <div class="st-ps-mobile-pair-bar">
                  ${me("source",{compactMobile:!0})}
                  <span class="st-ps-pair-arrow">→</span>
                  ${me("target",{compactMobile:!0})}
                </div>
              </div>
              <div class="st-ps-mobile-tabs">
                <button type="button" class="st-ps-mob-tab ${e.mobilePane==="left"?"is-active":""}" data-action="set-mobile-pane" data-pane="left">
                  ① 挑 A 的条目${s?` (已选 ${s})`:""}
                </button>
                <button type="button" class="st-ps-mob-tab ${e.mobilePane==="right"?"is-active":""}" data-action="set-mobile-pane" data-pane="right">
                  ② 排 B 的位置与保存${c?` (+${c})`:""}
                </button>
              </div>
              <div class="st-ps-body" data-mobile-pane="${_(e.mobilePane)}">
                <div class="st-ps-col st-ps-col-left">${i}</div>
                <div class="st-ps-col st-ps-col-right">${t}</div>
              </div>
            `}

        ${Br()}
        ${Rr()}

        <input id="stm_ps_hidden_file_input" type="file" accept=".json,.png,application/json,image/png" multiple hidden />
      </div>
    </div>
  `,a.querySelectorAll("[data-scroll-id]").forEach(u=>{const m=u.getAttribute("data-scroll-id");n.has(m)&&(u.scrollTop=n.get(m))}),e.pendingScrollToInserted){e.pendingScrollToInserted=!1;const u=r?'[data-scroll-id="manage-list"]':z()?'[data-scroll-id="right-preset"]':'[data-scroll-id="right-wb"]',m=a.querySelector(u),w=m?.querySelector(".is-just-inserted");if(m&&w){const v=m.getBoundingClientRect(),b=w.getBoundingClientRect(),y=b.top-v.top-Math.max(24,(v.height-b.height)/2);m.scrollTop=Math.max(0,m.scrollTop+y)}}}async function xe(a=null){if(a==="manage"||a==="manage_preset")e.workspaceView="manage",e.manageDomain="preset";else if(a==="manage_wb")e.workspaceView="manage",e.manageDomain="worldbook";else if(a&&["preset","worldbook","convert"].includes(a))e.workspaceView="stitch",e.mode=a;else if(!e.modalOpen){const r=ne().lastWorkspaceView;(r==="manage"||r==="stitch")&&(e.workspaceView=r)}e.modalOpen=!0;let n=document.getElementById("stm_ps_workbench_modal");n||(n=document.createElement("div"),n.id="stm_ps_workbench_modal",n.className="st-ps-modal-root",Rs(n),document.body.appendChild(n)),n.hidden=!1,le()&&e.loadedHostPresets.clear(),vt(),Et(),e.presetDraft?.dirty?Ee():L(!0),x(),await G({forceRefreshWorldbooks:!1}),e.presetDraft?.dirty?Ee():L(!0),e.wbDraft?.dirty?Ne():U(!0),x()}function gt(){e.pointerDrag&&(e.pointerDrag.rafId&&cancelAnimationFrame(e.pointerDrag.rafId),e.pointerDrag.ghostEl?.remove?.(),e.pointerDrag=null)}function Jt(){gt(),e.modalOpen=!1;const a=document.getElementById("stm_ps_workbench_modal");a&&(a.hidden=!0,a.innerHTML="")}async function Ur(a,n){if(!a||a.length===0)return;let r="",s="",i=0;for(const o of Array.from(a))try{const d=String(o.name||"").toLowerCase().endsWith(".png")||String(o.type||"").toLowerCase()==="image/png"?Tr(await o.arrayBuffer()):await o.text(),c=Dr(o.name,d),p=`ext_${Date.now().toString(36)}_${Math.random().toString(36).slice(2,6)}`;e.externalFiles.set(p,{id:p,fileName:o.name,...c}),i+=1,c.kind==="preset"&&(r=p),c.kind==="worldbook"&&(s=p)}catch(d){C("error",`解析「${o.name}」失败：${d?.message||d}`)}if(i===0)return;const t=z()?"preset":"worldbook";r&&(n==="preset"||!s)?(e.presetSourceType="external",e.presetSourceKey=r,e.presetSourceFilter="custom",e.selectedPresetItemIds.clear(),e.selectedPresetRegexIds.clear(),e.selectedPresetScriptIds.clear(),X("preset",t)):s&&(e.wbSourceType="external",e.wbSourceKey=s,e.selectedWbItemUids.clear(),X("worldbook",t)),await G(),x()}function Yt(a,n,r,s="unwrap"){if(!Array.isArray(a)||a.length===0||!n)return{finalModules:a||[],unwrappedCount:0,bundledChainCount:0};const i=E(n),t=It(a,i,r);if(t.isolatedWrapperItems.length===0)return{finalModules:a,unwrappedCount:0,bundledChainCount:0};if(s==="unwrap"){const o=new Set(t.isolatedWrapperItems.map(c=>c.item?.identifier||c.identifier));let d=0;return{finalModules:a.map(c=>o.has(c.identifier)?(d+=1,{...c,content:bs(c.content)}):c),unwrappedCount:d,bundledChainCount:0}}if(s==="bundle_chain"&&t.companionChainItems.length>0){const o=new Set(a.map(c=>c.identifier));for(const c of t.companionChainItems)o.add(c.identifier);const d=i.filter(c=>!c.isPureMarker&&o.has(c.identifier));return{finalModules:d.length>0?d:a,unwrappedCount:0,bundledChainCount:t.companionChainItems.length}}return{finalModules:a,unwrappedCount:0,bundledChainCount:0}}function Xt({fromWorldbook:a=!1}={}){L(!1);const n=a?null:F(),r=a?Is(Se(),{positionMode:e.convToPresetPositionMode,customDepth:e.convToPresetDepth}):$e(),{finalModules:s}=a?{finalModules:r}:Yt(r,n,e.presetDraft?.data,e.insertPickerMacroMode||"unwrap"),i=a?[]:Pe(),t=a?[]:Te();if(s.length===0&&i.length===0&&t.length===0)return 0;const o=a?ze()||"世界书互转":fe()||"外部预设",d=s.length>0?ws(s,{sourceName:o,sourceKind:a?"worldbook_convert":"preset",groupNameMap:a?null:Dt(n),syncPromptGroups:!!(!a&&e.insertPickerSyncPromptGroups)}):[],c=i.length>0?it(i,{sourceName:o,sourceKind:"preset_regex"}):[],p=t.length>0?ot(t,{sourceName:o,sourceKind:"preset_script",sourceVariables:Le(n),syncVariables:e.insertPickerSyncScriptVars}):[];return e.justInsertedPresetIds=new Set(d),de(d),e.justInsertedRegexIds=new Set(c),e.justInsertedScriptIds=new Set(p),e.pendingScrollToInserted=d.length+c.length+p.length>0,e.mobilePane="right",a?e.selectedWbItemUids.clear():(e.selectedPresetItemIds.clear(),e.selectedPresetRegexIds.clear(),e.selectedPresetScriptIds.clear()),d.length+c.length+p.length}function Zt({fromPreset:a=!1}={}){const n=a?Ct($e(),{triggerMode:e.convToWbTriggerMode,defaultKeyword:e.convToWbDefaultKey,positionMode:e.convToWbPositionMode,customDepth:e.convToWbDepth}):Se();if(n.length===0)return{count:0,skippedCount:0,overwrittenCount:0};const r=a?`${fe()||"预设"} (预设转入)`:ze()||"外部世界书",s=ks(n,{sourceName:r,sourceKind:a?"preset_convert":"worldbook"});return e.justInsertedWbUids=new Set(s.createdUids),e.pendingScrollToInserted=s.createdUids.length>0,e.mobilePane="right",a?e.selectedPresetItemIds.clear():e.selectedWbItemUids.clear(),{count:s.createdUids.length,skippedCount:s.skippedCount,overwrittenCount:s.overwrittenCount}}function ft(a){e.insertPickerPending=a;const n=ut(),r=re()&&z()&&a?.mode==="checked",s=r?Pe():[],i=r?Te():[];if(n.length===0&&(s.length>0||i.length>0)){e.insertPickerPending=null;const o=F(),d=fe()||"外部预设",c=s.length>0?it(s,{sourceName:d,sourceKind:"preset_regex"}):[],p=i.length>0?ot(i,{sourceName:d,sourceKind:"preset_script",sourceVariables:Le(o),syncVariables:e.insertPickerSyncScriptVars}):[];e.selectedPresetRegexIds.clear(),e.selectedPresetScriptIds.clear(),e.justInsertedPresetIds.clear(),e.justInsertedRegexIds=new Set(c),e.justInsertedScriptIds=new Set(p),e.mobilePane="right",e.pendingScrollToInserted=c.length+p.length>0,x();const l=[];c.length>0&&l.push(`${c.length} 条预设正则`),p.length>0&&l.push(`${p.length} 条预设脚本`),l.length>0&&C("success",`已将 ${l.join("、")} 放进 B`);return}if(n.length===0){e.insertPickerPending=null,C("warning","请先勾选要放进 B 的条目、预设正则或预设脚本");return}if(!z()&&(U(!1),(e.wbDraft?Y(e.wbDraft.data,e.wbDraft.uidOrder):[]).length===0)){Ws("__BOTTOM__","after");return}e.insertPickerOpen=!0,e.insertPickerSearch="",e.insertPickerMacroMode="unwrap";const t=Ts(n);e.insertPickerSelectedRegexIds=new Set(t.map(o=>o.id)),e.insertPickerSelectedScriptIds=new Set(re()&&z()?Te().map(o=>o.id):[]),x(),document.getElementById("stm_ps_workbench_modal")?.querySelector('[data-input="insert-pos-picker-search"]')?.focus()}function Ws(a,n){const r=ut();if(r.length===0){e.insertPickerOpen=!1,e.insertPickerPending=null,x();return}const s=re(),i=z(),t=e.insertPickerPending?.mode||"checked";let o="",d=0,c=0,p=0,l=0;if(i){L(!1);const g=s?F():null,u=(e.presetDraft?E(e.presetDraft.data).filter(f=>f.inOrder):[]).find(f=>f.identifier===a);a==="__TOP__"?o="列表最顶部":a==="__BOTTOM__"?o="列表最末尾":o=`在「${u?u.slotLabel||u.name:a}」${n==="before"?"之前":"之后"}`,e.presetAnchorTargetId=a||"chatHistory",e.presetAnchorPos=n==="after"?"after":"before";let m=[];if(s){const f=Yt(r,g,e.presetDraft?.data,e.insertPickerMacroMode||"unwrap");m=f.finalModules,l=f.unwrappedCount}else m=Is(r,{positionMode:e.convToPresetPositionMode,customDepth:e.convToPresetDepth});const w=s?fe()||"外部预设":ze()||"世界书互转",v=ws(m,{sourceName:w,sourceKind:s?"preset":"worldbook_convert",groupNameMap:s?Dt(g):null,syncPromptGroups:!!(s&&e.insertPickerSyncPromptGroups)});d=v.length,e.justInsertedPresetIds=new Set(v),de(v);const b=(s?ie(g):[]).filter(f=>e.insertPickerSelectedRegexIds.has(f.id));if(b.length>0){const f=it(b,{sourceName:w,sourceKind:"preset_regex"});c=f.length,e.justInsertedRegexIds=new Set(f)}else e.justInsertedRegexIds.clear();const y=(s?oe(g):[]).filter(f=>e.insertPickerSelectedScriptIds.has(f.id));if(y.length>0){const f=ot(y,{sourceName:w,sourceKind:"preset_script",sourceVariables:Le(g),syncVariables:e.insertPickerSyncScriptVars});p=f.length,e.justInsertedScriptIds=new Set(f)}else e.justInsertedScriptIds.clear()}else{U(!1);const g=e.wbDraft?Y(e.wbDraft.data,e.wbDraft.uidOrder):[];if(g.length===0)o="空白世界书起始处",e.wbAnchorTargetUid="__BOTTOM__",e.wbAnchorPos="after";else if(a==="__TOP__")o="列表最顶部",e.wbAnchorTargetUid="__TOP__",e.wbAnchorPos="before";else if(a==="__BOTTOM__")o="列表最末尾",e.wbAnchorTargetUid="__BOTTOM__",e.wbAnchorPos="after";else{const y=Number(a),f=g.find(A=>A.uid===y);o=`在「${f?f.title:`#${a}`}」${n==="before"?"之前":"之后"}`,e.wbAnchorTargetUid=Number.isInteger(y)?y:"__BOTTOM__",e.wbAnchorPos=n==="before"?"before":"after"}const u=s?F():null,m=s?Yt(r,u,null,"unwrap").finalModules:r,w=s?Ct(m,{triggerMode:e.convToWbTriggerMode,defaultKeyword:e.convToWbDefaultKey,positionMode:e.convToWbPositionMode,customDepth:e.convToWbDepth}):m,v=s?`${fe()||"预设"} (预设转入)`:ze()||"外部世界书",b=ks(w,{sourceName:v,sourceKind:s?"preset_convert":"worldbook"});d=b.createdUids.length,e.justInsertedWbUids=new Set(b.createdUids)}if(t==="checked")if(s){e.selectedPresetItemIds.clear();for(const g of e.insertPickerSelectedRegexIds)e.selectedPresetRegexIds.delete(g);for(const g of e.insertPickerSelectedScriptIds)e.selectedPresetScriptIds.delete(g)}else e.selectedWbItemUids.clear();else if(t==="single")s&&e.insertPickerPending?.itemId?e.selectedPresetItemIds.delete(e.insertPickerPending.itemId):!s&&Number.isInteger(e.insertPickerPending?.uid)&&e.selectedWbItemUids.delete(e.insertPickerPending.uid);else if(t==="group"&&Array.isArray(e.insertPickerPending?.itemIds))for(const g of e.insertPickerPending.itemIds)e.selectedPresetItemIds.delete(g);if(e.insertPickerOpen=!1,e.insertPickerPending=null,e.mobilePane="right",e.pendingScrollToInserted=d+c+p>0,x(),d>0||c>0||p>0){const g=[];l>0&&g.push(`已自动剥壳 ${l} 条`),c>0&&g.push(`含 ${c} 条预设正则`),p>0&&g.push(`含 ${p} 条预设脚本`);const u=g.length>0?`，${g.join("、")}`:"";C("success",`已放进 B：${o}（共 ${d} 项${u}）`)}}function Cs(a,n){if(!a)return H(k(n.data));const r=H(k(a)),s=new Map((n.baseSnapshot?.prompts||[]).map($=>[String($?.identifier||""),$])),i=new Map((r.prompts||[]).map($=>[String($?.identifier||""),$])),t=new Set,o=(n.data?.prompts||[]).map($=>{const I=String($?.identifier||"");if(I&&t.add(I),n.stagedMeta?.has(I))return k($);const P=s.get(I),T=i.get(I);return P&&T&&JSON.stringify($)===JSON.stringify(P)?k(T):k($)});for(const[$,I]of i.entries())$&&!t.has($)&&!s.has($)&&o.push(k(I));r.prompts=o;const d=se(n.baseSnapshot)||[],c=se(n.data)||[],p=se(r)||[],l=new Map(d.map($=>[String($?.identifier||""),!!$?.enabled])),g=new Map(c.map($=>[String($?.identifier||""),!!$?.enabled])),u=new Map(p.map($=>[String($?.identifier||""),!!$?.enabled])),m=($,I)=>{if(!$)return!!I;if(n.stagedMeta?.has($))return g.has($)?g.get($):!!I;const P=l.has($),T=g.has($);return P&&T&&g.get($)!==l.get($)?g.get($):u.has($)?u.get($):T?g.get($):!!I},w=k(n.data?.prompt_order||r.prompt_order||[]);for(const $ of w)Array.isArray($?.order)&&($.order=$.order.map(I=>{const P=String(I?.identifier||"");return{...I,enabled:m(P,I?.enabled)}}));r.prompt_order=w;const v=new Map((n.baseSnapshot?.extensions?.regex_scripts||[]).map($=>[String($?.id||""),$])),b=new Map((r.extensions?.regex_scripts||[]).map($=>[String($?.id||""),$])),y=n.data?.extensions?.regex_scripts;let f=[];if(Array.isArray(y)){const $=new Set;f=y.map(I=>{const P=String(I?.id||"");if(P&&$.add(P),n.stagedRegexMeta?.has(P))return k(I);const T=v.get(P),M=b.get(P);return T&&M&&JSON.stringify(I)===JSON.stringify(T)?k(M):k(I)});for(const[I,P]of b.entries())I&&!$.has(I)&&!v.has(I)&&f.push(k(P))}else f=k(r.extensions?.regex_scripts||[]);const A={...r.extensions||{},...n.data?.extensions||{},regex_scripts:f};if(n.data?.extensions&&!Object.hasOwn(n.data.extensions,"tavern_helper"))n.baseSnapshot?.extensions&&Object.hasOwn(n.baseSnapshot.extensions,"tavern_helper")?delete A.tavern_helper:r.extensions?.tavern_helper!==void 0?A.tavern_helper=k(r.extensions.tavern_helper):delete A.tavern_helper;else if(n.data?.extensions?.tavern_helper!==void 0){const $=q(n.baseSnapshot),I=q(n.data),P=q(r),T=new Map(($.scripts||[]).map(K=>[String(K?.id||""),K])),M=new Map((P.scripts||[]).map(K=>[String(K?.id||""),K])),h=new Set,B=(I.scripts||[]).map(K=>{const D=String(K?.id||"");if(D&&h.add(D),n.stagedScriptMeta?.has(D))return k(K);const j=T.get(D),O=M.get(D);return j&&O&&JSON.stringify(K)===JSON.stringify(j)?k(O):k(K)});for(const[K,D]of M.entries())K&&!h.has(K)&&!T.has(K)&&B.push(k(D));const W={...k(I.variables||{}),...k(P.variables||{})};for(const[K,D]of Object.entries(I.variables||{})){const j=$.variables?.[K];(j===void 0||JSON.stringify(D)!==JSON.stringify(j))&&(W[K]=k(D))}ge(A,{scripts:B,variables:W,baseContainer:P.present?P:I})}return n.data?.extensions&&!Object.hasOwn(n.data.extensions,"baibaiToolkit")?n.baseSnapshot?.extensions&&Object.hasOwn(n.baseSnapshot.extensions,"baibaiToolkit")&&delete A.baibaiToolkit:n.data?.extensions?.baibaiToolkit!==void 0&&(A.baibaiToolkit=k(n.data.extensions.baibaiToolkit)),n.data?.extensions?.luker!==void 0&&(A.luker=k(n.data.extensions.luker)),r.extensions=A,H(r)}async function Bs(a,n){const r=String(a||"").trim();if(!r)return null;vt();const s=Xe(r);if(s)return k(s);const i=await _t(r,{forceBackendRefresh:!0});return i?k(i):be(r)||(n?.baseSnapshot?k(n.baseSnapshot):null)}async function mt({fromWorldbook:a=!1,downloadOnly:n=!1,explicitSaveMode:r=""}={}){if(L(!1),!e.presetDraft){C("error","未找到可用的目标预设底板");return}const s=e.workspaceView==="manage"?0:Xt({fromWorldbook:a});if(!n&&!e.presetDraft.dirty&&s===0){C("warning",e.workspaceView==="manage"?"当前预设暂无改动，请先调整顺序、开关或内容后再保存":"请先从左侧勾选或插入条目，或在右侧调整顺序后再保存");return}const i=r||e.presetSaveMode||"overwrite",t=e.presetTargetName,o=i==="save_as"?Ye(e.presetNewName,`${t}_缝合`):t;if(n){const d=await Bs(t,e.presetDraft)||e.presetDraft.baseSnapshot,c=Cs(d,e.presetDraft);Je(`${o}.json`,c),x();return}try{const d=await Bs(t,e.presetDraft);i==="save_as"&&d&&t&&t.toLowerCase()!==o.toLowerCase()&&await $t(t,d,{switchActive:!1,silentDiskAndMemoryOnly:!0});const c=Cs(d,e.presetDraft),p=await $t(o,c,{switchActive:e.presetSwitchActiveAfterSave});(e.presetDraft.stagedMeta.size>0||e.presetDraft.stagedRegexMeta&&e.presetDraft.stagedRegexMeta.size>0||e.presetDraft.stagedScriptMeta&&e.presetDraft.stagedScriptMeta.size>0)&&Mr({basePresetName:t,savedPresetName:p,stagedMeta:e.presetDraft.stagedMeta,stagedRegexMeta:e.presetDraft.stagedRegexMeta,stagedScriptMeta:e.presetDraft.stagedScriptMeta,finalPresetData:c}),e.presetTargetName=p,e.presetNewNameDirty=!1,e.justInsertedPresetIds.clear(),e.justInsertedRegexIds.clear(),e.justInsertedScriptIds.clear(),L(!0),C("success",i==="save_as"?`已保留原预设「${t}」全部设置，并另存为「${p}」`:`已保存「${p}」（原有条目开关与预设设置均完整保留）`),x()}catch(d){C("error",`保存预设失败：${d?.message||d}`)}}async function ht({fromPreset:a=!1,downloadOnly:n=!1,explicitSaveMode:r=""}={}){if(U(!1),!e.wbDraft)return;const s=e.workspaceView==="manage"?{count:0}:Zt({fromPreset:a});if(!n&&!e.wbDraft.dirty&&s.count===0){C("warning",e.workspaceView==="manage"?"当前世界书暂无改动，请先调整顺序、Order 权重或内容后再保存":"请先从左侧勾选或插入条目，或在右侧调整后再保存");return}const i=e.wbTargetName==="__NEW_BLANK__",t=r||e.wbSaveMode||"overwrite",o=i||t==="save_as",d=o?Ye(e.wbNewName,"缝合世界书"):e.wbTargetName;if(!i&&e.wbTargetName)try{await Ke(e.wbTargetName,{forceRefresh:!0}),Ne()}catch{}Fe();const c=ee(k(e.wbDraft.data));if(n){Je(`${d}.json`,c),x();return}try{const p=e.wbTargetName;e.wbDraft.stagedMeta.size>0&&jr({baseBookName:p,savedBookName:d,stagedMeta:e.wbDraft.stagedMeta,finalWorldData:c});const l=await cs(d,c);e.wbTargetName=l,e.wbNewNameDirty=!1,e.justInsertedWbUids.clear(),U(!0),C("success",o?`已另存为新世界书「${l}」`:`已保存到世界书「${l}」（可随时在上方点「拆回」撤回）`),x()}catch(p){C("error",`保存世界书失败：${p?.message||p}`)}}async function Fr(a){const n=e.presetTargetName,r=Bt(n).find(o=>o.batchId===a);if(!r)return;const s=be(n)||e.presetDraft?.data;if(!s)return;const{nextPreset:i,removedCount:t}=$r(s,r.itemIds,r.regexIds||[],r.scriptIds||[],r.addedVarKeys||[]);try{const o=ue()===n;if(await $t(n,i,{switchActive:o}),e.loadedHostPresets.set(n,k(i)),Or(n,a),e.presetDraft&&e.presetDraft.baseName===n){for(const c of r.itemIds||[])at(c),e.justInsertedPresetIds.delete(c);for(const c of r.regexIds||[])nt(c),e.justInsertedRegexIds.delete(c);for(const c of r.scriptIds||[])dt(c),e.justInsertedScriptIds.delete(c);e.presetDraft.dirty=e.presetDraft.stagedMeta.size>0||(e.presetDraft.stagedRegexMeta?.size||0)>0||(e.presetDraft.stagedScriptMeta?.size||0)>0}else L(!0);const d=(r.itemIds?.length||0)+(r.regexIds?.length||0)+(r.scriptIds?.length||0);C("success",`已从「${n}」拆回 ${t||d} 项`),x()}catch(o){C("error",`拆回失败：${o?.message||o}`)}}async function Gr(a){const n=e.wbTargetName;if(!n||n==="__NEW_BLANK__")return;const r=Kt(n).find(s=>s.batchId===a);if(r)try{const s=await Ke(n,{forceRefresh:!1})||e.wbDraft?.data,{nextWorld:i,removedCount:t}=Nr(s,r.uids,a);if(await cs(n,i),e.loadedHostWorldbooks.set(n,k(i)),Wr(n,a),e.wbDraft&&e.wbDraft.baseName===n){for(const o of r.uids||[])pt(o),e.justInsertedWbUids.delete(Number(o));e.wbDraft.dirty=e.wbDraft.stagedMeta.size>0}else U(!0);C("success",`已从「${n}」拆回 ${t||r.uids.length} 条设定`),x()}catch(s){C("error",`拆回失败：${s?.message||s}`)}}function Ks(a){if(!a)return;const n=a.getAttribute("data-row-jump-kind"),r=String(a.value??"").trim(),s=Number(r);if(!r||!Number.isFinite(s)){x();return}const i=Math.max(1,Math.trunc(s));if(n==="preset"){const t=a.getAttribute("data-item-id");if(!t||!e.presetDraft)return;const o=E(e.presetDraft.data).filter(p=>p.inOrder),d=o.findIndex(p=>p.identifier===t),c=Math.min(Math.max(1,o.length),i);if(d<0||d+1===c){a.value=String(d>=0?d+1:1);return}Ot([t],c),e.justInsertedPresetIds=new Set([t]),de([t]),e.pendingScrollToInserted=!0,x(),C("success",`已移至第 ${c} 行`);return}if(n==="wb"){const t=Number(a.getAttribute("data-uid"));if(!Number.isInteger(t)||!e.wbDraft)return;const o=e.wbDraft.uidOrder.length,d=e.wbDraft.uidOrder.indexOf(t),c=Math.min(Math.max(1,o),i);if(d<0||d+1===c){a.value=String(d>=0?d+1:1);return}Wt([t],c),e.justInsertedWbUids=new Set([t]),e.pendingScrollToInserted=!0,x(),C("success",`已移至第 ${c} 行`)}}function Ls(a){if(!a||!e.wbDraft)return;const n=Number(a.getAttribute("data-order-uid"));if(!Number.isInteger(n))return;const r=e.wbDraft.data?.entries?.[String(n)];if(!r)return;const s=String(a.value??"").trim(),i=Number(s);if(!s||!Number.isFinite(i)){a.value=String(r.order??100);return}const t=Math.trunc(i);if(Number(r.order)===t){a.value=String(t);return}kr(n,t,{resortList:!0}),e.justInsertedWbUids=new Set([n]),e.pendingScrollToInserted=!0,x(),C("info",`已将 Order 设为 ${t} 并自动按顺序归位`)}function Qt(a){if(e.manageDomain==="preset"){if(L(!1),!e.presetDraft||e.manageSelectedPresetIds.size===0)return;const i=E(e.presetDraft.data).filter(d=>d.inOrder).filter(d=>e.manageSelectedPresetIds.has(d.identifier)).map(d=>d.identifier);if(i.length===0)return;const t=Ot(i,a);e.justInsertedPresetIds=new Set(t),de(t),e.pendingScrollToInserted=t.length>0,x();const o=E(e.presetDraft.data).filter(d=>d.inOrder).findIndex(d=>d.identifier===t[0])+1;C("success",`已将 ${t.length} 项批量移至第 ${o} 行起`);return}if(U(!1),!e.wbDraft||e.manageSelectedWbUids.size===0)return;const n=e.wbDraft.uidOrder.filter(i=>e.manageSelectedWbUids.has(i));if(n.length===0)return;const r=Wt(n,a);e.justInsertedWbUids=new Set(r),e.pendingScrollToInserted=r.length>0,x();const s=e.wbDraft.uidOrder.indexOf(r[0])+1;C("success",`已将 ${r.length} 条世界书批量移至第 ${s} 行起`)}function zr(a){const n=()=>{a.querySelectorAll(".is-drop-before, .is-drop-after, .is-dragging").forEach(t=>t.classList.remove("is-drop-before","is-drop-after","is-dragging"))},r=(t,o,d)=>{if(!t)return;const c=a.getBoundingClientRect(),p=Math.round(o-c.left+14),l=Math.round(d-c.top-14);t.style.transform=`translate3d(${p}px, ${l}px, 0)`},s=(t,o)=>{const d=e.pointerDrag;if(!d)return;r(d.ghostEl,t,o),a.querySelectorAll(".is-drop-before, .is-drop-after").forEach(m=>m.classList.remove("is-drop-before","is-drop-after")),d.dropTargetId=null;const c=document.elementFromPoint(t,o);if(!c)return;const p=c.closest(`[data-drag-kind="${d.kind}"]`);if(!p||d.scrollEl&&!d.scrollEl.contains(p))return;const l=d.kind==="preset"?p.getAttribute("data-target-preset-id"):Number(p.getAttribute("data-target-wb-uid"));if(d.movingSet.has(l))return;const g=p.getBoundingClientRect(),u=o>g.top+g.height/2;p.classList.toggle("is-drop-before",!u),p.classList.toggle("is-drop-after",u),d.dropTargetId=l,d.dropPos=u?"after":"before"};a.addEventListener("pointerdown",t=>{const o=t.target.closest(".st-ps-drag-handle");if(!o||t.pointerType==="mouse"&&t.button!==0)return;const d=o.closest("[data-drag-kind]");if(!d)return;const c=d.getAttribute("data-drag-kind"),p=c==="preset"?d.getAttribute("data-target-preset-id"):Number(d.getAttribute("data-target-wb-uid"));if(p===null||p===""||Number.isNaN(p))return;t.preventDefault(),t.stopPropagation(),gt();let l=[p];e.workspaceView==="manage"&&(c==="preset"&&e.manageSelectedPresetIds.has(p)&&e.manageSelectedPresetIds.size>1?l=E(e.presetDraft?.data).filter(y=>y.inOrder).filter(y=>e.manageSelectedPresetIds.has(y.identifier)).map(y=>y.identifier):c==="wb"&&e.manageSelectedWbUids.has(p)&&e.manageSelectedWbUids.size>1&&(l=(e.wbDraft?.uidOrder||[]).filter(y=>e.manageSelectedWbUids.has(y))));const g=new Set(l),u=d.closest(".st-ps-list"),m=d.querySelector(".st-ps-row-title")?.textContent?.trim()||String(p),w=document.createElement("div");w.className="st-ps-drag-ghost",w.textContent=l.length>1?`拖动已选 ${l.length} 项`:`拖动：${m.slice(0,26)}`,r(w,t.clientX,t.clientY),a.appendChild(w),a.querySelectorAll(`[data-drag-kind="${c}"]`).forEach(y=>{const f=c==="preset"?y.getAttribute("data-target-preset-id"):Number(y.getAttribute("data-target-wb-uid"));g.has(f)&&y.classList.add("is-dragging")});try{o.setPointerCapture(t.pointerId)}catch{}const v={kind:c,movingIds:l,movingSet:g,scrollEl:u,ghostEl:w,pointerId:t.pointerId,clientX:t.clientX,clientY:t.clientY,dropTargetId:null,dropPos:"before",rafId:0};e.pointerDrag=v;const b=()=>{if(e.pointerDrag===v){if(v.scrollEl){const y=v.scrollEl.getBoundingClientRect(),f=48;if(v.clientY<y.top+f){const A=Math.min(1,(y.top+f-v.clientY)/f);v.scrollEl.scrollTop-=Math.ceil(3+A*11),s(v.clientX,v.clientY)}else if(v.clientY>y.bottom-f){const A=Math.min(1,(v.clientY-(y.bottom-f))/f);v.scrollEl.scrollTop+=Math.ceil(3+A*11),s(v.clientX,v.clientY)}}v.rafId=requestAnimationFrame(b)}};v.rafId=requestAnimationFrame(b)}),a.addEventListener("pointermove",t=>{const o=e.pointerDrag;!o||t.pointerId!==o.pointerId||(t.preventDefault(),o.clientX=t.clientX,o.clientY=t.clientY,s(t.clientX,t.clientY))});const i=(t,o)=>{const d=e.pointerDrag;if(!d||t.pointerId!==d.pointerId)return;const{kind:c,movingIds:p,dropTargetId:l,dropPos:g}=d;if(gt(),n(),o&&l!==null&&l!==void 0)if(c==="preset"){const u=br(p,l,g);u.length>0&&(e.justInsertedPresetIds=new Set(u),de(u),x())}else{const u=xr(p,l,g);u.length>0&&(e.justInsertedWbUids=new Set(u),x())}};a.addEventListener("pointerup",t=>i(t,!0)),a.addEventListener("pointercancel",t=>i(t,!1))}function Rs(a){zr(a),a.addEventListener("keydown",r=>{if(r.key!=="Enter")return;const s=r.target;if(s.hasAttribute?.("data-row-jump-kind")){r.preventDefault(),r.stopPropagation(),Ks(s),s.isConnected&&s.blur();return}if(s.hasAttribute?.("data-order-uid")){r.preventDefault(),r.stopPropagation(),Ls(s),s.isConnected&&s.blur();return}s.getAttribute?.("data-input")==="manage-batch-target-row"&&(r.preventDefault(),r.stopPropagation(),Qt(Number(s.value)||1))}),a.addEventListener("focusin",r=>{const s=r.target;if(s.classList?.contains("st-ps-idx-input")||s.classList?.contains("st-ps-order-input"))try{s.select()}catch{}}),a.addEventListener("click",async r=>{if(r.target.closest(".st-ps-idx-input, .st-ps-order-input, .st-ps-order-chip, .st-ps-drag-handle")){r.stopPropagation();return}const s=r.target.closest("[data-action]");if(!s)return;const i=s.getAttribute("data-action");if(i){if(i==="set-workspace-view"){const t=s.getAttribute("data-view")==="manage"?"manage":"stitch";if(e.workspaceView!==t){t==="manage"&&(e.manageDomain=e.mode==="worldbook"||e.mode==="convert"&&e.convertDir==="preset_to_wb"?"worldbook":"preset"),e.workspaceView=t;const o=ne();o.lastWorkspaceView=t,je(),await G({forceRefreshWorldbooks:!1}),e.presetDraft?.dirty?Ee():L(!0),e.wbDraft?.dirty?Ne():U(!0),x()}return}if(i==="set-manage-domain"){const t=s.getAttribute("data-domain")==="worldbook"?"worldbook":"preset";e.manageDomain!==t&&(e.manageDomain=t,await G({forceRefreshWorldbooks:!1}),t==="preset"?e.presetDraft?.dirty?Ee():L(!0):e.wbDraft?.dirty?Ne():U(!0),x());return}if(i==="expand-all-target-groups"){L(!1);const t=e.presetDraft?E(e.presetDraft.data).filter(d=>d.inOrder):[],o=J(t,e.presetDraft?.data);for(const d of o.entries)d.kind==="group"&&e.expandedPresetTargetGroupKeys.add(d.groupKey);x();return}if(i==="collapse-all-target-groups"){e.expandedPresetTargetGroupKeys.clear(),e.justInsertedPresetIds.clear(),x();return}if(i==="toggle-manage-preset-select"){if(r.target.closest(".st-ps-row-btns, .st-ps-enable-pill, .st-ps-inline-unsew-btn"))return;const t=s.getAttribute("data-item-id");if(!t||!e.presetDraft)return;const o=E(e.presetDraft.data).filter(p=>p.inOrder),d=bt(o),c=!e.manageSelectedPresetIds.has(t);if(r.shiftKey&&e.manageLastClickedPresetId){const p=d.findIndex(g=>g.identifier===e.manageLastClickedPresetId),l=d.findIndex(g=>g.identifier===t);if(p>=0&&l>=0){const[g,u]=p<l?[p,l]:[l,p];for(let m=g;m<=u;m+=1)c?e.manageSelectedPresetIds.add(d[m].identifier):e.manageSelectedPresetIds.delete(d[m].identifier)}}else c?e.manageSelectedPresetIds.add(t):e.manageSelectedPresetIds.delete(t);e.manageLastClickedPresetId=t,x();return}if(i==="toggle-manage-check-preset-group"){r.stopPropagation();const t=s.getAttribute("data-group-key");if(!t||!e.presetDraft)return;const o=E(e.presetDraft.data).filter(l=>l.inOrder),d=bt(o),c=J(d,e.presetDraft.data).entries.find(l=>l.kind==="group"&&l.groupKey===t);if(!c)return;const p=c.items.length>0&&c.items.every(l=>e.manageSelectedPresetIds.has(l.identifier));for(const l of c.items)p?e.manageSelectedPresetIds.delete(l.identifier):e.manageSelectedPresetIds.add(l.identifier);x();return}if(i==="toggle-manage-wb-select"){if(r.target.closest(".st-ps-row-btns, .st-ps-enable-pill, .st-ps-lamp, .st-ps-inline-unsew-btn"))return;const t=Number(s.getAttribute("data-uid"));if(!Number.isInteger(t)||!e.wbDraft)return;const o=Y(e.wbDraft.data,e.wbDraft.uidOrder),d=qt(o),c=!e.manageSelectedWbUids.has(t);if(r.shiftKey&&e.manageLastClickedWbUid!==null){const p=d.findIndex(g=>g.uid===e.manageLastClickedWbUid),l=d.findIndex(g=>g.uid===t);if(p>=0&&l>=0){const[g,u]=p<l?[p,l]:[l,p];for(let m=g;m<=u;m+=1)c?e.manageSelectedWbUids.add(d[m].uid):e.manageSelectedWbUids.delete(d[m].uid)}}else c?e.manageSelectedWbUids.add(t):e.manageSelectedWbUids.delete(t);e.manageLastClickedWbUid=t,x();return}if(i==="manage-select-all-visible"){if(e.manageDomain==="preset"){L(!1);const t=e.presetDraft?E(e.presetDraft.data).filter(o=>o.inOrder):[];for(const o of bt(t))e.manageSelectedPresetIds.add(o.identifier)}else{U(!1);const t=e.wbDraft?Y(e.wbDraft.data,e.wbDraft.uidOrder):[];for(const o of qt(t))e.manageSelectedWbUids.add(o.uid)}x();return}if(i==="clear-manage-selection"){e.manageSelectedPresetIds.clear(),e.manageSelectedWbUids.clear(),x();return}if(i==="execute-manage-batch-move"){Qt(Number(e.manageBatchTargetRow)||1);return}if(i==="execute-manage-batch-edge"){const t=s.getAttribute("data-edge");Qt(t==="top"?1:999999);return}if(i==="execute-manage-batch-enable"){const t=s.getAttribute("data-enable")==="1";if(e.manageDomain==="preset"){const o=gr([...e.manageSelectedPresetIds],t);o>0&&(C("success",`已批量${t?"启用":"停用"} ${o} 项预设条目`),x())}else{const o=Ar([...e.manageSelectedWbUids],t);o>0&&(C("success",`已批量${t?"启用":"停用"} ${o} 条世界书`),x())}return}if(i==="move-preset-item-edge"){r.stopPropagation();const t=s.getAttribute("data-item-id"),o=s.getAttribute("data-edge");t&&(Ot([t],o==="top"?1:999999),e.justInsertedPresetIds=new Set([t]),de([t]),e.pendingScrollToInserted=!0,x());return}if(i==="move-wb-item-edge"){r.stopPropagation();const t=Number(s.getAttribute("data-uid")),o=s.getAttribute("data-edge");Number.isInteger(t)&&(Wt([t],o==="top"?1:999999),e.justInsertedWbUids=new Set([t]),e.pendingScrollToInserted=!0,x());return}if(i==="sort-wb-by-order"){const t=s.getAttribute("data-dir")==="desc"?"desc":"asc";As(t),x(),C("info",t==="asc"?"已按 Order 从小到大排列（与 AI 从上到下阅读顺序一致）":"已按 Order 从大到小排列");return}if(i==="renumber-wb-orders"){xs({start:10,step:10,direction:e.wbOrderSortDir||"asc"}),e.wbDraft&&(e.wbDraft.dirty=!0),x(),C("success","已按当前排列顺序重新编号 Order (步长 10)");return}if(i==="toggle-resource-picker"){r.stopPropagation();const t=s.getAttribute("data-side")||"source";if(e.pickerOpenFor===t){e.pickerOpenFor="",x();return}e.pickerOpenFor=t,e.pickerSearch="";const o=t==="source"?Ht():lt();e.pickerTab=o.defaultTab||"preset",x(),a.querySelector('[data-input="resource-picker-search"]')?.focus();return}if(i==="expand-all-picker-items"){e.pickerShowAll=!0,x();return}if(i==="expand-all-manage-wb-rows"){e.wbShowAllManageRows=!0,x();return}if(i==="close-resource-picker"){if(s.classList.contains("st-ps-picker-backdrop")&&r.target!==s)return;e.pickerOpenFor="",e.pickerShowAll=!1,x();return}if(i==="set-picker-tab"){e.pickerTab=s.getAttribute("data-tab")||"preset",x(),a.querySelector('[data-input="resource-picker-search"]')?.focus();return}if(i==="pick-resource-item"){const t=s.getAttribute("data-side")||"source",o=s.getAttribute("data-val")||"";await Kr(t,o);return}if(i==="open-insert-pos-picker"){r.stopPropagation(),ft({mode:"checked"});return}if(i==="close-insert-pos-picker"){if(s.classList.contains("st-ps-picker-backdrop")&&r.target!==s)return;e.insertPickerOpen=!1,e.insertPickerPending=null,x();return}if(i==="confirm-insert-pos"){r.stopPropagation();const t=s.getAttribute("data-target")||"__BOTTOM__",o=s.getAttribute("data-pos")||"after";Ws(t,o);return}if(i==="toggle-picker-regex-chip"){r.stopPropagation();const t=s.getAttribute("data-regex-id");if(!t)return;e.insertPickerSelectedRegexIds.has(t)?e.insertPickerSelectedRegexIds.delete(t):e.insertPickerSelectedRegexIds.add(t),x();return}if(i==="picker-select-all-regexes"){r.stopPropagation();for(const t of ie(F()))e.insertPickerSelectedRegexIds.add(t.id);x();return}if(i==="picker-clear-all-regexes"){r.stopPropagation(),e.insertPickerSelectedRegexIds.clear(),x();return}if(i==="set-insert-macro-mode"){r.stopPropagation();const t=s.getAttribute("data-macro-mode")||"unwrap";["unwrap","bundle_chain","keep_raw"].includes(t)&&(e.insertPickerMacroMode=t,x());return}if(i==="picker-include-gate-writers"){r.stopPropagation();const t=F(),o=E(t),d=ut(),c=It(d,o,e.presetDraft?.data);if(c.suggestedEnabledWriterItems.length>0){const p=new Set(d.map(g=>g.identifier));for(const g of c.suggestedEnabledWriterItems)p.add(g.identifier);const l=o.filter(g=>!g.isPureMarker&&p.has(g.identifier)).map(g=>g.identifier);e.insertPickerPending={mode:"group",itemIds:l,groupLabel:e.insertPickerPending?.groupLabel||""},C("info",`已并入 ${c.suggestedEnabledWriterItems.length} 条关联宏变量条目`),x()}return}if(i==="toggle-picker-script-chip"){r.stopPropagation();const t=s.getAttribute("data-script-id");if(!t)return;e.insertPickerSelectedScriptIds.has(t)?e.insertPickerSelectedScriptIds.delete(t):e.insertPickerSelectedScriptIds.add(t),x();return}if(i==="picker-select-all-scripts"){r.stopPropagation();for(const t of oe(F()))e.insertPickerSelectedScriptIds.add(t.id);x();return}if(i==="picker-clear-all-scripts"){r.stopPropagation(),e.insertPickerSelectedScriptIds.clear(),x();return}if(i==="backdrop-close"){r.target===s&&!a.classList.contains("stm-embedded-stitcher")&&Jt();return}if(i==="close-workbench"){Jt();return}if(i==="switch-mode"){const t=s.getAttribute("data-mode"),o=s.getAttribute("data-dir");(t&&e.mode!==t||o&&e.convertDir!==o)&&(t&&(e.mode=t),o&&(e.convertDir=o),e.mobilePane="left",await G(),x());return}if(i==="set-convert-dir"){const t=s.getAttribute("data-dir");t&&e.convertDir!==t&&(e.convertDir=t,e.mobilePane="left",await G(),x());return}if(i==="set-mobile-pane"){e.mobilePane=s.getAttribute("data-pane")||"left",x();return}if(i==="refresh-host-lists"){if(le()&&e.loadedHostPresets.clear(),e.loadedHostWorldbooks.clear(),e.hasFetchedWorldbookListFromApi=!1,e.wbSourceType==="host"&&e.wbSourceKey&&e.hostWorldInfoModule?.worldInfoCache?.delete?.(e.wbSourceKey),e.wbTargetName&&e.wbTargetName!=="__NEW_BLANK__"&&e.hostWorldInfoModule?.worldInfoCache?.delete?.(e.wbTargetName),Ce(),await G({forceRefreshWorldbooks:!0}),e.presetDraft?.dirty?Ee():L(!0),e.wbDraft?.dirty?Ne():U(!0),x(),!z()&&e.wbDraft&&e.wbTargetName!=="__NEW_BLANK__"){const t=Object.keys(e.wbDraft.data?.entries||{}).length;C("success",`已同步最新数据（当前世界书「${e.wbTargetName}」共 ${t} 条）`)}else C("success","已重新同步最新预设与世界书条目");return}if(i==="open-external-json"){const t=s.getAttribute("data-expect")||"preset",o=a.querySelector("#stm_ps_hidden_file_input");o&&(o.setAttribute("data-expect",t),o.value="",o.click());return}if(i==="set-preset-source-type"){e.presetSourceType=s.getAttribute("data-src-type")||"host",e.selectedPresetItemIds.clear(),e.selectedPresetRegexIds.clear(),e.selectedPresetScriptIds.clear(),await G(),x();return}if(i==="set-wb-source-type"){e.wbSourceType=s.getAttribute("data-src-type")||"host",e.selectedWbItemUids.clear(),await G(),x();return}if(i==="set-preset-filter"){e.presetSourceFilter=s.getAttribute("data-filter")||"custom",x();return}if(i==="set-wb-filter"){e.wbSourceFilter=s.getAttribute("data-filter")||"all",x();return}if(i==="toggle-source-group-mode"){const t=_e(),o=J(t,F()),d=e.presetSourceGroupMode==="grouped"||e.presetSourceGroupMode==="auto"&&(o.hasExplicitGroup||t.length>=10);e.presetSourceGroupMode=d?"flat":"grouped",x();return}if(i==="expand-all-source-groups"){const t=J(_e(),F());for(const o of t.entries)o.kind==="group"&&e.expandedPresetSourceGroupKeys.add(o.groupKey);x();return}if(i==="collapse-all-source-groups"){e.expandedPresetSourceGroupKeys.clear(),x();return}if(i==="toggle-source-preset-group"){if(r.target.closest(".st-ps-cb")||r.target.closest(".st-ps-icon-act"))return;const t=s.getAttribute("data-group-key");if(!t)return;e.expandedPresetSourceGroupKeys.has(t)?e.expandedPresetSourceGroupKeys.delete(t):e.expandedPresetSourceGroupKeys.add(t),x();return}if(i==="toggle-check-source-group"){r.stopPropagation();const t=s.getAttribute("data-group-key");if(!t)return;const o=J(_e(),F()).entries.find(p=>p.kind==="group"&&p.groupKey===t);if(!o)return;const d=o.items.filter(p=>!p.isPureMarker),c=d.length>0&&d.every(p=>e.selectedPresetItemIds.has(p.identifier));for(const p of d)c?e.selectedPresetItemIds.delete(p.identifier):e.selectedPresetItemIds.add(p.identifier);x();return}if(i==="quick-insert-source-group"){r.stopPropagation();const t=s.getAttribute("data-group-key");if(!t)return;const o=J(_e(),F()).entries.find(c=>c.kind==="group"&&c.groupKey===t);if(!o)return;const d=o.items.filter(c=>!c.isPureMarker).map(c=>c.identifier);if(d.length===0)return;ft({mode:"group",itemIds:d,groupLabel:o.groupName});return}if(i==="toggle-target-group-mode"){L(!1);const t=e.presetDraft?E(e.presetDraft.data).filter(c=>c.inOrder):[],o=e.presetDraft?J(t,e.presetDraft.data):{hasExplicitGroup:!1},d=e.presetTargetGroupMode==="grouped"||e.presetTargetGroupMode==="auto"&&(o.hasExplicitGroup||t.length>=16);e.presetTargetGroupMode=d?"flat":"grouped",x();return}if(i==="toggle-target-preset-group"){if(r.target.closest(".st-ps-cb, .st-ps-icon-act, .st-ps-enable-pill, .st-ps-group-btn, .st-ps-group-acts"))return;const t=s.getAttribute("data-group-key");if(!t)return;if(e.expandedPresetTargetGroupKeys.has(t)){if(e.expandedPresetTargetGroupKeys.delete(t),e.presetDraft?.data&&e.justInsertedPresetIds.size>0){const o=E(e.presetDraft.data).filter(c=>c.inOrder),d=J(o,e.presetDraft.data).entries.find(c=>c.kind==="group"&&c.groupKey===t);if(d)for(const c of d.items)e.justInsertedPresetIds.delete(c.identifier)}}else e.expandedPresetTargetGroupKeys.add(t);x();return}if(i==="assign-manage-baibai-group"){if(r.stopPropagation(),L(!1),!e.presetDraft||e.manageSelectedPresetIds.size===0)return;const t=(e.presetDraft.data?.extensions?.baibaiToolkit?.presetPromptGroups?.groups||[]).map(l=>String(l?.name||"").trim()).filter(Boolean),o=t.length?`（已有分组：${t.slice(0,6).join("、")}${t.length>6?"…":""}；输入同名即归入该组）`:"（保存后与柏宝箱 ST-BaiBai-Tools 双向同步）",d=window.prompt(`请输入分组名称${o}：`,t[0]||"新建模块组"),c=String(d||"").trim();if(!c)return;const p=[...e.manageSelectedPresetIds];fs(e.presetDraft.data,p,c),e.presetDraft.dirty=!0,e.presetTargetGroupMode="grouped",C("success",`已将 ${p.length} 条预设条目归入柏宝箱分组「${c}」`),x();return}if(i==="detach-manage-baibai-group"){if(r.stopPropagation(),L(!1),!e.presetDraft||e.manageSelectedPresetIds.size===0)return;const t=[...e.manageSelectedPresetIds];nr(e.presetDraft.data,t),e.presetDraft.dirty=!0,C("info",`已将 ${t.length} 条预设条目移出所属分组`),x();return}if(i==="toggle-baibai-group-enable"){r.stopPropagation(),L(!1);const t=s.getAttribute("data-group-id");if(!t||!e.presetDraft)return;const o=or(e.presetDraft.data,t);e.presetDraft.dirty=!0,C("info",o?"已整组启用该柏宝箱分组":"已整组停用该柏宝箱分组"),x();return}if(i==="rename-baibai-group"){r.stopPropagation(),L(!1);const t=s.getAttribute("data-group-id"),o=s.getAttribute("data-group-name")||"";if(!t||!e.presetDraft)return;const d=window.prompt("重命名柏宝箱预设分组：",o),c=String(d||"").trim();if(!c||c===o)return;dr(e.presetDraft.data,t,c)&&(e.presetDraft.dirty=!0,C("success",`已将分组重命名为「${c}」`),x());return}if(i==="ungroup-baibai-group"){r.stopPropagation(),L(!1);const t=s.getAttribute("data-group-id"),o=s.getAttribute("data-group-name")||"该分组";if(!t||!e.presetDraft)return;cr(e.presetDraft.data,t),e.presetDraft.dirty=!0,C("info",`已解散分组「${o}」（组内条目均完整保留）`),x();return}if(i==="toggle-preset-preview"){r.stopPropagation();const t=s.getAttribute("data-item-id");if(!t)return;e.expandedPresetPreviewIds.has(t)?e.expandedPresetPreviewIds.delete(t):e.expandedPresetPreviewIds.add(t),x();return}if(i==="toggle-preset-regex-preview"){r.stopPropagation();const t=s.getAttribute("data-regex-id");if(!t)return;e.expandedPresetRegexPreviewIds.has(t)?e.expandedPresetRegexPreviewIds.delete(t):e.expandedPresetRegexPreviewIds.add(t),x();return}if(i==="toggle-preset-script-preview"){r.stopPropagation();const t=s.getAttribute("data-script-id");if(!t)return;e.expandedPresetScriptPreviewIds.has(t)?e.expandedPresetScriptPreviewIds.delete(t):e.expandedPresetScriptPreviewIds.add(t),x();return}if(i==="toggle-wb-preview"){r.stopPropagation();const t=Number(s.getAttribute("data-uid"));if(!Number.isInteger(t))return;e.expandedWbPreviewUids.has(t)?e.expandedWbPreviewUids.delete(t):e.expandedWbPreviewUids.add(t),x();return}if(i==="quick-insert-preset-item"){r.stopPropagation();const t=s.getAttribute("data-item-id");if(!t)return;ft({mode:"single",itemId:t});return}if(i==="quick-insert-preset-regex"){r.stopPropagation();const t=s.getAttribute("data-regex-id");if(!t)return;const o=ie(F()).find(p=>p.id===t);if(!o)return;const d=fe()||"外部预设",c=it([o],{sourceName:d,sourceKind:"preset_regex"});e.selectedPresetRegexIds.delete(t),e.justInsertedPresetIds.clear(),e.justInsertedScriptIds.clear(),e.justInsertedRegexIds=new Set(c),e.mobilePane="right",e.pendingScrollToInserted=c.length>0,x(),C("success",`已将预设正则「${o.scriptName}」放进 B`);return}if(i==="quick-insert-preset-script"){r.stopPropagation();const t=s.getAttribute("data-script-id");if(!t)return;const o=F(),d=oe(o).find(l=>l.id===t);if(!d)return;const c=fe()||"外部预设",p=ot([d],{sourceName:c,sourceKind:"preset_script",sourceVariables:Le(o),syncVariables:e.insertPickerSyncScriptVars});e.selectedPresetScriptIds.delete(t),e.justInsertedPresetIds.clear(),e.justInsertedRegexIds.clear(),e.justInsertedScriptIds=new Set(p),e.mobilePane="right",e.pendingScrollToInserted=p.length>0,x(),C("success",`已将预设脚本「${d.name}」放进 B`);return}if(i==="quick-insert-wb-item"){r.stopPropagation();const t=Number(s.getAttribute("data-uid"));if(!Number.isInteger(t))return;ft({mode:"single",uid:t});return}if(i==="toggle-preset-regex"){if(r.target.closest(".st-ps-row-btns"))return;const t=s.getAttribute("data-regex-id");if(!t)return;e.selectedPresetRegexIds.has(t)?e.selectedPresetRegexIds.delete(t):e.selectedPresetRegexIds.add(t),x();return}if(i==="select-all-visible-preset-regex"){for(const t of Ft())e.selectedPresetRegexIds.add(t.id);x();return}if(i==="toggle-preset-script"){if(r.target.closest(".st-ps-row-btns"))return;const t=s.getAttribute("data-script-id");if(!t)return;e.selectedPresetScriptIds.has(t)?e.selectedPresetScriptIds.delete(t):e.selectedPresetScriptIds.add(t),x();return}if(i==="select-all-visible-preset-script"){for(const t of Gt())e.selectedPresetScriptIds.add(t.id);x();return}if(i==="toggle-preset-item"){if(r.target.closest(".st-ps-row-btns"))return;const t=s.getAttribute("data-item-id");if(!t)return;const o=_e().filter(c=>!c.isPureMarker),d=!e.selectedPresetItemIds.has(t);if(r.shiftKey&&e.lastClickedPresetItemId){const c=o.findIndex(l=>l.identifier===e.lastClickedPresetItemId),p=o.findIndex(l=>l.identifier===t);if(c>=0&&p>=0){const[l,g]=c<p?[c,p]:[p,c];for(let u=l;u<=g;u+=1)d?e.selectedPresetItemIds.add(o[u].identifier):e.selectedPresetItemIds.delete(o[u].identifier)}}else d?e.selectedPresetItemIds.add(t):e.selectedPresetItemIds.delete(t);e.lastClickedPresetItemId=t,x();return}if(i==="toggle-wb-item"){if(r.target.closest(".st-ps-row-btns"))return;const t=Number(s.getAttribute("data-uid"));if(!Number.isInteger(t))return;const o=zt(),d=!e.selectedWbItemUids.has(t);if(r.shiftKey&&e.lastClickedWbUid!==null){const c=o.findIndex(l=>l.uid===e.lastClickedWbUid),p=o.findIndex(l=>l.uid===t);if(c>=0&&p>=0){const[l,g]=c<p?[c,p]:[p,c];for(let u=l;u<=g;u+=1)d?e.selectedWbItemUids.add(o[u].uid):e.selectedWbItemUids.delete(o[u].uid)}}else d?e.selectedWbItemUids.add(t):e.selectedWbItemUids.delete(t);e.lastClickedWbUid=t,x();return}if(i==="select-all-visible-preset"){for(const t of _e())t.isPureMarker||e.selectedPresetItemIds.add(t.identifier);if(z()){for(const t of Ft())e.selectedPresetRegexIds.add(t.id);if(e.presetSourceFilter==="script_only")for(const t of Gt())e.selectedPresetScriptIds.add(t.id)}x();return}if(i==="clear-selected-preset"){e.selectedPresetItemIds.clear(),e.selectedPresetRegexIds.clear(),e.selectedPresetScriptIds.clear(),x();return}if(i==="select-all-visible-wb"){for(const t of zt())e.selectedWbItemUids.add(t.uid);x();return}if(i==="clear-selected-wb"){e.selectedWbItemUids.clear(),x();return}if(i==="select-preset-anchor-row"){if(r.target.closest(".st-ps-row-btns")||r.target.closest(".st-ps-cb")||r.target.closest(".st-ps-inline-unsew-btn"))return;const t=s.getAttribute("data-item-id");t&&(e.presetAnchorTargetId===t?e.presetAnchorPos=e.presetAnchorPos==="before"?"after":"before":e.presetAnchorTargetId=t,de([t]),x());return}if(i==="set-preset-anchor-exact"){r.stopPropagation();const t=s.getAttribute("data-item-id"),o=s.getAttribute("data-pos")||"before";t&&(e.presetAnchorTargetId=t,e.presetAnchorPos=o,de([t]),x());return}if(i==="set-preset-anchor-pos"){e.presetAnchorPos=s.getAttribute("data-pos")||"before",x();return}if(i==="select-wb-anchor-row"){if(r.target.closest(".st-ps-row-btns")||r.target.closest(".st-ps-cb")||r.target.closest(".st-ps-lamp")||r.target.closest(".st-ps-inline-unsew-btn"))return;const t=Number(s.getAttribute("data-uid"));Number.isInteger(t)&&(Number(e.wbAnchorTargetUid)===t?e.wbAnchorPos=e.wbAnchorPos==="before"?"after":"before":e.wbAnchorTargetUid=t,x());return}if(i==="set-wb-anchor-exact"){r.stopPropagation();const t=Number(s.getAttribute("data-uid")),o=s.getAttribute("data-pos")||"after";Number.isInteger(t)&&(e.wbAnchorTargetUid=t,e.wbAnchorPos=o,x());return}if(i==="set-wb-anchor-pos"){e.wbAnchorPos=s.getAttribute("data-pos")||"after",x();return}if(i==="stage-preset-into-preset"){Xt({fromWorldbook:!1})>0&&x();return}if(i==="stage-wb-into-preset"){Xt({fromWorldbook:!0})>0&&x();return}if(i==="stage-wb-into-wb"){Zt({fromPreset:!1}),x();return}if(i==="stage-preset-into-wb"){Zt({fromPreset:!0}),x();return}if(i==="unwrap-draft-preset-setvar"){r.stopPropagation();const t=s.getAttribute("data-item-id"),o=e.presetDraft?.data?.prompts?.find(d=>d.identifier===t);if(o){const d=bs(o.content);d!==o.content&&(o.content=d,e.presetDraft.dirty=!0,C("success",`已剥去「${o.name||t}」的 setvar 变量壳，转为直出提示词`),x())}return}if(i==="move-draft-preset-item"){r.stopPropagation(),fr(s.getAttribute("data-item-id"),s.getAttribute("data-dir")),x();return}if(i==="toggle-target-preset-enable"){r.stopPropagation(),mr(s.getAttribute("data-item-id")),x();return}if(i==="toggle-target-preset-expand"){r.stopPropagation();const t=s.getAttribute("data-item-id");e.expandedTargetPresetIds.has(t)?e.expandedTargetPresetIds.delete(t):e.expandedTargetPresetIds.add(t),x();return}if(i==="delete-draft-preset-item"){r.stopPropagation();const t=s.getAttribute("data-item-id"),o=e.presetDraft?.stagedMeta?.get(t);at(t),e.justInsertedPresetIds.delete(t),e.presetDraft&&(e.presetDraft.dirty=e.presetDraft.stagedMeta.size>0||(e.presetDraft.stagedRegexMeta?.size||0)>0||(e.presetDraft.stagedScriptMeta?.size||0)>0||e.presetDraft.dirty),o&&C("info",`已从 B 拆回「${o.name||t}」`),x();return}if(i==="move-draft-preset-regex"){r.stopPropagation(),hr(s.getAttribute("data-regex-id"),s.getAttribute("data-dir")),x();return}if(i==="toggle-target-regex-enable"){r.stopPropagation(),wr(s.getAttribute("data-regex-id")),x();return}if(i==="toggle-target-regex-expand"){if(r.target.closest(".st-ps-cb")||r.target.closest(".st-ps-inline-unsew-btn")||r.target.closest(".st-ps-row-btns")&&!s.classList.contains("st-ps-icon-act"))return;r.stopPropagation();const t=s.getAttribute("data-regex-id");if(!t)return;e.expandedTargetRegexIds.has(t)?e.expandedTargetRegexIds.delete(t):e.expandedTargetRegexIds.add(t),x();return}if(i==="delete-draft-preset-regex"){r.stopPropagation();const t=s.getAttribute("data-regex-id"),o=e.presetDraft?.stagedRegexMeta?.get(t);nt(t),o&&C("info",`已从 B 拆回预设正则「${o.name||t}」`),x();return}if(i==="move-draft-preset-script"){r.stopPropagation(),vr(s.getAttribute("data-script-id"),s.getAttribute("data-dir")),x();return}if(i==="toggle-target-script-enable"){r.stopPropagation(),_r(s.getAttribute("data-script-id")),x();return}if(i==="toggle-target-script-expand"){if(r.target.closest(".st-ps-cb")||r.target.closest(".st-ps-inline-unsew-btn")||r.target.closest(".st-ps-row-btns")&&!s.classList.contains("st-ps-icon-act"))return;r.stopPropagation();const t=s.getAttribute("data-script-id");if(!t)return;e.expandedTargetScriptIds.has(t)?e.expandedTargetScriptIds.delete(t):e.expandedTargetScriptIds.add(t),x();return}if(i==="delete-draft-preset-script"){r.stopPropagation();const t=s.getAttribute("data-script-id"),o=e.presetDraft?.stagedScriptMeta?.get(t);dt(t),o&&C("info",`已从 B 拆回预设脚本「${o.name||t}」`),x();return}if(i==="unstitch-all-staged-preset"){r.stopPropagation();const t=[...e.presetDraft?.stagedMeta?.keys()||[]],o=[...e.presetDraft?.stagedRegexMeta?.keys()||[]],d=[...e.presetDraft?.stagedScriptMeta?.keys()||[]];for(const c of t)at(c),e.justInsertedPresetIds.delete(c);for(const c of o)nt(c),e.justInsertedRegexIds.delete(c);for(const c of d)dt(c),e.justInsertedScriptIds.delete(c);e.presetDraft&&(e.presetDraft.dirty=!1),C("success",`已全部拆回本次新放入的 ${t.length+o.length+d.length} 项`),x();return}if(i==="unstitch-staged-preset-source"){r.stopPropagation();const t=s.getAttribute("data-source-name")||"",o=[],d=[],c=[];for(const[p,l]of e.presetDraft?.stagedMeta?.entries()||[])String(l?.sourceName||"")===t&&o.push(p);for(const[p,l]of e.presetDraft?.stagedRegexMeta?.entries()||[])String(l?.sourceName||"")===t&&d.push(p);for(const[p,l]of e.presetDraft?.stagedScriptMeta?.entries()||[])String(l?.sourceName||"")===t&&c.push(p);for(const p of o)at(p),e.justInsertedPresetIds.delete(p);for(const p of d)nt(p),e.justInsertedRegexIds.delete(p);for(const p of c)dt(p),e.justInsertedScriptIds.delete(p);e.presetDraft&&(e.presetDraft.dirty=e.presetDraft.stagedMeta.size>0||(e.presetDraft.stagedRegexMeta?.size||0)>0||(e.presetDraft.stagedScriptMeta?.size||0)>0),C("success",`已从 B 拆回来自「${t}」的 ${o.length+d.length+c.length} 项`),x();return}if(i==="reset-preset-draft"){e.justInsertedPresetIds.clear(),e.justInsertedRegexIds.clear(),e.justInsertedScriptIds.clear(),L(!0),x();return}if(i==="move-draft-wb-item"){r.stopPropagation(),Ir(s.getAttribute("data-uid"),s.getAttribute("data-dir")),x();return}if(i==="toggle-target-wb-enable"){r.stopPropagation();const t=Number(s.getAttribute("data-uid")),o=e.wbDraft?.data?.entries?.[String(t)];o&&(o.disable=!o.disable,e.wbDraft.dirty=!0,x());return}if(i==="toggle-target-wb-lamp"){r.stopPropagation();const t=Number(s.getAttribute("data-uid")),o=e.wbDraft?.data?.entries?.[String(t)];o&&(o.constant=!o.constant,e.wbDraft.dirty=!0,x());return}if(i==="toggle-target-wb-expand"){r.stopPropagation();const t=Number(s.getAttribute("data-uid"));e.expandedTargetWbUids.has(t)?e.expandedTargetWbUids.delete(t):e.expandedTargetWbUids.add(t),x();return}if(i==="delete-draft-wb-item"){r.stopPropagation();const t=Number(s.getAttribute("data-uid")),o=e.wbDraft?.stagedMeta?.get(t);pt(t),e.justInsertedWbUids.delete(t),o&&C("info",`已从 B 拆回「${o.name||`#${t}`}」`),x();return}if(i==="unstitch-all-staged-wb"){r.stopPropagation();const t=[...e.wbDraft?.stagedMeta?.keys()||[]];for(const o of t)pt(o),e.justInsertedWbUids.delete(Number(o));e.wbDraft&&(e.wbDraft.dirty=!1),C("success",`已全部拆回本次新放入的 ${t.length} 条设定`),x();return}if(i==="unstitch-staged-wb-source"){r.stopPropagation();const t=s.getAttribute("data-source-name")||"",o=[];for(const[d,c]of e.wbDraft?.stagedMeta?.entries()||[])String(c?.sourceName||"")===t&&o.push(Number(d));for(const d of o)pt(d),e.justInsertedWbUids.delete(Number(d));e.wbDraft&&(e.wbDraft.dirty=e.wbDraft.stagedMeta.size>0),C("success",`已从 B 拆回来自「${t}」的 ${o.length} 条设定`),x();return}if(i==="reset-wb-draft"){e.justInsertedWbUids.clear(),U(!0),x();return}if(i==="toggle-preset-history-drawer"){e.presetShowHistoryDrawer=!e.presetShowHistoryDrawer,x();return}if(i==="toggle-wb-history-drawer"){e.wbShowHistoryDrawer=!e.wbShowHistoryDrawer,x();return}if(i==="set-preset-save-mode"){e.presetSaveMode=s.getAttribute("data-save-mode")||"save_as",x();return}if(i==="set-wb-save-mode"){e.wbSaveMode=s.getAttribute("data-save-mode")||"save_as",x();return}if(i==="backup-base-preset"){const t=be(e.presetTargetName);t&&Je(`${e.presetTargetName}_备份.json`,t);return}if(i==="backup-base-wb"){if(e.wbTargetName&&e.wbTargetName!=="__NEW_BLANK__"){const t=await Ke(e.wbTargetName);Je(`${e.wbTargetName}_备份.json`,t)}return}if(i==="execute-preset-stitch"){const t=s.getAttribute("data-save-mode")||"";await mt({fromWorldbook:!1,downloadOnly:!1,explicitSaveMode:t});return}if(i==="download-stitched-preset"){await mt({fromWorldbook:!1,downloadOnly:!0});return}if(i==="execute-wb-to-preset"){const t=s.getAttribute("data-save-mode")||"";await mt({fromWorldbook:!0,downloadOnly:!1,explicitSaveMode:t});return}if(i==="download-wb-to-preset"){await mt({fromWorldbook:!0,downloadOnly:!0});return}if(i==="execute-wb-stitch"){const t=s.getAttribute("data-save-mode")||"";await ht({fromPreset:!1,downloadOnly:!1,explicitSaveMode:t});return}if(i==="download-stitched-wb"){await ht({fromPreset:!1,downloadOnly:!0});return}if(i==="execute-preset-to-wb"){const t=s.getAttribute("data-save-mode")||"";await ht({fromPreset:!0,downloadOnly:!1,explicitSaveMode:t});return}if(i==="download-preset-to-wb"){await ht({fromPreset:!0,downloadOnly:!0});return}if(i==="unstitch-preset-batch"){const t=s.getAttribute("data-batch-id");t&&await Fr(t);return}if(i==="unstitch-wb-batch"){const t=s.getAttribute("data-batch-id");t&&await Gr(t);return}if(i==="perform-self-update"){await Cr();return}i==="dismiss-update-banner"&&(e.updateDismissedThisSession=!0,x())}}),a.addEventListener("change",async r=>{const s=r.target;if(s.id==="stm_ps_hidden_file_input"){const t=s.getAttribute("data-expect")||"preset";await Ur(s.files,t);return}if(s.hasAttribute?.("data-row-jump-kind")){Ks(s);return}if(s.hasAttribute?.("data-order-uid")){Ls(s);return}const i=s.getAttribute("data-change");if(i){if(i==="manage-preset-filter"){e.managePresetFilter=s.value||"all_ordered",x();return}if(i==="manage-wb-filter"){e.manageWbFilter=s.value||"all",x();return}if(i==="toggle-wb-auto-sync-order"){e.wbAutoSyncOrderOnMove=!!s.checked,x();return}if(i==="unified-any-source-select"){const t=String(s.value||""),o=z()?"preset":"worldbook";t.startsWith("preset_ext::")?(e.presetSourceType="external",e.presetSourceKey=t.slice(12),e.selectedPresetItemIds.clear(),e.selectedPresetRegexIds.clear(),e.selectedPresetScriptIds.clear(),X("preset",o)):t.startsWith("preset_host::")?(e.presetSourceType="host",e.presetSourceKey=t.slice(13),e.selectedPresetItemIds.clear(),e.selectedPresetRegexIds.clear(),e.selectedPresetScriptIds.clear(),X("preset",o)):t.startsWith("wb_ext::")?(e.wbSourceType="external",e.wbSourceKey=t.slice(8),e.selectedWbItemUids.clear(),X("worldbook",o)):t.startsWith("wb_host::")&&(e.wbSourceType="host",e.wbSourceKey=t.slice(9),e.selectedWbItemUids.clear(),X("worldbook",o)),await G(),x()}else if(i==="unified-any-target-select"){const t=String(s.value||""),o=re()?"preset":"worldbook";t.startsWith("preset_target::")?(e.presetTargetName=t.slice(15),e.presetNewNameDirty=!1,X(o,"preset"),await G(),L(!0)):t.startsWith("wb_target::")&&(e.wbTargetName=t.slice(11),e.wbNewNameDirty=!1,e.wbTargetName==="__NEW_BLANK__"&&(e.wbSaveMode="save_as"),X(o,"worldbook"),await G(),U(!0)),x()}else if(i==="unified-preset-source-select"){const t=String(s.value||"");t.startsWith("ext::")?(e.presetSourceType="external",e.presetSourceKey=t.slice(5)):t.startsWith("host::")?(e.presetSourceType="host",e.presetSourceKey=t.slice(6)):e.presetSourceKey=t,e.selectedPresetItemIds.clear(),e.selectedPresetRegexIds.clear(),e.selectedPresetScriptIds.clear(),await G(),x()}else if(i==="unified-wb-source-select"){const t=String(s.value||"");t.startsWith("ext::")?(e.wbSourceType="external",e.wbSourceKey=t.slice(5)):t.startsWith("host::")?(e.wbSourceType="host",e.wbSourceKey=t.slice(6)):e.wbSourceKey=t,e.selectedWbItemUids.clear(),await G(),x()}else if(i==="preset-filter-select")e.presetSourceFilter=s.value||"custom",x();else if(i==="wb-filter-select")e.wbSourceFilter=s.value||"all",x();else if(i==="preset-save-mode-select")e.presetSaveMode=s.value||"save_as",x();else if(i==="wb-save-mode-select")e.wbSaveMode=s.value||"save_as",x();else if(i==="preset-source-select")e.presetSourceKey=s.value,e.selectedPresetItemIds.clear(),e.selectedPresetRegexIds.clear(),e.selectedPresetScriptIds.clear(),await G(),x();else if(i==="wb-source-select")e.wbSourceKey=s.value,e.selectedWbItemUids.clear(),await G(),x();else if(i==="preset-target-select")e.presetTargetName=s.value,e.presetNewNameDirty=!1,await G(),L(!0),x();else if(i==="preset-anchor-target-select")e.presetAnchorTargetId=s.value,x();else if(i==="preset-switch-active")e.presetSwitchActiveAfterSave=!!s.checked;else if(i==="preset-add-prefix")e.presetAddSourcePrefix=!!s.checked;else if(i==="wb-target-select")e.wbTargetName=s.value,e.wbNewNameDirty=!1,e.wbTargetName==="__NEW_BLANK__"&&(e.wbSaveMode="save_as"),await G(),U(!0),x();else if(i==="wb-anchor-target-select"){const t=s.value;e.wbAnchorTargetUid=t==="__TOP__"||t==="__BOTTOM__"?t:Number(t),x()}else if(i==="wb-conflict-strategy")e.wbConflictStrategy=s.value;else if(i==="wb-add-prefix")e.wbAddSourcePrefix=!!s.checked;else if(i==="conv-to-wb-trigger")e.convToWbTriggerMode=s.value,x();else if(i==="conv-to-wb-pos")e.convToWbPositionMode=s.value,x();else if(i==="conv-to-preset-pos-mode")e.convToPresetPositionMode=s.value,x();else if(i==="edit-draft-preset-role"){const t=s.getAttribute("data-item-id"),o=e.presetDraft?.data?.prompts?.find(d=>d.identifier===t);o&&(o.role=s.value,e.presetDraft.dirty=!0,x())}else if(i==="edit-draft-preset-injpos"){const t=s.getAttribute("data-item-id"),o=e.presetDraft?.data?.prompts?.find(d=>d.identifier===t);o&&(o.injection_position=Number(s.value),e.presetDraft.dirty=!0,x())}else if(i==="toggle-insert-picker-include-regexes")e.insertPickerIncludeMatchedRegexes=!!s.checked;else if(i==="toggle-insert-picker-sync-groups")e.insertPickerSyncPromptGroups=!!s.checked;else if(i==="toggle-insert-picker-sync-script-vars")e.insertPickerSyncScriptVars=!!s.checked;else if(i==="edit-draft-wb-pos"){const t=Number(s.getAttribute("data-uid")),o=e.wbDraft?.data?.entries?.[String(t)];o&&(o.position=Number(s.value),e.wbDraft.dirty=!0,x())}}});const n=(r,s)=>{const i=r.selectionStart;x();const t=a.querySelector(`[data-input="${s}"]`);if(t){t.focus({preventScroll:!0});try{t.setSelectionRange(i,i)}catch{}}};a.addEventListener("compositionend",r=>{const s=r.target,i=s?.getAttribute?.("data-input");i&&(i==="manage-search"?(e.manageSearch=s.value,n(s,i)):i==="resource-picker-search"?(e.pickerSearch=s.value,n(s,i)):i==="insert-pos-picker-search"?(e.insertPickerSearch=s.value,n(s,i)):i==="preset-source-search"?(e.presetSourceSearch=s.value,n(s,i)):i==="wb-source-search"&&(e.wbSourceSearch=s.value,n(s,i)))}),a.addEventListener("input",r=>{const s=r.target,i=s.getAttribute("data-input");if(i){if(i==="manage-search"){e.manageSearch=s.value,r.isComposing||n(s,i);return}if(i==="manage-batch-target-row"){e.manageBatchTargetRow=s.value;return}if(i==="edit-draft-wb-outlet"){const t=Number(s.getAttribute("data-uid")),o=e.wbDraft?.data?.entries?.[String(t)];o&&(o.outletName=s.value,(!o.extensions||typeof o.extensions!="object")&&(o.extensions={}),o.extensions.outlet_name=s.value,e.wbDraft.dirty=!0);return}if(i==="resource-picker-search"){e.pickerSearch=s.value,r.isComposing||n(s,i);return}if(i==="insert-pos-picker-search"){e.insertPickerSearch=s.value,r.isComposing||n(s,i);return}if(i==="preset-source-search")e.presetSourceSearch=s.value,r.isComposing||n(s,i);else if(i==="wb-source-search")e.wbSourceSearch=s.value,r.isComposing||n(s,i);else if(i==="preset-new-name")e.presetNewName=s.value,e.presetNewNameDirty=!0;else if(i==="wb-new-name")e.wbNewName=s.value,e.wbNewNameDirty=!0;else if(i==="conv-to-wb-key")e.convToWbDefaultKey=s.value;else if(i==="conv-to-wb-depth")e.convToWbDepth=Math.max(0,Number(s.value)||0);else if(i==="conv-to-preset-depth")e.convToPresetDepth=Math.max(0,Number(s.value)||0);else if(i==="edit-draft-preset-name"){const t=s.getAttribute("data-item-id"),o=e.presetDraft?.data?.prompts?.find(d=>d.identifier===t);o&&(o.name=s.value,e.presetDraft.dirty=!0)}else if(i==="edit-draft-preset-depth"){const t=s.getAttribute("data-item-id"),o=e.presetDraft?.data?.prompts?.find(d=>d.identifier===t);o&&(o.injection_depth=Math.max(0,Number(s.value)||0),e.presetDraft.dirty=!0)}else if(i==="edit-draft-preset-content"){const t=s.getAttribute("data-item-id"),o=e.presetDraft?.data?.prompts?.find(d=>d.identifier===t);o&&(o.content=s.value,e.presetDraft.dirty=!0)}else if(i==="edit-draft-regex-name"){const t=s.getAttribute("data-regex-id"),o=e.presetDraft?.data?.extensions?.regex_scripts?.find(d=>String(d?.id||"")===t);o&&(o.scriptName=s.value,e.presetDraft.dirty=!0)}else if(i==="edit-draft-regex-find"){const t=s.getAttribute("data-regex-id"),o=e.presetDraft?.data?.extensions?.regex_scripts?.find(d=>String(d?.id||"")===t);o&&(o.findRegex=s.value,e.presetDraft.dirty=!0)}else if(i==="edit-draft-regex-replace"){const t=s.getAttribute("data-regex-id"),o=e.presetDraft?.data?.extensions?.regex_scripts?.find(d=>String(d?.id||"")===t);o&&(o.replaceString=s.value,e.presetDraft.dirty=!0)}else if(i==="edit-draft-script-name"){const t=s.getAttribute("data-script-id");t&&vs(t,"name",s.value)}else if(i==="edit-draft-script-content"){const t=s.getAttribute("data-script-id");t&&vs(t,"content",s.value)}else if(i==="edit-draft-wb-comment"){const t=Number(s.getAttribute("data-uid")),o=e.wbDraft?.data?.entries?.[String(t)];o&&(o.comment=s.value,e.wbDraft.dirty=!0)}else if(i==="edit-draft-wb-keys"){const t=Number(s.getAttribute("data-uid")),o=e.wbDraft?.data?.entries?.[String(t)];o&&(o.key=ct(s.value),e.wbDraft.dirty=!0)}else if(i==="edit-draft-wb-depth"){const t=Number(s.getAttribute("data-uid")),o=e.wbDraft?.data?.entries?.[String(t)];o&&(o.depth=Math.max(0,Number(s.value)||0),e.wbDraft.dirty=!0)}else if(i==="edit-draft-wb-content"){const t=Number(s.getAttribute("data-uid")),o=e.wbDraft?.data?.entries?.[String(t)];o&&(o.content=s.value,e.wbDraft.dirty=!0)}}})}function Es(){const a=document.getElementById("st_ps_settings_update_banner");if(a){a.hidden=!0,a.innerHTML="";return}}async function Vr(){}function Hr(){try{const a=Q(),n=a.SlashCommandParser,r=a.SlashCommand;if(!n?.addCommandObject||!r?.fromProps||n.commands?.stitcher)return;n.addCommandObject(r.fromProps({name:"stitcher",callback:async(s,i)=>{const t=String(i||"").trim().toLowerCase();return t==="manage"||t==="sort"||t==="order"?await xe("manage"):t==="manage_wb"?await xe("manage_wb"):t==="wb"||t==="worldbook"?await xe("worldbook"):t==="convert"?await xe("convert"):await xe("preset"),""},helpString:"打开预设与世界书缝合/排序管理（参数：manage / preset / worldbook / convert）"}))}catch{}}async function es(){if(e.initialized)return;e.initialized=!0,Qs()&&await er(),ne(),await is(),Hr();const a=Q(),n=a.eventSource,r=a.event_types||{};if(n?.on&&r.APP_READY){const t=()=>{Vr()};n.on(r.APP_READY,t),e.disposers.push(()=>n.removeListener?.(r.APP_READY,t))}const s=r.OAI_PRESET_CHANGED_AFTER||"oai_preset_changed_after";if(n?.on&&s){const t=()=>{if(!e.modalOpen&&(e.loadedHostPresets.clear(),!e.presetDraft?.dirty)){const o=ue();o&&(e.presetTargetName=o,e.presetNewNameDirty=!1),e.presetDraft=null}};n.on(s,t),e.disposers.push(()=>n.removeListener?.(s,t))}const i=r.WORLDINFO_UPDATED||"worldinfo_updated";if(n?.on&&i){const t=(o,d)=>{const c=String(o||"").trim().replace(/\.json$/i,"");c&&(d&&typeof d=="object"?e.loadedHostWorldbooks.set(c,ee(k(d))):e.loadedHostWorldbooks.delete(c),e.wbDraft&&e.wbDraft.baseName===c&&(e.wbDraft.dirty?Ne():U(!0)),e.modalOpen&&x())};n.on(i,t),e.disposers.push(()=>n.removeListener?.(i,t))}}function qr(){document.readyState==="loading"?document.addEventListener("DOMContentLoaded",()=>es(),{once:!0}):setTimeout(()=>es(),0)}function Us(){e.initialized=!1;for(const a of e.disposers.splice(0))try{a()}catch{}Jt(),document.getElementById("stm_ps_confirm_dialog")?.remove(),document.getElementById("stm_ps_workbench_modal")?.remove(),document.getElementById("st_ps_topbar_holder")?.remove(),document.getElementById("st_ps_wand_menu_item")?.remove(),document.getElementById("st_ps_settings_panel")?.remove()}function Jr(){Us()}async function ts(){e.initialized||await es()}async function Yr(a,n="manage_preset"){await ts();let r=document.getElementById("stm_ps_workbench_modal");r?r.classList.add("stm-embedded-stitcher"):(r=document.createElement("div"),r.id="stm_ps_workbench_modal",r.className="st-ps-modal-root stm-embedded-stitcher",Rs(r)),r.parentElement!==a&&(a.innerHTML="",a.appendChild(r)),await xe(n)}function Xr(){gt(),e.modalOpen=!1;const a=document.getElementById("stm_ps_workbench_modal");a&&a.classList.contains("stm-embedded-stitcher")&&(a.hidden=!0,a.innerHTML="",a.remove())}async function Zr(a="preset"){await ts();const n=document.getElementById("stm_ps_workbench_modal");n&&n.classList.contains("stm-embedded-stitcher")&&(n.classList.remove("stm-embedded-stitcher"),document.body.appendChild(n)),await xe(a)}export{J as buildPresetGroupingModel,ts as ensureBundledStitcherInitialized,E as extractPresetInspectItems,Yr as mountInlineStitcher,qr as onActivate,Jr as onClean,Us as onDisable,Zr as openStandaloneStitcherModal,Xr as unmountInlineStitcher};
