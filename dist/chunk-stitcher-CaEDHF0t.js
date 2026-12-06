const z="st-prompt-stitcher",Us="third-party/st-prompt-stitcher",Fs="1.5.2",Gs="st_ps_last_update_check_ts",Vs="st_ps_update_available_cache",Ge=Object.freeze({main:{label:"Main 主提示词",isPureMarker:!1},worldInfoBefore:{label:"世界书 (角色前)",isPureMarker:!0},personaDescription:{label:"User 人设描述",isPureMarker:!0},charDescription:{label:"角色设定描述",isPureMarker:!0},charPersonality:{label:"角色性格",isPureMarker:!0},scenario:{label:"场景设定",isPureMarker:!0},enhanceDefinitions:{label:"Enhance 增强定义",isPureMarker:!1},nsfw:{label:"Auxiliary 辅助提示词",isPureMarker:!1},worldInfoAfter:{label:"世界书 (角色后)",isPureMarker:!0},dialogueExamples:{label:"示例对话",isPureMarker:!0},chatHistory:{label:"聊天记录 (Chat History)",isPureMarker:!0},jailbreak:{label:"底部指令 (Post-History)",isPureMarker:!1}}),zs=Object.freeze(["main","worldInfoBefore","charDescription","charPersonality","scenario","enhanceDefinitions","nsfw","worldInfoAfter","dialogueExamples","chatHistory","jailbreak"]),Hs=Object.freeze(["main","worldInfoBefore","personaDescription","charDescription","charPersonality","scenario","enhanceDefinitions","nsfw","worldInfoAfter","dialogueExamples","chatHistory","jailbreak"]),Ve=Object.freeze({0:"角色前",1:"角色后",2:"注释前",3:"注释后",4:"@D 深度",5:"示例前",6:"示例后",7:"➡️ 锚点"}),qs=Object.freeze({0:"system",1:"user",2:"assistant"}),Js=Object.freeze({system:0,user:1,assistant:2}),Qt=Object.freeze({enabled:!0,showTopbarButton:!0,showWandButton:!0,autoCheckUpdate:!0,lastWorkspaceView:"stitch",ledger:{presets:{},worldbooks:{}}}),e={initialized:!1,disposers:[],modalOpen:!1,workspaceView:"stitch",manageDomain:"preset",manageSearch:"",managePresetFilter:"all_ordered",manageWbFilter:"all",manageSelectedPresetIds:new Set,manageLastClickedPresetId:"",manageSelectedWbUids:new Set,manageLastClickedWbUid:null,manageBatchTargetRow:"1",wbAutoSyncOrderOnMove:!0,wbOrderSortDir:"asc",mode:"preset",convertDir:"preset_to_wb",mobilePane:"left",hostPresetNames:[],hostWorldbookNames:[],apiFetchedWorldbookNames:[],hasFetchedWorldbookListFromApi:!1,hostAccountHandle:"",loadedHostPresets:new Map,loadedHostWorldbooks:new Map,externalFiles:new Map,presetSourceType:"host",presetSourceKey:"",presetSourceFilter:"custom",presetSourceSearch:"",presetSourceGroupMode:"auto",expandedPresetSourceGroupKeys:new Set,sourceGroupsInitializedFor:"",selectedPresetItemIds:new Set,selectedPresetRegexIds:new Set,selectedPresetScriptIds:new Set,lastClickedPresetItemId:"",expandedPresetPreviewIds:new Set,expandedPresetRegexPreviewIds:new Set,expandedPresetScriptPreviewIds:new Set,presetTargetName:"",presetDraft:null,presetAnchorTargetId:"chatHistory",presetAnchorPos:"before",presetDefaultEnable:!0,presetAddSourcePrefix:!1,presetSaveMode:"save_as",presetNewName:"",presetNewNameDirty:!1,presetSwitchActiveAfterSave:!0,presetShowHistoryDrawer:!1,presetTargetGroupMode:"auto",expandedPresetTargetGroupKeys:new Set,targetGroupsInitializedFor:"",expandedTargetPresetIds:new Set,expandedTargetRegexIds:new Set,expandedTargetScriptIds:new Set,wbSourceType:"host",wbSourceKey:"",wbSourceFilter:"all",wbSourceSearch:"",selectedWbItemUids:new Set,lastClickedWbUid:null,expandedWbPreviewUids:new Set,wbTargetName:"",wbUserExplicitlyPickedBlank:!1,wbDraft:null,wbAnchorTargetUid:"__BOTTOM__",wbAnchorPos:"after",wbConflictStrategy:"coexist",wbAddSourcePrefix:!1,wbSaveMode:"save_as",wbNewName:"",wbNewNameDirty:!1,wbShowHistoryDrawer:!1,expandedTargetWbUids:new Set,convToWbTriggerMode:"constant",convToWbDefaultKey:"",convToWbPositionMode:"auto",convToWbDepth:4,convToPresetPositionMode:"auto",convToPresetDepth:4,dragContext:null,pointerDrag:null,pickerOpenFor:"",pickerTab:"preset",pickerSearch:"",insertPickerOpen:!1,insertPickerSearch:"",insertPickerPending:null,insertPickerSelectedRegexIds:new Set,insertPickerSelectedScriptIds:new Set,insertPickerSyncScriptVars:!1,insertPickerSyncPromptGroups:!0,insertPickerMacroMode:"unwrap",justInsertedPresetIds:new Set,justInsertedRegexIds:new Set,justInsertedScriptIds:new Set,justInsertedWbUids:new Set,pendingScrollToInserted:!1,updateAvailable:!1,updateDismissedThisSession:!1,updateScopeGlobal:!1,isCheckingUpdate:!1,isUpdatingExtension:!1,updateCheckTimerId:null,hasShownAutoUpdateToast:!1,hostWorldInfoModule:null,hostPopupModule:null,prevBackHandler:null};function Z(){const i=globalThis.SillyTavern?.getContext?.();if(!i)throw new Error(`[${z}] SillyTavern.getContext() 不可用`);return i}function Ys(){return!!(globalThis.__TAURITAVERN__||globalThis.__TAURITAVERN_MAIN_READY__||globalThis.__TAURI_RUNNING__||globalThis.__TAURI__)}async function Xs(){const i=globalThis.__TAURITAVERN__?.ready??globalThis.__TAURITAVERN_MAIN_READY__;if(i&&typeof i.then=="function")try{await Promise.race([i,new Promise(a=>setTimeout(a,8e3))])}catch(a){console.warn(`[${z}] 等待 TauriTavern 就绪告警:`,a)}}async function es(){if(!e.hostWorldInfoModule)try{e.hostWorldInfoModule=await import("/scripts/world-info.js")}catch{try{e.hostWorldInfoModule=await import("/scripts/world-info.js")}catch{}}if(!e.hostPopupModule)try{e.hostPopupModule=await import("/scripts/popup.js")}catch{try{e.hostPopupModule=await import("/scripts/popup.js")}catch{}}}function A(i){return String(i??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;")}function w(i){return A(i)}function k(i){if(i==null)return i;if(typeof globalThis.structuredClone=="function")try{return globalThis.structuredClone(i)}catch{}return JSON.parse(JSON.stringify(i))}function C(i,a,s="预设与世界书缝合管理"){const r=globalThis.toastr;if(r&&typeof r[i]=="function"){r[i](a,s);return}console.log(`[${z}] [${i}] ${s}: ${a}`)}function ie(){const i=Z().extensionSettings;(!i[z]||typeof i[z]!="object")&&(i[z]=k(Qt));const a=i[z];for(const[s,r]of Object.entries(Qt))a[s]===void 0&&(a[s]=k(r));return(!a.ledger||typeof a.ledger!="object")&&(a.ledger={presets:{},worldbooks:{}}),(!a.ledger.presets||typeof a.ledger.presets!="object")&&(a.ledger.presets={}),(!a.ledger.worldbooks||typeof a.ledger.worldbooks!="object")&&(a.ledger.worldbooks={}),a}function Me(){try{Z().saveSettingsDebounced?.()}catch(i){console.warn(`[${z}] saveSettingsDebounced 失败:`,i)}}function ye(){try{const i=Z();if(typeof i.getRequestHeaders=="function")return{...i.getRequestHeaders(),"Content-Type":"application/json"}}catch{}return{"Content-Type":"application/json"}}function ze(i,a){const s=String(i||"export.json").endsWith(".json")?String(i):`${i}.json`,r=JSON.stringify(a,null,2),t=new Blob([r],{type:"application/json;charset=utf-8"}),n=URL.createObjectURL(t),o=document.createElement("a");o.href=n,o.download=s,o.style.display="none",document.body.appendChild(o),o.click(),setTimeout(()=>{o.remove(),URL.revokeObjectURL(n)},1500)}function He(i,a="未命名"){return String(i??"").trim().replace(/\.(jsonl|json)$/i,"").replace(/[\\/:*?"<>|]+/g,"_").replace(/\s+/g," ").trim()||a}function le(){try{return Z().getPresetManager?.("openai")||null}catch{return null}}function ue(){const i=le();if(!i)return"";try{return String(i.getSelectedPresetName?.()||"").trim()}catch{return""}}const Zs=Object.freeze([["chat_completion_source","chat_completion_source",!0],["temperature","temp_openai",!1],["frequency_penalty","freq_pen_openai",!1],["presence_penalty","pres_pen_openai",!1],["top_p","top_p_openai",!1],["top_k","top_k_openai",!1],["top_a","top_a_openai",!1],["min_p","min_p_openai",!1],["repetition_penalty","repetition_penalty_openai",!1],["max_context_unlocked","max_context_unlocked",!1],["group_models","group_models",!0],["sort_models","sort_models",!0],["openai_model","openai_model",!0],["claude_model","claude_model",!0],["openrouter_model","openrouter_model",!0],["openrouter_use_fallback","openrouter_use_fallback",!0],["openrouter_providers","openrouter_providers",!0],["openrouter_quantizations","openrouter_quantizations",!0],["openrouter_allow_fallbacks","openrouter_allow_fallbacks",!0],["openrouter_middleout","openrouter_middleout",!0],["tool_reasoning_mode","tool_reasoning_mode",!1],["ai21_model","ai21_model",!0],["mistralai_model","mistralai_model",!0],["cohere_model","cohere_model",!0],["perplexity_model","perplexity_model",!0],["groq_model","groq_model",!0],["chutes_model","chutes_model",!0],["siliconflow_model","siliconflow_model",!0],["siliconflow_endpoint","siliconflow_endpoint",!0],["minimax_model","minimax_model",!0],["minimax_endpoint","minimax_endpoint",!0],["electronhub_model","electronhub_model",!0],["nanogpt_model","nanogpt_model",!0],["nanogpt_provider","nanogpt_provider",!0],["nanogpt_payg_override","nanogpt_payg_override",!0],["deepseek_model","deepseek_model",!0],["aimlapi_model","aimlapi_model",!0],["xai_model","xai_model",!0],["pollinations_model","pollinations_model",!0],["pollinations_endpoint","pollinations_endpoint",!0],["moonshot_model","moonshot_model",!0],["fireworks_model","fireworks_model",!0],["cometapi_model","cometapi_model",!0],["custom_model","custom_model",!0],["custom_url","custom_url",!0],["custom_include_body","custom_include_body",!0],["custom_exclude_body","custom_exclude_body",!0],["custom_include_headers","custom_include_headers",!0],["custom_prompt_post_processing","custom_prompt_post_processing",!0],["google_model","google_model",!0],["vertexai_model","vertexai_model",!0],["zai_model","zai_model",!0],["zai_endpoint","zai_endpoint",!0],["workers_ai_model","workers_ai_model",!0],["workers_ai_account_id","workers_ai_account_id",!0],["openai_max_context","openai_max_context",!1],["openai_max_tokens","openai_max_tokens",!1],["names_behavior","names_behavior",!1],["send_if_empty","send_if_empty",!1],["impersonation_prompt","impersonation_prompt",!1],["new_chat_prompt","new_chat_prompt",!1],["new_group_chat_prompt","new_group_chat_prompt",!1],["new_example_chat_prompt","new_example_chat_prompt",!1],["continue_nudge_prompt","continue_nudge_prompt",!1],["bias_preset_selected","bias_preset_selected",!1],["reverse_proxy","reverse_proxy",!0],["wi_format","wi_format",!1],["scenario_format","scenario_format",!1],["personality_format","personality_format",!1],["group_nudge_prompt","group_nudge_prompt",!1],["stream_openai","stream_openai",!1],["prompts","prompts",!1],["prompt_order","prompt_order",!1],["show_external_models","show_external_models",!0],["proxy_password","proxy_password",!0],["assistant_prefill","assistant_prefill",!1],["assistant_impersonation","assistant_impersonation",!1],["use_sysprompt","use_sysprompt",!1],["vertexai_auth_mode","vertexai_auth_mode",!0],["vertexai_region","vertexai_region",!0],["vertexai_express_project_id","vertexai_express_project_id",!0],["squash_system_messages","squash_system_messages",!1],["media_inlining","media_inlining",!1],["inline_image_quality","inline_image_quality",!1],["continue_prefill","continue_prefill",!1],["continue_postfix","continue_postfix",!1],["function_calling","function_calling",!1],["tool_call_recurse_limit","tool_call_recurse_limit",!1],["show_thoughts","show_thoughts",!1],["reasoning_effort","reasoning_effort",!1],["verbosity","verbosity",!1],["enable_web_search","enable_web_search",!1],["seed","seed",!1],["n","n",!1],["bypass_status_check","bypass_status_check",!0],["request_images","request_images",!1],["request_image_aspect_ratio","request_image_aspect_ratio",!1],["request_image_resolution","request_image_resolution",!1],["azure_base_url","azure_base_url",!0],["azure_deployment_name","azure_deployment_name",!0],["azure_api_version","azure_api_version",!0],["azure_openai_model","azure_openai_model",!0]]);function ts(i){if(!i)return null;let a=i;if(typeof a=="string")try{a=JSON.parse(a)}catch{return null}return a&&typeof a=="object"&&!Array.isArray(a)?a:null}function Oe(i){const a=String(i||"").trim();if(!a)return null;const s=le();if(!s)return null;try{const{presets:r,preset_names:t}=s.getPresetList?.("openai")||s.getPresetList?.()||{};let n=null;if(Array.isArray(r)&&t){let o=-1;if(Array.isArray(t))o=t.indexOf(a),o<0&&(o=t.findIndex(d=>String(d||"").trim().toLowerCase()===a.toLowerCase()));else if(typeof t=="object")if(t[a]!==void 0)o=Number(t[a]);else{const d=Object.keys(t).find(c=>c.trim().toLowerCase()===a.toLowerCase());d!==void 0&&(o=Number(t[d]))}Number.isInteger(o)&&o>=0&&r[o]&&(n=ts(r[o]))}if(!n){const o=s.getAllPresets?.();(!Array.isArray(o)||o.includes(a))&&(n=ts(s.getCompletionPresetByName?.(a)))}return n?k(n):null}catch(r){return console.warn(`[${z}] 读取预设 "${a}" 失败:`,r),null}}function qe(i){const a=String(i||"").trim();if(!a)return null;const s=ue();if(!s||s.toLowerCase()!==a.toLowerCase())return null;const r=Oe(s)||Oe(a)||e.loadedHostPresets.get(a)||{};try{const n=Z()?.chatCompletionSettings;if(n&&typeof n=="object"&&!Array.isArray(n)&&Array.isArray(n.prompts)&&n.prompts.length>0){const o=k(r),d=n.bind_preset_to_connection!==!1;for(const[u,y,v]of Zs)v&&!d&&o[u]!==void 0||(n[y]!==void 0?o[u]=k(n[y]):n[u]!==void 0&&(o[u]=k(n[u])));const c={...r.extensions||{},...n.extensions||{}};o.extensions=k(c);const p=H(o),l=p.prompt_order?.find(u=>Number(u?.character_id)===100001),m=p.prompt_order?.find(u=>Number(u?.character_id)===1e5);if(Array.isArray(l?.order)&&Array.isArray(m?.order)){const u=new Map(l.order.map(y=>[String(y?.identifier||""),!!y?.enabled]));for(const y of m.order){const v=String(y?.identifier||"");u.has(v)&&(y.enabled=u.get(v))}}return p}}catch{}const t=le();if(t&&typeof t.getPresetSettings=="function")try{const n=t.getPresetSettings(s);if(n&&typeof n=="object"&&!Array.isArray(n)&&Array.isArray(n.prompts)&&n.prompts.length>0){const o={...r.extensions||{},...n.extensions||{}};return H(k({...r,...n,extensions:o}))}}catch(n){console.warn(`[${z}] pm.getPresetSettings 读取异常:`,n)}return null}function mt(){const i=ue();if(!i)return null;const a=qe(i);return a&&e.loadedHostPresets.set(i,k(a)),a}function je(){const i=le(),a=new Set,s=[],r=t=>{const n=String(t??"").trim();!n||n==="---"||n.startsWith("--")||n.startsWith("—")||a.has(n)||(a.add(n),s.push(n))};if(i){try{const t=i.getAllPresets?.();if(Array.isArray(t))for(const n of t)r(n)}catch(t){console.warn(`[${z}] pm.getAllPresets 读取异常:`,t)}try{const t=(i.getPresetList?.("openai")||i.getPresetList?.())?.preset_names;if(Array.isArray(t))for(const n of t)r(n);else if(t&&typeof t=="object")for(const n of Object.keys(t))r(n)}catch(t){console.warn(`[${z}] pm.getPresetList 读取异常:`,t)}}return document.querySelectorAll("#settings_preset_openai option").forEach(t=>{t.value===""||t.disabled||r(t.textContent)}),e.hostPresetNames=s,s}function be(i){const a=String(i||"").trim();if(!a)return null;const s=qe(a);if(s)return e.loadedHostPresets.set(a,k(s)),k(s);const r=Oe(a);if(r){const t=H(k(r));return e.loadedHostPresets.set(a,t),k(t)}return e.loadedHostPresets.has(a)?k(e.loadedHostPresets.get(a)):null}async function ss(){if(e.hostAccountHandle)return e.hostAccountHandle;try{const i=await fetch("/api/bootstrap/metadata",{credentials:"same-origin",cache:"no-store",headers:{Accept:"application/json"}});if(i.ok){const a=await i.json();if(typeof a?.account=="string"&&a.account.trim())return e.hostAccountHandle=a.account.trim(),e.hostAccountHandle}}catch{}return""}async function ht(i,{forceBackendRefresh:a=!1}={}){const s=String(i||"").trim();if(!s)return null;const r=qe(s);if(r)return e.loadedHostPresets.set(s,k(r)),k(r);if(a){const t=Oe(s);if(t){const n=H(k(t));return e.loadedHostPresets.set(s,n),k(n)}}else{const t=be(s);if(t)return t}try{const t=Z();if(typeof t.readPresetDocument=="function"){const n=await t.readPresetDocument("openai",s);if(n&&typeof n=="object"&&!Array.isArray(n)){const o=H(k(n));return e.loadedHostPresets.set(s,o),k(o)}}}catch{}try{const t=await ss(),n=t?[`/api/presets/get?account=${encodeURIComponent(t)}&apiId=openai&name=${encodeURIComponent(s)}`,`/api/presets/get?apiId=openai&name=${encodeURIComponent(s)}`]:[`/api/presets/get?apiId=openai&name=${encodeURIComponent(s)}`];for(const o of n){const d=await fetch(o,{headers:ye(),cache:"no-store"});if(!d.ok)continue;const c=await d.json(),p=c&&typeof c=="object"&&c.value&&typeof c.value=="object"?c.value:c;if(p&&typeof p=="object"&&!Array.isArray(p)){const l=H(p);return e.loadedHostPresets.set(s,l),k(l)}}}catch(t){console.warn(`[${z}] 异步拉取预设 "${s}" 跳过:`,t)}return be(s)}function rs(i,a){const s=le();if(!s)return!1;try{const{presets:r,preset_names:t}=s.getPresetList?.("openai")||s.getPresetList?.()||{};if(!Array.isArray(r)||!t)return!1;let n=-1;if(Array.isArray(t))n=t.findIndex(o=>String(o||"").trim().toLowerCase()===String(i||"").trim().toLowerCase());else if(typeof t=="object"){const o=Object.keys(t).find(d=>d.trim().toLowerCase()===String(i||"").trim().toLowerCase());o!==void 0&&(n=Number(t[o]))}if(Number.isInteger(n)&&n>=0&&n<r.length)return r[n]=k(a),!0}catch{}return!1}function Qs(i=350){try{const a=Z(),s=a?.eventSource,r=a?.event_types?.OAI_PRESET_CHANGED_AFTER||"oai_preset_changed_after";return!s||typeof s.once!="function"?Promise.resolve():new Promise(t=>{let n=!1,o=0;const d=()=>{if(!n){n=!0,o&&clearTimeout(o);try{s.removeListener?.(r,d)}catch{}t()}};o=setTimeout(d,i),s.once(r,d)})}catch{return Promise.resolve()}}async function wt(i,a,{switchActive:s=!0,silentDiskAndMemoryOnly:r=!1}={}){const t=He(i,"缝合预设"),n=H(k(a)),o=le(),d=ue(),c=!!d&&d.toLowerCase()===t.toLowerCase(),p=y=>{try{const v=Z(),h=ue();if(v?.chatCompletionSettings&&h&&h.toLowerCase()===String(y||"").toLowerCase()){const f={...v.chatCompletionSettings.extensions||{},...n.extensions||{},regex_scripts:k(n.extensions?.regex_scripts||[])};n.extensions?.tavern_helper!==void 0&&(f.tavern_helper=k(n.extensions.tavern_helper)),n.extensions?.baibaiToolkit!==void 0&&(f.baibaiToolkit=k(n.extensions.baibaiToolkit)),v.chatCompletionSettings.extensions=f,v.promptManager?.serviceSettings&&typeof v.promptManager.serviceSettings=="object"&&(v.promptManager.serviceSettings.extensions=k(f)),v.eventTypes?.OAI_PRESET_IMPORT_READY&&v.eventSource?.emit?.(v.eventTypes.OAI_PRESET_IMPORT_READY,{presetName:h,data:n})}}catch{}};if(o&&typeof o.savePreset=="function"){const y=!!Oe(t);if(r||!s&&!c&&y){await o.savePreset(t,n,{skipUpdate:!0}),rs(t,n),je();const f=e.hostPresetNames.includes(t)?t:e.hostPresetNames.find(S=>S.toLowerCase()===t.toLowerCase())||t;return e.loadedHostPresets.set(f,k(n)),p(f),f}const v=Qs(350);await o.savePreset(t,n,{skipUpdate:!1,select:!!s}),await v,je();const h=e.hostPresetNames.includes(t)?t:e.hostPresetNames.find(f=>f.toLowerCase()===t.toLowerCase())||t;if(e.loadedHostPresets.set(h,k(n)),!s&&d&&d.toLowerCase()!==h.toLowerCase())try{const f=o.findPreset?.(d);f!=null&&f!==""&&await o.selectPreset?.(f)}catch{}return p(h),h}const l=await fetch("/api/presets/save",{method:"POST",headers:ye(),body:JSON.stringify({preset:n,name:t,apiId:"openai"})});if(!l.ok)throw new Error(`保存预设失败 (HTTP ${l.status})`);const m=await l.json(),u=String(m?.name||t);return rs(u,n),e.loadedHostPresets.set(u,k(n)),je(),p(u),u}function Je(i){const a=String(i??"").trim();return!!(!a||a==="---"||a.startsWith("--")||a.startsWith("—")||/^[-—\s]*pick to edit/i.test(a)||/^[-—\s]*world info not found/i.test(a)||/^[-—\s]*select/i.test(a)||a.includes("未找到世界书")||a.includes("选择以编辑")||a.includes("请选择"))}function We(){const i=new Set,a=[],s=r=>{const t=String(r??"").trim();Je(t)||i.has(t)||(i.add(t),a.push(t))};if(Array.isArray(e.apiFetchedWorldbookNames))for(const r of e.apiFetchedWorldbookNames)s(r);try{const r=Z();if(typeof r.getWorldInfoNames=="function"){const t=r.getWorldInfoNames();if(Array.isArray(t))for(const n of t)s(n)}if(Array.isArray(r.world_names))for(const t of r.world_names)s(t)}catch{}if(Array.isArray(globalThis.world_names))for(const r of globalThis.world_names)s(r);if(Array.isArray(e.hostWorldInfoModule?.world_names))for(const r of e.hostWorldInfoModule.world_names)s(r);if(a.length===0)for(const r of["#world_editor_select option","#world_info option","#character_world option","#persona_description_lorebook option"])document.querySelectorAll(r).forEach(t=>{t.value===""||t.disabled||s(t.textContent)});return e.hostWorldbookNames=a,a}async function er({force:i=!1}={}){if(!i){const a=We();if(a.length>0)return e.hasFetchedWorldbookListFromApi=!0,a;if(e.hasFetchedWorldbookListFromApi&&e.hostWorldbookNames.length>0)return e.hostWorldbookNames}e.hasFetchedWorldbookListFromApi=!0;try{const a=await fetch("/api/worldinfo/list",{method:"POST",headers:ye(),body:JSON.stringify({}),cache:"no-store"});if(a.ok){const s=await a.json(),r=Array.isArray(s)?s.map(t=>typeof t=="string"?t.trim():String(t?.file_id||t?.name||"").trim()).filter(t=>!Je(t)):Array.isArray(s?.names)?s.names.map(t=>String(t||"").trim()).filter(t=>!Je(t)):[];if(r.length>0)return e.apiFetchedWorldbookNames=r,We()}}catch{}return We()}function tr(i){try{const a=document.getElementById("WorldInfo");if(!(a&&!a.classList?.contains("closedDrawer")))return null;const s=document.querySelector("#world_editor_select option:checked")?.textContent?.trim();if(!s||s!==i)return null;const r=e.hostWorldInfoModule?.worldInfoCache;if(r?.has?.(i)){const t=r.get(i);if(t&&typeof t=="object")return Q(t)}}catch{}return null}async function Ce(i,{forceRefresh:a=!1}={}){const s=String(i||"").trim().replace(/\.json$/i,"");if(!s||s==="__NEW_BLANK__"||Je(s))return{entries:{}};if(!a&&e.loadedHostWorldbooks.has(s))return k(e.loadedHostWorldbooks.get(s));const r=t=>{const n=tr(s);if(!n)return t;const o=Object.keys(n.entries||{}).length,d=Object.keys(t.entries||{}).length;return o!==d||JSON.stringify(n)!==JSON.stringify(t)?n:t};try{const t=await fetch("/api/worldinfo/get",{method:"POST",headers:ye(),body:JSON.stringify({name:s}),cache:"no-store"});if(t.ok){const n=await t.json(),o=n&&typeof n=="object"&&n.value&&typeof n.value=="object"?n.value:n;if(o&&typeof o=="object"){const d=r(Q(o));return e.loadedHostWorldbooks.set(s,d),k(d)}}}catch{}try{const t=Z();if(typeof t.loadWorldInfo=="function"){a&&e.hostWorldInfoModule?.worldInfoCache?.delete?.(s);const n=await t.loadWorldInfo(s);if(n&&typeof n=="object"){const o=Q(n);return e.loadedHostWorldbooks.set(s,o),k(o)}}}catch(t){console.warn(`[${z}] loadWorldInfo("${s}") 失败:`,t)}try{const t=await ss();if(t){const n=await fetch(`/api/worldinfo/get?account=${encodeURIComponent(t)}&name=${encodeURIComponent(s)}`,{headers:ye(),cache:"no-store"});if(n.ok){const o=await n.json(),d=o&&typeof o=="object"&&o.value&&typeof o.value=="object"?o.value:o;if(d&&typeof d=="object"){const c=Q(d);return e.loadedHostWorldbooks.set(s,c),k(c)}}}}catch{}if(e.loadedHostWorldbooks.has(s))return k(e.loadedHostWorldbooks.get(s));throw new Error(`读取世界书 "${s}" 失败`)}async function as(i,a){const s=He(i,"缝合世界书"),r=Q(k(a)),t=Z();let n=!1;if(typeof t.saveWorldInfo=="function")try{await t.saveWorldInfo(s,r,!0),n=!0}catch(o){console.warn(`[${z}] ctx.saveWorldInfo 回退到 /api/worldinfo/edit:`,o)}if(!n){const o=await fetch("/api/worldinfo/edit",{method:"POST",headers:ye(),body:JSON.stringify({name:s,data:r})});if(!o.ok)throw new Error(`保存世界书失败 (HTTP ${o.status})`)}e.loadedHostWorldbooks.set(s,k(r));try{await es(),e.hostWorldInfoModule?.worldInfoCache?.delete?.(s),typeof t.updateWorldInfoList=="function"?await t.updateWorldInfoList():typeof e.hostWorldInfoModule?.updateWorldInfoList=="function"&&await e.hostWorldInfoModule.updateWorldInfoList()}catch(o){console.warn(`[${z}] 刷新世界书下拉列表提示:`,o)}return We(),e.hostWorldbookNames.includes(s)||e.hostWorldbookNames.push(s),s}function yt(i){return!i||typeof i!="object"?!1:i.marker===!0?!0:!!Ge[i.identifier]?.isPureMarker}function ns(i){return!i||typeof i!="object"?!1:yt(i)||i.system_prompt===!0?!0:!!Ge[i.identifier]}function te(i){if(!i||!Array.isArray(i.prompt_order))return null;const a=i.prompt_order.find(s=>Number(s?.character_id)===100001)||i.prompt_order.find(s=>Number(s?.character_id)===1e5)||i.prompt_order[0];return Array.isArray(a?.order)?a.order:null}function H(i){const a=i&&typeof i=="object"?i:{};Array.isArray(a.prompts)||(a.prompts=[]);const s=new Set(a.prompts.map(d=>String(d?.identifier||"")).filter(Boolean));for(const[d,c]of Object.entries(Ge))s.has(d)||(c.isPureMarker?a.prompts.push({identifier:d,name:c.label,system_prompt:!0,marker:!0}):a.prompts.push({identifier:d,name:c.label,system_prompt:!0,marker:!1,role:"system",content:""}),s.add(d));Array.isArray(a.prompt_order)||(a.prompt_order=[]);const r=(d,c)=>{let p=a.prompt_order.find(l=>Number(l?.character_id)===d);if(!p){const l=te(a);p={character_id:d,order:l?k(l):c.map(m=>({identifier:m,enabled:m!=="enhanceDefinitions"}))},a.prompt_order.push(p)}Array.isArray(p.order)||(p.order=c.map(l=>({identifier:l,enabled:l!=="enhanceDefinitions"})))};r(1e5,zs),r(100001,Hs),(!a.extensions||typeof a.extensions!="object"||Array.isArray(a.extensions))&&(a.extensions={});const t=Array.isArray(a.extensions.regex_scripts)?a.extensions.regex_scripts:Array.isArray(a.regex_scripts)?a.regex_scripts:Array.isArray(a.extensions.regex)?a.extensions.regex:[],n=new Set;a.extensions.regex_scripts=t.filter(d=>d&&typeof d=="object"&&!Array.isArray(d)).map((d,c)=>Qe(d,c,n));const o=q(a);if(o.present){const d=new Set,c=o.scripts.filter(p=>p&&typeof p=="object"&&!Array.isArray(p)).map((p,l)=>Ye(p,l,d));ge(a.extensions,{scripts:c,variables:o.variables,baseContainer:o})}return a}function is(i){return!i||typeof i!="object"||Array.isArray(i)?{}:(i.type==="script"||i.type==="folder")&&i.value&&typeof i.value=="object"&&!Array.isArray(i.value)?{...k(i.value),type:i.type}:k(i)}function _e(i){if(!i||typeof i!="object"||Array.isArray(i))return!1;const a=(i.type==="script"||i.type==="folder")&&i.value&&typeof i.value=="object"&&!Array.isArray(i.value)?{...i.value,type:i.type}:i;return a.type==="script"&&typeof a.content=="string"||a.type==="folder"&&(Array.isArray(a.scripts)||Array.isArray(a.value))?!0:typeof a.content=="string"&&(Object.hasOwn(a,"button")||Object.hasOwn(a,"buttons")||Object.hasOwn(a,"export_with"))&&!Object.hasOwn(a,"key")&&!Object.hasOwn(a,"uid")&&!Object.hasOwn(a,"findRegex")}function q(i){const a=i?.extensions?.tavern_helper??i?.tavern_helper;if(a==null)return{present:!1,isTupleArray:!1,scripts:[],variables:{},restObj:{},restTuples:[]};if(Array.isArray(a)){let s=[],r={};const t=[];for(const n of a)if(Array.isArray(n)&&n.length>=2){const[o,d]=n;o==="scripts"&&Array.isArray(d)?s=k(d):o==="variables"&&d&&typeof d=="object"&&!Array.isArray(d)?r=k(d):t.push(k(n))}return{present:!0,isTupleArray:!0,scripts:s,variables:r,restObj:{},restTuples:t}}if(typeof a=="object"){const s=k(a),r=Array.isArray(s.scripts)?s.scripts:[],t=s.variables&&typeof s.variables=="object"&&!Array.isArray(s.variables)?s.variables:{};return delete s.scripts,delete s.variables,{present:!0,isTupleArray:!1,scripts:r,variables:t,restObj:s,restTuples:[]}}return{present:!1,isTupleArray:!1,scripts:[],variables:{},restObj:{},restTuples:[]}}function ge(i,{scripts:a=[],variables:s={},baseContainer:r=null}={}){if(!i||typeof i!="object")return;const t=Array.isArray(a)&&a.length>0,n=s&&typeof s=="object"&&Object.keys(s).length>0;if(!(!r?.present&&!t&&!n)){if(r?.isTupleArray){i.tavern_helper=[...r.restTuples||[],["scripts",k(a)],["variables",k(s||{})]];return}i.tavern_helper={...r?.restObj||{},scripts:k(a),variables:k(s||{})}}}function os(i,a){if(i&&typeof i=="object"&&!Array.isArray(i)){const s=Array.isArray(i.buttons)?i.buttons.filter(r=>r&&typeof r=="object").map(r=>({...r,name:String(r.name??"").trim(),visible:r.visible!==!1})).filter(r=>r.name):[];return{...i,enabled:i.enabled!==!1,buttons:s}}return Array.isArray(a)?{enabled:!0,buttons:a.filter(s=>s&&typeof s=="object").map(s=>({...s,name:String(s.name??"").trim(),visible:s.visible!==!1})).filter(s=>s.name)}:{enabled:!0,buttons:[]}}function Ye(i,a=0,s=null){const r=is(i),t=(d,c="sc",p=0)=>{const l=String(d||"").trim();if(l&&(!s||!s.has(l)))return s&&s.add(l),l;let m="",u=0;do m=`st_ps_${c}_${Date.now().toString(36)}_${a}_${p}_${Math.random().toString(36).slice(2,6)}${u?`_${u}`:""}`,u+=1;while(s&&s.has(m));return s&&s.add(m),m};if(r.type==="folder"||Array.isArray(r.scripts)||Array.isArray(r.value)){const d=t(r.id,"fd",0),c=(Array.isArray(r.scripts)?r.scripts:Array.isArray(r.value)?r.value:[]).filter(l=>l&&typeof l=="object"&&!Array.isArray(l)).map((l,m)=>{const u=is(l),y=t(u.id,"sc",m+1),v=os(u.button,u.buttons);return{...u,type:"script",id:y,name:String(u.name??`子脚本_${m+1}`).trim(),enabled:u.enabled!==!1,content:String(u.content??""),info:String(u.info??""),button:v,data:u.data&&typeof u.data=="object"&&!Array.isArray(u.data)?u.data:{},export_with:u.export_with&&typeof u.export_with=="object"?{...u.export_with,data:u.export_with.data!==!1,button:u.export_with.button!==!1}:{data:!0,button:!0}}}),p={...r,type:"folder",id:d,name:String(r.name??`脚本夹_${a+1}`).trim(),enabled:r.enabled!==!1,icon:String(r.icon??"fa-folder"),color:String(r.color??""),scripts:c};return Object.hasOwn(r,"value")&&!Object.hasOwn(r,"scripts")?delete p.value:Object.hasOwn(r,"value")&&(p.value=k(c)),p}const n=t(r.id,"sc",0),o=os(r.button,r.buttons);return{...r,type:"script",id:n,name:String(r.name??`助手脚本_${a+1}`).trim(),enabled:r.enabled!==!1,content:String(r.content??""),info:String(r.info??""),button:o,data:r.data&&typeof r.data=="object"&&!Array.isArray(r.data)?r.data:{},export_with:r.export_with&&typeof r.export_with=="object"?{...r.export_with,data:r.export_with.data!==!1,button:r.export_with.button!==!1}:{data:!0,button:!0}}}function Be(i){return q(i).variables||{}}function oe(i){if(!i||typeof i!="object")return[];const a=q(i);if(!a.scripts.length)return[];const s=new Set;return a.scripts.filter(r=>r&&typeof r=="object"&&!Array.isArray(r)).map((r,t)=>{const n=Ye(r,t,s);if(n.type==="folder"){const l=Array.isArray(n.scripts)?n.scripts:[],m=[];let u=0,y=0;for(const h of l){const f=String(h.content||"");if(u+=f.length,y+=f?f.split(/\r?\n/).length:0,h.button?.enabled!==!1&&Array.isArray(h.button?.buttons))for(const S of h.button.buttons)S?.name&&m.push(S.name)}const v=l.map((h,f)=>`// [${f+1}/${l.length}] ${h.name} (${h.enabled!==!1?"启用":"停用"})
${String(h.content||"")}`).join(`

`);return{id:n.id,isFolder:!0,name:n.name,enabled:n.enabled!==!1,content:v,info:"",childCount:l.length,lineCount:y,charCount:u,buttonNames:m,scopeLabel:`脚本夹·${l.length}项`,raw:n}}const o=String(n.content||""),d=o?o.split(/\r?\n/).length:0,c=n.button?.enabled!==!1&&Array.isArray(n.button?.buttons)?n.button.buttons.map(l=>String(l?.name||"").trim()).filter(Boolean):[],p=c.length===0?"无按钮":c.length===1?`按钮:${c[0]}`:`按钮:${c[0]}+${c.length-1}`;return{id:n.id,isFolder:!1,name:n.name,enabled:n.enabled!==!1,content:o,info:String(n.info||""),childCount:0,lineCount:d,charCount:o.length,buttonNames:c,scopeLabel:p,raw:n}})}function _t(i){const a=String(i??""),s=[];let r=0;for(;r<a.length-1;){if(a[r]==="{"&&a[r+1]==="{"){const t=r;let n=r+2,o=1;for(;n<a.length-1&&o>0;)a[n]==="{"&&a[n+1]==="{"?(o+=1,n+=2):a[n]==="}"&&a[n+1]==="}"?(o-=1,n+=2):n+=1;if(o===0){s.push({start:t,end:n,inner:a.slice(t+2,n-2),raw:a.slice(t,n)}),r=n;continue}}r+=1}return s}function vt(i){const a=String(i??""),s=a.trim();if(!s)return{kind:"other"};if(s.startsWith("//"))return{kind:"comment"};if(s.toLowerCase()==="trim")return{kind:"trim"};const r=a.indexOf("::");if(r<0)return{kind:"other"};const t=a.slice(0,r).trim().toLowerCase(),n=a.slice(r+2);if(t==="setvar"||t==="addvar"||t==="setglobalvar"||t==="addglobalvar"){const o=n.indexOf("::"),d=(o>=0?n.slice(0,o):n).trim(),c=o>=0?n.slice(o+2):"";return d?{kind:"write",op:t,varName:d,valBody:c,isReset:c.trim().length===0}:{kind:"other"}}if(t==="getvar"||t==="getglobalvar"||t==="var"){const o=n.indexOf("::"),d=(o>=0?n.slice(0,o):n).trim();return d?{kind:"read",op:t,varName:d}:{kind:"other"}}return{kind:"other"}}function Xe(i,a){const s=_t(i);for(const r of s){const t=vt(r.inner);t.kind==="read"?a.add(t.varName):t.kind==="write"&&t.valBody?Xe(t.valBody,a):r.inner.includes("{{")&&Xe(r.inner,a)}}function ke(i){const a=String(i??"");if(!a.includes("{{"))return{setVarsNonEmpty:[],resetVars:[],getVars:[],isPureSetvarWrapper:!1,isPureResetHeader:!1};const s=_t(a),r=[],t=[],n=new Set;let o=0;const d=[];for(const u of s){u.start>o&&d.push(a.slice(o,u.start)),o=u.end;const y=vt(u.inner);y.kind==="write"?y.isReset?t.push(y.varName):(r.push({name:y.varName,body:y.valBody,op:y.op}),Xe(y.valBody,n)):y.kind==="read"?n.add(y.varName):y.kind==="trim"||y.kind==="comment"||(d.push(u.raw),u.inner.includes("{{")&&Xe(u.inner,n))}o<a.length&&d.push(a.slice(o));const c=d.join("").trim(),p=[...n],l=c.length===0&&r.length>0&&p.length===0,m=c.length===0&&r.length===0&&t.length>0&&p.length===0;return{setVarsNonEmpty:r,resetVars:t,getVars:p,isPureSetvarWrapper:l,isPureResetHeader:m}}function ds(i){const a=String(i??"");if(!a.includes("{{"))return a;const s=_t(a);if(s.length===0)return a;let r=0;const t=[];for(const n of s){n.start>r&&t.push(a.slice(r,n.start)),r=n.end;const o=vt(n.inner);if(o.kind==="write"){if(!o.isReset){const d=o.valBody.replace(/^\r?\n/,"").replace(/\r?\n$/,"");t.push(d)}}else o.kind==="trim"||t.push(n.raw)}return r<a.length&&t.push(a.slice(r)),t.join("").replace(/^\s*\r?\n/,"").trim()}function $t(i){const a=new Map,s=new Map,r=new Map,t=new Map,n=(o,d,c)=>{const p=String(d||"").trim().toLowerCase();p&&(o.has(p)||o.set(p,new Set),o.get(p).add(c))};for(const o of i||[]){if(!o||o.isPureMarker)continue;const d=ke(o.content);a.set(o.identifier,d);for(const c of d.setVarsNonEmpty)n(r,c.name,o.identifier);for(const c of d.resetVars)n(t,c,o.identifier);for(const c of d.getVars)n(s,c,o.identifier)}return{byItemId:a,readersByVar:s,writersByVar:r,resetsByVar:t}}function St(i,a,s){if(!Array.isArray(i)||i.length===0)return{isolatedWrapperItems:[],companionChainItems:[],unfedGateItems:[],suggestedEnabledWriterItems:[]};const r=Array.isArray(a)?a:[],t=new Map(r.map(S=>[S.identifier,S])),n=$t(r),o=E(s),d=$t(o),c=new Set(i.map(S=>S.identifier)),p=new Set,l=new Set;for(const S of i){const g=n.byItemId.get(S.identifier)||ke(S.content);for(const I of g.getVars)p.add(I.trim().toLowerCase());for(const I of g.setVarsNonEmpty)l.add(I.name.trim().toLowerCase())}const m=[],u=new Set;for(const S of i){const g=n.byItemId.get(S.identifier)||ke(S.content);if(!g.isPureSetvarWrapper)continue;const I=g.setVarsNonEmpty.filter(x=>{const N=x.name.trim().toLowerCase();return!p.has(N)&&!d.readersByVar.has(N)});if(I.length>0){m.push({item:S,varNames:I.map(x=>x.name)});for(const x of I){const N=x.name.trim().toLowerCase();for(const P of n.readersByVar.get(N)||[])c.has(P)||u.add(P);for(const P of n.resetsByVar.get(N)||[])n.byItemId.get(P)?.isPureResetHeader&&!c.has(P)&&u.add(P)}}}const y=r.filter(S=>u.has(S.identifier)),v=[],h=new Set;for(const S of i){const g=n.byItemId.get(S.identifier)||ke(S.content);if(g.getVars.length===0)continue;const I=g.getVars.filter(x=>{const N=x.trim().toLowerCase();return!l.has(N)&&!d.writersByVar.has(N)});if(I.length>0){v.push({item:S,missingReadVars:I});for(const x of I){const N=x.trim().toLowerCase();for(const P of n.writersByVar.get(N)||[]){const T=t.get(P);T&&T.enabled&&!c.has(P)&&h.add(P)}for(const P of n.resetsByVar.get(N)||[])n.byItemId.get(P)?.isPureResetHeader&&!c.has(P)&&h.add(P)}}}const f=r.filter(S=>h.has(S.identifier));return{isolatedWrapperItems:m,companionChainItems:y,unfedGateItems:v,suggestedEnabledWriterItems:f}}function cs(i){const a=String(i||"").trim();return a.replace(/^[┏┗┌└╔╚╭╰]+/,"").replace(/[┓┛┐┘╗╝╮╯]+$/,"").replace(/^[-─━═<【〖]+/,"").replace(/[-─━═>】〗]+$/,"").trim()||a}function xt(i){const a=String(i||"").trim();return a?!!(/^[┏┌╔╭]/.test(a)||/开始[】〗>\-─━═]*$/u.test(a)&&!a.includes("打开前置开始")):!1}function kt(i){const a=String(i||"").trim();return a?!!(/^[┗└╚╰]/.test(a)||/结束[】〗>\-─━═]*$/u.test(a)&&!a.includes("打开后置结束")):!1}function ps(i){if(!i||i.isBuiltin||i.isPureMarker||i.charCount>0)return!1;const a=String(i.name||"").trim();return!a||xt(a)||kt(a)?!1:/^(?:——|──|━━|══|--|<==|【|〖|◈|❖|✦|▼|▲)/.test(a)}function ls(i,a){const s=i?.extensions?.entryGrouping;if(!s||!Array.isArray(a)||!a.length)return null;const r=Array.isArray(s)?s:Array.isArray(s.groups)?s.groups:Array.isArray(s.entries)?s.entries:Array.isArray(s.entryGroups)?s.entryGroups:Array.isArray(s.items)?s.items:[];if(!r.length)return null;const t=a.map(p=>p.identifier),n=new Set(t),o=new Set,d=[],c={};return r.forEach((p,l)=>{if(!p||typeof p!="object")return;const m=String(p.id||`compat_grp_${l}`),u=String(p.name||"未命名分组").trim()||"未命名分组";let y=[];if(Array.isArray(p.memberIdentifiers))y=p.memberIdentifiers.map(v=>String(v||"")).filter(v=>n.has(v)&&!o.has(v));else if(p.startIdentifier&&p.endIdentifier){const v=t.indexOf(String(p.startIdentifier)),h=t.indexOf(String(p.endIdentifier));if(v>=0&&h>=0){const f=String(p.mode||"inclusive").toLowerCase()==="exclusive",S=Math.min(v,h)+(f?1:0),g=Math.max(v,h)-(f?1:0);S<=g&&(y=t.slice(S,g+1).filter(I=>!o.has(I)))}}if(y.length){d.push({id:m,name:u,order:d.length,collapsed:!0,enabled:p.enabled!==!1});for(const v of y)o.add(v),c[v]={groupId:m}}}),d.length>0?{groups:d,prompts:c,fromCompat:!0}:null}function re(i,a){const s=Array.isArray(i)?i:[];if(s.length===0)return{hasGroups:!1,hasExplicitGroup:!1,groupCount:0,entries:[]};const r=a?.extensions?.baibaiToolkit?.presetPromptGroups,t=Array.isArray(r?.groups)&&r.groups.length>0&&r?.prompts&&typeof r.prompts=="object"&&Object.keys(r.prompts).length>0,n=t?r:ls(a,s),o=new Map;if(Array.isArray(n?.groups))for(const h of n.groups)h&&h.id&&o.set(String(h.id),{id:String(h.id),name:String(h.name||"未命名分组").trim()||"未命名分组",enabled:h.enabled!==!1,isNativeBaibai:!!t});const d=n?.prompts&&typeof n.prompts=="object"?n.prompts:{},c=new Array(s.length).fill(null);s.forEach((h,f)=>{const S=String(d?.[h.identifier]?.groupId||"").trim();if(S&&o.has(S)){const g=o.get(S);c[f]={baseKey:`bbt:${g.id}`,groupName:g.name,sourceGroupId:g.id,groupEnabled:g.enabled,isBaibaiGroup:!0,isNativeBaibai:g.isNativeBaibai}}});let p=0;for(;p<s.length;){if(c[p]||s[p].isPureMarker){p+=1;continue}const h=s[p];if(xt(h.name)){const f=cs(h.name);let S=-1;for(let g=p+1;g<Math.min(s.length,p+120)&&!(c[g]||s[g].isPureMarker);g+=1)if(kt(s[g].name)){S=g;break}if(S>p){const g=`vis_pair:${p}:${f}`;for(let I=p;I<=S;I+=1)c[I]={baseKey:g,groupName:f,sourceGroupId:"",isBaibaiGroup:!1};p=S+1;continue}}if(ps(h)){const f=cs(h.name);let S=p;for(let g=p+1;g<Math.min(s.length,p+80)&&!(c[g]||s[g].isPureMarker||s[g].isBuiltin||xt(s[g].name)||kt(s[g].name)||ps(s[g]));g+=1)S=g;if(S>p){const g=`vis_div:${p}:${f}`;for(let I=p;I<=S;I+=1)c[I]={baseKey:g,groupName:f,sourceGroupId:"",isBaibaiGroup:!1};p=S+1;continue}}p+=1}const l=[],m=new Map;let u=0,y=0;for(;y<s.length;){const h=c[y];if(!h){l.push({kind:"item",item:s[y]}),y+=1;continue}const f=[s[y]];let S=y+1;for(;S<s.length&&c[S]?.baseKey===h.baseKey;)f.push(s[S]),S+=1;if(!h.isBaibaiGroup&&f.length<2){for(const x of f)l.push({kind:"item",item:x});y=S;continue}const g=(m.get(h.baseKey)||0)+1;m.set(h.baseKey,g);const I=g===1?h.baseKey:`${h.baseKey}#${g}`;l.push({kind:"group",groupKey:I,groupName:h.groupName,sourceGroupId:h.sourceGroupId,groupEnabled:h.groupEnabled!==!1,isBaibaiGroup:h.isBaibaiGroup,isNativeBaibai:!!h.isNativeBaibai,items:f}),u+=1,y=S}const v=l.some(h=>h.kind==="group"&&h.isBaibaiGroup);return{hasGroups:v||u>=2||u>=1&&s.length>=12,hasExplicitGroup:v,groupCount:u,entries:l}}function It(i){const a=new Map,s=E(i),r=re(s,i);for(const t of r.entries)if(t.kind==="group"&&t.groupName)for(const n of t.items)n.isPureMarker||a.set(n.identifier,t.groupName);return a}function us(i,a,s){const r=String(s||"").trim();if(!r||!Array.isArray(a)||a.length===0)return;(!i.extensions||typeof i.extensions!="object")&&(i.extensions={}),(!i.extensions.baibaiToolkit||typeof i.extensions.baibaiToolkit!="object")&&(i.extensions.baibaiToolkit={});const t=i.extensions.baibaiToolkit;(!t.presetPromptGroups||typeof t.presetPromptGroups!="object")&&(t.presetPromptGroups={version:1,groups:[],prompts:{}});const n=t.presetPromptGroups;Array.isArray(n.groups)||(n.groups=[]),(!n.prompts||typeof n.prompts!="object")&&(n.prompts={});let o=n.groups.find(d=>String(d?.name||"").trim().toLowerCase()===r.toLowerCase());o||(o={id:`st_ps_grp_${Date.now().toString(36)}_${Math.random().toString(36).slice(2,6)}`,name:r,order:n.groups.length,collapsed:!0,enabled:!0},n.groups.push(o));for(const d of a)n.prompts[d]={groupId:o.id}}function Ze(i){(!i.extensions||typeof i.extensions!="object")&&(i.extensions={}),(!i.extensions.baibaiToolkit||typeof i.extensions.baibaiToolkit!="object")&&(i.extensions.baibaiToolkit={});const a=i.extensions.baibaiToolkit;if(!a.presetPromptGroups||typeof a.presetPromptGroups!="object"){const r=E(i).filter(n=>n.inOrder),t=ls(i,r);a.presetPromptGroups=t?{version:1,groups:k(t.groups),prompts:k(t.prompts)}:{version:1,groups:[],prompts:{}}}const s=a.presetPromptGroups;return Array.isArray(s.groups)||(s.groups=[]),(!s.prompts||typeof s.prompts!="object")&&(s.prompts={}),s}function sr(i,a){const s=Ze(i);for(const t of a)delete s.prompts[t];const r=new Set(Object.values(s.prompts).map(t=>String(t?.groupId||"")).filter(Boolean));s.groups=s.groups.filter(t=>r.has(String(t?.id||""))).map((t,n)=>({...t,order:n}))}function rr(i,a){const s=Ze(i),r=s.groups.find(o=>String(o?.id||"")===String(a));if(!r)return!1;const t=r.enabled===!1;r.enabled=t;const n=new Set(Object.entries(s.prompts).filter(([,o])=>String(o?.groupId||"")===String(a)).map(([o])=>String(o)));if(n.size>0){const o=new Set((i.prompts||[]).filter(d=>d&&yt(d)).map(d=>String(d.identifier||"")));for(const d of i.prompt_order||[])if(Array.isArray(d?.order))for(const c of d.order){const p=String(c?.identifier||"");n.has(p)&&!o.has(p)&&(c.enabled=t)}}return t}function ar(i,a,s){const r=String(s||"").trim();if(!r)return!1;const t=Ze(i).groups.find(n=>String(n?.id||"")===String(a));return t?(t.name=r,!0):!1}function nr(i,a){const s=Ze(i),r=String(a||"");s.groups=s.groups.filter(t=>String(t?.id||"")!==r).map((t,n)=>({...t,order:n}));for(const[t,n]of Object.entries(s.prompts))String(n?.groupId||"")===r&&delete s.prompts[t]}function bs(i,a){const s=i?.extensions?.baibaiToolkit?.presetPromptGroups;if(!(!s||typeof s!="object")){if(s.prompts&&typeof s.prompts=="object")for(const r of a)delete s.prompts[r];if(Array.isArray(s.groups)&&s.prompts){const r=new Set(Object.values(s.prompts).map(t=>String(t?.groupId||"")).filter(Boolean));s.groups=s.groups.filter(t=>!String(t?.id||"").startsWith("st_ps_grp_")||r.has(String(t.id)))}}}function At(i){return!i||typeof i!="object"||Array.isArray(i)?!1:Object.hasOwn(i,"findRegex")||Object.hasOwn(i,"scriptName")||Object.hasOwn(i,"regex")&&Object.hasOwn(i,"replaceString")}function Qe(i,a=0,s=null){const r=i&&typeof i=="object"?k(i):{};let t=String(r.id||"").trim();(!t||s&&s.has(t))&&(t=`st_ps_rx_${Date.now().toString(36)}_${a}_${Math.random().toString(36).slice(2,6)}`),s&&s.add(t);const n=String(r.scriptName??r.name??`正则脚本_${a+1}`).trim(),o=String(r.findRegex??r.regex??""),d=String(r.replaceString??r.replace??""),c=Array.isArray(r.trimStrings)?r.trimStrings.map(l=>String(l??"")):typeof r.trimStrings=="string"&&r.trimStrings.trim()?r.trimStrings.split(`
`):[],p=Array.isArray(r.placement)&&r.placement.length>0?r.placement.map(l=>Number(l)).filter(Number.isInteger):[2];return{...r,id:t,scriptName:n,findRegex:o,replaceString:d,trimStrings:c,placement:p,disabled:!!r.disabled,markdownOnly:!!r.markdownOnly,promptOnly:!!r.promptOnly,runOnEdit:r.runOnEdit!==void 0?!!r.runOnEdit:!0,substituteRegex:Number.isFinite(Number(r.substituteRegex))?Number(r.substituteRegex):0,minDepth:r.minDepth===null||r.minDepth===void 0||r.minDepth===""?null:Number(r.minDepth),maxDepth:r.maxDepth===null||r.maxDepth===void 0||r.maxDepth===""?null:Number(r.maxDepth)}}function ir(i){const a=Array.isArray(i?.placement)?i.placement:[2],s=[];a.includes(2)&&s.push("AI输出"),a.includes(1)&&s.push("用户输入"),a.includes(5)&&s.push("世界书"),a.includes(6)&&s.push("思维链"),s.length===0&&s.push("AI输出");const r=i?.markdownOnly?"仅显示":i?.promptOnly?"仅提示词":"";return r?`${s[0]}·${r}`:s.join("/")}function ne(i){if(!i||typeof i!="object")return[];const a=Array.isArray(i?.extensions?.regex_scripts)?i.extensions.regex_scripts:Array.isArray(i?.regex_scripts)?i.regex_scripts:[],s=new Set;return a.filter(r=>r&&typeof r=="object"&&!Array.isArray(r)).map((r,t)=>{const n=Qe(r,t,s);return{id:n.id,scriptName:n.scriptName,findRegex:n.findRegex,replaceString:n.replaceString,placement:n.placement,enabled:!n.disabled,markdownOnly:n.markdownOnly,promptOnly:n.promptOnly,scopeLabel:ir(n),raw:n}})}function gs(i,a){if(!i||i.isPureMarker||!Array.isArray(a)||a.length===0)return[];const s=String(i.content||""),r=de(i.name||""),t=new Set(["br","hr","div","span","b","i","u","p","a","ul","ol","li"]),n=new Set,o=s.matchAll(/<\/?([A-Za-z][A-Za-z0-9_-]{1,24})\b/g);for(const p of o){const l=String(p[1]||"").toLowerCase();l&&!t.has(l)&&n.add(l)}const d=new Set(["预设","模块","条目","提示","提示词","指令","规则","通用","全局","轻量"]),c=(r.match(/[\u4e00-\u9fa5]{2,8}|[A-Za-z]{3,16}/g)||[]).map(p=>p.toLowerCase()).filter(p=>!d.has(p));return a.filter(p=>{const l=String(p.findRegex||"").toLowerCase(),m=String(p.scriptName||"").toLowerCase();for(const u of n)if(l.includes(u)||m.includes(u))return!0;for(const u of c)if(u.length>=2&&(m.includes(u)||l.includes(u)))return!0;return!1})}function E(i){if(!i||typeof i!="object")return[];const a=Array.isArray(i.prompts)?i.prompts:[],s=new Map;for(const d of a){const c=String(d?.identifier||"").trim();c&&s.set(c,d)}const r=te(i)||[],t=new Set,n=[],o=(d,c,p)=>{const l=String(d.identifier),m=yt(d),u=ns(d),y=Ge[l],v=String(d.content??""),h=Number(d.injection_position??0)===1?1:0,f=Number.isFinite(Number(d.injection_depth))?Number(d.injection_depth):4,S=Number.isFinite(Number(d.injection_order))?Number(d.injection_order):100,g=["system","user","assistant"].includes(String(d.role||"").toLowerCase())?String(d.role).toLowerCase():"system";return{identifier:l,name:String(d.name||y?.label||l),slotLabel:y?.label||"",role:g,content:v,charCount:v.length,enabled:!!c,inOrder:p,isPureMarker:m,isBuiltin:u,injectionPosition:h,injectionDepth:f,injectionOrder:S,forbidOverrides:!!d.forbid_overrides,raw:d}};for(const d of r){const c=String(d?.identifier||"").trim();if(!c||t.has(c))continue;const p=s.get(c);p&&(t.add(c),n.push(o(p,d?.enabled!==!1,!0)))}for(const[d,c]of s.entries())t.has(d)||(t.add(d),n.push(o(c,c?.enabled===!0,!1)));return n}function or(i,a=0){let s="",r=0;do{const t=Math.random().toString(36).slice(2,7);s=`st_ps_${Date.now().toString(36)}_${a}_${t}${r?`_${r}`:""}`,r+=1}while(i.has(s));return i.add(s),s}function dr(i,a,s,r,t=[]){const n=Array.isArray(i)?[...i]:[],o=new Set(n.map(m=>String(m?.identifier||""))),d=a.filter(m=>!o.has(m.identifier));if(d.length===0)return n;if(s==="__TOP__")return n.unshift(...d),n;if(s==="__BOTTOM__"||!s)return n.push(...d),n;const c=n.findIndex(m=>String(m?.identifier||"")===s);if(c>=0){const m=r==="after"?c+1:c;return n.splice(m,0,...d),n}const p=t.findIndex(m=>String(m?.identifier||"")===s);if(p>=0){const m=r==="after"?p+1:p;for(let u=m;u<t.length;u+=1){const y=String(t[u]?.identifier||""),v=n.findIndex(h=>String(h?.identifier||"")===y);if(v>=0)return n.splice(v,0,...d),n}}const l=n.findIndex(m=>m?.identifier==="chatHistory");return l>=0?(n.splice(l,0,...d),n):(n.push(...d),n)}function Ke(){const i=e.presetDraft,a=e.presetTargetName;if(!i||!a||i.baseName!==a)return;const s=be(a);if(!s)return;const r=H(k(s)),t=new Map((i.baseSnapshot?.prompts||[]).map(u=>[String(u?.identifier||""),u])),n=new Map((r.prompts||[]).map(u=>[String(u?.identifier||""),u]));i.data.prompts=(i.data.prompts||[]).map(u=>{const y=String(u?.identifier||"");if(i.stagedMeta?.has(y))return u;const v=t.get(y),h=n.get(y);return v&&h&&JSON.stringify(u)===JSON.stringify(v)?k(h):u});const o=te(i.baseSnapshot)||[],d=te(i.data)||[],c=te(r)||[],p=new Map(o.map(u=>[String(u?.identifier||""),!!u?.enabled])),l=new Map(d.map(u=>[String(u?.identifier||""),!!u?.enabled])),m=new Map(c.map(u=>[String(u?.identifier||""),!!u?.enabled]));for(const u of i.data.prompt_order||[])if(Array.isArray(u?.order))for(const y of u.order){const v=String(y?.identifier||"");!v||i.stagedMeta?.has(v)||p.has(v)&&l.get(v)===p.get(v)&&m.has(v)&&(y.enabled=m.get(v))}i.baseSnapshot=k(r)}function L(i=!1){const a=e.presetTargetName;if(!a){e.presetDraft=null;return}const s=be(a);if(!i&&e.presetDraft&&e.presetDraft.baseName===a&&(e.presetDraft.hydrated||!s))return;if(!s){e.presetDraft=null;return}const r=H(k(s));e.presetDraft={baseName:a,baseSnapshot:k(r),data:r,stagedMeta:new Map,stagedRegexMeta:new Map,stagedScriptMeta:new Map,dirty:!1,hydrated:!0};const t=E(r).filter(n=>n.inOrder).map(n=>n.identifier);e.presetAnchorTargetId!=="__TOP__"&&e.presetAnchorTargetId!=="__BOTTOM__"&&!t.includes(e.presetAnchorTargetId)&&(t.includes("chatHistory")?(e.presetAnchorTargetId="chatHistory",e.presetAnchorPos="before"):(e.presetAnchorTargetId=t[t.length-1]||"__BOTTOM__",e.presetAnchorPos="after"))}function fs(i,{sourceName:a="外部素材",sourceKind:s="preset",groupNameMap:r=null,syncPromptGroups:t=!1}={}){if(L(!1),!e.presetDraft||!Array.isArray(i)||i.length===0)return[];const n=e.presetDraft.data,o=k(te(n)||[]),d=new Set(n.prompts.map(u=>String(u?.identifier||"")).filter(Boolean)),c=[],p=[],l=new Map,m=String(a||"外部素材").trim();i.forEach((u,y)=>{const v=or(d,y),h=String(u.name||u.identifier||`模块_${y+1}`).trim(),f=e.presetAddSourcePrefix&&m?`[${m}] `:"",S=h.startsWith(`[${m}]`)?h:`${f}${h}`,g=["system","user","assistant"].includes(String(u.role||"").toLowerCase())?String(u.role).toLowerCase():"system",I=Number(u.injectionPosition??u.injection_position??0)===1?1:0,x=Number.isFinite(Number(u.injectionDepth??u.injection_depth))?Number(u.injectionDepth??u.injection_depth):4,N=Number.isFinite(Number(u.injectionOrder??u.injection_order))?Number(u.injectionOrder??u.injection_order):100;if(n.prompts.push({identifier:v,name:S,system_prompt:!1,marker:!1,role:g,content:String(u.content??""),injection_position:I,injection_depth:x,injection_order:N,injection_trigger:Array.isArray(u.raw?.injection_trigger)?k(u.raw.injection_trigger):[],forbid_overrides:!!(u.forbidOverrides??u.raw?.forbid_overrides??!1)}),p.push({identifier:v,enabled:!0}),c.push(v),e.presetDraft.stagedMeta.set(v,{sourceName:m,sourceKind:s,name:S}),t&&r&&typeof r.get=="function"){const P=String(u.identifier||""),T=P?r.get(P):"";T&&(l.has(T)||l.set(T,[]),l.get(T).push(v))}});for(const[u,y]of l.entries())us(n,y,u);return n.prompt_order=n.prompt_order.map(u=>({...u,order:dr(u?.order||[],k(p),e.presetAnchorTargetId,e.presetAnchorPos,o)})),c.length>0&&e.presetAnchorPos==="after"&&(e.presetAnchorTargetId=c[c.length-1]),e.presetDraft.dirty=!0,c}function ms(i,a){const s=new Map(a.map((t,n)=>[String(t?.identifier||""),n])),r=new Map(a.map(t=>[String(t?.identifier||""),!!t?.enabled]));for(const t of i.prompt_order||[])Array.isArray(t?.order)&&(Number(t.character_id)===100001?t.order=k(a):t.order=[...t.order].map(n=>{const o=String(n?.identifier||"");return r.has(o)?{...n,enabled:r.get(o)}:n}).sort((n,o)=>{const d=s.get(String(n?.identifier||"")),c=s.get(String(o?.identifier||""));return d===void 0&&c===void 0?0:d===void 0?1:c===void 0?-1:d-c}))}function cr(i,a,s="before"){if(!e.presetDraft||!a)return[];const r=Array.isArray(i)?i:[i],t=new Set(r.map(p=>String(p||"")).filter(Boolean));if(t.size===0)return[];if(t.size===1&&t.has(String(a)))return[];const n=e.presetDraft.data,o=k(te(n)||[]),d=o.filter(p=>t.has(String(p?.identifier||"")));if(d.length===0)return[];const c=o.filter(p=>!t.has(String(p?.identifier||"")));if(a==="__TOP__")c.unshift(...d);else if(a==="__BOTTOM__")c.push(...d);else{const p=c.findIndex(l=>String(l?.identifier||"")===String(a));p>=0?c.splice(s==="after"?p+1:p,0,...d):c.push(...d)}return ms(n,c),e.presetDraft.dirty=!0,d.map(p=>String(p.identifier))}function Nt(i,a){if(!e.presetDraft)return[];const s=Array.isArray(i)?i:[i],r=new Set(s.map(l=>String(l||"")).filter(Boolean));if(r.size===0)return[];const t=e.presetDraft.data,n=k(te(t)||[]),o=n.filter(l=>r.has(String(l?.identifier||"")));if(o.length===0)return[];const d=n.filter(l=>!r.has(String(l?.identifier||""))),c=Math.max(1,Math.trunc(Number(a)||1)),p=Math.max(0,Math.min(d.length,c-1));return d.splice(p,0,...o),ms(t,d),e.presetDraft.dirty=!0,o.map(l=>String(l.identifier))}function pr(i,a){if(!e.presetDraft||!Array.isArray(i)||i.length===0)return 0;const s=new Set(i.map(t=>String(t||"")).filter(Boolean));let r=0;for(const t of e.presetDraft.data.prompt_order||[])if(Array.isArray(t?.order))for(const n of t.order){const o=String(n?.identifier||"");s.has(o)&&!!n.enabled!=!!a&&(n.enabled=!!a,r+=1)}return r>0&&(e.presetDraft.dirty=!0),s.size}function lr(i,a){if(!e.presetDraft||!i)return;const s=e.presetDraft.data;for(const r of s.prompt_order){if(!Array.isArray(r?.order))continue;const t=r.order.findIndex(d=>String(d?.identifier||"")===i);if(t<0)continue;const n=a==="up"?t-1:t+1;if(n<0||n>=r.order.length)continue;const o=r.order[t];r.order[t]=r.order[n],r.order[n]=o}e.presetDraft.dirty=!0}function ur(i){if(!e.presetDraft||!i)return;const a=(te(e.presetDraft.data)||[]).find(r=>String(r?.identifier||"")===i),s=a?!a.enabled:!0;for(const r of e.presetDraft.data.prompt_order){if(!Array.isArray(r?.order))continue;const t=r.order.find(n=>String(n?.identifier||"")===i);t?t.enabled=s:r.order.push({identifier:i,enabled:s})}e.presetDraft.dirty=!0}function et(i){if(!e.presetDraft||!i)return;const a=e.presetDraft.data,s=a.prompts.find(r=>String(r?.identifier||"")===i);if(!(!s||ns(s))){a.prompts=a.prompts.filter(r=>String(r?.identifier||"")!==i);for(const r of a.prompt_order)Array.isArray(r?.order)&&(r.order=r.order.filter(t=>String(t?.identifier||"")!==i));bs(a,new Set([String(i)])),e.presetDraft.stagedMeta.delete(i),e.expandedTargetPresetIds.delete(i),e.presetAnchorTargetId===i&&(e.presetAnchorTargetId="chatHistory",e.presetAnchorPos="before"),e.presetDraft.dirty=!0}}function tt(i,{sourceName:a="外部预设",sourceKind:s="preset_regex"}={}){if(L(!1),!e.presetDraft||!Array.isArray(i)||i.length===0)return[];const r=e.presetDraft;(!r.data.extensions||typeof r.data.extensions!="object")&&(r.data.extensions={}),Array.isArray(r.data.extensions.regex_scripts)||(r.data.extensions.regex_scripts=[]);const t=r.data.extensions.regex_scripts,n=new Set(t.map(c=>String(c?.id||"")).filter(Boolean)),o=String(a||"外部预设").trim(),d=[];return i.forEach((c,p)=>{const l=k(c.raw||c),m=String(l.scriptName||c.scriptName||`正则_${p+1}`).trim(),u=e.presetAddSourcePrefix&&o?`[${o}] `:"",y=m.startsWith(`[${o}]`)?m:`${u}${m}`,v=t.find(f=>de(f?.scriptName).toLowerCase()===de(m).toLowerCase()&&String(f?.findRegex||"")===String(l.findRegex||""));if(v){const f=String(v.id),S=Qe({...l,id:f,scriptName:y},p);Object.assign(v,S),d.push(f),r.stagedRegexMeta.set(f,{sourceName:o,sourceKind:s,name:y});return}const h=Qe({...l,id:"",scriptName:y},t.length+p,n);t.push(h),d.push(h.id),r.stagedRegexMeta.set(h.id,{sourceName:o,sourceKind:s,name:y})}),d.length>0&&(r.dirty=!0),d}function br(i,a){if(!e.presetDraft||!i)return;const s=e.presetDraft.data?.extensions?.regex_scripts;if(!Array.isArray(s))return;const r=s.findIndex(o=>String(o?.id||"")===String(i));if(r<0)return;const t=a==="up"?r-1:r+1;if(t<0||t>=s.length)return;const n=s[r];s[r]=s[t],s[t]=n,e.presetDraft.dirty=!0}function gr(i){if(!e.presetDraft||!i)return;const a=e.presetDraft.data?.extensions?.regex_scripts;if(!Array.isArray(a))return;const s=a.find(r=>String(r?.id||"")===String(i));s&&(s.disabled=!s.disabled,e.presetDraft.dirty=!0)}function st(i){if(!e.presetDraft||!i)return;const a=String(i),s=e.presetDraft.data?.extensions?.regex_scripts;Array.isArray(s)&&(e.presetDraft.data.extensions.regex_scripts=s.filter(r=>String(r?.id||"")!==a)),e.presetDraft.stagedRegexMeta?.delete(a),e.expandedTargetRegexIds.delete(a),e.justInsertedRegexIds.delete(a),e.presetDraft.dirty=!0}function fr(i){const a=new Set;for(const s of i||[]){if(!s||typeof s!="object")continue;s.id&&a.add(String(s.id));const r=Array.isArray(s.scripts)?s.scripts:Array.isArray(s.value)?s.value:[];for(const t of r)t?.id&&a.add(String(t.id))}return a}function rt(i,{sourceName:a="外部预设",sourceKind:s="preset_script",sourceVariables:r=null,syncVariables:t=!1}={}){if(L(!1),!e.presetDraft||!Array.isArray(i)||i.length===0)return[];const n=e.presetDraft;(!n.data.extensions||typeof n.data.extensions!="object")&&(n.data.extensions={}),n.stagedScriptMeta||(n.stagedScriptMeta=new Map);const o=q(n.data),d=k(o.scripts||[]),c=k(o.variables||{}),p=fr(d),l=String(a||"外部预设").trim(),m=[],u=[];if(t&&r&&typeof r=="object")for(const[y,v]of Object.entries(r))Object.hasOwn(c,y)||(c[y]=k(v),u.push(y));return i.forEach((y,v)=>{const h=k(y.raw||y),f=String(h.name||y.name||`助手脚本_${v+1}`).trim(),S=e.presetAddSourcePrefix&&l?`[${l}] `:"",g=f.startsWith(`[${l}]`)?f:`${S}${f}`,I=d.findIndex(P=>(P?.type||"script")===(h.type||"script")&&de(P?.name).toLowerCase()===de(f).toLowerCase());if(I>=0){const P=String(d[I].id||"");p.delete(P);const T=Ye({...h,id:P,name:g},v,p);d[I]=T,m.push(T.id),n.stagedScriptMeta.set(T.id,{sourceName:l,sourceKind:s,name:g,addedVarKeys:v===0?u:[]});return}const x=k(h);x.id="",Array.isArray(x.scripts)&&(x.scripts=x.scripts.map(P=>({...P,id:""}))),Array.isArray(x.value)&&(x.value=x.value.map(P=>({...P,id:""})));const N=Ye({...x,name:g},d.length+v,p);d.push(N),m.push(N.id),n.stagedScriptMeta.set(N.id,{sourceName:l,sourceKind:s,name:g,addedVarKeys:v===0?u:[]})}),ge(n.data.extensions,{scripts:d,variables:c,baseContainer:{...o,present:!0}}),m.length>0&&(n.dirty=!0),m}function mr(i,a){if(!e.presetDraft||!i)return;const s=q(e.presetDraft.data),r=s.scripts;if(!Array.isArray(r)||r.length<2)return;const t=r.findIndex(d=>String(d?.id||"")===String(i));if(t<0)return;const n=a==="up"?t-1:t+1;if(n<0||n>=r.length)return;const o=r[t];r[t]=r[n],r[n]=o,ge(e.presetDraft.data.extensions,{scripts:r,variables:s.variables,baseContainer:s}),e.presetDraft.dirty=!0}function hr(i){if(!e.presetDraft||!i)return;const a=q(e.presetDraft.data),s=a.scripts,r=s.find(t=>String(t?.id||"")===String(i));r&&(r.enabled=r.enabled===!1,ge(e.presetDraft.data.extensions,{scripts:s,variables:a.variables,baseContainer:a}),e.presetDraft.dirty=!0)}function hs(i,a,s){if(!e.presetDraft||!i)return;const r=q(e.presetDraft.data),t=r.scripts,n=t.find(o=>String(o?.id||"")===String(i));n&&(a==="name"?n.name=String(s??""):a==="content"&&n.type!=="folder"&&(n.content=String(s??"")),ge(e.presetDraft.data.extensions,{scripts:t,variables:r.variables,baseContainer:r}),e.presetDraft.dirty=!0)}function at(i){if(!e.presetDraft||!i)return;const a=String(i),s=e.presetDraft.stagedScriptMeta?.get(a),r=q(e.presetDraft.data),t=r.scripts.filter(o=>String(o?.id||"")!==a),n=k(r.variables||{});if(Array.isArray(s?.addedVarKeys))for(const o of s.addedVarKeys)delete n[o];!q(e.presetDraft.baseSnapshot).present&&t.length===0&&Object.keys(n).length===0?delete e.presetDraft.data.extensions?.tavern_helper:ge(e.presetDraft.data.extensions,{scripts:t,variables:n,baseContainer:r}),e.presetDraft.stagedScriptMeta?.delete(a),e.expandedTargetScriptIds.delete(a),e.justInsertedScriptIds.delete(a),e.presetDraft.dirty=!0}function wr(i,a,s=[],r=[],t=[]){const n=new Set((a||[]).map(f=>String(f||"")).filter(Boolean)),o=new Set((s||[]).map(f=>String(f||"")).filter(Boolean)),d=new Set((r||[]).map(f=>String(f||"")).filter(Boolean)),c=H(k(i||{})),p=c.prompts.length,l=(c.extensions?.regex_scripts||[]).length,m=q(c),u=m.scripts.length;c.prompts=c.prompts.filter(f=>!n.has(String(f?.identifier||""))),c.prompt_order=c.prompt_order.map(f=>({...f,order:Array.isArray(f?.order)?f.order.filter(S=>!n.has(String(S?.identifier||""))):[]})),n.size>0&&bs(c,n),Array.isArray(c.extensions?.regex_scripts)&&o.size>0&&(c.extensions.regex_scripts=c.extensions.regex_scripts.filter(f=>!o.has(String(f?.id||""))));let y=0;if(m.present&&(d.size>0||t&&t.length>0)){const f=m.scripts.filter(g=>!d.has(String(g?.id||"")));y=u-f.length;const S=k(m.variables||{});for(const g of t||[])delete S[g];ge(c.extensions,{scripts:f,variables:S,baseContainer:m})}const v=p-c.prompts.length,h=l-(c.extensions?.regex_scripts||[]).length;return{nextPreset:c,removedCount:v+h+y,removedPromptCount:v,removedRxCount:h,removedScCount:y}}function yr(i,a){if(Number.isInteger(Number(a))&&Number(a)>=0&&Number(a)<=7)return Number(a);if(typeof i=="number"&&Number.isFinite(i))return Math.max(0,Math.min(7,Math.trunc(i)));const s=String(i||"").trim().toLowerCase();return s==="before_char"||s==="before"?0:s==="after_char"||s==="after"?1:s==="an_top"||s==="antop"?2:s==="an_bottom"||s==="anbottom"?3:s==="at_depth"||s==="atdepth"?4:0}function nt(i){return Array.isArray(i)?i.map(a=>String(a??"").trim()).filter(Boolean):typeof i=="string"&&i.trim()?i.split(/[,，]/).map(a=>a.trim()).filter(Boolean):[]}function Le(i,a=0){const s=i&&typeof i=="object"?i:{},r=s.extensions&&typeof s.extensions=="object"?s.extensions:{},t=nt(s.key!==void 0?s.key:s.keys),n=nt(s.keysecondary!==void 0?s.keysecondary:s.secondary_keys),o=String(s.comment??s.name??"").trim(),d=String(s.content??""),c=!!s.constant,p=s.disable!==void 0?!!s.disable:s.enabled!==void 0?!s.enabled:!1,l=Number.isFinite(Number(s.order??s.insertion_order))?Number(s.order??s.insertion_order):100,m=yr(s.position,r.position),u=Number.isFinite(Number(s.depth??r.depth))?Number(s.depth??r.depth):4,y=[0,1,2].includes(Number(s.role??r.role))?Number(s.role??r.role):0,v=Number.isInteger(Number(s.uid??s.id))&&Number(s.uid??s.id)>=0?Number(s.uid??s.id):a,h=Number.isFinite(Number(s.displayIndex??r.display_index))?Number(s.displayIndex??r.display_index):v,f=String(s.outletName??r.outlet_name??""),S=k(r);return S.display_index=h,f&&(S.outlet_name=f),{uid:v,displayIndex:h,key:t,keysecondary:n,comment:o,content:d,constant:c,vectorized:!!s.vectorized,selective:s.selective!==void 0?!!s.selective:!0,selectiveLogic:Number.isFinite(Number(s.selectiveLogic??r.selectiveLogic))?Number(s.selectiveLogic??r.selectiveLogic):0,addMemo:s.addMemo!==void 0?!!s.addMemo:!0,order:l,position:m,disable:p,ignoreBudget:!!s.ignoreBudget,excludeRecursion:!!(s.excludeRecursion??r.exclude_recursion),preventRecursion:!!(s.preventRecursion??r.prevent_recursion),matchPersonaDescription:!!(s.matchPersonaDescription??r.match_persona_description),matchCharacterDescription:!!(s.matchCharacterDescription??r.match_character_description),matchCharacterPersonality:!!(s.matchCharacterPersonality??r.match_character_personality),matchCharacterDepthPrompt:!!(s.matchCharacterDepthPrompt??r.match_character_depth_prompt),matchScenario:!!(s.matchScenario??r.match_scenario),matchCreatorNotes:!!(s.matchCreatorNotes??r.match_creator_notes),delayUntilRecursion:Number.isFinite(Number(s.delayUntilRecursion??r.delay_until_recursion))?Number(s.delayUntilRecursion??r.delay_until_recursion):0,probability:Number.isFinite(Number(s.probability??r.probability))?Number(s.probability??r.probability):100,useProbability:s.useProbability!==void 0?!!s.useProbability:!0,depth:u,outletName:f,group:String(s.group??r.group??""),groupOverride:!!(s.groupOverride??r.group_override),groupWeight:Number.isFinite(Number(s.groupWeight??r.group_weight))?Number(s.groupWeight??r.group_weight):100,scanDepth:s.scanDepth??r.scan_depth??null,caseSensitive:s.caseSensitive??s.case_sensitive??null,matchWholeWords:s.matchWholeWords??r.match_whole_words??null,useGroupScoring:s.useGroupScoring??r.use_group_scoring??null,automationId:String(s.automationId??r.automation_id??""),role:y,sticky:s.sticky??r.sticky??null,cooldown:s.cooldown??r.cooldown??null,delay:s.delay??r.delay??null,triggers:Array.isArray(s.triggers)?[...s.triggers]:[],extensions:S}}function ws(i){return!i||typeof i!="object"||Array.isArray(i)?!1:Object.hasOwn(i,"content")||Object.hasOwn(i,"key")||Object.hasOwn(i,"keys")||Object.hasOwn(i,"comment")||Object.hasOwn(i,"constant")||Object.hasOwn(i,"uid")||Object.hasOwn(i,"insertion_order")}function ys(i){if(!i||typeof i!="object")return{};if(Array.isArray(i))return i;const a=i.value&&typeof i.value=="object"?i.value:i,s=[a.entries,a.originalData?.entries,a.data?.character_book?.entries,a.character_book?.entries,a.data?.character_book,a.character_book,a.world_info?.entries,a.lorebook?.entries,a.book?.entries,a.data?.entries];for(const t of s)if(Array.isArray(t)&&t.some(ws)||t&&typeof t=="object"&&!Array.isArray(t)&&Object.keys(t).length>0)return t;for(const t of s)if(Array.isArray(t)||t&&typeof t=="object")return t;const r=Object.values(a);return r.length>0&&r.every(t=>t===null||ws(t))?a:{}}function Q(i){const a={},s=ys(i),r=new Set,t=n=>{if(Number.isInteger(n)&&n>=0&&!r.has(n))return r.add(n),n;let o=0;for(;r.has(o);)o+=1;return r.add(o),o};return Array.isArray(s)?s.forEach((n,o)=>{if(!n||typeof n!="object"||Array.isArray(n))return;const d=Le(n,o),c=t(d.uid);d.uid=c,a[String(c)]=d}):s&&typeof s=="object"&&Object.entries(s).forEach(([n,o],d)=>{if(!o||typeof o!="object"||Array.isArray(o))return;const c=Number.isInteger(Number(n))&&Number(n)>=0?Number(n):d,p=Le(o,c),l=t(p.uid);p.uid=l,a[String(l)]=p}),{entries:a}}function Pt(i){return{uid:i.uid,displayIndex:Number(i.displayIndex??i.extensions?.display_index??i.uid),title:String(i.comment||i.key?.[0]||`条目 #${i.uid}`),comment:String(i.comment||""),keys:Array.isArray(i.key)?i.key:[],secondaryKeys:Array.isArray(i.keysecondary)?i.keysecondary:[],content:String(i.content||""),charCount:String(i.content||"").length,constant:!!i.constant,enabled:!i.disable,position:Number(i.position??0),depth:Number(i.depth??4),order:Number(i.order??100),role:Number(i.role??0),outletName:String(i.outletName||i.extensions?.outlet_name||""),raw:i}}function J(i,a=null){const s=Q(i||{});if(Array.isArray(a)&&a.length>0){const r=[],t=new Set;for(const n of a){const o=s.entries[String(n)];!o||t.has(o.uid)||(t.add(o.uid),r.push(Pt(o)))}for(const n of Object.values(s.entries))t.has(n.uid)||r.push(Pt(n));return r}return Object.values(s.entries).sort((r,t)=>Number(r.order??100)-Number(t.order??100)||Number(r.displayIndex??r.uid)-Number(t.displayIndex??t.uid)||r.uid-t.uid).map(Pt)}function de(i){return String(i||"").replace(/^\[(?:来自:)?[^\]]+\]\s*/u,"").trim()}function _s(i,a){const s=J(a),r=new Map,t=new Set;for(const c of s){const p=de(c.comment).toLowerCase();p&&r.set(p,c);for(const l of c.keys){const m=l.trim().toLowerCase();m&&t.add(m)}}const n=new Map;let o=0,d=0;for(const c of i){const p=de(c.comment).toLowerCase(),l=p&&r.get(p)||null,m=(c.keys||[]).filter(u=>t.has(u.trim().toLowerCase()));l&&(o+=1),m.length>0&&(d+=1),n.set(c.uid,{sameTitle:!!l,sameTitleUid:l?.uid??null,overlapKeys:m})}return{sameTitleCount:o,overlappingKeyCount:d,byUid:n}}function Re(){if(!e.wbDraft)return;const i=e.wbDraft.data.entries;e.wbDraft.uidOrder.forEach((a,s)=>{const r=i[String(a)];r&&(r.displayIndex=s,(!r.extensions||typeof r.extensions!="object")&&(r.extensions={}),r.extensions.display_index=s)})}function vs({start:i=10,step:a=10,direction:s=e.wbOrderSortDir||"asc"}={}){if(!e.wbDraft)return;const r=e.wbDraft.data.entries,t=e.wbDraft.uidOrder.length,n=Math.max(i,t*a);e.wbDraft.uidOrder.forEach((o,d)=>{const c=r[String(o)];c&&(c.order=s==="desc"?Math.max(0,n-d*a):i+d*a)}),Re()}function Ee(){e.wbDraft&&(e.wbAutoSyncOrderOnMove?vs({start:10,step:10,direction:e.wbOrderSortDir||"asc"}):Re())}function Ie(){const i=e.wbDraft,a=e.wbTargetName||"__NEW_BLANK__";if(!i||a==="__NEW_BLANK__"||i.baseName!==a||!e.loadedHostWorldbooks.has(a))return;const s=Q(k(e.loadedHostWorldbooks.get(a)||{entries:{}})),r=i.baseSnapshot?.entries||{},t=s.entries||{},n=i.data?.entries||{},o=new Set([...Object.values(t).map(p=>Number(p.uid)).filter(Number.isInteger),...Object.values(n).map(p=>Number(p.uid)).filter(Number.isInteger)]),d=()=>{let p=0;for(;o.has(p);)p+=1;return o.add(p),p};for(const[p,l]of[...i.stagedMeta?.entries()||[]])if(Object.hasOwn(t,String(p))&&!Object.hasOwn(r,String(p))){const m=n[String(p)];if(!m)continue;const u=d(),y=k(m);y.uid=u,delete n[String(p)],n[String(u)]=y,i.stagedMeta.delete(p),i.stagedMeta.set(u,l),i.uidOrder=i.uidOrder.map(v=>v===p?u:v)}for(const p of Object.keys(r)){const l=Number(p);!Object.hasOwn(t,p)&&!i.stagedMeta?.has(l)&&(delete n[p],i.uidOrder=i.uidOrder.filter(m=>m!==l))}const c=J(s);for(const p of c){const l=String(p.uid),m=t[l];m&&(!Object.hasOwn(r,l)&&!Object.hasOwn(n,l)?(n[l]=k(m),i.uidOrder.includes(p.uid)||i.uidOrder.push(p.uid)):Object.hasOwn(r,l)&&Object.hasOwn(n,l)&&!i.stagedMeta?.has(p.uid)&&JSON.stringify(n[l])===JSON.stringify(r[l])&&(n[l]=k(m)))}i.baseSnapshot=k(s),i.hydrated=!0}function U(i=!1){const a=e.wbTargetName||"__NEW_BLANK__",s=a==="__NEW_BLANK__"||e.loadedHostWorldbooks.has(a);if(!i&&e.wbDraft&&e.wbDraft.baseName===a&&(e.wbDraft.hydrated||!s))return;const r=a==="__NEW_BLANK__"?{entries:{}}:e.loadedHostWorldbooks.get(a)||{entries:{}},t=Q(k(r)),n=J(t).map(o=>o.uid);e.wbDraft={baseName:a,baseSnapshot:k(t),data:t,uidOrder:n,stagedMeta:new Map,dirty:!1,hydrated:s},e.wbAnchorTargetUid!=="__TOP__"&&e.wbAnchorTargetUid!=="__BOTTOM__"&&!n.includes(Number(e.wbAnchorTargetUid))&&(e.wbAnchorTargetUid=n.length>0?n[n.length-1]:"__BOTTOM__",e.wbAnchorPos="after")}function $s(i,{sourceName:a="外部世界书",sourceKind:s="worldbook"}={}){if(U(!1),!e.wbDraft||!Array.isArray(i)||i.length===0)return{createdUids:[],skippedCount:0,overwrittenCount:0};const r=e.wbDraft,t=r.data.entries,n=new Set(Object.values(t).map(y=>Number(y.uid)).filter(Number.isInteger)),o=()=>{let y=0;for(;n.has(y)||Object.hasOwn(t,String(y));)y+=1;return n.add(y),y},d=new Map;for(const y of Object.values(t)){const v=de(y.comment).toLowerCase();v&&!d.has(v)&&d.set(v,y)}const c=[],p=[];let l=0,m=0;const u=String(a||"外部世界书").trim();for(const y of i){const v=k(y.raw||y),h=String(v.comment||y.title||"").trim(),f=de(h).toLowerCase(),S=f?d.get(f):null;if(S&&e.wbConflictStrategy==="skip_same_title"){l+=1;continue}const g=e.wbAddSourcePrefix&&u?`[${u}] `:"",I=h.startsWith(`[${u}]`)?h:`${g}${h}`;if(S&&e.wbConflictStrategy==="overwrite_same_title"){const P=S.uid,T=Le({...v,uid:P,comment:I},P);t[String(P)]=T,m+=1,c.push(P),r.stagedMeta.set(P,{sourceName:u,sourceKind:s,name:I||`条目 #${P}`});continue}const x=o(),N=Le({...v,uid:x,comment:I},x);t[String(x)]=N,c.push(x),p.push(x),r.stagedMeta.set(x,{sourceName:u,sourceKind:s,name:I||`条目 #${x}`})}if(p.length>0){if(e.wbAnchorTargetUid==="__TOP__")r.uidOrder.unshift(...p);else if(e.wbAnchorTargetUid==="__BOTTOM__")r.uidOrder.push(...p);else{const y=Number(e.wbAnchorTargetUid),v=r.uidOrder.indexOf(y);if(v>=0){const h=e.wbAnchorPos==="after"?v+1:v;r.uidOrder.splice(h,0,...p)}else r.uidOrder.push(...p)}Ee(),e.wbAnchorPos==="after"&&(e.wbAnchorTargetUid=p[p.length-1])}return c.length>0&&(r.dirty=!0),{createdUids:c,skippedCount:l,overwrittenCount:m}}function _r(i,a,s="before"){if(!e.wbDraft||a===void 0||a===null)return[];const r=Array.isArray(i)?i:[i],t=new Set(r.map(c=>Number(c)).filter(c=>Number.isInteger(c)));if(t.size===0)return[];if(a!=="__TOP__"&&a!=="__BOTTOM__"&&t.size===1&&t.has(Number(a)))return[];const n=e.wbDraft.uidOrder,o=n.filter(c=>t.has(c));if(o.length===0)return[];const d=n.filter(c=>!t.has(c));if(a==="__TOP__")d.unshift(...o);else if(a==="__BOTTOM__")d.push(...o);else{const c=Number(a),p=d.indexOf(c);p>=0?d.splice(s==="after"?p+1:p,0,...o):d.push(...o)}return e.wbDraft.uidOrder=d,Ee(),e.wbDraft.dirty=!0,o}function Tt(i,a){if(!e.wbDraft)return[];const s=Array.isArray(i)?i:[i],r=new Set(s.map(p=>Number(p)).filter(p=>Number.isInteger(p)));if(r.size===0)return[];const t=e.wbDraft.uidOrder,n=t.filter(p=>r.has(p));if(n.length===0)return[];const o=t.filter(p=>!r.has(p)),d=Math.max(1,Math.trunc(Number(a)||1)),c=Math.max(0,Math.min(o.length,d-1));return o.splice(c,0,...n),e.wbDraft.uidOrder=o,Ee(),e.wbDraft.dirty=!0,n}function Ss(i="asc"){if(!e.wbDraft)return;const a=e.wbDraft.data.entries,s=new Map(e.wbDraft.uidOrder.map((t,n)=>[t,n])),r=i==="desc"?-1:1;e.wbOrderSortDir=i==="desc"?"desc":"asc",e.wbDraft.uidOrder=[...e.wbDraft.uidOrder].sort((t,n)=>{const o=a[String(t)],d=a[String(n)],c=Number(o?.order??100),p=Number(d?.order??100);return c!==p?r*(c-p):(s.get(t)??0)-(s.get(n)??0)}),Re(),e.wbDraft.dirty=!0}function vr(i,a,{resortList:s=!0}={}){if(!e.wbDraft)return!1;const r=Number(i),t=e.wbDraft.data?.entries?.[String(r)];if(!t)return!1;const n=Number(a);return Number.isFinite(n)?(t.order=Math.trunc(n),s?Ss(e.wbOrderSortDir||"asc"):Re(),e.wbDraft.dirty=!0,!0):!1}function $r(i,a){if(!e.wbDraft||!Array.isArray(i)||i.length===0)return 0;let s=0;for(const r of i){const t=e.wbDraft.data?.entries?.[String(Number(r))];t&&(t.disable=!a,s+=1)}return s>0&&(e.wbDraft.dirty=!0),s}function Sr(i,a){if(!e.wbDraft)return;const s=e.wbDraft.uidOrder,r=s.indexOf(Number(i));if(r<0)return;const t=a==="up"?r-1:r+1;if(t<0||t>=s.length)return;const n=s[r];s[r]=s[t],s[t]=n,Ee(),e.wbDraft.dirty=!0}function it(i){if(!e.wbDraft)return;const a=Number(i);delete e.wbDraft.data.entries[String(a)],e.wbDraft.uidOrder=e.wbDraft.uidOrder.filter(s=>s!==a),e.wbDraft.stagedMeta.delete(a),e.expandedTargetWbUids.delete(a),Number(e.wbAnchorTargetUid)===a&&(e.wbAnchorTargetUid=e.wbDraft.uidOrder[0]??"__BOTTOM__"),Ee(),e.wbDraft.dirty=!0}function xr(i,a,s=""){const r=new Set((a||[]).map(o=>Number(o)).filter(o=>Number.isInteger(o))),t=Q(k(i||{entries:{}}));let n=0;for(const[o,d]of Object.entries(t.entries)){const c=r.has(Number(d?.uid)),p=!!s&&d?.extensions?.st_prompt_stitcher?.batchId===s;(c||p)&&(delete t.entries[o],n+=1)}return{nextWorld:t,removedCount:n}}function Dt(i,{triggerMode:a="constant",defaultKeyword:s="",positionMode:r="auto",customDepth:t=4}={}){return i.map((n,o)=>{const d=a!=="keyword",c=String(n.name||n.identifier||`预设模块_${o+1}`).trim(),p=d?[]:nt(s||c);let l=1,m=Number.isFinite(Number(t))?Number(t):4;r==="auto"?Number(n.injectionPosition)===1?(l=4,m=Number.isFinite(Number(n.injectionDepth))?Number(n.injectionDepth):m):l=1:l=Number(r);const u=Js[String(n.role||"system").toLowerCase()]??0;return{uid:o,title:c,comment:c,keys:p,raw:Le({uid:o,comment:c,key:p,content:String(n.content??""),constant:d,disable:!1,position:l,depth:m,role:u,order:100+o},o)}})}function xs(i,{positionMode:a="auto",customDepth:s=4}={}){return i.map((r,t)=>{const n=qs[Number(r.role??0)]||"system";let o=0,d=Number.isFinite(Number(s))?Number(s):4;return a==="auto"?Number(r.position)===4?(o=1,d=Number.isFinite(Number(r.depth))?Number(r.depth):d):o=0:a==="depth"?o=1:o=0,{identifier:`conv_wb_${r.uid}_${t}`,name:String(r.comment||r.title||`世界书条目_${t+1}`).trim(),role:n,content:String(r.content??""),enabled:r.enabled!==!1,injectionPosition:o,injectionDepth:d,injectionOrder:Number.isFinite(Number(r.order))?Number(r.order):100,forbidOverrides:!1,raw:{}}})}function kr(i){const a=String(i||"").replace(/[^A-Za-z0-9+/=]/g,""),s=atob(a),r=new Uint8Array(s.length);for(let t=0;t<s.length;t+=1)r[t]=s.charCodeAt(t);return new TextDecoder("utf-8").decode(r)}function Ir(i){const a=new Uint8Array(i);if(a.length<24||a[0]!==137||a[1]!==80||a[2]!==78||a[3]!==71)throw new Error("不是有效的 PNG 图像文件");const s=new DataView(i),r=new TextDecoder("latin1");let t=8,n="",o="";for(;t+12<=a.length;){const c=s.getUint32(t,!1),p=r.decode(a.subarray(t+4,t+8)),l=t+8,m=l+c;if(m+4>a.length)break;if(p==="tEXt"||p==="iTXt"){const u=a.subarray(l,m),y=u.indexOf(0);if(y>0){const v=r.decode(u.subarray(0,y)).toLowerCase();if(v==="chara"||v==="ccv3"){let h=y+1;if(p==="iTXt"){let S=0;for(h=y+3;h<u.length&&S<2;)u[h]===0&&(S+=1),h+=1}const f=r.decode(u.subarray(h)).trim();v==="ccv3"?o=f:n||(n=f)}}}if(p==="IEND")break;t=m+4}const d=o||n;if(!d)throw new Error("该 PNG 图片中未找到角色卡数据 (chara / ccv3)");return d.startsWith("{")?d:kr(d)}function Ar(i,a){const s=String(a||"").replace(/^\uFEFF/,"").trim();if(!s)throw new Error("文件内容为空");let r=JSON.parse(s);if(typeof r?.json_data=="string"&&r.json_data.trim().startsWith("{"))try{const l=JSON.parse(r.json_data);l&&typeof l=="object"&&(r={...r,...l})}catch{}if(!r||typeof r!="object")throw new Error("JSON 顶层不是有效对象");const t=String(i||"外部文件.json").replace(/\.(json|png)$/i,"").trim()||"外部文件";if(Array.isArray(r.prompts)){const l=H(r);return{kind:"preset",subKind:"openai_preset",sourceTitle:t,presetData:l}}if(At(r)||Array.isArray(r)&&r.some(At)||Array.isArray(r?.regex_scripts)&&r.regex_scripts.some(At)){const l=Array.isArray(r)?r:Array.isArray(r?.regex_scripts)?r.regex_scripts:[r],m=H({prompts:[],extensions:{regex_scripts:l}});return{kind:"preset",subKind:"regex_bundle",sourceTitle:`${t} (本地正则)`,presetData:m}}const n=_e(r)?[r]:Array.isArray(r)&&r.some(_e)?r.filter(_e):Array.isArray(r?.scripts)&&r.scripts.some(_e)?r.scripts.filter(_e):Array.isArray(r?.tavern_helper?.scripts)&&r.tavern_helper.scripts.some(_e)?r.tavern_helper.scripts.filter(_e):null;if(n&&n.length>0){const l=r?.tavern_helper?.variables&&typeof r.tavern_helper.variables=="object"?r.tavern_helper.variables:r?.variables&&typeof r.variables=="object"?r.variables:{},m=H({prompts:[],extensions:{tavern_helper:{scripts:n,variables:l}}});return{kind:"preset",subKind:"helper_script_bundle",sourceTitle:`${t} (本地脚本)`,presetData:m}}const o=r?.data?.character_book||r?.character_book;if(o&&(Array.isArray(o)||Array.isArray(o.entries)||o.entries&&typeof o.entries=="object")){const l=String(r?.data?.name||r?.name||t).trim(),m=Q(Array.isArray(o)?{entries:o}:{entries:o.entries});return{kind:"worldbook",subKind:"character_book",sourceTitle:`${l} (卡内世界书)`,worldData:m}}const d=ys(r),c=Object.hasOwn(r,"entries")||Object.hasOwn(r,"originalData")||Object.hasOwn(r,"world_info")||Object.hasOwn(r,"lorebook")||Object.hasOwn(r,"book"),p=Array.isArray(d)?d.length:Object.keys(d||{}).length;if(c||p>0){const l=Q(r);return{kind:"worldbook",subKind:"worldbook",sourceTitle:String(r?.name||t).trim()||t,worldData:l}}throw r?.data?.name||r?.spec==="chara_card_v2"||r?.spec==="chara_card_v3"?new Error("该角色卡未内嵌世界书 (character_book 为空)"):new Error("未识别的文件结构：仅支持 Chat Completion 预设、世界书或带世界书的角色卡 (.json / .png)")}function Mt(i){if(!i)return[];const a=ie().ledger.presets[i];return Array.isArray(a)?a:[]}function Nr({basePresetName:i,savedPresetName:a,stagedMeta:s,stagedRegexMeta:r,stagedScriptMeta:t,finalPresetData:n}){const o=ie(),d=new Set((n?.prompts||[]).map(h=>String(h?.identifier||""))),c=new Set((n?.extensions?.regex_scripts||[]).map(h=>String(h?.id||""))),p=q(n),l=new Set((p.scripts||[]).map(h=>String(h?.id||"")).filter(Boolean));let u=(h=>k(h||[]).map(f=>({...f,itemIds:(f.itemIds||[]).filter(S=>d.has(S)),regexIds:(f.regexIds||[]).filter(S=>c.has(S)),scriptIds:(f.scriptIds||[]).filter(S=>l.has(S)),addedVarKeys:Array.isArray(f.addedVarKeys)?f.addedVarKeys:[]})).filter(f=>f.itemIds.length>0||f.regexIds&&f.regexIds.length>0||f.scriptIds&&f.scriptIds.length>0))(i&&i!==a?o.ledger.presets[i]:o.ledger.presets[a]);const y=new Map,v=(h,f)=>{const S=String(h||"外部预设");return y.has(S)||y.set(S,{sourceName:S,sourceKind:f||"preset",itemIds:[],regexIds:[],scriptIds:[],addedVarKeys:[],itemNames:[]}),y.get(S)};for(const[h,f]of(s||new Map).entries()){if(!d.has(h))continue;const S=v(f.sourceName,f.sourceKind);S.itemIds.push(h);const g=n.prompts.find(I=>I.identifier===h);S.itemNames.push(String(g?.name||f.name||h))}for(const[h,f]of(r||new Map).entries()){if(!c.has(h))continue;const S=v(f.sourceName,f.sourceKind);S.regexIds.push(h);const g=(n?.extensions?.regex_scripts||[]).find(I=>String(I?.id||"")===h);S.itemNames.push(`[正则] ${String(g?.scriptName||f.name||h)}`)}for(const[h,f]of(t||new Map).entries()){if(!l.has(h))continue;const S=v(f.sourceName,f.sourceKind);S.scriptIds.push(h);for(const I of f?.addedVarKeys||[])S.addedVarKeys.includes(I)||S.addedVarKeys.push(I);const g=(p.scripts||[]).find(I=>String(I?.id||"")===h);S.itemNames.push(`[脚本] ${String(g?.name||f.name||h)}`)}for(const h of y.values())u.unshift({batchId:`pbatch_${Date.now().toString(36)}_${Math.random().toString(36).slice(2,6)}`,sourceName:h.sourceName,sourceKind:h.sourceKind,stitchedAt:new Date().toISOString(),itemIds:h.itemIds,regexIds:h.regexIds,scriptIds:h.scriptIds,addedVarKeys:h.addedVarKeys,itemNames:h.itemNames});o.ledger.presets[a]=u,Me()}function Pr(i,a){const s=ie(),r=s.ledger.presets[i];Array.isArray(r)&&(s.ledger.presets[i]=r.filter(t=>t.batchId!==a),Me())}function Ot(i){if(!i||i==="__NEW_BLANK__")return[];const a=ie().ledger.worldbooks[i];return Array.isArray(a)?a:[]}function Tr({baseBookName:i,savedBookName:a,stagedMeta:s,finalWorldData:r}){const t=ie(),n=new Set(Object.values(r?.entries||{}).map(c=>Number(c.uid)));let o=[];i&&i!=="__NEW_BLANK__"&&i!==a?o=k(t.ledger.worldbooks[i]||[]).map(c=>({...c,uids:(c.uids||[]).filter(p=>n.has(Number(p)))})).filter(c=>c.uids.length>0):o=(t.ledger.worldbooks[a]||[]).map(c=>({...c,uids:(c.uids||[]).filter(p=>n.has(Number(p)))})).filter(c=>c.uids.length>0);const d=new Map;for(const[c,p]of(s||new Map).entries()){if(!n.has(Number(c)))continue;const l=`${p.sourceKind}::${p.sourceName}`;d.has(l)||d.set(l,{sourceName:p.sourceName,sourceKind:p.sourceKind,uids:[],itemNames:[]});const m=d.get(l);m.uids.push(Number(c));const u=r.entries[String(c)];m.itemNames.push(String(u?.comment||p.name||`#${c}`))}for(const c of d.values()){const p=`wbatch_${Date.now().toString(36)}_${Math.random().toString(36).slice(2,6)}`;for(const l of c.uids){const m=r.entries[String(l)];m&&(m.extensions={...m.extensions||{},st_prompt_stitcher:{batchId:p,sourceName:c.sourceName}})}o.unshift({batchId:p,sourceName:c.sourceName,sourceKind:c.sourceKind,stitchedAt:new Date().toISOString(),uids:c.uids,itemNames:c.itemNames})}t.ledger.worldbooks[a]=o,Me()}function Dr(i,a){const s=ie(),r=s.ledger.worldbooks[i];Array.isArray(r)&&(s.ledger.worldbooks[i]=r.filter(t=>t.batchId!==a),Me())}async function Mr(){if(!e.isUpdatingExtension){e.isUpdatingExtension=!0,Ks(),e.modalOpen&&$();try{const i=await fetch("/api/extensions/update",{method:"POST",headers:ye(),body:JSON.stringify({extensionName:Us,global:e.updateScopeGlobal})});if(!i.ok)throw new Error(`HTTP ${i.status}`);try{if(sessionStorage.removeItem(Vs),sessionStorage.removeItem(Gs),"caches"in window){const a=await caches.keys();await Promise.all(a.map(s=>caches.delete(s)))}}catch{}C("success","更新完成，正在刷新页面…"),setTimeout(()=>{window.location.reload()},800)}catch(i){e.isUpdatingExtension=!1,C("error",`自动更新失败：${i?.message||i}`),Ks(),e.modalOpen&&$()}}}function jt(){return[...e.externalFiles.values()].filter(i=>i.kind==="preset")}function Wt(){return[...e.externalFiles.values()].filter(i=>i.kind==="worldbook")}function se(){return e.mode==="preset"||e.mode==="convert"&&e.convertDir==="preset_to_wb"}function V(){return e.workspaceView==="manage"?e.manageDomain==="preset":e.mode==="preset"||e.mode==="convert"&&e.convertDir==="wb_to_preset"}function Ct(){je(),We();const i=ue(),a=jt(),s=Wt();if((!e.presetTargetName||!e.hostPresetNames.includes(e.presetTargetName))&&(e.presetTargetName=i||e.hostPresetNames[0]||"",e.presetNewNameDirty=!1),e.presetNewNameDirty||(e.presetNewName=`${e.presetTargetName||"默认预设"}_缝合`),e.presetSourceType==="host"){if(!e.presetSourceKey||!e.hostPresetNames.includes(e.presetSourceKey)){const r=e.hostPresetNames.find(t=>t!==e.presetTargetName);e.presetSourceKey=r||i||e.hostPresetNames[0]||""}}else if(!e.presetSourceKey||!e.externalFiles.has(e.presetSourceKey))if(a.length>0)e.presetSourceKey=a[0].id;else{e.presetSourceType="host";const r=e.hostPresetNames.find(t=>t!==e.presetTargetName);e.presetSourceKey=r||i||e.hostPresetNames[0]||""}if((!e.wbTargetName||e.wbTargetName==="__NEW_BLANK__"&&!e.wbUserExplicitlyPickedBlank&&e.hostWorldbookNames.length>0||e.wbTargetName!=="__NEW_BLANK__"&&!e.hostWorldbookNames.includes(e.wbTargetName))&&(e.wbTargetName=e.hostWorldbookNames[0]||"__NEW_BLANK__",e.wbNewNameDirty=!1),e.wbTargetName==="__NEW_BLANK__"&&e.wbSaveMode==="overwrite"&&(e.wbSaveMode="save_as"),e.wbSourceType==="host"){if(!e.wbSourceKey||!e.hostWorldbookNames.includes(e.wbSourceKey)){const r=e.hostWorldbookNames.find(t=>t!==e.wbTargetName);e.wbSourceKey=r||e.hostWorldbookNames[0]||""}}else if(!e.wbSourceKey||!e.externalFiles.has(e.wbSourceKey))if(s.length>0)e.wbSourceKey=s[0].id;else{e.wbSourceType="host";const r=e.hostWorldbookNames.find(t=>t!==e.wbTargetName);e.wbSourceKey=r||e.hostWorldbookNames[0]||""}if(!e.wbNewNameDirty)if(e.wbTargetName&&e.wbTargetName!=="__NEW_BLANK__")e.wbNewName=`${e.wbTargetName}_缝合`;else{const r=se()?fe()||"预设提取":Ue()||"新建世界书";e.wbNewName=`${r}_世界书`}L(!1),U(!1)}function F(){return e.presetSourceType==="external"?e.externalFiles.get(e.presetSourceKey)?.presetData||null:e.presetSourceKey?be(e.presetSourceKey):null}function fe(){return e.presetSourceType==="external"?e.externalFiles.get(e.presetSourceKey)?.sourceTitle||"":e.presetSourceKey||""}function Bt(){return e.wbSourceType==="external"?e.externalFiles.get(e.wbSourceKey)?.worldData||null:e.wbSourceKey&&e.loadedHostWorldbooks.get(e.wbSourceKey)||null}function Ue(){return e.wbSourceType==="external"?e.externalFiles.get(e.wbSourceKey)?.sourceTitle||"":e.wbSourceKey||""}async function G({forceRefreshWorldbooks:i=!1}={}){mt(),await er({force:i}),Ct();const a=[];e.presetSourceType==="host"&&e.presetSourceKey&&a.push(ht(e.presetSourceKey)),e.presetTargetName&&a.push(ht(e.presetTargetName)),e.wbSourceType==="host"&&e.wbSourceKey&&(i||!e.loadedHostWorldbooks.has(e.wbSourceKey))&&a.push(Ce(e.wbSourceKey,{forceRefresh:i}).catch(s=>{console.warn(`[${z}] 加载源世界书 "${e.wbSourceKey}" 失败:`,s)})),e.wbTargetName&&e.wbTargetName!=="__NEW_BLANK__"&&(i||!e.loadedHostWorldbooks.has(e.wbTargetName))&&a.push(Ce(e.wbTargetName,{forceRefresh:i}).catch(s=>{console.warn(`[${z}] 加载目标世界书 "${e.wbTargetName}" 失败:`,s)})),a.length>0&&await Promise.all(a),L(!1),U(!1)}function ve(){if(e.presetSourceFilter==="regex_only"||e.presetSourceFilter==="script_only")return[];const i=F(),a=E(i),s=e.presetSourceSearch.trim().toLowerCase();return a.filter(r=>{if(e.presetSourceFilter==="custom"||e.presetSourceFilter==="prompt_only"){if(r.isBuiltin)return!1}else if(e.presetSourceFilter==="with_builtin"){if(r.isPureMarker||r.isBuiltin&&!r.content.trim())return!1}else if(e.presetSourceFilter==="enabled"&&(r.isPureMarker||!r.enabled))return!1;return!(s&&!`${r.name}
${r.identifier}
${r.content}`.toLowerCase().includes(s))})}function Kt(){if(e.presetSourceFilter==="prompt_only"||e.presetSourceFilter==="script_only")return[];const i=F(),a=ne(i),s=e.presetSourceSearch.trim().toLowerCase();return a.filter(r=>!(e.presetSourceFilter==="enabled"&&!r.enabled||s&&!`${r.scriptName}
${r.findRegex}
${r.replaceString}`.toLowerCase().includes(s)))}function Lt(){if(e.presetSourceFilter==="prompt_only"||e.presetSourceFilter==="regex_only")return[];const i=F(),a=oe(i),s=e.presetSourceSearch.trim().toLowerCase();return a.filter(r=>!(e.presetSourceFilter==="enabled"&&!r.enabled||s&&!`${r.name}
${r.buttonNames.join(" ")}
${r.info}
${r.content}`.toLowerCase().includes(s)))}function $e(){const i=F();return E(i).filter(a=>!a.isPureMarker&&e.selectedPresetItemIds.has(a.identifier))}function Ae(){const i=F();return ne(i).filter(a=>e.selectedPresetRegexIds.has(a.id))}function Ne(){const i=F();return oe(i).filter(a=>e.selectedPresetScriptIds.has(a.id))}function Rt(){const i=Bt(),a=J(i),s=e.wbSourceSearch.trim().toLowerCase();return a.filter(r=>!(e.wbSourceFilter==="constant"&&!r.constant||e.wbSourceFilter==="keyword"&&r.constant||e.wbSourceFilter==="enabled"&&!r.enabled||s&&!`${r.title}
${r.keys.join(" ")}
${r.content}`.toLowerCase().includes(s)))}function Se(){const i=Bt();return J(i).filter(a=>e.selectedWbItemUids.has(a.uid))}function Et(i){if(!i)return"";try{const a=new Date(i),s=r=>String(r).padStart(2,"0");return`${s(a.getMonth()+1)}-${s(a.getDate())} ${s(a.getHours())}:${s(a.getMinutes())}`}catch{return""}}function Y(i,a){i==="preset"&&a==="preset"?e.mode="preset":i==="worldbook"&&a==="worldbook"?e.mode="worldbook":i==="preset"&&a==="worldbook"?(e.mode="convert",e.convertDir="preset_to_wb"):(e.mode="convert",e.convertDir="wb_to_preset")}function Ut(){return se()?e.presetSourceType==="external"?{kindBadge:"本地预设",name:e.externalFiles.get(e.presetSourceKey)?.sourceTitle||"未选本地预设",selectedVal:`preset_ext::${e.presetSourceKey}`,defaultTab:"external"}:{kindBadge:"预设",name:e.presetSourceKey||"未选预设",selectedVal:`preset_host::${e.presetSourceKey}`,defaultTab:"preset"}:e.wbSourceType==="external"?{kindBadge:"本地世界书",name:e.externalFiles.get(e.wbSourceKey)?.sourceTitle||"未选本地世界书",selectedVal:`wb_ext::${e.wbSourceKey}`,defaultTab:"external"}:{kindBadge:"世界书",name:e.wbSourceKey||"未选世界书",selectedVal:`wb_host::${e.wbSourceKey}`,defaultTab:"worldbook"}}function ot(){return V()?{kindBadge:"预设",name:e.presetTargetName||"未选预设",selectedVal:`preset_target::${e.presetTargetName}`,defaultTab:"preset"}:{kindBadge:"世界书",name:e.wbTargetName==="__NEW_BLANK__"?"+ 新建空白世界书":e.wbTargetName||"未选世界书",selectedVal:`wb_target::${e.wbTargetName||"__NEW_BLANK__"}`,defaultTab:"worldbook"}}function me(i,{compactMobile:a=!1}={}){const s=i==="source",r=s?Ut():ot(),t=e.pickerOpenFor===i,n=a?s?"从A":"进B":r.kindBadge;return`
    <button type="button"
            class="st-ps-picker-trigger ${t?"is-open":""}"
            data-action="toggle-resource-picker"
            data-side="${i}"
            title="${w(`[${r.kindBadge}] ${r.name}（点击搜索或切换）`)}">
      <span class="st-ps-trig-kind ${s?"":"is-target"}">${A(n)}</span>
      <span class="st-ps-trig-name">${A(r.name)}</span>
      <i class="fa-solid ${t?"fa-chevron-up":"fa-chevron-down"}"></i>
    </button>
  `}function Or(){const i=e.pickerOpenFor;if(i!=="source"&&i!=="target")return"";const a=i==="source",s=a?Ut():ot(),r=ue(),t=jt(),n=Wt(),o=e.pickerSearch.trim().toLowerCase(),d=e.hostPresetNames.map(x=>({tab:"preset",kindLabel:"预设",title:x,badge:x===r?"当前使用":"",val:a?`preset_host::${x}`:`preset_target::${x}`})),c=[...a?[]:[{tab:"worldbook",kindLabel:"新建",title:"+ 新建空白世界书",badge:"空白底板",val:"wb_target::__NEW_BLANK__"}],...e.hostWorldbookNames.map(x=>({tab:"worldbook",kindLabel:"世界书",title:x,badge:"",val:a?`wb_host::${x}`:`wb_target::${x}`}))],p=a?[...t.map(x=>({tab:"external",kindLabel:"本地预设",title:x.sourceTitle,badge:x.fileName||"",val:`preset_ext::${x.id}`})),...n.map(x=>({tab:"external",kindLabel:"本地世界书",title:x.sourceTitle,badge:x.fileName||"",val:`wb_ext::${x.id}`}))]:[],l=x=>!o||x.title.toLowerCase().includes(o),m=d.filter(l),u=c.filter(l),y=p.filter(l);let v=e.pickerTab;!a&&v==="external"&&(v="preset");let h=[];v==="preset"?h=m:v==="worldbook"?h=u:v==="external"?h=y:h=[...m,...u,...y];const f=120,S=!o&&!e.pickerShowAll&&h.length>f;let g=S?h.slice(0,f):h;if(S&&s.selectedVal&&!g.some(x=>x.val===s.selectedVal)){const x=h.find(N=>N.val===s.selectedVal);x&&(g=[x,...g])}const I=h.length===0?`<div class="st-ps-picker-empty">
          ${v==="external"&&p.length===0?"尚未打开本地文件，可点击下方按钮免导入打开本地预设 / 世界书 JSON 或角色卡 PNG":o?`当前分类下未找到包含「${A(e.pickerSearch)}」的项（可切上方「全部」查看）`:"当前分类暂无条目"}
        </div>`:g.map(x=>{const N=x.val===s.selectedVal;return`
              <button type="button"
                      class="st-ps-picker-item ${N?"is-selected":""}"
                      data-action="pick-resource-item"
                      data-side="${i}"
                      data-val="${w(x.val)}">
                <span class="st-ps-picker-item-kind ${x.tab==="worldbook"?"is-wb":x.tab==="external"?"is-ext":""}">${A(x.kindLabel)}</span>
                <span class="st-ps-picker-item-title">${A(x.title)}</span>
                ${x.badge?`<span class="st-ps-meta-tag">${A(x.badge)}</span>`:""}
                ${N?'<span class="st-ps-picker-check">✓</span>':""}
              </button>
            `}).join("")+(S?`<button type="button" class="menu_button interactable st-ps-compact-btn" style="width:100%;margin-top:6px;justify-content:center;" data-action="expand-all-picker-items">已显示前 ${f} 项，点此展开全部 ${h.length} 项（或直接输入关键词搜索）</button>`:"");return`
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
            <button type="button" class="st-ps-picker-tab ${v==="preset"?"is-active":""}" data-action="set-picker-tab" data-tab="preset">
              只看预设 (${m.length})
            </button>
            <button type="button" class="st-ps-picker-tab ${v==="worldbook"?"is-active":""}" data-action="set-picker-tab" data-tab="worldbook">
              只看世界书 (${u.length})
            </button>
            ${a?`<button type="button" class="st-ps-picker-tab ${v==="external"?"is-active":""}" data-action="set-picker-tab" data-tab="external">
                    本地文件 (${y.length})
                  </button>`:""}
            <button type="button" class="st-ps-picker-tab ${v==="all"?"is-active":""}" data-action="set-picker-tab" data-tab="all">
              全部 (${m.length+u.length+y.length})
            </button>
          </div>

          <input type="search"
                 class="text_pole st-ps-picker-search"
                 placeholder="输入名称搜索哪个预设、哪个世界书…"
                 value="${w(e.pickerSearch)}"
                 data-input="resource-picker-search" />
        </div>

        <div class="st-ps-picker-list" data-scroll-id="resource-picker-list">
          ${I}
        </div>

        ${a?`<div class="st-ps-picker-foot">
                <button type="button" class="menu_button interactable st-ps-compact-btn" data-action="open-external-json" data-expect="${v==="worldbook"?"worldbook":"preset"}">
                  <i class="fa-solid fa-folder-open"></i>
                  <span>+ 免导入打开本地 JSON / 角色卡 PNG</span>
                </button>
              </div>`:""}
      </div>
    </div>
  `}async function jr(i,a){const s=String(a||"");if(s){if(i==="source"){const r=V()?"preset":"worldbook";s.startsWith("preset_ext::")?(e.presetSourceType="external",e.presetSourceKey=s.slice(12),e.selectedPresetItemIds.clear(),e.selectedPresetRegexIds.clear(),e.selectedPresetScriptIds.clear(),Y("preset",r)):s.startsWith("preset_host::")?(e.presetSourceType="host",e.presetSourceKey=s.slice(13),e.selectedPresetItemIds.clear(),e.selectedPresetRegexIds.clear(),e.selectedPresetScriptIds.clear(),Y("preset",r)):s.startsWith("wb_ext::")?(e.wbSourceType="external",e.wbSourceKey=s.slice(8),e.selectedWbItemUids.clear(),Y("worldbook",r)):s.startsWith("wb_host::")&&(e.wbSourceType="host",e.wbSourceKey=s.slice(9),e.selectedWbItemUids.clear(),Y("worldbook",r)),e.pickerOpenFor="",e.pickerShowAll=!1,await G({forceRefreshWorldbooks:!1}),$();return}if(i==="target"){const r=se()?"preset":"worldbook";s.startsWith("preset_target::")?(e.presetTargetName=s.slice(15),e.presetNewNameDirty=!1,e.manageDomain="preset",e.manageSelectedPresetIds.clear(),Y(r,"preset"),e.pickerOpenFor="",e.pickerShowAll=!1,await G({forceRefreshWorldbooks:!1}),L(!0)):s.startsWith("wb_target::")&&(e.wbTargetName=s.slice(11),e.wbUserExplicitlyPickedBlank=e.wbTargetName==="__NEW_BLANK__",e.wbNewNameDirty=!1,e.manageDomain="worldbook",e.manageSelectedWbUids.clear(),e.wbShowAllManageRows=!1,e.wbTargetName==="__NEW_BLANK__"&&(e.wbSaveMode="save_as"),Y(r,"worldbook"),e.pickerOpenFor="",e.pickerShowAll=!1,await G({forceRefreshWorldbooks:!1}),U(!0)),$()}}}function ks(){const i=e.presetDraft;if(!i)return[];const a=i.stagedMeta&&i.stagedMeta.size>0,s=i.stagedRegexMeta&&i.stagedRegexMeta.size>0,r=i.stagedScriptMeta&&i.stagedScriptMeta.size>0;if(!a&&!s&&!r)return[];const t=new Map((i.data?.prompts||[]).map(l=>[String(l?.identifier||""),l])),n=new Map((i.data?.extensions?.regex_scripts||[]).map(l=>[String(l?.id||""),l])),o=q(i.data),d=new Map((o.scripts||[]).map(l=>[String(l?.id||""),l])),c=new Map,p=(l,m)=>{const u=String(l||"外部预设");return c.has(u)||c.set(u,{sourceName:u,sourceKind:m||"preset",itemIds:[],regexIds:[],scriptIds:[],items:[]}),c.get(u)};for(const[l,m]of(i.stagedMeta||new Map).entries()){if(!t.has(l))continue;const u=t.get(l),y=p(m?.sourceName,m?.sourceKind);y.itemIds.push(l),y.items.push({id:l,kind:"prompt",name:String(u?.name||m?.name||l)})}for(const[l,m]of(i.stagedRegexMeta||new Map).entries()){if(!n.has(l))continue;const u=n.get(l),y=p(m?.sourceName,m?.sourceKind);y.regexIds.push(l),y.items.push({id:l,kind:"regex",name:`[正则] ${String(u?.scriptName||m?.name||l)}`})}for(const[l,m]of(i.stagedScriptMeta||new Map).entries()){if(!d.has(l))continue;const u=d.get(l),y=p(m?.sourceName,m?.sourceKind);y.scriptIds.push(l),y.items.push({id:l,kind:"script",name:`[脚本] ${String(u?.name||m?.name||l)}`})}return[...c.values()]}function Is(){const i=e.wbDraft;if(!i||!i.stagedMeta||i.stagedMeta.size===0)return[];const a=i.data?.entries||{},s=new Map;for(const[r,t]of i.stagedMeta.entries()){const n=a[String(r)];if(!n)continue;const o=String(t?.sourceName||"外部世界书");s.has(o)||s.set(o,{sourceName:o,sourceKind:t?.sourceKind||"worldbook",uids:[],items:[]});const d=s.get(o);d.uids.push(Number(r)),d.items.push({uid:Number(r),name:String(n?.comment||t?.name||`#${r}`)})}return[...s.values()]}function dt(){const i=e.insertPickerPending;if(se()){const s=E(F()).filter(r=>!r.isPureMarker);if(i?.mode==="single"&&i.itemId){const r=s.find(t=>t.identifier===i.itemId);return r?[r]:[]}if(i?.mode==="group"&&Array.isArray(i.itemIds)){const r=new Set(i.itemIds);return s.filter(t=>r.has(t.identifier))}return $e()}const a=J(Bt());if(i?.mode==="single"&&Number.isInteger(i.uid)){const s=a.find(r=>r.uid===i.uid);return s?[s]:[]}return Se()}function Wr(){if(V()){L(!1);const s=e.presetDraft?E(e.presetDraft.data).filter(t=>t.inOrder):[];if(e.presetAnchorTargetId==="__TOP__")return"列表最顶部";if(e.presetAnchorTargetId==="__BOTTOM__")return"列表最末尾";const r=s.find(t=>t.identifier===e.presetAnchorTargetId);return`在「${r?r.slotLabel||r.name:e.presetAnchorTargetId}」${e.presetAnchorPos==="before"?"之前":"之后"}`}U(!1);const i=e.wbDraft?J(e.wbDraft.data,e.wbDraft.uidOrder):[];if(e.wbAnchorTargetUid==="__TOP__")return"列表最顶部";if(e.wbAnchorTargetUid==="__BOTTOM__")return"列表最末尾";const a=i.find(s=>s.uid===Number(e.wbAnchorTargetUid));return`在「${a?a.title:`#${e.wbAnchorTargetUid}`}」${e.wbAnchorPos==="before"?"之前":"之后"}`}function As(i){if(!se()||!V())return[];const a=ne(F());if(a.length===0)return[];const s=new Map;for(const r of Ae())s.set(r.id,r);for(const r of i||[])for(const t of gs(r,a))s.has(t.id)||s.set(t.id,t);return[...s.values()]}function Cr(){if(!e.insertPickerOpen)return"";const i=dt();if(i.length===0)return"";const a=V(),s=se(),r=s?F():null,t=s?E(r):[],n=a&&s?ne(r):[],o=a&&s?oe(r):[],d=a&&s?Be(r):{},c=Object.keys(d||{}).length,p=As(i),l=new Set(p.map(D=>D.id)),m=n.filter(D=>e.insertPickerSelectedRegexIds.has(D.id)).length,u=o.filter(D=>e.insertPickerSelectedScriptIds.has(D.id)).length;a&&L(!1);const y=a&&s?St(i,t,e.presetDraft?.data):{isolatedWrapperItems:[],companionChainItems:[],unfedGateItems:[],suggestedEnabledWriterItems:[]},v=a&&s?It(r):new Map,h=i.filter(D=>v.has(D.identifier)).length,f=ot(),S=e.insertPickerSearch.trim().toLowerCase(),g=String(i[0]?.name||i[0]?.title||"已选条目").trim(),I=e.insertPickerPending?.groupLabel?`（分组：${e.insertPickerPending.groupLabel}）`:"",x=i.length===1?`即将放入 1 项：「${g}」${I}`:`即将放入 ${i.length} 项：「${g}」等${I}`;let N=[],P=!1,T="__BOTTOM__",j="after";if(a){const D=e.presetDraft,O=D?E(D.data).filter(M=>M.inOrder):[];P=O.some(M=>M.identifier==="chatHistory"),T=e.presetAnchorTargetId||"chatHistory",j=e.presetAnchorPos||"before",N=O.map((M,X)=>({idx:X+1,id:M.identifier,title:M.slotLabel||M.name,badge:M.isPureMarker?"系统槽":M.isBuiltin?"内置":M.role,isStaged:!!D?.stagedMeta?.has(M.identifier)}))}else{U(!1);const D=e.wbDraft,O=D?J(D.data,D.uidOrder):[];T=String(e.wbAnchorTargetUid??"__BOTTOM__"),j=e.wbAnchorPos||"after",N=O.map((M,X)=>({idx:X+1,id:String(M.uid),title:M.title,badge:M.position===4?`@D${M.depth}`:Ve[M.position]||"角色前",isStaged:!!D?.stagedMeta?.has(M.uid)}))}const b=N.filter(D=>!S||D.title.toLowerCase().includes(S)||String(D.idx)===S),K=Wr(),W=y.isolatedWrapperItems.length>0?`<div class="st-ps-macro-guard-box">
          <div class="st-ps-macro-guard-title">
            <span class="st-ps-macro-tag">变量壳检测</span>
            <span>所选条目中有 ${y.isolatedWrapperItems.length} 条内容包裹在 <code>{{setvar}}</code> 变量壳内（B 中无对应输出口，直接原样放入不会发给 AI）：</span>
          </div>
          <div class="st-ps-macro-guard-opts">
            <button type="button"
                    class="st-ps-regex-chip ${e.insertPickerMacroMode==="unwrap"?"is-selected":""}"
                    data-action="set-insert-macro-mode"
                    data-macro-mode="unwrap">
              <span class="st-ps-regex-chip-box">${e.insertPickerMacroMode==="unwrap"?"✓":""}</span>
              <span>自动剥去 setvar 外壳转为直出提示词（推荐）</span>
            </button>
            ${y.companionChainItems.length>0?`<button type="button"
                          class="st-ps-regex-chip ${e.insertPickerMacroMode==="bundle_chain"?"is-selected":""}"
                          data-action="set-insert-macro-mode"
                          data-macro-mode="bundle_chain"
                          title="${w(`连带缝入：${y.companionChainItems.map(D=>D.name).join("、")}`)}">
                    <span class="st-ps-regex-chip-box">${e.insertPickerMacroMode==="bundle_chain"?"✓":""}</span>
                    <span>保留变量壳，连带缝入总闸门与清零头 (+${y.companionChainItems.length}条)</span>
                  </button>`:""}
            <button type="button"
                    class="st-ps-regex-chip ${e.insertPickerMacroMode==="keep_raw"?"is-selected":""}"
                    data-action="set-insert-macro-mode"
                    data-macro-mode="keep_raw">
              <span class="st-ps-regex-chip-box">${e.insertPickerMacroMode==="keep_raw"?"✓":""}</span>
              <span>保持原样不处理</span>
            </button>
          </div>
        </div>`:y.unfedGateItems.length>0&&y.suggestedEnabledWriterItems.length>0?`<div class="st-ps-macro-guard-box">
            <div class="st-ps-macro-guard-title">
              <span class="st-ps-macro-tag">总闸门检测</span>
              <span>所选条目读取了 ${y.unfedGateItems[0].missingReadVars.length} 个宏变量，尚未包含对应的 <code>{{setvar}}</code> 子条目：</span>
            </div>
            <div class="st-ps-macro-guard-opts">
              <button type="button"
                      class="st-ps-beam-btn is-primary"
                      data-action="picker-include-gate-writers"
                      title="${w(y.suggestedEnabledWriterItems.map(D=>D.name).join("、"))}">
                + 一键并入源预设已启用的关联变量条目与清零头 (+${y.suggestedEnabledWriterItems.length}条)
              </button>
            </div>
          </div>`:"",B=b.length===0?`<div class="st-ps-picker-empty">未在 B 中找到包含「${A(e.insertPickerSearch)}」的条目</div>`:b.map(D=>`
          <div class="st-ps-pos-pick-row ${D.isStaged?"is-staged":""}">
            <span class="st-ps-idx">${D.idx}</span>
            <span class="st-ps-picker-item-title" title="${w(D.title)}">${A(D.title)}</span>
            <span class="st-ps-meta-tag">${A(D.badge)}</span>
            ${D.isStaged?'<span class="st-ps-staged-tag">新插入</span>':""}
            <div class="st-ps-pos-pick-acts">
              <button type="button"
                      class="st-ps-pos-chip"
                      data-action="confirm-insert-pos"
                      data-target="${w(D.id)}"
                      data-pos="before">
                插在它前面
              </button>
              <button type="button"
                      class="st-ps-pos-chip is-active"
                      data-action="confirm-insert-pos"
                      data-target="${w(D.id)}"
                      data-pos="after">
                插在它后面
              </button>
            </div>
          </div>`).join("");return`
    <div class="st-ps-picker-backdrop" data-action="close-insert-pos-picker">
      <div class="st-ps-picker-popover st-ps-pos-picker-popover" data-stop-picker-close="1">
        <div class="st-ps-picker-head">
          <div style="min-width:0;flex:1;">
            <div class="st-ps-picker-title">选择放进 B（${A(f.name)}）的哪个位置</div>
            <div class="st-ps-muted st-ps-ellipsis" style="font-size:11.5px;margin-top:2px;">${A(x)}</div>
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
                    data-target="${w(T)}"
                    data-pos="${w(j)}">
              当前插槽：${A(K)}
            </button>
            ${a&&P&&!(T==="chatHistory"&&j==="before")?`<button type="button"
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
            ${a&&h>0?`<label class="st-ps-inline-opt-label" title="将源预设的分组文件夹名称同步写入目标预设 B，方便折叠管理">
                    <input type="checkbox" class="st-ps-cb" ${e.insertPickerSyncPromptGroups?"checked":""} data-change="toggle-insert-picker-sync-groups" />
                    <span>同步分组文件夹 (${h})</span>
                  </label>`:""}
          </div>

          ${W}

          <input type="search"
                 class="text_pole st-ps-picker-search"
                 placeholder="搜索 B 里的条目名称，点右侧「插在它前面 / 后面」…"
                 value="${w(e.insertPickerSearch)}"
                 data-input="insert-pos-picker-search" />

          ${a&&n.length>0?`<div class="st-ps-regex-picker-box">
                  <div class="st-ps-regex-picker-head">
                    <span>可勾选要一起缝过来的预设正则（已选 ${m}/${n.length}）</span>
                    <div style="display:inline-flex;align-items:center;gap:8px;">
                      <button type="button" class="st-ps-text-act" data-action="picker-select-all-regexes">全选</button>
                      <button type="button" class="st-ps-text-act" data-action="picker-clear-all-regexes">不带正则</button>
                    </div>
                  </div>
                  <div class="st-ps-regex-chip-list">
                    ${n.map(D=>{const O=e.insertPickerSelectedRegexIds.has(D.id),M=l.has(D.id);return`
                          <button type="button"
                                  class="st-ps-regex-chip ${O?"is-selected":""}"
                                  data-action="toggle-picker-regex-chip"
                                  data-regex-id="${w(D.id)}"
                                  title="${w(`查找：${D.findRegex}`)}">
                            <span class="st-ps-regex-chip-box">${O?"✓":""}</span>
                            <span class="st-ps-ellipsis">${A(D.scriptName)}</span>
                            ${M?'<span class="st-ps-rx-tag is-link">关联</span>':""}
                          </button>
                        `}).join("")}
                  </div>
                </div>`:""}

          ${a&&o.length>0?`<div class="st-ps-regex-picker-box">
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
                    ${o.map(D=>{const O=e.insertPickerSelectedScriptIds.has(D.id);return`
                          <button type="button"
                                  class="st-ps-regex-chip ${O?"is-selected":""}"
                                  data-action="toggle-picker-script-chip"
                                  data-script-id="${w(D.id)}"
                                  title="${w(`${D.name} · ${D.scopeLabel} · ${D.lineCount}行`)}">
                            <span class="st-ps-regex-chip-box">${O?"✓":""}</span>
                            <span class="st-ps-ellipsis">${A(D.name)}</span>
                            <span class="st-ps-script-tag">脚本</span>
                          </button>
                        `}).join("")}
                  </div>
                </div>`:""}
        </div>

        <div class="st-ps-picker-list" data-scroll-id="insert-pos-picker-list">
          ${B}
        </div>
      </div>
    </div>
  `}function Ns(){const i=jt(),a=F(),s=E(a),r=$t(s),t=ne(a),n=oe(a),o=ve(),d=Kt(),c=Lt(),p=$e(),l=Ae(),m=Ne(),u=V(),y=p.length+(u?l.length+m.length:0),v=re(o,a),h=`${e.presetSourceType}::${e.presetSourceKey}::${e.presetSourceFilter}`;if(e.sourceGroupsInitializedFor!==h&&(e.sourceGroupsInitializedFor=h,e.expandedPresetSourceGroupKeys.clear(),v.groupCount>0&&v.groupCount<=3))for(const b of v.entries)b.kind==="group"&&e.expandedPresetSourceGroupKeys.add(b.groupKey);const f=e.presetSourceSearch.trim().length>0,S=v.hasGroups&&(e.presetSourceGroupMode==="grouped"||e.presetSourceGroupMode==="auto"&&(v.hasExplicitGroup||o.length>=10)),g=b=>{const K=e.selectedPresetItemIds.has(b.identifier),W=e.expandedPresetPreviewIds.has(b.identifier),B=b.injectionPosition===1?`@D${b.injectionDepth}`:"相对",D=u&&!b.isPureMarker?gs(b,t):[],O=b.isPureMarker?null:r.byItemId.get(b.identifier);let M="";if(O?.isPureSetvarWrapper){const X=O.setVarsNonEmpty.map(he=>he.name).join("、");M=`<span class="st-ps-macro-tag" title="内容包裹在 {{setvar::${w(X)}}} 中；单缝进 B 时将提示自动剥壳或连带缝入输出口">变量壳</span>`}else O?.isPureResetHeader?M=`<span class="st-ps-macro-tag is-soft" title="初始化清零 ${O.resetVars.length} 个宏变量">变量清零(${O.resetVars.length})</span>`:O&&O.getVars.length>0&&(M=`<span class="st-ps-macro-tag is-gate" title="读取并输出宏变量：${w(O.getVars.slice(0,8).join("、"))}${O.getVars.length>8?"…":""}">变量出口(${O.getVars.length})</span>`);return`
      <div class="st-ps-row ${K?"is-checked":""} ${b.isPureMarker?"is-marker":""}" data-preset-item-id="${w(b.identifier)}">
        <div class="st-ps-row-head" data-action="${b.isPureMarker?"":"toggle-preset-item"}" data-item-id="${w(b.identifier)}">
          <input type="checkbox" class="st-ps-cb" ${K?"checked":""} ${b.isPureMarker?"disabled":""} tabindex="-1" />
          <div class="st-ps-row-main">
            <div class="st-ps-row-title-line">
              <span class="st-ps-row-title" title="${w(b.name)}">${A(b.name)}</span>
            </div>
            <div class="st-ps-row-meta-line">
              ${M}
              ${D.length>0?`<span class="st-ps-rx-tag is-link" title="自动匹配到关联正则：${w(D.map(X=>X.scriptName).join("、"))}（缝入时可顺带带上）">关联正则(${D.length})</span>`:""}
              <span class="st-ps-meta-tag">${A(b.role)}</span>
              ${b.isPureMarker?'<span class="st-ps-meta-tag">系统槽</span>':`<span class="st-ps-meta-tag">${A(B)}</span>`}
              ${!b.isPureMarker&&!b.enabled?'<span class="st-ps-meta-tag is-dim">未启用</span>':""}
              ${b.isPureMarker?"":`<span class="st-ps-char-count">${b.charCount}字</span>`}
            </div>
          </div>
          ${b.isPureMarker?"":`<div class="st-ps-row-btns">
                  <button type="button" class="st-ps-icon-act" data-action="toggle-preset-preview" data-item-id="${w(b.identifier)}" title="${W?"收起内容":"查看内容"}">
                    <i class="fa-solid ${W?"fa-chevron-up":"fa-chevron-down"}"></i>
                  </button>
                  <button type="button" class="st-ps-icon-act is-insert" data-action="quick-insert-preset-item" data-item-id="${w(b.identifier)}" title="选择位置放进 B">
                    <i class="fa-solid fa-plus"></i>
                  </button>
                </div>`}
        </div>
        ${W?`<pre class="st-ps-code-box">${A(b.content||"（空）")}</pre>`:""}
      </div>
    `},I=S?v.entries.map(b=>{if(b.kind==="item")return g(b.item);const K=b.items.filter(M=>!M.isPureMarker),W=K.filter(M=>e.selectedPresetItemIds.has(M.identifier)).length,B=K.filter(M=>M.enabled).length,D=K.length>0&&W===K.length,O=f||e.expandedPresetSourceGroupKeys.has(b.groupKey);return`
            <div class="st-ps-group-card ${O?"is-open":""} ${W>0?"has-checked":""}" data-source-group-key="${w(b.groupKey)}">
              <div class="st-ps-group-head" data-action="toggle-source-preset-group" data-group-key="${w(b.groupKey)}">
                <input type="checkbox"
                       class="st-ps-cb"
                       ${D?"checked":""}
                       ${K.length===0?"disabled":""}
                       data-action="toggle-check-source-group"
                       data-group-key="${w(b.groupKey)}"
                       title="整组全选 / 取消全选" />
                <i class="fa-solid ${O?"fa-chevron-down":"fa-chevron-right"} st-ps-group-caret"></i>
                <span class="st-ps-group-title" title="${w(b.groupName)}">${A(b.groupName)}</span>
                ${b.isBaibaiGroup?'<span class="st-ps-meta-tag" title="柏宝箱预设分组">柏宝组</span>':""}
                <span class="st-ps-meta-tag">${K.length}条·开${B}</span>
                ${W>0?`<span class="st-ps-staged-tag">已选${W}</span>`:""}
                ${K.length>0?`<button type="button"
                              class="st-ps-icon-act is-insert"
                              data-action="quick-insert-source-group"
                              data-group-key="${w(b.groupKey)}"
                              title="整组放进 B（共 ${K.length} 条）">
                        <i class="fa-solid fa-plus"></i>
                      </button>`:""}
              </div>
              ${O?`<div class="st-ps-group-body">
                      ${b.items.map(g).join("")}
                    </div>`:""}
            </div>
          `}).join(""):o.map(g).join(""),x=u&&d.length>0?`
        <div class="st-ps-section-divider">
          <span>预设绑定正则 (${d.length})</span>
          <button type="button" class="st-ps-text-act" data-action="select-all-visible-preset-regex">全选正则</button>
        </div>
        ${d.map(b=>{const K=e.selectedPresetRegexIds.has(b.id),W=e.expandedPresetRegexPreviewIds.has(b.id);return`
              <div class="st-ps-row ${K?"is-checked":""}" data-preset-regex-id="${w(b.id)}">
                <div class="st-ps-row-head" data-action="toggle-preset-regex" data-regex-id="${w(b.id)}">
                  <input type="checkbox" class="st-ps-cb" ${K?"checked":""} tabindex="-1" />
                  <div class="st-ps-row-main">
                    <div class="st-ps-row-title-line">
                      <span class="st-ps-row-title" title="${w(b.scriptName)}">${A(b.scriptName)}</span>
                    </div>
                    <div class="st-ps-row-meta-line">
                      <span class="st-ps-rx-tag">正则</span>
                      <span class="st-ps-meta-tag">${A(b.scopeLabel)}</span>
                      ${b.enabled?"":'<span class="st-ps-meta-tag is-dim">未启用</span>'}
                    </div>
                  </div>
                  <div class="st-ps-row-btns">
                    <button type="button" class="st-ps-icon-act" data-action="toggle-preset-regex-preview" data-regex-id="${w(b.id)}" title="${W?"收起正则详情":"查看查找与替换表达式"}">
                      <i class="fa-solid ${W?"fa-chevron-up":"fa-chevron-down"}"></i>
                    </button>
                    <button type="button" class="st-ps-icon-act is-insert" data-action="quick-insert-preset-regex" data-regex-id="${w(b.id)}" title="直接把此条预设正则缝进 B">
                      <i class="fa-solid fa-plus"></i>
                    </button>
                  </div>
                </div>
                ${W?`<div class="st-ps-detail-box">
                        <div class="st-ps-detail-keys">查找正则：<code>${A(b.findRegex||"（空）")}</code></div>
                        <pre class="st-ps-code-box">替换为：${A(b.replaceString||"（空 / 隐藏匹配内容）")}</pre>
                      </div>`:""}
              </div>
            `}).join("")}
      `:"",N=u&&c.length>0?`
        <div class="st-ps-section-divider">
          <span>预设绑定脚本 (${c.length})</span>
          <button type="button" class="st-ps-text-act" data-action="select-all-visible-preset-script">全选脚本</button>
        </div>
        ${c.map(b=>{const K=e.selectedPresetScriptIds.has(b.id),W=e.expandedPresetScriptPreviewIds.has(b.id);return`
              <div class="st-ps-row ${K?"is-checked":""}" data-preset-script-id="${w(b.id)}">
                <div class="st-ps-row-head" data-action="toggle-preset-script" data-script-id="${w(b.id)}">
                  <input type="checkbox" class="st-ps-cb" ${K?"checked":""} tabindex="-1" />
                  <div class="st-ps-row-main">
                    <div class="st-ps-row-title-line">
                      <span class="st-ps-row-title" title="${w(b.name)}">${A(b.name)}</span>
                    </div>
                    <div class="st-ps-row-meta-line">
                      <span class="st-ps-script-tag">${b.isFolder?"脚本夹":"脚本"}</span>
                      <span class="st-ps-meta-tag" title="${w(b.buttonNames.join(" / "))}">${A(b.scopeLabel)}</span>
                      ${b.enabled?"":'<span class="st-ps-meta-tag is-dim">未启用</span>'}
                      <span class="st-ps-char-count">${b.lineCount}行</span>
                    </div>
                  </div>
                  <div class="st-ps-row-btns">
                    <button type="button" class="st-ps-icon-act" data-action="toggle-preset-script-preview" data-script-id="${w(b.id)}" title="${W?"收起脚本代码":"预览脚本源码与按钮"}">
                      <i class="fa-solid ${W?"fa-chevron-up":"fa-chevron-down"}"></i>
                    </button>
                    <button type="button" class="st-ps-icon-act is-insert" data-action="quick-insert-preset-script" data-script-id="${w(b.id)}" title="直接把此条预设脚本缝进 B">
                      <i class="fa-solid fa-plus"></i>
                    </button>
                  </div>
                </div>
                ${W?`<div class="st-ps-detail-box">
                        ${b.buttonNames.length?`<div class="st-ps-detail-keys">快捷按钮：<code>${A(b.buttonNames.join(" · "))}</code></div>`:""}
                        ${b.info?`<div class="st-ps-detail-keys">说明：${A(b.info)}</div>`:""}
                        <pre class="st-ps-code-box">${A(b.content||"（空脚本）")}</pre>
                      </div>`:""}
              </div>
            `}).join("")}
      `:"",P=o.length>0||u&&(d.length>0||c.length>0)?`${I}${x}${N}`:`<div class="st-ps-empty">
        ${e.presetSourceType==="external"&&i.length===0?"点击「从A」或「+ 本地 JSON」可免导入打开预设 JSON、独立正则 JSON 或酒馆助手脚本 JSON":e.presetSourceFilter==="regex_only"?"当前源预设未内嵌预设正则（可点「+ 本地 JSON」打开独立正则 JSON 文件直接缝入）":e.presetSourceFilter==="script_only"?"当前源预设未内嵌酒馆助手脚本（可点「+ 本地 JSON」打开独立脚本 JSON 文件直接缝入）":"没有匹配的条目（若写在 Main 或底部指令槽，将筛选切到「含内置非空」）"}
      </div>`,T=u&&(t.length>0||n.length>0)||v.hasGroups,j=S&&v.entries.filter(b=>b.kind==="group").every(b=>e.expandedPresetSourceGroupKeys.has(b.groupKey));return`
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
          <input type="search" class="text_pole st-ps-search" placeholder="搜索 A 的条目、正则或脚本…" value="${w(e.presetSourceSearch)}" data-input="preset-source-search" />
          <select class="text_pole st-ps-ed-select" data-change="preset-filter-select" title="筛选提示词、正则与脚本">
            <option value="custom" ${e.presetSourceFilter==="custom"?"selected":""}>自定义+组件</option>
            ${u?`<option value="prompt_only" ${e.presetSourceFilter==="prompt_only"?"selected":""}>只看提示词</option>
                   <option value="regex_only" ${e.presetSourceFilter==="regex_only"?"selected":""}>只看正则 (${t.length})</option>
                   <option value="script_only" ${e.presetSourceFilter==="script_only"?"selected":""}>只看脚本 (${n.length})</option>`:""}
            <option value="with_builtin" ${e.presetSourceFilter==="with_builtin"?"selected":""}>含内置非空</option>
            <option value="enabled" ${e.presetSourceFilter==="enabled"?"selected":""}>仅已启用</option>
            <option value="all" ${e.presetSourceFilter==="all"?"selected":""}>全部条目</option>
          </select>
          <button type="button" class="st-ps-text-act" data-action="select-all-visible-preset">全选</button>
          ${y>0?`<button type="button" class="st-ps-beam-btn is-primary" data-action="open-insert-pos-picker" title="把已选条目、预设正则与预设脚本放进 B">放进 B (${y})</button>
                 <button type="button" class="st-ps-text-act" data-action="clear-selected-preset">清空</button>`:""}
        </div>
        ${T?`<div class="st-ps-bar-row st-ps-wrap-tabs-row">
                ${u&&(t.length>0||n.length>0)?`<button type="button" class="st-ps-picker-tab ${e.presetSourceFilter==="custom"?"is-active":""}" data-action="set-preset-filter" data-filter="custom">
                        全部组件
                      </button>
                      <button type="button" class="st-ps-picker-tab ${e.presetSourceFilter==="prompt_only"?"is-active":""}" data-action="set-preset-filter" data-filter="prompt_only">
                        只选提示词
                      </button>
                      ${t.length>0?`<button type="button" class="st-ps-picker-tab ${e.presetSourceFilter==="regex_only"?"is-active":""}" data-action="set-preset-filter" data-filter="regex_only">
                              只选正则 (${t.length}${l.length?` · 选${l.length}`:""})
                            </button>`:""}
                      ${n.length>0?`<button type="button" class="st-ps-picker-tab ${e.presetSourceFilter==="script_only"?"is-active":""}" data-action="set-preset-filter" data-filter="script_only">
                              只选脚本 (${n.length}${m.length?` · 选${m.length}`:""})
                            </button>`:""}`:""}
                ${v.hasGroups&&o.length>0?`<span class="st-ps-subbar-spacer"></span>
                      <button type="button"
                              class="st-ps-picker-tab ${S?"is-active":""}"
                              data-action="toggle-source-group-mode"
                              title="切换分组折叠视图与平铺视图">
                        <i class="fa-solid fa-layer-group"></i>
                        <span>${S?`分组(${v.groupCount})`:"平铺"}</span>
                      </button>
                      ${S?`<button type="button"
                                    class="st-ps-text-act"
                                    data-action="${j?"collapse-all-source-groups":"expand-all-source-groups"}">
                              ${j?"收起全部":"展开全部"}
                            </button>`:""}`:""}
              </div>`:""}
      </div>

      <div class="st-ps-list" data-scroll-id="left-preset">
        ${P}
      </div>
    </div>
  `}function Ps(){const i=Wt(),a=Rt(),s=Se(),r=V(),t=!r&&e.wbDraft?e.wbDraft.data:{entries:{}},n=r?{byUid:new Map}:_s(a,t),o=120,d=!e.wbSourceSearch.trim()&&!e.wbShowAllManageRows&&a.length>o&&s.length===0,c=d?a.slice(0,o):a,p=a.length===0?`<div class="st-ps-empty">
          ${e.wbSourceType==="external"&&i.length===0?"点击右上角「+ 本地 JSON」选择世界书或角色卡 JSON":"没有匹配的世界书条目"}
        </div>`:c.map(l=>{const m=e.selectedWbItemUids.has(l.uid),u=e.expandedWbPreviewUids.has(l.uid),y=n.byUid.get(l.uid),v=l.position===4?`@D${l.depth}`:Ve[l.position]||"角色前";return`
              <div class="st-ps-row ${m?"is-checked":""}" data-wb-uid="${l.uid}">
                <div class="st-ps-row-head" data-action="toggle-wb-item" data-uid="${l.uid}">
                  <input type="checkbox" class="st-ps-cb" ${m?"checked":""} tabindex="-1" />
                  <span class="st-ps-lamp ${l.constant?"is-const":"is-key"}" title="${l.constant?"常驻 (Constant)":"关键词触发"}"></span>
                  <div class="st-ps-row-main">
                    <div class="st-ps-row-title-line">
                      <span class="st-ps-row-title" title="${w(l.title)}">${A(l.title)}</span>
                    </div>
                    <div class="st-ps-row-meta-line">
                      <span class="st-ps-meta-tag">${A(v)}</span>
                      ${y?.sameTitle?'<span class="st-ps-meta-tag is-warn">同名</span>':""}
                      ${y?.overlapKeys?.length?`<span class="st-ps-meta-tag is-warn" title="重合词: ${w(y.overlapKeys.join(", "))}">词重合</span>`:""}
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
                        ${l.keys.length?`<div class="st-ps-detail-keys">触发词：${A(l.keys.join(", "))}</div>`:""}
                        <pre class="st-ps-code-box">${A(l.content||"（空）")}</pre>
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
          <input type="search" class="text_pole st-ps-search" placeholder="搜索 A 的条目、触发词…" value="${w(e.wbSourceSearch)}" data-input="wb-source-search" />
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
  `}function Ts({fromWorldbookConvert:i=!1}={}){L(!1);const a=e.presetDraft,s=i?Se().length:$e().length,r=i?0:Ae().length,t=i?0:Ne().length,n=s+r+t,o=a?E(a.data).filter(T=>T.inOrder):[],d=a?ne(a.data):[],c=a?oe(a.data):[],p=a?re(o,a.data):{hasGroups:!1,groupCount:0,entries:[]},l=`${e.presetTargetName||""}`;if(e.targetGroupsInitializedFor!==l&&(e.targetGroupsInitializedFor=l,e.expandedPresetTargetGroupKeys.clear(),p.groupCount>0&&p.groupCount<=3))for(const T of p.entries)T.kind==="group"&&e.expandedPresetTargetGroupKeys.add(T.groupKey);const m=p.hasGroups&&(e.presetTargetGroupMode==="grouped"||e.presetTargetGroupMode==="auto"&&(p.hasExplicitGroup||o.length>=16)),u=Mt(e.presetTargetName),y=ks(),v=a?a.stagedMeta.size+(a.stagedRegexMeta?.size||0)+(a.stagedScriptMeta?.size||0):0,h=v+u.reduce((T,j)=>T+(j.itemIds?.length||0)+(j.regexIds?.length||0)+(j.scriptIds?.length||0),0),f=new Map,S=new Map,g=new Map;for(const T of u){for(const j of T.itemIds||[])f.has(j)||f.set(j,T);for(const j of T.regexIds||[])S.has(j)||S.set(j,T);for(const j of T.scriptIds||[])g.has(j)||g.set(j,T)}const I=e.presetShowHistoryDrawer?`<div class="st-ps-drawer-box">
        <div class="st-ps-drawer-head">
          <span>拆回管理（支持拆回本次新放入条目/正则/脚本与历史缝合批次）</span>
          <div style="display:inline-flex;align-items:center;gap:6px;">
            ${v>0?`<button type="button" class="st-ps-inline-unsew-btn" data-action="unstitch-all-staged-preset">全部拆回新插入 (${v})</button>`:""}
            <button type="button" class="st-ps-icon-act" data-action="toggle-preset-history-drawer" title="收起">
              <i class="fa-solid fa-xmark"></i>
            </button>
          </div>
        </div>
        ${y.length===0&&u.length===0?'<div class="st-ps-muted">当前预设暂无新放入条目或历史缝合批次（从 A 放入条目、正则或脚本后可在此一键拆回）</div>':[...y.map(T=>`
              <div class="st-ps-history-item is-staged-batch">
                <div class="st-ps-history-meta">
                  <span class="st-ps-staged-tag">本次新放入</span>
                  <b>${A(T.sourceName)}</b>
                  <span class="st-ps-meta-tag">${T.items.length}项</span>
                  <div class="st-ps-muted st-ps-ellipsis">${A(T.items.map(j=>j.name).join(" / "))}</div>
                </div>
                <button type="button" class="menu_button interactable st-ps-compact-btn st-ps-btn-danger" data-action="unstitch-staged-preset-source" data-source-name="${w(T.sourceName)}">拆回</button>
              </div>`),...u.map(T=>`
              <div class="st-ps-history-item">
                <div class="st-ps-history-meta">
                  <span class="st-ps-meta-tag">已保存批次</span>
                  <b>${A(T.sourceName)}</b>
                  <span class="st-ps-meta-tag">${(T.itemIds?.length||0)+(T.regexIds?.length||0)+(T.scriptIds?.length||0)}项</span>
                  <span class="st-ps-muted">${A(Et(T.stitchedAt))}</span>
                  <div class="st-ps-muted st-ps-ellipsis">${A((T.itemNames||[]).join(" / "))}</div>
                </div>
                <button type="button" class="menu_button interactable st-ps-compact-btn st-ps-btn-danger" data-action="unstitch-preset-batch" data-batch-id="${w(T.batchId)}">拆回</button>
              </div>`)].join("")}
      </div>`:"",x=T=>`
    <div class="st-ps-insert-line">
      <span class="st-ps-insert-badge">插入点：${A(T)}</span>
      <div class="st-ps-insert-actions">
        ${e.presetAnchorTargetId==="__TOP__"||e.presetAnchorTargetId==="__BOTTOM__"?"":`<button type="button" class="st-ps-beam-btn" data-action="set-preset-anchor-pos" data-pos="${e.presetAnchorPos==="before"?"after":"before"}">改插${e.presetAnchorPos==="before"?"后":"前"}</button>`}
        ${n>0?`<button type="button" class="st-ps-beam-btn is-primary" data-action="${i?"stage-wb-into-preset":"stage-preset-into-preset"}">+ 插入已选 (${n})</button>`:""}
      </div>
    </div>
  `;let N="";if(!a)N='<div class="st-ps-empty">未找到目标预设</div>';else{e.presetAnchorTargetId==="__TOP__"&&(N+=x("列表最顶部"));const T=new Map(o.map((b,K)=>[b.identifier,K])),j=b=>{const K=T.get(b.identifier)??0,W=e.presetAnchorTargetId===b.identifier,B=a.stagedMeta.has(b.identifier),D=e.justInsertedPresetIds.has(b.identifier),O=a.stagedMeta.get(b.identifier),M=B?null:f.get(b.identifier),X=e.expandedTargetPresetIds.has(b.identifier),he=b.isPureMarker?null:ke(b.content);let ce="";W&&e.presetAnchorPos==="before"&&(ce+=x(`在「${b.slotLabel||b.name}」之前`));const Pe=b.identifier==="worldInfoBefore"||b.identifier==="worldInfoAfter";return ce+=`
        <div class="st-ps-row st-ps-target-row ${W?"is-anchor-target":""} ${B?"is-staged":""} ${D?"is-just-inserted":""} ${b.isPureMarker?"is-marker":""}"
             data-drag-kind="preset"
             data-target-preset-id="${w(b.identifier)}">
          <div class="st-ps-row-head" data-action="select-preset-anchor-row" data-item-id="${w(b.identifier)}">
            <span class="st-ps-drag-handle" title="按住上下拖动调整顺序"><i class="fa-solid fa-grip-vertical"></i></span>
            <input type="number" min="1" max="${o.length}" class="st-ps-idx-input" value="${K+1}" data-row-jump-kind="preset" data-item-id="${w(b.identifier)}" title="当前第 ${K+1} 行，输入新行号回车直接移到该位置" />
            <input type="checkbox" class="st-ps-cb" ${b.enabled?"checked":""} data-action="toggle-target-preset-enable" data-item-id="${w(b.identifier)}" title="启用/禁用此条目" />
            <div class="st-ps-row-main">
              <div class="st-ps-row-title-line">
                <span class="st-ps-row-title" title="${w(b.slotLabel||b.name)}">${A(b.slotLabel||b.name)}</span>
              </div>
              <div class="st-ps-row-meta-line">
                ${Pe?'<span class="st-ps-wi-slot-tag">世界书槽</span>':b.isPureMarker?'<span class="st-ps-meta-tag">系统槽</span>':b.isBuiltin?'<span class="st-ps-meta-tag">内置</span>':`<span class="st-ps-meta-tag">${A(b.role)}</span>`}
                ${!b.isPureMarker&&b.injectionPosition===1?`<span class="st-ps-meta-tag">@D${b.injectionDepth}</span>`:""}
                ${he?.isPureSetvarWrapper?'<span class="st-ps-macro-tag" title="内容包裹在 {{setvar}} 中，可点右侧编辑一键剥壳直出">变量壳</span>':""}
                ${B?`<span class="st-ps-staged-tag" title="来自：${w(O?.sourceName||"")}">新插入</span>`:""}
              </div>
            </div>
            ${B?`<button type="button" class="st-ps-inline-unsew-btn" data-action="delete-draft-preset-item" data-item-id="${w(b.identifier)}" title="从 B 中拆回此条">拆回</button>`:M?`<button type="button" class="st-ps-inline-unsew-btn" data-action="unstitch-preset-batch" data-batch-id="${w(M.batchId)}" title="来自「${w(M.sourceName)}」，点击整批拆回">拆回</button>`:""}
            <div class="st-ps-row-btns">
              <button type="button" class="st-ps-icon-act" data-action="move-draft-preset-item" data-dir="up" data-item-id="${w(b.identifier)}" title="上移"><i class="fa-solid fa-arrow-up"></i></button>
              <button type="button" class="st-ps-icon-act" data-action="move-draft-preset-item" data-dir="down" data-item-id="${w(b.identifier)}" title="下移"><i class="fa-solid fa-arrow-down"></i></button>
              ${b.isPureMarker?"":`<button type="button" class="st-ps-icon-act" data-action="toggle-target-preset-expand" data-item-id="${w(b.identifier)}" title="展开查看或微调"><i class="fa-solid ${X?"fa-chevron-up":"fa-pen-to-square"}"></i></button>`}
              ${b.isBuiltin||B||M?"":`<button type="button" class="st-ps-icon-act is-del" data-action="delete-draft-preset-item" data-item-id="${w(b.identifier)}" title="从当前底板移除"><i class="fa-solid fa-xmark"></i></button>`}
            </div>
          </div>
          ${X&&!b.isPureMarker?`<div class="st-ps-inline-editor">
                  <div class="st-ps-editor-row">
                    <input type="text" class="text_pole st-ps-ed-title" value="${w(b.name)}" data-input="edit-draft-preset-name" data-item-id="${w(b.identifier)}" ${b.isBuiltin?"disabled":""} />
                    <select class="text_pole st-ps-ed-select" data-change="edit-draft-preset-role" data-item-id="${w(b.identifier)}" ${b.isBuiltin?"disabled":""}>
                      <option value="system" ${b.role==="system"?"selected":""}>system</option>
                      <option value="user" ${b.role==="user"?"selected":""}>user</option>
                      <option value="assistant" ${b.role==="assistant"?"selected":""}>assistant</option>
                    </select>
                    <select class="text_pole st-ps-ed-select" data-change="edit-draft-preset-injpos" data-item-id="${w(b.identifier)}" ${b.isBuiltin?"disabled":""}>
                      <option value="0" ${b.injectionPosition===0?"selected":""}>相对顺序</option>
                      <option value="1" ${b.injectionPosition===1?"selected":""}>@D 深度</option>
                    </select>
                    ${b.injectionPosition===1?`<input type="number" min="0" max="99" class="text_pole st-ps-ed-depth" value="${b.injectionDepth}" data-input="edit-draft-preset-depth" data-item-id="${w(b.identifier)}" />`:""}
                    ${he?.isPureSetvarWrapper?`<button type="button" class="st-ps-beam-btn is-primary" data-action="unwrap-draft-preset-setvar" data-item-id="${w(b.identifier)}" title="剥去外层 {{setvar::...}} 壳，保留内部正文直接发送给 AI">剥去 setvar 变量壳</button>`:""}
                  </div>
                  <textarea class="text_pole st-ps-ed-textarea" rows="4" data-input="edit-draft-preset-content" data-item-id="${w(b.identifier)}">${A(b.content)}</textarea>
                </div>`:""}
        </div>
      `,W&&e.presetAnchorPos==="after"&&(ce+=x(`在「${b.slotLabel||b.name}」之后`)),ce};m?N+=p.entries.map(b=>{if(b.kind==="item")return j(b.item);const K=b.items.some(M=>M.identifier===e.presetAnchorTargetId),W=b.items.some(M=>e.justInsertedPresetIds.has(M.identifier)),B=b.items.filter(M=>a.stagedMeta.has(M.identifier)).length,D=b.items.filter(M=>!M.isPureMarker&&M.enabled).length,O=K||W||e.expandedPresetTargetGroupKeys.has(b.groupKey);return`
            <div class="st-ps-group-card ${O?"is-open":""} ${B>0?"has-checked":""}" data-target-group-key="${w(b.groupKey)}">
              <div class="st-ps-group-head" data-action="toggle-target-preset-group" data-group-key="${w(b.groupKey)}">
                <i class="fa-solid ${O?"fa-chevron-down":"fa-chevron-right"} st-ps-group-caret"></i>
                ${b.isBaibaiGroup&&b.sourceGroupId?`<button type="button" class="st-ps-enable-pill ${b.groupEnabled!==!1?"is-on":"is-off"}" data-action="toggle-baibai-group-enable" data-group-id="${w(b.sourceGroupId)}" title="整组启用 / 停用（与柏宝箱双向同步）">${b.groupEnabled!==!1?"组已开":"整组关"}</button>`:""}
                <span class="st-ps-group-title" title="${w(b.groupName)}">${A(b.groupName)}</span>
                ${b.isBaibaiGroup?'<span class="st-ps-meta-tag" title="柏宝箱预设分组">柏宝组</span>':""}
                <span class="st-ps-meta-tag">${b.items.length}条·开${D}</span>
                ${B>0?`<span class="st-ps-staged-tag">新插入${B}</span>`:""}
              </div>
              ${O?`<div class="st-ps-group-body">
                      ${b.items.map(j).join("")}
                    </div>`:""}
            </div>
          `}).join(""):N+=o.map(j).join(""),e.presetAnchorTargetId==="__BOTTOM__"&&(N+=x("列表最末尾")),d.length>0&&(N+=`
        <div class="st-ps-section-divider">
          <span>预设绑定正则 (${d.length})</span>
        </div>
      `,d.forEach((b,K)=>{const W=!!a.stagedRegexMeta?.has(b.id),B=e.justInsertedRegexIds.has(b.id),D=a.stagedRegexMeta?.get(b.id),O=W?null:S.get(b.id),M=e.expandedTargetRegexIds.has(b.id);N+=`
          <div class="st-ps-row st-ps-target-row ${W?"is-staged":""} ${B?"is-just-inserted":""}"
               data-target-regex-id="${w(b.id)}">
            <div class="st-ps-row-head" data-action="toggle-target-regex-expand" data-regex-id="${w(b.id)}">
              <span class="st-ps-idx">R${K+1}</span>
              <input type="checkbox" class="st-ps-cb" ${b.enabled?"checked":""} data-action="toggle-target-regex-enable" data-regex-id="${w(b.id)}" title="启用/禁用此条预设正则" />
              <div class="st-ps-row-main">
                <div class="st-ps-row-title-line">
                  <span class="st-ps-row-title" title="${w(b.scriptName)}">${A(b.scriptName)}</span>
                </div>
                <div class="st-ps-row-meta-line">
                  <span class="st-ps-rx-tag">正则</span>
                  <span class="st-ps-meta-tag">${A(b.scopeLabel)}</span>
                  ${W?`<span class="st-ps-staged-tag" title="来自：${w(D?.sourceName||"")}">新插入</span>`:""}
                </div>
              </div>
              ${W?`<button type="button" class="st-ps-inline-unsew-btn" data-action="delete-draft-preset-regex" data-regex-id="${w(b.id)}" title="从 B 中拆回此条正则">拆回</button>`:O?`<button type="button" class="st-ps-inline-unsew-btn" data-action="unstitch-preset-batch" data-batch-id="${w(O.batchId)}" title="来自「${w(O.sourceName)}」，点击整批拆回">拆回</button>`:""}
              <div class="st-ps-row-btns">
                <button type="button" class="st-ps-icon-act" data-action="move-draft-preset-regex" data-dir="up" data-regex-id="${w(b.id)}" title="上移"><i class="fa-solid fa-arrow-up"></i></button>
                <button type="button" class="st-ps-icon-act" data-action="move-draft-preset-regex" data-dir="down" data-regex-id="${w(b.id)}" title="下移"><i class="fa-solid fa-arrow-down"></i></button>
                <button type="button" class="st-ps-icon-act" data-action="toggle-target-regex-expand" data-regex-id="${w(b.id)}" title="展开微调正则"><i class="fa-solid ${M?"fa-chevron-up":"fa-pen-to-square"}"></i></button>
                ${W||O?"":`<button type="button" class="st-ps-icon-act is-del" data-action="delete-draft-preset-regex" data-regex-id="${w(b.id)}" title="移除此条预设正则"><i class="fa-solid fa-xmark"></i></button>`}
              </div>
            </div>
            ${M?`<div class="st-ps-inline-editor">
                    <div class="st-ps-editor-row">
                      <input type="text" class="text_pole st-ps-ed-title" placeholder="正则名称" value="${w(b.scriptName)}" data-input="edit-draft-regex-name" data-regex-id="${w(b.id)}" />
                      <input type="text" class="text_pole st-ps-ed-title" placeholder="查找正则 (如 /<thinking>[\\s\\S]*?<\\/thinking>/g)" value="${w(b.findRegex)}" data-input="edit-draft-regex-find" data-regex-id="${w(b.id)}" />
                    </div>
                    <textarea class="text_pole st-ps-ed-textarea" rows="3" placeholder="替换为（留空表示隐藏/删除匹配内容）" data-input="edit-draft-regex-replace" data-regex-id="${w(b.id)}">${A(b.replaceString)}</textarea>
                  </div>`:""}
          </div>
        `})),c.length>0&&(N+=`
        <div class="st-ps-section-divider">
          <span>预设绑定脚本 (${c.length})</span>
        </div>
      `,c.forEach((b,K)=>{const W=!!a.stagedScriptMeta?.has(b.id),B=e.justInsertedScriptIds.has(b.id),D=a.stagedScriptMeta?.get(b.id),O=W?null:g.get(b.id),M=e.expandedTargetScriptIds.has(b.id);N+=`
          <div class="st-ps-row st-ps-target-row ${W?"is-staged":""} ${B?"is-just-inserted":""}"
               data-target-script-id="${w(b.id)}">
            <div class="st-ps-row-head" data-action="toggle-target-script-expand" data-script-id="${w(b.id)}">
              <span class="st-ps-idx">S${K+1}</span>
              <input type="checkbox" class="st-ps-cb" ${b.enabled?"checked":""} data-action="toggle-target-script-enable" data-script-id="${w(b.id)}" title="启用/禁用此条预设脚本" />
              <div class="st-ps-row-main">
                <div class="st-ps-row-title-line">
                  <span class="st-ps-row-title" title="${w(b.name)}">${A(b.name)}</span>
                </div>
                <div class="st-ps-row-meta-line">
                  <span class="st-ps-script-tag">${b.isFolder?"脚本夹":"脚本"}</span>
                  <span class="st-ps-meta-tag">${A(b.scopeLabel)}</span>
                  <span class="st-ps-char-count">${b.lineCount}行</span>
                  ${W?`<span class="st-ps-staged-tag" title="来自：${w(D?.sourceName||"")}">新插入</span>`:""}
                </div>
              </div>
              ${W?`<button type="button" class="st-ps-inline-unsew-btn" data-action="delete-draft-preset-script" data-script-id="${w(b.id)}" title="从 B 中拆回此条脚本">拆回</button>`:O?`<button type="button" class="st-ps-inline-unsew-btn" data-action="unstitch-preset-batch" data-batch-id="${w(O.batchId)}" title="来自「${w(O.sourceName)}」，点击整批拆回">拆回</button>`:""}
              <div class="st-ps-row-btns">
                <button type="button" class="st-ps-icon-act" data-action="move-draft-preset-script" data-dir="up" data-script-id="${w(b.id)}" title="上移"><i class="fa-solid fa-arrow-up"></i></button>
                <button type="button" class="st-ps-icon-act" data-action="move-draft-preset-script" data-dir="down" data-script-id="${w(b.id)}" title="下移"><i class="fa-solid fa-arrow-down"></i></button>
                <button type="button" class="st-ps-icon-act" data-action="toggle-target-script-expand" data-script-id="${w(b.id)}" title="展开查看或微调脚本"><i class="fa-solid ${M?"fa-chevron-up":"fa-pen-to-square"}"></i></button>
                ${W||O?"":`<button type="button" class="st-ps-icon-act is-del" data-action="delete-draft-preset-script" data-script-id="${w(b.id)}" title="移除此条预设脚本"><i class="fa-solid fa-xmark"></i></button>`}
              </div>
            </div>
            ${M?`<div class="st-ps-inline-editor">
                    <div class="st-ps-editor-row">
                      <input type="text" class="text_pole st-ps-ed-title" placeholder="脚本名称" value="${w(b.name)}" data-input="edit-draft-script-name" data-script-id="${w(b.id)}" />
                    </div>
                    ${b.buttonNames.length?`<div class="st-ps-detail-keys">快捷按钮：<code>${A(b.buttonNames.join(" · "))}</code></div>`:""}
                    ${b.isFolder?`<div class="st-ps-detail-keys">脚本文件夹（共包含 ${b.childCount} 个子脚本）</div>`:`<textarea class="text_pole st-ps-ed-textarea" rows="5" placeholder="酒馆助手脚本源码" data-input="edit-draft-script-content" data-script-id="${w(b.id)}">${A(b.content)}</textarea>`}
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
          <span class="st-ps-mobile-target-hint">目标 B：<b>${A(e.presetTargetName||"未选")}</b></span>
          ${p.hasGroups?`<button type="button" class="menu_button interactable st-ps-compact-btn ${m?"is-active":""}" data-action="toggle-target-group-mode" title="切换 B 的分组折叠视图与平铺视图">
                  <i class="fa-solid fa-layer-group"></i>
                  <span>${m?`组(${p.groupCount})`:"平铺"}</span>
                </button>`:""}
          <button type="button" class="menu_button interactable st-ps-compact-btn ${e.presetShowHistoryDrawer?"is-active":""}" data-action="toggle-preset-history-drawer" title="拆回新放入条目或历史批次">
            <i class="fa-solid fa-clock-rotate-left"></i>
            <span>拆回${h?`(${h})`:""}</span>
          </button>
          ${a?.dirty?'<button type="button" class="menu_button interactable st-ps-compact-btn" data-action="reset-preset-draft" title="放弃未保存改动">重置</button>':""}
          <button type="button" class="menu_button interactable st-ps-compact-btn" data-action="backup-base-preset" title="导出原预设 JSON 备份">备份</button>
        </div>

        ${I}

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
        ${N}
      </div>

      <div class="st-ps-footer">
        <div class="st-ps-footer-single">
          <input type="text"
                 class="text_pole st-ps-save-input"
                 value="${w(e.presetNewName)}"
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
                  title="直接保存到当前目标预设 B（${w(e.presetTargetName)}）">
            <span>保存</span>
          </button>
        </div>
      </div>
    </div>
  `}function Ds({fromPresetConvert:i=!1}={}){U(!1);const a=e.wbDraft,s=e.wbTargetName==="__NEW_BLANK__",r=i?Dt($e(),{triggerMode:e.convToWbTriggerMode,defaultKeyword:e.convToWbDefaultKey,positionMode:e.convToWbPositionMode,customDepth:e.convToWbDepth}):Se(),t=r.length,n=a?J(a.data,a.uidOrder):[];[`<option value="__TOP__" ${e.wbAnchorTargetUid==="__TOP__"?"selected":""}>[列表最顶部]</option>`,...n.map((f,S)=>`<option value="${f.uid}" ${Number(e.wbAnchorTargetUid)===f.uid?"selected":""}>${S+1}. ${A(f.title)}</option>`),`<option value="__BOTTOM__" ${e.wbAnchorTargetUid==="__BOTTOM__"?"selected":""}>[列表最末尾]</option>`].join("");const o=a?_s(r,a.data):{sameTitleCount:0,overlappingKeyCount:0},d=Ot(e.wbTargetName),c=Is(),p=a?a.stagedMeta.size:0,l=p+d.reduce((f,S)=>f+(S.uids?.length||0),0),m=new Map;for(const f of d)for(const S of f.uids||[]){const g=Number(S);Number.isInteger(g)&&!m.has(g)&&m.set(g,f)}const u=e.wbShowHistoryDrawer?`<div class="st-ps-drawer-box">
        <div class="st-ps-drawer-head">
          <span>拆回管理（支持拆回本次新放入条目与历史缝合批次）</span>
          <div style="display:inline-flex;align-items:center;gap:6px;">
            ${p>0?`<button type="button" class="st-ps-inline-unsew-btn" data-action="unstitch-all-staged-wb">全部拆回新插入 (${p})</button>`:""}
            <button type="button" class="st-ps-icon-act" data-action="toggle-wb-history-drawer" title="收起">
              <i class="fa-solid fa-xmark"></i>
            </button>
          </div>
        </div>
        ${c.length===0&&(s||d.length===0)?'<div class="st-ps-muted">当前世界书暂无新放入条目或历史缝合批次（从 A 放入条目后可在此一键拆回）</div>':[...c.map(f=>`
              <div class="st-ps-history-item is-staged-batch">
                <div class="st-ps-history-meta">
                  <span class="st-ps-staged-tag">本次新放入</span>
                  <b>${A(f.sourceName)}</b>
                  <span class="st-ps-meta-tag">${f.uids.length}条</span>
                  <div class="st-ps-muted st-ps-ellipsis">${A(f.items.map(S=>S.name).join(" / "))}</div>
                </div>
                <button type="button" class="menu_button interactable st-ps-compact-btn st-ps-btn-danger" data-action="unstitch-staged-wb-source" data-source-name="${w(f.sourceName)}">拆回</button>
              </div>`),...d.map(f=>`
              <div class="st-ps-history-item">
                <div class="st-ps-history-meta">
                  <span class="st-ps-meta-tag">已保存批次</span>
                  <b>${A(f.sourceName)}</b>
                  <span class="st-ps-meta-tag">${(f.uids||[]).length}条</span>
                  <span class="st-ps-muted">${A(Et(f.stitchedAt))}</span>
                  <div class="st-ps-muted st-ps-ellipsis">${A((f.itemNames||[]).join(" / "))}</div>
                </div>
                <button type="button" class="menu_button interactable st-ps-compact-btn st-ps-btn-danger" data-action="unstitch-wb-batch" data-batch-id="${w(f.batchId)}">拆回</button>
              </div>`)].join("")}
      </div>`:"",y=f=>`
    <div class="st-ps-insert-line">
      <span class="st-ps-insert-badge">插入点：${A(f)}</span>
      <div class="st-ps-insert-actions">
        ${e.wbAnchorTargetUid==="__TOP__"||e.wbAnchorTargetUid==="__BOTTOM__"?"":`<button type="button" class="st-ps-beam-btn" data-action="set-wb-anchor-pos" data-pos="${e.wbAnchorPos==="before"?"after":"before"}">改插${e.wbAnchorPos==="before"?"后":"前"}</button>`}
        ${t>0?`<button type="button" class="st-ps-beam-btn is-primary" data-action="${i?"stage-preset-into-wb":"stage-wb-into-wb"}">+ 插入已选 (${t})</button>`:""}
      </div>
    </div>
  `;let v="";a?n.length===0?v=`
      ${y("空白世界书起始处")}
      <div class="st-ps-empty">当前底板为空，勾选左侧条目后点击「插入此处」或直接点击底部「另存世界书」</div>
    `:(e.wbAnchorTargetUid==="__TOP__"&&(v+=y("列表最顶部")),n.forEach((f,S)=>{const g=e.wbAnchorTargetUid!=="__TOP__"&&e.wbAnchorTargetUid!=="__BOTTOM__"&&Number(e.wbAnchorTargetUid)===f.uid,I=a.stagedMeta.has(f.uid),x=e.justInsertedWbUids.has(f.uid),N=a.stagedMeta.get(f.uid),P=I?null:m.get(f.uid),T=e.expandedTargetWbUids.has(f.uid),j=f.position===4?`@D${f.depth}`:f.position===7&&f.outletName?`➡️ ${f.outletName}`:Ve[f.position]||"角色前";g&&e.wbAnchorPos==="before"&&(v+=y(`在「${f.title}」之前`)),v+=`
        <div class="st-ps-row st-ps-target-row ${g?"is-anchor-target":""} ${I?"is-staged":""} ${x?"is-just-inserted":""}"
             data-drag-kind="wb"
             data-target-wb-uid="${f.uid}">
          <div class="st-ps-row-head" data-action="select-wb-anchor-row" data-uid="${f.uid}">
            <span class="st-ps-drag-handle" title="按住上下拖动调整条目顺序"><i class="fa-solid fa-grip-vertical"></i></span>
            <input type="number" min="1" max="${n.length}" class="st-ps-idx-input" value="${S+1}" data-row-jump-kind="wb" data-uid="${f.uid}" title="当前第 ${S+1} 行，输入新行号回车直接移到该位置" />
            <input type="checkbox" class="st-ps-cb" ${f.enabled?"checked":""} data-action="toggle-target-wb-enable" data-uid="${f.uid}" title="启用/禁用" />
            <span class="st-ps-lamp ${f.constant?"is-const":"is-key"} interactable" data-action="toggle-target-wb-lamp" data-uid="${f.uid}" title="点击切换 常驻 / 关键词"></span>
            <div class="st-ps-row-main">
              <div class="st-ps-row-title-line">
                <span class="st-ps-row-title" title="${w(f.title)}">${A(f.title)}</span>
              </div>
              <div class="st-ps-row-meta-line">
                <span class="st-ps-meta-tag">${A(j)}</span>
                <label class="st-ps-order-chip" title="酒馆世界书 Order 顺序权重（默认越小越先发给 AI，直接输入数字回车即生效）">
                  <span>Order</span>
                  <input type="number" class="st-ps-order-input" value="${f.order}" data-order-uid="${f.uid}" />
                </label>
                ${I?`<span class="st-ps-staged-tag" title="来自：${w(N?.sourceName||"")}">新插入</span>`:""}
              </div>
            </div>
            ${I?`<button type="button" class="st-ps-inline-unsew-btn" data-action="delete-draft-wb-item" data-uid="${f.uid}" title="从 B 中拆回此条">拆回</button>`:P?`<button type="button" class="st-ps-inline-unsew-btn" data-action="unstitch-wb-batch" data-batch-id="${w(P.batchId)}" title="来自「${w(P.sourceName)}」，点击整批拆回">拆回</button>`:""}
            <div class="st-ps-row-btns">
              <button type="button" class="st-ps-icon-act" data-action="move-draft-wb-item" data-dir="up" data-uid="${f.uid}" title="上移"><i class="fa-solid fa-arrow-up"></i></button>
              <button type="button" class="st-ps-icon-act" data-action="move-draft-wb-item" data-dir="down" data-uid="${f.uid}" title="下移"><i class="fa-solid fa-arrow-down"></i></button>
              <button type="button" class="st-ps-icon-act" data-action="toggle-target-wb-expand" data-uid="${f.uid}" title="展开查看或微调"><i class="fa-solid ${T?"fa-chevron-up":"fa-pen-to-square"}"></i></button>
              ${I||P?"":`<button type="button" class="st-ps-icon-act is-del" data-action="delete-draft-wb-item" data-uid="${f.uid}" title="删除此条"><i class="fa-solid fa-xmark"></i></button>`}
            </div>
          </div>
          ${T?`<div class="st-ps-inline-editor">
                  <div class="st-ps-editor-row">
                    <input type="text" class="text_pole st-ps-ed-title" placeholder="条目标题" value="${w(f.comment)}" data-input="edit-draft-wb-comment" data-uid="${f.uid}" />
                    <input type="text" class="text_pole st-ps-ed-title" placeholder="触发关键词（逗号分隔）" value="${w(f.keys.join(", "))}" data-input="edit-draft-wb-keys" data-uid="${f.uid}" />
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
                    ${f.position===4?`<input type="number" min="0" max="99" class="text_pole st-ps-ed-depth" value="${f.depth}" data-input="edit-draft-wb-depth" data-uid="${f.uid}" />`:f.position===7?`<input type="text" class="text_pole st-ps-ed-title" placeholder="锚点名 (对应 {{outlet::名}})" value="${w(f.outletName||"")}" data-input="edit-draft-wb-outlet" data-uid="${f.uid}" />`:""}
                  </div>
                  <textarea class="text_pole st-ps-ed-textarea" rows="4" data-input="edit-draft-wb-content" data-uid="${f.uid}">${A(f.content)}</textarea>
                </div>`:""}
        </div>
      `,g&&e.wbAnchorPos==="after"&&(v+=y(`在「${f.title}」之后`))}),e.wbAnchorTargetUid==="__BOTTOM__"&&(v+=y("列表最末尾"))):v='<div class="st-ps-empty">未初始化目标世界书</div>';const h=!!(a&&(a.dirty||t>0));return`
    <div class="st-ps-pane">
      <div class="st-ps-pane-top">
        <div class="st-ps-bar-row st-ps-nowrap-row">
          <span class="st-ps-pair-tag is-target st-ps-desktop-only-inline">放进 B</span>
          <div class="st-ps-desktop-only-inline" style="flex:1;min-width:0;display:flex;">
            ${me("target")}
          </div>
          <span class="st-ps-mobile-target-hint">目标 B：<b>${A(s?"新建空白世界书":e.wbTargetName)}</b></span>
          <button type="button" class="menu_button interactable st-ps-compact-btn ${e.wbShowHistoryDrawer?"is-active":""}" data-action="toggle-wb-history-drawer" title="拆回新放入条目或历史批次">
            <i class="fa-solid fa-clock-rotate-left"></i>
            <span>拆回${l?`(${l})`:""}</span>
          </button>
          ${a?.dirty?'<button type="button" class="menu_button interactable st-ps-compact-btn" data-action="reset-wb-draft">重置</button>':""}
          ${s?"":'<button type="button" class="menu_button interactable st-ps-compact-btn" data-action="backup-base-wb">备份</button>'}
        </div>

        ${u}

        ${i?`<div class="st-ps-bar-row st-ps-nowrap-row">
                <select class="text_pole st-ps-ed-select" data-change="conv-to-wb-trigger">
                  <option value="constant" ${e.convToWbTriggerMode==="constant"?"selected":""}>转为常驻</option>
                  <option value="keyword" ${e.convToWbTriggerMode==="keyword"?"selected":""}>转为关键词</option>
                </select>
                ${e.convToWbTriggerMode==="keyword"?`<input type="text" class="text_pole st-ps-search" placeholder="触发词（留空用标题）" value="${w(e.convToWbDefaultKey)}" data-input="conv-to-wb-key" />`:""}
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
        ${v}
      </div>

      <div class="st-ps-footer">
        <div class="st-ps-footer-single">
          <input type="text"
                 class="text_pole st-ps-save-input"
                 value="${w(e.wbNewName)}"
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
                        ${h?"":"disabled"}
                        title="按左侧输入框名称另存为新世界书（不改动原世界书 B）">另存</button>`}
          <button type="button"
                  class="menu_button interactable st-ps-btn-accent st-ps-save-btn"
                  data-action="${i?"execute-preset-to-wb":"execute-wb-stitch"}"
                  data-save-mode="${s?"save_as":"overwrite"}"
                  ${h?"":"disabled"}
                  title="${s?"保存新建世界书":`直接保存到当前目标世界书 B（${w(e.wbTargetName)}）`}">
            <span>${s?"保存新世界书":"保存"}</span>
          </button>
        </div>
      </div>
    </div>
  `}function ct(i){const a=e.manageSearch.trim(),s=a.toLowerCase(),r=a.match(/^#?(\d+)$/),t=r?Number(r[1])-1:-1;return i.filter((n,o)=>{if(e.managePresetFilter==="custom_only"&&n.isBuiltin||e.managePresetFilter==="enabled_only"&&!n.enabled)return!1;if(s){if(t>=0&&o===t)return!0;if(!`${n.slotLabel||""}
${n.name}
${n.identifier}
${n.content}`.toLowerCase().includes(s))return!1}return!0})}function Ft(i){const a=e.manageSearch.trim(),s=a.toLowerCase(),r=a.match(/^#?(\d+)$/),t=r?Number(r[1])-1:-1;return i.filter((n,o)=>{if(e.manageWbFilter==="constant"&&!n.constant||e.manageWbFilter==="keyword"&&n.constant||e.manageWbFilter==="enabled"&&!n.enabled)return!1;if(s){if(t>=0&&o===t)return!0;if(!`${n.title}
${n.keys.join(" ")}
${n.content}
order:${n.order}`.toLowerCase().includes(s))return!1}return!0})}function Br(){if(e.manageDomain==="preset"){L(!1);const g=e.presetDraft,I=g?E(g.data).filter(_=>_.inOrder):[],x=ct(I),N=g?ne(g.data):[],P=g?oe(g.data):[],T=new Map(I.map((_,R)=>[_.identifier,R])),j=g?re(x,g.data):{hasGroups:!1,groupCount:0,entries:[]},b=`manage::${e.presetTargetName||""}`;if(e.targetGroupsInitializedFor!==b&&(e.targetGroupsInitializedFor=b,e.expandedPresetTargetGroupKeys.clear(),j.groupCount>0&&j.groupCount<=4))for(const _ of j.entries)_.kind==="group"&&e.expandedPresetTargetGroupKeys.add(_.groupKey);const K=e.manageSearch.trim().length>0,W=!K&&j.hasGroups&&(e.presetTargetGroupMode==="grouped"||e.presetTargetGroupMode==="auto"&&(j.hasExplicitGroup||x.length>=16)),B=W&&j.entries.filter(_=>_.kind==="group").every(_=>e.expandedPresetTargetGroupKeys.has(_.groupKey)),D=new Set(I.map(_=>_.identifier));for(const _ of[...e.manageSelectedPresetIds])D.has(_)||e.manageSelectedPresetIds.delete(_);const O=e.manageSelectedPresetIds.size,M=Mt(e.presetTargetName),X=ks(),he=(g?g.stagedMeta.size+(g.stagedRegexMeta?.size||0)+(g.stagedScriptMeta?.size||0):0)+M.reduce((_,R)=>_+(R.itemIds?.length||0)+(R.regexIds?.length||0)+(R.scriptIds?.length||0),0),ce=new Map,Pe=new Map,gt=new Map;for(const _ of M){for(const R of _.itemIds||[])ce.has(R)||ce.set(R,_);for(const R of _.regexIds||[])Pe.has(R)||Pe.set(R,_);for(const R of _.scriptIds||[])gt.has(R)||gt.set(R,_)}const Rs=e.presetShowHistoryDrawer?`<div class="st-ps-drawer-box">
          <div class="st-ps-drawer-head">
            <span>拆回管理（支持拆回历史缝合批次）</span>
            <button type="button" class="st-ps-icon-act" data-action="toggle-preset-history-drawer" title="收起">
              <i class="fa-solid fa-xmark"></i>
            </button>
          </div>
          ${X.length===0&&M.length===0?'<div class="st-ps-muted">当前预设暂无缝合拆回批次</div>':[...X.map(_=>`
                <div class="st-ps-history-item is-staged-batch">
                  <div class="st-ps-history-meta">
                    <span class="st-ps-staged-tag">未保存新放入</span>
                    <b>${A(_.sourceName)}</b>
                    <span class="st-ps-meta-tag">${_.items.length}项</span>
                    <div class="st-ps-muted st-ps-ellipsis">${A(_.items.map(R=>R.name).join(" / "))}</div>
                  </div>
                  <button type="button" class="menu_button interactable st-ps-compact-btn st-ps-btn-danger" data-action="unstitch-staged-preset-source" data-source-name="${w(_.sourceName)}">拆回</button>
                </div>`),...M.map(_=>`
                <div class="st-ps-history-item">
                  <div class="st-ps-history-meta">
                    <span class="st-ps-meta-tag">已保存批次</span>
                    <b>${A(_.sourceName)}</b>
                    <span class="st-ps-meta-tag">${(_.itemIds?.length||0)+(_.regexIds?.length||0)+(_.scriptIds?.length||0)}项</span>
                    <span class="st-ps-muted">${A(Et(_.stitchedAt))}</span>
                    <div class="st-ps-muted st-ps-ellipsis">${A((_.itemNames||[]).join(" / "))}</div>
                  </div>
                  <button type="button" class="menu_button interactable st-ps-compact-btn st-ps-btn-danger" data-action="unstitch-preset-batch" data-batch-id="${w(_.batchId)}">拆回</button>
                </div>`)].join("")}
        </div>`:"",Es=O>0?`<div class="st-ps-batch-move-bar">
            <span class="st-ps-staged-tag">已选 ${O} 项</span>
            <span class="st-ps-muted">批量移到第</span>
            <input type="number" min="1" max="${I.length}" class="st-ps-idx-input is-batch" value="${w(e.manageBatchTargetRow)}" data-input="manage-batch-target-row" />
            <span class="st-ps-muted">行</span>
            <button type="button" class="st-ps-beam-btn is-primary" data-action="execute-manage-batch-move">跳转</button>
            <button type="button" class="st-ps-beam-btn" data-action="execute-manage-batch-edge" data-edge="top">置顶</button>
            <button type="button" class="st-ps-beam-btn" data-action="execute-manage-batch-edge" data-edge="bottom">置底</button>
            <button type="button" class="st-ps-beam-btn" data-action="execute-manage-batch-enable" data-enable="1">全启用</button>
            <button type="button" class="st-ps-beam-btn" data-action="execute-manage-batch-enable" data-enable="0">全停用</button>
            <button type="button" class="st-ps-beam-btn" data-action="assign-manage-baibai-group" title="将已选条目归入或新建柏宝箱兼容分组（与 ST-BaiBai-Tools 同步）">建组/归组</button>
            <button type="button" class="st-ps-beam-btn" data-action="detach-manage-baibai-group" title="将已选条目移出所属柏宝箱分组">移出分组</button>
            <button type="button" class="st-ps-text-act" data-action="clear-manage-selection">取消</button>
          </div>`:"",ft=_=>{const R=T.get(_.identifier)??0,ae=e.manageSelectedPresetIds.has(_.identifier),ee=g.stagedMeta.has(_.identifier),Te=e.justInsertedPresetIds.has(_.identifier),De=ee?null:ce.get(_.identifier),Fe=e.expandedTargetPresetIds.has(_.identifier),pe=_.identifier==="worldInfoBefore"||_.identifier==="worldInfoAfter",Zt=_.isPureMarker?null:ke(_.content);return`
        <div class="st-ps-row st-ps-manage-row ${ae?"is-checked":""} ${ee?"is-staged":""} ${Te?"is-just-inserted":""} ${_.isPureMarker?"is-marker":""}"
             data-drag-kind="preset"
             data-target-preset-id="${w(_.identifier)}">
          <div class="st-ps-row-head" data-action="toggle-manage-preset-select" data-item-id="${w(_.identifier)}">
            <input type="checkbox" class="st-ps-cb st-ps-manage-cb" ${ae?"checked":""} tabindex="-1" title="勾选后可多条一起移动或开关（支持 Shift 连选）" />
            <span class="st-ps-drag-handle" title="按住直接拖动排序（多选时整组一起拖动）"><i class="fa-solid fa-grip-vertical"></i></span>
            <input type="number" min="1" max="${I.length}" class="st-ps-idx-input" value="${R+1}" data-row-jump-kind="preset" data-item-id="${w(_.identifier)}" title="当前第 ${R+1} 行，输入目标行号回车即可秒跳" />
            <button type="button" class="st-ps-enable-pill ${_.enabled?"is-on":"is-off"}" data-action="toggle-target-preset-enable" data-item-id="${w(_.identifier)}" title="点击切换启用 / 停用">${_.enabled?"已开":"停用"}</button>
            <div class="st-ps-row-main">
              <div class="st-ps-row-title-line">
                <span class="st-ps-row-title" title="${w(_.slotLabel||_.name)}">${A(_.slotLabel||_.name)}</span>
              </div>
              <div class="st-ps-row-meta-line">
                ${pe?'<span class="st-ps-wi-slot-tag">世界书槽</span>':_.isPureMarker?'<span class="st-ps-meta-tag">系统槽</span>':_.isBuiltin?'<span class="st-ps-meta-tag">内置</span>':`<span class="st-ps-meta-tag">${A(_.role)}</span>`}
                ${!_.isPureMarker&&_.injectionPosition===1?`<span class="st-ps-meta-tag">@D${_.injectionDepth}</span>`:""}
                ${Zt?.isPureSetvarWrapper?'<span class="st-ps-macro-tag">变量壳</span>':""}
                ${_.isPureMarker?"":`<span class="st-ps-char-count">${_.charCount}字</span>`}
              </div>
            </div>
            ${ee?`<button type="button" class="st-ps-inline-unsew-btn" data-action="delete-draft-preset-item" data-item-id="${w(_.identifier)}">拆回</button>`:De?`<button type="button" class="st-ps-inline-unsew-btn" data-action="unstitch-preset-batch" data-batch-id="${w(De.batchId)}">拆回</button>`:""}
            <div class="st-ps-row-btns is-always">
              <button type="button" class="st-ps-icon-act st-ps-desktop-only-inline" data-action="move-preset-item-edge" data-edge="top" data-item-id="${w(_.identifier)}" title="移到最顶部"><i class="fa-solid fa-angles-up"></i></button>
              <button type="button" class="st-ps-icon-act" data-action="move-draft-preset-item" data-dir="up" data-item-id="${w(_.identifier)}" title="上移一行"><i class="fa-solid fa-arrow-up"></i></button>
              <button type="button" class="st-ps-icon-act" data-action="move-draft-preset-item" data-dir="down" data-item-id="${w(_.identifier)}" title="下移一行"><i class="fa-solid fa-arrow-down"></i></button>
              <button type="button" class="st-ps-icon-act st-ps-desktop-only-inline" data-action="move-preset-item-edge" data-edge="bottom" data-item-id="${w(_.identifier)}" title="移到最末尾"><i class="fa-solid fa-angles-down"></i></button>
              ${_.isPureMarker?"":`<button type="button" class="st-ps-icon-act" data-action="toggle-target-preset-expand" data-item-id="${w(_.identifier)}" title="展开编辑"><i class="fa-solid ${Fe?"fa-chevron-up":"fa-pen-to-square"}"></i></button>`}
              ${_.isBuiltin||ee||De?"":`<button type="button" class="st-ps-icon-act is-del" data-action="delete-draft-preset-item" data-item-id="${w(_.identifier)}" title="删除此条目"><i class="fa-solid fa-xmark"></i></button>`}
            </div>
          </div>
          ${Fe&&!_.isPureMarker?`<div class="st-ps-inline-editor">
                  <div class="st-ps-editor-row">
                    <input type="text" class="text_pole st-ps-ed-title" value="${w(_.name)}" data-input="edit-draft-preset-name" data-item-id="${w(_.identifier)}" ${_.isBuiltin?"disabled":""} />
                    <select class="text_pole st-ps-ed-select" data-change="edit-draft-preset-role" data-item-id="${w(_.identifier)}" ${_.isBuiltin?"disabled":""}>
                      <option value="system" ${_.role==="system"?"selected":""}>system</option>
                      <option value="user" ${_.role==="user"?"selected":""}>user</option>
                      <option value="assistant" ${_.role==="assistant"?"selected":""}>assistant</option>
                    </select>
                    <select class="text_pole st-ps-ed-select" data-change="edit-draft-preset-injpos" data-item-id="${w(_.identifier)}" ${_.isBuiltin?"disabled":""}>
                      <option value="0" ${_.injectionPosition===0?"selected":""}>相对顺序</option>
                      <option value="1" ${_.injectionPosition===1?"selected":""}>@D 深度</option>
                    </select>
                    ${_.injectionPosition===1?`<input type="number" min="0" max="99" class="text_pole st-ps-ed-depth" value="${_.injectionDepth}" data-input="edit-draft-preset-depth" data-item-id="${w(_.identifier)}" />`:""}
                    ${Zt?.isPureSetvarWrapper?`<button type="button" class="st-ps-beam-btn is-primary" data-action="unwrap-draft-preset-setvar" data-item-id="${w(_.identifier)}">剥去 setvar 变量壳</button>`:""}
                  </div>
                  <textarea class="text_pole st-ps-ed-textarea" rows="5" data-input="edit-draft-preset-content" data-item-id="${w(_.identifier)}">${A(_.content)}</textarea>
                </div>`:""}
        </div>
      `};let we="";g?x.length===0?we='<div class="st-ps-empty">没有匹配的预设条目</div>':W?we=j.entries.map(_=>{if(_.kind==="item")return ft(_.item);const R=_.items.filter(pe=>e.manageSelectedPresetIds.has(pe.identifier)).length,ae=_.items.length>0&&R===_.items.length,ee=_.items.filter(pe=>!pe.isPureMarker&&pe.enabled).length,Te=_.items.some(pe=>e.justInsertedPresetIds.has(pe.identifier))||e.expandedPresetTargetGroupKeys.has(_.groupKey),De=(T.get(_.items[0]?.identifier)??0)+1,Fe=(T.get(_.items[_.items.length-1]?.identifier)??0)+1;return`
            <div class="st-ps-group-card ${Te?"is-open":""} ${R>0?"has-checked":""}">
              <div class="st-ps-group-head" data-action="toggle-target-preset-group" data-group-key="${w(_.groupKey)}">
                <input type="checkbox"
                       class="st-ps-cb st-ps-manage-cb"
                       ${ae?"checked":""}
                       data-action="toggle-manage-check-preset-group"
                       data-group-key="${w(_.groupKey)}"
                       title="整组全选（勾选后可整组一起拖动或跳行）" />
                <i class="fa-solid ${Te?"fa-chevron-down":"fa-chevron-right"} st-ps-group-caret"></i>
                ${_.isBaibaiGroup&&_.sourceGroupId?`<button type="button" class="st-ps-enable-pill ${_.groupEnabled!==!1?"is-on":"is-off"}" data-action="toggle-baibai-group-enable" data-group-id="${w(_.sourceGroupId)}" title="整组启用 / 停用（与柏宝箱同步）">${_.groupEnabled!==!1?"组已开":"整组关"}</button>`:""}
                <span class="st-ps-group-title">${A(_.groupName)}</span>
                ${_.isBaibaiGroup?'<span class="st-ps-meta-tag" title="柏宝箱预设分组">柏宝组</span>':""}
                <span class="st-ps-meta-tag">#${De}~${Fe}</span>
                <span class="st-ps-meta-tag">${_.items.length}条·开${ee}</span>
                ${R>0?`<span class="st-ps-staged-tag">已选${R}</span>`:""}
                ${_.isBaibaiGroup&&_.sourceGroupId?`<button type="button" class="st-ps-icon-act" data-action="rename-baibai-group" data-group-id="${w(_.sourceGroupId)}" data-group-name="${w(_.groupName)}" title="重命名此分组"><i class="fa-solid fa-pen"></i></button>
                       <button type="button" class="st-ps-icon-act is-del" data-action="ungroup-baibai-group" data-group-id="${w(_.sourceGroupId)}" data-group-name="${w(_.groupName)}" title="解散分组（保留全部条目）"><i class="fa-solid fa-link-slash"></i></button>`:""}
              </div>
              ${Te?`<div class="st-ps-group-body">${_.items.map(ft).join("")}</div>`:""}
            </div>
          `}).join(""):we=x.map(ft).join(""):we='<div class="st-ps-empty">未找到当前预设</div>',g&&N.length>0&&!K&&(we+=`
        <div class="st-ps-section-divider">
          <span>预设绑定正则 (${N.length})</span>
        </div>
        ${N.map((_,R)=>{const ae=e.expandedTargetRegexIds.has(_.id),ee=Pe.get(_.id);return`
              <div class="st-ps-row st-ps-manage-row" data-target-regex-id="${w(_.id)}">
                <div class="st-ps-row-head" data-action="toggle-target-regex-expand" data-regex-id="${w(_.id)}">
                  <span class="st-ps-idx">R${R+1}</span>
                  <button type="button" class="st-ps-enable-pill ${_.enabled?"is-on":"is-off"}" data-action="toggle-target-regex-enable" data-regex-id="${w(_.id)}">${_.enabled?"已开":"停用"}</button>
                  <div class="st-ps-row-main">
                    <div class="st-ps-row-title-line"><span class="st-ps-row-title">${A(_.scriptName)}</span></div>
                    <div class="st-ps-row-meta-line"><span class="st-ps-rx-tag">正则</span><span class="st-ps-meta-tag">${A(_.scopeLabel)}</span></div>
                  </div>
                  ${ee?`<button type="button" class="st-ps-inline-unsew-btn" data-action="unstitch-preset-batch" data-batch-id="${w(ee.batchId)}">拆回</button>`:""}
                  <div class="st-ps-row-btns is-always">
                    <button type="button" class="st-ps-icon-act" data-action="move-draft-preset-regex" data-dir="up" data-regex-id="${w(_.id)}"><i class="fa-solid fa-arrow-up"></i></button>
                    <button type="button" class="st-ps-icon-act" data-action="move-draft-preset-regex" data-dir="down" data-regex-id="${w(_.id)}"><i class="fa-solid fa-arrow-down"></i></button>
                    <button type="button" class="st-ps-icon-act" data-action="toggle-target-regex-expand" data-regex-id="${w(_.id)}"><i class="fa-solid ${ae?"fa-chevron-up":"fa-pen-to-square"}"></i></button>
                  </div>
                </div>
                ${ae?`<div class="st-ps-inline-editor">
                        <div class="st-ps-editor-row">
                          <input type="text" class="text_pole st-ps-ed-title" value="${w(_.scriptName)}" data-input="edit-draft-regex-name" data-regex-id="${w(_.id)}" />
                          <input type="text" class="text_pole st-ps-ed-title" value="${w(_.findRegex)}" data-input="edit-draft-regex-find" data-regex-id="${w(_.id)}" />
                        </div>
                        <textarea class="text_pole st-ps-ed-textarea" rows="3" data-input="edit-draft-regex-replace" data-regex-id="${w(_.id)}">${A(_.replaceString)}</textarea>
                      </div>`:""}
              </div>`}).join("")}
      `),g&&P.length>0&&!K&&(we+=`
        <div class="st-ps-section-divider">
          <span>预设绑定脚本 (${P.length})</span>
        </div>
        ${P.map((_,R)=>{const ae=e.expandedTargetScriptIds.has(_.id),ee=gt.get(_.id);return`
              <div class="st-ps-row st-ps-manage-row" data-target-script-id="${w(_.id)}">
                <div class="st-ps-row-head" data-action="toggle-target-script-expand" data-script-id="${w(_.id)}">
                  <span class="st-ps-idx">S${R+1}</span>
                  <button type="button" class="st-ps-enable-pill ${_.enabled?"is-on":"is-off"}" data-action="toggle-target-script-enable" data-script-id="${w(_.id)}">${_.enabled?"已开":"停用"}</button>
                  <div class="st-ps-row-main">
                    <div class="st-ps-row-title-line"><span class="st-ps-row-title">${A(_.name)}</span></div>
                    <div class="st-ps-row-meta-line"><span class="st-ps-script-tag">${_.isFolder?"脚本夹":"脚本"}</span><span class="st-ps-meta-tag">${A(_.scopeLabel)}</span><span class="st-ps-char-count">${_.lineCount}行</span></div>
                  </div>
                  ${ee?`<button type="button" class="st-ps-inline-unsew-btn" data-action="unstitch-preset-batch" data-batch-id="${w(ee.batchId)}">拆回</button>`:""}
                  <div class="st-ps-row-btns is-always">
                    <button type="button" class="st-ps-icon-act" data-action="move-draft-preset-script" data-dir="up" data-script-id="${w(_.id)}"><i class="fa-solid fa-arrow-up"></i></button>
                    <button type="button" class="st-ps-icon-act" data-action="move-draft-preset-script" data-dir="down" data-script-id="${w(_.id)}"><i class="fa-solid fa-arrow-down"></i></button>
                    <button type="button" class="st-ps-icon-act" data-action="toggle-target-script-expand" data-script-id="${w(_.id)}"><i class="fa-solid ${ae?"fa-chevron-up":"fa-pen-to-square"}"></i></button>
                  </div>
                </div>
                ${ae?`<div class="st-ps-inline-editor">
                        <div class="st-ps-editor-row">
                          <input type="text" class="text_pole st-ps-ed-title" value="${w(_.name)}" data-input="edit-draft-script-name" data-script-id="${w(_.id)}" />
                        </div>
                        ${_.isFolder?`<div class="st-ps-detail-keys">脚本文件夹（共 ${_.childCount} 项）</div>`:`<textarea class="text_pole st-ps-ed-textarea" rows="5" data-input="edit-draft-script-content" data-script-id="${w(_.id)}">${A(_.content)}</textarea>`}
                      </div>`:""}
              </div>`}).join("")}
      `);const Xt=!!(g&&g.dirty);return`
      <div class="st-ps-pane st-ps-manage-pane">
        <div class="st-ps-pane-top">
          <div class="st-ps-bar-row st-ps-nowrap-row">
            <div class="st-ps-domain-seg">
              <button type="button" class="st-ps-domain-btn is-active" data-action="set-manage-domain" data-domain="preset">管理预设</button>
              <button type="button" class="st-ps-domain-btn" data-action="set-manage-domain" data-domain="worldbook">管理世界书</button>
            </div>
            <div style="flex:1;min-width:0;display:flex;">
              ${me("target")}
            </div>
            ${he>0?`<button type="button" class="menu_button interactable st-ps-compact-btn ${e.presetShowHistoryDrawer?"is-active":""}" data-action="toggle-preset-history-drawer">
                    <i class="fa-solid fa-clock-rotate-left"></i>
                    <span>拆回(${he})</span>
                  </button>`:""}
            ${g?.dirty?'<button type="button" class="menu_button interactable st-ps-compact-btn" data-action="reset-preset-draft">重置</button>':""}
            <button type="button" class="menu_button interactable st-ps-compact-btn" data-action="backup-base-preset">备份</button>
          </div>

          ${Rs}

          <div class="st-ps-bar-row">
            <input type="search" class="text_pole st-ps-search" placeholder="搜索预设条目名称、内容或输入 #行号…" value="${w(e.manageSearch)}" data-input="manage-search" />
            <select class="text_pole st-ps-ed-select" data-change="manage-preset-filter">
              <option value="all_ordered" ${e.managePresetFilter==="all_ordered"?"selected":""}>全部顺序槽 (${I.length})</option>
              <option value="custom_only" ${e.managePresetFilter==="custom_only"?"selected":""}>只看自定义条目</option>
              <option value="enabled_only" ${e.managePresetFilter==="enabled_only"?"selected":""}>仅看已启用</option>
            </select>
          </div>

          <div class="st-ps-subbar st-ps-wrap-tabs-row">
            ${j.hasGroups&&!K?`<button type="button" class="st-ps-picker-tab ${W?"is-active":""}" data-action="toggle-target-group-mode">
                    <i class="fa-solid fa-layer-group"></i>
                    <span>${W?`分组(${j.groupCount})`:"平铺"}</span>
                  </button>
                  ${W?`<button type="button" class="st-ps-text-act" data-action="${B?"collapse-all-target-groups":"expand-all-target-groups"}">${B?"收起全部":"展开全部"}</button>`:""}`:""}
            <span class="st-ps-subbar-spacer"></span>
            <button type="button" class="st-ps-text-act" data-action="manage-select-all-visible">全选</button>
          </div>

          ${Es}
        </div>

        <div class="st-ps-list" data-scroll-id="manage-list">
          ${we}
        </div>

        <div class="st-ps-footer">
          <div class="st-ps-footer-single">
            <span class="st-ps-muted st-ps-desktop-only-inline">提示：按住 ⠿ 可直接拖动排序，点左侧行号可直接输入目标第几行回车秒跳</span>
            <input type="text" class="text_pole st-ps-save-input" value="${w(e.presetNewName)}" placeholder="另存新预设名称…" data-input="preset-new-name" />
            <button type="button" class="menu_button interactable st-ps-compact-btn" data-action="download-stitched-preset" ${g?"":"disabled"}>导出</button>
            <button type="button" class="menu_button interactable st-ps-compact-btn st-ps-saveas-btn" data-action="execute-preset-stitch" data-save-mode="save_as" ${Xt?"":"disabled"}>另存</button>
            <button type="button" class="menu_button interactable st-ps-btn-accent st-ps-save-btn" data-action="execute-preset-stitch" data-save-mode="overwrite" ${Xt?"":"disabled"}>
              <span>保存预设</span>
            </button>
          </div>
        </div>
      </div>
    `}U(!1);const i=e.wbDraft,a=e.wbTargetName==="__NEW_BLANK__",s=i?J(i.data,i.uidOrder):[],r=Ft(s),t=new Map(s.map((g,I)=>[g.uid,I])),n=new Set(s.map(g=>g.uid));for(const g of[...e.manageSelectedWbUids])n.has(g)||e.manageSelectedWbUids.delete(g);const o=e.manageSelectedWbUids.size,d=Ot(e.wbTargetName),c=Is(),p=(i?i.stagedMeta.size:0)+d.reduce((g,I)=>g+(I.uids?.length||0),0),l=new Map;for(const g of d)for(const I of g.uids||[]){const x=Number(I);Number.isInteger(x)&&!l.has(x)&&l.set(x,g)}const m=e.wbShowHistoryDrawer?`<div class="st-ps-drawer-box">
        <div class="st-ps-drawer-head">
          <span>拆回管理（支持拆回历史缝合批次）</span>
          <button type="button" class="st-ps-icon-act" data-action="toggle-wb-history-drawer"><i class="fa-solid fa-xmark"></i></button>
        </div>
        ${c.length===0&&d.length===0?'<div class="st-ps-muted">当前世界书暂无缝合拆回批次</div>':d.map(g=>`
              <div class="st-ps-history-item">
                <div class="st-ps-history-meta">
                  <span class="st-ps-meta-tag">已保存批次</span>
                  <b>${A(g.sourceName)}</b>
                  <span class="st-ps-meta-tag">${(g.uids||[]).length}条</span>
                  <div class="st-ps-muted st-ps-ellipsis">${A((g.itemNames||[]).join(" / "))}</div>
                </div>
                <button type="button" class="menu_button interactable st-ps-compact-btn st-ps-btn-danger" data-action="unstitch-wb-batch" data-batch-id="${w(g.batchId)}">拆回</button>
              </div>`).join("")}
      </div>`:"",u=o>0?`<div class="st-ps-batch-move-bar">
          <span class="st-ps-staged-tag">已选 ${o} 条</span>
          <span class="st-ps-muted">批量移到第</span>
          <input type="number" min="1" max="${s.length}" class="st-ps-idx-input is-batch" value="${w(e.manageBatchTargetRow)}" data-input="manage-batch-target-row" />
          <span class="st-ps-muted">行</span>
          <button type="button" class="st-ps-beam-btn is-primary" data-action="execute-manage-batch-move">跳转</button>
          <button type="button" class="st-ps-beam-btn" data-action="execute-manage-batch-edge" data-edge="top">置顶</button>
          <button type="button" class="st-ps-beam-btn" data-action="execute-manage-batch-edge" data-edge="bottom">置底</button>
          <button type="button" class="st-ps-beam-btn" data-action="execute-manage-batch-enable" data-enable="1">全启用</button>
          <button type="button" class="st-ps-beam-btn" data-action="execute-manage-batch-enable" data-enable="0">全停用</button>
          <button type="button" class="st-ps-text-act" data-action="clear-manage-selection">取消</button>
        </div>`:"",y=120,v=!e.manageSearch.trim()&&!e.wbShowAllManageRows&&r.length>y&&o===0,h=v?r.slice(0,y):r,f=!i||s.length===0?'<div class="st-ps-empty">当前世界书暂无条目，可在上方切换其它世界书</div>':r.length===0?'<div class="st-ps-empty">没有匹配的世界书条目</div>':h.map(g=>{const I=t.get(g.uid)??0,x=e.manageSelectedWbUids.has(g.uid),N=i.stagedMeta.has(g.uid),P=e.justInsertedWbUids.has(g.uid),T=N?null:l.get(g.uid),j=e.expandedTargetWbUids.has(g.uid),b=g.position===4?`@D${g.depth}`:g.position===7&&g.outletName?`➡️ ${g.outletName}`:Ve[g.position]||"角色前";return`
              <div class="st-ps-row st-ps-manage-row ${x?"is-checked":""} ${N?"is-staged":""} ${P?"is-just-inserted":""}"
                   data-drag-kind="wb"
                   data-target-wb-uid="${g.uid}">
                <div class="st-ps-row-head" data-action="toggle-manage-wb-select" data-uid="${g.uid}">
                  <input type="checkbox" class="st-ps-cb st-ps-manage-cb" ${x?"checked":""} tabindex="-1" title="勾选后可多条一起拖动或跳行（支持 Shift 连选）" />
                  <span class="st-ps-drag-handle" title="按住直接拖动排序（多选时整组一起拖动）"><i class="fa-solid fa-grip-vertical"></i></span>
                  <input type="number" min="1" max="${s.length}" class="st-ps-idx-input" value="${I+1}" data-row-jump-kind="wb" data-uid="${g.uid}" title="当前第 ${I+1} 行，输入目标行号回车即可秒跳" />
                  <button type="button" class="st-ps-enable-pill ${g.enabled?"is-on":"is-off"}" data-action="toggle-target-wb-enable" data-uid="${g.uid}" title="点击切换启用 / 停用">${g.enabled?"已开":"停用"}</button>
                  <span class="st-ps-lamp ${g.constant?"is-const":"is-key"} interactable" data-action="toggle-target-wb-lamp" data-uid="${g.uid}" title="点击切换常驻蓝灯 / 关键词绿灯"></span>
                  <div class="st-ps-row-main">
                    <div class="st-ps-row-title-line">
                      <span class="st-ps-row-title" title="${w(g.title)}">${A(g.title)}</span>
                    </div>
                    <div class="st-ps-row-meta-line">
                      <span class="st-ps-meta-tag">${A(b)}</span>
                      <label class="st-ps-order-chip" title="酒馆原生 Order 权重数字（默认越小越先发给 AI，直接输入回车自动归位）">
                        <span>Order</span>
                        <input type="number" class="st-ps-order-input" value="${g.order}" data-order-uid="${g.uid}" />
                      </label>
                      ${g.keys.length?`<span class="st-ps-meta-tag is-dim st-ps-ellipsis" style="max-width:180px;" title="触发词：${w(g.keys.join(", "))}">${A(g.keys.slice(0,3).join(", "))}</span>`:""}
                      <span class="st-ps-char-count">${g.charCount}字</span>
                    </div>
                  </div>
                  ${T?`<button type="button" class="st-ps-inline-unsew-btn" data-action="unstitch-wb-batch" data-batch-id="${w(T.batchId)}">拆回</button>`:""}
                  <div class="st-ps-row-btns is-always">
                    <button type="button" class="st-ps-icon-act st-ps-desktop-only-inline" data-action="move-wb-item-edge" data-edge="top" data-uid="${g.uid}" title="移到最顶部"><i class="fa-solid fa-angles-up"></i></button>
                    <button type="button" class="st-ps-icon-act" data-action="move-draft-wb-item" data-dir="up" data-uid="${g.uid}" title="上移一行"><i class="fa-solid fa-arrow-up"></i></button>
                    <button type="button" class="st-ps-icon-act" data-action="move-draft-wb-item" data-dir="down" data-uid="${g.uid}" title="下移一行"><i class="fa-solid fa-arrow-down"></i></button>
                    <button type="button" class="st-ps-icon-act st-ps-desktop-only-inline" data-action="move-wb-item-edge" data-edge="bottom" data-uid="${g.uid}" title="移到最末尾"><i class="fa-solid fa-angles-down"></i></button>
                    <button type="button" class="st-ps-icon-act" data-action="toggle-target-wb-expand" data-uid="${g.uid}" title="展开编辑"><i class="fa-solid ${j?"fa-chevron-up":"fa-pen-to-square"}"></i></button>
                    <button type="button" class="st-ps-icon-act is-del" data-action="delete-draft-wb-item" data-uid="${g.uid}" title="删除此条"><i class="fa-solid fa-xmark"></i></button>
                  </div>
                </div>
                ${j?`<div class="st-ps-inline-editor">
                        <div class="st-ps-editor-row">
                          <input type="text" class="text_pole st-ps-ed-title" placeholder="条目标题" value="${w(g.comment)}" data-input="edit-draft-wb-comment" data-uid="${g.uid}" />
                          <input type="text" class="text_pole st-ps-ed-title" placeholder="触发关键词（逗号分隔）" value="${w(g.keys.join(", "))}" data-input="edit-draft-wb-keys" data-uid="${g.uid}" />
                          <select class="text_pole st-ps-ed-select" data-change="edit-draft-wb-pos" data-uid="${g.uid}">
                            <option value="0" ${g.position===0?"selected":""}>角色前</option>
                            <option value="1" ${g.position===1?"selected":""}>角色后</option>
                            <option value="2" ${g.position===2?"selected":""}>注释前</option>
                            <option value="3" ${g.position===3?"selected":""}>注释后</option>
                            <option value="4" ${g.position===4?"selected":""}>@D 深度</option>
                            <option value="5" ${g.position===5?"selected":""}>示例前</option>
                            <option value="6" ${g.position===6?"selected":""}>示例后</option>
                            <option value="7" ${g.position===7?"selected":""}>➡️ 锚点 (Outlet)</option>
                          </select>
                          ${g.position===4?`<input type="number" min="0" max="99" class="text_pole st-ps-ed-depth" value="${g.depth}" data-input="edit-draft-wb-depth" data-uid="${g.uid}" />`:g.position===7?`<input type="text" class="text_pole st-ps-ed-title" placeholder="锚点名 (对应 {{outlet::名}})" value="${w(g.outletName||"")}" data-input="edit-draft-wb-outlet" data-uid="${g.uid}" />`:""}
                        </div>
                        <textarea class="text_pole st-ps-ed-textarea" rows="5" data-input="edit-draft-wb-content" data-uid="${g.uid}">${A(g.content)}</textarea>
                      </div>`:""}
              </div>
            `}).join("")+(v?`<div style="padding:8px 4px;display:flex;justify-content:center;">
              <button type="button" class="menu_button interactable st-ps-compact-btn" data-action="expand-all-manage-wb-rows">
                已渲染前 ${y} 条防卡顿，点击展开全部 ${r.length} 条目（搜索与 #跳行不受影响）
              </button>
            </div>`:""),S=!!(i&&i.dirty);return`
    <div class="st-ps-pane st-ps-manage-pane">
      <div class="st-ps-pane-top">
        <div class="st-ps-bar-row st-ps-nowrap-row">
          <div class="st-ps-domain-seg">
            <button type="button" class="st-ps-domain-btn" data-action="set-manage-domain" data-domain="preset">管理预设</button>
            <button type="button" class="st-ps-domain-btn is-active" data-action="set-manage-domain" data-domain="worldbook">管理世界书</button>
          </div>
          <div style="flex:1;min-width:0;display:flex;">
            ${me("target")}
          </div>
          ${p>0?`<button type="button" class="menu_button interactable st-ps-compact-btn ${e.wbShowHistoryDrawer?"is-active":""}" data-action="toggle-wb-history-drawer">
                  <i class="fa-solid fa-clock-rotate-left"></i>
                  <span>拆回(${p})</span>
                </button>`:""}
          ${i?.dirty?'<button type="button" class="menu_button interactable st-ps-compact-btn" data-action="reset-wb-draft">重置</button>':""}
          ${a?"":'<button type="button" class="menu_button interactable st-ps-compact-btn" data-action="backup-base-wb">备份</button>'}
        </div>

        ${m}

        <div class="st-ps-bar-row">
          <input type="search" class="text_pole st-ps-search" placeholder="搜索世界书标题、触发词、内容或 #行号…" value="${w(e.manageSearch)}" data-input="manage-search" />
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

        ${u}
      </div>

      <div class="st-ps-list" data-scroll-id="manage-list">
        ${f}
      </div>

      <div class="st-ps-footer">
        <div class="st-ps-footer-single">
          <span class="st-ps-muted st-ps-desktop-only-inline">提示：保存自动同步酒馆「自定义排序」与实际 Order 顺序，不分页可整本自由拖拽或输行号秒跳</span>
          <input type="text" class="text_pole st-ps-save-input" value="${w(e.wbNewName)}" placeholder="${a?"新建世界书名…":"另存新世界书名…"}" data-input="wb-new-name" />
          <button type="button" class="menu_button interactable st-ps-compact-btn" data-action="download-stitched-wb" ${i?"":"disabled"}>导出</button>
          ${a?"":`<button type="button" class="menu_button interactable st-ps-compact-btn st-ps-saveas-btn" data-action="execute-wb-stitch" data-save-mode="save_as" ${S?"":"disabled"}>另存</button>`}
          <button type="button" class="menu_button interactable st-ps-btn-accent st-ps-save-btn" data-action="execute-wb-stitch" data-save-mode="${a?"save_as":"overwrite"}" ${S?"":"disabled"}>
            <span>${a?"保存新世界书":"保存世界书"}</span>
          </button>
        </div>
      </div>
    </div>
  `}function $(){const i=document.getElementById("stm_ps_workbench_modal");if(!i)return;const a=new Map;i.querySelectorAll("[data-scroll-id]").forEach(u=>{a.set(u.getAttribute("data-scroll-id"),u.scrollTop)}),Ct();const s=e.workspaceView==="manage",r=se()?$e().length+(V()?Ae().length+Ne().length:0):Se().length;let t="",n="",o="";s?o=Br():e.mode==="preset"?(t=Ns(),n=Ts({fromWorldbookConvert:!1})):e.mode==="worldbook"?(t=Ps(),n=Ds({fromPresetConvert:!1})):e.convertDir==="preset_to_wb"?(t=Ns(),n=Ds({fromPresetConvert:!0})):(t=Ps(),n=Ts({fromWorldbookConvert:!0}));const d="",c=V()?(e.presetDraft?.stagedMeta?.size||0)+(e.presetDraft?.stagedRegexMeta?.size||0)+(e.presetDraft?.stagedScriptMeta?.size||0):e.wbDraft?.stagedMeta?.size||0,p=se(),l=V(),m=s?e.manageDomain==="preset"?"单独管理预设":"单独管理世界书":`${p?"预设":"世界书"} → ${l?"预设":"世界书"}`;if(i.innerHTML=`
    <div class="st-ps-backdrop" data-action="backdrop-close">
      <div class="st-ps-window" role="dialog" aria-modal="true" aria-label="预设与世界书缝合管理">
        <div class="st-ps-header">
          <div class="st-ps-title">
            <i class="fa-solid fa-scissors"></i>
            <span>预设与世界书缝合管理</span>
            <span class="st-ps-ver">v${Fs}</span>
            <span class="st-ps-auto-mode-badge">${A(m)}</span>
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
              <div class="st-ps-body" data-mobile-pane="${w(e.mobilePane)}">
                <div class="st-ps-col st-ps-col-left">${t}</div>
                <div class="st-ps-col st-ps-col-right">${n}</div>
              </div>
            `}

        ${Or()}
        ${Cr()}

        <input id="stm_ps_hidden_file_input" type="file" accept=".json,.png,application/json,image/png" multiple hidden />
      </div>
    </div>
  `,i.querySelectorAll("[data-scroll-id]").forEach(u=>{const y=u.getAttribute("data-scroll-id");a.has(y)&&(u.scrollTop=a.get(y))}),e.pendingScrollToInserted){e.pendingScrollToInserted=!1;const u=s?'[data-scroll-id="manage-list"]':V()?'[data-scroll-id="right-preset"]':'[data-scroll-id="right-wb"]',y=i.querySelector(u),v=y?.querySelector(".is-just-inserted");if(y&&v){const h=y.getBoundingClientRect(),f=v.getBoundingClientRect(),S=f.top-h.top-Math.max(24,(h.height-f.height)/2);y.scrollTop=Math.max(0,y.scrollTop+S)}}}async function xe(i=null){if(i==="manage"||i==="manage_preset")e.workspaceView="manage",e.manageDomain="preset";else if(i==="manage_wb")e.workspaceView="manage",e.manageDomain="worldbook";else if(i&&["preset","worldbook","convert"].includes(i))e.workspaceView="stitch",e.mode=i;else if(!e.modalOpen){const s=ie().lastWorkspaceView;(s==="manage"||s==="stitch")&&(e.workspaceView=s)}e.modalOpen=!0;let a=document.getElementById("stm_ps_workbench_modal");a||(a=document.createElement("div"),a.id="stm_ps_workbench_modal",a.className="st-ps-modal-root",Bs(a),document.body.appendChild(a)),a.hidden=!1,le()&&e.loadedHostPresets.clear(),mt(),Ct(),e.presetDraft?.dirty?Ke():L(!0),$(),await G({forceRefreshWorldbooks:!1}),e.presetDraft?.dirty?Ke():L(!0),e.wbDraft?.dirty?Ie():U(!0),$()}function pt(){e.pointerDrag&&(e.pointerDrag.rafId&&cancelAnimationFrame(e.pointerDrag.rafId),e.pointerDrag.ghostEl?.remove?.(),e.pointerDrag=null)}function Gt(){pt(),e.modalOpen=!1;const i=document.getElementById("stm_ps_workbench_modal");i&&(i.hidden=!0,i.innerHTML="")}async function Kr(i,a){if(!i||i.length===0)return;let s="",r="",t=0;for(const o of Array.from(i))try{const d=String(o.name||"").toLowerCase().endsWith(".png")||String(o.type||"").toLowerCase()==="image/png"?Ir(await o.arrayBuffer()):await o.text(),c=Ar(o.name,d),p=`ext_${Date.now().toString(36)}_${Math.random().toString(36).slice(2,6)}`;e.externalFiles.set(p,{id:p,fileName:o.name,...c}),t+=1,c.kind==="preset"&&(s=p),c.kind==="worldbook"&&(r=p)}catch(d){C("error",`解析「${o.name}」失败：${d?.message||d}`)}if(t===0)return;const n=V()?"preset":"worldbook";s&&(a==="preset"||!r)?(e.presetSourceType="external",e.presetSourceKey=s,e.presetSourceFilter="custom",e.selectedPresetItemIds.clear(),e.selectedPresetRegexIds.clear(),e.selectedPresetScriptIds.clear(),Y("preset",n)):r&&(e.wbSourceType="external",e.wbSourceKey=r,e.selectedWbItemUids.clear(),Y("worldbook",n)),await G(),$()}function Vt(i,a,s,r="unwrap"){if(!Array.isArray(i)||i.length===0||!a)return{finalModules:i||[],unwrappedCount:0,bundledChainCount:0};const t=E(a),n=St(i,t,s);if(n.isolatedWrapperItems.length===0)return{finalModules:i,unwrappedCount:0,bundledChainCount:0};if(r==="unwrap"){const o=new Set(n.isolatedWrapperItems.map(c=>c.item?.identifier||c.identifier));let d=0;return{finalModules:i.map(c=>o.has(c.identifier)?(d+=1,{...c,content:ds(c.content)}):c),unwrappedCount:d,bundledChainCount:0}}if(r==="bundle_chain"&&n.companionChainItems.length>0){const o=new Set(i.map(c=>c.identifier));for(const c of n.companionChainItems)o.add(c.identifier);const d=t.filter(c=>!c.isPureMarker&&o.has(c.identifier));return{finalModules:d.length>0?d:i,unwrappedCount:0,bundledChainCount:n.companionChainItems.length}}return{finalModules:i,unwrappedCount:0,bundledChainCount:0}}function zt({fromWorldbook:i=!1}={}){L(!1);const a=i?null:F(),s=i?xs(Se(),{positionMode:e.convToPresetPositionMode,customDepth:e.convToPresetDepth}):$e(),{finalModules:r}=i?{finalModules:s}:Vt(s,a,e.presetDraft?.data,e.insertPickerMacroMode||"unwrap"),t=i?[]:Ae(),n=i?[]:Ne();if(r.length===0&&t.length===0&&n.length===0)return 0;const o=i?Ue()||"世界书互转":fe()||"外部预设",d=r.length>0?fs(r,{sourceName:o,sourceKind:i?"worldbook_convert":"preset",groupNameMap:i?null:It(a),syncPromptGroups:!!(!i&&e.insertPickerSyncPromptGroups)}):[],c=t.length>0?tt(t,{sourceName:o,sourceKind:"preset_regex"}):[],p=n.length>0?rt(n,{sourceName:o,sourceKind:"preset_script",sourceVariables:Be(a),syncVariables:e.insertPickerSyncScriptVars}):[];return e.justInsertedPresetIds=new Set(d),e.justInsertedRegexIds=new Set(c),e.justInsertedScriptIds=new Set(p),e.pendingScrollToInserted=d.length+c.length+p.length>0,e.mobilePane="right",i?e.selectedWbItemUids.clear():(e.selectedPresetItemIds.clear(),e.selectedPresetRegexIds.clear(),e.selectedPresetScriptIds.clear()),d.length+c.length+p.length}function Ht({fromPreset:i=!1}={}){const a=i?Dt($e(),{triggerMode:e.convToWbTriggerMode,defaultKeyword:e.convToWbDefaultKey,positionMode:e.convToWbPositionMode,customDepth:e.convToWbDepth}):Se();if(a.length===0)return{count:0,skippedCount:0,overwrittenCount:0};const s=i?`${fe()||"预设"} (预设转入)`:Ue()||"外部世界书",r=$s(a,{sourceName:s,sourceKind:i?"preset_convert":"worldbook"});return e.justInsertedWbUids=new Set(r.createdUids),e.pendingScrollToInserted=r.createdUids.length>0,e.mobilePane="right",i?e.selectedPresetItemIds.clear():e.selectedWbItemUids.clear(),{count:r.createdUids.length,skippedCount:r.skippedCount,overwrittenCount:r.overwrittenCount}}function lt(i){e.insertPickerPending=i;const a=dt(),s=se()&&V()&&i?.mode==="checked",r=s?Ae():[],t=s?Ne():[];if(a.length===0&&(r.length>0||t.length>0)){e.insertPickerPending=null;const o=F(),d=fe()||"外部预设",c=r.length>0?tt(r,{sourceName:d,sourceKind:"preset_regex"}):[],p=t.length>0?rt(t,{sourceName:d,sourceKind:"preset_script",sourceVariables:Be(o),syncVariables:e.insertPickerSyncScriptVars}):[];e.selectedPresetRegexIds.clear(),e.selectedPresetScriptIds.clear(),e.justInsertedPresetIds.clear(),e.justInsertedRegexIds=new Set(c),e.justInsertedScriptIds=new Set(p),e.mobilePane="right",e.pendingScrollToInserted=c.length+p.length>0,$();const l=[];c.length>0&&l.push(`${c.length} 条预设正则`),p.length>0&&l.push(`${p.length} 条预设脚本`),l.length>0&&C("success",`已将 ${l.join("、")} 放进 B`);return}if(a.length===0){e.insertPickerPending=null,C("warning","请先勾选要放进 B 的条目、预设正则或预设脚本");return}if(!V()&&(U(!1),(e.wbDraft?J(e.wbDraft.data,e.wbDraft.uidOrder):[]).length===0)){Ms("__BOTTOM__","after");return}e.insertPickerOpen=!0,e.insertPickerSearch="",e.insertPickerMacroMode="unwrap";const n=As(a);e.insertPickerSelectedRegexIds=new Set(n.map(o=>o.id)),e.insertPickerSelectedScriptIds=new Set(se()&&V()?Ne().map(o=>o.id):[]),$(),document.getElementById("stm_ps_workbench_modal")?.querySelector('[data-input="insert-pos-picker-search"]')?.focus()}function Ms(i,a){const s=dt();if(s.length===0){e.insertPickerOpen=!1,e.insertPickerPending=null,$();return}const r=se(),t=V(),n=e.insertPickerPending?.mode||"checked";let o="",d=0,c=0,p=0,l=0;if(t){L(!1);const m=r?F():null,u=(e.presetDraft?E(e.presetDraft.data).filter(g=>g.inOrder):[]).find(g=>g.identifier===i);i==="__TOP__"?o="列表最顶部":i==="__BOTTOM__"?o="列表最末尾":o=`在「${u?u.slotLabel||u.name:i}」${a==="before"?"之前":"之后"}`,e.presetAnchorTargetId=i||"chatHistory",e.presetAnchorPos=a==="after"?"after":"before";let y=[];if(r){const g=Vt(s,m,e.presetDraft?.data,e.insertPickerMacroMode||"unwrap");y=g.finalModules,l=g.unwrappedCount}else y=xs(s,{positionMode:e.convToPresetPositionMode,customDepth:e.convToPresetDepth});const v=r?fe()||"外部预设":Ue()||"世界书互转",h=fs(y,{sourceName:v,sourceKind:r?"preset":"worldbook_convert",groupNameMap:r?It(m):null,syncPromptGroups:!!(r&&e.insertPickerSyncPromptGroups)});d=h.length,e.justInsertedPresetIds=new Set(h);const f=(r?ne(m):[]).filter(g=>e.insertPickerSelectedRegexIds.has(g.id));if(f.length>0){const g=tt(f,{sourceName:v,sourceKind:"preset_regex"});c=g.length,e.justInsertedRegexIds=new Set(g)}else e.justInsertedRegexIds.clear();const S=(r?oe(m):[]).filter(g=>e.insertPickerSelectedScriptIds.has(g.id));if(S.length>0){const g=rt(S,{sourceName:v,sourceKind:"preset_script",sourceVariables:Be(m),syncVariables:e.insertPickerSyncScriptVars});p=g.length,e.justInsertedScriptIds=new Set(g)}else e.justInsertedScriptIds.clear()}else{U(!1);const m=e.wbDraft?J(e.wbDraft.data,e.wbDraft.uidOrder):[];if(m.length===0)o="空白世界书起始处",e.wbAnchorTargetUid="__BOTTOM__",e.wbAnchorPos="after";else if(i==="__TOP__")o="列表最顶部",e.wbAnchorTargetUid="__TOP__",e.wbAnchorPos="before";else if(i==="__BOTTOM__")o="列表最末尾",e.wbAnchorTargetUid="__BOTTOM__",e.wbAnchorPos="after";else{const S=Number(i),g=m.find(I=>I.uid===S);o=`在「${g?g.title:`#${i}`}」${a==="before"?"之前":"之后"}`,e.wbAnchorTargetUid=Number.isInteger(S)?S:"__BOTTOM__",e.wbAnchorPos=a==="before"?"before":"after"}const u=r?F():null,y=r?Vt(s,u,null,"unwrap").finalModules:s,v=r?Dt(y,{triggerMode:e.convToWbTriggerMode,defaultKeyword:e.convToWbDefaultKey,positionMode:e.convToWbPositionMode,customDepth:e.convToWbDepth}):y,h=r?`${fe()||"预设"} (预设转入)`:Ue()||"外部世界书",f=$s(v,{sourceName:h,sourceKind:r?"preset_convert":"worldbook"});d=f.createdUids.length,e.justInsertedWbUids=new Set(f.createdUids)}if(n==="checked")if(r){e.selectedPresetItemIds.clear();for(const m of e.insertPickerSelectedRegexIds)e.selectedPresetRegexIds.delete(m);for(const m of e.insertPickerSelectedScriptIds)e.selectedPresetScriptIds.delete(m)}else e.selectedWbItemUids.clear();else if(n==="single")r&&e.insertPickerPending?.itemId?e.selectedPresetItemIds.delete(e.insertPickerPending.itemId):!r&&Number.isInteger(e.insertPickerPending?.uid)&&e.selectedWbItemUids.delete(e.insertPickerPending.uid);else if(n==="group"&&Array.isArray(e.insertPickerPending?.itemIds))for(const m of e.insertPickerPending.itemIds)e.selectedPresetItemIds.delete(m);if(e.insertPickerOpen=!1,e.insertPickerPending=null,e.mobilePane="right",e.pendingScrollToInserted=d+c+p>0,$(),d>0||c>0||p>0){const m=[];l>0&&m.push(`已自动剥壳 ${l} 条`),c>0&&m.push(`含 ${c} 条预设正则`),p>0&&m.push(`含 ${p} 条预设脚本`);const u=m.length>0?`，${m.join("、")}`:"";C("success",`已放进 B：${o}（共 ${d} 项${u}）`)}}function Os(i,a){if(!i)return H(k(a.data));const s=H(k(i)),r=new Map((a.baseSnapshot?.prompts||[]).map(x=>[String(x?.identifier||""),x])),t=new Map((s.prompts||[]).map(x=>[String(x?.identifier||""),x])),n=new Set,o=(a.data?.prompts||[]).map(x=>{const N=String(x?.identifier||"");if(N&&n.add(N),a.stagedMeta?.has(N))return k(x);const P=r.get(N),T=t.get(N);return P&&T&&JSON.stringify(x)===JSON.stringify(P)?k(T):k(x)});for(const[x,N]of t.entries())x&&!n.has(x)&&!r.has(x)&&o.push(k(N));s.prompts=o;const d=te(a.baseSnapshot)||[],c=te(a.data)||[],p=te(s)||[],l=new Map(d.map(x=>[String(x?.identifier||""),!!x?.enabled])),m=new Map(c.map(x=>[String(x?.identifier||""),!!x?.enabled])),u=new Map(p.map(x=>[String(x?.identifier||""),!!x?.enabled])),y=(x,N)=>{if(!x)return!!N;if(a.stagedMeta?.has(x))return m.has(x)?m.get(x):!!N;const P=l.has(x),T=m.has(x);return P&&T&&m.get(x)!==l.get(x)?m.get(x):u.has(x)?u.get(x):T?m.get(x):!!N},v=k(a.data?.prompt_order||s.prompt_order||[]);for(const x of v)Array.isArray(x?.order)&&(x.order=x.order.map(N=>{const P=String(N?.identifier||"");return{...N,enabled:y(P,N?.enabled)}}));s.prompt_order=v;const h=new Map((a.baseSnapshot?.extensions?.regex_scripts||[]).map(x=>[String(x?.id||""),x])),f=new Map((s.extensions?.regex_scripts||[]).map(x=>[String(x?.id||""),x])),S=a.data?.extensions?.regex_scripts;let g=[];if(Array.isArray(S)){const x=new Set;g=S.map(N=>{const P=String(N?.id||"");if(P&&x.add(P),a.stagedRegexMeta?.has(P))return k(N);const T=h.get(P),j=f.get(P);return T&&j&&JSON.stringify(N)===JSON.stringify(T)?k(j):k(N)});for(const[N,P]of f.entries())N&&!x.has(N)&&!h.has(N)&&g.push(k(P))}else g=k(s.extensions?.regex_scripts||[]);const I={...s.extensions||{},...a.data?.extensions||{},regex_scripts:g};if(a.data?.extensions&&!Object.hasOwn(a.data.extensions,"tavern_helper"))a.baseSnapshot?.extensions&&Object.hasOwn(a.baseSnapshot.extensions,"tavern_helper")?delete I.tavern_helper:s.extensions?.tavern_helper!==void 0?I.tavern_helper=k(s.extensions.tavern_helper):delete I.tavern_helper;else if(a.data?.extensions?.tavern_helper!==void 0){const x=q(a.baseSnapshot),N=q(a.data),P=q(s),T=new Map((x.scripts||[]).map(B=>[String(B?.id||""),B])),j=new Map((P.scripts||[]).map(B=>[String(B?.id||""),B])),b=new Set,K=(N.scripts||[]).map(B=>{const D=String(B?.id||"");if(D&&b.add(D),a.stagedScriptMeta?.has(D))return k(B);const O=T.get(D),M=j.get(D);return O&&M&&JSON.stringify(B)===JSON.stringify(O)?k(M):k(B)});for(const[B,D]of j.entries())B&&!b.has(B)&&!T.has(B)&&K.push(k(D));const W={...k(N.variables||{}),...k(P.variables||{})};for(const[B,D]of Object.entries(N.variables||{})){const O=x.variables?.[B];(O===void 0||JSON.stringify(D)!==JSON.stringify(O))&&(W[B]=k(D))}ge(I,{scripts:K,variables:W,baseContainer:P.present?P:N})}return a.data?.extensions&&!Object.hasOwn(a.data.extensions,"baibaiToolkit")?a.baseSnapshot?.extensions&&Object.hasOwn(a.baseSnapshot.extensions,"baibaiToolkit")&&delete I.baibaiToolkit:a.data?.extensions?.baibaiToolkit!==void 0&&(I.baibaiToolkit=k(a.data.extensions.baibaiToolkit)),s.extensions=I,H(s)}async function js(i,a){const s=String(i||"").trim();if(!s)return null;mt();const r=qe(s);if(r)return k(r);const t=await ht(s,{forceBackendRefresh:!0});return t?k(t):be(s)||(a?.baseSnapshot?k(a.baseSnapshot):null)}async function ut({fromWorldbook:i=!1,downloadOnly:a=!1,explicitSaveMode:s=""}={}){if(L(!1),!e.presetDraft){C("error","未找到可用的目标预设底板");return}const r=e.workspaceView==="manage"?0:zt({fromWorldbook:i});if(!a&&!e.presetDraft.dirty&&r===0){C("warning",e.workspaceView==="manage"?"当前预设暂无改动，请先调整顺序、开关或内容后再保存":"请先从左侧勾选或插入条目，或在右侧调整顺序后再保存");return}const t=s||e.presetSaveMode||"overwrite",n=e.presetTargetName,o=t==="save_as"?He(e.presetNewName,`${n}_缝合`):n;if(a){const d=await js(n,e.presetDraft)||e.presetDraft.baseSnapshot,c=Os(d,e.presetDraft);ze(`${o}.json`,c),$();return}try{const d=await js(n,e.presetDraft);t==="save_as"&&d&&n&&n.toLowerCase()!==o.toLowerCase()&&await wt(n,d,{switchActive:!1,silentDiskAndMemoryOnly:!0});const c=Os(d,e.presetDraft),p=await wt(o,c,{switchActive:e.presetSwitchActiveAfterSave});(e.presetDraft.stagedMeta.size>0||e.presetDraft.stagedRegexMeta&&e.presetDraft.stagedRegexMeta.size>0||e.presetDraft.stagedScriptMeta&&e.presetDraft.stagedScriptMeta.size>0)&&Nr({basePresetName:n,savedPresetName:p,stagedMeta:e.presetDraft.stagedMeta,stagedRegexMeta:e.presetDraft.stagedRegexMeta,stagedScriptMeta:e.presetDraft.stagedScriptMeta,finalPresetData:c}),e.presetTargetName=p,e.presetNewNameDirty=!1,e.justInsertedPresetIds.clear(),e.justInsertedRegexIds.clear(),e.justInsertedScriptIds.clear(),L(!0),C("success",t==="save_as"?`已保留原预设「${n}」全部设置，并另存为「${p}」`:`已保存「${p}」（原有条目开关与预设设置均完整保留）`),$()}catch(d){C("error",`保存预设失败：${d?.message||d}`)}}async function bt({fromPreset:i=!1,downloadOnly:a=!1,explicitSaveMode:s=""}={}){if(U(!1),!e.wbDraft)return;const r=e.workspaceView==="manage"?{count:0}:Ht({fromPreset:i});if(!a&&!e.wbDraft.dirty&&r.count===0){C("warning",e.workspaceView==="manage"?"当前世界书暂无改动，请先调整顺序、Order 权重或内容后再保存":"请先从左侧勾选或插入条目，或在右侧调整后再保存");return}const t=e.wbTargetName==="__NEW_BLANK__",n=s||e.wbSaveMode||"overwrite",o=t||n==="save_as",d=o?He(e.wbNewName,"缝合世界书"):e.wbTargetName;if(!t&&e.wbTargetName)try{await Ce(e.wbTargetName,{forceRefresh:!0}),Ie()}catch{}Re();const c=Q(k(e.wbDraft.data));if(a){ze(`${d}.json`,c),$();return}try{const p=e.wbTargetName;e.wbDraft.stagedMeta.size>0&&Tr({baseBookName:p,savedBookName:d,stagedMeta:e.wbDraft.stagedMeta,finalWorldData:c});const l=await as(d,c);e.wbTargetName=l,e.wbNewNameDirty=!1,e.justInsertedWbUids.clear(),U(!0),C("success",o?`已另存为新世界书「${l}」`:`已保存到世界书「${l}」（可随时在上方点「拆回」撤回）`),$()}catch(p){C("error",`保存世界书失败：${p?.message||p}`)}}async function Lr(i){const a=e.presetTargetName,s=Mt(a).find(o=>o.batchId===i);if(!s)return;const r=be(a)||e.presetDraft?.data;if(!r)return;const{nextPreset:t,removedCount:n}=wr(r,s.itemIds,s.regexIds||[],s.scriptIds||[],s.addedVarKeys||[]);try{const o=ue()===a;if(await wt(a,t,{switchActive:o}),e.loadedHostPresets.set(a,k(t)),Pr(a,i),e.presetDraft&&e.presetDraft.baseName===a){for(const c of s.itemIds||[])et(c),e.justInsertedPresetIds.delete(c);for(const c of s.regexIds||[])st(c),e.justInsertedRegexIds.delete(c);for(const c of s.scriptIds||[])at(c),e.justInsertedScriptIds.delete(c);e.presetDraft.dirty=e.presetDraft.stagedMeta.size>0||(e.presetDraft.stagedRegexMeta?.size||0)>0||(e.presetDraft.stagedScriptMeta?.size||0)>0}else L(!0);const d=(s.itemIds?.length||0)+(s.regexIds?.length||0)+(s.scriptIds?.length||0);C("success",`已从「${a}」拆回 ${n||d} 项`),$()}catch(o){C("error",`拆回失败：${o?.message||o}`)}}async function Rr(i){const a=e.wbTargetName;if(!a||a==="__NEW_BLANK__")return;const s=Ot(a).find(r=>r.batchId===i);if(s)try{const r=await Ce(a,{forceRefresh:!1})||e.wbDraft?.data,{nextWorld:t,removedCount:n}=xr(r,s.uids,i);if(await as(a,t),e.loadedHostWorldbooks.set(a,k(t)),Dr(a,i),e.wbDraft&&e.wbDraft.baseName===a){for(const o of s.uids||[])it(o),e.justInsertedWbUids.delete(Number(o));e.wbDraft.dirty=e.wbDraft.stagedMeta.size>0}else U(!0);C("success",`已从「${a}」拆回 ${n||s.uids.length} 条设定`),$()}catch(r){C("error",`拆回失败：${r?.message||r}`)}}function Ws(i){if(!i)return;const a=i.getAttribute("data-row-jump-kind"),s=String(i.value??"").trim(),r=Number(s);if(!s||!Number.isFinite(r)){$();return}const t=Math.max(1,Math.trunc(r));if(a==="preset"){const n=i.getAttribute("data-item-id");if(!n||!e.presetDraft)return;const o=E(e.presetDraft.data).filter(p=>p.inOrder),d=o.findIndex(p=>p.identifier===n),c=Math.min(Math.max(1,o.length),t);if(d<0||d+1===c){i.value=String(d>=0?d+1:1);return}Nt([n],c),e.justInsertedPresetIds=new Set([n]),e.pendingScrollToInserted=!0,$(),C("success",`已移至第 ${c} 行`);return}if(a==="wb"){const n=Number(i.getAttribute("data-uid"));if(!Number.isInteger(n)||!e.wbDraft)return;const o=e.wbDraft.uidOrder.length,d=e.wbDraft.uidOrder.indexOf(n),c=Math.min(Math.max(1,o),t);if(d<0||d+1===c){i.value=String(d>=0?d+1:1);return}Tt([n],c),e.justInsertedWbUids=new Set([n]),e.pendingScrollToInserted=!0,$(),C("success",`已移至第 ${c} 行`)}}function Cs(i){if(!i||!e.wbDraft)return;const a=Number(i.getAttribute("data-order-uid"));if(!Number.isInteger(a))return;const s=e.wbDraft.data?.entries?.[String(a)];if(!s)return;const r=String(i.value??"").trim(),t=Number(r);if(!r||!Number.isFinite(t)){i.value=String(s.order??100);return}const n=Math.trunc(t);if(Number(s.order)===n){i.value=String(n);return}vr(a,n,{resortList:!0}),e.justInsertedWbUids=new Set([a]),e.pendingScrollToInserted=!0,$(),C("info",`已将 Order 设为 ${n} 并自动按顺序归位`)}function qt(i){if(e.manageDomain==="preset"){if(L(!1),!e.presetDraft||e.manageSelectedPresetIds.size===0)return;const t=E(e.presetDraft.data).filter(d=>d.inOrder).filter(d=>e.manageSelectedPresetIds.has(d.identifier)).map(d=>d.identifier);if(t.length===0)return;const n=Nt(t,i);e.justInsertedPresetIds=new Set(n),e.pendingScrollToInserted=n.length>0,$();const o=E(e.presetDraft.data).filter(d=>d.inOrder).findIndex(d=>d.identifier===n[0])+1;C("success",`已将 ${n.length} 项批量移至第 ${o} 行起`);return}if(U(!1),!e.wbDraft||e.manageSelectedWbUids.size===0)return;const a=e.wbDraft.uidOrder.filter(t=>e.manageSelectedWbUids.has(t));if(a.length===0)return;const s=Tt(a,i);e.justInsertedWbUids=new Set(s),e.pendingScrollToInserted=s.length>0,$();const r=e.wbDraft.uidOrder.indexOf(s[0])+1;C("success",`已将 ${s.length} 条世界书批量移至第 ${r} 行起`)}function Er(i){const a=()=>{i.querySelectorAll(".is-drop-before, .is-drop-after, .is-dragging").forEach(n=>n.classList.remove("is-drop-before","is-drop-after","is-dragging"))},s=(n,o,d)=>{if(!n)return;const c=i.getBoundingClientRect(),p=Math.round(o-c.left+14),l=Math.round(d-c.top-14);n.style.transform=`translate3d(${p}px, ${l}px, 0)`},r=(n,o)=>{const d=e.pointerDrag;if(!d)return;s(d.ghostEl,n,o),i.querySelectorAll(".is-drop-before, .is-drop-after").forEach(y=>y.classList.remove("is-drop-before","is-drop-after")),d.dropTargetId=null;const c=document.elementFromPoint(n,o);if(!c)return;const p=c.closest(`[data-drag-kind="${d.kind}"]`);if(!p||d.scrollEl&&!d.scrollEl.contains(p))return;const l=d.kind==="preset"?p.getAttribute("data-target-preset-id"):Number(p.getAttribute("data-target-wb-uid"));if(d.movingSet.has(l))return;const m=p.getBoundingClientRect(),u=o>m.top+m.height/2;p.classList.toggle("is-drop-before",!u),p.classList.toggle("is-drop-after",u),d.dropTargetId=l,d.dropPos=u?"after":"before"};i.addEventListener("pointerdown",n=>{const o=n.target.closest(".st-ps-drag-handle");if(!o||n.pointerType==="mouse"&&n.button!==0)return;const d=o.closest("[data-drag-kind]");if(!d)return;const c=d.getAttribute("data-drag-kind"),p=c==="preset"?d.getAttribute("data-target-preset-id"):Number(d.getAttribute("data-target-wb-uid"));if(p===null||p===""||Number.isNaN(p))return;n.preventDefault(),n.stopPropagation(),pt();let l=[p];e.workspaceView==="manage"&&(c==="preset"&&e.manageSelectedPresetIds.has(p)&&e.manageSelectedPresetIds.size>1?l=E(e.presetDraft?.data).filter(S=>S.inOrder).filter(S=>e.manageSelectedPresetIds.has(S.identifier)).map(S=>S.identifier):c==="wb"&&e.manageSelectedWbUids.has(p)&&e.manageSelectedWbUids.size>1&&(l=(e.wbDraft?.uidOrder||[]).filter(S=>e.manageSelectedWbUids.has(S))));const m=new Set(l),u=d.closest(".st-ps-list"),y=d.querySelector(".st-ps-row-title")?.textContent?.trim()||String(p),v=document.createElement("div");v.className="st-ps-drag-ghost",v.textContent=l.length>1?`拖动已选 ${l.length} 项`:`拖动：${y.slice(0,26)}`,s(v,n.clientX,n.clientY),i.appendChild(v),i.querySelectorAll(`[data-drag-kind="${c}"]`).forEach(S=>{const g=c==="preset"?S.getAttribute("data-target-preset-id"):Number(S.getAttribute("data-target-wb-uid"));m.has(g)&&S.classList.add("is-dragging")});try{o.setPointerCapture(n.pointerId)}catch{}const h={kind:c,movingIds:l,movingSet:m,scrollEl:u,ghostEl:v,pointerId:n.pointerId,clientX:n.clientX,clientY:n.clientY,dropTargetId:null,dropPos:"before",rafId:0};e.pointerDrag=h;const f=()=>{if(e.pointerDrag===h){if(h.scrollEl){const S=h.scrollEl.getBoundingClientRect(),g=48;if(h.clientY<S.top+g){const I=Math.min(1,(S.top+g-h.clientY)/g);h.scrollEl.scrollTop-=Math.ceil(3+I*11),r(h.clientX,h.clientY)}else if(h.clientY>S.bottom-g){const I=Math.min(1,(h.clientY-(S.bottom-g))/g);h.scrollEl.scrollTop+=Math.ceil(3+I*11),r(h.clientX,h.clientY)}}h.rafId=requestAnimationFrame(f)}};h.rafId=requestAnimationFrame(f)}),i.addEventListener("pointermove",n=>{const o=e.pointerDrag;!o||n.pointerId!==o.pointerId||(n.preventDefault(),o.clientX=n.clientX,o.clientY=n.clientY,r(n.clientX,n.clientY))});const t=(n,o)=>{const d=e.pointerDrag;if(!d||n.pointerId!==d.pointerId)return;const{kind:c,movingIds:p,dropTargetId:l,dropPos:m}=d;if(pt(),a(),o&&l!==null&&l!==void 0)if(c==="preset"){const u=cr(p,l,m);u.length>0&&(e.justInsertedPresetIds=new Set(u),$())}else{const u=_r(p,l,m);u.length>0&&(e.justInsertedWbUids=new Set(u),$())}};i.addEventListener("pointerup",n=>t(n,!0)),i.addEventListener("pointercancel",n=>t(n,!1))}function Bs(i){Er(i),i.addEventListener("keydown",a=>{if(a.key!=="Enter")return;const s=a.target;if(s.hasAttribute?.("data-row-jump-kind")){a.preventDefault(),a.stopPropagation(),Ws(s),s.isConnected&&s.blur();return}if(s.hasAttribute?.("data-order-uid")){a.preventDefault(),a.stopPropagation(),Cs(s),s.isConnected&&s.blur();return}s.getAttribute?.("data-input")==="manage-batch-target-row"&&(a.preventDefault(),a.stopPropagation(),qt(Number(s.value)||1))}),i.addEventListener("focusin",a=>{const s=a.target;if(s.classList?.contains("st-ps-idx-input")||s.classList?.contains("st-ps-order-input"))try{s.select()}catch{}}),i.addEventListener("click",async a=>{if(a.target.closest(".st-ps-idx-input, .st-ps-order-input, .st-ps-order-chip, .st-ps-drag-handle")){a.stopPropagation();return}const s=a.target.closest("[data-action]");if(!s)return;const r=s.getAttribute("data-action");if(r){if(r==="set-workspace-view"){const t=s.getAttribute("data-view")==="manage"?"manage":"stitch";if(e.workspaceView!==t){t==="manage"&&(e.manageDomain=e.mode==="worldbook"||e.mode==="convert"&&e.convertDir==="preset_to_wb"?"worldbook":"preset"),e.workspaceView=t;const n=ie();n.lastWorkspaceView=t,Me(),await G({forceRefreshWorldbooks:!1}),e.presetDraft?.dirty?Ke():L(!0),e.wbDraft?.dirty?Ie():U(!0),$()}return}if(r==="set-manage-domain"){const t=s.getAttribute("data-domain")==="worldbook"?"worldbook":"preset";e.manageDomain!==t&&(e.manageDomain=t,await G({forceRefreshWorldbooks:!1}),t==="preset"?e.presetDraft?.dirty?Ke():L(!0):e.wbDraft?.dirty?Ie():U(!0),$());return}if(r==="expand-all-target-groups"){L(!1);const t=e.presetDraft?E(e.presetDraft.data).filter(o=>o.inOrder):[],n=re(t,e.presetDraft?.data);for(const o of n.entries)o.kind==="group"&&e.expandedPresetTargetGroupKeys.add(o.groupKey);$();return}if(r==="collapse-all-target-groups"){e.expandedPresetTargetGroupKeys.clear(),$();return}if(r==="toggle-manage-preset-select"){if(a.target.closest(".st-ps-row-btns, .st-ps-enable-pill, .st-ps-inline-unsew-btn"))return;const t=s.getAttribute("data-item-id");if(!t||!e.presetDraft)return;const n=E(e.presetDraft.data).filter(c=>c.inOrder),o=ct(n),d=!e.manageSelectedPresetIds.has(t);if(a.shiftKey&&e.manageLastClickedPresetId){const c=o.findIndex(l=>l.identifier===e.manageLastClickedPresetId),p=o.findIndex(l=>l.identifier===t);if(c>=0&&p>=0){const[l,m]=c<p?[c,p]:[p,c];for(let u=l;u<=m;u+=1)d?e.manageSelectedPresetIds.add(o[u].identifier):e.manageSelectedPresetIds.delete(o[u].identifier)}}else d?e.manageSelectedPresetIds.add(t):e.manageSelectedPresetIds.delete(t);e.manageLastClickedPresetId=t,$();return}if(r==="toggle-manage-check-preset-group"){a.stopPropagation();const t=s.getAttribute("data-group-key");if(!t||!e.presetDraft)return;const n=E(e.presetDraft.data).filter(p=>p.inOrder),o=ct(n),d=re(o,e.presetDraft.data).entries.find(p=>p.kind==="group"&&p.groupKey===t);if(!d)return;const c=d.items.length>0&&d.items.every(p=>e.manageSelectedPresetIds.has(p.identifier));for(const p of d.items)c?e.manageSelectedPresetIds.delete(p.identifier):e.manageSelectedPresetIds.add(p.identifier);$();return}if(r==="toggle-manage-wb-select"){if(a.target.closest(".st-ps-row-btns, .st-ps-enable-pill, .st-ps-lamp, .st-ps-inline-unsew-btn"))return;const t=Number(s.getAttribute("data-uid"));if(!Number.isInteger(t)||!e.wbDraft)return;const n=J(e.wbDraft.data,e.wbDraft.uidOrder),o=Ft(n),d=!e.manageSelectedWbUids.has(t);if(a.shiftKey&&e.manageLastClickedWbUid!==null){const c=o.findIndex(l=>l.uid===e.manageLastClickedWbUid),p=o.findIndex(l=>l.uid===t);if(c>=0&&p>=0){const[l,m]=c<p?[c,p]:[p,c];for(let u=l;u<=m;u+=1)d?e.manageSelectedWbUids.add(o[u].uid):e.manageSelectedWbUids.delete(o[u].uid)}}else d?e.manageSelectedWbUids.add(t):e.manageSelectedWbUids.delete(t);e.manageLastClickedWbUid=t,$();return}if(r==="manage-select-all-visible"){if(e.manageDomain==="preset"){L(!1);const t=e.presetDraft?E(e.presetDraft.data).filter(n=>n.inOrder):[];for(const n of ct(t))e.manageSelectedPresetIds.add(n.identifier)}else{U(!1);const t=e.wbDraft?J(e.wbDraft.data,e.wbDraft.uidOrder):[];for(const n of Ft(t))e.manageSelectedWbUids.add(n.uid)}$();return}if(r==="clear-manage-selection"){e.manageSelectedPresetIds.clear(),e.manageSelectedWbUids.clear(),$();return}if(r==="execute-manage-batch-move"){qt(Number(e.manageBatchTargetRow)||1);return}if(r==="execute-manage-batch-edge"){const t=s.getAttribute("data-edge");qt(t==="top"?1:999999);return}if(r==="execute-manage-batch-enable"){const t=s.getAttribute("data-enable")==="1";if(e.manageDomain==="preset"){const n=pr([...e.manageSelectedPresetIds],t);n>0&&(C("success",`已批量${t?"启用":"停用"} ${n} 项预设条目`),$())}else{const n=$r([...e.manageSelectedWbUids],t);n>0&&(C("success",`已批量${t?"启用":"停用"} ${n} 条世界书`),$())}return}if(r==="move-preset-item-edge"){a.stopPropagation();const t=s.getAttribute("data-item-id"),n=s.getAttribute("data-edge");t&&(Nt([t],n==="top"?1:999999),e.justInsertedPresetIds=new Set([t]),e.pendingScrollToInserted=!0,$());return}if(r==="move-wb-item-edge"){a.stopPropagation();const t=Number(s.getAttribute("data-uid")),n=s.getAttribute("data-edge");Number.isInteger(t)&&(Tt([t],n==="top"?1:999999),e.justInsertedWbUids=new Set([t]),e.pendingScrollToInserted=!0,$());return}if(r==="sort-wb-by-order"){const t=s.getAttribute("data-dir")==="desc"?"desc":"asc";Ss(t),$(),C("info",t==="asc"?"已按 Order 从小到大排列（与 AI 从上到下阅读顺序一致）":"已按 Order 从大到小排列");return}if(r==="renumber-wb-orders"){vs({start:10,step:10,direction:e.wbOrderSortDir||"asc"}),e.wbDraft&&(e.wbDraft.dirty=!0),$(),C("success","已按当前排列顺序重新编号 Order (步长 10)");return}if(r==="toggle-resource-picker"){a.stopPropagation();const t=s.getAttribute("data-side")||"source";if(e.pickerOpenFor===t){e.pickerOpenFor="",$();return}e.pickerOpenFor=t,e.pickerSearch="";const n=t==="source"?Ut():ot();e.pickerTab=n.defaultTab||"preset",$(),i.querySelector('[data-input="resource-picker-search"]')?.focus();return}if(r==="expand-all-picker-items"){e.pickerShowAll=!0,$();return}if(r==="expand-all-manage-wb-rows"){e.wbShowAllManageRows=!0,$();return}if(r==="close-resource-picker"){if(s.classList.contains("st-ps-picker-backdrop")&&a.target!==s)return;e.pickerOpenFor="",e.pickerShowAll=!1,$();return}if(r==="set-picker-tab"){e.pickerTab=s.getAttribute("data-tab")||"preset",$(),i.querySelector('[data-input="resource-picker-search"]')?.focus();return}if(r==="pick-resource-item"){const t=s.getAttribute("data-side")||"source",n=s.getAttribute("data-val")||"";await jr(t,n);return}if(r==="open-insert-pos-picker"){a.stopPropagation(),lt({mode:"checked"});return}if(r==="close-insert-pos-picker"){if(s.classList.contains("st-ps-picker-backdrop")&&a.target!==s)return;e.insertPickerOpen=!1,e.insertPickerPending=null,$();return}if(r==="confirm-insert-pos"){a.stopPropagation();const t=s.getAttribute("data-target")||"__BOTTOM__",n=s.getAttribute("data-pos")||"after";Ms(t,n);return}if(r==="toggle-picker-regex-chip"){a.stopPropagation();const t=s.getAttribute("data-regex-id");if(!t)return;e.insertPickerSelectedRegexIds.has(t)?e.insertPickerSelectedRegexIds.delete(t):e.insertPickerSelectedRegexIds.add(t),$();return}if(r==="picker-select-all-regexes"){a.stopPropagation();for(const t of ne(F()))e.insertPickerSelectedRegexIds.add(t.id);$();return}if(r==="picker-clear-all-regexes"){a.stopPropagation(),e.insertPickerSelectedRegexIds.clear(),$();return}if(r==="set-insert-macro-mode"){a.stopPropagation();const t=s.getAttribute("data-macro-mode")||"unwrap";["unwrap","bundle_chain","keep_raw"].includes(t)&&(e.insertPickerMacroMode=t,$());return}if(r==="picker-include-gate-writers"){a.stopPropagation();const t=F(),n=E(t),o=dt(),d=St(o,n,e.presetDraft?.data);if(d.suggestedEnabledWriterItems.length>0){const c=new Set(o.map(l=>l.identifier));for(const l of d.suggestedEnabledWriterItems)c.add(l.identifier);const p=n.filter(l=>!l.isPureMarker&&c.has(l.identifier)).map(l=>l.identifier);e.insertPickerPending={mode:"group",itemIds:p,groupLabel:e.insertPickerPending?.groupLabel||""},C("info",`已并入 ${d.suggestedEnabledWriterItems.length} 条关联宏变量条目`),$()}return}if(r==="toggle-picker-script-chip"){a.stopPropagation();const t=s.getAttribute("data-script-id");if(!t)return;e.insertPickerSelectedScriptIds.has(t)?e.insertPickerSelectedScriptIds.delete(t):e.insertPickerSelectedScriptIds.add(t),$();return}if(r==="picker-select-all-scripts"){a.stopPropagation();for(const t of oe(F()))e.insertPickerSelectedScriptIds.add(t.id);$();return}if(r==="picker-clear-all-scripts"){a.stopPropagation(),e.insertPickerSelectedScriptIds.clear(),$();return}if(r==="backdrop-close"){a.target===s&&!i.classList.contains("stm-embedded-stitcher")&&Gt();return}if(r==="close-workbench"){Gt();return}if(r==="switch-mode"){const t=s.getAttribute("data-mode"),n=s.getAttribute("data-dir");(t&&e.mode!==t||n&&e.convertDir!==n)&&(t&&(e.mode=t),n&&(e.convertDir=n),e.mobilePane="left",await G(),$());return}if(r==="set-convert-dir"){const t=s.getAttribute("data-dir");t&&e.convertDir!==t&&(e.convertDir=t,e.mobilePane="left",await G(),$());return}if(r==="set-mobile-pane"){e.mobilePane=s.getAttribute("data-pane")||"left",$();return}if(r==="refresh-host-lists"){if(le()&&e.loadedHostPresets.clear(),e.loadedHostWorldbooks.clear(),e.hasFetchedWorldbookListFromApi=!1,e.wbSourceType==="host"&&e.wbSourceKey&&e.hostWorldInfoModule?.worldInfoCache?.delete?.(e.wbSourceKey),e.wbTargetName&&e.wbTargetName!=="__NEW_BLANK__"&&e.hostWorldInfoModule?.worldInfoCache?.delete?.(e.wbTargetName),je(),await G({forceRefreshWorldbooks:!0}),e.presetDraft?.dirty?Ke():L(!0),e.wbDraft?.dirty?Ie():U(!0),$(),!V()&&e.wbDraft&&e.wbTargetName!=="__NEW_BLANK__"){const t=Object.keys(e.wbDraft.data?.entries||{}).length;C("success",`已同步最新数据（当前世界书「${e.wbTargetName}」共 ${t} 条）`)}else C("success","已重新同步最新预设与世界书条目");return}if(r==="open-external-json"){const t=s.getAttribute("data-expect")||"preset",n=i.querySelector("#stm_ps_hidden_file_input");n&&(n.setAttribute("data-expect",t),n.value="",n.click());return}if(r==="set-preset-source-type"){e.presetSourceType=s.getAttribute("data-src-type")||"host",e.selectedPresetItemIds.clear(),e.selectedPresetRegexIds.clear(),e.selectedPresetScriptIds.clear(),await G(),$();return}if(r==="set-wb-source-type"){e.wbSourceType=s.getAttribute("data-src-type")||"host",e.selectedWbItemUids.clear(),await G(),$();return}if(r==="set-preset-filter"){e.presetSourceFilter=s.getAttribute("data-filter")||"custom",$();return}if(r==="set-wb-filter"){e.wbSourceFilter=s.getAttribute("data-filter")||"all",$();return}if(r==="toggle-source-group-mode"){const t=ve(),n=re(t,F()),o=e.presetSourceGroupMode==="grouped"||e.presetSourceGroupMode==="auto"&&(n.hasExplicitGroup||t.length>=10);e.presetSourceGroupMode=o?"flat":"grouped",$();return}if(r==="expand-all-source-groups"){const t=re(ve(),F());for(const n of t.entries)n.kind==="group"&&e.expandedPresetSourceGroupKeys.add(n.groupKey);$();return}if(r==="collapse-all-source-groups"){e.expandedPresetSourceGroupKeys.clear(),$();return}if(r==="toggle-source-preset-group"){if(a.target.closest(".st-ps-cb")||a.target.closest(".st-ps-icon-act"))return;const t=s.getAttribute("data-group-key");if(!t)return;e.expandedPresetSourceGroupKeys.has(t)?e.expandedPresetSourceGroupKeys.delete(t):e.expandedPresetSourceGroupKeys.add(t),$();return}if(r==="toggle-check-source-group"){a.stopPropagation();const t=s.getAttribute("data-group-key");if(!t)return;const n=re(ve(),F()).entries.find(c=>c.kind==="group"&&c.groupKey===t);if(!n)return;const o=n.items.filter(c=>!c.isPureMarker),d=o.length>0&&o.every(c=>e.selectedPresetItemIds.has(c.identifier));for(const c of o)d?e.selectedPresetItemIds.delete(c.identifier):e.selectedPresetItemIds.add(c.identifier);$();return}if(r==="quick-insert-source-group"){a.stopPropagation();const t=s.getAttribute("data-group-key");if(!t)return;const n=re(ve(),F()).entries.find(d=>d.kind==="group"&&d.groupKey===t);if(!n)return;const o=n.items.filter(d=>!d.isPureMarker).map(d=>d.identifier);if(o.length===0)return;lt({mode:"group",itemIds:o,groupLabel:n.groupName});return}if(r==="toggle-target-group-mode"){L(!1);const t=e.presetDraft?E(e.presetDraft.data).filter(d=>d.inOrder):[],n=e.presetDraft?re(t,e.presetDraft.data):{hasExplicitGroup:!1},o=e.presetTargetGroupMode==="grouped"||e.presetTargetGroupMode==="auto"&&(n.hasExplicitGroup||t.length>=16);e.presetTargetGroupMode=o?"flat":"grouped",$();return}if(r==="toggle-target-preset-group"){if(a.target.closest(".st-ps-cb, .st-ps-icon-act, .st-ps-enable-pill"))return;const t=s.getAttribute("data-group-key");if(!t)return;e.expandedPresetTargetGroupKeys.has(t)?e.expandedPresetTargetGroupKeys.delete(t):e.expandedPresetTargetGroupKeys.add(t),$();return}if(r==="assign-manage-baibai-group"){if(a.stopPropagation(),L(!1),!e.presetDraft||e.manageSelectedPresetIds.size===0)return;const t=(e.presetDraft.data?.extensions?.baibaiToolkit?.presetPromptGroups?.groups||[]).map(p=>String(p?.name||"").trim()).filter(Boolean),n=t.length?`（已有分组：${t.slice(0,6).join("、")}${t.length>6?"…":""}；输入同名即归入该组）`:"（保存后与柏宝箱 ST-BaiBai-Tools 双向同步）",o=window.prompt(`请输入分组名称${n}：`,t[0]||"新建模块组"),d=String(o||"").trim();if(!d)return;const c=[...e.manageSelectedPresetIds];us(e.presetDraft.data,c,d),e.presetDraft.dirty=!0,e.presetTargetGroupMode="grouped",C("success",`已将 ${c.length} 条预设条目归入柏宝箱分组「${d}」`),$();return}if(r==="detach-manage-baibai-group"){if(a.stopPropagation(),L(!1),!e.presetDraft||e.manageSelectedPresetIds.size===0)return;const t=[...e.manageSelectedPresetIds];sr(e.presetDraft.data,t),e.presetDraft.dirty=!0,C("info",`已将 ${t.length} 条预设条目移出所属分组`),$();return}if(r==="toggle-baibai-group-enable"){a.stopPropagation(),L(!1);const t=s.getAttribute("data-group-id");if(!t||!e.presetDraft)return;const n=rr(e.presetDraft.data,t);e.presetDraft.dirty=!0,C("info",n?"已整组启用该柏宝箱分组":"已整组停用该柏宝箱分组"),$();return}if(r==="rename-baibai-group"){a.stopPropagation(),L(!1);const t=s.getAttribute("data-group-id"),n=s.getAttribute("data-group-name")||"";if(!t||!e.presetDraft)return;const o=window.prompt("重命名柏宝箱预设分组：",n),d=String(o||"").trim();if(!d||d===n)return;ar(e.presetDraft.data,t,d)&&(e.presetDraft.dirty=!0,C("success",`已将分组重命名为「${d}」`),$());return}if(r==="ungroup-baibai-group"){a.stopPropagation(),L(!1);const t=s.getAttribute("data-group-id"),n=s.getAttribute("data-group-name")||"该分组";if(!t||!e.presetDraft)return;nr(e.presetDraft.data,t),e.presetDraft.dirty=!0,C("info",`已解散分组「${n}」（组内条目均完整保留）`),$();return}if(r==="toggle-preset-preview"){a.stopPropagation();const t=s.getAttribute("data-item-id");if(!t)return;e.expandedPresetPreviewIds.has(t)?e.expandedPresetPreviewIds.delete(t):e.expandedPresetPreviewIds.add(t),$();return}if(r==="toggle-preset-regex-preview"){a.stopPropagation();const t=s.getAttribute("data-regex-id");if(!t)return;e.expandedPresetRegexPreviewIds.has(t)?e.expandedPresetRegexPreviewIds.delete(t):e.expandedPresetRegexPreviewIds.add(t),$();return}if(r==="toggle-preset-script-preview"){a.stopPropagation();const t=s.getAttribute("data-script-id");if(!t)return;e.expandedPresetScriptPreviewIds.has(t)?e.expandedPresetScriptPreviewIds.delete(t):e.expandedPresetScriptPreviewIds.add(t),$();return}if(r==="toggle-wb-preview"){a.stopPropagation();const t=Number(s.getAttribute("data-uid"));if(!Number.isInteger(t))return;e.expandedWbPreviewUids.has(t)?e.expandedWbPreviewUids.delete(t):e.expandedWbPreviewUids.add(t),$();return}if(r==="quick-insert-preset-item"){a.stopPropagation();const t=s.getAttribute("data-item-id");if(!t)return;lt({mode:"single",itemId:t});return}if(r==="quick-insert-preset-regex"){a.stopPropagation();const t=s.getAttribute("data-regex-id");if(!t)return;const n=ne(F()).find(c=>c.id===t);if(!n)return;const o=fe()||"外部预设",d=tt([n],{sourceName:o,sourceKind:"preset_regex"});e.selectedPresetRegexIds.delete(t),e.justInsertedPresetIds.clear(),e.justInsertedScriptIds.clear(),e.justInsertedRegexIds=new Set(d),e.mobilePane="right",e.pendingScrollToInserted=d.length>0,$(),C("success",`已将预设正则「${n.scriptName}」放进 B`);return}if(r==="quick-insert-preset-script"){a.stopPropagation();const t=s.getAttribute("data-script-id");if(!t)return;const n=F(),o=oe(n).find(p=>p.id===t);if(!o)return;const d=fe()||"外部预设",c=rt([o],{sourceName:d,sourceKind:"preset_script",sourceVariables:Be(n),syncVariables:e.insertPickerSyncScriptVars});e.selectedPresetScriptIds.delete(t),e.justInsertedPresetIds.clear(),e.justInsertedRegexIds.clear(),e.justInsertedScriptIds=new Set(c),e.mobilePane="right",e.pendingScrollToInserted=c.length>0,$(),C("success",`已将预设脚本「${o.name}」放进 B`);return}if(r==="quick-insert-wb-item"){a.stopPropagation();const t=Number(s.getAttribute("data-uid"));if(!Number.isInteger(t))return;lt({mode:"single",uid:t});return}if(r==="toggle-preset-regex"){if(a.target.closest(".st-ps-row-btns"))return;const t=s.getAttribute("data-regex-id");if(!t)return;e.selectedPresetRegexIds.has(t)?e.selectedPresetRegexIds.delete(t):e.selectedPresetRegexIds.add(t),$();return}if(r==="select-all-visible-preset-regex"){for(const t of Kt())e.selectedPresetRegexIds.add(t.id);$();return}if(r==="toggle-preset-script"){if(a.target.closest(".st-ps-row-btns"))return;const t=s.getAttribute("data-script-id");if(!t)return;e.selectedPresetScriptIds.has(t)?e.selectedPresetScriptIds.delete(t):e.selectedPresetScriptIds.add(t),$();return}if(r==="select-all-visible-preset-script"){for(const t of Lt())e.selectedPresetScriptIds.add(t.id);$();return}if(r==="toggle-preset-item"){if(a.target.closest(".st-ps-row-btns"))return;const t=s.getAttribute("data-item-id");if(!t)return;const n=ve().filter(d=>!d.isPureMarker),o=!e.selectedPresetItemIds.has(t);if(a.shiftKey&&e.lastClickedPresetItemId){const d=n.findIndex(p=>p.identifier===e.lastClickedPresetItemId),c=n.findIndex(p=>p.identifier===t);if(d>=0&&c>=0){const[p,l]=d<c?[d,c]:[c,d];for(let m=p;m<=l;m+=1)o?e.selectedPresetItemIds.add(n[m].identifier):e.selectedPresetItemIds.delete(n[m].identifier)}}else o?e.selectedPresetItemIds.add(t):e.selectedPresetItemIds.delete(t);e.lastClickedPresetItemId=t,$();return}if(r==="toggle-wb-item"){if(a.target.closest(".st-ps-row-btns"))return;const t=Number(s.getAttribute("data-uid"));if(!Number.isInteger(t))return;const n=Rt(),o=!e.selectedWbItemUids.has(t);if(a.shiftKey&&e.lastClickedWbUid!==null){const d=n.findIndex(p=>p.uid===e.lastClickedWbUid),c=n.findIndex(p=>p.uid===t);if(d>=0&&c>=0){const[p,l]=d<c?[d,c]:[c,d];for(let m=p;m<=l;m+=1)o?e.selectedWbItemUids.add(n[m].uid):e.selectedWbItemUids.delete(n[m].uid)}}else o?e.selectedWbItemUids.add(t):e.selectedWbItemUids.delete(t);e.lastClickedWbUid=t,$();return}if(r==="select-all-visible-preset"){for(const t of ve())t.isPureMarker||e.selectedPresetItemIds.add(t.identifier);if(V()){for(const t of Kt())e.selectedPresetRegexIds.add(t.id);if(e.presetSourceFilter==="script_only")for(const t of Lt())e.selectedPresetScriptIds.add(t.id)}$();return}if(r==="clear-selected-preset"){e.selectedPresetItemIds.clear(),e.selectedPresetRegexIds.clear(),e.selectedPresetScriptIds.clear(),$();return}if(r==="select-all-visible-wb"){for(const t of Rt())e.selectedWbItemUids.add(t.uid);$();return}if(r==="clear-selected-wb"){e.selectedWbItemUids.clear(),$();return}if(r==="select-preset-anchor-row"){if(a.target.closest(".st-ps-row-btns")||a.target.closest(".st-ps-cb")||a.target.closest(".st-ps-inline-unsew-btn"))return;const t=s.getAttribute("data-item-id");t&&(e.presetAnchorTargetId===t?e.presetAnchorPos=e.presetAnchorPos==="before"?"after":"before":e.presetAnchorTargetId=t,$());return}if(r==="set-preset-anchor-exact"){a.stopPropagation();const t=s.getAttribute("data-item-id"),n=s.getAttribute("data-pos")||"before";t&&(e.presetAnchorTargetId=t,e.presetAnchorPos=n,$());return}if(r==="set-preset-anchor-pos"){e.presetAnchorPos=s.getAttribute("data-pos")||"before",$();return}if(r==="select-wb-anchor-row"){if(a.target.closest(".st-ps-row-btns")||a.target.closest(".st-ps-cb")||a.target.closest(".st-ps-lamp")||a.target.closest(".st-ps-inline-unsew-btn"))return;const t=Number(s.getAttribute("data-uid"));Number.isInteger(t)&&(Number(e.wbAnchorTargetUid)===t?e.wbAnchorPos=e.wbAnchorPos==="before"?"after":"before":e.wbAnchorTargetUid=t,$());return}if(r==="set-wb-anchor-exact"){a.stopPropagation();const t=Number(s.getAttribute("data-uid")),n=s.getAttribute("data-pos")||"after";Number.isInteger(t)&&(e.wbAnchorTargetUid=t,e.wbAnchorPos=n,$());return}if(r==="set-wb-anchor-pos"){e.wbAnchorPos=s.getAttribute("data-pos")||"after",$();return}if(r==="stage-preset-into-preset"){zt({fromWorldbook:!1})>0&&$();return}if(r==="stage-wb-into-preset"){zt({fromWorldbook:!0})>0&&$();return}if(r==="stage-wb-into-wb"){Ht({fromPreset:!1}),$();return}if(r==="stage-preset-into-wb"){Ht({fromPreset:!0}),$();return}if(r==="unwrap-draft-preset-setvar"){a.stopPropagation();const t=s.getAttribute("data-item-id"),n=e.presetDraft?.data?.prompts?.find(o=>o.identifier===t);if(n){const o=ds(n.content);o!==n.content&&(n.content=o,e.presetDraft.dirty=!0,C("success",`已剥去「${n.name||t}」的 setvar 变量壳，转为直出提示词`),$())}return}if(r==="move-draft-preset-item"){a.stopPropagation(),lr(s.getAttribute("data-item-id"),s.getAttribute("data-dir")),$();return}if(r==="toggle-target-preset-enable"){a.stopPropagation(),ur(s.getAttribute("data-item-id")),$();return}if(r==="toggle-target-preset-expand"){a.stopPropagation();const t=s.getAttribute("data-item-id");e.expandedTargetPresetIds.has(t)?e.expandedTargetPresetIds.delete(t):e.expandedTargetPresetIds.add(t),$();return}if(r==="delete-draft-preset-item"){a.stopPropagation();const t=s.getAttribute("data-item-id"),n=e.presetDraft?.stagedMeta?.get(t);et(t),e.justInsertedPresetIds.delete(t),e.presetDraft&&(e.presetDraft.dirty=e.presetDraft.stagedMeta.size>0||(e.presetDraft.stagedRegexMeta?.size||0)>0||(e.presetDraft.stagedScriptMeta?.size||0)>0||e.presetDraft.dirty),n&&C("info",`已从 B 拆回「${n.name||t}」`),$();return}if(r==="move-draft-preset-regex"){a.stopPropagation(),br(s.getAttribute("data-regex-id"),s.getAttribute("data-dir")),$();return}if(r==="toggle-target-regex-enable"){a.stopPropagation(),gr(s.getAttribute("data-regex-id")),$();return}if(r==="toggle-target-regex-expand"){if(a.target.closest(".st-ps-cb")||a.target.closest(".st-ps-inline-unsew-btn")||a.target.closest(".st-ps-row-btns")&&!s.classList.contains("st-ps-icon-act"))return;a.stopPropagation();const t=s.getAttribute("data-regex-id");if(!t)return;e.expandedTargetRegexIds.has(t)?e.expandedTargetRegexIds.delete(t):e.expandedTargetRegexIds.add(t),$();return}if(r==="delete-draft-preset-regex"){a.stopPropagation();const t=s.getAttribute("data-regex-id"),n=e.presetDraft?.stagedRegexMeta?.get(t);st(t),n&&C("info",`已从 B 拆回预设正则「${n.name||t}」`),$();return}if(r==="move-draft-preset-script"){a.stopPropagation(),mr(s.getAttribute("data-script-id"),s.getAttribute("data-dir")),$();return}if(r==="toggle-target-script-enable"){a.stopPropagation(),hr(s.getAttribute("data-script-id")),$();return}if(r==="toggle-target-script-expand"){if(a.target.closest(".st-ps-cb")||a.target.closest(".st-ps-inline-unsew-btn")||a.target.closest(".st-ps-row-btns")&&!s.classList.contains("st-ps-icon-act"))return;a.stopPropagation();const t=s.getAttribute("data-script-id");if(!t)return;e.expandedTargetScriptIds.has(t)?e.expandedTargetScriptIds.delete(t):e.expandedTargetScriptIds.add(t),$();return}if(r==="delete-draft-preset-script"){a.stopPropagation();const t=s.getAttribute("data-script-id"),n=e.presetDraft?.stagedScriptMeta?.get(t);at(t),n&&C("info",`已从 B 拆回预设脚本「${n.name||t}」`),$();return}if(r==="unstitch-all-staged-preset"){a.stopPropagation();const t=[...e.presetDraft?.stagedMeta?.keys()||[]],n=[...e.presetDraft?.stagedRegexMeta?.keys()||[]],o=[...e.presetDraft?.stagedScriptMeta?.keys()||[]];for(const d of t)et(d),e.justInsertedPresetIds.delete(d);for(const d of n)st(d),e.justInsertedRegexIds.delete(d);for(const d of o)at(d),e.justInsertedScriptIds.delete(d);e.presetDraft&&(e.presetDraft.dirty=!1),C("success",`已全部拆回本次新放入的 ${t.length+n.length+o.length} 项`),$();return}if(r==="unstitch-staged-preset-source"){a.stopPropagation();const t=s.getAttribute("data-source-name")||"",n=[],o=[],d=[];for(const[c,p]of e.presetDraft?.stagedMeta?.entries()||[])String(p?.sourceName||"")===t&&n.push(c);for(const[c,p]of e.presetDraft?.stagedRegexMeta?.entries()||[])String(p?.sourceName||"")===t&&o.push(c);for(const[c,p]of e.presetDraft?.stagedScriptMeta?.entries()||[])String(p?.sourceName||"")===t&&d.push(c);for(const c of n)et(c),e.justInsertedPresetIds.delete(c);for(const c of o)st(c),e.justInsertedRegexIds.delete(c);for(const c of d)at(c),e.justInsertedScriptIds.delete(c);e.presetDraft&&(e.presetDraft.dirty=e.presetDraft.stagedMeta.size>0||(e.presetDraft.stagedRegexMeta?.size||0)>0||(e.presetDraft.stagedScriptMeta?.size||0)>0),C("success",`已从 B 拆回来自「${t}」的 ${n.length+o.length+d.length} 项`),$();return}if(r==="reset-preset-draft"){e.justInsertedPresetIds.clear(),e.justInsertedRegexIds.clear(),e.justInsertedScriptIds.clear(),L(!0),$();return}if(r==="move-draft-wb-item"){a.stopPropagation(),Sr(s.getAttribute("data-uid"),s.getAttribute("data-dir")),$();return}if(r==="toggle-target-wb-enable"){a.stopPropagation();const t=Number(s.getAttribute("data-uid")),n=e.wbDraft?.data?.entries?.[String(t)];n&&(n.disable=!n.disable,e.wbDraft.dirty=!0,$());return}if(r==="toggle-target-wb-lamp"){a.stopPropagation();const t=Number(s.getAttribute("data-uid")),n=e.wbDraft?.data?.entries?.[String(t)];n&&(n.constant=!n.constant,e.wbDraft.dirty=!0,$());return}if(r==="toggle-target-wb-expand"){a.stopPropagation();const t=Number(s.getAttribute("data-uid"));e.expandedTargetWbUids.has(t)?e.expandedTargetWbUids.delete(t):e.expandedTargetWbUids.add(t),$();return}if(r==="delete-draft-wb-item"){a.stopPropagation();const t=Number(s.getAttribute("data-uid")),n=e.wbDraft?.stagedMeta?.get(t);it(t),e.justInsertedWbUids.delete(t),n&&C("info",`已从 B 拆回「${n.name||`#${t}`}」`),$();return}if(r==="unstitch-all-staged-wb"){a.stopPropagation();const t=[...e.wbDraft?.stagedMeta?.keys()||[]];for(const n of t)it(n),e.justInsertedWbUids.delete(Number(n));e.wbDraft&&(e.wbDraft.dirty=!1),C("success",`已全部拆回本次新放入的 ${t.length} 条设定`),$();return}if(r==="unstitch-staged-wb-source"){a.stopPropagation();const t=s.getAttribute("data-source-name")||"",n=[];for(const[o,d]of e.wbDraft?.stagedMeta?.entries()||[])String(d?.sourceName||"")===t&&n.push(Number(o));for(const o of n)it(o),e.justInsertedWbUids.delete(Number(o));e.wbDraft&&(e.wbDraft.dirty=e.wbDraft.stagedMeta.size>0),C("success",`已从 B 拆回来自「${t}」的 ${n.length} 条设定`),$();return}if(r==="reset-wb-draft"){e.justInsertedWbUids.clear(),U(!0),$();return}if(r==="toggle-preset-history-drawer"){e.presetShowHistoryDrawer=!e.presetShowHistoryDrawer,$();return}if(r==="toggle-wb-history-drawer"){e.wbShowHistoryDrawer=!e.wbShowHistoryDrawer,$();return}if(r==="set-preset-save-mode"){e.presetSaveMode=s.getAttribute("data-save-mode")||"save_as",$();return}if(r==="set-wb-save-mode"){e.wbSaveMode=s.getAttribute("data-save-mode")||"save_as",$();return}if(r==="backup-base-preset"){const t=be(e.presetTargetName);t&&ze(`${e.presetTargetName}_备份.json`,t);return}if(r==="backup-base-wb"){if(e.wbTargetName&&e.wbTargetName!=="__NEW_BLANK__"){const t=await Ce(e.wbTargetName);ze(`${e.wbTargetName}_备份.json`,t)}return}if(r==="execute-preset-stitch"){const t=s.getAttribute("data-save-mode")||"";await ut({fromWorldbook:!1,downloadOnly:!1,explicitSaveMode:t});return}if(r==="download-stitched-preset"){await ut({fromWorldbook:!1,downloadOnly:!0});return}if(r==="execute-wb-to-preset"){const t=s.getAttribute("data-save-mode")||"";await ut({fromWorldbook:!0,downloadOnly:!1,explicitSaveMode:t});return}if(r==="download-wb-to-preset"){await ut({fromWorldbook:!0,downloadOnly:!0});return}if(r==="execute-wb-stitch"){const t=s.getAttribute("data-save-mode")||"";await bt({fromPreset:!1,downloadOnly:!1,explicitSaveMode:t});return}if(r==="download-stitched-wb"){await bt({fromPreset:!1,downloadOnly:!0});return}if(r==="execute-preset-to-wb"){const t=s.getAttribute("data-save-mode")||"";await bt({fromPreset:!0,downloadOnly:!1,explicitSaveMode:t});return}if(r==="download-preset-to-wb"){await bt({fromPreset:!0,downloadOnly:!0});return}if(r==="unstitch-preset-batch"){const t=s.getAttribute("data-batch-id");t&&await Lr(t);return}if(r==="unstitch-wb-batch"){const t=s.getAttribute("data-batch-id");t&&await Rr(t);return}if(r==="perform-self-update"){await Mr();return}r==="dismiss-update-banner"&&(e.updateDismissedThisSession=!0,$())}}),i.addEventListener("change",async a=>{const s=a.target;if(s.id==="stm_ps_hidden_file_input"){const t=s.getAttribute("data-expect")||"preset";await Kr(s.files,t);return}if(s.hasAttribute?.("data-row-jump-kind")){Ws(s);return}if(s.hasAttribute?.("data-order-uid")){Cs(s);return}const r=s.getAttribute("data-change");if(r){if(r==="manage-preset-filter"){e.managePresetFilter=s.value||"all_ordered",$();return}if(r==="manage-wb-filter"){e.manageWbFilter=s.value||"all",$();return}if(r==="toggle-wb-auto-sync-order"){e.wbAutoSyncOrderOnMove=!!s.checked,$();return}if(r==="unified-any-source-select"){const t=String(s.value||""),n=V()?"preset":"worldbook";t.startsWith("preset_ext::")?(e.presetSourceType="external",e.presetSourceKey=t.slice(12),e.selectedPresetItemIds.clear(),e.selectedPresetRegexIds.clear(),e.selectedPresetScriptIds.clear(),Y("preset",n)):t.startsWith("preset_host::")?(e.presetSourceType="host",e.presetSourceKey=t.slice(13),e.selectedPresetItemIds.clear(),e.selectedPresetRegexIds.clear(),e.selectedPresetScriptIds.clear(),Y("preset",n)):t.startsWith("wb_ext::")?(e.wbSourceType="external",e.wbSourceKey=t.slice(8),e.selectedWbItemUids.clear(),Y("worldbook",n)):t.startsWith("wb_host::")&&(e.wbSourceType="host",e.wbSourceKey=t.slice(9),e.selectedWbItemUids.clear(),Y("worldbook",n)),await G(),$()}else if(r==="unified-any-target-select"){const t=String(s.value||""),n=se()?"preset":"worldbook";t.startsWith("preset_target::")?(e.presetTargetName=t.slice(15),e.presetNewNameDirty=!1,Y(n,"preset"),await G(),L(!0)):t.startsWith("wb_target::")&&(e.wbTargetName=t.slice(11),e.wbNewNameDirty=!1,e.wbTargetName==="__NEW_BLANK__"&&(e.wbSaveMode="save_as"),Y(n,"worldbook"),await G(),U(!0)),$()}else if(r==="unified-preset-source-select"){const t=String(s.value||"");t.startsWith("ext::")?(e.presetSourceType="external",e.presetSourceKey=t.slice(5)):t.startsWith("host::")?(e.presetSourceType="host",e.presetSourceKey=t.slice(6)):e.presetSourceKey=t,e.selectedPresetItemIds.clear(),e.selectedPresetRegexIds.clear(),e.selectedPresetScriptIds.clear(),await G(),$()}else if(r==="unified-wb-source-select"){const t=String(s.value||"");t.startsWith("ext::")?(e.wbSourceType="external",e.wbSourceKey=t.slice(5)):t.startsWith("host::")?(e.wbSourceType="host",e.wbSourceKey=t.slice(6)):e.wbSourceKey=t,e.selectedWbItemUids.clear(),await G(),$()}else if(r==="preset-filter-select")e.presetSourceFilter=s.value||"custom",$();else if(r==="wb-filter-select")e.wbSourceFilter=s.value||"all",$();else if(r==="preset-save-mode-select")e.presetSaveMode=s.value||"save_as",$();else if(r==="wb-save-mode-select")e.wbSaveMode=s.value||"save_as",$();else if(r==="preset-source-select")e.presetSourceKey=s.value,e.selectedPresetItemIds.clear(),e.selectedPresetRegexIds.clear(),e.selectedPresetScriptIds.clear(),await G(),$();else if(r==="wb-source-select")e.wbSourceKey=s.value,e.selectedWbItemUids.clear(),await G(),$();else if(r==="preset-target-select")e.presetTargetName=s.value,e.presetNewNameDirty=!1,await G(),L(!0),$();else if(r==="preset-anchor-target-select")e.presetAnchorTargetId=s.value,$();else if(r==="preset-switch-active")e.presetSwitchActiveAfterSave=!!s.checked;else if(r==="preset-add-prefix")e.presetAddSourcePrefix=!!s.checked;else if(r==="wb-target-select")e.wbTargetName=s.value,e.wbNewNameDirty=!1,e.wbTargetName==="__NEW_BLANK__"&&(e.wbSaveMode="save_as"),await G(),U(!0),$();else if(r==="wb-anchor-target-select"){const t=s.value;e.wbAnchorTargetUid=t==="__TOP__"||t==="__BOTTOM__"?t:Number(t),$()}else if(r==="wb-conflict-strategy")e.wbConflictStrategy=s.value;else if(r==="wb-add-prefix")e.wbAddSourcePrefix=!!s.checked;else if(r==="conv-to-wb-trigger")e.convToWbTriggerMode=s.value,$();else if(r==="conv-to-wb-pos")e.convToWbPositionMode=s.value,$();else if(r==="conv-to-preset-pos-mode")e.convToPresetPositionMode=s.value,$();else if(r==="edit-draft-preset-role"){const t=s.getAttribute("data-item-id"),n=e.presetDraft?.data?.prompts?.find(o=>o.identifier===t);n&&(n.role=s.value,e.presetDraft.dirty=!0,$())}else if(r==="edit-draft-preset-injpos"){const t=s.getAttribute("data-item-id"),n=e.presetDraft?.data?.prompts?.find(o=>o.identifier===t);n&&(n.injection_position=Number(s.value),e.presetDraft.dirty=!0,$())}else if(r==="toggle-insert-picker-include-regexes")e.insertPickerIncludeMatchedRegexes=!!s.checked;else if(r==="toggle-insert-picker-sync-groups")e.insertPickerSyncPromptGroups=!!s.checked;else if(r==="toggle-insert-picker-sync-script-vars")e.insertPickerSyncScriptVars=!!s.checked;else if(r==="edit-draft-wb-pos"){const t=Number(s.getAttribute("data-uid")),n=e.wbDraft?.data?.entries?.[String(t)];n&&(n.position=Number(s.value),e.wbDraft.dirty=!0,$())}}}),i.addEventListener("input",a=>{const s=a.target,r=s.getAttribute("data-input");if(r){if(r==="manage-search"){const t=s.selectionStart;e.manageSearch=s.value,$();const n=i.querySelector('[data-input="manage-search"]');if(n){n.focus();try{n.setSelectionRange(t,t)}catch{}}return}if(r==="manage-batch-target-row"){e.manageBatchTargetRow=s.value;return}if(r==="edit-draft-wb-outlet"){const t=Number(s.getAttribute("data-uid")),n=e.wbDraft?.data?.entries?.[String(t)];n&&(n.outletName=s.value,(!n.extensions||typeof n.extensions!="object")&&(n.extensions={}),n.extensions.outlet_name=s.value,e.wbDraft.dirty=!0);return}if(r==="resource-picker-search"){const t=s.selectionStart;e.pickerSearch=s.value,$();const n=i.querySelector('[data-input="resource-picker-search"]');if(n){n.focus();try{n.setSelectionRange(t,t)}catch{}}return}if(r==="insert-pos-picker-search"){const t=s.selectionStart;e.insertPickerSearch=s.value,$();const n=i.querySelector('[data-input="insert-pos-picker-search"]');if(n){n.focus();try{n.setSelectionRange(t,t)}catch{}}return}if(r==="preset-source-search"){const t=s.selectionStart;e.presetSourceSearch=s.value,$();const n=i.querySelector('[data-input="preset-source-search"]');if(n){n.focus();try{n.setSelectionRange(t,t)}catch{}}}else if(r==="wb-source-search"){const t=s.selectionStart;e.wbSourceSearch=s.value,$();const n=i.querySelector('[data-input="wb-source-search"]');if(n){n.focus();try{n.setSelectionRange(t,t)}catch{}}}else if(r==="preset-new-name")e.presetNewName=s.value,e.presetNewNameDirty=!0;else if(r==="wb-new-name")e.wbNewName=s.value,e.wbNewNameDirty=!0;else if(r==="conv-to-wb-key")e.convToWbDefaultKey=s.value;else if(r==="conv-to-wb-depth")e.convToWbDepth=Math.max(0,Number(s.value)||0);else if(r==="conv-to-preset-depth")e.convToPresetDepth=Math.max(0,Number(s.value)||0);else if(r==="edit-draft-preset-name"){const t=s.getAttribute("data-item-id"),n=e.presetDraft?.data?.prompts?.find(o=>o.identifier===t);n&&(n.name=s.value,e.presetDraft.dirty=!0)}else if(r==="edit-draft-preset-depth"){const t=s.getAttribute("data-item-id"),n=e.presetDraft?.data?.prompts?.find(o=>o.identifier===t);n&&(n.injection_depth=Math.max(0,Number(s.value)||0),e.presetDraft.dirty=!0)}else if(r==="edit-draft-preset-content"){const t=s.getAttribute("data-item-id"),n=e.presetDraft?.data?.prompts?.find(o=>o.identifier===t);n&&(n.content=s.value,e.presetDraft.dirty=!0)}else if(r==="edit-draft-regex-name"){const t=s.getAttribute("data-regex-id"),n=e.presetDraft?.data?.extensions?.regex_scripts?.find(o=>String(o?.id||"")===t);n&&(n.scriptName=s.value,e.presetDraft.dirty=!0)}else if(r==="edit-draft-regex-find"){const t=s.getAttribute("data-regex-id"),n=e.presetDraft?.data?.extensions?.regex_scripts?.find(o=>String(o?.id||"")===t);n&&(n.findRegex=s.value,e.presetDraft.dirty=!0)}else if(r==="edit-draft-regex-replace"){const t=s.getAttribute("data-regex-id"),n=e.presetDraft?.data?.extensions?.regex_scripts?.find(o=>String(o?.id||"")===t);n&&(n.replaceString=s.value,e.presetDraft.dirty=!0)}else if(r==="edit-draft-script-name"){const t=s.getAttribute("data-script-id");t&&hs(t,"name",s.value)}else if(r==="edit-draft-script-content"){const t=s.getAttribute("data-script-id");t&&hs(t,"content",s.value)}else if(r==="edit-draft-wb-comment"){const t=Number(s.getAttribute("data-uid")),n=e.wbDraft?.data?.entries?.[String(t)];n&&(n.comment=s.value,e.wbDraft.dirty=!0)}else if(r==="edit-draft-wb-keys"){const t=Number(s.getAttribute("data-uid")),n=e.wbDraft?.data?.entries?.[String(t)];n&&(n.key=nt(s.value),e.wbDraft.dirty=!0)}else if(r==="edit-draft-wb-depth"){const t=Number(s.getAttribute("data-uid")),n=e.wbDraft?.data?.entries?.[String(t)];n&&(n.depth=Math.max(0,Number(s.value)||0),e.wbDraft.dirty=!0)}else if(r==="edit-draft-wb-content"){const t=Number(s.getAttribute("data-uid")),n=e.wbDraft?.data?.entries?.[String(t)];n&&(n.content=s.value,e.wbDraft.dirty=!0)}}})}function Ks(){const i=document.getElementById("st_ps_settings_update_banner");if(i){i.hidden=!0,i.innerHTML="";return}}async function Ur(){}function Fr(){try{const i=Z(),a=i.SlashCommandParser,s=i.SlashCommand;if(!a?.addCommandObject||!s?.fromProps||a.commands?.stitcher)return;a.addCommandObject(s.fromProps({name:"stitcher",callback:async(r,t)=>{const n=String(t||"").trim().toLowerCase();return n==="manage"||n==="sort"||n==="order"?await xe("manage"):n==="manage_wb"?await xe("manage_wb"):n==="wb"||n==="worldbook"?await xe("worldbook"):n==="convert"?await xe("convert"):await xe("preset"),""},helpString:"打开预设与世界书缝合/排序管理（参数：manage / preset / worldbook / convert）"}))}catch{}}async function Jt(){if(e.initialized)return;e.initialized=!0,Ys()&&await Xs(),ie(),await es(),Fr();const i=Z(),a=i.eventSource,s=i.event_types||{};if(a?.on&&s.APP_READY){const n=()=>{Ur()};a.on(s.APP_READY,n),e.disposers.push(()=>a.removeListener?.(s.APP_READY,n))}const r=s.OAI_PRESET_CHANGED_AFTER||"oai_preset_changed_after";if(a?.on&&r){const n=()=>{if(!e.modalOpen&&(e.loadedHostPresets.clear(),!e.presetDraft?.dirty)){const o=ue();o&&(e.presetTargetName=o,e.presetNewNameDirty=!1),e.presetDraft=null}};a.on(r,n),e.disposers.push(()=>a.removeListener?.(r,n))}const t=s.WORLDINFO_UPDATED||"worldinfo_updated";if(a?.on&&t){const n=(o,d)=>{const c=String(o||"").trim().replace(/\.json$/i,"");c&&(d&&typeof d=="object"?e.loadedHostWorldbooks.set(c,Q(k(d))):e.loadedHostWorldbooks.delete(c),e.wbDraft&&e.wbDraft.baseName===c&&(e.wbDraft.dirty?Ie():U(!0)),e.modalOpen&&$())};a.on(t,n),e.disposers.push(()=>a.removeListener?.(t,n))}}function Gr(){document.readyState==="loading"?document.addEventListener("DOMContentLoaded",()=>Jt(),{once:!0}):setTimeout(()=>Jt(),0)}function Ls(){e.initialized=!1;for(const i of e.disposers.splice(0))try{i()}catch{}Gt(),document.getElementById("stm_ps_confirm_dialog")?.remove(),document.getElementById("stm_ps_workbench_modal")?.remove(),document.getElementById("st_ps_topbar_holder")?.remove(),document.getElementById("st_ps_wand_menu_item")?.remove(),document.getElementById("st_ps_settings_panel")?.remove()}function Vr(){Ls()}async function Yt(){e.initialized||await Jt()}async function zr(i,a="manage_preset"){await Yt();let s=document.getElementById("stm_ps_workbench_modal");s?s.classList.add("stm-embedded-stitcher"):(s=document.createElement("div"),s.id="stm_ps_workbench_modal",s.className="st-ps-modal-root stm-embedded-stitcher",Bs(s)),s.parentElement!==i&&(i.innerHTML="",i.appendChild(s)),await xe(a)}function Hr(){pt(),e.modalOpen=!1;const i=document.getElementById("stm_ps_workbench_modal");i&&i.classList.contains("stm-embedded-stitcher")&&(i.hidden=!0,i.innerHTML="",i.remove())}async function qr(i="preset"){await Yt();const a=document.getElementById("stm_ps_workbench_modal");a&&a.classList.contains("stm-embedded-stitcher")&&(a.classList.remove("stm-embedded-stitcher"),document.body.appendChild(a)),await xe(i)}export{Yt as ensureBundledStitcherInitialized,zr as mountInlineStitcher,Gr as onActivate,Vr as onClean,Ls as onDisable,qr as openStandaloneStitcherModal,Hr as unmountInlineStitcher};
//# sourceMappingURL=chunk-stitcher-CaEDHF0t.js.map
