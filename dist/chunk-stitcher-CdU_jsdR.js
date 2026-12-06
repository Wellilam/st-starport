const V="st-prompt-stitcher",zs="third-party/st-prompt-stitcher",Vs="1.5.2",Hs="st_ps_last_update_check_ts",qs="st_ps_update_available_cache",He=Object.freeze({main:{label:"Main 主提示词",isPureMarker:!1},worldInfoBefore:{label:"世界书 (角色前)",isPureMarker:!0},personaDescription:{label:"User 人设描述",isPureMarker:!0},charDescription:{label:"角色设定描述",isPureMarker:!0},charPersonality:{label:"角色性格",isPureMarker:!0},scenario:{label:"场景设定",isPureMarker:!0},enhanceDefinitions:{label:"Enhance 增强定义",isPureMarker:!1},nsfw:{label:"Auxiliary 辅助提示词",isPureMarker:!1},worldInfoAfter:{label:"世界书 (角色后)",isPureMarker:!0},dialogueExamples:{label:"示例对话",isPureMarker:!0},chatHistory:{label:"聊天记录 (Chat History)",isPureMarker:!0},jailbreak:{label:"底部指令 (Post-History)",isPureMarker:!1}}),Js=Object.freeze(["main","worldInfoBefore","charDescription","charPersonality","scenario","enhanceDefinitions","nsfw","worldInfoAfter","dialogueExamples","chatHistory","jailbreak"]),Ys=Object.freeze(["main","worldInfoBefore","personaDescription","charDescription","charPersonality","scenario","enhanceDefinitions","nsfw","worldInfoAfter","dialogueExamples","chatHistory","jailbreak"]),qe=Object.freeze({0:"角色前",1:"角色后",2:"注释前",3:"注释后",4:"@D 深度",5:"示例前",6:"示例后",7:"➡️ 锚点"}),Xs=Object.freeze({0:"system",1:"user",2:"assistant"}),Zs=Object.freeze({system:0,user:1,assistant:2}),as=Object.freeze({enabled:!0,showTopbarButton:!0,showWandButton:!0,autoCheckUpdate:!0,lastWorkspaceView:"stitch",ledger:{presets:{},worldbooks:{}}}),e={initialized:!1,disposers:[],modalOpen:!1,workspaceView:"stitch",manageDomain:"preset",manageSearch:"",managePresetFilter:"all_ordered",manageWbFilter:"all",manageSelectedPresetIds:new Set,manageLastClickedPresetId:"",manageSelectedWbUids:new Set,manageLastClickedWbUid:null,manageBatchTargetRow:"1",wbAutoSyncOrderOnMove:!0,wbOrderSortDir:"asc",mode:"preset",convertDir:"preset_to_wb",mobilePane:"left",hostPresetNames:[],hostWorldbookNames:[],apiFetchedWorldbookNames:[],hasFetchedWorldbookListFromApi:!1,hostAccountHandle:"",loadedHostPresets:new Map,loadedHostWorldbooks:new Map,externalFiles:new Map,presetSourceType:"host",presetSourceKey:"",presetSourceFilter:"custom",presetSourceSearch:"",presetSourceGroupMode:"auto",expandedPresetSourceGroupKeys:new Set,sourceGroupsInitializedFor:"",selectedPresetItemIds:new Set,selectedPresetRegexIds:new Set,selectedPresetScriptIds:new Set,lastClickedPresetItemId:"",expandedPresetPreviewIds:new Set,expandedPresetRegexPreviewIds:new Set,expandedPresetScriptPreviewIds:new Set,presetTargetName:"",presetDraft:null,presetAnchorTargetId:"chatHistory",presetAnchorPos:"before",presetDefaultEnable:!0,presetAddSourcePrefix:!1,presetSaveMode:"save_as",presetNewName:"",presetNewNameDirty:!1,presetSwitchActiveAfterSave:!0,presetShowHistoryDrawer:!1,presetTargetGroupMode:"auto",expandedPresetTargetGroupKeys:new Set,targetGroupsInitializedFor:"",expandedTargetPresetIds:new Set,expandedTargetRegexIds:new Set,expandedTargetScriptIds:new Set,wbSourceType:"host",wbSourceKey:"",wbSourceFilter:"all",wbSourceSearch:"",selectedWbItemUids:new Set,lastClickedWbUid:null,expandedWbPreviewUids:new Set,wbTargetName:"",wbUserExplicitlyPickedBlank:!1,wbDraft:null,wbAnchorTargetUid:"__BOTTOM__",wbAnchorPos:"after",wbConflictStrategy:"coexist",wbAddSourcePrefix:!1,wbSaveMode:"save_as",wbNewName:"",wbNewNameDirty:!1,wbShowHistoryDrawer:!1,expandedTargetWbUids:new Set,convToWbTriggerMode:"constant",convToWbDefaultKey:"",convToWbPositionMode:"auto",convToWbDepth:4,convToPresetPositionMode:"auto",convToPresetDepth:4,dragContext:null,pointerDrag:null,pickerOpenFor:"",pickerTab:"preset",pickerSearch:"",insertPickerOpen:!1,insertPickerSearch:"",insertPickerPending:null,insertPickerSelectedRegexIds:new Set,insertPickerSelectedScriptIds:new Set,insertPickerSyncScriptVars:!1,insertPickerSyncPromptGroups:!0,insertPickerMacroMode:"unwrap",justInsertedPresetIds:new Set,justInsertedRegexIds:new Set,justInsertedScriptIds:new Set,justInsertedWbUids:new Set,pendingScrollToInserted:!1,updateAvailable:!1,updateDismissedThisSession:!1,updateScopeGlobal:!1,isCheckingUpdate:!1,isUpdatingExtension:!1,updateCheckTimerId:null,hasShownAutoUpdateToast:!1,hostWorldInfoModule:null,hostPopupModule:null,prevBackHandler:null};function Q(){const i=globalThis.SillyTavern?.getContext?.();if(!i)throw new Error(`[${V}] SillyTavern.getContext() 不可用`);return i}function Qs(){return!!(globalThis.__TAURITAVERN__||globalThis.__TAURITAVERN_MAIN_READY__||globalThis.__TAURI_RUNNING__||globalThis.__TAURI__)}async function er(){const i=globalThis.__TAURITAVERN__?.ready??globalThis.__TAURITAVERN_MAIN_READY__;if(i&&typeof i.then=="function")try{await Promise.race([i,new Promise(a=>setTimeout(a,8e3))])}catch(a){console.warn(`[${V}] 等待 TauriTavern 就绪告警:`,a)}}async function is(){if(!e.hostWorldInfoModule)try{e.hostWorldInfoModule=await import("/scripts/world-info.js")}catch{try{e.hostWorldInfoModule=await import("/scripts/world-info.js")}catch{}}if(!e.hostPopupModule)try{e.hostPopupModule=await import("/scripts/popup.js")}catch{try{e.hostPopupModule=await import("/scripts/popup.js")}catch{}}}function N(i){return String(i??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;")}function _(i){return N(i)}function k(i){if(i==null)return i;if(typeof globalThis.structuredClone=="function")try{return globalThis.structuredClone(i)}catch{}return JSON.parse(JSON.stringify(i))}function C(i,a,s="预设与世界书缝合管理"){const r=globalThis.toastr;if(r&&typeof r[i]=="function"){r[i](a,s);return}console.log(`[${V}] [${i}] ${s}: ${a}`)}function ne(){const i=Q().extensionSettings;(!i[V]||typeof i[V]!="object")&&(i[V]=k(as));const a=i[V];for(const[s,r]of Object.entries(as))a[s]===void 0&&(a[s]=k(r));return(!a.ledger||typeof a.ledger!="object")&&(a.ledger={presets:{},worldbooks:{}}),(!a.ledger.presets||typeof a.ledger.presets!="object")&&(a.ledger.presets={}),(!a.ledger.worldbooks||typeof a.ledger.worldbooks!="object")&&(a.ledger.worldbooks={}),a}function je(){try{Q().saveSettingsDebounced?.()}catch(i){console.warn(`[${V}] saveSettingsDebounced 失败:`,i)}}function ye(){try{const i=Q();if(typeof i.getRequestHeaders=="function")return{...i.getRequestHeaders(),"Content-Type":"application/json"}}catch{}return{"Content-Type":"application/json"}}function Je(i,a){const s=String(i||"export.json").endsWith(".json")?String(i):`${i}.json`,r=JSON.stringify(a,null,2),t=new Blob([r],{type:"application/json;charset=utf-8"}),n=URL.createObjectURL(t),o=document.createElement("a");o.href=n,o.download=s,o.style.display="none",document.body.appendChild(o),o.click(),setTimeout(()=>{o.remove(),URL.revokeObjectURL(n)},1500)}function Ye(i,a="未命名"){return String(i??"").trim().replace(/\.(jsonl|json)$/i,"").replace(/[\\/:*?"<>|]+/g,"_").replace(/\s+/g," ").trim()||a}function le(){try{return Q().getPresetManager?.("openai")||null}catch{return null}}function ue(){const i=le();if(!i)return"";try{return String(i.getSelectedPresetName?.()||"").trim()}catch{return""}}const tr=Object.freeze([["chat_completion_source","chat_completion_source",!0],["temperature","temp_openai",!1],["frequency_penalty","freq_pen_openai",!1],["presence_penalty","pres_pen_openai",!1],["top_p","top_p_openai",!1],["top_k","top_k_openai",!1],["top_a","top_a_openai",!1],["min_p","min_p_openai",!1],["repetition_penalty","repetition_penalty_openai",!1],["max_context_unlocked","max_context_unlocked",!1],["group_models","group_models",!0],["sort_models","sort_models",!0],["openai_model","openai_model",!0],["claude_model","claude_model",!0],["openrouter_model","openrouter_model",!0],["openrouter_use_fallback","openrouter_use_fallback",!0],["openrouter_providers","openrouter_providers",!0],["openrouter_quantizations","openrouter_quantizations",!0],["openrouter_allow_fallbacks","openrouter_allow_fallbacks",!0],["openrouter_middleout","openrouter_middleout",!0],["tool_reasoning_mode","tool_reasoning_mode",!1],["ai21_model","ai21_model",!0],["mistralai_model","mistralai_model",!0],["cohere_model","cohere_model",!0],["perplexity_model","perplexity_model",!0],["groq_model","groq_model",!0],["chutes_model","chutes_model",!0],["siliconflow_model","siliconflow_model",!0],["siliconflow_endpoint","siliconflow_endpoint",!0],["minimax_model","minimax_model",!0],["minimax_endpoint","minimax_endpoint",!0],["electronhub_model","electronhub_model",!0],["nanogpt_model","nanogpt_model",!0],["nanogpt_provider","nanogpt_provider",!0],["nanogpt_payg_override","nanogpt_payg_override",!0],["deepseek_model","deepseek_model",!0],["aimlapi_model","aimlapi_model",!0],["xai_model","xai_model",!0],["pollinations_model","pollinations_model",!0],["pollinations_endpoint","pollinations_endpoint",!0],["moonshot_model","moonshot_model",!0],["fireworks_model","fireworks_model",!0],["cometapi_model","cometapi_model",!0],["custom_model","custom_model",!0],["custom_url","custom_url",!0],["custom_include_body","custom_include_body",!0],["custom_exclude_body","custom_exclude_body",!0],["custom_include_headers","custom_include_headers",!0],["custom_prompt_post_processing","custom_prompt_post_processing",!0],["google_model","google_model",!0],["vertexai_model","vertexai_model",!0],["zai_model","zai_model",!0],["zai_endpoint","zai_endpoint",!0],["workers_ai_model","workers_ai_model",!0],["workers_ai_account_id","workers_ai_account_id",!0],["openai_max_context","openai_max_context",!1],["openai_max_tokens","openai_max_tokens",!1],["names_behavior","names_behavior",!1],["send_if_empty","send_if_empty",!1],["impersonation_prompt","impersonation_prompt",!1],["new_chat_prompt","new_chat_prompt",!1],["new_group_chat_prompt","new_group_chat_prompt",!1],["new_example_chat_prompt","new_example_chat_prompt",!1],["continue_nudge_prompt","continue_nudge_prompt",!1],["bias_preset_selected","bias_preset_selected",!1],["reverse_proxy","reverse_proxy",!0],["wi_format","wi_format",!1],["scenario_format","scenario_format",!1],["personality_format","personality_format",!1],["group_nudge_prompt","group_nudge_prompt",!1],["stream_openai","stream_openai",!1],["prompts","prompts",!1],["prompt_order","prompt_order",!1],["show_external_models","show_external_models",!0],["proxy_password","proxy_password",!0],["assistant_prefill","assistant_prefill",!1],["assistant_impersonation","assistant_impersonation",!1],["use_sysprompt","use_sysprompt",!1],["vertexai_auth_mode","vertexai_auth_mode",!0],["vertexai_region","vertexai_region",!0],["vertexai_express_project_id","vertexai_express_project_id",!0],["squash_system_messages","squash_system_messages",!1],["media_inlining","media_inlining",!1],["inline_image_quality","inline_image_quality",!1],["continue_prefill","continue_prefill",!1],["continue_postfix","continue_postfix",!1],["function_calling","function_calling",!1],["tool_call_recurse_limit","tool_call_recurse_limit",!1],["show_thoughts","show_thoughts",!1],["reasoning_effort","reasoning_effort",!1],["verbosity","verbosity",!1],["enable_web_search","enable_web_search",!1],["seed","seed",!1],["n","n",!1],["bypass_status_check","bypass_status_check",!0],["request_images","request_images",!1],["request_image_aspect_ratio","request_image_aspect_ratio",!1],["request_image_resolution","request_image_resolution",!1],["azure_base_url","azure_base_url",!0],["azure_deployment_name","azure_deployment_name",!0],["azure_api_version","azure_api_version",!0],["azure_openai_model","azure_openai_model",!0]]);function ns(i){if(!i)return null;let a=i;if(typeof a=="string")try{a=JSON.parse(a)}catch{return null}return a&&typeof a=="object"&&!Array.isArray(a)?a:null}function We(i){const a=String(i||"").trim();if(!a)return null;const s=le();if(!s)return null;try{const{presets:r,preset_names:t}=s.getPresetList?.("openai")||s.getPresetList?.()||{};let n=null;if(Array.isArray(r)&&t){let o=-1;if(Array.isArray(t))o=t.indexOf(a),o<0&&(o=t.findIndex(d=>String(d||"").trim().toLowerCase()===a.toLowerCase()));else if(typeof t=="object")if(t[a]!==void 0)o=Number(t[a]);else{const d=Object.keys(t).find(c=>c.trim().toLowerCase()===a.toLowerCase());d!==void 0&&(o=Number(t[d]))}Number.isInteger(o)&&o>=0&&r[o]&&(n=ns(r[o]))}if(!n){const o=s.getAllPresets?.();(!Array.isArray(o)||o.includes(a))&&(n=ns(s.getCompletionPresetByName?.(a)))}return n?k(n):null}catch(r){return console.warn(`[${V}] 读取预设 "${a}" 失败:`,r),null}}function Xe(i){const a=String(i||"").trim();if(!a)return null;const s=ue();if(!s||s.toLowerCase()!==a.toLowerCase())return null;const r=We(s)||We(a)||e.loadedHostPresets.get(a)||{};try{const n=Q()?.chatCompletionSettings;if(n&&typeof n=="object"&&!Array.isArray(n)&&Array.isArray(n.prompts)&&n.prompts.length>0){const o=k(r),d=n.bind_preset_to_connection!==!1;for(const[b,h,w]of tr)w&&!d&&o[b]!==void 0||(n[h]!==void 0?o[b]=k(n[h]):n[b]!==void 0&&(o[b]=k(n[b])));const c={...r.extensions||{},...n.extensions||{}};o.extensions=k(c);const p=H(o),l=p.prompt_order?.find(b=>Number(b?.character_id)===100001),g=p.prompt_order?.find(b=>Number(b?.character_id)===1e5);if(Array.isArray(l?.order)&&Array.isArray(g?.order)){const b=new Map(l.order.map(h=>[String(h?.identifier||""),!!h?.enabled]));for(const h of g.order){const w=String(h?.identifier||"");b.has(w)&&(h.enabled=b.get(w))}}return p}}catch{}const t=le();if(t&&typeof t.getPresetSettings=="function")try{const n=t.getPresetSettings(s);if(n&&typeof n=="object"&&!Array.isArray(n)&&Array.isArray(n.prompts)&&n.prompts.length>0){const o={...r.extensions||{},...n.extensions||{}};return H(k({...r,...n,extensions:o}))}}catch(n){console.warn(`[${V}] pm.getPresetSettings 读取异常:`,n)}return null}function vt(){const i=ue();if(!i)return null;const a=Xe(i);return a&&e.loadedHostPresets.set(i,k(a)),a}function Ce(){const i=le(),a=new Set,s=[],r=t=>{const n=String(t??"").trim();!n||n==="---"||n.startsWith("--")||n.startsWith("—")||a.has(n)||(a.add(n),s.push(n))};if(i){try{const t=i.getAllPresets?.();if(Array.isArray(t))for(const n of t)r(n)}catch(t){console.warn(`[${V}] pm.getAllPresets 读取异常:`,t)}try{const t=(i.getPresetList?.("openai")||i.getPresetList?.())?.preset_names;if(Array.isArray(t))for(const n of t)r(n);else if(t&&typeof t=="object")for(const n of Object.keys(t))r(n)}catch(t){console.warn(`[${V}] pm.getPresetList 读取异常:`,t)}}return document.querySelectorAll("#settings_preset_openai option").forEach(t=>{t.value===""||t.disabled||r(t.textContent)}),e.hostPresetNames=s,s}function be(i){const a=String(i||"").trim();if(!a)return null;const s=Xe(a);if(s)return e.loadedHostPresets.set(a,k(s)),k(s);const r=We(a);if(r){const t=H(k(r));return e.loadedHostPresets.set(a,t),k(t)}return e.loadedHostPresets.has(a)?k(e.loadedHostPresets.get(a)):null}async function os(){if(e.hostAccountHandle)return e.hostAccountHandle;try{const i=await fetch("/api/bootstrap/metadata",{credentials:"same-origin",cache:"no-store",headers:{Accept:"application/json"}});if(i.ok){const a=await i.json();if(typeof a?.account=="string"&&a.account.trim())return e.hostAccountHandle=a.account.trim(),e.hostAccountHandle}}catch{}return""}async function _t(i,{forceBackendRefresh:a=!1}={}){const s=String(i||"").trim();if(!s)return null;const r=Xe(s);if(r)return e.loadedHostPresets.set(s,k(r)),k(r);if(a){const t=We(s);if(t){const n=H(k(t));return e.loadedHostPresets.set(s,n),k(n)}}else{const t=be(s);if(t)return t}try{const t=Q();if(typeof t.readPresetDocument=="function"){const n=await t.readPresetDocument("openai",s);if(n&&typeof n=="object"&&!Array.isArray(n)){const o=H(k(n));return e.loadedHostPresets.set(s,o),k(o)}}}catch{}try{const t=await os(),n=t?[`/api/presets/get?account=${encodeURIComponent(t)}&apiId=openai&name=${encodeURIComponent(s)}`,`/api/presets/get?apiId=openai&name=${encodeURIComponent(s)}`]:[`/api/presets/get?apiId=openai&name=${encodeURIComponent(s)}`];for(const o of n){const d=await fetch(o,{headers:ye(),cache:"no-store"});if(!d.ok)continue;const c=await d.json(),p=c&&typeof c=="object"&&c.value&&typeof c.value=="object"?c.value:c;if(p&&typeof p=="object"&&!Array.isArray(p)){const l=H(p);return e.loadedHostPresets.set(s,l),k(l)}}}catch(t){console.warn(`[${V}] 异步拉取预设 "${s}" 跳过:`,t)}return be(s)}function ds(i,a){const s=le();if(!s)return!1;try{const{presets:r,preset_names:t}=s.getPresetList?.("openai")||s.getPresetList?.()||{};if(!Array.isArray(r)||!t)return!1;let n=-1;if(Array.isArray(t))n=t.findIndex(o=>String(o||"").trim().toLowerCase()===String(i||"").trim().toLowerCase());else if(typeof t=="object"){const o=Object.keys(t).find(d=>d.trim().toLowerCase()===String(i||"").trim().toLowerCase());o!==void 0&&(n=Number(t[o]))}if(Number.isInteger(n)&&n>=0&&n<r.length)return r[n]=k(a),!0}catch{}return!1}function sr(i=350){try{const a=Q(),s=a?.eventSource,r=a?.event_types?.OAI_PRESET_CHANGED_AFTER||"oai_preset_changed_after";return!s||typeof s.once!="function"?Promise.resolve():new Promise(t=>{let n=!1,o=0;const d=()=>{if(!n){n=!0,o&&clearTimeout(o);try{s.removeListener?.(r,d)}catch{}t()}};o=setTimeout(d,i),s.once(r,d)})}catch{return Promise.resolve()}}async function $t(i,a,{switchActive:s=!0,silentDiskAndMemoryOnly:r=!1}={}){const t=Ye(i,"缝合预设"),n=H(k(a)),o=le(),d=ue(),c=!!d&&d.toLowerCase()===t.toLowerCase(),p=h=>{try{const w=Q(),v=ue();if(w?.chatCompletionSettings&&v&&v.toLowerCase()===String(h||"").toLowerCase()){const u={...w.chatCompletionSettings.extensions||{},...n.extensions||{},regex_scripts:k(n.extensions?.regex_scripts||[])};n.extensions?.tavern_helper!==void 0&&(u.tavern_helper=k(n.extensions.tavern_helper)),n.extensions?.baibaiToolkit!==void 0&&(u.baibaiToolkit=k(n.extensions.baibaiToolkit)),n.extensions?.luker!==void 0&&(u.luker=k(n.extensions.luker)),w.chatCompletionSettings.extensions=u,w.promptManager?.serviceSettings&&typeof w.promptManager.serviceSettings=="object"&&(w.promptManager.serviceSettings.extensions=k(u)),w.eventTypes?.OAI_PRESET_IMPORT_READY&&w.eventSource?.emit?.(w.eventTypes.OAI_PRESET_IMPORT_READY,{presetName:v,data:n})}}catch{}};if(o&&typeof o.savePreset=="function"){const h=!!We(t);if(r||!s&&!c&&h){await o.savePreset(t,n,{skipUpdate:!0}),ds(t,n),Ce();const u=e.hostPresetNames.includes(t)?t:e.hostPresetNames.find(y=>y.toLowerCase()===t.toLowerCase())||t;return e.loadedHostPresets.set(u,k(n)),p(u),u}const w=sr(350);await o.savePreset(t,n,{skipUpdate:!1,select:!!s}),await w,Ce();const v=e.hostPresetNames.includes(t)?t:e.hostPresetNames.find(u=>u.toLowerCase()===t.toLowerCase())||t;if(e.loadedHostPresets.set(v,k(n)),!s&&d&&d.toLowerCase()!==v.toLowerCase())try{const u=o.findPreset?.(d);u!=null&&u!==""&&await o.selectPreset?.(u)}catch{}return p(v),v}const l=await fetch("/api/presets/save",{method:"POST",headers:ye(),body:JSON.stringify({preset:n,name:t,apiId:"openai"})});if(!l.ok)throw new Error(`保存预设失败 (HTTP ${l.status})`);const g=await l.json(),b=String(g?.name||t);return ds(b,n),e.loadedHostPresets.set(b,k(n)),Ce(),p(b),b}function Ze(i){const a=String(i??"").trim();return!!(!a||a==="---"||a.startsWith("--")||a.startsWith("—")||/^[-—\s]*pick to edit/i.test(a)||/^[-—\s]*world info not found/i.test(a)||/^[-—\s]*select/i.test(a)||a.includes("未找到世界书")||a.includes("选择以编辑")||a.includes("请选择"))}function Be(){const i=new Set,a=[],s=r=>{const t=String(r??"").trim();Ze(t)||i.has(t)||(i.add(t),a.push(t))};if(Array.isArray(e.apiFetchedWorldbookNames))for(const r of e.apiFetchedWorldbookNames)s(r);try{const r=Q();if(typeof r.getWorldInfoNames=="function"){const t=r.getWorldInfoNames();if(Array.isArray(t))for(const n of t)s(n)}if(Array.isArray(r.world_names))for(const t of r.world_names)s(t)}catch{}if(Array.isArray(globalThis.world_names))for(const r of globalThis.world_names)s(r);if(Array.isArray(e.hostWorldInfoModule?.world_names))for(const r of e.hostWorldInfoModule.world_names)s(r);if(a.length===0)for(const r of["#world_editor_select option","#world_info option","#character_world option","#persona_description_lorebook option"])document.querySelectorAll(r).forEach(t=>{t.value===""||t.disabled||s(t.textContent)});return e.hostWorldbookNames=a,a}async function rr({force:i=!1}={}){if(!i){const a=Be();if(a.length>0)return e.hasFetchedWorldbookListFromApi=!0,a;if(e.hasFetchedWorldbookListFromApi&&e.hostWorldbookNames.length>0)return e.hostWorldbookNames}e.hasFetchedWorldbookListFromApi=!0;try{const a=await fetch("/api/worldinfo/list",{method:"POST",headers:ye(),body:JSON.stringify({}),cache:"no-store"});if(a.ok){const s=await a.json(),r=Array.isArray(s)?s.map(t=>typeof t=="string"?t.trim():String(t?.file_id||t?.name||"").trim()).filter(t=>!Ze(t)):Array.isArray(s?.names)?s.names.map(t=>String(t||"").trim()).filter(t=>!Ze(t)):[];if(r.length>0)return e.apiFetchedWorldbookNames=r,Be()}}catch{}return Be()}function ar(i){try{const a=document.getElementById("WorldInfo");if(!(a&&!a.classList?.contains("closedDrawer")))return null;const s=document.querySelector("#world_editor_select option:checked")?.textContent?.trim();if(!s||s!==i)return null;const r=e.hostWorldInfoModule?.worldInfoCache;if(r?.has?.(i)){const t=r.get(i);if(t&&typeof t=="object")return ee(t)}}catch{}return null}async function Ke(i,{forceRefresh:a=!1}={}){const s=String(i||"").trim().replace(/\.json$/i,"");if(!s||s==="__NEW_BLANK__"||Ze(s))return{entries:{}};if(!a&&e.loadedHostWorldbooks.has(s))return k(e.loadedHostWorldbooks.get(s));const r=t=>{const n=ar(s);if(!n)return t;const o=Object.keys(n.entries||{}).length,d=Object.keys(t.entries||{}).length;return o!==d||JSON.stringify(n)!==JSON.stringify(t)?n:t};try{const t=await fetch("/api/worldinfo/get",{method:"POST",headers:ye(),body:JSON.stringify({name:s}),cache:"no-store"});if(t.ok){const n=await t.json(),o=n&&typeof n=="object"&&n.value&&typeof n.value=="object"?n.value:n;if(o&&typeof o=="object"){const d=r(ee(o));return e.loadedHostWorldbooks.set(s,d),k(d)}}}catch{}try{const t=Q();if(typeof t.loadWorldInfo=="function"){a&&e.hostWorldInfoModule?.worldInfoCache?.delete?.(s);const n=await t.loadWorldInfo(s);if(n&&typeof n=="object"){const o=ee(n);return e.loadedHostWorldbooks.set(s,o),k(o)}}}catch(t){console.warn(`[${V}] loadWorldInfo("${s}") 失败:`,t)}try{const t=await os();if(t){const n=await fetch(`/api/worldinfo/get?account=${encodeURIComponent(t)}&name=${encodeURIComponent(s)}`,{headers:ye(),cache:"no-store"});if(n.ok){const o=await n.json(),d=o&&typeof o=="object"&&o.value&&typeof o.value=="object"?o.value:o;if(d&&typeof d=="object"){const c=ee(d);return e.loadedHostWorldbooks.set(s,c),k(c)}}}}catch{}if(e.loadedHostWorldbooks.has(s))return k(e.loadedHostWorldbooks.get(s));throw new Error(`读取世界书 "${s}" 失败`)}async function cs(i,a){const s=Ye(i,"缝合世界书"),r=ee(k(a)),t=Q();let n=!1;if(typeof t.saveWorldInfo=="function")try{await t.saveWorldInfo(s,r,!0),n=!0}catch(o){console.warn(`[${V}] ctx.saveWorldInfo 回退到 /api/worldinfo/edit:`,o)}if(!n){const o=await fetch("/api/worldinfo/edit",{method:"POST",headers:ye(),body:JSON.stringify({name:s,data:r})});if(!o.ok)throw new Error(`保存世界书失败 (HTTP ${o.status})`)}e.loadedHostWorldbooks.set(s,k(r));try{await is(),e.hostWorldInfoModule?.worldInfoCache?.delete?.(s),typeof t.updateWorldInfoList=="function"?await t.updateWorldInfoList():typeof e.hostWorldInfoModule?.updateWorldInfoList=="function"&&await e.hostWorldInfoModule.updateWorldInfoList()}catch(o){console.warn(`[${V}] 刷新世界书下拉列表提示:`,o)}return Be(),e.hostWorldbookNames.includes(s)||e.hostWorldbookNames.push(s),s}function St(i){return!i||typeof i!="object"?!1:i.marker===!0?!0:!!He[i.identifier]?.isPureMarker}function ps(i){return!i||typeof i!="object"?!1:St(i)||i.system_prompt===!0?!0:!!He[i.identifier]}function se(i){if(!i||!Array.isArray(i.prompt_order))return null;const a=i.prompt_order.find(s=>Number(s?.character_id)===100001)||i.prompt_order.find(s=>Number(s?.character_id)===1e5)||i.prompt_order[0];return Array.isArray(a?.order)?a.order:null}function H(i){const a=i&&typeof i=="object"?i:{};Array.isArray(a.prompts)||(a.prompts=[]);const s=new Set(a.prompts.map(d=>String(d?.identifier||"")).filter(Boolean));for(const[d,c]of Object.entries(He))s.has(d)||(c.isPureMarker?a.prompts.push({identifier:d,name:c.label,system_prompt:!0,marker:!0}):a.prompts.push({identifier:d,name:c.label,system_prompt:!0,marker:!1,role:"system",content:""}),s.add(d));Array.isArray(a.prompt_order)||(a.prompt_order=[]);const r=(d,c)=>{let p=a.prompt_order.find(l=>Number(l?.character_id)===d);if(!p){const l=se(a);p={character_id:d,order:l?k(l):c.map(g=>({identifier:g,enabled:g!=="enhanceDefinitions"}))},a.prompt_order.push(p)}Array.isArray(p.order)||(p.order=c.map(l=>({identifier:l,enabled:l!=="enhanceDefinitions"})))};r(1e5,Js),r(100001,Ys),(!a.extensions||typeof a.extensions!="object"||Array.isArray(a.extensions))&&(a.extensions={});const t=Array.isArray(a.extensions.regex_scripts)?a.extensions.regex_scripts:Array.isArray(a.regex_scripts)?a.regex_scripts:Array.isArray(a.extensions.regex)?a.extensions.regex:[],n=new Set;a.extensions.regex_scripts=t.filter(d=>d&&typeof d=="object"&&!Array.isArray(d)).map((d,c)=>rt(d,c,n));const o=q(a);if(o.present){const d=new Set,c=o.scripts.filter(p=>p&&typeof p=="object"&&!Array.isArray(p)).map((p,l)=>Qe(p,l,d));ge(a.extensions,{scripts:c,variables:o.variables,baseContainer:o})}return a}function ls(i){return!i||typeof i!="object"||Array.isArray(i)?{}:(i.type==="script"||i.type==="folder")&&i.value&&typeof i.value=="object"&&!Array.isArray(i.value)?{...k(i.value),type:i.type}:k(i)}function ve(i){if(!i||typeof i!="object"||Array.isArray(i))return!1;const a=(i.type==="script"||i.type==="folder")&&i.value&&typeof i.value=="object"&&!Array.isArray(i.value)?{...i.value,type:i.type}:i;return a.type==="script"&&typeof a.content=="string"||a.type==="folder"&&(Array.isArray(a.scripts)||Array.isArray(a.value))?!0:typeof a.content=="string"&&(Object.hasOwn(a,"button")||Object.hasOwn(a,"buttons")||Object.hasOwn(a,"export_with"))&&!Object.hasOwn(a,"key")&&!Object.hasOwn(a,"uid")&&!Object.hasOwn(a,"findRegex")}function q(i){const a=i?.extensions?.tavern_helper??i?.tavern_helper;if(a==null)return{present:!1,isTupleArray:!1,scripts:[],variables:{},restObj:{},restTuples:[]};if(Array.isArray(a)){let s=[],r={};const t=[];for(const n of a)if(Array.isArray(n)&&n.length>=2){const[o,d]=n;o==="scripts"&&Array.isArray(d)?s=k(d):o==="variables"&&d&&typeof d=="object"&&!Array.isArray(d)?r=k(d):t.push(k(n))}return{present:!0,isTupleArray:!0,scripts:s,variables:r,restObj:{},restTuples:t}}if(typeof a=="object"){const s=k(a),r=Array.isArray(s.scripts)?s.scripts:[],t=s.variables&&typeof s.variables=="object"&&!Array.isArray(s.variables)?s.variables:{};return delete s.scripts,delete s.variables,{present:!0,isTupleArray:!1,scripts:r,variables:t,restObj:s,restTuples:[]}}return{present:!1,isTupleArray:!1,scripts:[],variables:{},restObj:{},restTuples:[]}}function ge(i,{scripts:a=[],variables:s={},baseContainer:r=null}={}){if(!i||typeof i!="object")return;const t=Array.isArray(a)&&a.length>0,n=s&&typeof s=="object"&&Object.keys(s).length>0;if(!(!r?.present&&!t&&!n)){if(r?.isTupleArray){i.tavern_helper=[...r.restTuples||[],["scripts",k(a)],["variables",k(s||{})]];return}i.tavern_helper={...r?.restObj||{},scripts:k(a),variables:k(s||{})}}}function us(i,a){if(i&&typeof i=="object"&&!Array.isArray(i)){const s=Array.isArray(i.buttons)?i.buttons.filter(r=>r&&typeof r=="object").map(r=>({...r,name:String(r.name??"").trim(),visible:r.visible!==!1})).filter(r=>r.name):[];return{...i,enabled:i.enabled!==!1,buttons:s}}return Array.isArray(a)?{enabled:!0,buttons:a.filter(s=>s&&typeof s=="object").map(s=>({...s,name:String(s.name??"").trim(),visible:s.visible!==!1})).filter(s=>s.name)}:{enabled:!0,buttons:[]}}function Qe(i,a=0,s=null){const r=ls(i),t=(d,c="sc",p=0)=>{const l=String(d||"").trim();if(l&&(!s||!s.has(l)))return s&&s.add(l),l;let g="",b=0;do g=`st_ps_${c}_${Date.now().toString(36)}_${a}_${p}_${Math.random().toString(36).slice(2,6)}${b?`_${b}`:""}`,b+=1;while(s&&s.has(g));return s&&s.add(g),g};if(r.type==="folder"||Array.isArray(r.scripts)||Array.isArray(r.value)){const d=t(r.id,"fd",0),c=(Array.isArray(r.scripts)?r.scripts:Array.isArray(r.value)?r.value:[]).filter(l=>l&&typeof l=="object"&&!Array.isArray(l)).map((l,g)=>{const b=ls(l),h=t(b.id,"sc",g+1),w=us(b.button,b.buttons);return{...b,type:"script",id:h,name:String(b.name??`子脚本_${g+1}`).trim(),enabled:b.enabled!==!1,content:String(b.content??""),info:String(b.info??""),button:w,data:b.data&&typeof b.data=="object"&&!Array.isArray(b.data)?b.data:{},export_with:b.export_with&&typeof b.export_with=="object"?{...b.export_with,data:b.export_with.data!==!1,button:b.export_with.button!==!1}:{data:!0,button:!0}}}),p={...r,type:"folder",id:d,name:String(r.name??`脚本夹_${a+1}`).trim(),enabled:r.enabled!==!1,icon:String(r.icon??"fa-folder"),color:String(r.color??""),scripts:c};return Object.hasOwn(r,"value")&&!Object.hasOwn(r,"scripts")?delete p.value:Object.hasOwn(r,"value")&&(p.value=k(c)),p}const n=t(r.id,"sc",0),o=us(r.button,r.buttons);return{...r,type:"script",id:n,name:String(r.name??`助手脚本_${a+1}`).trim(),enabled:r.enabled!==!1,content:String(r.content??""),info:String(r.info??""),button:o,data:r.data&&typeof r.data=="object"&&!Array.isArray(r.data)?r.data:{},export_with:r.export_with&&typeof r.export_with=="object"?{...r.export_with,data:r.export_with.data!==!1,button:r.export_with.button!==!1}:{data:!0,button:!0}}}function Le(i){return q(i).variables||{}}function oe(i){if(!i||typeof i!="object")return[];const a=q(i);if(!a.scripts.length)return[];const s=new Set;return a.scripts.filter(r=>r&&typeof r=="object"&&!Array.isArray(r)).map((r,t)=>{const n=Qe(r,t,s);if(n.type==="folder"){const l=Array.isArray(n.scripts)?n.scripts:[],g=[];let b=0,h=0;for(const v of l){const u=String(v.content||"");if(b+=u.length,h+=u?u.split(/\r?\n/).length:0,v.button?.enabled!==!1&&Array.isArray(v.button?.buttons))for(const y of v.button.buttons)y?.name&&g.push(y.name)}const w=l.map((v,u)=>`// [${u+1}/${l.length}] ${v.name} (${v.enabled!==!1?"启用":"停用"})
${String(v.content||"")}`).join(`

`);return{id:n.id,isFolder:!0,name:n.name,enabled:n.enabled!==!1,content:w,info:"",childCount:l.length,lineCount:h,charCount:b,buttonNames:g,scopeLabel:`脚本夹·${l.length}项`,raw:n}}const o=String(n.content||""),d=o?o.split(/\r?\n/).length:0,c=n.button?.enabled!==!1&&Array.isArray(n.button?.buttons)?n.button.buttons.map(l=>String(l?.name||"").trim()).filter(Boolean):[],p=c.length===0?"无按钮":c.length===1?`按钮:${c[0]}`:`按钮:${c[0]}+${c.length-1}`;return{id:n.id,isFolder:!1,name:n.name,enabled:n.enabled!==!1,content:o,info:String(n.info||""),childCount:0,lineCount:d,charCount:o.length,buttonNames:c,scopeLabel:p,raw:n}})}function xt(i){const a=String(i??""),s=[];let r=0;for(;r<a.length-1;){if(a[r]==="{"&&a[r+1]==="{"){const t=r;let n=r+2,o=1;for(;n<a.length-1&&o>0;)a[n]==="{"&&a[n+1]==="{"?(o+=1,n+=2):a[n]==="}"&&a[n+1]==="}"?(o-=1,n+=2):n+=1;if(o===0){s.push({start:t,end:n,inner:a.slice(t+2,n-2),raw:a.slice(t,n)}),r=n;continue}}r+=1}return s}function kt(i){const a=String(i??""),s=a.trim();if(!s)return{kind:"other"};if(s.startsWith("//"))return{kind:"comment"};if(s.toLowerCase()==="trim")return{kind:"trim"};const r=a.indexOf("::");if(r<0)return{kind:"other"};const t=a.slice(0,r).trim().toLowerCase(),n=a.slice(r+2);if(t==="setvar"||t==="addvar"||t==="setglobalvar"||t==="addglobalvar"){const o=n.indexOf("::"),d=(o>=0?n.slice(0,o):n).trim(),c=o>=0?n.slice(o+2):"";return d?{kind:"write",op:t,varName:d,valBody:c,isReset:c.trim().length===0}:{kind:"other"}}if(t==="getvar"||t==="getglobalvar"||t==="var"){const o=n.indexOf("::"),d=(o>=0?n.slice(0,o):n).trim();return d?{kind:"read",op:t,varName:d}:{kind:"other"}}return{kind:"other"}}function et(i,a){const s=xt(i);for(const r of s){const t=kt(r.inner);t.kind==="read"?a.add(t.varName):t.kind==="write"&&t.valBody?et(t.valBody,a):r.inner.includes("{{")&&et(r.inner,a)}}function Ae(i){const a=String(i??"");if(!a.includes("{{"))return{setVarsNonEmpty:[],resetVars:[],getVars:[],isPureSetvarWrapper:!1,isPureResetHeader:!1};const s=xt(a),r=[],t=[],n=new Set;let o=0;const d=[];for(const b of s){b.start>o&&d.push(a.slice(o,b.start)),o=b.end;const h=kt(b.inner);h.kind==="write"?h.isReset?t.push(h.varName):(r.push({name:h.varName,body:h.valBody,op:h.op}),et(h.valBody,n)):h.kind==="read"?n.add(h.varName):h.kind==="trim"||h.kind==="comment"||(d.push(b.raw),b.inner.includes("{{")&&et(b.inner,n))}o<a.length&&d.push(a.slice(o));const c=d.join("").trim(),p=[...n],l=c.length===0&&r.length>0&&p.length===0,g=c.length===0&&r.length===0&&t.length>0&&p.length===0;return{setVarsNonEmpty:r,resetVars:t,getVars:p,isPureSetvarWrapper:l,isPureResetHeader:g}}function bs(i){const a=String(i??"");if(!a.includes("{{"))return a;const s=xt(a);if(s.length===0)return a;let r=0;const t=[];for(const n of s){n.start>r&&t.push(a.slice(r,n.start)),r=n.end;const o=kt(n.inner);if(o.kind==="write"){if(!o.isReset){const d=o.valBody.replace(/^\r?\n/,"").replace(/\r?\n$/,"");t.push(d)}}else o.kind==="trim"||t.push(n.raw)}return r<a.length&&t.push(a.slice(r)),t.join("").replace(/^\s*\r?\n/,"").trim()}function At(i){const a=new Map,s=new Map,r=new Map,t=new Map,n=(o,d,c)=>{const p=String(d||"").trim().toLowerCase();p&&(o.has(p)||o.set(p,new Set),o.get(p).add(c))};for(const o of i||[]){if(!o||o.isPureMarker)continue;const d=Ae(o.content);a.set(o.identifier,d);for(const c of d.setVarsNonEmpty)n(r,c.name,o.identifier);for(const c of d.resetVars)n(t,c,o.identifier);for(const c of d.getVars)n(s,c,o.identifier)}return{byItemId:a,readersByVar:s,writersByVar:r,resetsByVar:t}}function It(i,a,s){if(!Array.isArray(i)||i.length===0)return{isolatedWrapperItems:[],companionChainItems:[],unfedGateItems:[],suggestedEnabledWriterItems:[]};const r=Array.isArray(a)?a:[],t=new Map(r.map(y=>[y.identifier,y])),n=At(r),o=E(s),d=At(o),c=new Set(i.map(y=>y.identifier)),p=new Set,l=new Set;for(const y of i){const f=n.byItemId.get(y.identifier)||Ae(y.content);for(const A of f.getVars)p.add(A.trim().toLowerCase());for(const A of f.setVarsNonEmpty)l.add(A.name.trim().toLowerCase())}const g=[],b=new Set;for(const y of i){const f=n.byItemId.get(y.identifier)||Ae(y.content);if(!f.isPureSetvarWrapper)continue;const A=f.setVarsNonEmpty.filter($=>{const I=$.name.trim().toLowerCase();return!p.has(I)&&!d.readersByVar.has(I)});if(A.length>0){g.push({item:y,varNames:A.map($=>$.name)});for(const $ of A){const I=$.name.trim().toLowerCase();for(const P of n.readersByVar.get(I)||[])c.has(P)||b.add(P);for(const P of n.resetsByVar.get(I)||[])n.byItemId.get(P)?.isPureResetHeader&&!c.has(P)&&b.add(P)}}}const h=r.filter(y=>b.has(y.identifier)),w=[],v=new Set;for(const y of i){const f=n.byItemId.get(y.identifier)||Ae(y.content);if(f.getVars.length===0)continue;const A=f.getVars.filter($=>{const I=$.trim().toLowerCase();return!l.has(I)&&!d.writersByVar.has(I)});if(A.length>0){w.push({item:y,missingReadVars:A});for(const $ of A){const I=$.trim().toLowerCase();for(const P of n.writersByVar.get(I)||[]){const T=t.get(P);T&&T.enabled&&!c.has(P)&&v.add(P)}for(const P of n.resetsByVar.get(I)||[])n.byItemId.get(P)?.isPureResetHeader&&!c.has(P)&&v.add(P)}}}const u=r.filter(y=>v.has(y.identifier));return{isolatedWrapperItems:g,companionChainItems:h,unfedGateItems:w,suggestedEnabledWriterItems:u}}function Nt(i){const a=String(i||"").trim();return a.replace(/^[┏┗┌└╔╚╭╰]+/,"").replace(/[┓┛┐┘╗╝╮╯]+$/,"").replace(/^[-─━═<【〖]+/,"").replace(/[-─━═>】〗]+$/,"").trim()||a}function tt(i){const a=String(i||"").trim();return a?!!(/^[┏┌╔╭]/.test(a)||/开始[】〗>\-─━═]*$/u.test(a)&&!a.includes("打开前置开始")):!1}function Pt(i){const a=String(i||"").trim();return a?!!(/^[┗└╚╰]/.test(a)||/结束[】〗>\-─━═]*$/u.test(a)&&!a.includes("打开后置结束")):!1}function Tt(i){if(!i||i.isBuiltin||i.isPureMarker||i.charCount>0)return!1;const a=String(i.name||"").trim();return!a||tt(a)||Pt(a)?!1:/^(?:——|──|━━|══|--|<==|【|〖|◈|❖|✦|▼|▲)/.test(a)}const Ie=/^(?:未命名分组|新建分组|默认分组|分组|柏宝组|unnamed|group)$/iu;function Re(i){return String(i??"").trim()}function gs(i,a){if(!i||typeof i!="object"||!Array.isArray(a)||!a.length)return null;const s=a.map(l=>l.identifier),r=new Set(s),t=[{raw:i?.extensions?.baibaiToolkit?.presetPromptGroups,native:!0},{raw:i?.extensions?.baibai_toolkit?.presetPromptGroups,native:!1},{raw:i?.extensions?.baibai?.presetPromptGroups,native:!1},{raw:i?.baibaiToolkit?.presetPromptGroups,native:!1},{raw:i?.presetPromptGroups,native:!1}];for(const l of t){const g=l.raw;if(!g||typeof g!="object")continue;const b=Array.isArray(g.groups)?g.groups:g.groups&&typeof g.groups=="object"?Object.entries(g.groups).map(([y,f])=>f&&typeof f=="object"?{id:y,...f}:null):[];if(!b.length)continue;const h=new Map,w=[];if(b.forEach((y,f)=>{if(!y||typeof y!="object")return;const A=String(y.id??y.groupId??y.key??`bbt_grp_${f}`).trim();if(!A||h.has(A))return;const $=Re(y.name??y.title??y.label??y.groupName??y.folderName??""),I={id:A,name:$||"未命名分组",hasCustomName:!!($&&!Ie.test($)),order:w.length,collapsed:y.collapsed!==!1,enabled:y.enabled!==!1&&y.disabled!==!0,isNativeBaibai:l.native,rawGroup:y};h.set(A,I),w.push(I)}),!w.length)continue;const v={},u=g.prompts&&typeof g.prompts=="object"?g.prompts:null;if(u)for(const[y,f]of Object.entries(u)){if(!r.has(y))continue;const A=typeof f=="string"?f.trim():String(f?.groupId??f?.group_id??f?.id??"").trim();A&&h.has(A)&&(v[y]={groupId:A})}for(const y of w){const f=y.rawGroup,A=f.promptIds??f.identifiers??f.memberIdentifiers??f.items??f.prompts;if(Array.isArray(A))for(const $ of A){const I=typeof $=="string"?$.trim():String($?.identifier??$?.id??"").trim();I&&r.has(I)&&!v[I]&&(v[I]={groupId:y.id})}else if(f.startIdentifier&&f.endIdentifier){const $=s.indexOf(String(f.startIdentifier)),I=s.indexOf(String(f.endIdentifier));if($>=0&&I>=0){const P=String(f.mode||"inclusive").toLowerCase()==="exclusive",T=Math.min($,I)+(P?1:0),M=Math.max($,I)-(P?1:0);for(let m=T;m<=M;m+=1){const B=s[m];B&&!v[B]&&(v[B]={groupId:y.id})}}}}if(Object.keys(v).length>0)return{groups:w,prompts:v,isNativeBaibai:l.native}}const n=Array.isArray(i?.extensions?.luker?.prompt_groups)?i.extensions.luker.prompt_groups:Array.isArray(i?.extensions?.prompt_groups)?i.extensions.prompt_groups:Array.isArray(i?.prompt_groups)?i.prompt_groups:[];if(n.length>0){const l=new Map;n.forEach((u,y)=>{if(!u||typeof u!="object")return;const f=String(u.id??`luker_grp_${y}`).trim();f&&l.set(f,{...u,id:f})});const g=u=>{const y=[];let f=u,A=0;for(;f&&A<16;){const $=Re(f.name??f.title??f.label??"");$&&y.unshift($),f=f.parentId?l.get(String(f.parentId)):null,A+=1}return y.join(" / ")},b=[],h={},w=[...l.values()].sort((u,y)=>{const f=A=>{let $=0,I=A;for(;I?.parentId&&l.has(String(I.parentId))&&$<16;)$+=1,I=l.get(String(I.parentId));return $};return f(y)-f(u)}),v=new Set;for(const u of w){const y=Array.isArray(u.identifiers)?u.identifiers:Array.isArray(u.promptIds)?u.promptIds:Array.isArray(u.memberIdentifiers)?u.memberIdentifiers:[],f=[];for(const A of y){const $=String(A||"").trim();$&&r.has($)&&!h[$]&&(h[$]={groupId:u.id},f.push($))}f.length>0&&v.add(u.id)}if(v.size>0){for(const u of l.values()){if(!v.has(u.id))continue;const y=g(u);b.push({id:u.id,name:y||"未命名分组",hasCustomName:!!(y&&!Ie.test(y)),order:b.length,collapsed:u.collapsed!==!1,enabled:u.enabled!==!1&&u.disabled!==!0,isNativeBaibai:!1})}if(b.length>0)return{groups:b,prompts:h,fromLuker:!0}}}const o=i?.extensions?.entryGrouping;if(o){const l=Array.isArray(o)?o:Array.isArray(o.groups)?o.groups:Array.isArray(o.entries)?o.entries:Array.isArray(o.entryGroups)?o.entryGroups:Array.isArray(o.items)?o.items:[];if(l.length>0){const g=new Set,b=[],h={};if(l.forEach((w,v)=>{if(!w||typeof w!="object")return;const u=String(w.id||`compat_grp_${v}`),y=Re(w.name??w.title??w.label??w.groupName??"");let f=[];if(Array.isArray(w.memberIdentifiers||w.identifiers||w.promptIds))f=(w.memberIdentifiers||w.identifiers||w.promptIds).map(A=>String(A||"")).filter(A=>r.has(A)&&!g.has(A));else if(w.startIdentifier&&w.endIdentifier){const A=s.indexOf(String(w.startIdentifier)),$=s.indexOf(String(w.endIdentifier));if(A>=0&&$>=0){const I=String(w.mode||"inclusive").toLowerCase()==="exclusive",P=Math.min(A,$)+(I?1:0),T=Math.max(A,$)-(I?1:0);P<=T&&(f=s.slice(P,T+1).filter(M=>!g.has(M)))}}if(f.length){b.push({id:u,name:y||"未命名分组",hasCustomName:!!(y&&!Ie.test(y)),order:b.length,collapsed:!0,enabled:w.enabled!==!1,isNativeBaibai:!1});for(const A of f)g.add(A),h[A]={groupId:u}}}),b.length>0)return{groups:b,prompts:h,fromCompat:!0}}}const d=new Map,c=[],p={};for(const l of a){const g=l?.raw;if(!g||typeof g!="object")continue;const b=g.groupName??g.group_name??g.folder??g.extensions?.groupName??g.extensions?.baibaiGroup??(typeof g.group=="string"?g.group:g.group?.name),h=Re(b);if(!h)continue;let w=d.get(h);w||(w={id:`inline_grp_${c.length}_${h}`,name:h,hasCustomName:!Ie.test(h),order:c.length,collapsed:!0,enabled:!0,isNativeBaibai:!1},d.set(h,w),c.push(w)),p[l.identifier]={groupId:w.id}}return c.length>0?{groups:c,prompts:p,fromInline:!0}:null}function ir(i){if(!Array.isArray(i)||i.length===0)return"";const a=i[0];if(!a)return"";if(tt(a.name)||Tt(a)){const s=Nt(a.name);if(s&&!Ie.test(s))return s}return""}function J(i,a){const s=Array.isArray(i)?i:[];if(s.length===0)return{hasGroups:!1,hasExplicitGroup:!1,groupCount:0,entries:[]};const r=gs(a,s),t=new Map;if(Array.isArray(r?.groups)){for(const h of r.groups)if(h&&h.id){const w=Re(h.name)||"未命名分组";t.set(String(h.id),{id:String(h.id),name:w,hasCustomName:h.hasCustomName!==void 0?!!h.hasCustomName:!Ie.test(w),enabled:h.enabled!==!1,isNativeBaibai:!!h.isNativeBaibai})}}const n=r?.prompts&&typeof r.prompts=="object"?r.prompts:{},o=new Array(s.length).fill(null);s.forEach((h,w)=>{const v=n?.[h.identifier],u=typeof v=="string"?v.trim():String(v?.groupId||"").trim();if(u&&t.has(u)){const y=t.get(u);o[w]={baseKey:`bbt:${y.id}`,groupName:y.name,hasCustomName:y.hasCustomName,sourceGroupId:y.id,groupEnabled:y.enabled,isBaibaiGroup:!0,isNativeBaibai:y.isNativeBaibai}}});let d=0;for(;d<s.length;){if(o[d]||s[d].isPureMarker){d+=1;continue}const h=s[d];if(tt(h.name)){const w=Nt(h.name);let v=-1;for(let u=d+1;u<Math.min(s.length,d+120)&&!(o[u]||s[u].isPureMarker);u+=1)if(Pt(s[u].name)){v=u;break}if(v>d){const u=`vis_pair:${d}:${w}`;for(let y=d;y<=v;y+=1)o[y]={baseKey:u,groupName:w,sourceGroupId:"",isBaibaiGroup:!1};d=v+1;continue}}if(Tt(h)){const w=Nt(h.name);let v=d;for(let u=d+1;u<Math.min(s.length,d+80)&&!(o[u]||s[u].isPureMarker||s[u].isBuiltin||tt(s[u].name)||Pt(s[u].name)||Tt(s[u]));u+=1)v=u;if(v>d){const u=`vis_div:${d}:${w}`;for(let y=d;y<=v;y+=1)o[y]={baseKey:u,groupName:w,sourceGroupId:"",isBaibaiGroup:!1};d=v+1;continue}}d+=1}const c=[],p=new Map;let l=0,g=0;for(;g<s.length;){const h=o[g];if(!h){c.push({kind:"item",item:s[g]}),g+=1;continue}const w=[s[g]];let v=g+1;for(;v<s.length&&o[v]?.baseKey===h.baseKey;)w.push(s[v]),v+=1;if(!h.isBaibaiGroup&&w.length<2){for(const A of w)c.push({kind:"item",item:A});g=v;continue}const u=(p.get(h.baseKey)||0)+1;p.set(h.baseKey,u);const y=u===1?h.baseKey:`${h.baseKey}#${u}`,f=h.isBaibaiGroup&&h.hasCustomName===!1&&ir(w)||h.groupName;c.push({kind:"group",groupKey:y,groupName:f,sourceGroupId:h.sourceGroupId,groupEnabled:h.groupEnabled!==!1,isBaibaiGroup:h.isBaibaiGroup,isNativeBaibai:!!h.isNativeBaibai,items:w}),l+=1,g=v}const b=c.some(h=>h.kind==="group"&&h.isBaibaiGroup);return{hasGroups:b||l>=2||l>=1&&s.length>=12,hasExplicitGroup:b,groupCount:l,entries:c}}function Dt(i){const a=new Map,s=E(i),r=J(s,i);for(const t of r.entries)if(t.kind==="group"&&t.groupName)for(const n of t.items)n.isPureMarker||a.set(n.identifier,t.groupName);return a}function fs(i,a,s){const r=String(s||"").trim();if(!r||!Array.isArray(a)||a.length===0)return;(!i.extensions||typeof i.extensions!="object")&&(i.extensions={}),(!i.extensions.baibaiToolkit||typeof i.extensions.baibaiToolkit!="object")&&(i.extensions.baibaiToolkit={});const t=i.extensions.baibaiToolkit;(!t.presetPromptGroups||typeof t.presetPromptGroups!="object")&&(t.presetPromptGroups={version:1,groups:[],prompts:{}});const n=t.presetPromptGroups;Array.isArray(n.groups)||(n.groups=[]),(!n.prompts||typeof n.prompts!="object")&&(n.prompts={});let o=n.groups.find(d=>String(d?.name||"").trim().toLowerCase()===r.toLowerCase());o||(o={id:`st_ps_grp_${Date.now().toString(36)}_${Math.random().toString(36).slice(2,6)}`,name:r,order:n.groups.length,collapsed:!0,enabled:!0},n.groups.push(o));for(const d of a)n.prompts[d]={groupId:o.id}}function de(i){if(!e.presetDraft?.data)return;const a=new Set((Array.isArray(i)?i:[i]).map(t=>String(t||"").trim()).filter(Boolean));if(a.size===0)return;const s=E(e.presetDraft.data).filter(t=>t.inOrder),r=J(s,e.presetDraft.data);for(const t of r.entries)t.kind==="group"&&t.items.some(n=>a.has(n.identifier))&&e.expandedPresetTargetGroupKeys.add(t.groupKey)}function st(i){(!i.extensions||typeof i.extensions!="object")&&(i.extensions={}),(!i.extensions.baibaiToolkit||typeof i.extensions.baibaiToolkit!="object")&&(i.extensions.baibaiToolkit={});const a=i.extensions.baibaiToolkit;if(!a.presetPromptGroups||typeof a.presetPromptGroups!="object"){const r=E(i).filter(n=>n.inOrder),t=gs(i,r);a.presetPromptGroups=t?{version:1,groups:t.groups.map((n,o)=>({id:n.id,name:n.name,order:o,collapsed:n.collapsed!==!1,enabled:n.enabled!==!1})),prompts:k(t.prompts)}:{version:1,groups:[],prompts:{}}}const s=a.presetPromptGroups;return Array.isArray(s.groups)||(s.groups=[]),(!s.prompts||typeof s.prompts!="object")&&(s.prompts={}),s}function nr(i,a){const s=st(i);for(const t of a)delete s.prompts[t];const r=new Set(Object.values(s.prompts).map(t=>String(t?.groupId||"")).filter(Boolean));s.groups=s.groups.filter(t=>r.has(String(t?.id||""))).map((t,n)=>({...t,order:n}))}function or(i,a){const s=st(i),r=s.groups.find(o=>String(o?.id||"")===String(a));if(!r)return!1;const t=r.enabled===!1;r.enabled=t;const n=new Set(Object.entries(s.prompts).filter(([,o])=>(typeof o=="string"?o:String(o?.groupId||""))===String(a)).map(([o])=>String(o)));if(Array.isArray(i?.extensions?.luker?.prompt_groups)){const o=i.extensions.luker.prompt_groups.find(d=>String(d?.id||"")===String(a));o&&(o.enabled=t)}if(n.size>0){const o=new Set((i.prompts||[]).filter(d=>d&&St(d)).map(d=>String(d.identifier||"")));for(const d of i.prompt_order||[])if(Array.isArray(d?.order))for(const c of d.order){const p=String(c?.identifier||"");n.has(p)&&!o.has(p)&&(c.enabled=t)}}return t}function dr(i,a,s){const r=String(s||"").trim();if(!r)return!1;const t=st(i).groups.find(o=>String(o?.id||"")===String(a));let n=!1;if(t&&(t.name=r,n=!0),Array.isArray(i?.extensions?.luker?.prompt_groups)){const o=i.extensions.luker.prompt_groups.find(d=>String(d?.id||"")===String(a));o&&(o.name=r,n=!0)}return n}function cr(i,a){const s=st(i),r=String(a||"");s.groups=s.groups.filter(t=>String(t?.id||"")!==r).map((t,n)=>({...t,order:n}));for(const[t,n]of Object.entries(s.prompts))(typeof n=="string"?n:String(n?.groupId||""))===r&&delete s.prompts[t];Array.isArray(i?.extensions?.luker?.prompt_groups)&&(i.extensions.luker.prompt_groups=i.extensions.luker.prompt_groups.filter(t=>String(t?.id||"")!==r))}function ms(i,a){const s=i?.extensions?.baibaiToolkit?.presetPromptGroups;if(!(!s||typeof s!="object")){if(s.prompts&&typeof s.prompts=="object")for(const r of a)delete s.prompts[r];if(Array.isArray(s.groups)&&s.prompts){const r=new Set(Object.values(s.prompts).map(t=>String(t?.groupId||"")).filter(Boolean));s.groups=s.groups.filter(t=>!String(t?.id||"").startsWith("st_ps_grp_")||r.has(String(t.id)))}}}function Mt(i){return!i||typeof i!="object"||Array.isArray(i)?!1:Object.hasOwn(i,"findRegex")||Object.hasOwn(i,"scriptName")||Object.hasOwn(i,"regex")&&Object.hasOwn(i,"replaceString")}function rt(i,a=0,s=null){const r=i&&typeof i=="object"?k(i):{};let t=String(r.id||"").trim();(!t||s&&s.has(t))&&(t=`st_ps_rx_${Date.now().toString(36)}_${a}_${Math.random().toString(36).slice(2,6)}`),s&&s.add(t);const n=String(r.scriptName??r.name??`正则脚本_${a+1}`).trim(),o=String(r.findRegex??r.regex??""),d=String(r.replaceString??r.replace??""),c=Array.isArray(r.trimStrings)?r.trimStrings.map(l=>String(l??"")):typeof r.trimStrings=="string"&&r.trimStrings.trim()?r.trimStrings.split(`
`):[],p=Array.isArray(r.placement)&&r.placement.length>0?r.placement.map(l=>Number(l)).filter(Number.isInteger):[2];return{...r,id:t,scriptName:n,findRegex:o,replaceString:d,trimStrings:c,placement:p,disabled:!!r.disabled,markdownOnly:!!r.markdownOnly,promptOnly:!!r.promptOnly,runOnEdit:r.runOnEdit!==void 0?!!r.runOnEdit:!0,substituteRegex:Number.isFinite(Number(r.substituteRegex))?Number(r.substituteRegex):0,minDepth:r.minDepth===null||r.minDepth===void 0||r.minDepth===""?null:Number(r.minDepth),maxDepth:r.maxDepth===null||r.maxDepth===void 0||r.maxDepth===""?null:Number(r.maxDepth)}}function pr(i){const a=Array.isArray(i?.placement)?i.placement:[2],s=[];a.includes(2)&&s.push("AI输出"),a.includes(1)&&s.push("用户输入"),a.includes(5)&&s.push("世界书"),a.includes(6)&&s.push("思维链"),s.length===0&&s.push("AI输出");const r=i?.markdownOnly?"仅显示":i?.promptOnly?"仅提示词":"";return r?`${s[0]}·${r}`:s.join("/")}function ie(i){if(!i||typeof i!="object")return[];const a=Array.isArray(i?.extensions?.regex_scripts)?i.extensions.regex_scripts:Array.isArray(i?.regex_scripts)?i.regex_scripts:[],s=new Set;return a.filter(r=>r&&typeof r=="object"&&!Array.isArray(r)).map((r,t)=>{const n=rt(r,t,s);return{id:n.id,scriptName:n.scriptName,findRegex:n.findRegex,replaceString:n.replaceString,placement:n.placement,enabled:!n.disabled,markdownOnly:n.markdownOnly,promptOnly:n.promptOnly,scopeLabel:pr(n),raw:n}})}function hs(i,a){if(!i||i.isPureMarker||!Array.isArray(a)||a.length===0)return[];const s=String(i.content||""),r=ce(i.name||""),t=new Set(["br","hr","div","span","b","i","u","p","a","ul","ol","li"]),n=new Set,o=s.matchAll(/<\/?([A-Za-z][A-Za-z0-9_-]{1,24})\b/g);for(const p of o){const l=String(p[1]||"").toLowerCase();l&&!t.has(l)&&n.add(l)}const d=new Set(["预设","模块","条目","提示","提示词","指令","规则","通用","全局","轻量"]),c=(r.match(/[\u4e00-\u9fa5]{2,8}|[A-Za-z]{3,16}/g)||[]).map(p=>p.toLowerCase()).filter(p=>!d.has(p));return a.filter(p=>{const l=String(p.findRegex||"").toLowerCase(),g=String(p.scriptName||"").toLowerCase();for(const b of n)if(l.includes(b)||g.includes(b))return!0;for(const b of c)if(b.length>=2&&(g.includes(b)||l.includes(b)))return!0;return!1})}function E(i){if(!i||typeof i!="object")return[];const a=Array.isArray(i.prompts)?i.prompts:[],s=new Map;for(const d of a){const c=String(d?.identifier||"").trim();c&&s.set(c,d)}const r=se(i)||[],t=new Set,n=[],o=(d,c,p)=>{const l=String(d.identifier),g=St(d),b=ps(d),h=He[l],w=String(d.content??""),v=Number(d.injection_position??0)===1?1:0,u=Number.isFinite(Number(d.injection_depth))?Number(d.injection_depth):4,y=Number.isFinite(Number(d.injection_order))?Number(d.injection_order):100,f=["system","user","assistant"].includes(String(d.role||"").toLowerCase())?String(d.role).toLowerCase():"system";return{identifier:l,name:String(d.name||h?.label||l),slotLabel:h?.label||"",role:f,content:w,charCount:w.length,enabled:!!c,inOrder:p,isPureMarker:g,isBuiltin:b,injectionPosition:v,injectionDepth:u,injectionOrder:y,forbidOverrides:!!d.forbid_overrides,raw:d}};for(const d of r){const c=String(d?.identifier||"").trim();if(!c||t.has(c))continue;const p=s.get(c);p&&(t.add(c),n.push(o(p,d?.enabled!==!1,!0)))}for(const[d,c]of s.entries())t.has(d)||(t.add(d),n.push(o(c,c?.enabled===!0,!1)));return n}function lr(i,a=0){let s="",r=0;do{const t=Math.random().toString(36).slice(2,7);s=`st_ps_${Date.now().toString(36)}_${a}_${t}${r?`_${r}`:""}`,r+=1}while(i.has(s));return i.add(s),s}function ur(i,a,s,r,t=[]){const n=Array.isArray(i)?[...i]:[],o=new Set(n.map(g=>String(g?.identifier||""))),d=a.filter(g=>!o.has(g.identifier));if(d.length===0)return n;if(s==="__TOP__")return n.unshift(...d),n;if(s==="__BOTTOM__"||!s)return n.push(...d),n;const c=n.findIndex(g=>String(g?.identifier||"")===s);if(c>=0){const g=r==="after"?c+1:c;return n.splice(g,0,...d),n}const p=t.findIndex(g=>String(g?.identifier||"")===s);if(p>=0){const g=r==="after"?p+1:p;for(let b=g;b<t.length;b+=1){const h=String(t[b]?.identifier||""),w=n.findIndex(v=>String(v?.identifier||"")===h);if(w>=0)return n.splice(w,0,...d),n}}const l=n.findIndex(g=>g?.identifier==="chatHistory");return l>=0?(n.splice(l,0,...d),n):(n.push(...d),n)}function Ee(){const i=e.presetDraft,a=e.presetTargetName;if(!i||!a||i.baseName!==a)return;const s=be(a);if(!s)return;const r=H(k(s)),t=new Map((i.baseSnapshot?.prompts||[]).map(b=>[String(b?.identifier||""),b])),n=new Map((r.prompts||[]).map(b=>[String(b?.identifier||""),b]));i.data.prompts=(i.data.prompts||[]).map(b=>{const h=String(b?.identifier||"");if(i.stagedMeta?.has(h))return b;const w=t.get(h),v=n.get(h);return w&&v&&JSON.stringify(b)===JSON.stringify(w)?k(v):b});const o=se(i.baseSnapshot)||[],d=se(i.data)||[],c=se(r)||[],p=new Map(o.map(b=>[String(b?.identifier||""),!!b?.enabled])),l=new Map(d.map(b=>[String(b?.identifier||""),!!b?.enabled])),g=new Map(c.map(b=>[String(b?.identifier||""),!!b?.enabled]));for(const b of i.data.prompt_order||[])if(Array.isArray(b?.order))for(const h of b.order){const w=String(h?.identifier||"");!w||i.stagedMeta?.has(w)||p.has(w)&&l.get(w)===p.get(w)&&g.has(w)&&(h.enabled=g.get(w))}i.baseSnapshot=k(r)}function L(i=!1){const a=e.presetTargetName;if(!a){e.presetDraft=null;return}const s=be(a);if(!i&&e.presetDraft&&e.presetDraft.baseName===a&&(e.presetDraft.hydrated||!s))return;if(!s){e.presetDraft=null;return}const r=H(k(s));e.presetDraft={baseName:a,baseSnapshot:k(r),data:r,stagedMeta:new Map,stagedRegexMeta:new Map,stagedScriptMeta:new Map,dirty:!1,hydrated:!0};const t=E(r).filter(n=>n.inOrder).map(n=>n.identifier);e.presetAnchorTargetId!=="__TOP__"&&e.presetAnchorTargetId!=="__BOTTOM__"&&!t.includes(e.presetAnchorTargetId)&&(t.includes("chatHistory")?(e.presetAnchorTargetId="chatHistory",e.presetAnchorPos="before"):(e.presetAnchorTargetId=t[t.length-1]||"__BOTTOM__",e.presetAnchorPos="after"))}function ws(i,{sourceName:a="外部素材",sourceKind:s="preset",groupNameMap:r=null,syncPromptGroups:t=!1}={}){if(L(!1),!e.presetDraft||!Array.isArray(i)||i.length===0)return[];const n=e.presetDraft.data,o=k(se(n)||[]),d=new Set(n.prompts.map(b=>String(b?.identifier||"")).filter(Boolean)),c=[],p=[],l=new Map,g=String(a||"外部素材").trim();i.forEach((b,h)=>{const w=lr(d,h),v=String(b.name||b.identifier||`模块_${h+1}`).trim(),u=e.presetAddSourcePrefix&&g?`[${g}] `:"",y=v.startsWith(`[${g}]`)?v:`${u}${v}`,f=["system","user","assistant"].includes(String(b.role||"").toLowerCase())?String(b.role).toLowerCase():"system",A=Number(b.injectionPosition??b.injection_position??0)===1?1:0,$=Number.isFinite(Number(b.injectionDepth??b.injection_depth))?Number(b.injectionDepth??b.injection_depth):4,I=Number.isFinite(Number(b.injectionOrder??b.injection_order))?Number(b.injectionOrder??b.injection_order):100;if(n.prompts.push({identifier:w,name:y,system_prompt:!1,marker:!1,role:f,content:String(b.content??""),injection_position:A,injection_depth:$,injection_order:I,injection_trigger:Array.isArray(b.raw?.injection_trigger)?k(b.raw.injection_trigger):[],forbid_overrides:!!(b.forbidOverrides??b.raw?.forbid_overrides??!1)}),p.push({identifier:w,enabled:!0}),c.push(w),e.presetDraft.stagedMeta.set(w,{sourceName:g,sourceKind:s,name:y}),t&&r&&typeof r.get=="function"){const P=String(b.identifier||""),T=P?r.get(P):"";T&&(l.has(T)||l.set(T,[]),l.get(T).push(w))}});for(const[b,h]of l.entries())fs(n,h,b);return n.prompt_order=n.prompt_order.map(b=>({...b,order:ur(b?.order||[],k(p),e.presetAnchorTargetId,e.presetAnchorPos,o)})),c.length>0&&e.presetAnchorPos==="after"&&(e.presetAnchorTargetId=c[c.length-1]),e.presetDraft.dirty=!0,c}function ys(i,a){const s=new Map(a.map((t,n)=>[String(t?.identifier||""),n])),r=new Map(a.map(t=>[String(t?.identifier||""),!!t?.enabled]));for(const t of i.prompt_order||[])Array.isArray(t?.order)&&(Number(t.character_id)===100001?t.order=k(a):t.order=[...t.order].map(n=>{const o=String(n?.identifier||"");return r.has(o)?{...n,enabled:r.get(o)}:n}).sort((n,o)=>{const d=s.get(String(n?.identifier||"")),c=s.get(String(o?.identifier||""));return d===void 0&&c===void 0?0:d===void 0?1:c===void 0?-1:d-c}))}function br(i,a,s="before"){if(!e.presetDraft||!a)return[];const r=Array.isArray(i)?i:[i],t=new Set(r.map(p=>String(p||"")).filter(Boolean));if(t.size===0)return[];if(t.size===1&&t.has(String(a)))return[];const n=e.presetDraft.data,o=k(se(n)||[]),d=o.filter(p=>t.has(String(p?.identifier||"")));if(d.length===0)return[];const c=o.filter(p=>!t.has(String(p?.identifier||"")));if(a==="__TOP__")c.unshift(...d);else if(a==="__BOTTOM__")c.push(...d);else{const p=c.findIndex(l=>String(l?.identifier||"")===String(a));p>=0?c.splice(s==="after"?p+1:p,0,...d):c.push(...d)}return ys(n,c),e.presetDraft.dirty=!0,d.map(p=>String(p.identifier))}function Ot(i,a){if(!e.presetDraft)return[];const s=Array.isArray(i)?i:[i],r=new Set(s.map(l=>String(l||"")).filter(Boolean));if(r.size===0)return[];const t=e.presetDraft.data,n=k(se(t)||[]),o=n.filter(l=>r.has(String(l?.identifier||"")));if(o.length===0)return[];const d=n.filter(l=>!r.has(String(l?.identifier||""))),c=Math.max(1,Math.trunc(Number(a)||1)),p=Math.max(0,Math.min(d.length,c-1));return d.splice(p,0,...o),ys(t,d),e.presetDraft.dirty=!0,o.map(l=>String(l.identifier))}function gr(i,a){if(!e.presetDraft||!Array.isArray(i)||i.length===0)return 0;const s=new Set(i.map(t=>String(t||"")).filter(Boolean));let r=0;for(const t of e.presetDraft.data.prompt_order||[])if(Array.isArray(t?.order))for(const n of t.order){const o=String(n?.identifier||"");s.has(o)&&!!n.enabled!=!!a&&(n.enabled=!!a,r+=1)}return r>0&&(e.presetDraft.dirty=!0),s.size}function fr(i,a){if(!e.presetDraft||!i)return;const s=e.presetDraft.data;for(const r of s.prompt_order){if(!Array.isArray(r?.order))continue;const t=r.order.findIndex(d=>String(d?.identifier||"")===i);if(t<0)continue;const n=a==="up"?t-1:t+1;if(n<0||n>=r.order.length)continue;const o=r.order[t];r.order[t]=r.order[n],r.order[n]=o}e.presetDraft.dirty=!0,de([i])}function mr(i){if(!e.presetDraft||!i)return;const a=(se(e.presetDraft.data)||[]).find(r=>String(r?.identifier||"")===i),s=a?!a.enabled:!0;for(const r of e.presetDraft.data.prompt_order){if(!Array.isArray(r?.order))continue;const t=r.order.find(n=>String(n?.identifier||"")===i);t?t.enabled=s:r.order.push({identifier:i,enabled:s})}e.presetDraft.dirty=!0}function at(i){if(!e.presetDraft||!i)return;const a=e.presetDraft.data,s=a.prompts.find(r=>String(r?.identifier||"")===i);if(!(!s||ps(s))){a.prompts=a.prompts.filter(r=>String(r?.identifier||"")!==i);for(const r of a.prompt_order)Array.isArray(r?.order)&&(r.order=r.order.filter(t=>String(t?.identifier||"")!==i));ms(a,new Set([String(i)])),e.presetDraft.stagedMeta.delete(i),e.expandedTargetPresetIds.delete(i),e.presetAnchorTargetId===i&&(e.presetAnchorTargetId="chatHistory",e.presetAnchorPos="before"),e.presetDraft.dirty=!0}}function it(i,{sourceName:a="外部预设",sourceKind:s="preset_regex"}={}){if(L(!1),!e.presetDraft||!Array.isArray(i)||i.length===0)return[];const r=e.presetDraft;(!r.data.extensions||typeof r.data.extensions!="object")&&(r.data.extensions={}),Array.isArray(r.data.extensions.regex_scripts)||(r.data.extensions.regex_scripts=[]);const t=r.data.extensions.regex_scripts,n=new Set(t.map(c=>String(c?.id||"")).filter(Boolean)),o=String(a||"外部预设").trim(),d=[];return i.forEach((c,p)=>{const l=k(c.raw||c),g=String(l.scriptName||c.scriptName||`正则_${p+1}`).trim(),b=e.presetAddSourcePrefix&&o?`[${o}] `:"",h=g.startsWith(`[${o}]`)?g:`${b}${g}`,w=t.find(u=>ce(u?.scriptName).toLowerCase()===ce(g).toLowerCase()&&String(u?.findRegex||"")===String(l.findRegex||""));if(w){const u=String(w.id),y=rt({...l,id:u,scriptName:h},p);Object.assign(w,y),d.push(u),r.stagedRegexMeta.set(u,{sourceName:o,sourceKind:s,name:h});return}const v=rt({...l,id:"",scriptName:h},t.length+p,n);t.push(v),d.push(v.id),r.stagedRegexMeta.set(v.id,{sourceName:o,sourceKind:s,name:h})}),d.length>0&&(r.dirty=!0),d}function hr(i,a){if(!e.presetDraft||!i)return;const s=e.presetDraft.data?.extensions?.regex_scripts;if(!Array.isArray(s))return;const r=s.findIndex(o=>String(o?.id||"")===String(i));if(r<0)return;const t=a==="up"?r-1:r+1;if(t<0||t>=s.length)return;const n=s[r];s[r]=s[t],s[t]=n,e.presetDraft.dirty=!0}function wr(i){if(!e.presetDraft||!i)return;const a=e.presetDraft.data?.extensions?.regex_scripts;if(!Array.isArray(a))return;const s=a.find(r=>String(r?.id||"")===String(i));s&&(s.disabled=!s.disabled,e.presetDraft.dirty=!0)}function nt(i){if(!e.presetDraft||!i)return;const a=String(i),s=e.presetDraft.data?.extensions?.regex_scripts;Array.isArray(s)&&(e.presetDraft.data.extensions.regex_scripts=s.filter(r=>String(r?.id||"")!==a)),e.presetDraft.stagedRegexMeta?.delete(a),e.expandedTargetRegexIds.delete(a),e.justInsertedRegexIds.delete(a),e.presetDraft.dirty=!0}function yr(i){const a=new Set;for(const s of i||[]){if(!s||typeof s!="object")continue;s.id&&a.add(String(s.id));const r=Array.isArray(s.scripts)?s.scripts:Array.isArray(s.value)?s.value:[];for(const t of r)t?.id&&a.add(String(t.id))}return a}function ot(i,{sourceName:a="外部预设",sourceKind:s="preset_script",sourceVariables:r=null,syncVariables:t=!1}={}){if(L(!1),!e.presetDraft||!Array.isArray(i)||i.length===0)return[];const n=e.presetDraft;(!n.data.extensions||typeof n.data.extensions!="object")&&(n.data.extensions={}),n.stagedScriptMeta||(n.stagedScriptMeta=new Map);const o=q(n.data),d=k(o.scripts||[]),c=k(o.variables||{}),p=yr(d),l=String(a||"外部预设").trim(),g=[],b=[];if(t&&r&&typeof r=="object")for(const[h,w]of Object.entries(r))Object.hasOwn(c,h)||(c[h]=k(w),b.push(h));return i.forEach((h,w)=>{const v=k(h.raw||h),u=String(v.name||h.name||`助手脚本_${w+1}`).trim(),y=e.presetAddSourcePrefix&&l?`[${l}] `:"",f=u.startsWith(`[${l}]`)?u:`${y}${u}`,A=d.findIndex(P=>(P?.type||"script")===(v.type||"script")&&ce(P?.name).toLowerCase()===ce(u).toLowerCase());if(A>=0){const P=String(d[A].id||"");p.delete(P);const T=Qe({...v,id:P,name:f},w,p);d[A]=T,g.push(T.id),n.stagedScriptMeta.set(T.id,{sourceName:l,sourceKind:s,name:f,addedVarKeys:w===0?b:[]});return}const $=k(v);$.id="",Array.isArray($.scripts)&&($.scripts=$.scripts.map(P=>({...P,id:""}))),Array.isArray($.value)&&($.value=$.value.map(P=>({...P,id:""})));const I=Qe({...$,name:f},d.length+w,p);d.push(I),g.push(I.id),n.stagedScriptMeta.set(I.id,{sourceName:l,sourceKind:s,name:f,addedVarKeys:w===0?b:[]})}),ge(n.data.extensions,{scripts:d,variables:c,baseContainer:{...o,present:!0}}),g.length>0&&(n.dirty=!0),g}function vr(i,a){if(!e.presetDraft||!i)return;const s=q(e.presetDraft.data),r=s.scripts;if(!Array.isArray(r)||r.length<2)return;const t=r.findIndex(d=>String(d?.id||"")===String(i));if(t<0)return;const n=a==="up"?t-1:t+1;if(n<0||n>=r.length)return;const o=r[t];r[t]=r[n],r[n]=o,ge(e.presetDraft.data.extensions,{scripts:r,variables:s.variables,baseContainer:s}),e.presetDraft.dirty=!0}function _r(i){if(!e.presetDraft||!i)return;const a=q(e.presetDraft.data),s=a.scripts,r=s.find(t=>String(t?.id||"")===String(i));r&&(r.enabled=r.enabled===!1,ge(e.presetDraft.data.extensions,{scripts:s,variables:a.variables,baseContainer:a}),e.presetDraft.dirty=!0)}function vs(i,a,s){if(!e.presetDraft||!i)return;const r=q(e.presetDraft.data),t=r.scripts,n=t.find(o=>String(o?.id||"")===String(i));n&&(a==="name"?n.name=String(s??""):a==="content"&&n.type!=="folder"&&(n.content=String(s??"")),ge(e.presetDraft.data.extensions,{scripts:t,variables:r.variables,baseContainer:r}),e.presetDraft.dirty=!0)}function dt(i){if(!e.presetDraft||!i)return;const a=String(i),s=e.presetDraft.stagedScriptMeta?.get(a),r=q(e.presetDraft.data),t=r.scripts.filter(o=>String(o?.id||"")!==a),n=k(r.variables||{});if(Array.isArray(s?.addedVarKeys))for(const o of s.addedVarKeys)delete n[o];!q(e.presetDraft.baseSnapshot).present&&t.length===0&&Object.keys(n).length===0?delete e.presetDraft.data.extensions?.tavern_helper:ge(e.presetDraft.data.extensions,{scripts:t,variables:n,baseContainer:r}),e.presetDraft.stagedScriptMeta?.delete(a),e.expandedTargetScriptIds.delete(a),e.justInsertedScriptIds.delete(a),e.presetDraft.dirty=!0}function $r(i,a,s=[],r=[],t=[]){const n=new Set((a||[]).map(u=>String(u||"")).filter(Boolean)),o=new Set((s||[]).map(u=>String(u||"")).filter(Boolean)),d=new Set((r||[]).map(u=>String(u||"")).filter(Boolean)),c=H(k(i||{})),p=c.prompts.length,l=(c.extensions?.regex_scripts||[]).length,g=q(c),b=g.scripts.length;c.prompts=c.prompts.filter(u=>!n.has(String(u?.identifier||""))),c.prompt_order=c.prompt_order.map(u=>({...u,order:Array.isArray(u?.order)?u.order.filter(y=>!n.has(String(y?.identifier||""))):[]})),n.size>0&&ms(c,n),Array.isArray(c.extensions?.regex_scripts)&&o.size>0&&(c.extensions.regex_scripts=c.extensions.regex_scripts.filter(u=>!o.has(String(u?.id||""))));let h=0;if(g.present&&(d.size>0||t&&t.length>0)){const u=g.scripts.filter(f=>!d.has(String(f?.id||"")));h=b-u.length;const y=k(g.variables||{});for(const f of t||[])delete y[f];ge(c.extensions,{scripts:u,variables:y,baseContainer:g})}const w=p-c.prompts.length,v=l-(c.extensions?.regex_scripts||[]).length;return{nextPreset:c,removedCount:w+v+h,removedPromptCount:w,removedRxCount:v,removedScCount:h}}function Sr(i,a){if(Number.isInteger(Number(a))&&Number(a)>=0&&Number(a)<=7)return Number(a);if(typeof i=="number"&&Number.isFinite(i))return Math.max(0,Math.min(7,Math.trunc(i)));const s=String(i||"").trim().toLowerCase();return s==="before_char"||s==="before"?0:s==="after_char"||s==="after"?1:s==="an_top"||s==="antop"?2:s==="an_bottom"||s==="anbottom"?3:s==="at_depth"||s==="atdepth"?4:0}function ct(i){return Array.isArray(i)?i.map(a=>String(a??"").trim()).filter(Boolean):typeof i=="string"&&i.trim()?i.split(/[,，]/).map(a=>a.trim()).filter(Boolean):[]}function Ue(i,a=0){const s=i&&typeof i=="object"?i:{},r=s.extensions&&typeof s.extensions=="object"?s.extensions:{},t=ct(s.key!==void 0?s.key:s.keys),n=ct(s.keysecondary!==void 0?s.keysecondary:s.secondary_keys),o=String(s.comment??s.name??"").trim(),d=String(s.content??""),c=!!s.constant,p=s.disable!==void 0?!!s.disable:s.enabled!==void 0?!s.enabled:!1,l=Number.isFinite(Number(s.order??s.insertion_order))?Number(s.order??s.insertion_order):100,g=Sr(s.position,r.position),b=Number.isFinite(Number(s.depth??r.depth))?Number(s.depth??r.depth):4,h=[0,1,2].includes(Number(s.role??r.role))?Number(s.role??r.role):0,w=Number.isInteger(Number(s.uid??s.id))&&Number(s.uid??s.id)>=0?Number(s.uid??s.id):a,v=Number.isFinite(Number(s.displayIndex??r.display_index))?Number(s.displayIndex??r.display_index):w,u=String(s.outletName??r.outlet_name??""),y=k(r);return y.display_index=v,u&&(y.outlet_name=u),{uid:w,displayIndex:v,key:t,keysecondary:n,comment:o,content:d,constant:c,vectorized:!!s.vectorized,selective:s.selective!==void 0?!!s.selective:!0,selectiveLogic:Number.isFinite(Number(s.selectiveLogic??r.selectiveLogic))?Number(s.selectiveLogic??r.selectiveLogic):0,addMemo:s.addMemo!==void 0?!!s.addMemo:!0,order:l,position:g,disable:p,ignoreBudget:!!s.ignoreBudget,excludeRecursion:!!(s.excludeRecursion??r.exclude_recursion),preventRecursion:!!(s.preventRecursion??r.prevent_recursion),matchPersonaDescription:!!(s.matchPersonaDescription??r.match_persona_description),matchCharacterDescription:!!(s.matchCharacterDescription??r.match_character_description),matchCharacterPersonality:!!(s.matchCharacterPersonality??r.match_character_personality),matchCharacterDepthPrompt:!!(s.matchCharacterDepthPrompt??r.match_character_depth_prompt),matchScenario:!!(s.matchScenario??r.match_scenario),matchCreatorNotes:!!(s.matchCreatorNotes??r.match_creator_notes),delayUntilRecursion:Number.isFinite(Number(s.delayUntilRecursion??r.delay_until_recursion))?Number(s.delayUntilRecursion??r.delay_until_recursion):0,probability:Number.isFinite(Number(s.probability??r.probability))?Number(s.probability??r.probability):100,useProbability:s.useProbability!==void 0?!!s.useProbability:!0,depth:b,outletName:u,group:String(s.group??r.group??""),groupOverride:!!(s.groupOverride??r.group_override),groupWeight:Number.isFinite(Number(s.groupWeight??r.group_weight))?Number(s.groupWeight??r.group_weight):100,scanDepth:s.scanDepth??r.scan_depth??null,caseSensitive:s.caseSensitive??s.case_sensitive??null,matchWholeWords:s.matchWholeWords??r.match_whole_words??null,useGroupScoring:s.useGroupScoring??r.use_group_scoring??null,automationId:String(s.automationId??r.automation_id??""),role:h,sticky:s.sticky??r.sticky??null,cooldown:s.cooldown??r.cooldown??null,delay:s.delay??r.delay??null,triggers:Array.isArray(s.triggers)?[...s.triggers]:[],extensions:y}}function _s(i){return!i||typeof i!="object"||Array.isArray(i)?!1:Object.hasOwn(i,"content")||Object.hasOwn(i,"key")||Object.hasOwn(i,"keys")||Object.hasOwn(i,"comment")||Object.hasOwn(i,"constant")||Object.hasOwn(i,"uid")||Object.hasOwn(i,"insertion_order")}function $s(i){if(!i||typeof i!="object")return{};if(Array.isArray(i))return i;const a=i.value&&typeof i.value=="object"?i.value:i,s=[a.entries,a.originalData?.entries,a.data?.character_book?.entries,a.character_book?.entries,a.data?.character_book,a.character_book,a.world_info?.entries,a.lorebook?.entries,a.book?.entries,a.data?.entries];for(const t of s)if(Array.isArray(t)&&t.some(_s)||t&&typeof t=="object"&&!Array.isArray(t)&&Object.keys(t).length>0)return t;for(const t of s)if(Array.isArray(t)||t&&typeof t=="object")return t;const r=Object.values(a);return r.length>0&&r.every(t=>t===null||_s(t))?a:{}}function ee(i){const a={},s=$s(i),r=new Set,t=n=>{if(Number.isInteger(n)&&n>=0&&!r.has(n))return r.add(n),n;let o=0;for(;r.has(o);)o+=1;return r.add(o),o};return Array.isArray(s)?s.forEach((n,o)=>{if(!n||typeof n!="object"||Array.isArray(n))return;const d=Ue(n,o),c=t(d.uid);d.uid=c,a[String(c)]=d}):s&&typeof s=="object"&&Object.entries(s).forEach(([n,o],d)=>{if(!o||typeof o!="object"||Array.isArray(o))return;const c=Number.isInteger(Number(n))&&Number(n)>=0?Number(n):d,p=Ue(o,c),l=t(p.uid);p.uid=l,a[String(l)]=p}),{entries:a}}function jt(i){return{uid:i.uid,displayIndex:Number(i.displayIndex??i.extensions?.display_index??i.uid),title:String(i.comment||i.key?.[0]||`条目 #${i.uid}`),comment:String(i.comment||""),keys:Array.isArray(i.key)?i.key:[],secondaryKeys:Array.isArray(i.keysecondary)?i.keysecondary:[],content:String(i.content||""),charCount:String(i.content||"").length,constant:!!i.constant,enabled:!i.disable,position:Number(i.position??0),depth:Number(i.depth??4),order:Number(i.order??100),role:Number(i.role??0),outletName:String(i.outletName||i.extensions?.outlet_name||""),raw:i}}function Y(i,a=null){const s=ee(i||{});if(Array.isArray(a)&&a.length>0){const r=[],t=new Set;for(const n of a){const o=s.entries[String(n)];!o||t.has(o.uid)||(t.add(o.uid),r.push(jt(o)))}for(const n of Object.values(s.entries))t.has(n.uid)||r.push(jt(n));return r}return Object.values(s.entries).sort((r,t)=>Number(r.order??100)-Number(t.order??100)||Number(r.displayIndex??r.uid)-Number(t.displayIndex??t.uid)||r.uid-t.uid).map(jt)}function ce(i){return String(i||"").replace(/^\[(?:来自:)?[^\]]+\]\s*/u,"").trim()}function Ss(i,a){const s=Y(a),r=new Map,t=new Set;for(const c of s){const p=ce(c.comment).toLowerCase();p&&r.set(p,c);for(const l of c.keys){const g=l.trim().toLowerCase();g&&t.add(g)}}const n=new Map;let o=0,d=0;for(const c of i){const p=ce(c.comment).toLowerCase(),l=p&&r.get(p)||null,g=(c.keys||[]).filter(b=>t.has(b.trim().toLowerCase()));l&&(o+=1),g.length>0&&(d+=1),n.set(c.uid,{sameTitle:!!l,sameTitleUid:l?.uid??null,overlapKeys:g})}return{sameTitleCount:o,overlappingKeyCount:d,byUid:n}}function Fe(){if(!e.wbDraft)return;const i=e.wbDraft.data.entries;e.wbDraft.uidOrder.forEach((a,s)=>{const r=i[String(a)];r&&(r.displayIndex=s,(!r.extensions||typeof r.extensions!="object")&&(r.extensions={}),r.extensions.display_index=s)})}function xs({start:i=10,step:a=10,direction:s=e.wbOrderSortDir||"asc"}={}){if(!e.wbDraft)return;const r=e.wbDraft.data.entries,t=e.wbDraft.uidOrder.length,n=Math.max(i,t*a);e.wbDraft.uidOrder.forEach((o,d)=>{const c=r[String(o)];c&&(c.order=s==="desc"?Math.max(0,n-d*a):i+d*a)}),Fe()}function Ge(){e.wbDraft&&(e.wbAutoSyncOrderOnMove?xs({start:10,step:10,direction:e.wbOrderSortDir||"asc"}):Fe())}function Ne(){const i=e.wbDraft,a=e.wbTargetName||"__NEW_BLANK__";if(!i||a==="__NEW_BLANK__"||i.baseName!==a||!e.loadedHostWorldbooks.has(a))return;const s=ee(k(e.loadedHostWorldbooks.get(a)||{entries:{}})),r=i.baseSnapshot?.entries||{},t=s.entries||{},n=i.data?.entries||{},o=new Set([...Object.values(t).map(p=>Number(p.uid)).filter(Number.isInteger),...Object.values(n).map(p=>Number(p.uid)).filter(Number.isInteger)]),d=()=>{let p=0;for(;o.has(p);)p+=1;return o.add(p),p};for(const[p,l]of[...i.stagedMeta?.entries()||[]])if(Object.hasOwn(t,String(p))&&!Object.hasOwn(r,String(p))){const g=n[String(p)];if(!g)continue;const b=d(),h=k(g);h.uid=b,delete n[String(p)],n[String(b)]=h,i.stagedMeta.delete(p),i.stagedMeta.set(b,l),i.uidOrder=i.uidOrder.map(w=>w===p?b:w)}for(const p of Object.keys(r)){const l=Number(p);!Object.hasOwn(t,p)&&!i.stagedMeta?.has(l)&&(delete n[p],i.uidOrder=i.uidOrder.filter(g=>g!==l))}const c=Y(s);for(const p of c){const l=String(p.uid),g=t[l];g&&(!Object.hasOwn(r,l)&&!Object.hasOwn(n,l)?(n[l]=k(g),i.uidOrder.includes(p.uid)||i.uidOrder.push(p.uid)):Object.hasOwn(r,l)&&Object.hasOwn(n,l)&&!i.stagedMeta?.has(p.uid)&&JSON.stringify(n[l])===JSON.stringify(r[l])&&(n[l]=k(g)))}i.baseSnapshot=k(s),i.hydrated=!0}function U(i=!1){const a=e.wbTargetName||"__NEW_BLANK__",s=a==="__NEW_BLANK__"||e.loadedHostWorldbooks.has(a);if(!i&&e.wbDraft&&e.wbDraft.baseName===a&&(e.wbDraft.hydrated||!s))return;const r=a==="__NEW_BLANK__"?{entries:{}}:e.loadedHostWorldbooks.get(a)||{entries:{}},t=ee(k(r)),n=Y(t).map(o=>o.uid);e.wbDraft={baseName:a,baseSnapshot:k(t),data:t,uidOrder:n,stagedMeta:new Map,dirty:!1,hydrated:s},e.wbAnchorTargetUid!=="__TOP__"&&e.wbAnchorTargetUid!=="__BOTTOM__"&&!n.includes(Number(e.wbAnchorTargetUid))&&(e.wbAnchorTargetUid=n.length>0?n[n.length-1]:"__BOTTOM__",e.wbAnchorPos="after")}function ks(i,{sourceName:a="外部世界书",sourceKind:s="worldbook"}={}){if(U(!1),!e.wbDraft||!Array.isArray(i)||i.length===0)return{createdUids:[],skippedCount:0,overwrittenCount:0};const r=e.wbDraft,t=r.data.entries,n=new Set(Object.values(t).map(h=>Number(h.uid)).filter(Number.isInteger)),o=()=>{let h=0;for(;n.has(h)||Object.hasOwn(t,String(h));)h+=1;return n.add(h),h},d=new Map;for(const h of Object.values(t)){const w=ce(h.comment).toLowerCase();w&&!d.has(w)&&d.set(w,h)}const c=[],p=[];let l=0,g=0;const b=String(a||"外部世界书").trim();for(const h of i){const w=k(h.raw||h),v=String(w.comment||h.title||"").trim(),u=ce(v).toLowerCase(),y=u?d.get(u):null;if(y&&e.wbConflictStrategy==="skip_same_title"){l+=1;continue}const f=e.wbAddSourcePrefix&&b?`[${b}] `:"",A=v.startsWith(`[${b}]`)?v:`${f}${v}`;if(y&&e.wbConflictStrategy==="overwrite_same_title"){const P=y.uid,T=Ue({...w,uid:P,comment:A},P);t[String(P)]=T,g+=1,c.push(P),r.stagedMeta.set(P,{sourceName:b,sourceKind:s,name:A||`条目 #${P}`});continue}const $=o(),I=Ue({...w,uid:$,comment:A},$);t[String($)]=I,c.push($),p.push($),r.stagedMeta.set($,{sourceName:b,sourceKind:s,name:A||`条目 #${$}`})}if(p.length>0){if(e.wbAnchorTargetUid==="__TOP__")r.uidOrder.unshift(...p);else if(e.wbAnchorTargetUid==="__BOTTOM__")r.uidOrder.push(...p);else{const h=Number(e.wbAnchorTargetUid),w=r.uidOrder.indexOf(h);if(w>=0){const v=e.wbAnchorPos==="after"?w+1:w;r.uidOrder.splice(v,0,...p)}else r.uidOrder.push(...p)}Ge(),e.wbAnchorPos==="after"&&(e.wbAnchorTargetUid=p[p.length-1])}return c.length>0&&(r.dirty=!0),{createdUids:c,skippedCount:l,overwrittenCount:g}}function xr(i,a,s="before"){if(!e.wbDraft||a===void 0||a===null)return[];const r=Array.isArray(i)?i:[i],t=new Set(r.map(c=>Number(c)).filter(c=>Number.isInteger(c)));if(t.size===0)return[];if(a!=="__TOP__"&&a!=="__BOTTOM__"&&t.size===1&&t.has(Number(a)))return[];const n=e.wbDraft.uidOrder,o=n.filter(c=>t.has(c));if(o.length===0)return[];const d=n.filter(c=>!t.has(c));if(a==="__TOP__")d.unshift(...o);else if(a==="__BOTTOM__")d.push(...o);else{const c=Number(a),p=d.indexOf(c);p>=0?d.splice(s==="after"?p+1:p,0,...o):d.push(...o)}return e.wbDraft.uidOrder=d,Ge(),e.wbDraft.dirty=!0,o}function Wt(i,a){if(!e.wbDraft)return[];const s=Array.isArray(i)?i:[i],r=new Set(s.map(p=>Number(p)).filter(p=>Number.isInteger(p)));if(r.size===0)return[];const t=e.wbDraft.uidOrder,n=t.filter(p=>r.has(p));if(n.length===0)return[];const o=t.filter(p=>!r.has(p)),d=Math.max(1,Math.trunc(Number(a)||1)),c=Math.max(0,Math.min(o.length,d-1));return o.splice(c,0,...n),e.wbDraft.uidOrder=o,Ge(),e.wbDraft.dirty=!0,n}function As(i="asc"){if(!e.wbDraft)return;const a=e.wbDraft.data.entries,s=new Map(e.wbDraft.uidOrder.map((t,n)=>[t,n])),r=i==="desc"?-1:1;e.wbOrderSortDir=i==="desc"?"desc":"asc",e.wbDraft.uidOrder=[...e.wbDraft.uidOrder].sort((t,n)=>{const o=a[String(t)],d=a[String(n)],c=Number(o?.order??100),p=Number(d?.order??100);return c!==p?r*(c-p):(s.get(t)??0)-(s.get(n)??0)}),Fe(),e.wbDraft.dirty=!0}function kr(i,a,{resortList:s=!0}={}){if(!e.wbDraft)return!1;const r=Number(i),t=e.wbDraft.data?.entries?.[String(r)];if(!t)return!1;const n=Number(a);return Number.isFinite(n)?(t.order=Math.trunc(n),s?As(e.wbOrderSortDir||"asc"):Fe(),e.wbDraft.dirty=!0,!0):!1}function Ar(i,a){if(!e.wbDraft||!Array.isArray(i)||i.length===0)return 0;let s=0;for(const r of i){const t=e.wbDraft.data?.entries?.[String(Number(r))];t&&(t.disable=!a,s+=1)}return s>0&&(e.wbDraft.dirty=!0),s}function Ir(i,a){if(!e.wbDraft)return;const s=e.wbDraft.uidOrder,r=s.indexOf(Number(i));if(r<0)return;const t=a==="up"?r-1:r+1;if(t<0||t>=s.length)return;const n=s[r];s[r]=s[t],s[t]=n,Ge(),e.wbDraft.dirty=!0}function pt(i){if(!e.wbDraft)return;const a=Number(i);delete e.wbDraft.data.entries[String(a)],e.wbDraft.uidOrder=e.wbDraft.uidOrder.filter(s=>s!==a),e.wbDraft.stagedMeta.delete(a),e.expandedTargetWbUids.delete(a),Number(e.wbAnchorTargetUid)===a&&(e.wbAnchorTargetUid=e.wbDraft.uidOrder[0]??"__BOTTOM__"),Ge(),e.wbDraft.dirty=!0}function Nr(i,a,s=""){const r=new Set((a||[]).map(o=>Number(o)).filter(o=>Number.isInteger(o))),t=ee(k(i||{entries:{}}));let n=0;for(const[o,d]of Object.entries(t.entries)){const c=r.has(Number(d?.uid)),p=!!s&&d?.extensions?.st_prompt_stitcher?.batchId===s;(c||p)&&(delete t.entries[o],n+=1)}return{nextWorld:t,removedCount:n}}function Ct(i,{triggerMode:a="constant",defaultKeyword:s="",positionMode:r="auto",customDepth:t=4}={}){return i.map((n,o)=>{const d=a!=="keyword",c=String(n.name||n.identifier||`预设模块_${o+1}`).trim(),p=d?[]:ct(s||c);let l=1,g=Number.isFinite(Number(t))?Number(t):4;r==="auto"?Number(n.injectionPosition)===1?(l=4,g=Number.isFinite(Number(n.injectionDepth))?Number(n.injectionDepth):g):l=1:l=Number(r);const b=Zs[String(n.role||"system").toLowerCase()]??0;return{uid:o,title:c,comment:c,keys:p,raw:Ue({uid:o,comment:c,key:p,content:String(n.content??""),constant:d,disable:!1,position:l,depth:g,role:b,order:100+o},o)}})}function Is(i,{positionMode:a="auto",customDepth:s=4}={}){return i.map((r,t)=>{const n=Xs[Number(r.role??0)]||"system";let o=0,d=Number.isFinite(Number(s))?Number(s):4;return a==="auto"?Number(r.position)===4?(o=1,d=Number.isFinite(Number(r.depth))?Number(r.depth):d):o=0:a==="depth"?o=1:o=0,{identifier:`conv_wb_${r.uid}_${t}`,name:String(r.comment||r.title||`世界书条目_${t+1}`).trim(),role:n,content:String(r.content??""),enabled:r.enabled!==!1,injectionPosition:o,injectionDepth:d,injectionOrder:Number.isFinite(Number(r.order))?Number(r.order):100,forbidOverrides:!1,raw:{}}})}function Pr(i){const a=String(i||"").replace(/[^A-Za-z0-9+/=]/g,""),s=atob(a),r=new Uint8Array(s.length);for(let t=0;t<s.length;t+=1)r[t]=s.charCodeAt(t);return new TextDecoder("utf-8").decode(r)}function Tr(i){const a=new Uint8Array(i);if(a.length<24||a[0]!==137||a[1]!==80||a[2]!==78||a[3]!==71)throw new Error("不是有效的 PNG 图像文件");const s=new DataView(i),r=new TextDecoder("latin1");let t=8,n="",o="";for(;t+12<=a.length;){const c=s.getUint32(t,!1),p=r.decode(a.subarray(t+4,t+8)),l=t+8,g=l+c;if(g+4>a.length)break;if(p==="tEXt"||p==="iTXt"){const b=a.subarray(l,g),h=b.indexOf(0);if(h>0){const w=r.decode(b.subarray(0,h)).toLowerCase();if(w==="chara"||w==="ccv3"){let v=h+1;if(p==="iTXt"){let y=0;for(v=h+3;v<b.length&&y<2;)b[v]===0&&(y+=1),v+=1}const u=r.decode(b.subarray(v)).trim();w==="ccv3"?o=u:n||(n=u)}}}if(p==="IEND")break;t=g+4}const d=o||n;if(!d)throw new Error("该 PNG 图片中未找到角色卡数据 (chara / ccv3)");return d.startsWith("{")?d:Pr(d)}function Dr(i,a){const s=String(a||"").replace(/^\uFEFF/,"").trim();if(!s)throw new Error("文件内容为空");let r=JSON.parse(s);if(typeof r?.json_data=="string"&&r.json_data.trim().startsWith("{"))try{const l=JSON.parse(r.json_data);l&&typeof l=="object"&&(r={...r,...l})}catch{}if(!r||typeof r!="object")throw new Error("JSON 顶层不是有效对象");const t=String(i||"外部文件.json").replace(/\.(json|png)$/i,"").trim()||"外部文件";if(Array.isArray(r.prompts)){const l=H(r);return{kind:"preset",subKind:"openai_preset",sourceTitle:t,presetData:l}}if(Mt(r)||Array.isArray(r)&&r.some(Mt)||Array.isArray(r?.regex_scripts)&&r.regex_scripts.some(Mt)){const l=Array.isArray(r)?r:Array.isArray(r?.regex_scripts)?r.regex_scripts:[r],g=H({prompts:[],extensions:{regex_scripts:l}});return{kind:"preset",subKind:"regex_bundle",sourceTitle:`${t} (本地正则)`,presetData:g}}const n=ve(r)?[r]:Array.isArray(r)&&r.some(ve)?r.filter(ve):Array.isArray(r?.scripts)&&r.scripts.some(ve)?r.scripts.filter(ve):Array.isArray(r?.tavern_helper?.scripts)&&r.tavern_helper.scripts.some(ve)?r.tavern_helper.scripts.filter(ve):null;if(n&&n.length>0){const l=r?.tavern_helper?.variables&&typeof r.tavern_helper.variables=="object"?r.tavern_helper.variables:r?.variables&&typeof r.variables=="object"?r.variables:{},g=H({prompts:[],extensions:{tavern_helper:{scripts:n,variables:l}}});return{kind:"preset",subKind:"helper_script_bundle",sourceTitle:`${t} (本地脚本)`,presetData:g}}const o=r?.data?.character_book||r?.character_book;if(o&&(Array.isArray(o)||Array.isArray(o.entries)||o.entries&&typeof o.entries=="object")){const l=String(r?.data?.name||r?.name||t).trim(),g=ee(Array.isArray(o)?{entries:o}:{entries:o.entries});return{kind:"worldbook",subKind:"character_book",sourceTitle:`${l} (卡内世界书)`,worldData:g}}const d=$s(r),c=Object.hasOwn(r,"entries")||Object.hasOwn(r,"originalData")||Object.hasOwn(r,"world_info")||Object.hasOwn(r,"lorebook")||Object.hasOwn(r,"book"),p=Array.isArray(d)?d.length:Object.keys(d||{}).length;if(c||p>0){const l=ee(r);return{kind:"worldbook",subKind:"worldbook",sourceTitle:String(r?.name||t).trim()||t,worldData:l}}throw r?.data?.name||r?.spec==="chara_card_v2"||r?.spec==="chara_card_v3"?new Error("该角色卡未内嵌世界书 (character_book 为空)"):new Error("未识别的文件结构：仅支持 Chat Completion 预设、世界书或带世界书的角色卡 (.json / .png)")}function Bt(i){if(!i)return[];const a=ne().ledger.presets[i];return Array.isArray(a)?a:[]}function Mr({basePresetName:i,savedPresetName:a,stagedMeta:s,stagedRegexMeta:r,stagedScriptMeta:t,finalPresetData:n}){const o=ne(),d=new Set((n?.prompts||[]).map(v=>String(v?.identifier||""))),c=new Set((n?.extensions?.regex_scripts||[]).map(v=>String(v?.id||""))),p=q(n),l=new Set((p.scripts||[]).map(v=>String(v?.id||"")).filter(Boolean));let b=(v=>k(v||[]).map(u=>({...u,itemIds:(u.itemIds||[]).filter(y=>d.has(y)),regexIds:(u.regexIds||[]).filter(y=>c.has(y)),scriptIds:(u.scriptIds||[]).filter(y=>l.has(y)),addedVarKeys:Array.isArray(u.addedVarKeys)?u.addedVarKeys:[]})).filter(u=>u.itemIds.length>0||u.regexIds&&u.regexIds.length>0||u.scriptIds&&u.scriptIds.length>0))(i&&i!==a?o.ledger.presets[i]:o.ledger.presets[a]);const h=new Map,w=(v,u)=>{const y=String(v||"外部预设");return h.has(y)||h.set(y,{sourceName:y,sourceKind:u||"preset",itemIds:[],regexIds:[],scriptIds:[],addedVarKeys:[],itemNames:[]}),h.get(y)};for(const[v,u]of(s||new Map).entries()){if(!d.has(v))continue;const y=w(u.sourceName,u.sourceKind);y.itemIds.push(v);const f=n.prompts.find(A=>A.identifier===v);y.itemNames.push(String(f?.name||u.name||v))}for(const[v,u]of(r||new Map).entries()){if(!c.has(v))continue;const y=w(u.sourceName,u.sourceKind);y.regexIds.push(v);const f=(n?.extensions?.regex_scripts||[]).find(A=>String(A?.id||"")===v);y.itemNames.push(`[正则] ${String(f?.scriptName||u.name||v)}`)}for(const[v,u]of(t||new Map).entries()){if(!l.has(v))continue;const y=w(u.sourceName,u.sourceKind);y.scriptIds.push(v);for(const A of u?.addedVarKeys||[])y.addedVarKeys.includes(A)||y.addedVarKeys.push(A);const f=(p.scripts||[]).find(A=>String(A?.id||"")===v);y.itemNames.push(`[脚本] ${String(f?.name||u.name||v)}`)}for(const v of h.values())b.unshift({batchId:`pbatch_${Date.now().toString(36)}_${Math.random().toString(36).slice(2,6)}`,sourceName:v.sourceName,sourceKind:v.sourceKind,stitchedAt:new Date().toISOString(),itemIds:v.itemIds,regexIds:v.regexIds,scriptIds:v.scriptIds,addedVarKeys:v.addedVarKeys,itemNames:v.itemNames});o.ledger.presets[a]=b,je()}function Or(i,a){const s=ne(),r=s.ledger.presets[i];Array.isArray(r)&&(s.ledger.presets[i]=r.filter(t=>t.batchId!==a),je())}function Kt(i){if(!i||i==="__NEW_BLANK__")return[];const a=ne().ledger.worldbooks[i];return Array.isArray(a)?a:[]}function jr({baseBookName:i,savedBookName:a,stagedMeta:s,finalWorldData:r}){const t=ne(),n=new Set(Object.values(r?.entries||{}).map(c=>Number(c.uid)));let o=[];i&&i!=="__NEW_BLANK__"&&i!==a?o=k(t.ledger.worldbooks[i]||[]).map(c=>({...c,uids:(c.uids||[]).filter(p=>n.has(Number(p)))})).filter(c=>c.uids.length>0):o=(t.ledger.worldbooks[a]||[]).map(c=>({...c,uids:(c.uids||[]).filter(p=>n.has(Number(p)))})).filter(c=>c.uids.length>0);const d=new Map;for(const[c,p]of(s||new Map).entries()){if(!n.has(Number(c)))continue;const l=`${p.sourceKind}::${p.sourceName}`;d.has(l)||d.set(l,{sourceName:p.sourceName,sourceKind:p.sourceKind,uids:[],itemNames:[]});const g=d.get(l);g.uids.push(Number(c));const b=r.entries[String(c)];g.itemNames.push(String(b?.comment||p.name||`#${c}`))}for(const c of d.values()){const p=`wbatch_${Date.now().toString(36)}_${Math.random().toString(36).slice(2,6)}`;for(const l of c.uids){const g=r.entries[String(l)];g&&(g.extensions={...g.extensions||{},st_prompt_stitcher:{batchId:p,sourceName:c.sourceName}})}o.unshift({batchId:p,sourceName:c.sourceName,sourceKind:c.sourceKind,stitchedAt:new Date().toISOString(),uids:c.uids,itemNames:c.itemNames})}t.ledger.worldbooks[a]=o,je()}function Wr(i,a){const s=ne(),r=s.ledger.worldbooks[i];Array.isArray(r)&&(s.ledger.worldbooks[i]=r.filter(t=>t.batchId!==a),je())}async function Cr(){if(!e.isUpdatingExtension){e.isUpdatingExtension=!0,Es(),e.modalOpen&&x();try{const i=await fetch("/api/extensions/update",{method:"POST",headers:ye(),body:JSON.stringify({extensionName:zs,global:e.updateScopeGlobal})});if(!i.ok)throw new Error(`HTTP ${i.status}`);try{if(sessionStorage.removeItem(qs),sessionStorage.removeItem(Hs),"caches"in window){const a=await caches.keys();await Promise.all(a.map(s=>caches.delete(s)))}}catch{}C("success","更新完成，正在刷新页面…"),setTimeout(()=>{window.location.reload()},800)}catch(i){e.isUpdatingExtension=!1,C("error",`自动更新失败：${i?.message||i}`),Es(),e.modalOpen&&x()}}}function Lt(){return[...e.externalFiles.values()].filter(i=>i.kind==="preset")}function Rt(){return[...e.externalFiles.values()].filter(i=>i.kind==="worldbook")}function re(){return e.mode==="preset"||e.mode==="convert"&&e.convertDir==="preset_to_wb"}function z(){return e.workspaceView==="manage"?e.manageDomain==="preset":e.mode==="preset"||e.mode==="convert"&&e.convertDir==="wb_to_preset"}function Et(){Ce(),Be();const i=ue(),a=Lt(),s=Rt();if((!e.presetTargetName||!e.hostPresetNames.includes(e.presetTargetName))&&(e.presetTargetName=i||e.hostPresetNames[0]||"",e.presetNewNameDirty=!1),e.presetNewNameDirty||(e.presetNewName=`${e.presetTargetName||"默认预设"}_缝合`),e.presetSourceType==="host"){if(!e.presetSourceKey||!e.hostPresetNames.includes(e.presetSourceKey)){const r=e.hostPresetNames.find(t=>t!==e.presetTargetName);e.presetSourceKey=r||i||e.hostPresetNames[0]||""}}else if(!e.presetSourceKey||!e.externalFiles.has(e.presetSourceKey))if(a.length>0)e.presetSourceKey=a[0].id;else{e.presetSourceType="host";const r=e.hostPresetNames.find(t=>t!==e.presetTargetName);e.presetSourceKey=r||i||e.hostPresetNames[0]||""}if((!e.wbTargetName||e.wbTargetName==="__NEW_BLANK__"&&!e.wbUserExplicitlyPickedBlank&&e.hostWorldbookNames.length>0||e.wbTargetName!=="__NEW_BLANK__"&&!e.hostWorldbookNames.includes(e.wbTargetName))&&(e.wbTargetName=e.hostWorldbookNames[0]||"__NEW_BLANK__",e.wbNewNameDirty=!1),e.wbTargetName==="__NEW_BLANK__"&&e.wbSaveMode==="overwrite"&&(e.wbSaveMode="save_as"),e.wbSourceType==="host"){if(!e.wbSourceKey||!e.hostWorldbookNames.includes(e.wbSourceKey)){const r=e.hostWorldbookNames.find(t=>t!==e.wbTargetName);e.wbSourceKey=r||e.hostWorldbookNames[0]||""}}else if(!e.wbSourceKey||!e.externalFiles.has(e.wbSourceKey))if(s.length>0)e.wbSourceKey=s[0].id;else{e.wbSourceType="host";const r=e.hostWorldbookNames.find(t=>t!==e.wbTargetName);e.wbSourceKey=r||e.hostWorldbookNames[0]||""}if(!e.wbNewNameDirty)if(e.wbTargetName&&e.wbTargetName!=="__NEW_BLANK__")e.wbNewName=`${e.wbTargetName}_缝合`;else{const r=re()?fe()||"预设提取":ze()||"新建世界书";e.wbNewName=`${r}_世界书`}L(!1),U(!1)}function F(){return e.presetSourceType==="external"?e.externalFiles.get(e.presetSourceKey)?.presetData||null:e.presetSourceKey?be(e.presetSourceKey):null}function fe(){return e.presetSourceType==="external"?e.externalFiles.get(e.presetSourceKey)?.sourceTitle||"":e.presetSourceKey||""}function Ut(){return e.wbSourceType==="external"?e.externalFiles.get(e.wbSourceKey)?.worldData||null:e.wbSourceKey&&e.loadedHostWorldbooks.get(e.wbSourceKey)||null}function ze(){return e.wbSourceType==="external"?e.externalFiles.get(e.wbSourceKey)?.sourceTitle||"":e.wbSourceKey||""}async function G({forceRefreshWorldbooks:i=!1}={}){vt(),await rr({force:i}),Et();const a=[];e.presetSourceType==="host"&&e.presetSourceKey&&a.push(_t(e.presetSourceKey)),e.presetTargetName&&a.push(_t(e.presetTargetName)),e.wbSourceType==="host"&&e.wbSourceKey&&(i||!e.loadedHostWorldbooks.has(e.wbSourceKey))&&a.push(Ke(e.wbSourceKey,{forceRefresh:i}).catch(s=>{console.warn(`[${V}] 加载源世界书 "${e.wbSourceKey}" 失败:`,s)})),e.wbTargetName&&e.wbTargetName!=="__NEW_BLANK__"&&(i||!e.loadedHostWorldbooks.has(e.wbTargetName))&&a.push(Ke(e.wbTargetName,{forceRefresh:i}).catch(s=>{console.warn(`[${V}] 加载目标世界书 "${e.wbTargetName}" 失败:`,s)})),a.length>0&&await Promise.all(a),L(!1),U(!1)}function _e(){if(e.presetSourceFilter==="regex_only"||e.presetSourceFilter==="script_only")return[];const i=F(),a=E(i),s=e.presetSourceSearch.trim().toLowerCase();return a.filter(r=>{if(e.presetSourceFilter==="custom"||e.presetSourceFilter==="prompt_only"){if(r.isBuiltin)return!1}else if(e.presetSourceFilter==="with_builtin"){if(r.isPureMarker||r.isBuiltin&&!r.content.trim())return!1}else if(e.presetSourceFilter==="enabled"&&(r.isPureMarker||!r.enabled))return!1;return!(s&&!`${r.name}
${r.identifier}
${r.content}`.toLowerCase().includes(s))})}function Ft(){if(e.presetSourceFilter==="prompt_only"||e.presetSourceFilter==="script_only")return[];const i=F(),a=ie(i),s=e.presetSourceSearch.trim().toLowerCase();return a.filter(r=>!(e.presetSourceFilter==="enabled"&&!r.enabled||s&&!`${r.scriptName}
${r.findRegex}
${r.replaceString}`.toLowerCase().includes(s)))}function Gt(){if(e.presetSourceFilter==="prompt_only"||e.presetSourceFilter==="regex_only")return[];const i=F(),a=oe(i),s=e.presetSourceSearch.trim().toLowerCase();return a.filter(r=>!(e.presetSourceFilter==="enabled"&&!r.enabled||s&&!`${r.name}
${r.buttonNames.join(" ")}
${r.info}
${r.content}`.toLowerCase().includes(s)))}function $e(){const i=F();return E(i).filter(a=>!a.isPureMarker&&e.selectedPresetItemIds.has(a.identifier))}function Pe(){const i=F();return ie(i).filter(a=>e.selectedPresetRegexIds.has(a.id))}function Te(){const i=F();return oe(i).filter(a=>e.selectedPresetScriptIds.has(a.id))}function zt(){const i=Ut(),a=Y(i),s=e.wbSourceSearch.trim().toLowerCase();return a.filter(r=>!(e.wbSourceFilter==="constant"&&!r.constant||e.wbSourceFilter==="keyword"&&r.constant||e.wbSourceFilter==="enabled"&&!r.enabled||s&&!`${r.title}
${r.keys.join(" ")}
${r.content}`.toLowerCase().includes(s)))}function Se(){const i=Ut();return Y(i).filter(a=>e.selectedWbItemUids.has(a.uid))}function Vt(i){if(!i)return"";try{const a=new Date(i),s=r=>String(r).padStart(2,"0");return`${s(a.getMonth()+1)}-${s(a.getDate())} ${s(a.getHours())}:${s(a.getMinutes())}`}catch{return""}}function X(i,a){i==="preset"&&a==="preset"?e.mode="preset":i==="worldbook"&&a==="worldbook"?e.mode="worldbook":i==="preset"&&a==="worldbook"?(e.mode="convert",e.convertDir="preset_to_wb"):(e.mode="convert",e.convertDir="wb_to_preset")}function Ht(){return re()?e.presetSourceType==="external"?{kindBadge:"本地预设",name:e.externalFiles.get(e.presetSourceKey)?.sourceTitle||"未选本地预设",selectedVal:`preset_ext::${e.presetSourceKey}`,defaultTab:"external"}:{kindBadge:"预设",name:e.presetSourceKey||"未选预设",selectedVal:`preset_host::${e.presetSourceKey}`,defaultTab:"preset"}:e.wbSourceType==="external"?{kindBadge:"本地世界书",name:e.externalFiles.get(e.wbSourceKey)?.sourceTitle||"未选本地世界书",selectedVal:`wb_ext::${e.wbSourceKey}`,defaultTab:"external"}:{kindBadge:"世界书",name:e.wbSourceKey||"未选世界书",selectedVal:`wb_host::${e.wbSourceKey}`,defaultTab:"worldbook"}}function lt(){return z()?{kindBadge:"预设",name:e.presetTargetName||"未选预设",selectedVal:`preset_target::${e.presetTargetName}`,defaultTab:"preset"}:{kindBadge:"世界书",name:e.wbTargetName==="__NEW_BLANK__"?"+ 新建空白世界书":e.wbTargetName||"未选世界书",selectedVal:`wb_target::${e.wbTargetName||"__NEW_BLANK__"}`,defaultTab:"worldbook"}}function me(i,{compactMobile:a=!1}={}){const s=i==="source",r=s?Ht():lt(),t=e.pickerOpenFor===i,n=a?s?"从A":"进B":r.kindBadge;return`
    <button type="button"
            class="st-ps-picker-trigger ${t?"is-open":""}"
            data-action="toggle-resource-picker"
            data-side="${i}"
            title="${_(`[${r.kindBadge}] ${r.name}（点击搜索或切换）`)}">
      <span class="st-ps-trig-kind ${s?"":"is-target"}">${N(n)}</span>
      <span class="st-ps-trig-name">${N(r.name)}</span>
      <i class="fa-solid ${t?"fa-chevron-up":"fa-chevron-down"}"></i>
    </button>
  `}function Br(){const i=e.pickerOpenFor;if(i!=="source"&&i!=="target")return"";const a=i==="source",s=a?Ht():lt(),r=ue(),t=Lt(),n=Rt(),o=e.pickerSearch.trim().toLowerCase(),d=e.hostPresetNames.map($=>({tab:"preset",kindLabel:"预设",title:$,badge:$===r?"当前使用":"",val:a?`preset_host::${$}`:`preset_target::${$}`})),c=[...a?[]:[{tab:"worldbook",kindLabel:"新建",title:"+ 新建空白世界书",badge:"空白底板",val:"wb_target::__NEW_BLANK__"}],...e.hostWorldbookNames.map($=>({tab:"worldbook",kindLabel:"世界书",title:$,badge:"",val:a?`wb_host::${$}`:`wb_target::${$}`}))],p=a?[...t.map($=>({tab:"external",kindLabel:"本地预设",title:$.sourceTitle,badge:$.fileName||"",val:`preset_ext::${$.id}`})),...n.map($=>({tab:"external",kindLabel:"本地世界书",title:$.sourceTitle,badge:$.fileName||"",val:`wb_ext::${$.id}`}))]:[],l=$=>!o||$.title.toLowerCase().includes(o),g=d.filter(l),b=c.filter(l),h=p.filter(l);let w=e.pickerTab;!a&&w==="external"&&(w="preset");let v=[];w==="preset"?v=g:w==="worldbook"?v=b:w==="external"?v=h:v=[...g,...b,...h];const u=120,y=!o&&!e.pickerShowAll&&v.length>u;let f=y?v.slice(0,u):v;if(y&&s.selectedVal&&!f.some($=>$.val===s.selectedVal)){const $=v.find(I=>I.val===s.selectedVal);$&&(f=[$,...f])}const A=v.length===0?`<div class="st-ps-picker-empty">
          ${w==="external"&&p.length===0?"尚未打开本地文件，可点击下方按钮免导入打开本地预设 / 世界书 JSON 或角色卡 PNG":o?`当前分类下未找到包含「${N(e.pickerSearch)}」的项（可切上方「全部」查看）`:"当前分类暂无条目"}
        </div>`:f.map($=>{const I=$.val===s.selectedVal;return`
              <button type="button"
                      class="st-ps-picker-item ${I?"is-selected":""}"
                      data-action="pick-resource-item"
                      data-side="${i}"
                      data-val="${_($.val)}">
                <span class="st-ps-picker-item-kind ${$.tab==="worldbook"?"is-wb":$.tab==="external"?"is-ext":""}">${N($.kindLabel)}</span>
                <span class="st-ps-picker-item-title">${N($.title)}</span>
                ${$.badge?`<span class="st-ps-meta-tag">${N($.badge)}</span>`:""}
                ${I?'<span class="st-ps-picker-check">✓</span>':""}
              </button>
            `}).join("")+(y?`<button type="button" class="menu_button interactable st-ps-compact-btn" style="width:100%;margin-top:6px;justify-content:center;" data-action="expand-all-picker-items">已显示前 ${u} 项，点此展开全部 ${v.length} 项（或直接输入关键词搜索）</button>`:"");return`
    <div class="st-ps-picker-backdrop" data-action="close-resource-picker">
      <div class="st-ps-picker-popover" data-stop-picker-close="1">
        <div class="st-ps-picker-head">
          <span class="st-ps-picker-title">
            ${a?"选择来源 A":"选择目标 B"}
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
              只看世界书 (${b.length})
            </button>
            ${a?`<button type="button" class="st-ps-picker-tab ${w==="external"?"is-active":""}" data-action="set-picker-tab" data-tab="external">
                    本地文件 (${h.length})
                  </button>`:""}
            <button type="button" class="st-ps-picker-tab ${w==="all"?"is-active":""}" data-action="set-picker-tab" data-tab="all">
              全部 (${g.length+b.length+h.length})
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

        ${a?`<div class="st-ps-picker-foot">
                <button type="button" class="menu_button interactable st-ps-compact-btn" data-action="open-external-json" data-expect="${w==="worldbook"?"worldbook":"preset"}">
                  <i class="fa-solid fa-folder-open"></i>
                  <span>+ 免导入打开本地 JSON / 角色卡 PNG</span>
                </button>
              </div>`:""}
      </div>
    </div>
  `}async function Kr(i,a){const s=String(a||"");if(s){if(i==="source"){const r=z()?"preset":"worldbook";s.startsWith("preset_ext::")?(e.presetSourceType="external",e.presetSourceKey=s.slice(12),e.selectedPresetItemIds.clear(),e.selectedPresetRegexIds.clear(),e.selectedPresetScriptIds.clear(),X("preset",r)):s.startsWith("preset_host::")?(e.presetSourceType="host",e.presetSourceKey=s.slice(13),e.selectedPresetItemIds.clear(),e.selectedPresetRegexIds.clear(),e.selectedPresetScriptIds.clear(),X("preset",r)):s.startsWith("wb_ext::")?(e.wbSourceType="external",e.wbSourceKey=s.slice(8),e.selectedWbItemUids.clear(),X("worldbook",r)):s.startsWith("wb_host::")&&(e.wbSourceType="host",e.wbSourceKey=s.slice(9),e.selectedWbItemUids.clear(),X("worldbook",r)),e.pickerOpenFor="",e.pickerShowAll=!1,await G({forceRefreshWorldbooks:!1}),x();return}if(i==="target"){const r=re()?"preset":"worldbook";s.startsWith("preset_target::")?(e.presetTargetName=s.slice(15),e.presetNewNameDirty=!1,e.manageDomain="preset",e.manageSelectedPresetIds.clear(),X(r,"preset"),e.pickerOpenFor="",e.pickerShowAll=!1,await G({forceRefreshWorldbooks:!1}),L(!0)):s.startsWith("wb_target::")&&(e.wbTargetName=s.slice(11),e.wbUserExplicitlyPickedBlank=e.wbTargetName==="__NEW_BLANK__",e.wbNewNameDirty=!1,e.manageDomain="worldbook",e.manageSelectedWbUids.clear(),e.wbShowAllManageRows=!1,e.wbTargetName==="__NEW_BLANK__"&&(e.wbSaveMode="save_as"),X(r,"worldbook"),e.pickerOpenFor="",e.pickerShowAll=!1,await G({forceRefreshWorldbooks:!1}),U(!0)),x()}}}function Ns(){const i=e.presetDraft;if(!i)return[];const a=i.stagedMeta&&i.stagedMeta.size>0,s=i.stagedRegexMeta&&i.stagedRegexMeta.size>0,r=i.stagedScriptMeta&&i.stagedScriptMeta.size>0;if(!a&&!s&&!r)return[];const t=new Map((i.data?.prompts||[]).map(l=>[String(l?.identifier||""),l])),n=new Map((i.data?.extensions?.regex_scripts||[]).map(l=>[String(l?.id||""),l])),o=q(i.data),d=new Map((o.scripts||[]).map(l=>[String(l?.id||""),l])),c=new Map,p=(l,g)=>{const b=String(l||"外部预设");return c.has(b)||c.set(b,{sourceName:b,sourceKind:g||"preset",itemIds:[],regexIds:[],scriptIds:[],items:[]}),c.get(b)};for(const[l,g]of(i.stagedMeta||new Map).entries()){if(!t.has(l))continue;const b=t.get(l),h=p(g?.sourceName,g?.sourceKind);h.itemIds.push(l),h.items.push({id:l,kind:"prompt",name:String(b?.name||g?.name||l)})}for(const[l,g]of(i.stagedRegexMeta||new Map).entries()){if(!n.has(l))continue;const b=n.get(l),h=p(g?.sourceName,g?.sourceKind);h.regexIds.push(l),h.items.push({id:l,kind:"regex",name:`[正则] ${String(b?.scriptName||g?.name||l)}`})}for(const[l,g]of(i.stagedScriptMeta||new Map).entries()){if(!d.has(l))continue;const b=d.get(l),h=p(g?.sourceName,g?.sourceKind);h.scriptIds.push(l),h.items.push({id:l,kind:"script",name:`[脚本] ${String(b?.name||g?.name||l)}`})}return[...c.values()]}function Ps(){const i=e.wbDraft;if(!i||!i.stagedMeta||i.stagedMeta.size===0)return[];const a=i.data?.entries||{},s=new Map;for(const[r,t]of i.stagedMeta.entries()){const n=a[String(r)];if(!n)continue;const o=String(t?.sourceName||"外部世界书");s.has(o)||s.set(o,{sourceName:o,sourceKind:t?.sourceKind||"worldbook",uids:[],items:[]});const d=s.get(o);d.uids.push(Number(r)),d.items.push({uid:Number(r),name:String(n?.comment||t?.name||`#${r}`)})}return[...s.values()]}function ut(){const i=e.insertPickerPending;if(re()){const s=E(F()).filter(r=>!r.isPureMarker);if(i?.mode==="single"&&i.itemId){const r=s.find(t=>t.identifier===i.itemId);return r?[r]:[]}if(i?.mode==="group"&&Array.isArray(i.itemIds)){const r=new Set(i.itemIds);return s.filter(t=>r.has(t.identifier))}return $e()}const a=Y(Ut());if(i?.mode==="single"&&Number.isInteger(i.uid)){const s=a.find(r=>r.uid===i.uid);return s?[s]:[]}return Se()}function Lr(){if(z()){L(!1);const s=e.presetDraft?E(e.presetDraft.data).filter(t=>t.inOrder):[];if(e.presetAnchorTargetId==="__TOP__")return"列表最顶部";if(e.presetAnchorTargetId==="__BOTTOM__")return"列表最末尾";const r=s.find(t=>t.identifier===e.presetAnchorTargetId);return`在「${r?r.slotLabel||r.name:e.presetAnchorTargetId}」${e.presetAnchorPos==="before"?"之前":"之后"}`}U(!1);const i=e.wbDraft?Y(e.wbDraft.data,e.wbDraft.uidOrder):[];if(e.wbAnchorTargetUid==="__TOP__")return"列表最顶部";if(e.wbAnchorTargetUid==="__BOTTOM__")return"列表最末尾";const a=i.find(s=>s.uid===Number(e.wbAnchorTargetUid));return`在「${a?a.title:`#${e.wbAnchorTargetUid}`}」${e.wbAnchorPos==="before"?"之前":"之后"}`}function Ts(i){if(!re()||!z())return[];const a=ie(F());if(a.length===0)return[];const s=new Map;for(const r of Pe())s.set(r.id,r);for(const r of i||[])for(const t of hs(r,a))s.has(t.id)||s.set(t.id,t);return[...s.values()]}function Rr(){if(!e.insertPickerOpen)return"";const i=ut();if(i.length===0)return"";const a=z(),s=re(),r=s?F():null,t=s?E(r):[],n=a&&s?ie(r):[],o=a&&s?oe(r):[],d=a&&s?Le(r):{},c=Object.keys(d||{}).length,p=Ts(i),l=new Set(p.map(D=>D.id)),g=n.filter(D=>e.insertPickerSelectedRegexIds.has(D.id)).length,b=o.filter(D=>e.insertPickerSelectedScriptIds.has(D.id)).length;a&&L(!1);const h=a&&s?It(i,t,e.presetDraft?.data):{isolatedWrapperItems:[],companionChainItems:[],unfedGateItems:[],suggestedEnabledWriterItems:[]},w=a&&s?Dt(r):new Map,v=i.filter(D=>w.has(D.identifier)).length,u=lt(),y=e.insertPickerSearch.trim().toLowerCase(),f=String(i[0]?.name||i[0]?.title||"已选条目").trim(),A=e.insertPickerPending?.groupLabel?`（分组：${e.insertPickerPending.groupLabel}）`:"",$=i.length===1?`即将放入 1 项：「${f}」${A}`:`即将放入 ${i.length} 项：「${f}」等${A}`;let I=[],P=!1,T="__BOTTOM__",M="after";if(a){const D=e.presetDraft,j=D?E(D.data).filter(O=>O.inOrder):[];P=j.some(O=>O.identifier==="chatHistory"),T=e.presetAnchorTargetId||"chatHistory",M=e.presetAnchorPos||"before",I=j.map((O,Z)=>({idx:Z+1,id:O.identifier,title:O.slotLabel||O.name,badge:O.isPureMarker?"系统槽":O.isBuiltin?"内置":O.role,isStaged:!!D?.stagedMeta?.has(O.identifier)}))}else{U(!1);const D=e.wbDraft,j=D?Y(D.data,D.uidOrder):[];T=String(e.wbAnchorTargetUid??"__BOTTOM__"),M=e.wbAnchorPos||"after",I=j.map((O,Z)=>({idx:Z+1,id:String(O.uid),title:O.title,badge:O.position===4?`@D${O.depth}`:qe[O.position]||"角色前",isStaged:!!D?.stagedMeta?.has(O.uid)}))}const m=I.filter(D=>!y||D.title.toLowerCase().includes(y)||String(D.idx)===y),B=Lr(),W=h.isolatedWrapperItems.length>0?`<div class="st-ps-macro-guard-box">
          <div class="st-ps-macro-guard-title">
            <span class="st-ps-macro-tag">变量壳检测</span>
            <span>所选条目中有 ${h.isolatedWrapperItems.length} 条内容包裹在 <code>{{setvar}}</code> 变量壳内（B 中无对应输出口，直接原样放入不会发给 AI）：</span>
          </div>
          <div class="st-ps-macro-guard-opts">
            <button type="button"
                    class="st-ps-regex-chip ${e.insertPickerMacroMode==="unwrap"?"is-selected":""}"
                    data-action="set-insert-macro-mode"
                    data-macro-mode="unwrap">
              <span class="st-ps-regex-chip-box">${e.insertPickerMacroMode==="unwrap"?"✓":""}</span>
              <span>自动剥去 setvar 外壳转为直出提示词（推荐）</span>
            </button>
            ${h.companionChainItems.length>0?`<button type="button"
                          class="st-ps-regex-chip ${e.insertPickerMacroMode==="bundle_chain"?"is-selected":""}"
                          data-action="set-insert-macro-mode"
                          data-macro-mode="bundle_chain"
                          title="${_(`连带缝入：${h.companionChainItems.map(D=>D.name).join("、")}`)}">
                    <span class="st-ps-regex-chip-box">${e.insertPickerMacroMode==="bundle_chain"?"✓":""}</span>
                    <span>保留变量壳，连带缝入总闸门与清零头 (+${h.companionChainItems.length}条)</span>
                  </button>`:""}
            <button type="button"
                    class="st-ps-regex-chip ${e.insertPickerMacroMode==="keep_raw"?"is-selected":""}"
                    data-action="set-insert-macro-mode"
                    data-macro-mode="keep_raw">
              <span class="st-ps-regex-chip-box">${e.insertPickerMacroMode==="keep_raw"?"✓":""}</span>
              <span>保持原样不处理</span>
            </button>
          </div>
        </div>`:h.unfedGateItems.length>0&&h.suggestedEnabledWriterItems.length>0?`<div class="st-ps-macro-guard-box">
            <div class="st-ps-macro-guard-title">
              <span class="st-ps-macro-tag">总闸门检测</span>
              <span>所选条目读取了 ${h.unfedGateItems[0].missingReadVars.length} 个宏变量，尚未包含对应的 <code>{{setvar}}</code> 子条目：</span>
            </div>
            <div class="st-ps-macro-guard-opts">
              <button type="button"
                      class="st-ps-beam-btn is-primary"
                      data-action="picker-include-gate-writers"
                      title="${_(h.suggestedEnabledWriterItems.map(D=>D.name).join("、"))}">
                + 一键并入源预设已启用的关联变量条目与清零头 (+${h.suggestedEnabledWriterItems.length}条)
              </button>
            </div>
          </div>`:"",K=m.length===0?`<div class="st-ps-picker-empty">未在 B 中找到包含「${N(e.insertPickerSearch)}」的条目</div>`:m.map(D=>`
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
            <div class="st-ps-picker-title">选择放进 B（${N(u.name)}）的哪个位置</div>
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
            ${a&&P&&!(T==="chatHistory"&&M==="before")?`<button type="button"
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
            ${a&&v>0?`<label class="st-ps-inline-opt-label" title="将源预设的分组文件夹名称同步写入目标预设 B，方便折叠管理">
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

          ${a&&n.length>0?`<div class="st-ps-regex-picker-box">
                  <div class="st-ps-regex-picker-head">
                    <span>可勾选要一起缝过来的预设正则（已选 ${g}/${n.length}）</span>
                    <div style="display:inline-flex;align-items:center;gap:8px;">
                      <button type="button" class="st-ps-text-act" data-action="picker-select-all-regexes">全选</button>
                      <button type="button" class="st-ps-text-act" data-action="picker-clear-all-regexes">不带正则</button>
                    </div>
                  </div>
                  <div class="st-ps-regex-chip-list">
                    ${n.map(D=>{const j=e.insertPickerSelectedRegexIds.has(D.id),O=l.has(D.id);return`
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

          ${a&&o.length>0?`<div class="st-ps-regex-picker-box">
                  <div class="st-ps-regex-picker-head">
                    <span>可勾选要一起缝过来的预设绑定脚本（已选 ${b}/${o.length}）</span>
                    <div style="display:inline-flex;align-items:center;gap:8px;">
                      ${b>0&&c>0?`<label class="st-ps-inline-opt-label" title="将源预设 tavern_helper.variables 中缺失的变量键合并到 B（不覆盖 B 已有同名变量）">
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
  `}function Ds(){const i=Lt(),a=F(),s=E(a),r=At(s),t=ie(a),n=oe(a),o=_e(),d=Ft(),c=Gt(),p=$e(),l=Pe(),g=Te(),b=z(),h=p.length+(b?l.length+g.length:0),w=J(o,a),v=`${e.presetSourceType}::${e.presetSourceKey}::${e.presetSourceFilter}`;if(e.sourceGroupsInitializedFor!==v&&(e.sourceGroupsInitializedFor=v,e.expandedPresetSourceGroupKeys.clear(),w.groupCount>0&&w.groupCount<=3))for(const m of w.entries)m.kind==="group"&&e.expandedPresetSourceGroupKeys.add(m.groupKey);const u=e.presetSourceSearch.trim().length>0,y=w.hasGroups&&(e.presetSourceGroupMode==="grouped"||e.presetSourceGroupMode==="auto"&&(w.hasExplicitGroup||o.length>=10)),f=m=>{const B=e.selectedPresetItemIds.has(m.identifier),W=e.expandedPresetPreviewIds.has(m.identifier),K=m.injectionPosition===1?`@D${m.injectionDepth}`:"相对",D=b&&!m.isPureMarker?hs(m,t):[],j=m.isPureMarker?null:r.byItemId.get(m.identifier);let O="";if(j?.isPureSetvarWrapper){const Z=j.setVarsNonEmpty.map(he=>he.name).join("、");O=`<span class="st-ps-macro-tag" title="内容包裹在 {{setvar::${_(Z)}}} 中；单缝进 B 时将提示自动剥壳或连带缝入输出口">变量壳</span>`}else j?.isPureResetHeader?O=`<span class="st-ps-macro-tag is-soft" title="初始化清零 ${j.resetVars.length} 个宏变量">变量清零(${j.resetVars.length})</span>`:j&&j.getVars.length>0&&(O=`<span class="st-ps-macro-tag is-gate" title="读取并输出宏变量：${_(j.getVars.slice(0,8).join("、"))}${j.getVars.length>8?"…":""}">变量出口(${j.getVars.length})</span>`);return`
      <div class="st-ps-row ${B?"is-checked":""} ${m.isPureMarker?"is-marker":""}" data-preset-item-id="${_(m.identifier)}">
        <div class="st-ps-row-head" data-action="${m.isPureMarker?"":"toggle-preset-item"}" data-item-id="${_(m.identifier)}">
          <input type="checkbox" class="st-ps-cb" ${B?"checked":""} ${m.isPureMarker?"disabled":""} tabindex="-1" />
          <div class="st-ps-row-main">
            <div class="st-ps-row-title-line">
              <span class="st-ps-row-title" title="${_(m.name)}">${N(m.name)}</span>
            </div>
            <div class="st-ps-row-meta-line">
              ${O}
              ${D.length>0?`<span class="st-ps-rx-tag is-link" title="自动匹配到关联正则：${_(D.map(Z=>Z.scriptName).join("、"))}（缝入时可顺带带上）">关联正则(${D.length})</span>`:""}
              <span class="st-ps-meta-tag">${N(m.role)}</span>
              ${m.isPureMarker?'<span class="st-ps-meta-tag">系统槽</span>':`<span class="st-ps-meta-tag">${N(K)}</span>`}
              ${!m.isPureMarker&&!m.enabled?'<span class="st-ps-meta-tag is-dim">未启用</span>':""}
              ${m.isPureMarker?"":`<span class="st-ps-char-count">${m.charCount}字</span>`}
            </div>
          </div>
          ${m.isPureMarker?"":`<div class="st-ps-row-btns">
                  <button type="button" class="st-ps-icon-act" data-action="toggle-preset-preview" data-item-id="${_(m.identifier)}" title="${W?"收起内容":"查看内容"}">
                    <i class="fa-solid ${W?"fa-chevron-up":"fa-chevron-down"}"></i>
                  </button>
                  <button type="button" class="st-ps-icon-act is-insert" data-action="quick-insert-preset-item" data-item-id="${_(m.identifier)}" title="选择位置放进 B">
                    <i class="fa-solid fa-plus"></i>
                  </button>
                </div>`}
        </div>
        ${W?`<pre class="st-ps-code-box">${N(m.content||"（空）")}</pre>`:""}
      </div>
    `},A=y?w.entries.map(m=>{if(m.kind==="item")return f(m.item);const B=m.items.filter(O=>!O.isPureMarker),W=B.filter(O=>e.selectedPresetItemIds.has(O.identifier)).length,K=B.filter(O=>O.enabled).length,D=B.length>0&&W===B.length,j=u||e.expandedPresetSourceGroupKeys.has(m.groupKey);return`
            <div class="st-ps-group-card ${j?"is-open":""} ${W>0?"has-checked":""}" data-source-group-key="${_(m.groupKey)}">
              <div class="st-ps-group-head" data-action="toggle-source-preset-group" data-group-key="${_(m.groupKey)}">
                <input type="checkbox"
                       class="st-ps-cb"
                       ${D?"checked":""}
                       ${B.length===0?"disabled":""}
                       data-action="toggle-check-source-group"
                       data-group-key="${_(m.groupKey)}"
                       title="整组全选 / 取消全选" />
                <i class="fa-solid ${j?"fa-chevron-down":"fa-chevron-right"} st-ps-group-caret"></i>
                <div class="st-ps-group-main">
                  <div class="st-ps-group-title-row">
                    <span class="st-ps-group-title" title="${_(m.groupName)}">${N(m.groupName)}</span>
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
                                data-group-key="${_(m.groupKey)}"
                                title="整组放进 B（共 ${B.length} 条）">
                          <i class="fa-solid fa-plus"></i>
                        </button>
                      </div>`:""}
              </div>
              ${j?`<div class="st-ps-group-body">
                      ${m.items.map(f).join("")}
                    </div>`:""}
            </div>
          `}).join(""):o.map(f).join(""),$=b&&d.length>0?`
        <div class="st-ps-section-divider">
          <span>预设绑定正则 (${d.length})</span>
          <button type="button" class="st-ps-text-act" data-action="select-all-visible-preset-regex">全选正则</button>
        </div>
        ${d.map(m=>{const B=e.selectedPresetRegexIds.has(m.id),W=e.expandedPresetRegexPreviewIds.has(m.id);return`
              <div class="st-ps-row ${B?"is-checked":""}" data-preset-regex-id="${_(m.id)}">
                <div class="st-ps-row-head" data-action="toggle-preset-regex" data-regex-id="${_(m.id)}">
                  <input type="checkbox" class="st-ps-cb" ${B?"checked":""} tabindex="-1" />
                  <div class="st-ps-row-main">
                    <div class="st-ps-row-title-line">
                      <span class="st-ps-row-title" title="${_(m.scriptName)}">${N(m.scriptName)}</span>
                    </div>
                    <div class="st-ps-row-meta-line">
                      <span class="st-ps-rx-tag">正则</span>
                      <span class="st-ps-meta-tag">${N(m.scopeLabel)}</span>
                      ${m.enabled?"":'<span class="st-ps-meta-tag is-dim">未启用</span>'}
                    </div>
                  </div>
                  <div class="st-ps-row-btns">
                    <button type="button" class="st-ps-icon-act" data-action="toggle-preset-regex-preview" data-regex-id="${_(m.id)}" title="${W?"收起正则详情":"查看查找与替换表达式"}">
                      <i class="fa-solid ${W?"fa-chevron-up":"fa-chevron-down"}"></i>
                    </button>
                    <button type="button" class="st-ps-icon-act is-insert" data-action="quick-insert-preset-regex" data-regex-id="${_(m.id)}" title="直接把此条预设正则缝进 B">
                      <i class="fa-solid fa-plus"></i>
                    </button>
                  </div>
                </div>
                ${W?`<div class="st-ps-detail-box">
                        <div class="st-ps-detail-keys">查找正则：<code>${N(m.findRegex||"（空）")}</code></div>
                        <pre class="st-ps-code-box">替换为：${N(m.replaceString||"（空 / 隐藏匹配内容）")}</pre>
                      </div>`:""}
              </div>
            `}).join("")}
      `:"",I=b&&c.length>0?`
        <div class="st-ps-section-divider">
          <span>预设绑定脚本 (${c.length})</span>
          <button type="button" class="st-ps-text-act" data-action="select-all-visible-preset-script">全选脚本</button>
        </div>
        ${c.map(m=>{const B=e.selectedPresetScriptIds.has(m.id),W=e.expandedPresetScriptPreviewIds.has(m.id);return`
              <div class="st-ps-row ${B?"is-checked":""}" data-preset-script-id="${_(m.id)}">
                <div class="st-ps-row-head" data-action="toggle-preset-script" data-script-id="${_(m.id)}">
                  <input type="checkbox" class="st-ps-cb" ${B?"checked":""} tabindex="-1" />
                  <div class="st-ps-row-main">
                    <div class="st-ps-row-title-line">
                      <span class="st-ps-row-title" title="${_(m.name)}">${N(m.name)}</span>
                    </div>
                    <div class="st-ps-row-meta-line">
                      <span class="st-ps-script-tag">${m.isFolder?"脚本夹":"脚本"}</span>
                      <span class="st-ps-meta-tag" title="${_(m.buttonNames.join(" / "))}">${N(m.scopeLabel)}</span>
                      ${m.enabled?"":'<span class="st-ps-meta-tag is-dim">未启用</span>'}
                      <span class="st-ps-char-count">${m.lineCount}行</span>
                    </div>
                  </div>
                  <div class="st-ps-row-btns">
                    <button type="button" class="st-ps-icon-act" data-action="toggle-preset-script-preview" data-script-id="${_(m.id)}" title="${W?"收起脚本代码":"预览脚本源码与按钮"}">
                      <i class="fa-solid ${W?"fa-chevron-up":"fa-chevron-down"}"></i>
                    </button>
                    <button type="button" class="st-ps-icon-act is-insert" data-action="quick-insert-preset-script" data-script-id="${_(m.id)}" title="直接把此条预设脚本缝进 B">
                      <i class="fa-solid fa-plus"></i>
                    </button>
                  </div>
                </div>
                ${W?`<div class="st-ps-detail-box">
                        ${m.buttonNames.length?`<div class="st-ps-detail-keys">快捷按钮：<code>${N(m.buttonNames.join(" · "))}</code></div>`:""}
                        ${m.info?`<div class="st-ps-detail-keys">说明：${N(m.info)}</div>`:""}
                        <pre class="st-ps-code-box">${N(m.content||"（空脚本）")}</pre>
                      </div>`:""}
              </div>
            `}).join("")}
      `:"",P=o.length>0||b&&(d.length>0||c.length>0)?`${A}${$}${I}`:`<div class="st-ps-empty">
        ${e.presetSourceType==="external"&&i.length===0?"点击「从A」或「+ 本地 JSON」可免导入打开预设 JSON、独立正则 JSON 或酒馆助手脚本 JSON":e.presetSourceFilter==="regex_only"?"当前源预设未内嵌预设正则（可点「+ 本地 JSON」打开独立正则 JSON 文件直接缝入）":e.presetSourceFilter==="script_only"?"当前源预设未内嵌酒馆助手脚本（可点「+ 本地 JSON」打开独立脚本 JSON 文件直接缝入）":"没有匹配的条目（若写在 Main 或底部指令槽，将筛选切到「含内置非空」）"}
      </div>`,T=b&&(t.length>0||n.length>0)||w.hasGroups,M=y&&w.entries.filter(m=>m.kind==="group").every(m=>e.expandedPresetSourceGroupKeys.has(m.groupKey));return`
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
            ${b?`<option value="prompt_only" ${e.presetSourceFilter==="prompt_only"?"selected":""}>只看提示词</option>
                   <option value="regex_only" ${e.presetSourceFilter==="regex_only"?"selected":""}>只看正则 (${t.length})</option>
                   <option value="script_only" ${e.presetSourceFilter==="script_only"?"selected":""}>只看脚本 (${n.length})</option>`:""}
            <option value="with_builtin" ${e.presetSourceFilter==="with_builtin"?"selected":""}>含内置非空</option>
            <option value="enabled" ${e.presetSourceFilter==="enabled"?"selected":""}>仅已启用</option>
            <option value="all" ${e.presetSourceFilter==="all"?"selected":""}>全部条目</option>
          </select>
          <button type="button" class="st-ps-text-act" data-action="select-all-visible-preset">全选</button>
          ${h>0?`<button type="button" class="st-ps-beam-btn is-primary" data-action="open-insert-pos-picker" title="把已选条目、预设正则与预设脚本放进 B">放进 B (${h})</button>
                 <button type="button" class="st-ps-text-act" data-action="clear-selected-preset">清空</button>`:""}
        </div>
        ${T?`<div class="st-ps-bar-row st-ps-wrap-tabs-row">
                ${b&&(t.length>0||n.length>0)?`<button type="button" class="st-ps-picker-tab ${e.presetSourceFilter==="custom"?"is-active":""}" data-action="set-preset-filter" data-filter="custom">
                        全部组件
                      </button>
                      <button type="button" class="st-ps-picker-tab ${e.presetSourceFilter==="prompt_only"?"is-active":""}" data-action="set-preset-filter" data-filter="prompt_only">
                        只选提示词
                      </button>
                      ${t.length>0?`<button type="button" class="st-ps-picker-tab ${e.presetSourceFilter==="regex_only"?"is-active":""}" data-action="set-preset-filter" data-filter="regex_only">
                              只选正则 (${t.length}${l.length?` · 选${l.length}`:""})
                            </button>`:""}
                      ${n.length>0?`<button type="button" class="st-ps-picker-tab ${e.presetSourceFilter==="script_only"?"is-active":""}" data-action="set-preset-filter" data-filter="script_only">
                              只选脚本 (${n.length}${g.length?` · 选${g.length}`:""})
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
  `}function Ms(){const i=Rt(),a=zt(),s=Se(),r=z(),t=!r&&e.wbDraft?e.wbDraft.data:{entries:{}},n=r?{byUid:new Map}:Ss(a,t),o=120,d=!e.wbSourceSearch.trim()&&!e.wbShowAllManageRows&&a.length>o&&s.length===0,c=d?a.slice(0,o):a,p=a.length===0?`<div class="st-ps-empty">
          ${e.wbSourceType==="external"&&i.length===0?"点击右上角「+ 本地 JSON」选择世界书或角色卡 JSON":"没有匹配的世界书条目"}
        </div>`:c.map(l=>{const g=e.selectedWbItemUids.has(l.uid),b=e.expandedWbPreviewUids.has(l.uid),h=n.byUid.get(l.uid),w=l.position===4?`@D${l.depth}`:qe[l.position]||"角色前";return`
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
                      ${h?.sameTitle?'<span class="st-ps-meta-tag is-warn">同名</span>':""}
                      ${h?.overlapKeys?.length?`<span class="st-ps-meta-tag is-warn" title="重合词: ${_(h.overlapKeys.join(", "))}">词重合</span>`:""}
                      <span class="st-ps-char-count">${l.charCount}字</span>
                    </div>
                  </div>
                  <div class="st-ps-row-btns">
                    <button type="button" class="st-ps-icon-act" data-action="toggle-wb-preview" data-uid="${l.uid}" title="${b?"收起":"查看内容"}">
                      <i class="fa-solid ${b?"fa-chevron-up":"fa-chevron-down"}"></i>
                    </button>
                    <button type="button" class="st-ps-icon-act is-insert" data-action="quick-insert-wb-item" data-uid="${l.uid}" title="直接插入右侧当前位置">
                      <i class="fa-solid fa-plus"></i>
                    </button>
                  </div>
                </div>
                ${b?`<div class="st-ps-detail-box">
                        ${l.keys.length?`<div class="st-ps-detail-keys">触发词：${N(l.keys.join(", "))}</div>`:""}
                        <pre class="st-ps-code-box">${N(l.content||"（空）")}</pre>
                      </div>`:""}
              </div>
            `}).join("")+(d?`<div style="padding:8px 4px;display:flex;justify-content:center;">
              <button type="button" class="menu_button interactable st-ps-compact-btn" data-action="expand-all-manage-wb-rows">
                已渲染前 ${o} 条防卡顿，点击展开全部 ${a.length} 条目（搜索与 #跳行不受影响）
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
          ${s.length>0?`<button type="button" class="st-ps-beam-btn is-primary" data-action="open-insert-pos-picker" title="点击选择放进 B 的哪个位置">放进 B (${s.length})</button>
                 <button type="button" class="st-ps-text-act" data-action="clear-selected-wb">清空</button>`:""}
        </div>
      </div>

      <div class="st-ps-list" data-scroll-id="left-wb">
        ${p}
      </div>
    </div>
  `}function Os({fromWorldbookConvert:i=!1}={}){L(!1);const a=e.presetDraft,s=i?Se().length:$e().length,r=i?0:Pe().length,t=i?0:Te().length,n=s+r+t,o=a?E(a.data).filter(T=>T.inOrder):[],d=a?ie(a.data):[],c=a?oe(a.data):[],p=a?J(o,a.data):{hasGroups:!1,groupCount:0,entries:[]},l=`${e.presetTargetName||""}`;if(e.targetGroupsInitializedFor!==l&&(e.targetGroupsInitializedFor=l,e.expandedPresetTargetGroupKeys.clear(),p.groupCount>0&&p.groupCount<=3))for(const T of p.entries)T.kind==="group"&&e.expandedPresetTargetGroupKeys.add(T.groupKey);const g=p.hasGroups&&(e.presetTargetGroupMode==="grouped"||e.presetTargetGroupMode==="auto"&&(p.hasExplicitGroup||o.length>=16)),b=Bt(e.presetTargetName),h=Ns(),w=a?a.stagedMeta.size+(a.stagedRegexMeta?.size||0)+(a.stagedScriptMeta?.size||0):0,v=w+b.reduce((T,M)=>T+(M.itemIds?.length||0)+(M.regexIds?.length||0)+(M.scriptIds?.length||0),0),u=new Map,y=new Map,f=new Map;for(const T of b){for(const M of T.itemIds||[])u.has(M)||u.set(M,T);for(const M of T.regexIds||[])y.has(M)||y.set(M,T);for(const M of T.scriptIds||[])f.has(M)||f.set(M,T)}const A=e.presetShowHistoryDrawer?`<div class="st-ps-drawer-box">
        <div class="st-ps-drawer-head">
          <span>拆回管理（支持拆回本次新放入条目/正则/脚本与历史缝合批次）</span>
          <div style="display:inline-flex;align-items:center;gap:6px;">
            ${w>0?`<button type="button" class="st-ps-inline-unsew-btn" data-action="unstitch-all-staged-preset">全部拆回新插入 (${w})</button>`:""}
            <button type="button" class="st-ps-icon-act" data-action="toggle-preset-history-drawer" title="收起">
              <i class="fa-solid fa-xmark"></i>
            </button>
          </div>
        </div>
        ${h.length===0&&b.length===0?'<div class="st-ps-muted">当前预设暂无新放入条目或历史缝合批次（从 A 放入条目、正则或脚本后可在此一键拆回）</div>':[...h.map(T=>`
              <div class="st-ps-history-item is-staged-batch">
                <div class="st-ps-history-meta">
                  <span class="st-ps-staged-tag">本次新放入</span>
                  <b>${N(T.sourceName)}</b>
                  <span class="st-ps-meta-tag">${T.items.length}项</span>
                  <div class="st-ps-muted st-ps-ellipsis">${N(T.items.map(M=>M.name).join(" / "))}</div>
                </div>
                <button type="button" class="menu_button interactable st-ps-compact-btn st-ps-btn-danger" data-action="unstitch-staged-preset-source" data-source-name="${_(T.sourceName)}">拆回</button>
              </div>`),...b.map(T=>`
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
        ${n>0?`<button type="button" class="st-ps-beam-btn is-primary" data-action="${i?"stage-wb-into-preset":"stage-preset-into-preset"}">+ 插入已选 (${n})</button>`:""}
      </div>
    </div>
  `;let I="";if(!a)I='<div class="st-ps-empty">未找到目标预设</div>';else{e.presetAnchorTargetId==="__TOP__"&&(I+=$("列表最顶部"));const T=new Map(o.map((m,B)=>[m.identifier,B])),M=m=>{const B=T.get(m.identifier)??0,W=e.presetAnchorTargetId===m.identifier,K=a.stagedMeta.has(m.identifier),D=e.justInsertedPresetIds.has(m.identifier),j=a.stagedMeta.get(m.identifier),O=K?null:u.get(m.identifier),Z=e.expandedTargetPresetIds.has(m.identifier),he=m.isPureMarker?null:Ae(m.content);let pe="";W&&e.presetAnchorPos==="before"&&(pe+=$(`在「${m.slotLabel||m.name}」之前`));const De=m.identifier==="worldInfoBefore"||m.identifier==="worldInfoAfter";return pe+=`
        <div class="st-ps-row st-ps-target-row ${W?"is-anchor-target":""} ${K?"is-staged":""} ${D?"is-just-inserted":""} ${m.isPureMarker?"is-marker":""}"
             data-drag-kind="preset"
             data-target-preset-id="${_(m.identifier)}">
          <div class="st-ps-row-head" data-action="select-preset-anchor-row" data-item-id="${_(m.identifier)}">
            <span class="st-ps-drag-handle" title="按住上下拖动调整顺序"><i class="fa-solid fa-grip-vertical"></i></span>
            <input type="number" min="1" max="${o.length}" class="st-ps-idx-input" value="${B+1}" data-row-jump-kind="preset" data-item-id="${_(m.identifier)}" title="当前第 ${B+1} 行，输入新行号回车直接移到该位置" />
            <input type="checkbox" class="st-ps-cb" ${m.enabled?"checked":""} data-action="toggle-target-preset-enable" data-item-id="${_(m.identifier)}" title="启用/禁用此条目" />
            <div class="st-ps-row-main">
              <div class="st-ps-row-title-line">
                <span class="st-ps-row-title" title="${_(m.slotLabel||m.name)}">${N(m.slotLabel||m.name)}</span>
              </div>
              <div class="st-ps-row-meta-line">
                ${De?'<span class="st-ps-wi-slot-tag">世界书槽</span>':m.isPureMarker?'<span class="st-ps-meta-tag">系统槽</span>':m.isBuiltin?'<span class="st-ps-meta-tag">内置</span>':`<span class="st-ps-meta-tag">${N(m.role)}</span>`}
                ${!m.isPureMarker&&m.injectionPosition===1?`<span class="st-ps-meta-tag">@D${m.injectionDepth}</span>`:""}
                ${he?.isPureSetvarWrapper?'<span class="st-ps-macro-tag" title="内容包裹在 {{setvar}} 中，可点右侧编辑一键剥壳直出">变量壳</span>':""}
                ${K?`<span class="st-ps-staged-tag" title="来自：${_(j?.sourceName||"")}">新插入</span>`:""}
              </div>
            </div>
            ${K?`<button type="button" class="st-ps-inline-unsew-btn" data-action="delete-draft-preset-item" data-item-id="${_(m.identifier)}" title="从 B 中拆回此条">拆回</button>`:O?`<button type="button" class="st-ps-inline-unsew-btn" data-action="unstitch-preset-batch" data-batch-id="${_(O.batchId)}" title="来自「${_(O.sourceName)}」，点击整批拆回">拆回</button>`:""}
            <div class="st-ps-row-btns">
              <button type="button" class="st-ps-icon-act" data-action="move-draft-preset-item" data-dir="up" data-item-id="${_(m.identifier)}" title="上移"><i class="fa-solid fa-arrow-up"></i></button>
              <button type="button" class="st-ps-icon-act" data-action="move-draft-preset-item" data-dir="down" data-item-id="${_(m.identifier)}" title="下移"><i class="fa-solid fa-arrow-down"></i></button>
              ${m.isPureMarker?"":`<button type="button" class="st-ps-icon-act" data-action="toggle-target-preset-expand" data-item-id="${_(m.identifier)}" title="展开查看或微调"><i class="fa-solid ${Z?"fa-chevron-up":"fa-pen-to-square"}"></i></button>`}
              ${m.isBuiltin||K||O?"":`<button type="button" class="st-ps-icon-act is-del" data-action="delete-draft-preset-item" data-item-id="${_(m.identifier)}" title="从当前底板移除"><i class="fa-solid fa-xmark"></i></button>`}
            </div>
          </div>
          ${Z&&!m.isPureMarker?`<div class="st-ps-inline-editor">
                  <div class="st-ps-editor-row">
                    <input type="text" class="text_pole st-ps-ed-title" value="${_(m.name)}" data-input="edit-draft-preset-name" data-item-id="${_(m.identifier)}" ${m.isBuiltin?"disabled":""} />
                    <select class="text_pole st-ps-ed-select" data-change="edit-draft-preset-role" data-item-id="${_(m.identifier)}" ${m.isBuiltin?"disabled":""}>
                      <option value="system" ${m.role==="system"?"selected":""}>system</option>
                      <option value="user" ${m.role==="user"?"selected":""}>user</option>
                      <option value="assistant" ${m.role==="assistant"?"selected":""}>assistant</option>
                    </select>
                    <select class="text_pole st-ps-ed-select" data-change="edit-draft-preset-injpos" data-item-id="${_(m.identifier)}" ${m.isBuiltin?"disabled":""}>
                      <option value="0" ${m.injectionPosition===0?"selected":""}>相对顺序</option>
                      <option value="1" ${m.injectionPosition===1?"selected":""}>@D 深度</option>
                    </select>
                    ${m.injectionPosition===1?`<input type="number" min="0" max="99" class="text_pole st-ps-ed-depth" value="${m.injectionDepth}" data-input="edit-draft-preset-depth" data-item-id="${_(m.identifier)}" />`:""}
                    ${he?.isPureSetvarWrapper?`<button type="button" class="st-ps-beam-btn is-primary" data-action="unwrap-draft-preset-setvar" data-item-id="${_(m.identifier)}" title="剥去外层 {{setvar::...}} 壳，保留内部正文直接发送给 AI">剥去 setvar 变量壳</button>`:""}
                  </div>
                  <textarea class="text_pole st-ps-ed-textarea" rows="4" data-input="edit-draft-preset-content" data-item-id="${_(m.identifier)}">${N(m.content)}</textarea>
                </div>`:""}
        </div>
      `,W&&e.presetAnchorPos==="after"&&(pe+=$(`在「${m.slotLabel||m.name}」之后`)),pe};g?I+=p.entries.map(m=>{if(m.kind==="item")return M(m.item);const B=m.items.filter(D=>a.stagedMeta.has(D.identifier)).length,W=m.items.filter(D=>!D.isPureMarker&&D.enabled).length,K=e.expandedPresetTargetGroupKeys.has(m.groupKey);return`
            <div class="st-ps-group-card ${K?"is-open":""} ${B>0?"has-checked":""}" data-target-group-key="${_(m.groupKey)}">
              <div class="st-ps-group-head" data-action="toggle-target-preset-group" data-group-key="${_(m.groupKey)}">
                <i class="fa-solid ${K?"fa-chevron-down":"fa-chevron-right"} st-ps-group-caret"></i>
                <div class="st-ps-group-main">
                  <div class="st-ps-group-title-row">
                    <span class="st-ps-group-title" title="${_(m.groupName)}">${N(m.groupName)}</span>
                  </div>
                  <div class="st-ps-group-meta-row">
                    <span class="st-ps-meta-tag">${m.items.length}条·开${W}</span>
                    ${B>0?`<span class="st-ps-staged-tag">新插入${B}</span>`:""}
                  </div>
                </div>
                ${m.isBaibaiGroup&&m.sourceGroupId?`<div class="st-ps-group-acts">
                        <button type="button" class="st-ps-enable-pill ${m.groupEnabled!==!1?"is-on":"is-off"}" data-action="toggle-baibai-group-enable" data-group-id="${_(m.sourceGroupId)}" title="整组启用 / 停用（与分组同步）">${m.groupEnabled!==!1?"组已开":"整组关"}</button>
                      </div>`:""}
              </div>
              ${K?`<div class="st-ps-group-body">
                      ${m.items.map(M).join("")}
                    </div>`:""}
            </div>
          `}).join(""):I+=o.map(M).join(""),e.presetAnchorTargetId==="__BOTTOM__"&&(I+=$("列表最末尾")),d.length>0&&(I+=`
        <div class="st-ps-section-divider">
          <span>预设绑定正则 (${d.length})</span>
        </div>
      `,d.forEach((m,B)=>{const W=!!a.stagedRegexMeta?.has(m.id),K=e.justInsertedRegexIds.has(m.id),D=a.stagedRegexMeta?.get(m.id),j=W?null:y.get(m.id),O=e.expandedTargetRegexIds.has(m.id);I+=`
          <div class="st-ps-row st-ps-target-row ${W?"is-staged":""} ${K?"is-just-inserted":""}"
               data-target-regex-id="${_(m.id)}">
            <div class="st-ps-row-head" data-action="toggle-target-regex-expand" data-regex-id="${_(m.id)}">
              <span class="st-ps-idx">R${B+1}</span>
              <input type="checkbox" class="st-ps-cb" ${m.enabled?"checked":""} data-action="toggle-target-regex-enable" data-regex-id="${_(m.id)}" title="启用/禁用此条预设正则" />
              <div class="st-ps-row-main">
                <div class="st-ps-row-title-line">
                  <span class="st-ps-row-title" title="${_(m.scriptName)}">${N(m.scriptName)}</span>
                </div>
                <div class="st-ps-row-meta-line">
                  <span class="st-ps-rx-tag">正则</span>
                  <span class="st-ps-meta-tag">${N(m.scopeLabel)}</span>
                  ${W?`<span class="st-ps-staged-tag" title="来自：${_(D?.sourceName||"")}">新插入</span>`:""}
                </div>
              </div>
              ${W?`<button type="button" class="st-ps-inline-unsew-btn" data-action="delete-draft-preset-regex" data-regex-id="${_(m.id)}" title="从 B 中拆回此条正则">拆回</button>`:j?`<button type="button" class="st-ps-inline-unsew-btn" data-action="unstitch-preset-batch" data-batch-id="${_(j.batchId)}" title="来自「${_(j.sourceName)}」，点击整批拆回">拆回</button>`:""}
              <div class="st-ps-row-btns">
                <button type="button" class="st-ps-icon-act" data-action="move-draft-preset-regex" data-dir="up" data-regex-id="${_(m.id)}" title="上移"><i class="fa-solid fa-arrow-up"></i></button>
                <button type="button" class="st-ps-icon-act" data-action="move-draft-preset-regex" data-dir="down" data-regex-id="${_(m.id)}" title="下移"><i class="fa-solid fa-arrow-down"></i></button>
                <button type="button" class="st-ps-icon-act" data-action="toggle-target-regex-expand" data-regex-id="${_(m.id)}" title="展开微调正则"><i class="fa-solid ${O?"fa-chevron-up":"fa-pen-to-square"}"></i></button>
                ${W||j?"":`<button type="button" class="st-ps-icon-act is-del" data-action="delete-draft-preset-regex" data-regex-id="${_(m.id)}" title="移除此条预设正则"><i class="fa-solid fa-xmark"></i></button>`}
              </div>
            </div>
            ${O?`<div class="st-ps-inline-editor">
                    <div class="st-ps-editor-row">
                      <input type="text" class="text_pole st-ps-ed-title" placeholder="正则名称" value="${_(m.scriptName)}" data-input="edit-draft-regex-name" data-regex-id="${_(m.id)}" />
                      <input type="text" class="text_pole st-ps-ed-title" placeholder="查找正则 (如 /<thinking>[\\s\\S]*?<\\/thinking>/g)" value="${_(m.findRegex)}" data-input="edit-draft-regex-find" data-regex-id="${_(m.id)}" />
                    </div>
                    <textarea class="text_pole st-ps-ed-textarea" rows="3" placeholder="替换为（留空表示隐藏/删除匹配内容）" data-input="edit-draft-regex-replace" data-regex-id="${_(m.id)}">${N(m.replaceString)}</textarea>
                  </div>`:""}
          </div>
        `})),c.length>0&&(I+=`
        <div class="st-ps-section-divider">
          <span>预设绑定脚本 (${c.length})</span>
        </div>
      `,c.forEach((m,B)=>{const W=!!a.stagedScriptMeta?.has(m.id),K=e.justInsertedScriptIds.has(m.id),D=a.stagedScriptMeta?.get(m.id),j=W?null:f.get(m.id),O=e.expandedTargetScriptIds.has(m.id);I+=`
          <div class="st-ps-row st-ps-target-row ${W?"is-staged":""} ${K?"is-just-inserted":""}"
               data-target-script-id="${_(m.id)}">
            <div class="st-ps-row-head" data-action="toggle-target-script-expand" data-script-id="${_(m.id)}">
              <span class="st-ps-idx">S${B+1}</span>
              <input type="checkbox" class="st-ps-cb" ${m.enabled?"checked":""} data-action="toggle-target-script-enable" data-script-id="${_(m.id)}" title="启用/禁用此条预设脚本" />
              <div class="st-ps-row-main">
                <div class="st-ps-row-title-line">
                  <span class="st-ps-row-title" title="${_(m.name)}">${N(m.name)}</span>
                </div>
                <div class="st-ps-row-meta-line">
                  <span class="st-ps-script-tag">${m.isFolder?"脚本夹":"脚本"}</span>
                  <span class="st-ps-meta-tag">${N(m.scopeLabel)}</span>
                  <span class="st-ps-char-count">${m.lineCount}行</span>
                  ${W?`<span class="st-ps-staged-tag" title="来自：${_(D?.sourceName||"")}">新插入</span>`:""}
                </div>
              </div>
              ${W?`<button type="button" class="st-ps-inline-unsew-btn" data-action="delete-draft-preset-script" data-script-id="${_(m.id)}" title="从 B 中拆回此条脚本">拆回</button>`:j?`<button type="button" class="st-ps-inline-unsew-btn" data-action="unstitch-preset-batch" data-batch-id="${_(j.batchId)}" title="来自「${_(j.sourceName)}」，点击整批拆回">拆回</button>`:""}
              <div class="st-ps-row-btns">
                <button type="button" class="st-ps-icon-act" data-action="move-draft-preset-script" data-dir="up" data-script-id="${_(m.id)}" title="上移"><i class="fa-solid fa-arrow-up"></i></button>
                <button type="button" class="st-ps-icon-act" data-action="move-draft-preset-script" data-dir="down" data-script-id="${_(m.id)}" title="下移"><i class="fa-solid fa-arrow-down"></i></button>
                <button type="button" class="st-ps-icon-act" data-action="toggle-target-script-expand" data-script-id="${_(m.id)}" title="展开查看或微调脚本"><i class="fa-solid ${O?"fa-chevron-up":"fa-pen-to-square"}"></i></button>
                ${W||j?"":`<button type="button" class="st-ps-icon-act is-del" data-action="delete-draft-preset-script" data-script-id="${_(m.id)}" title="移除此条预设脚本"><i class="fa-solid fa-xmark"></i></button>`}
              </div>
            </div>
            ${O?`<div class="st-ps-inline-editor">
                    <div class="st-ps-editor-row">
                      <input type="text" class="text_pole st-ps-ed-title" placeholder="脚本名称" value="${_(m.name)}" data-input="edit-draft-script-name" data-script-id="${_(m.id)}" />
                    </div>
                    ${m.buttonNames.length?`<div class="st-ps-detail-keys">快捷按钮：<code>${N(m.buttonNames.join(" · "))}</code></div>`:""}
                    ${m.isFolder?`<div class="st-ps-detail-keys">脚本文件夹（共包含 ${m.childCount} 个子脚本）</div>`:`<textarea class="text_pole st-ps-ed-textarea" rows="5" placeholder="酒馆助手脚本源码" data-input="edit-draft-script-content" data-script-id="${_(m.id)}">${N(m.content)}</textarea>`}
                  </div>`:""}
          </div>
        `}))}const P=!!(a&&(a.dirty||n>0));return`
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
          ${a?.dirty?'<button type="button" class="menu_button interactable st-ps-compact-btn" data-action="reset-preset-draft" title="放弃未保存改动">重置</button>':""}
          <button type="button" class="menu_button interactable st-ps-compact-btn" data-action="backup-base-preset" title="导出原预设 JSON 备份">备份</button>
        </div>

        ${A}

        ${i?`<div class="st-ps-bar-row st-ps-nowrap-row">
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
                  data-action="${i?"download-wb-to-preset":"download-stitched-preset"}"
                  ${a?"":"disabled"}
                  title="仅导出 JSON 文件">导出</button>
          <button type="button"
                  class="menu_button interactable st-ps-compact-btn st-ps-saveas-btn"
                  data-action="${i?"execute-wb-to-preset":"execute-preset-stitch"}"
                  data-save-mode="save_as"
                  ${P?"":"disabled"}
                  title="按左侧输入框名称另存为新预设（不改动原预设 B）">另存</button>
          <button type="button"
                  class="menu_button interactable st-ps-btn-accent st-ps-save-btn"
                  data-action="${i?"execute-wb-to-preset":"execute-preset-stitch"}"
                  data-save-mode="overwrite"
                  ${P?"":"disabled"}
                  title="直接保存到当前目标预设 B（${_(e.presetTargetName)}）">
            <span>保存</span>
          </button>
        </div>
      </div>
    </div>
  `}function js({fromPresetConvert:i=!1}={}){U(!1);const a=e.wbDraft,s=e.wbTargetName==="__NEW_BLANK__",r=i?Ct($e(),{triggerMode:e.convToWbTriggerMode,defaultKeyword:e.convToWbDefaultKey,positionMode:e.convToWbPositionMode,customDepth:e.convToWbDepth}):Se(),t=r.length,n=a?Y(a.data,a.uidOrder):[];[`<option value="__TOP__" ${e.wbAnchorTargetUid==="__TOP__"?"selected":""}>[列表最顶部]</option>`,...n.map((u,y)=>`<option value="${u.uid}" ${Number(e.wbAnchorTargetUid)===u.uid?"selected":""}>${y+1}. ${N(u.title)}</option>`),`<option value="__BOTTOM__" ${e.wbAnchorTargetUid==="__BOTTOM__"?"selected":""}>[列表最末尾]</option>`].join("");const o=a?Ss(r,a.data):{sameTitleCount:0,overlappingKeyCount:0},d=Kt(e.wbTargetName),c=Ps(),p=a?a.stagedMeta.size:0,l=p+d.reduce((u,y)=>u+(y.uids?.length||0),0),g=new Map;for(const u of d)for(const y of u.uids||[]){const f=Number(y);Number.isInteger(f)&&!g.has(f)&&g.set(f,u)}const b=e.wbShowHistoryDrawer?`<div class="st-ps-drawer-box">
        <div class="st-ps-drawer-head">
          <span>拆回管理（支持拆回本次新放入条目与历史缝合批次）</span>
          <div style="display:inline-flex;align-items:center;gap:6px;">
            ${p>0?`<button type="button" class="st-ps-inline-unsew-btn" data-action="unstitch-all-staged-wb">全部拆回新插入 (${p})</button>`:""}
            <button type="button" class="st-ps-icon-act" data-action="toggle-wb-history-drawer" title="收起">
              <i class="fa-solid fa-xmark"></i>
            </button>
          </div>
        </div>
        ${c.length===0&&(s||d.length===0)?'<div class="st-ps-muted">当前世界书暂无新放入条目或历史缝合批次（从 A 放入条目后可在此一键拆回）</div>':[...c.map(u=>`
              <div class="st-ps-history-item is-staged-batch">
                <div class="st-ps-history-meta">
                  <span class="st-ps-staged-tag">本次新放入</span>
                  <b>${N(u.sourceName)}</b>
                  <span class="st-ps-meta-tag">${u.uids.length}条</span>
                  <div class="st-ps-muted st-ps-ellipsis">${N(u.items.map(y=>y.name).join(" / "))}</div>
                </div>
                <button type="button" class="menu_button interactable st-ps-compact-btn st-ps-btn-danger" data-action="unstitch-staged-wb-source" data-source-name="${_(u.sourceName)}">拆回</button>
              </div>`),...d.map(u=>`
              <div class="st-ps-history-item">
                <div class="st-ps-history-meta">
                  <span class="st-ps-meta-tag">已保存批次</span>
                  <b>${N(u.sourceName)}</b>
                  <span class="st-ps-meta-tag">${(u.uids||[]).length}条</span>
                  <span class="st-ps-muted">${N(Vt(u.stitchedAt))}</span>
                  <div class="st-ps-muted st-ps-ellipsis">${N((u.itemNames||[]).join(" / "))}</div>
                </div>
                <button type="button" class="menu_button interactable st-ps-compact-btn st-ps-btn-danger" data-action="unstitch-wb-batch" data-batch-id="${_(u.batchId)}">拆回</button>
              </div>`)].join("")}
      </div>`:"",h=u=>`
    <div class="st-ps-insert-line">
      <span class="st-ps-insert-badge">插入点：${N(u)}</span>
      <div class="st-ps-insert-actions">
        ${e.wbAnchorTargetUid==="__TOP__"||e.wbAnchorTargetUid==="__BOTTOM__"?"":`<button type="button" class="st-ps-beam-btn" data-action="set-wb-anchor-pos" data-pos="${e.wbAnchorPos==="before"?"after":"before"}">改插${e.wbAnchorPos==="before"?"后":"前"}</button>`}
        ${t>0?`<button type="button" class="st-ps-beam-btn is-primary" data-action="${i?"stage-preset-into-wb":"stage-wb-into-wb"}">+ 插入已选 (${t})</button>`:""}
      </div>
    </div>
  `;let w="";a?n.length===0?w=`
      ${h("空白世界书起始处")}
      <div class="st-ps-empty">当前底板为空，勾选左侧条目后点击「插入此处」或直接点击底部「另存世界书」</div>
    `:(e.wbAnchorTargetUid==="__TOP__"&&(w+=h("列表最顶部")),n.forEach((u,y)=>{const f=e.wbAnchorTargetUid!=="__TOP__"&&e.wbAnchorTargetUid!=="__BOTTOM__"&&Number(e.wbAnchorTargetUid)===u.uid,A=a.stagedMeta.has(u.uid),$=e.justInsertedWbUids.has(u.uid),I=a.stagedMeta.get(u.uid),P=A?null:g.get(u.uid),T=e.expandedTargetWbUids.has(u.uid),M=u.position===4?`@D${u.depth}`:u.position===7&&u.outletName?`➡️ ${u.outletName}`:qe[u.position]||"角色前";f&&e.wbAnchorPos==="before"&&(w+=h(`在「${u.title}」之前`)),w+=`
        <div class="st-ps-row st-ps-target-row ${f?"is-anchor-target":""} ${A?"is-staged":""} ${$?"is-just-inserted":""}"
             data-drag-kind="wb"
             data-target-wb-uid="${u.uid}">
          <div class="st-ps-row-head" data-action="select-wb-anchor-row" data-uid="${u.uid}">
            <span class="st-ps-drag-handle" title="按住上下拖动调整条目顺序"><i class="fa-solid fa-grip-vertical"></i></span>
            <input type="number" min="1" max="${n.length}" class="st-ps-idx-input" value="${y+1}" data-row-jump-kind="wb" data-uid="${u.uid}" title="当前第 ${y+1} 行，输入新行号回车直接移到该位置" />
            <input type="checkbox" class="st-ps-cb" ${u.enabled?"checked":""} data-action="toggle-target-wb-enable" data-uid="${u.uid}" title="启用/禁用" />
            <span class="st-ps-lamp ${u.constant?"is-const":"is-key"} interactable" data-action="toggle-target-wb-lamp" data-uid="${u.uid}" title="点击切换 常驻 / 关键词"></span>
            <div class="st-ps-row-main">
              <div class="st-ps-row-title-line">
                <span class="st-ps-row-title" title="${_(u.title)}">${N(u.title)}</span>
              </div>
              <div class="st-ps-row-meta-line">
                <span class="st-ps-meta-tag">${N(M)}</span>
                <label class="st-ps-order-chip" title="酒馆世界书 Order 顺序权重（默认越小越先发给 AI，直接输入数字回车即生效）">
                  <span>Order</span>
                  <input type="number" class="st-ps-order-input" value="${u.order}" data-order-uid="${u.uid}" />
                </label>
                ${A?`<span class="st-ps-staged-tag" title="来自：${_(I?.sourceName||"")}">新插入</span>`:""}
              </div>
            </div>
            ${A?`<button type="button" class="st-ps-inline-unsew-btn" data-action="delete-draft-wb-item" data-uid="${u.uid}" title="从 B 中拆回此条">拆回</button>`:P?`<button type="button" class="st-ps-inline-unsew-btn" data-action="unstitch-wb-batch" data-batch-id="${_(P.batchId)}" title="来自「${_(P.sourceName)}」，点击整批拆回">拆回</button>`:""}
            <div class="st-ps-row-btns">
              <button type="button" class="st-ps-icon-act" data-action="move-draft-wb-item" data-dir="up" data-uid="${u.uid}" title="上移"><i class="fa-solid fa-arrow-up"></i></button>
              <button type="button" class="st-ps-icon-act" data-action="move-draft-wb-item" data-dir="down" data-uid="${u.uid}" title="下移"><i class="fa-solid fa-arrow-down"></i></button>
              <button type="button" class="st-ps-icon-act" data-action="toggle-target-wb-expand" data-uid="${u.uid}" title="展开查看或微调"><i class="fa-solid ${T?"fa-chevron-up":"fa-pen-to-square"}"></i></button>
              ${A||P?"":`<button type="button" class="st-ps-icon-act is-del" data-action="delete-draft-wb-item" data-uid="${u.uid}" title="删除此条"><i class="fa-solid fa-xmark"></i></button>`}
            </div>
          </div>
          ${T?`<div class="st-ps-inline-editor">
                  <div class="st-ps-editor-row">
                    <input type="text" class="text_pole st-ps-ed-title" placeholder="条目标题" value="${_(u.comment)}" data-input="edit-draft-wb-comment" data-uid="${u.uid}" />
                    <input type="text" class="text_pole st-ps-ed-title" placeholder="触发关键词（逗号分隔）" value="${_(u.keys.join(", "))}" data-input="edit-draft-wb-keys" data-uid="${u.uid}" />
                    <select class="text_pole st-ps-ed-select" data-change="edit-draft-wb-pos" data-uid="${u.uid}">
                      <option value="0" ${u.position===0?"selected":""}>角色前</option>
                      <option value="1" ${u.position===1?"selected":""}>角色后</option>
                      <option value="2" ${u.position===2?"selected":""}>注释前</option>
                      <option value="3" ${u.position===3?"selected":""}>注释后</option>
                      <option value="4" ${u.position===4?"selected":""}>@D 深度</option>
                      <option value="5" ${u.position===5?"selected":""}>示例前</option>
                      <option value="6" ${u.position===6?"selected":""}>示例后</option>
                      <option value="7" ${u.position===7?"selected":""}>➡️ 锚点 (Outlet)</option>
                    </select>
                    ${u.position===4?`<input type="number" min="0" max="99" class="text_pole st-ps-ed-depth" value="${u.depth}" data-input="edit-draft-wb-depth" data-uid="${u.uid}" />`:u.position===7?`<input type="text" class="text_pole st-ps-ed-title" placeholder="锚点名 (对应 {{outlet::名}})" value="${_(u.outletName||"")}" data-input="edit-draft-wb-outlet" data-uid="${u.uid}" />`:""}
                  </div>
                  <textarea class="text_pole st-ps-ed-textarea" rows="4" data-input="edit-draft-wb-content" data-uid="${u.uid}">${N(u.content)}</textarea>
                </div>`:""}
        </div>
      `,f&&e.wbAnchorPos==="after"&&(w+=h(`在「${u.title}」之后`))}),e.wbAnchorTargetUid==="__BOTTOM__"&&(w+=h("列表最末尾"))):w='<div class="st-ps-empty">未初始化目标世界书</div>';const v=!!(a&&(a.dirty||t>0));return`
    <div class="st-ps-pane">
      <div class="st-ps-pane-top">
        <div class="st-ps-bar-row st-ps-nowrap-row">
          <span class="st-ps-pair-tag is-target st-ps-desktop-only-inline">放进 B</span>
          <div class="st-ps-desktop-only-inline" style="flex:1;min-width:0;display:flex;">
            ${me("target")}
          </div>
          <span class="st-ps-mobile-target-hint">目标 B：<b>${N(s?"新建空白世界书":e.wbTargetName)}</b></span>
          <button type="button" class="menu_button interactable st-ps-compact-btn ${e.wbShowHistoryDrawer?"is-active":""}" data-action="toggle-wb-history-drawer" title="拆回新放入条目或历史批次">
            <i class="fa-solid fa-clock-rotate-left"></i>
            <span>拆回${l?`(${l})`:""}</span>
          </button>
          ${a?.dirty?'<button type="button" class="menu_button interactable st-ps-compact-btn" data-action="reset-wb-draft">重置</button>':""}
          ${s?"":'<button type="button" class="menu_button interactable st-ps-compact-btn" data-action="backup-base-wb">备份</button>'}
        </div>

        ${b}

        ${i?`<div class="st-ps-bar-row st-ps-nowrap-row">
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
        ${n.length>0?`<div class="st-ps-bar-row st-ps-wrap-tabs-row">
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
                 placeholder="${s?"输入新建世界书名…":"另存新世界书名…"}"
                 title="${s?"新建世界书名称":"点「另存」时使用的新世界书名称；点「保存」则直接存入当前目标 B"}"
                 data-input="wb-new-name" />
          <button type="button"
                  class="menu_button interactable st-ps-compact-btn"
                  data-action="${i?"download-preset-to-wb":"download-stitched-wb"}"
                  ${a?"":"disabled"}>导出</button>
          ${s?"":`<button type="button"
                        class="menu_button interactable st-ps-compact-btn st-ps-saveas-btn"
                        data-action="${i?"execute-preset-to-wb":"execute-wb-stitch"}"
                        data-save-mode="save_as"
                        ${v?"":"disabled"}
                        title="按左侧输入框名称另存为新世界书（不改动原世界书 B）">另存</button>`}
          <button type="button"
                  class="menu_button interactable st-ps-btn-accent st-ps-save-btn"
                  data-action="${i?"execute-preset-to-wb":"execute-wb-stitch"}"
                  data-save-mode="${s?"save_as":"overwrite"}"
                  ${v?"":"disabled"}
                  title="${s?"保存新建世界书":`直接保存到当前目标世界书 B（${_(e.wbTargetName)}）`}">
            <span>${s?"保存新世界书":"保存"}</span>
          </button>
        </div>
      </div>
    </div>
  `}function bt(i){const a=e.manageSearch.trim(),s=a.toLowerCase(),r=a.match(/^#?(\d+)$/),t=r?Number(r[1])-1:-1;return i.filter((n,o)=>{if(e.managePresetFilter==="custom_only"&&n.isBuiltin||e.managePresetFilter==="enabled_only"&&!n.enabled)return!1;if(s){if(t>=0&&o===t)return!0;if(!`${n.slotLabel||""}
${n.name}
${n.identifier}
${n.content}`.toLowerCase().includes(s))return!1}return!0})}function qt(i){const a=e.manageSearch.trim(),s=a.toLowerCase(),r=a.match(/^#?(\d+)$/),t=r?Number(r[1])-1:-1;return i.filter((n,o)=>{if(e.manageWbFilter==="constant"&&!n.constant||e.manageWbFilter==="keyword"&&n.constant||e.manageWbFilter==="enabled"&&!n.enabled)return!1;if(s){if(t>=0&&o===t)return!0;if(!`${n.title}
${n.keys.join(" ")}
${n.content}
order:${n.order}`.toLowerCase().includes(s))return!1}return!0})}function Er(){if(e.manageDomain==="preset"){L(!1);const f=e.presetDraft,A=f?E(f.data).filter(S=>S.inOrder):[],$=bt(A),I=f?ie(f.data):[],P=f?oe(f.data):[],T=new Map(A.map((S,R)=>[S.identifier,R])),M=f?J($,f.data):{hasGroups:!1,groupCount:0,entries:[]},m=`manage::${e.presetTargetName||""}`;if(e.targetGroupsInitializedFor!==m&&(e.targetGroupsInitializedFor=m,e.expandedPresetTargetGroupKeys.clear(),M.groupCount>0&&M.groupCount<=4))for(const S of M.entries)S.kind==="group"&&e.expandedPresetTargetGroupKeys.add(S.groupKey);const B=e.manageSearch.trim().length>0,W=!B&&M.hasGroups&&(e.presetTargetGroupMode==="grouped"||e.presetTargetGroupMode==="auto"&&(M.hasExplicitGroup||$.length>=16)),K=W&&M.entries.filter(S=>S.kind==="group").every(S=>e.expandedPresetTargetGroupKeys.has(S.groupKey)),D=new Set(A.map(S=>S.identifier));for(const S of[...e.manageSelectedPresetIds])D.has(S)||e.manageSelectedPresetIds.delete(S);const j=e.manageSelectedPresetIds.size,O=Bt(e.presetTargetName),Z=Ns(),he=(f?f.stagedMeta.size+(f.stagedRegexMeta?.size||0)+(f.stagedScriptMeta?.size||0):0)+O.reduce((S,R)=>S+(R.itemIds?.length||0)+(R.regexIds?.length||0)+(R.scriptIds?.length||0),0),pe=new Map,De=new Map,wt=new Map;for(const S of O){for(const R of S.itemIds||[])pe.has(R)||pe.set(R,S);for(const R of S.regexIds||[])De.has(R)||De.set(R,S);for(const R of S.scriptIds||[])wt.has(R)||wt.set(R,S)}const Fs=e.presetShowHistoryDrawer?`<div class="st-ps-drawer-box">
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
    `}U(!1);const i=e.wbDraft,a=e.wbTargetName==="__NEW_BLANK__",s=i?Y(i.data,i.uidOrder):[],r=qt(s),t=new Map(s.map((f,A)=>[f.uid,A])),n=new Set(s.map(f=>f.uid));for(const f of[...e.manageSelectedWbUids])n.has(f)||e.manageSelectedWbUids.delete(f);const o=e.manageSelectedWbUids.size,d=Kt(e.wbTargetName),c=Ps(),p=(i?i.stagedMeta.size:0)+d.reduce((f,A)=>f+(A.uids?.length||0),0),l=new Map;for(const f of d)for(const A of f.uids||[]){const $=Number(A);Number.isInteger($)&&!l.has($)&&l.set($,f)}const g=e.wbShowHistoryDrawer?`<div class="st-ps-drawer-box">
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
      </div>`:"",b=o>0?`<div class="st-ps-batch-move-bar">
          <span class="st-ps-staged-tag">已选 ${o} 条</span>
          <span class="st-ps-muted">批量移到第</span>
          <input type="number" min="1" max="${s.length}" class="st-ps-idx-input is-batch" value="${_(e.manageBatchTargetRow)}" data-input="manage-batch-target-row" />
          <span class="st-ps-muted">行</span>
          <button type="button" class="st-ps-beam-btn is-primary" data-action="execute-manage-batch-move">跳转</button>
          <button type="button" class="st-ps-beam-btn" data-action="execute-manage-batch-edge" data-edge="top">置顶</button>
          <button type="button" class="st-ps-beam-btn" data-action="execute-manage-batch-edge" data-edge="bottom">置底</button>
          <button type="button" class="st-ps-beam-btn" data-action="execute-manage-batch-enable" data-enable="1">全启用</button>
          <button type="button" class="st-ps-beam-btn" data-action="execute-manage-batch-enable" data-enable="0">全停用</button>
          <button type="button" class="st-ps-text-act" data-action="clear-manage-selection">取消</button>
        </div>`:"",h=120,w=!e.manageSearch.trim()&&!e.wbShowAllManageRows&&r.length>h&&o===0,v=w?r.slice(0,h):r,u=!i||s.length===0?'<div class="st-ps-empty">当前世界书暂无条目，可在上方切换其它世界书</div>':r.length===0?'<div class="st-ps-empty">没有匹配的世界书条目</div>':v.map(f=>{const A=t.get(f.uid)??0,$=e.manageSelectedWbUids.has(f.uid),I=i.stagedMeta.has(f.uid),P=e.justInsertedWbUids.has(f.uid),T=I?null:l.get(f.uid),M=e.expandedTargetWbUids.has(f.uid),m=f.position===4?`@D${f.depth}`:f.position===7&&f.outletName?`➡️ ${f.outletName}`:qe[f.position]||"角色前";return`
              <div class="st-ps-row st-ps-manage-row ${$?"is-checked":""} ${I?"is-staged":""} ${P?"is-just-inserted":""}"
                   data-drag-kind="wb"
                   data-target-wb-uid="${f.uid}">
                <div class="st-ps-row-head" data-action="toggle-manage-wb-select" data-uid="${f.uid}">
                  <input type="checkbox" class="st-ps-cb st-ps-manage-cb" ${$?"checked":""} tabindex="-1" title="勾选后可多条一起拖动或跳行（支持 Shift 连选）" />
                  <span class="st-ps-drag-handle" title="按住直接拖动排序（多选时整组一起拖动）"><i class="fa-solid fa-grip-vertical"></i></span>
                  <input type="number" min="1" max="${s.length}" class="st-ps-idx-input" value="${A+1}" data-row-jump-kind="wb" data-uid="${f.uid}" title="当前第 ${A+1} 行，输入目标行号回车即可秒跳" />
                  <button type="button" class="st-ps-enable-pill ${f.enabled?"is-on":"is-off"}" data-action="toggle-target-wb-enable" data-uid="${f.uid}" title="点击切换启用 / 停用">${f.enabled?"已开":"停用"}</button>
                  <span class="st-ps-lamp ${f.constant?"is-const":"is-key"} interactable" data-action="toggle-target-wb-lamp" data-uid="${f.uid}" title="点击切换常驻蓝灯 / 关键词绿灯"></span>
                  <div class="st-ps-row-main">
                    <div class="st-ps-row-title-line">
                      <span class="st-ps-row-title" title="${_(f.title)}">${N(f.title)}</span>
                    </div>
                    <div class="st-ps-row-meta-line">
                      <span class="st-ps-meta-tag">${N(m)}</span>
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
                已渲染前 ${h} 条防卡顿，点击展开全部 ${r.length} 条目（搜索与 #跳行不受影响）
              </button>
            </div>`:""),y=!!(i&&i.dirty);return`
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
            ${i?.dirty?'<button type="button" class="menu_button interactable st-ps-compact-btn" data-action="reset-wb-draft">重置</button>':""}
            ${a?"":'<button type="button" class="menu_button interactable st-ps-compact-btn" data-action="backup-base-wb">备份</button>'}
          </div>
        </div>

        ${g}

        <div class="st-ps-bar-row">
          <input type="search" class="text_pole st-ps-search" placeholder="搜索世界书标题、触发词、内容或 #行号…" value="${_(e.manageSearch)}" data-input="manage-search" />
          <select class="text_pole st-ps-ed-select" data-change="manage-wb-filter">
            <option value="all" ${e.manageWbFilter==="all"?"selected":""}>全部条目 (${s.length})</option>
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

        ${b}
      </div>

      <div class="st-ps-list" data-scroll-id="manage-list">
        ${u}
      </div>

      <div class="st-ps-footer">
        <div class="st-ps-footer-single">
          <span class="st-ps-muted st-ps-desktop-only-inline">提示：保存自动同步酒馆「自定义排序」与实际 Order 顺序，不分页可整本自由拖拽或输行号秒跳</span>
          <input type="text" class="text_pole st-ps-save-input" value="${_(e.wbNewName)}" placeholder="${a?"新建世界书名…":"另存新世界书名…"}" data-input="wb-new-name" />
          <button type="button" class="menu_button interactable st-ps-compact-btn" data-action="download-stitched-wb" ${i?"":"disabled"}>导出</button>
          ${a?"":`<button type="button" class="menu_button interactable st-ps-compact-btn st-ps-saveas-btn" data-action="execute-wb-stitch" data-save-mode="save_as" ${y?"":"disabled"}>另存</button>`}
          <button type="button" class="menu_button interactable st-ps-btn-accent st-ps-save-btn" data-action="execute-wb-stitch" data-save-mode="${a?"save_as":"overwrite"}" ${y?"":"disabled"}>
            <span>${a?"保存新世界书":"保存世界书"}</span>
          </button>
        </div>
      </div>
    </div>
  `}function x(){const i=document.getElementById("stm_ps_workbench_modal");if(!i)return;const a=new Map;i.querySelectorAll("[data-scroll-id]").forEach(b=>{a.set(b.getAttribute("data-scroll-id"),b.scrollTop)}),Et();const s=e.workspaceView==="manage",r=re()?$e().length+(z()?Pe().length+Te().length:0):Se().length;let t="",n="",o="";s?o=Er():e.mode==="preset"?(t=Ds(),n=Os({fromWorldbookConvert:!1})):e.mode==="worldbook"?(t=Ms(),n=js({fromPresetConvert:!1})):e.convertDir==="preset_to_wb"?(t=Ds(),n=js({fromPresetConvert:!0})):(t=Ms(),n=Os({fromWorldbookConvert:!0}));const d="",c=z()?(e.presetDraft?.stagedMeta?.size||0)+(e.presetDraft?.stagedRegexMeta?.size||0)+(e.presetDraft?.stagedScriptMeta?.size||0):e.wbDraft?.stagedMeta?.size||0,p=re(),l=z(),g=s?e.manageDomain==="preset"?"单独管理预设":"单独管理世界书":`${p?"预设":"世界书"} → ${l?"预设":"世界书"}`;if(i.innerHTML=`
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
              <button type="button" class="st-ps-nav-btn ${s?"":"is-active"}" data-action="set-workspace-view" data-view="stitch">双栏缝合</button>
              <button type="button" class="st-ps-nav-btn ${s?"is-active":""}" data-action="set-workspace-view" data-view="manage">单独排序管理</button>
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

        ${s?`<div class="st-ps-manage-wrap">${o}</div>`:`
              <div class="st-ps-mobile-stitch-subhead">
                <div class="st-ps-mobile-pair-bar">
                  ${me("source",{compactMobile:!0})}
                  <span class="st-ps-pair-arrow">→</span>
                  ${me("target",{compactMobile:!0})}
                </div>
              </div>
              <div class="st-ps-mobile-tabs">
                <button type="button" class="st-ps-mob-tab ${e.mobilePane==="left"?"is-active":""}" data-action="set-mobile-pane" data-pane="left">
                  ① 挑 A 的条目${r?` (已选 ${r})`:""}
                </button>
                <button type="button" class="st-ps-mob-tab ${e.mobilePane==="right"?"is-active":""}" data-action="set-mobile-pane" data-pane="right">
                  ② 排 B 的位置与保存${c?` (+${c})`:""}
                </button>
              </div>
              <div class="st-ps-body" data-mobile-pane="${_(e.mobilePane)}">
                <div class="st-ps-col st-ps-col-left">${t}</div>
                <div class="st-ps-col st-ps-col-right">${n}</div>
              </div>
            `}

        ${Br()}
        ${Rr()}

        <input id="stm_ps_hidden_file_input" type="file" accept=".json,.png,application/json,image/png" multiple hidden />
      </div>
    </div>
  `,i.querySelectorAll("[data-scroll-id]").forEach(b=>{const h=b.getAttribute("data-scroll-id");a.has(h)&&(b.scrollTop=a.get(h))}),e.pendingScrollToInserted){e.pendingScrollToInserted=!1;const b=s?'[data-scroll-id="manage-list"]':z()?'[data-scroll-id="right-preset"]':'[data-scroll-id="right-wb"]',h=i.querySelector(b),w=h?.querySelector(".is-just-inserted");if(h&&w){const v=h.getBoundingClientRect(),u=w.getBoundingClientRect(),y=u.top-v.top-Math.max(24,(v.height-u.height)/2);h.scrollTop=Math.max(0,h.scrollTop+y)}}}async function xe(i=null){if(i==="manage"||i==="manage_preset")e.workspaceView="manage",e.manageDomain="preset";else if(i==="manage_wb")e.workspaceView="manage",e.manageDomain="worldbook";else if(i&&["preset","worldbook","convert"].includes(i))e.workspaceView="stitch",e.mode=i;else if(!e.modalOpen){const s=ne().lastWorkspaceView;(s==="manage"||s==="stitch")&&(e.workspaceView=s)}e.modalOpen=!0;let a=document.getElementById("stm_ps_workbench_modal");a||(a=document.createElement("div"),a.id="stm_ps_workbench_modal",a.className="st-ps-modal-root",Rs(a),document.body.appendChild(a)),a.hidden=!1,le()&&e.loadedHostPresets.clear(),vt(),Et(),e.presetDraft?.dirty?Ee():L(!0),x(),await G({forceRefreshWorldbooks:!1}),e.presetDraft?.dirty?Ee():L(!0),e.wbDraft?.dirty?Ne():U(!0),x()}function gt(){e.pointerDrag&&(e.pointerDrag.rafId&&cancelAnimationFrame(e.pointerDrag.rafId),e.pointerDrag.ghostEl?.remove?.(),e.pointerDrag=null)}function Jt(){gt(),e.modalOpen=!1;const i=document.getElementById("stm_ps_workbench_modal");i&&(i.hidden=!0,i.innerHTML="")}async function Ur(i,a){if(!i||i.length===0)return;let s="",r="",t=0;for(const o of Array.from(i))try{const d=String(o.name||"").toLowerCase().endsWith(".png")||String(o.type||"").toLowerCase()==="image/png"?Tr(await o.arrayBuffer()):await o.text(),c=Dr(o.name,d),p=`ext_${Date.now().toString(36)}_${Math.random().toString(36).slice(2,6)}`;e.externalFiles.set(p,{id:p,fileName:o.name,...c}),t+=1,c.kind==="preset"&&(s=p),c.kind==="worldbook"&&(r=p)}catch(d){C("error",`解析「${o.name}」失败：${d?.message||d}`)}if(t===0)return;const n=z()?"preset":"worldbook";s&&(a==="preset"||!r)?(e.presetSourceType="external",e.presetSourceKey=s,e.presetSourceFilter="custom",e.selectedPresetItemIds.clear(),e.selectedPresetRegexIds.clear(),e.selectedPresetScriptIds.clear(),X("preset",n)):r&&(e.wbSourceType="external",e.wbSourceKey=r,e.selectedWbItemUids.clear(),X("worldbook",n)),await G(),x()}function Yt(i,a,s,r="unwrap"){if(!Array.isArray(i)||i.length===0||!a)return{finalModules:i||[],unwrappedCount:0,bundledChainCount:0};const t=E(a),n=It(i,t,s);if(n.isolatedWrapperItems.length===0)return{finalModules:i,unwrappedCount:0,bundledChainCount:0};if(r==="unwrap"){const o=new Set(n.isolatedWrapperItems.map(c=>c.item?.identifier||c.identifier));let d=0;return{finalModules:i.map(c=>o.has(c.identifier)?(d+=1,{...c,content:bs(c.content)}):c),unwrappedCount:d,bundledChainCount:0}}if(r==="bundle_chain"&&n.companionChainItems.length>0){const o=new Set(i.map(c=>c.identifier));for(const c of n.companionChainItems)o.add(c.identifier);const d=t.filter(c=>!c.isPureMarker&&o.has(c.identifier));return{finalModules:d.length>0?d:i,unwrappedCount:0,bundledChainCount:n.companionChainItems.length}}return{finalModules:i,unwrappedCount:0,bundledChainCount:0}}function Xt({fromWorldbook:i=!1}={}){L(!1);const a=i?null:F(),s=i?Is(Se(),{positionMode:e.convToPresetPositionMode,customDepth:e.convToPresetDepth}):$e(),{finalModules:r}=i?{finalModules:s}:Yt(s,a,e.presetDraft?.data,e.insertPickerMacroMode||"unwrap"),t=i?[]:Pe(),n=i?[]:Te();if(r.length===0&&t.length===0&&n.length===0)return 0;const o=i?ze()||"世界书互转":fe()||"外部预设",d=r.length>0?ws(r,{sourceName:o,sourceKind:i?"worldbook_convert":"preset",groupNameMap:i?null:Dt(a),syncPromptGroups:!!(!i&&e.insertPickerSyncPromptGroups)}):[],c=t.length>0?it(t,{sourceName:o,sourceKind:"preset_regex"}):[],p=n.length>0?ot(n,{sourceName:o,sourceKind:"preset_script",sourceVariables:Le(a),syncVariables:e.insertPickerSyncScriptVars}):[];return e.justInsertedPresetIds=new Set(d),de(d),e.justInsertedRegexIds=new Set(c),e.justInsertedScriptIds=new Set(p),e.pendingScrollToInserted=d.length+c.length+p.length>0,e.mobilePane="right",i?e.selectedWbItemUids.clear():(e.selectedPresetItemIds.clear(),e.selectedPresetRegexIds.clear(),e.selectedPresetScriptIds.clear()),d.length+c.length+p.length}function Zt({fromPreset:i=!1}={}){const a=i?Ct($e(),{triggerMode:e.convToWbTriggerMode,defaultKeyword:e.convToWbDefaultKey,positionMode:e.convToWbPositionMode,customDepth:e.convToWbDepth}):Se();if(a.length===0)return{count:0,skippedCount:0,overwrittenCount:0};const s=i?`${fe()||"预设"} (预设转入)`:ze()||"外部世界书",r=ks(a,{sourceName:s,sourceKind:i?"preset_convert":"worldbook"});return e.justInsertedWbUids=new Set(r.createdUids),e.pendingScrollToInserted=r.createdUids.length>0,e.mobilePane="right",i?e.selectedPresetItemIds.clear():e.selectedWbItemUids.clear(),{count:r.createdUids.length,skippedCount:r.skippedCount,overwrittenCount:r.overwrittenCount}}function ft(i){e.insertPickerPending=i;const a=ut(),s=re()&&z()&&i?.mode==="checked",r=s?Pe():[],t=s?Te():[];if(a.length===0&&(r.length>0||t.length>0)){e.insertPickerPending=null;const o=F(),d=fe()||"外部预设",c=r.length>0?it(r,{sourceName:d,sourceKind:"preset_regex"}):[],p=t.length>0?ot(t,{sourceName:d,sourceKind:"preset_script",sourceVariables:Le(o),syncVariables:e.insertPickerSyncScriptVars}):[];e.selectedPresetRegexIds.clear(),e.selectedPresetScriptIds.clear(),e.justInsertedPresetIds.clear(),e.justInsertedRegexIds=new Set(c),e.justInsertedScriptIds=new Set(p),e.mobilePane="right",e.pendingScrollToInserted=c.length+p.length>0,x();const l=[];c.length>0&&l.push(`${c.length} 条预设正则`),p.length>0&&l.push(`${p.length} 条预设脚本`),l.length>0&&C("success",`已将 ${l.join("、")} 放进 B`);return}if(a.length===0){e.insertPickerPending=null,C("warning","请先勾选要放进 B 的条目、预设正则或预设脚本");return}if(!z()&&(U(!1),(e.wbDraft?Y(e.wbDraft.data,e.wbDraft.uidOrder):[]).length===0)){Ws("__BOTTOM__","after");return}e.insertPickerOpen=!0,e.insertPickerSearch="",e.insertPickerMacroMode="unwrap";const n=Ts(a);e.insertPickerSelectedRegexIds=new Set(n.map(o=>o.id)),e.insertPickerSelectedScriptIds=new Set(re()&&z()?Te().map(o=>o.id):[]),x(),document.getElementById("stm_ps_workbench_modal")?.querySelector('[data-input="insert-pos-picker-search"]')?.focus()}function Ws(i,a){const s=ut();if(s.length===0){e.insertPickerOpen=!1,e.insertPickerPending=null,x();return}const r=re(),t=z(),n=e.insertPickerPending?.mode||"checked";let o="",d=0,c=0,p=0,l=0;if(t){L(!1);const g=r?F():null,b=(e.presetDraft?E(e.presetDraft.data).filter(f=>f.inOrder):[]).find(f=>f.identifier===i);i==="__TOP__"?o="列表最顶部":i==="__BOTTOM__"?o="列表最末尾":o=`在「${b?b.slotLabel||b.name:i}」${a==="before"?"之前":"之后"}`,e.presetAnchorTargetId=i||"chatHistory",e.presetAnchorPos=a==="after"?"after":"before";let h=[];if(r){const f=Yt(s,g,e.presetDraft?.data,e.insertPickerMacroMode||"unwrap");h=f.finalModules,l=f.unwrappedCount}else h=Is(s,{positionMode:e.convToPresetPositionMode,customDepth:e.convToPresetDepth});const w=r?fe()||"外部预设":ze()||"世界书互转",v=ws(h,{sourceName:w,sourceKind:r?"preset":"worldbook_convert",groupNameMap:r?Dt(g):null,syncPromptGroups:!!(r&&e.insertPickerSyncPromptGroups)});d=v.length,e.justInsertedPresetIds=new Set(v),de(v);const u=(r?ie(g):[]).filter(f=>e.insertPickerSelectedRegexIds.has(f.id));if(u.length>0){const f=it(u,{sourceName:w,sourceKind:"preset_regex"});c=f.length,e.justInsertedRegexIds=new Set(f)}else e.justInsertedRegexIds.clear();const y=(r?oe(g):[]).filter(f=>e.insertPickerSelectedScriptIds.has(f.id));if(y.length>0){const f=ot(y,{sourceName:w,sourceKind:"preset_script",sourceVariables:Le(g),syncVariables:e.insertPickerSyncScriptVars});p=f.length,e.justInsertedScriptIds=new Set(f)}else e.justInsertedScriptIds.clear()}else{U(!1);const g=e.wbDraft?Y(e.wbDraft.data,e.wbDraft.uidOrder):[];if(g.length===0)o="空白世界书起始处",e.wbAnchorTargetUid="__BOTTOM__",e.wbAnchorPos="after";else if(i==="__TOP__")o="列表最顶部",e.wbAnchorTargetUid="__TOP__",e.wbAnchorPos="before";else if(i==="__BOTTOM__")o="列表最末尾",e.wbAnchorTargetUid="__BOTTOM__",e.wbAnchorPos="after";else{const y=Number(i),f=g.find(A=>A.uid===y);o=`在「${f?f.title:`#${i}`}」${a==="before"?"之前":"之后"}`,e.wbAnchorTargetUid=Number.isInteger(y)?y:"__BOTTOM__",e.wbAnchorPos=a==="before"?"before":"after"}const b=r?F():null,h=r?Yt(s,b,null,"unwrap").finalModules:s,w=r?Ct(h,{triggerMode:e.convToWbTriggerMode,defaultKeyword:e.convToWbDefaultKey,positionMode:e.convToWbPositionMode,customDepth:e.convToWbDepth}):h,v=r?`${fe()||"预设"} (预设转入)`:ze()||"外部世界书",u=ks(w,{sourceName:v,sourceKind:r?"preset_convert":"worldbook"});d=u.createdUids.length,e.justInsertedWbUids=new Set(u.createdUids)}if(n==="checked")if(r){e.selectedPresetItemIds.clear();for(const g of e.insertPickerSelectedRegexIds)e.selectedPresetRegexIds.delete(g);for(const g of e.insertPickerSelectedScriptIds)e.selectedPresetScriptIds.delete(g)}else e.selectedWbItemUids.clear();else if(n==="single")r&&e.insertPickerPending?.itemId?e.selectedPresetItemIds.delete(e.insertPickerPending.itemId):!r&&Number.isInteger(e.insertPickerPending?.uid)&&e.selectedWbItemUids.delete(e.insertPickerPending.uid);else if(n==="group"&&Array.isArray(e.insertPickerPending?.itemIds))for(const g of e.insertPickerPending.itemIds)e.selectedPresetItemIds.delete(g);if(e.insertPickerOpen=!1,e.insertPickerPending=null,e.mobilePane="right",e.pendingScrollToInserted=d+c+p>0,x(),d>0||c>0||p>0){const g=[];l>0&&g.push(`已自动剥壳 ${l} 条`),c>0&&g.push(`含 ${c} 条预设正则`),p>0&&g.push(`含 ${p} 条预设脚本`);const b=g.length>0?`，${g.join("、")}`:"";C("success",`已放进 B：${o}（共 ${d} 项${b}）`)}}function Cs(i,a){if(!i)return H(k(a.data));const s=H(k(i)),r=new Map((a.baseSnapshot?.prompts||[]).map($=>[String($?.identifier||""),$])),t=new Map((s.prompts||[]).map($=>[String($?.identifier||""),$])),n=new Set,o=(a.data?.prompts||[]).map($=>{const I=String($?.identifier||"");if(I&&n.add(I),a.stagedMeta?.has(I))return k($);const P=r.get(I),T=t.get(I);return P&&T&&JSON.stringify($)===JSON.stringify(P)?k(T):k($)});for(const[$,I]of t.entries())$&&!n.has($)&&!r.has($)&&o.push(k(I));s.prompts=o;const d=se(a.baseSnapshot)||[],c=se(a.data)||[],p=se(s)||[],l=new Map(d.map($=>[String($?.identifier||""),!!$?.enabled])),g=new Map(c.map($=>[String($?.identifier||""),!!$?.enabled])),b=new Map(p.map($=>[String($?.identifier||""),!!$?.enabled])),h=($,I)=>{if(!$)return!!I;if(a.stagedMeta?.has($))return g.has($)?g.get($):!!I;const P=l.has($),T=g.has($);return P&&T&&g.get($)!==l.get($)?g.get($):b.has($)?b.get($):T?g.get($):!!I},w=k(a.data?.prompt_order||s.prompt_order||[]);for(const $ of w)Array.isArray($?.order)&&($.order=$.order.map(I=>{const P=String(I?.identifier||"");return{...I,enabled:h(P,I?.enabled)}}));s.prompt_order=w;const v=new Map((a.baseSnapshot?.extensions?.regex_scripts||[]).map($=>[String($?.id||""),$])),u=new Map((s.extensions?.regex_scripts||[]).map($=>[String($?.id||""),$])),y=a.data?.extensions?.regex_scripts;let f=[];if(Array.isArray(y)){const $=new Set;f=y.map(I=>{const P=String(I?.id||"");if(P&&$.add(P),a.stagedRegexMeta?.has(P))return k(I);const T=v.get(P),M=u.get(P);return T&&M&&JSON.stringify(I)===JSON.stringify(T)?k(M):k(I)});for(const[I,P]of u.entries())I&&!$.has(I)&&!v.has(I)&&f.push(k(P))}else f=k(s.extensions?.regex_scripts||[]);const A={...s.extensions||{},...a.data?.extensions||{},regex_scripts:f};if(a.data?.extensions&&!Object.hasOwn(a.data.extensions,"tavern_helper"))a.baseSnapshot?.extensions&&Object.hasOwn(a.baseSnapshot.extensions,"tavern_helper")?delete A.tavern_helper:s.extensions?.tavern_helper!==void 0?A.tavern_helper=k(s.extensions.tavern_helper):delete A.tavern_helper;else if(a.data?.extensions?.tavern_helper!==void 0){const $=q(a.baseSnapshot),I=q(a.data),P=q(s),T=new Map(($.scripts||[]).map(K=>[String(K?.id||""),K])),M=new Map((P.scripts||[]).map(K=>[String(K?.id||""),K])),m=new Set,B=(I.scripts||[]).map(K=>{const D=String(K?.id||"");if(D&&m.add(D),a.stagedScriptMeta?.has(D))return k(K);const j=T.get(D),O=M.get(D);return j&&O&&JSON.stringify(K)===JSON.stringify(j)?k(O):k(K)});for(const[K,D]of M.entries())K&&!m.has(K)&&!T.has(K)&&B.push(k(D));const W={...k(I.variables||{}),...k(P.variables||{})};for(const[K,D]of Object.entries(I.variables||{})){const j=$.variables?.[K];(j===void 0||JSON.stringify(D)!==JSON.stringify(j))&&(W[K]=k(D))}ge(A,{scripts:B,variables:W,baseContainer:P.present?P:I})}return a.data?.extensions&&!Object.hasOwn(a.data.extensions,"baibaiToolkit")?a.baseSnapshot?.extensions&&Object.hasOwn(a.baseSnapshot.extensions,"baibaiToolkit")&&delete A.baibaiToolkit:a.data?.extensions?.baibaiToolkit!==void 0&&(A.baibaiToolkit=k(a.data.extensions.baibaiToolkit)),a.data?.extensions?.luker!==void 0&&(A.luker=k(a.data.extensions.luker)),s.extensions=A,H(s)}async function Bs(i,a){const s=String(i||"").trim();if(!s)return null;vt();const r=Xe(s);if(r)return k(r);const t=await _t(s,{forceBackendRefresh:!0});return t?k(t):be(s)||(a?.baseSnapshot?k(a.baseSnapshot):null)}async function mt({fromWorldbook:i=!1,downloadOnly:a=!1,explicitSaveMode:s=""}={}){if(L(!1),!e.presetDraft){C("error","未找到可用的目标预设底板");return}const r=e.workspaceView==="manage"?0:Xt({fromWorldbook:i});if(!a&&!e.presetDraft.dirty&&r===0){C("warning",e.workspaceView==="manage"?"当前预设暂无改动，请先调整顺序、开关或内容后再保存":"请先从左侧勾选或插入条目，或在右侧调整顺序后再保存");return}const t=s||e.presetSaveMode||"overwrite",n=e.presetTargetName,o=t==="save_as"?Ye(e.presetNewName,`${n}_缝合`):n;if(a){const d=await Bs(n,e.presetDraft)||e.presetDraft.baseSnapshot,c=Cs(d,e.presetDraft);Je(`${o}.json`,c),x();return}try{const d=await Bs(n,e.presetDraft);t==="save_as"&&d&&n&&n.toLowerCase()!==o.toLowerCase()&&await $t(n,d,{switchActive:!1,silentDiskAndMemoryOnly:!0});const c=Cs(d,e.presetDraft),p=await $t(o,c,{switchActive:e.presetSwitchActiveAfterSave});(e.presetDraft.stagedMeta.size>0||e.presetDraft.stagedRegexMeta&&e.presetDraft.stagedRegexMeta.size>0||e.presetDraft.stagedScriptMeta&&e.presetDraft.stagedScriptMeta.size>0)&&Mr({basePresetName:n,savedPresetName:p,stagedMeta:e.presetDraft.stagedMeta,stagedRegexMeta:e.presetDraft.stagedRegexMeta,stagedScriptMeta:e.presetDraft.stagedScriptMeta,finalPresetData:c}),e.presetTargetName=p,e.presetNewNameDirty=!1,e.justInsertedPresetIds.clear(),e.justInsertedRegexIds.clear(),e.justInsertedScriptIds.clear(),L(!0),C("success",t==="save_as"?`已保留原预设「${n}」全部设置，并另存为「${p}」`:`已保存「${p}」（原有条目开关与预设设置均完整保留）`),x()}catch(d){C("error",`保存预设失败：${d?.message||d}`)}}async function ht({fromPreset:i=!1,downloadOnly:a=!1,explicitSaveMode:s=""}={}){if(U(!1),!e.wbDraft)return;const r=e.workspaceView==="manage"?{count:0}:Zt({fromPreset:i});if(!a&&!e.wbDraft.dirty&&r.count===0){C("warning",e.workspaceView==="manage"?"当前世界书暂无改动，请先调整顺序、Order 权重或内容后再保存":"请先从左侧勾选或插入条目，或在右侧调整后再保存");return}const t=e.wbTargetName==="__NEW_BLANK__",n=s||e.wbSaveMode||"overwrite",o=t||n==="save_as",d=o?Ye(e.wbNewName,"缝合世界书"):e.wbTargetName;if(!t&&e.wbTargetName)try{await Ke(e.wbTargetName,{forceRefresh:!0}),Ne()}catch{}Fe();const c=ee(k(e.wbDraft.data));if(a){Je(`${d}.json`,c),x();return}try{const p=e.wbTargetName;e.wbDraft.stagedMeta.size>0&&jr({baseBookName:p,savedBookName:d,stagedMeta:e.wbDraft.stagedMeta,finalWorldData:c});const l=await cs(d,c);e.wbTargetName=l,e.wbNewNameDirty=!1,e.justInsertedWbUids.clear(),U(!0),C("success",o?`已另存为新世界书「${l}」`:`已保存到世界书「${l}」（可随时在上方点「拆回」撤回）`),x()}catch(p){C("error",`保存世界书失败：${p?.message||p}`)}}async function Fr(i){const a=e.presetTargetName,s=Bt(a).find(o=>o.batchId===i);if(!s)return;const r=be(a)||e.presetDraft?.data;if(!r)return;const{nextPreset:t,removedCount:n}=$r(r,s.itemIds,s.regexIds||[],s.scriptIds||[],s.addedVarKeys||[]);try{const o=ue()===a;if(await $t(a,t,{switchActive:o}),e.loadedHostPresets.set(a,k(t)),Or(a,i),e.presetDraft&&e.presetDraft.baseName===a){for(const c of s.itemIds||[])at(c),e.justInsertedPresetIds.delete(c);for(const c of s.regexIds||[])nt(c),e.justInsertedRegexIds.delete(c);for(const c of s.scriptIds||[])dt(c),e.justInsertedScriptIds.delete(c);e.presetDraft.dirty=e.presetDraft.stagedMeta.size>0||(e.presetDraft.stagedRegexMeta?.size||0)>0||(e.presetDraft.stagedScriptMeta?.size||0)>0}else L(!0);const d=(s.itemIds?.length||0)+(s.regexIds?.length||0)+(s.scriptIds?.length||0);C("success",`已从「${a}」拆回 ${n||d} 项`),x()}catch(o){C("error",`拆回失败：${o?.message||o}`)}}async function Gr(i){const a=e.wbTargetName;if(!a||a==="__NEW_BLANK__")return;const s=Kt(a).find(r=>r.batchId===i);if(s)try{const r=await Ke(a,{forceRefresh:!1})||e.wbDraft?.data,{nextWorld:t,removedCount:n}=Nr(r,s.uids,i);if(await cs(a,t),e.loadedHostWorldbooks.set(a,k(t)),Wr(a,i),e.wbDraft&&e.wbDraft.baseName===a){for(const o of s.uids||[])pt(o),e.justInsertedWbUids.delete(Number(o));e.wbDraft.dirty=e.wbDraft.stagedMeta.size>0}else U(!0);C("success",`已从「${a}」拆回 ${n||s.uids.length} 条设定`),x()}catch(r){C("error",`拆回失败：${r?.message||r}`)}}function Ks(i){if(!i)return;const a=i.getAttribute("data-row-jump-kind"),s=String(i.value??"").trim(),r=Number(s);if(!s||!Number.isFinite(r)){x();return}const t=Math.max(1,Math.trunc(r));if(a==="preset"){const n=i.getAttribute("data-item-id");if(!n||!e.presetDraft)return;const o=E(e.presetDraft.data).filter(p=>p.inOrder),d=o.findIndex(p=>p.identifier===n),c=Math.min(Math.max(1,o.length),t);if(d<0||d+1===c){i.value=String(d>=0?d+1:1);return}Ot([n],c),e.justInsertedPresetIds=new Set([n]),de([n]),e.pendingScrollToInserted=!0,x(),C("success",`已移至第 ${c} 行`);return}if(a==="wb"){const n=Number(i.getAttribute("data-uid"));if(!Number.isInteger(n)||!e.wbDraft)return;const o=e.wbDraft.uidOrder.length,d=e.wbDraft.uidOrder.indexOf(n),c=Math.min(Math.max(1,o),t);if(d<0||d+1===c){i.value=String(d>=0?d+1:1);return}Wt([n],c),e.justInsertedWbUids=new Set([n]),e.pendingScrollToInserted=!0,x(),C("success",`已移至第 ${c} 行`)}}function Ls(i){if(!i||!e.wbDraft)return;const a=Number(i.getAttribute("data-order-uid"));if(!Number.isInteger(a))return;const s=e.wbDraft.data?.entries?.[String(a)];if(!s)return;const r=String(i.value??"").trim(),t=Number(r);if(!r||!Number.isFinite(t)){i.value=String(s.order??100);return}const n=Math.trunc(t);if(Number(s.order)===n){i.value=String(n);return}kr(a,n,{resortList:!0}),e.justInsertedWbUids=new Set([a]),e.pendingScrollToInserted=!0,x(),C("info",`已将 Order 设为 ${n} 并自动按顺序归位`)}function Qt(i){if(e.manageDomain==="preset"){if(L(!1),!e.presetDraft||e.manageSelectedPresetIds.size===0)return;const t=E(e.presetDraft.data).filter(d=>d.inOrder).filter(d=>e.manageSelectedPresetIds.has(d.identifier)).map(d=>d.identifier);if(t.length===0)return;const n=Ot(t,i);e.justInsertedPresetIds=new Set(n),de(n),e.pendingScrollToInserted=n.length>0,x();const o=E(e.presetDraft.data).filter(d=>d.inOrder).findIndex(d=>d.identifier===n[0])+1;C("success",`已将 ${n.length} 项批量移至第 ${o} 行起`);return}if(U(!1),!e.wbDraft||e.manageSelectedWbUids.size===0)return;const a=e.wbDraft.uidOrder.filter(t=>e.manageSelectedWbUids.has(t));if(a.length===0)return;const s=Wt(a,i);e.justInsertedWbUids=new Set(s),e.pendingScrollToInserted=s.length>0,x();const r=e.wbDraft.uidOrder.indexOf(s[0])+1;C("success",`已将 ${s.length} 条世界书批量移至第 ${r} 行起`)}function zr(i){const a=()=>{i.querySelectorAll(".is-drop-before, .is-drop-after, .is-dragging").forEach(n=>n.classList.remove("is-drop-before","is-drop-after","is-dragging"))},s=(n,o,d)=>{if(!n)return;const c=i.getBoundingClientRect(),p=Math.round(o-c.left+14),l=Math.round(d-c.top-14);n.style.transform=`translate3d(${p}px, ${l}px, 0)`},r=(n,o)=>{const d=e.pointerDrag;if(!d)return;s(d.ghostEl,n,o),i.querySelectorAll(".is-drop-before, .is-drop-after").forEach(h=>h.classList.remove("is-drop-before","is-drop-after")),d.dropTargetId=null;const c=document.elementFromPoint(n,o);if(!c)return;const p=c.closest(`[data-drag-kind="${d.kind}"]`);if(!p||d.scrollEl&&!d.scrollEl.contains(p))return;const l=d.kind==="preset"?p.getAttribute("data-target-preset-id"):Number(p.getAttribute("data-target-wb-uid"));if(d.movingSet.has(l))return;const g=p.getBoundingClientRect(),b=o>g.top+g.height/2;p.classList.toggle("is-drop-before",!b),p.classList.toggle("is-drop-after",b),d.dropTargetId=l,d.dropPos=b?"after":"before"};i.addEventListener("pointerdown",n=>{const o=n.target.closest(".st-ps-drag-handle");if(!o||n.pointerType==="mouse"&&n.button!==0)return;const d=o.closest("[data-drag-kind]");if(!d)return;const c=d.getAttribute("data-drag-kind"),p=c==="preset"?d.getAttribute("data-target-preset-id"):Number(d.getAttribute("data-target-wb-uid"));if(p===null||p===""||Number.isNaN(p))return;n.preventDefault(),n.stopPropagation(),gt();let l=[p];e.workspaceView==="manage"&&(c==="preset"&&e.manageSelectedPresetIds.has(p)&&e.manageSelectedPresetIds.size>1?l=E(e.presetDraft?.data).filter(y=>y.inOrder).filter(y=>e.manageSelectedPresetIds.has(y.identifier)).map(y=>y.identifier):c==="wb"&&e.manageSelectedWbUids.has(p)&&e.manageSelectedWbUids.size>1&&(l=(e.wbDraft?.uidOrder||[]).filter(y=>e.manageSelectedWbUids.has(y))));const g=new Set(l),b=d.closest(".st-ps-list"),h=d.querySelector(".st-ps-row-title")?.textContent?.trim()||String(p),w=document.createElement("div");w.className="st-ps-drag-ghost",w.textContent=l.length>1?`拖动已选 ${l.length} 项`:`拖动：${h.slice(0,26)}`,s(w,n.clientX,n.clientY),i.appendChild(w),i.querySelectorAll(`[data-drag-kind="${c}"]`).forEach(y=>{const f=c==="preset"?y.getAttribute("data-target-preset-id"):Number(y.getAttribute("data-target-wb-uid"));g.has(f)&&y.classList.add("is-dragging")});try{o.setPointerCapture(n.pointerId)}catch{}const v={kind:c,movingIds:l,movingSet:g,scrollEl:b,ghostEl:w,pointerId:n.pointerId,clientX:n.clientX,clientY:n.clientY,dropTargetId:null,dropPos:"before",rafId:0};e.pointerDrag=v;const u=()=>{if(e.pointerDrag===v){if(v.scrollEl){const y=v.scrollEl.getBoundingClientRect(),f=48;if(v.clientY<y.top+f){const A=Math.min(1,(y.top+f-v.clientY)/f);v.scrollEl.scrollTop-=Math.ceil(3+A*11),r(v.clientX,v.clientY)}else if(v.clientY>y.bottom-f){const A=Math.min(1,(v.clientY-(y.bottom-f))/f);v.scrollEl.scrollTop+=Math.ceil(3+A*11),r(v.clientX,v.clientY)}}v.rafId=requestAnimationFrame(u)}};v.rafId=requestAnimationFrame(u)}),i.addEventListener("pointermove",n=>{const o=e.pointerDrag;!o||n.pointerId!==o.pointerId||(n.preventDefault(),o.clientX=n.clientX,o.clientY=n.clientY,r(n.clientX,n.clientY))});const t=(n,o)=>{const d=e.pointerDrag;if(!d||n.pointerId!==d.pointerId)return;const{kind:c,movingIds:p,dropTargetId:l,dropPos:g}=d;if(gt(),a(),o&&l!==null&&l!==void 0)if(c==="preset"){const b=br(p,l,g);b.length>0&&(e.justInsertedPresetIds=new Set(b),de(b),x())}else{const b=xr(p,l,g);b.length>0&&(e.justInsertedWbUids=new Set(b),x())}};i.addEventListener("pointerup",n=>t(n,!0)),i.addEventListener("pointercancel",n=>t(n,!1))}function Rs(i){zr(i),i.addEventListener("keydown",a=>{if(a.key!=="Enter")return;const s=a.target;if(s.hasAttribute?.("data-row-jump-kind")){a.preventDefault(),a.stopPropagation(),Ks(s),s.isConnected&&s.blur();return}if(s.hasAttribute?.("data-order-uid")){a.preventDefault(),a.stopPropagation(),Ls(s),s.isConnected&&s.blur();return}s.getAttribute?.("data-input")==="manage-batch-target-row"&&(a.preventDefault(),a.stopPropagation(),Qt(Number(s.value)||1))}),i.addEventListener("focusin",a=>{const s=a.target;if(s.classList?.contains("st-ps-idx-input")||s.classList?.contains("st-ps-order-input"))try{s.select()}catch{}}),i.addEventListener("click",async a=>{if(a.target.closest(".st-ps-idx-input, .st-ps-order-input, .st-ps-order-chip, .st-ps-drag-handle")){a.stopPropagation();return}const s=a.target.closest("[data-action]");if(!s)return;const r=s.getAttribute("data-action");if(r){if(r==="set-workspace-view"){const t=s.getAttribute("data-view")==="manage"?"manage":"stitch";if(e.workspaceView!==t){t==="manage"&&(e.manageDomain=e.mode==="worldbook"||e.mode==="convert"&&e.convertDir==="preset_to_wb"?"worldbook":"preset"),e.workspaceView=t;const n=ne();n.lastWorkspaceView=t,je(),await G({forceRefreshWorldbooks:!1}),e.presetDraft?.dirty?Ee():L(!0),e.wbDraft?.dirty?Ne():U(!0),x()}return}if(r==="set-manage-domain"){const t=s.getAttribute("data-domain")==="worldbook"?"worldbook":"preset";e.manageDomain!==t&&(e.manageDomain=t,await G({forceRefreshWorldbooks:!1}),t==="preset"?e.presetDraft?.dirty?Ee():L(!0):e.wbDraft?.dirty?Ne():U(!0),x());return}if(r==="expand-all-target-groups"){L(!1);const t=e.presetDraft?E(e.presetDraft.data).filter(o=>o.inOrder):[],n=J(t,e.presetDraft?.data);for(const o of n.entries)o.kind==="group"&&e.expandedPresetTargetGroupKeys.add(o.groupKey);x();return}if(r==="collapse-all-target-groups"){e.expandedPresetTargetGroupKeys.clear(),e.justInsertedPresetIds.clear(),x();return}if(r==="toggle-manage-preset-select"){if(a.target.closest(".st-ps-row-btns, .st-ps-enable-pill, .st-ps-inline-unsew-btn"))return;const t=s.getAttribute("data-item-id");if(!t||!e.presetDraft)return;const n=E(e.presetDraft.data).filter(c=>c.inOrder),o=bt(n),d=!e.manageSelectedPresetIds.has(t);if(a.shiftKey&&e.manageLastClickedPresetId){const c=o.findIndex(l=>l.identifier===e.manageLastClickedPresetId),p=o.findIndex(l=>l.identifier===t);if(c>=0&&p>=0){const[l,g]=c<p?[c,p]:[p,c];for(let b=l;b<=g;b+=1)d?e.manageSelectedPresetIds.add(o[b].identifier):e.manageSelectedPresetIds.delete(o[b].identifier)}}else d?e.manageSelectedPresetIds.add(t):e.manageSelectedPresetIds.delete(t);e.manageLastClickedPresetId=t,x();return}if(r==="toggle-manage-check-preset-group"){a.stopPropagation();const t=s.getAttribute("data-group-key");if(!t||!e.presetDraft)return;const n=E(e.presetDraft.data).filter(p=>p.inOrder),o=bt(n),d=J(o,e.presetDraft.data).entries.find(p=>p.kind==="group"&&p.groupKey===t);if(!d)return;const c=d.items.length>0&&d.items.every(p=>e.manageSelectedPresetIds.has(p.identifier));for(const p of d.items)c?e.manageSelectedPresetIds.delete(p.identifier):e.manageSelectedPresetIds.add(p.identifier);x();return}if(r==="toggle-manage-wb-select"){if(a.target.closest(".st-ps-row-btns, .st-ps-enable-pill, .st-ps-lamp, .st-ps-inline-unsew-btn"))return;const t=Number(s.getAttribute("data-uid"));if(!Number.isInteger(t)||!e.wbDraft)return;const n=Y(e.wbDraft.data,e.wbDraft.uidOrder),o=qt(n),d=!e.manageSelectedWbUids.has(t);if(a.shiftKey&&e.manageLastClickedWbUid!==null){const c=o.findIndex(l=>l.uid===e.manageLastClickedWbUid),p=o.findIndex(l=>l.uid===t);if(c>=0&&p>=0){const[l,g]=c<p?[c,p]:[p,c];for(let b=l;b<=g;b+=1)d?e.manageSelectedWbUids.add(o[b].uid):e.manageSelectedWbUids.delete(o[b].uid)}}else d?e.manageSelectedWbUids.add(t):e.manageSelectedWbUids.delete(t);e.manageLastClickedWbUid=t,x();return}if(r==="manage-select-all-visible"){if(e.manageDomain==="preset"){L(!1);const t=e.presetDraft?E(e.presetDraft.data).filter(n=>n.inOrder):[];for(const n of bt(t))e.manageSelectedPresetIds.add(n.identifier)}else{U(!1);const t=e.wbDraft?Y(e.wbDraft.data,e.wbDraft.uidOrder):[];for(const n of qt(t))e.manageSelectedWbUids.add(n.uid)}x();return}if(r==="clear-manage-selection"){e.manageSelectedPresetIds.clear(),e.manageSelectedWbUids.clear(),x();return}if(r==="execute-manage-batch-move"){Qt(Number(e.manageBatchTargetRow)||1);return}if(r==="execute-manage-batch-edge"){const t=s.getAttribute("data-edge");Qt(t==="top"?1:999999);return}if(r==="execute-manage-batch-enable"){const t=s.getAttribute("data-enable")==="1";if(e.manageDomain==="preset"){const n=gr([...e.manageSelectedPresetIds],t);n>0&&(C("success",`已批量${t?"启用":"停用"} ${n} 项预设条目`),x())}else{const n=Ar([...e.manageSelectedWbUids],t);n>0&&(C("success",`已批量${t?"启用":"停用"} ${n} 条世界书`),x())}return}if(r==="move-preset-item-edge"){a.stopPropagation();const t=s.getAttribute("data-item-id"),n=s.getAttribute("data-edge");t&&(Ot([t],n==="top"?1:999999),e.justInsertedPresetIds=new Set([t]),de([t]),e.pendingScrollToInserted=!0,x());return}if(r==="move-wb-item-edge"){a.stopPropagation();const t=Number(s.getAttribute("data-uid")),n=s.getAttribute("data-edge");Number.isInteger(t)&&(Wt([t],n==="top"?1:999999),e.justInsertedWbUids=new Set([t]),e.pendingScrollToInserted=!0,x());return}if(r==="sort-wb-by-order"){const t=s.getAttribute("data-dir")==="desc"?"desc":"asc";As(t),x(),C("info",t==="asc"?"已按 Order 从小到大排列（与 AI 从上到下阅读顺序一致）":"已按 Order 从大到小排列");return}if(r==="renumber-wb-orders"){xs({start:10,step:10,direction:e.wbOrderSortDir||"asc"}),e.wbDraft&&(e.wbDraft.dirty=!0),x(),C("success","已按当前排列顺序重新编号 Order (步长 10)");return}if(r==="toggle-resource-picker"){a.stopPropagation();const t=s.getAttribute("data-side")||"source";if(e.pickerOpenFor===t){e.pickerOpenFor="",x();return}e.pickerOpenFor=t,e.pickerSearch="";const n=t==="source"?Ht():lt();e.pickerTab=n.defaultTab||"preset",x(),i.querySelector('[data-input="resource-picker-search"]')?.focus();return}if(r==="expand-all-picker-items"){e.pickerShowAll=!0,x();return}if(r==="expand-all-manage-wb-rows"){e.wbShowAllManageRows=!0,x();return}if(r==="close-resource-picker"){if(s.classList.contains("st-ps-picker-backdrop")&&a.target!==s)return;e.pickerOpenFor="",e.pickerShowAll=!1,x();return}if(r==="set-picker-tab"){e.pickerTab=s.getAttribute("data-tab")||"preset",x(),i.querySelector('[data-input="resource-picker-search"]')?.focus();return}if(r==="pick-resource-item"){const t=s.getAttribute("data-side")||"source",n=s.getAttribute("data-val")||"";await Kr(t,n);return}if(r==="open-insert-pos-picker"){a.stopPropagation(),ft({mode:"checked"});return}if(r==="close-insert-pos-picker"){if(s.classList.contains("st-ps-picker-backdrop")&&a.target!==s)return;e.insertPickerOpen=!1,e.insertPickerPending=null,x();return}if(r==="confirm-insert-pos"){a.stopPropagation();const t=s.getAttribute("data-target")||"__BOTTOM__",n=s.getAttribute("data-pos")||"after";Ws(t,n);return}if(r==="toggle-picker-regex-chip"){a.stopPropagation();const t=s.getAttribute("data-regex-id");if(!t)return;e.insertPickerSelectedRegexIds.has(t)?e.insertPickerSelectedRegexIds.delete(t):e.insertPickerSelectedRegexIds.add(t),x();return}if(r==="picker-select-all-regexes"){a.stopPropagation();for(const t of ie(F()))e.insertPickerSelectedRegexIds.add(t.id);x();return}if(r==="picker-clear-all-regexes"){a.stopPropagation(),e.insertPickerSelectedRegexIds.clear(),x();return}if(r==="set-insert-macro-mode"){a.stopPropagation();const t=s.getAttribute("data-macro-mode")||"unwrap";["unwrap","bundle_chain","keep_raw"].includes(t)&&(e.insertPickerMacroMode=t,x());return}if(r==="picker-include-gate-writers"){a.stopPropagation();const t=F(),n=E(t),o=ut(),d=It(o,n,e.presetDraft?.data);if(d.suggestedEnabledWriterItems.length>0){const c=new Set(o.map(l=>l.identifier));for(const l of d.suggestedEnabledWriterItems)c.add(l.identifier);const p=n.filter(l=>!l.isPureMarker&&c.has(l.identifier)).map(l=>l.identifier);e.insertPickerPending={mode:"group",itemIds:p,groupLabel:e.insertPickerPending?.groupLabel||""},C("info",`已并入 ${d.suggestedEnabledWriterItems.length} 条关联宏变量条目`),x()}return}if(r==="toggle-picker-script-chip"){a.stopPropagation();const t=s.getAttribute("data-script-id");if(!t)return;e.insertPickerSelectedScriptIds.has(t)?e.insertPickerSelectedScriptIds.delete(t):e.insertPickerSelectedScriptIds.add(t),x();return}if(r==="picker-select-all-scripts"){a.stopPropagation();for(const t of oe(F()))e.insertPickerSelectedScriptIds.add(t.id);x();return}if(r==="picker-clear-all-scripts"){a.stopPropagation(),e.insertPickerSelectedScriptIds.clear(),x();return}if(r==="backdrop-close"){a.target===s&&!i.classList.contains("stm-embedded-stitcher")&&Jt();return}if(r==="close-workbench"){Jt();return}if(r==="switch-mode"){const t=s.getAttribute("data-mode"),n=s.getAttribute("data-dir");(t&&e.mode!==t||n&&e.convertDir!==n)&&(t&&(e.mode=t),n&&(e.convertDir=n),e.mobilePane="left",await G(),x());return}if(r==="set-convert-dir"){const t=s.getAttribute("data-dir");t&&e.convertDir!==t&&(e.convertDir=t,e.mobilePane="left",await G(),x());return}if(r==="set-mobile-pane"){e.mobilePane=s.getAttribute("data-pane")||"left",x();return}if(r==="refresh-host-lists"){if(le()&&e.loadedHostPresets.clear(),e.loadedHostWorldbooks.clear(),e.hasFetchedWorldbookListFromApi=!1,e.wbSourceType==="host"&&e.wbSourceKey&&e.hostWorldInfoModule?.worldInfoCache?.delete?.(e.wbSourceKey),e.wbTargetName&&e.wbTargetName!=="__NEW_BLANK__"&&e.hostWorldInfoModule?.worldInfoCache?.delete?.(e.wbTargetName),Ce(),await G({forceRefreshWorldbooks:!0}),e.presetDraft?.dirty?Ee():L(!0),e.wbDraft?.dirty?Ne():U(!0),x(),!z()&&e.wbDraft&&e.wbTargetName!=="__NEW_BLANK__"){const t=Object.keys(e.wbDraft.data?.entries||{}).length;C("success",`已同步最新数据（当前世界书「${e.wbTargetName}」共 ${t} 条）`)}else C("success","已重新同步最新预设与世界书条目");return}if(r==="open-external-json"){const t=s.getAttribute("data-expect")||"preset",n=i.querySelector("#stm_ps_hidden_file_input");n&&(n.setAttribute("data-expect",t),n.value="",n.click());return}if(r==="set-preset-source-type"){e.presetSourceType=s.getAttribute("data-src-type")||"host",e.selectedPresetItemIds.clear(),e.selectedPresetRegexIds.clear(),e.selectedPresetScriptIds.clear(),await G(),x();return}if(r==="set-wb-source-type"){e.wbSourceType=s.getAttribute("data-src-type")||"host",e.selectedWbItemUids.clear(),await G(),x();return}if(r==="set-preset-filter"){e.presetSourceFilter=s.getAttribute("data-filter")||"custom",x();return}if(r==="set-wb-filter"){e.wbSourceFilter=s.getAttribute("data-filter")||"all",x();return}if(r==="toggle-source-group-mode"){const t=_e(),n=J(t,F()),o=e.presetSourceGroupMode==="grouped"||e.presetSourceGroupMode==="auto"&&(n.hasExplicitGroup||t.length>=10);e.presetSourceGroupMode=o?"flat":"grouped",x();return}if(r==="expand-all-source-groups"){const t=J(_e(),F());for(const n of t.entries)n.kind==="group"&&e.expandedPresetSourceGroupKeys.add(n.groupKey);x();return}if(r==="collapse-all-source-groups"){e.expandedPresetSourceGroupKeys.clear(),x();return}if(r==="toggle-source-preset-group"){if(a.target.closest(".st-ps-cb")||a.target.closest(".st-ps-icon-act"))return;const t=s.getAttribute("data-group-key");if(!t)return;e.expandedPresetSourceGroupKeys.has(t)?e.expandedPresetSourceGroupKeys.delete(t):e.expandedPresetSourceGroupKeys.add(t),x();return}if(r==="toggle-check-source-group"){a.stopPropagation();const t=s.getAttribute("data-group-key");if(!t)return;const n=J(_e(),F()).entries.find(c=>c.kind==="group"&&c.groupKey===t);if(!n)return;const o=n.items.filter(c=>!c.isPureMarker),d=o.length>0&&o.every(c=>e.selectedPresetItemIds.has(c.identifier));for(const c of o)d?e.selectedPresetItemIds.delete(c.identifier):e.selectedPresetItemIds.add(c.identifier);x();return}if(r==="quick-insert-source-group"){a.stopPropagation();const t=s.getAttribute("data-group-key");if(!t)return;const n=J(_e(),F()).entries.find(d=>d.kind==="group"&&d.groupKey===t);if(!n)return;const o=n.items.filter(d=>!d.isPureMarker).map(d=>d.identifier);if(o.length===0)return;ft({mode:"group",itemIds:o,groupLabel:n.groupName});return}if(r==="toggle-target-group-mode"){L(!1);const t=e.presetDraft?E(e.presetDraft.data).filter(d=>d.inOrder):[],n=e.presetDraft?J(t,e.presetDraft.data):{hasExplicitGroup:!1},o=e.presetTargetGroupMode==="grouped"||e.presetTargetGroupMode==="auto"&&(n.hasExplicitGroup||t.length>=16);e.presetTargetGroupMode=o?"flat":"grouped",x();return}if(r==="toggle-target-preset-group"){if(a.target.closest(".st-ps-cb, .st-ps-icon-act, .st-ps-enable-pill, .st-ps-group-btn, .st-ps-group-acts"))return;const t=s.getAttribute("data-group-key");if(!t)return;if(e.expandedPresetTargetGroupKeys.has(t)){if(e.expandedPresetTargetGroupKeys.delete(t),e.presetDraft?.data&&e.justInsertedPresetIds.size>0){const n=E(e.presetDraft.data).filter(d=>d.inOrder),o=J(n,e.presetDraft.data).entries.find(d=>d.kind==="group"&&d.groupKey===t);if(o)for(const d of o.items)e.justInsertedPresetIds.delete(d.identifier)}}else e.expandedPresetTargetGroupKeys.add(t);x();return}if(r==="assign-manage-baibai-group"){if(a.stopPropagation(),L(!1),!e.presetDraft||e.manageSelectedPresetIds.size===0)return;const t=(e.presetDraft.data?.extensions?.baibaiToolkit?.presetPromptGroups?.groups||[]).map(p=>String(p?.name||"").trim()).filter(Boolean),n=t.length?`（已有分组：${t.slice(0,6).join("、")}${t.length>6?"…":""}；输入同名即归入该组）`:"（保存后与柏宝箱 ST-BaiBai-Tools 双向同步）",o=window.prompt(`请输入分组名称${n}：`,t[0]||"新建模块组"),d=String(o||"").trim();if(!d)return;const c=[...e.manageSelectedPresetIds];fs(e.presetDraft.data,c,d),e.presetDraft.dirty=!0,e.presetTargetGroupMode="grouped",C("success",`已将 ${c.length} 条预设条目归入柏宝箱分组「${d}」`),x();return}if(r==="detach-manage-baibai-group"){if(a.stopPropagation(),L(!1),!e.presetDraft||e.manageSelectedPresetIds.size===0)return;const t=[...e.manageSelectedPresetIds];nr(e.presetDraft.data,t),e.presetDraft.dirty=!0,C("info",`已将 ${t.length} 条预设条目移出所属分组`),x();return}if(r==="toggle-baibai-group-enable"){a.stopPropagation(),L(!1);const t=s.getAttribute("data-group-id");if(!t||!e.presetDraft)return;const n=or(e.presetDraft.data,t);e.presetDraft.dirty=!0,C("info",n?"已整组启用该柏宝箱分组":"已整组停用该柏宝箱分组"),x();return}if(r==="rename-baibai-group"){a.stopPropagation(),L(!1);const t=s.getAttribute("data-group-id"),n=s.getAttribute("data-group-name")||"";if(!t||!e.presetDraft)return;const o=window.prompt("重命名柏宝箱预设分组：",n),d=String(o||"").trim();if(!d||d===n)return;dr(e.presetDraft.data,t,d)&&(e.presetDraft.dirty=!0,C("success",`已将分组重命名为「${d}」`),x());return}if(r==="ungroup-baibai-group"){a.stopPropagation(),L(!1);const t=s.getAttribute("data-group-id"),n=s.getAttribute("data-group-name")||"该分组";if(!t||!e.presetDraft)return;cr(e.presetDraft.data,t),e.presetDraft.dirty=!0,C("info",`已解散分组「${n}」（组内条目均完整保留）`),x();return}if(r==="toggle-preset-preview"){a.stopPropagation();const t=s.getAttribute("data-item-id");if(!t)return;e.expandedPresetPreviewIds.has(t)?e.expandedPresetPreviewIds.delete(t):e.expandedPresetPreviewIds.add(t),x();return}if(r==="toggle-preset-regex-preview"){a.stopPropagation();const t=s.getAttribute("data-regex-id");if(!t)return;e.expandedPresetRegexPreviewIds.has(t)?e.expandedPresetRegexPreviewIds.delete(t):e.expandedPresetRegexPreviewIds.add(t),x();return}if(r==="toggle-preset-script-preview"){a.stopPropagation();const t=s.getAttribute("data-script-id");if(!t)return;e.expandedPresetScriptPreviewIds.has(t)?e.expandedPresetScriptPreviewIds.delete(t):e.expandedPresetScriptPreviewIds.add(t),x();return}if(r==="toggle-wb-preview"){a.stopPropagation();const t=Number(s.getAttribute("data-uid"));if(!Number.isInteger(t))return;e.expandedWbPreviewUids.has(t)?e.expandedWbPreviewUids.delete(t):e.expandedWbPreviewUids.add(t),x();return}if(r==="quick-insert-preset-item"){a.stopPropagation();const t=s.getAttribute("data-item-id");if(!t)return;ft({mode:"single",itemId:t});return}if(r==="quick-insert-preset-regex"){a.stopPropagation();const t=s.getAttribute("data-regex-id");if(!t)return;const n=ie(F()).find(c=>c.id===t);if(!n)return;const o=fe()||"外部预设",d=it([n],{sourceName:o,sourceKind:"preset_regex"});e.selectedPresetRegexIds.delete(t),e.justInsertedPresetIds.clear(),e.justInsertedScriptIds.clear(),e.justInsertedRegexIds=new Set(d),e.mobilePane="right",e.pendingScrollToInserted=d.length>0,x(),C("success",`已将预设正则「${n.scriptName}」放进 B`);return}if(r==="quick-insert-preset-script"){a.stopPropagation();const t=s.getAttribute("data-script-id");if(!t)return;const n=F(),o=oe(n).find(p=>p.id===t);if(!o)return;const d=fe()||"外部预设",c=ot([o],{sourceName:d,sourceKind:"preset_script",sourceVariables:Le(n),syncVariables:e.insertPickerSyncScriptVars});e.selectedPresetScriptIds.delete(t),e.justInsertedPresetIds.clear(),e.justInsertedRegexIds.clear(),e.justInsertedScriptIds=new Set(c),e.mobilePane="right",e.pendingScrollToInserted=c.length>0,x(),C("success",`已将预设脚本「${o.name}」放进 B`);return}if(r==="quick-insert-wb-item"){a.stopPropagation();const t=Number(s.getAttribute("data-uid"));if(!Number.isInteger(t))return;ft({mode:"single",uid:t});return}if(r==="toggle-preset-regex"){if(a.target.closest(".st-ps-row-btns"))return;const t=s.getAttribute("data-regex-id");if(!t)return;e.selectedPresetRegexIds.has(t)?e.selectedPresetRegexIds.delete(t):e.selectedPresetRegexIds.add(t),x();return}if(r==="select-all-visible-preset-regex"){for(const t of Ft())e.selectedPresetRegexIds.add(t.id);x();return}if(r==="toggle-preset-script"){if(a.target.closest(".st-ps-row-btns"))return;const t=s.getAttribute("data-script-id");if(!t)return;e.selectedPresetScriptIds.has(t)?e.selectedPresetScriptIds.delete(t):e.selectedPresetScriptIds.add(t),x();return}if(r==="select-all-visible-preset-script"){for(const t of Gt())e.selectedPresetScriptIds.add(t.id);x();return}if(r==="toggle-preset-item"){if(a.target.closest(".st-ps-row-btns"))return;const t=s.getAttribute("data-item-id");if(!t)return;const n=_e().filter(d=>!d.isPureMarker),o=!e.selectedPresetItemIds.has(t);if(a.shiftKey&&e.lastClickedPresetItemId){const d=n.findIndex(p=>p.identifier===e.lastClickedPresetItemId),c=n.findIndex(p=>p.identifier===t);if(d>=0&&c>=0){const[p,l]=d<c?[d,c]:[c,d];for(let g=p;g<=l;g+=1)o?e.selectedPresetItemIds.add(n[g].identifier):e.selectedPresetItemIds.delete(n[g].identifier)}}else o?e.selectedPresetItemIds.add(t):e.selectedPresetItemIds.delete(t);e.lastClickedPresetItemId=t,x();return}if(r==="toggle-wb-item"){if(a.target.closest(".st-ps-row-btns"))return;const t=Number(s.getAttribute("data-uid"));if(!Number.isInteger(t))return;const n=zt(),o=!e.selectedWbItemUids.has(t);if(a.shiftKey&&e.lastClickedWbUid!==null){const d=n.findIndex(p=>p.uid===e.lastClickedWbUid),c=n.findIndex(p=>p.uid===t);if(d>=0&&c>=0){const[p,l]=d<c?[d,c]:[c,d];for(let g=p;g<=l;g+=1)o?e.selectedWbItemUids.add(n[g].uid):e.selectedWbItemUids.delete(n[g].uid)}}else o?e.selectedWbItemUids.add(t):e.selectedWbItemUids.delete(t);e.lastClickedWbUid=t,x();return}if(r==="select-all-visible-preset"){for(const t of _e())t.isPureMarker||e.selectedPresetItemIds.add(t.identifier);if(z()){for(const t of Ft())e.selectedPresetRegexIds.add(t.id);if(e.presetSourceFilter==="script_only")for(const t of Gt())e.selectedPresetScriptIds.add(t.id)}x();return}if(r==="clear-selected-preset"){e.selectedPresetItemIds.clear(),e.selectedPresetRegexIds.clear(),e.selectedPresetScriptIds.clear(),x();return}if(r==="select-all-visible-wb"){for(const t of zt())e.selectedWbItemUids.add(t.uid);x();return}if(r==="clear-selected-wb"){e.selectedWbItemUids.clear(),x();return}if(r==="select-preset-anchor-row"){if(a.target.closest(".st-ps-row-btns")||a.target.closest(".st-ps-cb")||a.target.closest(".st-ps-inline-unsew-btn"))return;const t=s.getAttribute("data-item-id");t&&(e.presetAnchorTargetId===t?e.presetAnchorPos=e.presetAnchorPos==="before"?"after":"before":e.presetAnchorTargetId=t,de([t]),x());return}if(r==="set-preset-anchor-exact"){a.stopPropagation();const t=s.getAttribute("data-item-id"),n=s.getAttribute("data-pos")||"before";t&&(e.presetAnchorTargetId=t,e.presetAnchorPos=n,de([t]),x());return}if(r==="set-preset-anchor-pos"){e.presetAnchorPos=s.getAttribute("data-pos")||"before",x();return}if(r==="select-wb-anchor-row"){if(a.target.closest(".st-ps-row-btns")||a.target.closest(".st-ps-cb")||a.target.closest(".st-ps-lamp")||a.target.closest(".st-ps-inline-unsew-btn"))return;const t=Number(s.getAttribute("data-uid"));Number.isInteger(t)&&(Number(e.wbAnchorTargetUid)===t?e.wbAnchorPos=e.wbAnchorPos==="before"?"after":"before":e.wbAnchorTargetUid=t,x());return}if(r==="set-wb-anchor-exact"){a.stopPropagation();const t=Number(s.getAttribute("data-uid")),n=s.getAttribute("data-pos")||"after";Number.isInteger(t)&&(e.wbAnchorTargetUid=t,e.wbAnchorPos=n,x());return}if(r==="set-wb-anchor-pos"){e.wbAnchorPos=s.getAttribute("data-pos")||"after",x();return}if(r==="stage-preset-into-preset"){Xt({fromWorldbook:!1})>0&&x();return}if(r==="stage-wb-into-preset"){Xt({fromWorldbook:!0})>0&&x();return}if(r==="stage-wb-into-wb"){Zt({fromPreset:!1}),x();return}if(r==="stage-preset-into-wb"){Zt({fromPreset:!0}),x();return}if(r==="unwrap-draft-preset-setvar"){a.stopPropagation();const t=s.getAttribute("data-item-id"),n=e.presetDraft?.data?.prompts?.find(o=>o.identifier===t);if(n){const o=bs(n.content);o!==n.content&&(n.content=o,e.presetDraft.dirty=!0,C("success",`已剥去「${n.name||t}」的 setvar 变量壳，转为直出提示词`),x())}return}if(r==="move-draft-preset-item"){a.stopPropagation(),fr(s.getAttribute("data-item-id"),s.getAttribute("data-dir")),x();return}if(r==="toggle-target-preset-enable"){a.stopPropagation(),mr(s.getAttribute("data-item-id")),x();return}if(r==="toggle-target-preset-expand"){a.stopPropagation();const t=s.getAttribute("data-item-id");e.expandedTargetPresetIds.has(t)?e.expandedTargetPresetIds.delete(t):e.expandedTargetPresetIds.add(t),x();return}if(r==="delete-draft-preset-item"){a.stopPropagation();const t=s.getAttribute("data-item-id"),n=e.presetDraft?.stagedMeta?.get(t);at(t),e.justInsertedPresetIds.delete(t),e.presetDraft&&(e.presetDraft.dirty=e.presetDraft.stagedMeta.size>0||(e.presetDraft.stagedRegexMeta?.size||0)>0||(e.presetDraft.stagedScriptMeta?.size||0)>0||e.presetDraft.dirty),n&&C("info",`已从 B 拆回「${n.name||t}」`),x();return}if(r==="move-draft-preset-regex"){a.stopPropagation(),hr(s.getAttribute("data-regex-id"),s.getAttribute("data-dir")),x();return}if(r==="toggle-target-regex-enable"){a.stopPropagation(),wr(s.getAttribute("data-regex-id")),x();return}if(r==="toggle-target-regex-expand"){if(a.target.closest(".st-ps-cb")||a.target.closest(".st-ps-inline-unsew-btn")||a.target.closest(".st-ps-row-btns")&&!s.classList.contains("st-ps-icon-act"))return;a.stopPropagation();const t=s.getAttribute("data-regex-id");if(!t)return;e.expandedTargetRegexIds.has(t)?e.expandedTargetRegexIds.delete(t):e.expandedTargetRegexIds.add(t),x();return}if(r==="delete-draft-preset-regex"){a.stopPropagation();const t=s.getAttribute("data-regex-id"),n=e.presetDraft?.stagedRegexMeta?.get(t);nt(t),n&&C("info",`已从 B 拆回预设正则「${n.name||t}」`),x();return}if(r==="move-draft-preset-script"){a.stopPropagation(),vr(s.getAttribute("data-script-id"),s.getAttribute("data-dir")),x();return}if(r==="toggle-target-script-enable"){a.stopPropagation(),_r(s.getAttribute("data-script-id")),x();return}if(r==="toggle-target-script-expand"){if(a.target.closest(".st-ps-cb")||a.target.closest(".st-ps-inline-unsew-btn")||a.target.closest(".st-ps-row-btns")&&!s.classList.contains("st-ps-icon-act"))return;a.stopPropagation();const t=s.getAttribute("data-script-id");if(!t)return;e.expandedTargetScriptIds.has(t)?e.expandedTargetScriptIds.delete(t):e.expandedTargetScriptIds.add(t),x();return}if(r==="delete-draft-preset-script"){a.stopPropagation();const t=s.getAttribute("data-script-id"),n=e.presetDraft?.stagedScriptMeta?.get(t);dt(t),n&&C("info",`已从 B 拆回预设脚本「${n.name||t}」`),x();return}if(r==="unstitch-all-staged-preset"){a.stopPropagation();const t=[...e.presetDraft?.stagedMeta?.keys()||[]],n=[...e.presetDraft?.stagedRegexMeta?.keys()||[]],o=[...e.presetDraft?.stagedScriptMeta?.keys()||[]];for(const d of t)at(d),e.justInsertedPresetIds.delete(d);for(const d of n)nt(d),e.justInsertedRegexIds.delete(d);for(const d of o)dt(d),e.justInsertedScriptIds.delete(d);e.presetDraft&&(e.presetDraft.dirty=!1),C("success",`已全部拆回本次新放入的 ${t.length+n.length+o.length} 项`),x();return}if(r==="unstitch-staged-preset-source"){a.stopPropagation();const t=s.getAttribute("data-source-name")||"",n=[],o=[],d=[];for(const[c,p]of e.presetDraft?.stagedMeta?.entries()||[])String(p?.sourceName||"")===t&&n.push(c);for(const[c,p]of e.presetDraft?.stagedRegexMeta?.entries()||[])String(p?.sourceName||"")===t&&o.push(c);for(const[c,p]of e.presetDraft?.stagedScriptMeta?.entries()||[])String(p?.sourceName||"")===t&&d.push(c);for(const c of n)at(c),e.justInsertedPresetIds.delete(c);for(const c of o)nt(c),e.justInsertedRegexIds.delete(c);for(const c of d)dt(c),e.justInsertedScriptIds.delete(c);e.presetDraft&&(e.presetDraft.dirty=e.presetDraft.stagedMeta.size>0||(e.presetDraft.stagedRegexMeta?.size||0)>0||(e.presetDraft.stagedScriptMeta?.size||0)>0),C("success",`已从 B 拆回来自「${t}」的 ${n.length+o.length+d.length} 项`),x();return}if(r==="reset-preset-draft"){e.justInsertedPresetIds.clear(),e.justInsertedRegexIds.clear(),e.justInsertedScriptIds.clear(),L(!0),x();return}if(r==="move-draft-wb-item"){a.stopPropagation(),Ir(s.getAttribute("data-uid"),s.getAttribute("data-dir")),x();return}if(r==="toggle-target-wb-enable"){a.stopPropagation();const t=Number(s.getAttribute("data-uid")),n=e.wbDraft?.data?.entries?.[String(t)];n&&(n.disable=!n.disable,e.wbDraft.dirty=!0,x());return}if(r==="toggle-target-wb-lamp"){a.stopPropagation();const t=Number(s.getAttribute("data-uid")),n=e.wbDraft?.data?.entries?.[String(t)];n&&(n.constant=!n.constant,e.wbDraft.dirty=!0,x());return}if(r==="toggle-target-wb-expand"){a.stopPropagation();const t=Number(s.getAttribute("data-uid"));e.expandedTargetWbUids.has(t)?e.expandedTargetWbUids.delete(t):e.expandedTargetWbUids.add(t),x();return}if(r==="delete-draft-wb-item"){a.stopPropagation();const t=Number(s.getAttribute("data-uid")),n=e.wbDraft?.stagedMeta?.get(t);pt(t),e.justInsertedWbUids.delete(t),n&&C("info",`已从 B 拆回「${n.name||`#${t}`}」`),x();return}if(r==="unstitch-all-staged-wb"){a.stopPropagation();const t=[...e.wbDraft?.stagedMeta?.keys()||[]];for(const n of t)pt(n),e.justInsertedWbUids.delete(Number(n));e.wbDraft&&(e.wbDraft.dirty=!1),C("success",`已全部拆回本次新放入的 ${t.length} 条设定`),x();return}if(r==="unstitch-staged-wb-source"){a.stopPropagation();const t=s.getAttribute("data-source-name")||"",n=[];for(const[o,d]of e.wbDraft?.stagedMeta?.entries()||[])String(d?.sourceName||"")===t&&n.push(Number(o));for(const o of n)pt(o),e.justInsertedWbUids.delete(Number(o));e.wbDraft&&(e.wbDraft.dirty=e.wbDraft.stagedMeta.size>0),C("success",`已从 B 拆回来自「${t}」的 ${n.length} 条设定`),x();return}if(r==="reset-wb-draft"){e.justInsertedWbUids.clear(),U(!0),x();return}if(r==="toggle-preset-history-drawer"){e.presetShowHistoryDrawer=!e.presetShowHistoryDrawer,x();return}if(r==="toggle-wb-history-drawer"){e.wbShowHistoryDrawer=!e.wbShowHistoryDrawer,x();return}if(r==="set-preset-save-mode"){e.presetSaveMode=s.getAttribute("data-save-mode")||"save_as",x();return}if(r==="set-wb-save-mode"){e.wbSaveMode=s.getAttribute("data-save-mode")||"save_as",x();return}if(r==="backup-base-preset"){const t=be(e.presetTargetName);t&&Je(`${e.presetTargetName}_备份.json`,t);return}if(r==="backup-base-wb"){if(e.wbTargetName&&e.wbTargetName!=="__NEW_BLANK__"){const t=await Ke(e.wbTargetName);Je(`${e.wbTargetName}_备份.json`,t)}return}if(r==="execute-preset-stitch"){const t=s.getAttribute("data-save-mode")||"";await mt({fromWorldbook:!1,downloadOnly:!1,explicitSaveMode:t});return}if(r==="download-stitched-preset"){await mt({fromWorldbook:!1,downloadOnly:!0});return}if(r==="execute-wb-to-preset"){const t=s.getAttribute("data-save-mode")||"";await mt({fromWorldbook:!0,downloadOnly:!1,explicitSaveMode:t});return}if(r==="download-wb-to-preset"){await mt({fromWorldbook:!0,downloadOnly:!0});return}if(r==="execute-wb-stitch"){const t=s.getAttribute("data-save-mode")||"";await ht({fromPreset:!1,downloadOnly:!1,explicitSaveMode:t});return}if(r==="download-stitched-wb"){await ht({fromPreset:!1,downloadOnly:!0});return}if(r==="execute-preset-to-wb"){const t=s.getAttribute("data-save-mode")||"";await ht({fromPreset:!0,downloadOnly:!1,explicitSaveMode:t});return}if(r==="download-preset-to-wb"){await ht({fromPreset:!0,downloadOnly:!0});return}if(r==="unstitch-preset-batch"){const t=s.getAttribute("data-batch-id");t&&await Fr(t);return}if(r==="unstitch-wb-batch"){const t=s.getAttribute("data-batch-id");t&&await Gr(t);return}if(r==="perform-self-update"){await Cr();return}r==="dismiss-update-banner"&&(e.updateDismissedThisSession=!0,x())}}),i.addEventListener("change",async a=>{const s=a.target;if(s.id==="stm_ps_hidden_file_input"){const t=s.getAttribute("data-expect")||"preset";await Ur(s.files,t);return}if(s.hasAttribute?.("data-row-jump-kind")){Ks(s);return}if(s.hasAttribute?.("data-order-uid")){Ls(s);return}const r=s.getAttribute("data-change");if(r){if(r==="manage-preset-filter"){e.managePresetFilter=s.value||"all_ordered",x();return}if(r==="manage-wb-filter"){e.manageWbFilter=s.value||"all",x();return}if(r==="toggle-wb-auto-sync-order"){e.wbAutoSyncOrderOnMove=!!s.checked,x();return}if(r==="unified-any-source-select"){const t=String(s.value||""),n=z()?"preset":"worldbook";t.startsWith("preset_ext::")?(e.presetSourceType="external",e.presetSourceKey=t.slice(12),e.selectedPresetItemIds.clear(),e.selectedPresetRegexIds.clear(),e.selectedPresetScriptIds.clear(),X("preset",n)):t.startsWith("preset_host::")?(e.presetSourceType="host",e.presetSourceKey=t.slice(13),e.selectedPresetItemIds.clear(),e.selectedPresetRegexIds.clear(),e.selectedPresetScriptIds.clear(),X("preset",n)):t.startsWith("wb_ext::")?(e.wbSourceType="external",e.wbSourceKey=t.slice(8),e.selectedWbItemUids.clear(),X("worldbook",n)):t.startsWith("wb_host::")&&(e.wbSourceType="host",e.wbSourceKey=t.slice(9),e.selectedWbItemUids.clear(),X("worldbook",n)),await G(),x()}else if(r==="unified-any-target-select"){const t=String(s.value||""),n=re()?"preset":"worldbook";t.startsWith("preset_target::")?(e.presetTargetName=t.slice(15),e.presetNewNameDirty=!1,X(n,"preset"),await G(),L(!0)):t.startsWith("wb_target::")&&(e.wbTargetName=t.slice(11),e.wbNewNameDirty=!1,e.wbTargetName==="__NEW_BLANK__"&&(e.wbSaveMode="save_as"),X(n,"worldbook"),await G(),U(!0)),x()}else if(r==="unified-preset-source-select"){const t=String(s.value||"");t.startsWith("ext::")?(e.presetSourceType="external",e.presetSourceKey=t.slice(5)):t.startsWith("host::")?(e.presetSourceType="host",e.presetSourceKey=t.slice(6)):e.presetSourceKey=t,e.selectedPresetItemIds.clear(),e.selectedPresetRegexIds.clear(),e.selectedPresetScriptIds.clear(),await G(),x()}else if(r==="unified-wb-source-select"){const t=String(s.value||"");t.startsWith("ext::")?(e.wbSourceType="external",e.wbSourceKey=t.slice(5)):t.startsWith("host::")?(e.wbSourceType="host",e.wbSourceKey=t.slice(6)):e.wbSourceKey=t,e.selectedWbItemUids.clear(),await G(),x()}else if(r==="preset-filter-select")e.presetSourceFilter=s.value||"custom",x();else if(r==="wb-filter-select")e.wbSourceFilter=s.value||"all",x();else if(r==="preset-save-mode-select")e.presetSaveMode=s.value||"save_as",x();else if(r==="wb-save-mode-select")e.wbSaveMode=s.value||"save_as",x();else if(r==="preset-source-select")e.presetSourceKey=s.value,e.selectedPresetItemIds.clear(),e.selectedPresetRegexIds.clear(),e.selectedPresetScriptIds.clear(),await G(),x();else if(r==="wb-source-select")e.wbSourceKey=s.value,e.selectedWbItemUids.clear(),await G(),x();else if(r==="preset-target-select")e.presetTargetName=s.value,e.presetNewNameDirty=!1,await G(),L(!0),x();else if(r==="preset-anchor-target-select")e.presetAnchorTargetId=s.value,x();else if(r==="preset-switch-active")e.presetSwitchActiveAfterSave=!!s.checked;else if(r==="preset-add-prefix")e.presetAddSourcePrefix=!!s.checked;else if(r==="wb-target-select")e.wbTargetName=s.value,e.wbNewNameDirty=!1,e.wbTargetName==="__NEW_BLANK__"&&(e.wbSaveMode="save_as"),await G(),U(!0),x();else if(r==="wb-anchor-target-select"){const t=s.value;e.wbAnchorTargetUid=t==="__TOP__"||t==="__BOTTOM__"?t:Number(t),x()}else if(r==="wb-conflict-strategy")e.wbConflictStrategy=s.value;else if(r==="wb-add-prefix")e.wbAddSourcePrefix=!!s.checked;else if(r==="conv-to-wb-trigger")e.convToWbTriggerMode=s.value,x();else if(r==="conv-to-wb-pos")e.convToWbPositionMode=s.value,x();else if(r==="conv-to-preset-pos-mode")e.convToPresetPositionMode=s.value,x();else if(r==="edit-draft-preset-role"){const t=s.getAttribute("data-item-id"),n=e.presetDraft?.data?.prompts?.find(o=>o.identifier===t);n&&(n.role=s.value,e.presetDraft.dirty=!0,x())}else if(r==="edit-draft-preset-injpos"){const t=s.getAttribute("data-item-id"),n=e.presetDraft?.data?.prompts?.find(o=>o.identifier===t);n&&(n.injection_position=Number(s.value),e.presetDraft.dirty=!0,x())}else if(r==="toggle-insert-picker-include-regexes")e.insertPickerIncludeMatchedRegexes=!!s.checked;else if(r==="toggle-insert-picker-sync-groups")e.insertPickerSyncPromptGroups=!!s.checked;else if(r==="toggle-insert-picker-sync-script-vars")e.insertPickerSyncScriptVars=!!s.checked;else if(r==="edit-draft-wb-pos"){const t=Number(s.getAttribute("data-uid")),n=e.wbDraft?.data?.entries?.[String(t)];n&&(n.position=Number(s.value),e.wbDraft.dirty=!0,x())}}}),i.addEventListener("input",a=>{const s=a.target,r=s.getAttribute("data-input");if(r){if(r==="manage-search"){const t=s.selectionStart;e.manageSearch=s.value,x();const n=i.querySelector('[data-input="manage-search"]');if(n){n.focus();try{n.setSelectionRange(t,t)}catch{}}return}if(r==="manage-batch-target-row"){e.manageBatchTargetRow=s.value;return}if(r==="edit-draft-wb-outlet"){const t=Number(s.getAttribute("data-uid")),n=e.wbDraft?.data?.entries?.[String(t)];n&&(n.outletName=s.value,(!n.extensions||typeof n.extensions!="object")&&(n.extensions={}),n.extensions.outlet_name=s.value,e.wbDraft.dirty=!0);return}if(r==="resource-picker-search"){const t=s.selectionStart;e.pickerSearch=s.value,x();const n=i.querySelector('[data-input="resource-picker-search"]');if(n){n.focus();try{n.setSelectionRange(t,t)}catch{}}return}if(r==="insert-pos-picker-search"){const t=s.selectionStart;e.insertPickerSearch=s.value,x();const n=i.querySelector('[data-input="insert-pos-picker-search"]');if(n){n.focus();try{n.setSelectionRange(t,t)}catch{}}return}if(r==="preset-source-search"){const t=s.selectionStart;e.presetSourceSearch=s.value,x();const n=i.querySelector('[data-input="preset-source-search"]');if(n){n.focus();try{n.setSelectionRange(t,t)}catch{}}}else if(r==="wb-source-search"){const t=s.selectionStart;e.wbSourceSearch=s.value,x();const n=i.querySelector('[data-input="wb-source-search"]');if(n){n.focus();try{n.setSelectionRange(t,t)}catch{}}}else if(r==="preset-new-name")e.presetNewName=s.value,e.presetNewNameDirty=!0;else if(r==="wb-new-name")e.wbNewName=s.value,e.wbNewNameDirty=!0;else if(r==="conv-to-wb-key")e.convToWbDefaultKey=s.value;else if(r==="conv-to-wb-depth")e.convToWbDepth=Math.max(0,Number(s.value)||0);else if(r==="conv-to-preset-depth")e.convToPresetDepth=Math.max(0,Number(s.value)||0);else if(r==="edit-draft-preset-name"){const t=s.getAttribute("data-item-id"),n=e.presetDraft?.data?.prompts?.find(o=>o.identifier===t);n&&(n.name=s.value,e.presetDraft.dirty=!0)}else if(r==="edit-draft-preset-depth"){const t=s.getAttribute("data-item-id"),n=e.presetDraft?.data?.prompts?.find(o=>o.identifier===t);n&&(n.injection_depth=Math.max(0,Number(s.value)||0),e.presetDraft.dirty=!0)}else if(r==="edit-draft-preset-content"){const t=s.getAttribute("data-item-id"),n=e.presetDraft?.data?.prompts?.find(o=>o.identifier===t);n&&(n.content=s.value,e.presetDraft.dirty=!0)}else if(r==="edit-draft-regex-name"){const t=s.getAttribute("data-regex-id"),n=e.presetDraft?.data?.extensions?.regex_scripts?.find(o=>String(o?.id||"")===t);n&&(n.scriptName=s.value,e.presetDraft.dirty=!0)}else if(r==="edit-draft-regex-find"){const t=s.getAttribute("data-regex-id"),n=e.presetDraft?.data?.extensions?.regex_scripts?.find(o=>String(o?.id||"")===t);n&&(n.findRegex=s.value,e.presetDraft.dirty=!0)}else if(r==="edit-draft-regex-replace"){const t=s.getAttribute("data-regex-id"),n=e.presetDraft?.data?.extensions?.regex_scripts?.find(o=>String(o?.id||"")===t);n&&(n.replaceString=s.value,e.presetDraft.dirty=!0)}else if(r==="edit-draft-script-name"){const t=s.getAttribute("data-script-id");t&&vs(t,"name",s.value)}else if(r==="edit-draft-script-content"){const t=s.getAttribute("data-script-id");t&&vs(t,"content",s.value)}else if(r==="edit-draft-wb-comment"){const t=Number(s.getAttribute("data-uid")),n=e.wbDraft?.data?.entries?.[String(t)];n&&(n.comment=s.value,e.wbDraft.dirty=!0)}else if(r==="edit-draft-wb-keys"){const t=Number(s.getAttribute("data-uid")),n=e.wbDraft?.data?.entries?.[String(t)];n&&(n.key=ct(s.value),e.wbDraft.dirty=!0)}else if(r==="edit-draft-wb-depth"){const t=Number(s.getAttribute("data-uid")),n=e.wbDraft?.data?.entries?.[String(t)];n&&(n.depth=Math.max(0,Number(s.value)||0),e.wbDraft.dirty=!0)}else if(r==="edit-draft-wb-content"){const t=Number(s.getAttribute("data-uid")),n=e.wbDraft?.data?.entries?.[String(t)];n&&(n.content=s.value,e.wbDraft.dirty=!0)}}})}function Es(){const i=document.getElementById("st_ps_settings_update_banner");if(i){i.hidden=!0,i.innerHTML="";return}}async function Vr(){}function Hr(){try{const i=Q(),a=i.SlashCommandParser,s=i.SlashCommand;if(!a?.addCommandObject||!s?.fromProps||a.commands?.stitcher)return;a.addCommandObject(s.fromProps({name:"stitcher",callback:async(r,t)=>{const n=String(t||"").trim().toLowerCase();return n==="manage"||n==="sort"||n==="order"?await xe("manage"):n==="manage_wb"?await xe("manage_wb"):n==="wb"||n==="worldbook"?await xe("worldbook"):n==="convert"?await xe("convert"):await xe("preset"),""},helpString:"打开预设与世界书缝合/排序管理（参数：manage / preset / worldbook / convert）"}))}catch{}}async function es(){if(e.initialized)return;e.initialized=!0,Qs()&&await er(),ne(),await is(),Hr();const i=Q(),a=i.eventSource,s=i.event_types||{};if(a?.on&&s.APP_READY){const n=()=>{Vr()};a.on(s.APP_READY,n),e.disposers.push(()=>a.removeListener?.(s.APP_READY,n))}const r=s.OAI_PRESET_CHANGED_AFTER||"oai_preset_changed_after";if(a?.on&&r){const n=()=>{if(!e.modalOpen&&(e.loadedHostPresets.clear(),!e.presetDraft?.dirty)){const o=ue();o&&(e.presetTargetName=o,e.presetNewNameDirty=!1),e.presetDraft=null}};a.on(r,n),e.disposers.push(()=>a.removeListener?.(r,n))}const t=s.WORLDINFO_UPDATED||"worldinfo_updated";if(a?.on&&t){const n=(o,d)=>{const c=String(o||"").trim().replace(/\.json$/i,"");c&&(d&&typeof d=="object"?e.loadedHostWorldbooks.set(c,ee(k(d))):e.loadedHostWorldbooks.delete(c),e.wbDraft&&e.wbDraft.baseName===c&&(e.wbDraft.dirty?Ne():U(!0)),e.modalOpen&&x())};a.on(t,n),e.disposers.push(()=>a.removeListener?.(t,n))}}function qr(){document.readyState==="loading"?document.addEventListener("DOMContentLoaded",()=>es(),{once:!0}):setTimeout(()=>es(),0)}function Us(){e.initialized=!1;for(const i of e.disposers.splice(0))try{i()}catch{}Jt(),document.getElementById("stm_ps_confirm_dialog")?.remove(),document.getElementById("stm_ps_workbench_modal")?.remove(),document.getElementById("st_ps_topbar_holder")?.remove(),document.getElementById("st_ps_wand_menu_item")?.remove(),document.getElementById("st_ps_settings_panel")?.remove()}function Jr(){Us()}async function ts(){e.initialized||await es()}async function Yr(i,a="manage_preset"){await ts();let s=document.getElementById("stm_ps_workbench_modal");s?s.classList.add("stm-embedded-stitcher"):(s=document.createElement("div"),s.id="stm_ps_workbench_modal",s.className="st-ps-modal-root stm-embedded-stitcher",Rs(s)),s.parentElement!==i&&(i.innerHTML="",i.appendChild(s)),await xe(a)}function Xr(){gt(),e.modalOpen=!1;const i=document.getElementById("stm_ps_workbench_modal");i&&i.classList.contains("stm-embedded-stitcher")&&(i.hidden=!0,i.innerHTML="",i.remove())}async function Zr(i="preset"){await ts();const a=document.getElementById("stm_ps_workbench_modal");a&&a.classList.contains("stm-embedded-stitcher")&&(a.classList.remove("stm-embedded-stitcher"),document.body.appendChild(a)),await xe(i)}export{J as buildPresetGroupingModel,ts as ensureBundledStitcherInitialized,E as extractPresetInspectItems,Yr as mountInlineStitcher,qr as onActivate,Jr as onClean,Us as onDisable,Zr as openStandaloneStitcherModal,Xr as unmountInlineStitcher};
//# sourceMappingURL=chunk-stitcher-CdU_jsdR.js.map
