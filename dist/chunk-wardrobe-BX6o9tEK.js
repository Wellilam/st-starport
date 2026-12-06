const Y="st-persona-wardrobe",Ve="third-party/st-persona-wardrobe",Ea="1.8.0",ke="st_pw_last_update_check_ts",Zt="st_pw_update_available_cache",Ta=new Set(["现代都市","西幻奇幻","赛博科幻","古风仙侠","无限流/规则","古风","现代","西幻","科幻","无限流"]),Je=Object.freeze({enabled:!0,enhanceNativePersonaPanel:!0,takeoverChatPersonaSelector:!0,showTopbarButton:!1,showWandButton:!0,autoSwitchOnCharacterChat:!0,autoGroupSameName:!1,excludedAutoSameNames:[],autoCheckUpdate:!0,scanDepth:5,sortBy:"default",viewMode:"standard",collapsedSections:[],collapsedRightBlocks:[],groups:[],profiles:{},avatarUrlCache:{}}),Ae=6,o={initialized:!1,disposers:[],activeFilter:"all",collapsedSections:new Set,hydratedCollapsedFromSettings:!1,showLeftMoreTools:!1,expandedBoundCharsForAvatar:new Set,popupObserver:null,pendingNewChatPersonaChoice:null,lastLukerPromptedChatKey:"",batchAssignTarget:null,searchQuery:"",selectedAvatarId:null,multiSelectMode:!1,multiSelectedIds:new Set,lastMultiClickedAvatarId:"",expandedTraitIdx:null,showStatsDetail:!1,isScanningHistory:!1,scanProgressText:"",hasCompletedAutoStatsScan:!1,autoStatsScanTimerId:null,cachedHostCharacters:[],lastUserInteractionAt:Date.now(),useRawNativeLeftList:!1,diskAvatarSet:null,diskAvatarFetched:!1,personaThumbnailUnsupported:!1,avatarCacheBust:new Map,resolvedExternalAvatars:new Map,whitePlaceholderIds:new Set,isHarvestingAvatars:!1,hasCompletedFullHarvestThisSession:!1,harvestTimerId:null,avatarCacheSaveTimer:null,_probeCanvas:null,lastLeftRenderedHtml:"",lastRightRenderedHtml:"",lastModalRenderedHtml:"",savedInlineListScrollTop:0,savedModalListScrollTop:0,savedModalDetailScrollTop:0,lastUsageDirty:!1,lastExcludedOrphanCount:0,lastMergedDuplicateCount:0,worldbookCache:new Map,lastPromptInjectedSummary:[],minimizedReturnPill:null,updateAvailable:!1,updateDismissedThisSession:!1,updateScopeGlobal:!1,isCheckingUpdate:!1,isUpdatingExtension:!1,updateCheckTimerId:null,hasShownAutoUpdateToast:!1,hostPersonasModule:null,hostWorldInfoModule:null,hostPopupModule:null};function Ce(){return!!(globalThis.__TAURITAVERN__||globalThis.__TAURITAVERN_MAIN_READY__||globalThis.__TAURI_RUNNING__||globalThis.__TAURI__)}async function Qe(){const t=globalThis.__TAURITAVERN__?.ready??globalThis.__TAURITAVERN_MAIN_READY__;if(t&&typeof t.then=="function")try{await Promise.race([t,new Promise(e=>setTimeout(e,8e3))])}catch(e){console.warn(`[${Y}] 等待 TauriTavern 就绪返回告警:`,e)}}function M(){o.lastLeftRenderedHtml="",o.lastRightRenderedHtml="",o.lastModalRenderedHtml=""}async function bt(){try{const t=z(),e=typeof t.getRequestHeaders=="function"?{...t.getRequestHeaders({omitContentType:!0})}:{};delete e["Content-Type"],delete e["content-type"];const a=await fetch("/api/avatars/get",{method:"POST",headers:e});if(a.ok){const i=await a.json();if(Array.isArray(i))return o.diskAvatarSet=new Set(i.map(n=>String(n||"").trim()).filter(Boolean)),o.diskAvatarFetched=!0,o.diskAvatarSet}}catch(t){console.warn(`[${Y}] 读取 /api/avatars/get 跳过:`,t)}return o.diskAvatarSet}function z(){const t=globalThis.SillyTavern?.getContext?.();if(!t)throw new Error(`[${Y}] SillyTavern.getContext() 不可用`);return t}async function ft(){if(!o.hostPersonasModule)try{o.hostPersonasModule=await import("/scripts/personas.js")}catch{try{o.hostPersonasModule=await import("/scripts/personas.js")}catch{}}if(!o.hostWorldInfoModule)try{o.hostWorldInfoModule=await import("/scripts/world-info.js")}catch{try{o.hostWorldInfoModule=await import("/scripts/world-info.js")}catch{}}if(!o.hostPopupModule)try{o.hostPopupModule=await import("/scripts/popup.js")}catch{try{o.hostPopupModule=await import("/scripts/popup.js")}catch{}}}function C(t){const e=globalThis.SillyTavern?.libs?.DOMPurify;return e?.sanitize?e.sanitize(String(t??"")):String(t??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;")}function g(t){return String(t??"").replaceAll("&","&amp;").replaceAll('"',"&quot;").replaceAll("'","&#39;").replaceAll("<","&lt;").replaceAll(">","&gt;")}function Ke(){if(document.querySelector("dialog[open]:not([closing])"))return!0;const t=document.querySelector("#dialogue_popup");return!!(t&&ma(t))}async function he(t,e="",{subtitle:a="",placeholder:i=""}={}){const n=g(t||""),l=a?g(a):null,d=String(e??"");try{const s=z(),r=s.Popup||o.hostPopupModule?.Popup;if(typeof r?.show?.input=="function"){const m=await r.show.input(n,l,d,{placeholder:i,rows:1});return m==null?null:String(m)}const c=s.callGenericPopup||o.hostPopupModule?.callGenericPopup,p=s.POPUP_TYPE?.INPUT??o.hostPopupModule?.POPUP_TYPE?.INPUT??2;if(typeof c=="function"){const m=l?`<h3>${n}</h3><div>${l}</div>`:n,h=await c(m,p,d,{placeholder:i,rows:1});return h===!1||h===null||h===void 0?null:String(h)}}catch(s){console.warn(`[${Y}] Popup.show.input 降级:`,s)}return!Ce()&&typeof window.prompt=="function"?window.prompt(a?`${t}
${a}`:t,d):null}async function $t(t,e=""){const a=g(t||""),i=e?g(e):null;try{const n=z(),l=n.Popup||o.hostPopupModule?.Popup;if(typeof l?.show?.confirm=="function")return!!await l.show.confirm(a,i);const d=n.callGenericPopup||o.hostPopupModule?.callGenericPopup,s=n.POPUP_TYPE?.CONFIRM??o.hostPopupModule?.POPUP_TYPE?.CONFIRM??1;if(typeof d=="function"){const r=i?`<h3>${a}</h3><div>${i}</div>`:a;return!!await d(r,s)}}catch(n){console.warn(`[${Y}] Popup.show.confirm 降级:`,n)}return!Ce()&&typeof window.confirm=="function"?window.confirm(e?`${t}
${e}`:t):!1}function G(){const t=z();t.extensionSettings[Y]||(t.extensionSettings[Y]=structuredClone(Je));const e=t.extensionSettings[Y];for(const[a,i]of Object.entries(Je))(!Object.hasOwn(e,a)||e[a]===void 0)&&(e[a]=structuredClone(i));if(Array.isArray(e.groups)||(e.groups=[]),Array.isArray(e.excludedAutoSameNames)||(e.excludedAutoSameNames=[]),e.autoGroupSameName=!!e.autoGroupSameName,Array.isArray(e.collapsedSections)||(e.collapsedSections=[]),Array.isArray(e.collapsedRightBlocks)||(e.collapsedRightBlocks=[]),["default","recent","duration","chats","fav","name"].includes(e.sortBy)||(e.sortBy="default"),["standard","compact","grid"].includes(e.viewMode)||(e.viewMode="standard"),o.hydratedCollapsedFromSettings||(o.collapsedSections=new Set(e.collapsedSections.map(a=>String(a||"").trim()).filter(Boolean)),o.hydratedCollapsedFromSettings=!0),(!e.profiles||typeof e.profiles!="object")&&(e.profiles={}),!e.avatarUrlCache||typeof e.avatarUrlCache!="object")e.avatarUrlCache={};else for(const[a,i]of Object.entries(e.avatarUrlCache))ct(i)&&delete e.avatarUrlCache[a];if(!e._cleanedLegacyPresetGroups){const a=new Set(Object.values(e.profiles).flatMap(i=>Array.isArray(i?.groups)?i.groups:[i?.group]).map(i=>String(i||"").trim()).filter(Boolean));e.groups=e.groups.filter(i=>!Ta.has(i)||a.has(i)),e._cleanedLegacyPresetGroups=!0}return e._migratedHideRedundantTopbar||(e.showTopbarButton=!1,e._migratedHideRedundantTopbar=!0),e._defaultCollapsedOtherCharsArchive||(e.collapsedSections.includes("other_chars_archive")||e.collapsedSections.push("other_chars_archive"),o.collapsedSections.add("other_chars_archive"),e._defaultCollapsedOtherCharsArchive=!0),e}function q(){try{z().saveSettingsDebounced?.()}catch(t){console.warn(`[${Y}] saveSettingsDebounced 失败:`,t)}}const xa=["--st-pw-base-tint","--st-pw-chat-tint","--st-pw-text","--st-pw-em","--st-pw-accent","--st-pw-dialog-bg","--st-pw-card-bg","--st-pw-card-inner-bg","--st-pw-header-bg","--st-pw-parent-header-bg","--st-pw-subfolder-bg","--st-pw-input-bg","--st-pw-pill-bg","--st-pw-pill-active-bg","--st-pw-btn-bg","--st-pw-hover-bg","--st-pw-selected-bg","--st-pw-badge-bg","--st-pw-border","--st-pw-border-subtle","--st-pw-border-strong","--st-pw-shadow"];function Ye(t){const e=String(t||"").trim();if(!e||e==="transparent"||e==="none")return null;const a=e.match(/^rgba?\(\s*([\d.]+)\s*[, ]\s*([\d.]+)\s*[, ]\s*([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/i);if(a){const n=Math.max(0,Math.min(255,Math.round(Number(a[1])||0))),l=Math.max(0,Math.min(255,Math.round(Number(a[2])||0))),d=Math.max(0,Math.min(255,Math.round(Number(a[3])||0)));let s=1;if(a[4]!==void 0){const r=String(a[4]).trim();s=r.endsWith("%")?parseFloat(r)/100:parseFloat(r),Number.isNaN(s)&&(s=1)}return{r:n,g:l,b:d,a:Math.max(0,Math.min(1,s))}}const i=e.match(/^#([0-9a-f]{3,8})$/i);if(i){const n=i[1];if(n.length===3||n.length===4){const l=parseInt(n[0]+n[0],16),d=parseInt(n[1]+n[1],16),s=parseInt(n[2]+n[2],16),r=n.length===4?parseInt(n[3]+n[3],16)/255:1;return{r:l,g:d,b:s,a:r}}if(n.length===6||n.length===8){const l=parseInt(n.slice(0,2),16),d=parseInt(n.slice(2,4),16),s=parseInt(n.slice(4,6),16),r=n.length===8?parseInt(n.slice(6,8),16)/255:1;return{r:l,g:d,b:s,a:r}}}return null}function te(t){if(!t)return .15;const e=a=>{const i=a/255;return i<=.03928?i/12.92:Math.pow((i+.055)/1.055,2.4)};return .2126*e(t.r)+.7152*e(t.g)+.0722*e(t.b)}function W(t,e,a=.5,i=1){const n=Math.max(0,Math.min(1,a)),l=1-n,d=Math.round(t.r*n+e.r*l),s=Math.round(t.g*n+e.g*l),r=Math.round(t.b*n+e.b*l);return i>=.999?`rgb(${d}, ${s}, ${r})`:`rgba(${d}, ${s}, ${r}, ${Number(i.toFixed(3))})`}function Ie(){try{let t=function(E,I,P){const N=`${I}|${Object.values(P).join("|")}`;if(N!==T){T=N,E.getAttribute("data-st-pw-theme")!==I&&E.setAttribute("data-st-pw-theme",I);for(const[et,Z]of Object.entries(P))E.style.getPropertyValue(et)!==Z&&E.style.setProperty(et,Z)}};const e=document.documentElement;if(!e)return;const a=getComputedStyle(e),i=document.body?getComputedStyle(document.body):a,n=document.querySelector("#PersonaManagement")||document.querySelector(".drawer-content")||document.body,l=n?getComputedStyle(n):i;let d=null;try{d=z()?.powerUserSettings||globalThis.power_user||null}catch{d=globalThis.power_user||null}const s=(...E)=>{for(const I of E){const P=Ye(I);if(P&&P.a>.04)return P}return null},r=s(a.getPropertyValue("--SmartThemeBlurTintColor"),d?.blur_tint_color,l?.backgroundColor,a.getPropertyValue("--SmartThemeChatTintColor"),d?.chat_tint_color,i?.backgroundColor)||{r:28,g:30,b:38,a:.95},c=s(a.getPropertyValue("--SmartThemeChatTintColor"),d?.chat_tint_color,r)||r,p=s(a.getPropertyValue("--SmartThemeBodyColor"),d?.main_text_color,l?.color,i?.color)||{r:230,g:233,b:240,a:1},m=s(a.getPropertyValue("--SmartThemeEmColor"),d?.italics_text_color,p)||p,h=s(a.getPropertyValue("--SmartThemeQuoteColor"),d?.quote_text_color,a.getPropertyValue("--SmartThemeUnderlinedColor"),d?.underlined_text_color,a.getPropertyValue("--SmartThemeEmColor"),d?.italics_text_color)||{r:96,g:165,b:250,a:1},f=te(r),y=te(c),u=te(p),b=f>.48||y>.52||u<.36,w=document.querySelector("#PersonaManagement select.text_pole:not(.st-pw-sort-select)")||document.querySelector("#persona_connections_filter")||document.querySelector("select.text_pole"),v=w?Ye(getComputedStyle(w).backgroundColor):null,_={r:255,g:255,b:255},A={r:30,g:41,b:59},k=h;let T="";if(b){const E=f>.42?r:{r:236,g:240,b:246},I=y>.45?c:E,P=te(k)>.85?{r:Math.max(55,Math.min(165,E.r-75)),g:Math.max(70,Math.min(175,E.g-65)),b:Math.max(95,Math.min(195,E.b-45))}:k,N=v&&v.a>.15&&te(v)>.55?W(v,_,.7,.94):W(_,I,.88,.94);t(e,"light",{"--st-pw-base-tint":W(E,_,.78,.96),"--st-pw-chat-tint":W(I,_,.82,.95),"--st-pw-text":W(p,A,.85,1),"--st-pw-em":W(m,P,.7,1),"--st-pw-accent":W(P,A,.88,1),"--st-pw-dialog-bg":W(E,_,.65,.97),"--st-pw-card-bg":W(_,E,.72,.86),"--st-pw-card-inner-bg":W(_,I,.82,.88),"--st-pw-header-bg":W(_,P,.84,.88),"--st-pw-parent-header-bg":W(_,P,.77,.92),"--st-pw-subfolder-bg":W(_,E,.8,.88),"--st-pw-input-bg":N,"--st-pw-pill-bg":W(_,P,.89,.88),"--st-pw-pill-active-bg":W(_,P,.73,.96),"--st-pw-btn-bg":W(_,E,.78,.9),"--st-pw-hover-bg":W(_,P,.82,.92),"--st-pw-selected-bg":W(_,P,.76,.95),"--st-pw-badge-bg":W(_,P,.83,.85),"--st-pw-border":W(P,p,.62,.25),"--st-pw-border-subtle":W(P,p,.55,.16),"--st-pw-border-strong":W(P,p,.75,.52),"--st-pw-shadow":"0 10px 30px rgba(15, 23, 42, 0.14)"})}else t(e,"dark",{"--st-pw-base-tint":W(r,k,.92,.96),"--st-pw-chat-tint":W(c,k,.92,.94),"--st-pw-text":W(p,_,.92,1),"--st-pw-em":W(m,k,.78,1),"--st-pw-accent":W(k,_,.9,1),"--st-pw-dialog-bg":W(r,k,.91,.97),"--st-pw-card-bg":W(c,k,.88,.72),"--st-pw-card-inner-bg":W(r,k,.92,.58),"--st-pw-header-bg":W(r,k,.82,.82),"--st-pw-parent-header-bg":W(r,k,.75,.88),"--st-pw-subfolder-bg":W(c,k,.9,.68),"--st-pw-input-bg":W(r,k,.92,.78),"--st-pw-pill-bg":W(c,k,.86,.76),"--st-pw-pill-active-bg":W(r,k,.68,.9),"--st-pw-btn-bg":W(c,k,.86,.78),"--st-pw-hover-bg":W(r,k,.76,.84),"--st-pw-selected-bg":W(r,k,.72,.88),"--st-pw-badge-bg":W(r,k,.74,.65),"--st-pw-border":W(k,_,.65,.24),"--st-pw-border-subtle":W(k,_,.55,.15),"--st-pw-border-strong":W(k,_,.8,.56),"--st-pw-shadow":"0 12px 38px rgba(0, 0, 0, 0.58)"})}catch(t){console.warn(`[${Y}] 同步宿主主题配色跳过:`,t)}}function Pa(){try{lastAppliedPaletteSig="";const t=document.documentElement;if(!t)return;t.removeAttribute("data-st-pw-theme");for(const e of xa)t.style.removeProperty(e)}catch{}}function Xe(){Ie();let t=0;const e=()=>{t||(t=window.setTimeout(()=>{t=0,Ie()},180))},a=new MutationObserver(e);document.documentElement&&a.observe(document.documentElement,{attributes:!0,attributeFilter:["class","data-theme"]}),document.body&&a.observe(document.body,{attributes:!0,attributeFilter:["class"]}),o.disposers.push(()=>{t&&clearTimeout(t),a.disconnect()})}function At(t){const e=String(t??"").trim();if(!e)return"";const a=e.split("/").map(i=>i.trim()).filter(Boolean);return a.length===0?"":a.length===1?a[0]:`${a[0]}/${a.slice(1).join("·")}`}function tt(t){const e=At(t),a=e.indexOf("/");return a>0&&a<e.length-1?{fullName:e,parent:e.slice(0,a),child:e.slice(a+1),isSubgroup:!0}:{fullName:e,parent:e,child:"",isSubgroup:!1}}function ee(t){const e=new Map;for(const n of t){const l=tt(n.name);l.isSubgroup&&e.set(l.parent,(e.get(l.parent)||0)+1)}const a=[],i=new Map;for(const n of t){const l=tt(n.name),d=(e.get(l.parent)||0)>0;if(!l.isSubgroup&&!d){a.push({kind:"leaf",key:n.name,sectionId:n.id,group:n,uniqueCount:n.members.length});continue}let s=i.get(l.parent);s||(s={kind:"parent",key:l.parent,parentName:l.parent,sectionId:`gparent:${l.parent}`,directGroup:null,children:[],uniqueMemberIds:new Set,uniqueCount:0},i.set(l.parent,s),a.push(s));for(const r of n.members)s.uniqueMemberIds.add(r.avatarId);s.uniqueCount=s.uniqueMemberIds.size,l.isSubgroup?s.children.push({childName:l.child,group:n}):s.directGroup=n}return a}function qa(t){const e=[],a=new Set,i=n=>{const l=tt(n);!l.parent||a.has(l.parent)||(a.add(l.parent),e.push(l.parent))};for(const n of t?.groups||[])i(n);for(const n of Object.values(t?.profiles||{}))for(const l of st(n))i(l);return e}function Le(t){if(!(t instanceof Map)||t.size===0)return!1;const e=G(),a=l=>t.has(l)?t.get(l):l,i=[],n=new Set;for(const l of e.groups||[]){const d=At(a(l));d&&!n.has(d)&&(n.add(d),i.push(d))}for(const l of t.values()){const d=At(l);d&&!n.has(d)&&(n.add(d),i.push(d))}e.groups=i;for(const l of Object.values(e.profiles||{})){if(!l||typeof l!="object")continue;const d=st(l);d.some(s=>t.has(s))&&Dt(l,d.map(a))}if(o.activeFilter.startsWith("group:")){const l=o.activeFilter.slice(6);if(t.has(l)){const d=At(t.get(l)),s=tt(l),r=tt(d);!s.isSubgroup&&r.isSubgroup?o.activeFilter=`gparent:${r.parent}`:d&&(o.activeFilter=`group:${d}`)}}for(const l of t.values()){const d=tt(l);d.isSubgroup&&o.collapsedSections.delete(`gparent:${d.parent}`),d.fullName&&o.collapsedSections.delete(`group:${d.fullName}`)}return!0}function Ze(t,e=""){const a=[],i=new Set,n=l=>{const d=At(l);!d||i.has(d)||(i.add(d),a.push(d))};if(Array.isArray(t))for(const l of t)n(l);else typeof e=="string"&&e.trim()&&n(e);return a}function st(t){return!t||typeof t!="object"?[]:Ze(t.groups,t.group)}function Dt(t,e){if(!t||typeof t!="object")return[];const a=Ze(Array.isArray(e)?e:[e]);return t.groups=a,t.group=a[0]||"",a}function Ee(t,e){const a=String(e??"").trim();return a?st(t).includes(a):!1}function zt(t,e){const a=String(e??"").trim();if(!a||!t)return st(t);const i=st(t);return i.includes(a)||i.push(a),Dt(t,i)}function ae(t,e){const a=String(e??"").trim();if(!a||!t)return st(t);const i=st(t).filter(n=>n!==a);return Dt(t,i)}function ta(t,{excludeGroup:e="",maxVisible:a=1}={}){const i=st(t),n=e?i.filter(r=>r!==e):i;if(n.length===0)return"";const l=n.slice(0,a),d=n.length-l.length,s=e?"也在:":"";return l.map(r=>`<span class="st-pw-tiny-tag" title="所属分组：${g(i.join(" / "))}">${s}${C(r)}</span>`).join("")+(d>0?`<span class="st-pw-tiny-tag" title="所属分组：${g(i.join(" / "))}">+${d}组</span>`:"")}function nt(t){const e=G();e.profiles[t]||(e.profiles[t]={favorite:!1,group:"",groups:[],tags:[],boundCharacters:[],note:"",extraWorldbooks:[],traits:[],presets:[],activePresetId:"",lastUsedAt:0,usageStats:{chats:{},extraLiveMs:0}});const a=e.profiles[t];return typeof a.favorite!="boolean"&&(a.favorite=!1),typeof a.group!="string"&&(a.group=""),Dt(a,Array.isArray(a.groups)?a.groups:a.group?[a.group]:[]),Array.isArray(a.tags)||(a.tags=[]),Array.isArray(a.boundCharacters)||(a.boundCharacters=[]),typeof a.note!="string"&&(a.note=""),Array.isArray(a.extraWorldbooks)||(a.extraWorldbooks=[]),Array.isArray(a.traits)||(a.traits=[]),Array.isArray(a.presets)||(a.presets=[]),typeof a.activePresetId!="string"&&(a.activePresetId=""),typeof a.lastUsedAt!="number"&&(a.lastUsedAt=0),(!a.usageStats||typeof a.usageStats!="object")&&(a.usageStats={chats:{},extraLiveMs:0}),(!a.usageStats.chats||typeof a.usageStats.chats!="object")&&(a.usageStats.chats={}),typeof a.usageStats.extraLiveMs!="number"&&(a.usageStats.extraLiveMs=0),a}function Te(t){const e=Math.max(0,Number(t)||0);return e<=0?"0分":e<6e4?"<1分":e<36e5?`${Math.round(e/6e4)}分`:`${(e/36e5).toFixed(1).replace(/\.0$/,"")}h`}function xe(t){const e=Math.max(0,Number(t)||0);if(e<=0)return"0 分";if(e<6e4)return`${Math.max(1,Math.round(e/1e3))} 秒`;const a=Math.floor(e/6e4);if(a<60){const l=Math.round(e%6e4/1e3);return l>0?`${a} 分 ${l} 秒`:`${a} 分钟`}const i=Math.floor(a/60),n=a%60;return n>0?`${i} 小时 ${n} 分`:`${i} 小时`}function Ut(t){const e=nt(t),a=Object.values(e.usageStats?.chats||{}).filter(p=>p&&typeof p=="object"&&p.charName),i=new Map;let n=0,l=0,d=0,s=Math.max(0,Number(e.usageStats?.extraLiveMs)||0),r=0;for(const p of a){n++;const m=Math.max(0,Number(p.userMsgs)||0),h=Math.max(0,Number(p.aiMsgs)||0),f=Math.max(0,Number(p.durationMs)||0),y=Math.max(0,Number(p.lastChatAt)||0);l+=m,d+=h,s+=f,y>r&&(r=y);const u=String(p.charName).trim().toLowerCase();i.has(u)||i.set(u,{charName:p.charName,charAvatar:p.charAvatar||"",chatCount:0,userMsgs:0,aiMsgs:0,durationMs:0,lastChatAt:0});const b=i.get(u);b.chatCount++,b.userMsgs+=m,b.aiMsgs+=h,b.durationMs+=f,y>b.lastChatAt&&(b.lastChatAt=y)}const c=[...i.values()].sort((p,m)=>m.durationMs-p.durationMs||m.chatCount-p.chatCount);return{charCount:c.length,chatCount:n,userMsgs:l,aiMsgs:d,totalMsgs:l+d,durationMs:s,lastChatAt:r,byCharacter:c}}function ht(){try{const t=G();t.collapsedSections=[...o.collapsedSections],q()}catch{}}function St(t){try{const e=G();return Array.isArray(e.collapsedRightBlocks)&&e.collapsedRightBlocks.includes(t)}catch{return!1}}function Ma(t){if(!t)return;const e=G();Array.isArray(e.collapsedRightBlocks)||(e.collapsedRightBlocks=[]);const a=e.collapsedRightBlocks.indexOf(t);a!==-1?e.collapsedRightBlocks.splice(a,1):e.collapsedRightBlocks.push(t),q(),M()}function it(t,e="default"){if(!Array.isArray(t)||t.length<=1||!e||e==="default")return t;const a=new Map,i=n=>(a.has(n.avatarId)||a.set(n.avatarId,Ut(n.avatarId)),a.get(n.avatarId));return[...t].sort((n,l)=>{if(e==="fav"){const d=!!n.meta?.favorite,s=!!l.meta?.favorite;if(d!==s)return d?-1:1}else if(e==="recent"){const d=i(n),s=i(l),r=Math.max(Number(n.meta?.lastUsedAt)||0,d.lastChatAt||0,n.isActive?1:0),c=Math.max(Number(l.meta?.lastUsedAt)||0,s.lastChatAt||0,l.isActive?1:0);if(c!==r)return c-r}else if(e==="duration"){const d=i(n),s=i(l);if(s.durationMs!==d.durationMs)return s.durationMs-d.durationMs;if(s.chatCount!==d.chatCount)return s.chatCount-d.chatCount}else if(e==="chats"){const d=i(n),s=i(l);if(s.chatCount!==d.chatCount)return s.chatCount-d.chatCount;if(s.charCount!==d.charCount)return s.charCount-d.charCount;if(s.durationMs!==d.durationMs)return s.durationMs-d.durationMs}else if(e==="name")return String(n.name||"").localeCompare(String(l.name||""),"zh-CN",{numeric:!0,sensitivity:"base"});return 0})}function ea(t){const e=[...new Set((t.groups||[]).map(a=>At(a)).filter(Boolean))];for(const a of Object.values(t.profiles||{}))for(const i of st(a))i&&!e.includes(i)&&e.push(i);return e}function Na(t,e){const a=At(t);if(!a)return;const i=G(),n=ea(i),l=tt(a);if(l.isSubgroup){const d=[];for(let c=0;c<n.length;c++){const p=tt(n[c]);p.isSubgroup&&p.parent===l.parent&&d.push(c)}const s=d.findIndex(c=>n[c]===a);if(s===-1)return;const r=d.map(c=>n[c]);if(e==="top"&&s>0)r.splice(s,1),r.unshift(a);else if(e==="up"&&s>0)[r[s-1],r[s]]=[r[s],r[s-1]];else if(e==="down"&&s<r.length-1)[r[s+1],r[s]]=[r[s],r[s+1]];else return;d.forEach((c,p)=>{n[c]=r[p]}),i.groups=n,M(),q(),U();return}aa(a,e)}function aa(t,e){const a=String(t||"").trim();if(!a)return;const i=G(),n=ea(i),l=[],d=new Map;for(const r of n){const c=tt(r).parent;let p=d.get(c);p||(p={key:c,items:[]},d.set(c,p),l.push(p)),p.items.push(r)}const s=l.findIndex(r=>r.key===a);if(s!==-1){if(e==="top"&&s>0){const[r]=l.splice(s,1);l.unshift(r)}else if(e==="up"&&s>0)[l[s-1],l[s]]=[l[s],l[s-1]];else if(e==="down"&&s<l.length-1)[l[s+1],l[s]]=[l[s],l[s+1]];else return;i.groups=l.flatMap(r=>r.items),M(),q(),U()}}const sa=new Set(["","unused","system","assistant","{{user}}","<user>"]);function Pe(t){if(t==null||t==="")return 0;if(typeof t=="number"&&Number.isFinite(t)&&t>0)return t<1e11?Math.round(t*1e3):t;const e=String(t).trim();if(!e)return 0;if(/^\d{10,13}$/.test(e)){const d=Number(e);if(Number.isFinite(d)&&d>0)return d<1e11?d*1e3:d}const a=Date.parse(e);if(Number.isFinite(a)&&a>0)return a;const i=e.replace(/(\d)(am|pm)\b/i,"$1 $2");if(i!==e){const d=Date.parse(i);if(Number.isFinite(d)&&d>0)return d}const n=e.match(/(\d{4})[-/](\d{1,2})[-/](\d{1,2})\s*@?\s*(\d{1,2})h\s*(\d{1,2})m(?:\s*(\d{1,2})s)?/i);if(n)return new Date(Number(n[1]),Number(n[2])-1,Number(n[3]),Number(n[4]),Number(n[5]),Number(n[6]||0)).getTime();const l=e.match(/(\d{4})年(\d{1,2})月(\d{1,2})日\s*(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?/);return l?new Date(Number(l[1]),Number(l[2])-1,Number(l[3]),Number(l[4]),Number(l[5]),Number(l[6]||0)).getTime():0}function qe(t){let e=String(t||"").trim();if(!e)return"";e=e.replace(/\\/g,"/");const a=e.lastIndexOf("/");a!==-1&&(e=e.slice(a+1));const i=e.indexOf("?");i!==-1&&(e=e.slice(0,i));const n=e.indexOf("#");return n!==-1&&(e=e.slice(0,n)),e.trim()}function Ua(t){if(!t||typeof t=="boolean")return"";const e=String(t).trim();if(!e)return"";const a=e.toLowerCase();if(a==="false"||a==="true"||a==="null"||a==="undefined"||a==="unused")return"";if(e.includes("?"))try{const l=new URL(e,globalThis.location?.origin&&globalThis.location.origin!=="null"?globalThis.location.origin:"http://127.0.0.1/"),d=l.searchParams.get("file")||l.searchParams.get("avatar")||"";if(d.trim())return qe(d)}catch{}let i=e;try{i=decodeURIComponent(e)}catch{}const n=qe(i);return!n||n.toLowerCase()==="thumbnail"?"":n}function ja(t,e,a,i){const n=Ua(t)||qe(t);if(!n)return"";if(e.has(n))return n;const l=n.toLowerCase();if(a.has(l))return a.get(l);const d=l.replace(/\.(png|webp|jpg|jpeg|gif|avif)$/i,"");return d&&i.has(d)?i.get(d):""}function Me({charName:t,charAvatar:e,chatId:a,headerObj:i,messages:n,allPersonas:l,fallbackAvatarId:d="",unattributedUserFallbackId:s=""}){if(!t||!a||!Array.isArray(n)||n.length===0)return!1;const r=new Map(l.map(j=>[j.avatarId,j])),c=new Map(l.map(j=>[j.avatarId.toLowerCase(),j.avatarId])),p=new Map;for(const j of l){const V=j.avatarId.toLowerCase().replace(/\.(png|webp|jpg|jpeg|gif|avif)$/i,"");V&&!p.has(V)&&p.set(V,j.avatarId)}const m=j=>ja(j,r,c,p),h=j=>{const V=String(j||"").trim().toLowerCase();if(!V||sa.has(V))return null;let ot=l.filter(at=>at.name.trim().toLowerCase()===V);return ot.length===0&&(ot=l.filter(at=>at.title&&at.title.trim().toLowerCase()===V)),ot.length===0?null:ot.length===1?ot[0].avatarId:(ot.find(at=>at.meta.boundCharacters.some(L=>L.toLowerCase()===t.toLowerCase()))||ot[0]).avatarId},f=m(d),y=m(s),u=i?.chat_metadata||{};let b="";const w=m(u?.luker_last_user_persona?.avatar),v=m(u?.persona||u?.user_avatar||u?.tainted_persona);w?b=w:v?b=v:u?.luker_last_user_persona?.name?b=h(u.luker_last_user_persona.name)||"":i?.user_name&&!sa.has(String(i.user_name).trim().toLowerCase())&&(b=h(i.user_name)||"");const _=[];let A=0,k=0,T=0,E=0;const I=new Map;for(const j of n){if(!j||typeof j!="object"||j.is_system)continue;const V=Pe(j.send_date??j.timestamp??j.date);V>0&&(_.push(V),V>E&&(E=V));const ot=Pe(j.gen_started??j.extra?.gen_started),at=Pe(j.gen_finished??j.extra?.gen_finished);if(ot>0&&at>ot&&at-ot<6e5&&(A+=at-ot),j.is_user){k++;let L=m(j.force_avatar)||m(j.extra?.persona||j.persona);!L&&j.name&&(L=h(j.name)||""),L||(L=b||f),L||(String(j.name||"").trim().toLowerCase()==="user"&&r.has("user-default.png")?L="user-default.png":y&&(L=y)),L&&r.has(L)&&I.set(L,(I.get(L)||0)+1)}else T++}if(I.size===0){const j=b||f;j&&r.has(j)&&(k>0||T>0)&&I.set(j,k)}if(I.size===0)return!1;_.sort((j,V)=>j-V);let P=0;if(_.length>=2){for(let j=1;j<_.length;j++){const V=_[j]-_[j-1];V>0&&(P+=V<=10*6e4?V:9e4)}P+=45e3}else(k>0||T>0)&&(P=k*6e4+T*2e4);const N=Math.max(P,A),et=Math.max(1,[...I.values()].reduce((j,V)=>j+V,0)),Z=`${e||t}::${a}`;let B=!1;for(const[j,V]of I.entries()){const ot=I.size===1?1:Math.max(.1,V/et),at=nt(j),L=at.usageStats.chats[Z],O=Math.round(N*ot),J=Math.round(T*ot),H=Math.max(L?.durationMs||0,O),yt=E||L?.lastChatAt||Date.now();(!L||L.userMsgs!==V||L.aiMsgs!==J||H-(L.durationMs||0)>=3e4||L.charName!==t)&&(B=!0),at.usageStats.chats[Z]={charName:t,charAvatar:e||"",chatId:a,userMsgs:V,aiMsgs:J,durationMs:H,lastChatAt:yt}}return B}function ra(t){if(Array.isArray(t))return t;if(t&&typeof t=="object"){if(Array.isArray(t.messages))return t.messages;if(Array.isArray(t.chat))return t.chat}return[]}function Ft(){try{const t=z(),e=Array.isArray(t.chat)?t.chat:[];if(e.length===0)return;let a="",i="",n="";if(t.groupId){const c=(Array.isArray(t.groups)?t.groups:[]).find(m=>String(m?.id)===String(t.groupId));if(!c)return;const p=String(c.name||c.id||"").trim();if(!p)return;a=`${p} (群聊)`,i=String(c.avatar_url||`group:${c.id}`).trim(),n=String(c.chat_id||t.chatId||(typeof t.getCurrentChatId=="function"?t.getCurrentChatId():"")||"").replace(/\.jsonl$/i,"").trim()}else{const c=Ct();if(!c?.name)return;const p=(Array.isArray(t.characters)?t.characters:[])[c.index];a=c.name,i=c.avatar,n=String(t.chatId||p?.chat||(typeof t.getCurrentChatId=="function"?t.getCurrentChatId():"")||"").replace(/\.jsonl$/i,"").trim()}if(!n)return;const l=X();if(l.length===0)return;const d=lt(),s=t.powerUserSettings||globalThis.power_user||{},r=d||s.default_persona||l[0]?.avatarId||"";Me({charName:a,charAvatar:i,chatId:n,headerObj:{user_name:t.name1,chat_metadata:t.chatMetadata||globalThis.chat_metadata||{}},messages:e,allPersonas:l,fallbackAvatarId:d,unattributedUserFallbackId:r})&&(M(),q())}catch(t){console.warn(`[${Y}] 记录当前聊天统计跳过:`,t)}}async function oa({silent:t=!1}={}){if(!o.isScanningHistory){o.isScanningHistory=!0,t||(o.scanProgressText="准备扫描…",M(),U());try{await bt();const e=z(),a=typeof e.getRequestHeaders=="function"?e.getRequestHeaders():{"Content-Type":"application/json"};let i=Array.isArray(e.characters)?e.characters:[];if(i.length>0)o.cachedHostCharacters=i;else try{const m=await fetch("/api/characters/all",{method:"POST",headers:a,body:JSON.stringify({})});if(m.ok){const h=await m.json();Array.isArray(h)&&h.length>0&&(i=h,o.cachedHostCharacters=h)}}catch{}const n=Array.isArray(e.groups)?e.groups:[],l=X(),d=e.powerUserSettings||globalThis.power_user||{},s=lt(),r=d.default_persona||s||(l.length===1?l[0].avatarId:"");let c=0,p=0;for(let m=0;m<i.length;m++){const h=i[m],f=String(h?.name||"").trim(),y=String(h?.avatar||"").trim();if(!f||!y)continue;t||(o.scanProgressText=`扫描中 (${m+1}/${i.length})：${f}`,xt({forceRight:!0}));let u=[];try{const _=await fetch("/api/characters/chats",{method:"POST",headers:a,body:JSON.stringify({avatar_url:y,ch_name:f,metadata:!0})});if(_.ok){const A=await _.json();u=Array.isArray(A)?A:Object.values(A||{})}}catch{}if(!Array.isArray(u)||u.length===0)continue;let b=!1;const w=l.filter(_=>_.meta.boundCharacters.some(A=>A.toLowerCase()===f.toLowerCase())),v=w.length===1?w[0].avatarId:"";for(const _ of u){const A=String(_?.file_name||_?.file_id||"").trim();if(!A)continue;const k=A.replace(/\.jsonl$/i,"");try{const T=await fetch("/api/chats/get",{method:"POST",headers:a,body:JSON.stringify({ch_name:f,file_name:k,avatar_url:y,allow_not_found:!0})});if(!T.ok)continue;const E=ra(await T.json());if(!Array.isArray(E)||E.length===0)continue;const I=E[0],P=I&&typeof I=="object"&&!Object.hasOwn(I,"mes")&&(Object.hasOwn(I,"user_name")||Object.hasOwn(I,"chat_metadata")),N=P?{...I,chat_metadata:{..._?.chat_metadata||{},...I.chat_metadata||{}}}:{chat_metadata:_?.chat_metadata||{}},et=P?E.slice(1):E;if(et.length===0)continue;Me({charName:f,charAvatar:y,chatId:k,headerObj:N,messages:et,allPersonas:l,fallbackAvatarId:v,unattributedUserFallbackId:v||r})&&(p++,b=!0)}catch{}}b&&c++}for(let m=0;m<n.length;m++){const h=n[m],f=String(h?.name||h?.id||"").trim();if(!f)continue;const y=`${f} (群聊)`,u=String(h?.avatar_url||`group:${h.id}`).trim(),b=new Set;if(h?.chat_id&&b.add(String(h.chat_id).replace(/\.jsonl$/i,"").trim()),Array.isArray(h?.chats))for(const A of h.chats){const k=String(A||"").replace(/\.jsonl$/i,"").trim();k&&b.add(k)}if(b.size===0)continue;const w=l.filter(A=>A.meta.boundCharacters.some(k=>k.toLowerCase()===f.toLowerCase())),v=w.length===1?w[0].avatarId:"";let _=!1;for(const A of b)try{const k=await fetch("/api/chats/group/get",{method:"POST",headers:a,body:JSON.stringify({id:A,allow_not_found:!0})});if(!k.ok)continue;const T=ra(await k.json());if(!Array.isArray(T)||T.length===0)continue;const E=T[0],I=E&&typeof E=="object"&&!Object.hasOwn(E,"mes")&&(Object.hasOwn(E,"user_name")||Object.hasOwn(E,"chat_metadata")),P=I?E:{chat_metadata:{}},N=I?T.slice(1):T;if(N.length===0)continue;Me({charName:y,charAvatar:u,chatId:A,headerObj:P,messages:N,allPersonas:l,fallbackAvatarId:v,unattributedUserFallbackId:v||r})&&(p++,_=!0)}catch{}_&&c++}if(Ft(),i.length>0||n.length>0){const m=G();m._autoScannedStatsVersion=2}q(),t||globalThis.toastr?.success?.(`历史统计回溯完成：共扫描识别 ${c} 个角色/群聊、${p} 个聊天档`)}catch(e){console.error(`[${Y}] 历史聊天扫描异常:`,e),t||globalThis.toastr?.error?.(`扫描出错：${e.message}`)}finally{o.isScanningHistory=!1,o.scanProgressText="",M(),U()}}}function se(t=500){if(!(o.isScanningHistory||o.hasCompletedAutoStatsScan)){if(G()._autoScannedStatsVersion===2){o.hasCompletedAutoStatsScan=!0;return}o.autoStatsScanTimerId||(o.autoStatsScanTimerId=setTimeout(async()=>{if(o.autoStatsScanTimerId=null,!(o.isScanningHistory||o.hasCompletedAutoStatsScan))try{o.hasCompletedAutoStatsScan=!0,await oa({silent:!0})}catch{}},t))}}function re(){try{const t=z(),e=Array.isArray(t.characters)&&t.characters.length>0?t.characters:o.cachedHostCharacters,a=t.characterId!==void 0&&t.characterId!==null?Number(t.characterId):-1,i=n=>n?typeof t.getThumbnailUrl=="function"?t.getThumbnailUrl("avatar",n):`/characters/${encodeURIComponent(n)}`:"";return e.map((n,l)=>({index:l,name:String(n?.name||"").trim(),avatar:String(n?.avatar||"").trim(),avatarUrl:i(n?.avatar),isCurrent:l===a&&Array.isArray(t.characters)&&t.characters.length>0})).filter(n=>n.name)}catch{return[]}}function Ct(){return re().find(t=>t.isCurrent)||null}function Ne(){const t=new Set;try{const a=z();if(typeof a.getWorldInfoNames=="function")for(const i of a.getWorldInfoNames())typeof i=="string"&&i.trim()&&t.add(i.trim())}catch{}if(Array.isArray(o.hostWorldInfoModule?.world_names))for(const a of o.hostWorldInfoModule.world_names)typeof a=="string"&&a.trim()&&t.add(a.trim());if(Array.isArray(globalThis.world_names))for(const a of globalThis.world_names)typeof a=="string"&&a.trim()&&t.add(a.trim());const e=["#world_editor_select option","#persona_description_lorebook option","#character_world option"];for(const a of e)document.querySelectorAll(a).forEach(i=>{const n=(i.textContent||"").trim(),l=(i.value||"").trim();n&&!n.startsWith("---")&&!n.startsWith("Select")&&!n.includes("None")&&!n.includes("无")&&l!==""&&t.add(n)});return[...t].sort((a,i)=>a.localeCompare(i,"zh-CN"))}function lt(){if(typeof o.hostPersonasModule?.user_avatar=="string"&&o.hostPersonasModule.user_avatar.trim())return o.hostPersonasModule.user_avatar.trim();if(typeof globalThis.user_avatar=="string"&&globalThis.user_avatar.trim())return globalThis.user_avatar.trim();const t=document.querySelector("#user_avatar_block .avatar-container.selected[data-avatar-id]");if(t)return t.getAttribute("data-avatar-id")||"";try{const e=z(),a=e.powerUserSettings||globalThis.power_user;if(a?.chat_metadata?.persona)return a.chat_metadata.persona;if(e.chatMetadata?.persona)return e.chatMetadata.persona;if(a?.personas&&typeof a.personas=="object"){const i=Object.entries(a.personas),n=i.find(([d,s])=>{const r=a.persona_descriptions?.[d]?.description??"";return s===e.name1&&r===(a.persona_description??"")});if(n)return n[0];const l=i.find(([d,s])=>s===e.name1);if(l)return l[0]}if(a?.default_persona)return a.default_persona}catch{}return""}function Ra(){if(!o.personaThumbnailUnsupported)try{const t=document.querySelector("#user_avatar_block .avatar-container[data-avatar-id] img[src]")?.getAttribute("src")||"";t&&t.includes("User Avatars/")&&!t.includes("thumbnail")&&(o.personaThumbnailUnsupported=!0)}catch{}}function jt(t){const e=String(t||"").trim();if(!e)return"img/ai4.png";const a=o.avatarCacheBust.get(e);return`User Avatars/${encodeURIComponent(e)}${a?`?t=${a}`:""}`}function na(t){const e=String(t||"").trim();if(!e||e==="none")return"";const a=e.match(/url\((['"]?)(.*?)\1\)/i)?.[2]?.trim()||"";return ct(a)?"":a}function ct(t){const e=String(t||"").trim();return!!(!e||e.includes("R0lGODlhAQAB")||e.includes("R0lGODdhAQAB")||e.includes("iVBORw0KGgoAAAANSUhEUgAAAAEAAAAB")||e.startsWith("data:image/")&&e.length<240||e==="about:blank")}function Ue(t){if(!t||typeof t.getAttribute!="function")return"";for(const e of["data-src","data-lazy-src","data-original","data-url","data-echo","data- lazy"]){const a=String(t.getAttribute(e)||"").trim();if(a&&!ct(a))return a}return""}function ia(t){if(typeof t!="string")return!1;const e=t.trim();return!e||e.length>2e6||ct(e)?!1:e.startsWith("https://")||e.startsWith("http://")||e.startsWith("data:image/")||e.startsWith("blob:")||e.startsWith("/user/images/")||e.startsWith("user/images/")||e.startsWith("/assets/")||e.startsWith("assets/")?!0:/\.(png|webp|jpg|jpeg|gif|avif|svg)(\?.*)?$/i.test(e)}function Rt(t,e){const a=String(t||"").trim();if(!a||ct(a)||a.endsWith("img/ai4.png")||a==="img/ai4.png")return!1;if(a.startsWith("blob:")||a.startsWith("data:image/"))return!0;const i=String(e||"").trim(),n=encodeURIComponent(i);try{const l=new URL(a,globalThis.location?.href||"http://127.0.0.1/");if(!(!globalThis.location?.origin||globalThis.location.origin==="null"||l.origin===globalThis.location.origin))return!0;const d=l.pathname||"";if(d.endsWith("/thumbnail")&&l.searchParams.get("type")==="persona"){const s=l.searchParams.get("file")||"";return!!(i&&s&&s!==i)}return d.includes("/User%20Avatars/")||d.includes("/User Avatars/")?!!(i&&!d.endsWith(`/${n}`)&&!d.endsWith(`/${i}`)):!0}catch{return!a.includes("thumbnail?type=persona")&&!a.includes(`User Avatars/${n}`)&&!a.includes(`User Avatars/${i}`)}}function Oa(t){const e=String(t||"").trim();return!e||e.startsWith("blob:")||ct(e)?!1:e.startsWith("data:image/")?e.length<=48e3:!0}function Da(){o.avatarCacheSaveTimer&&clearTimeout(o.avatarCacheSaveTimer),o.avatarCacheSaveTimer=setTimeout(()=>{o.avatarCacheSaveTimer=null,q()},1500)}function Gt(t,e){const a=String(t||"").trim(),i=String(e||"").trim();if(!a||!i||ct(i))return!1;const n=o.resolvedExternalAvatars.get(a);o.resolvedExternalAvatars.set(a,i),o.whitePlaceholderIds.delete(a);try{const l=G();Oa(i)&&l.avatarUrlCache[a]!==i&&(l.avatarUrlCache[a]=i,Da())}catch{}if(n!==i){try{const l=globalThis.CSS?.escape?globalThis.CSS.escape(a):a.replaceAll('"','\\"');document.querySelectorAll(`#st_pw_inline_left_panel img[data-avatar-id="${l}"], #stm_pw_wardrobe_modal img[data-avatar-id="${l}"], #st_pw_native_persona_helper img[data-avatar-id="${l}"]`).forEach(d=>{d.getAttribute("src")!==i&&(d.dataset.triedExt="1",d.classList.remove("st-pw-placeholder-pending"),d.setAttribute("src",i))})}catch{}return!0}return!1}function oe(){let t=0;try{const e=z(),a=e.powerUserSettings||globalThis.power_user||{},i=a.personas&&typeof a.personas=="object"?a.personas:{},n=a.persona_descriptions&&typeof a.persona_descriptions=="object"?a.persona_descriptions:{},l=new Set([...Object.keys(i),...Object.keys(n),...o.diskAvatarSet instanceof Set?[...o.diskAvatarSet]:[]]);if(l.size===0)return 0;const d=c=>{if(ia(c))return c.trim();if(c&&typeof c=="object"&&!Array.isArray(c)){for(const p of["avatarUrl","avatar_url","cloudAvatar","cloud_avatar","customAvatar","custom_avatar","url","src","image","img","icon"])if(ia(c[p]))return c[p].trim()}return""};for(const c of l){const p=n[c];if(!p||typeof p!="object")continue;const m=d(p);m&&Rt(m,c)&&Gt(c,m)&&t++}const s=(c,p=0)=>{if(!c||typeof c!="object"||p>3)return;if(Array.isArray(c)){if(c.length>2e3)return;for(const h of c){if(!h||typeof h!="object")continue;const f=String(h.avatarId||h.avatar||h.id||h.key||h.file||"").trim();if(f&&l.has(f)){const y=d(h);y&&Rt(y,f)&&Gt(f,y)&&t++}}return}const m=Object.entries(c);if(!(m.length>3e3))for(const[h,f]of m){if(l.has(h)){const y=d(f);if(y&&Rt(y,h)){Gt(h,y)&&t++;continue}}f&&typeof f=="object"&&s(f,p+1)}},r=e.extensionSettings||{};for(const[c,p]of Object.entries(r))c===Y||!p||typeof p!="object"||s(p,0);if(typeof globalThis.localStorage<"u")for(let c=0;c<globalThis.localStorage.length;c++){const p=globalThis.localStorage.key(c)||"";if(!/avatar|persona|tuchuang|cloud|img|pic|图床|头像|人设/i.test(p)||p.includes(Y))continue;const m=globalThis.localStorage.getItem(p)||"";if(!(!m||m.length>2e6||m[0]!=="{"&&m[0]!=="["))try{s(JSON.parse(m),0)}catch{}}}catch{}return t}function la(t){try{if(!(t instanceof HTMLImageElement)||!t.complete)return!1;const e=t.naturalWidth||0,a=t.naturalHeight||0;if(e===0||a===0)return!1;if(e<=4&&a<=4)return!0;if(!o._probeCanvas&&typeof document.createElement=="function"){const h=document.createElement("canvas");typeof h.getContext=="function"&&(h.width=6,h.height=6,o._probeCanvas=h)}const i=o._probeCanvas?.getContext?.("2d",{willReadFrequently:!0});if(!i)return!1;i.clearRect(0,0,6,6),i.drawImage(t,0,0,6,6);const n=i.getImageData(0,0,6,6).data;let l=255,d=0,s=255,r=0,c=255,p=0,m=255;for(let h=0;h<n.length;h+=4){const f=n[h],y=n[h+1],u=n[h+2],b=n[h+3];f<l&&(l=f),f>d&&(d=f),y<s&&(s=y),y>r&&(r=y),u<c&&(c=u),u>p&&(p=u),b<m&&(m=b)}return m===0&&d===0&&r===0&&p===0||m>=240&&l>=235&&s>=235&&c>=235&&d-l<=6&&r-s<=6&&p-c<=6}catch{return!1}}function ne(){let t=0;try{const e=document.querySelector("#user_avatar_block");if(!e)return 0;e.querySelectorAll(".avatar-container[data-avatar-id]").forEach(a=>{const i=a.getAttribute("data-avatar-id")?.trim();if(!i)return;const n=a.querySelector(".avatar"),l=a.querySelectorAll("img");for(const d of l){const s=Ue(d),r=[s,d.getAttribute("src"),d.currentSrc];for(const p of r){const m=String(p||"").trim();if(!(!m||ct(m))&&Rt(m,i)){Gt(i,m)&&t++;return}}const c=String(s||d.currentSrc||d.getAttribute("src")||"").trim();if(c&&!ct(c)&&o.whitePlaceholderIds.has(i)&&(s||d.complete&&d.naturalWidth>4&&!la(d))){o.whitePlaceholderIds.delete(i),o.avatarCacheBust.set(i,Date.now()),Gt(i,`${c}${c.includes("?")?"&":"?"}t=${Date.now()}`),t++;return}}for(const d of[n,a]){if(!d)continue;const s=na(d.style?.backgroundImage);if(s&&Rt(s,i)){Gt(i,s)&&t++;return}}})}catch{}return t}function fe(t){t&&(t.classList?.remove?.("st-pw-left-taken","st-pw-harvesting-col"),Array.from(t.children||[]).forEach(e=>{!e||!e.style||e.dataset?.stPwHiddenNative==="1"&&(delete e.dataset.stPwHiddenNative,e.style.removeProperty?.("display"),e.style.removeProperty?.("position"),e.style.removeProperty?.("left"),e.style.removeProperty?.("top"),e.style.removeProperty?.("width"),e.style.removeProperty?.("height"),e.style.removeProperty?.("overflow"),e.style.removeProperty?.("opacity"),e.style.removeProperty?.("pointer-events"),e.style.removeProperty?.("clip-path"),e.style.removeProperty?.("z-index"))}))}function je(t){if(t){if(!G().enhanceNativePersonaPanel||o.useRawNativeLeftList){fe(t);return}t.classList?.add?.("st-pw-left-taken"),o.isHarvestingAvatars?t.classList?.add?.("st-pw-harvesting-col"):t.classList?.remove?.("st-pw-harvesting-col"),Array.from(t.children||[]).forEach(e=>{!e||!e.style||e.id==="st_pw_inline_left_panel"||e.id==="form_upload_avatar"||(e.dataset&&(e.dataset.stPwHiddenNative="1"),o.isHarvestingAvatars&&e.id==="user_avatar_block"?(e.style.removeProperty?.("display"),e.style.setProperty?.("position","fixed","important"),e.style.setProperty?.("left","0","important"),e.style.setProperty?.("top","0","important"),e.style.setProperty?.("width","1px","important"),e.style.setProperty?.("height","1px","important"),e.style.setProperty?.("overflow","hidden","important"),e.style.setProperty?.("opacity","0.0001","important"),e.style.setProperty?.("pointer-events","none","important"),e.style.setProperty?.("clip-path","inset(50%)","important"),e.style.setProperty?.("z-index","-9999","important")):e.style.setProperty?.("display","none","important"))})}}async function Re({manual:t=!1}={}){if(oe(),ne(),o.isHarvestingAvatars||!t&&o.hasCompletedFullHarvestThisSession&&o.whitePlaceholderIds.size===0)return;o.isHarvestingAvatars=!0,o.hasCompletedFullHarvestThisSession=!0;const e=o.resolvedExternalAvatars.size,a=document.querySelector("#PersonaManagement"),i=document.querySelector("#PersonaManagement .persona_management_left_column"),n=!!(a&&a.classList.contains("closedDrawer"));n&&a.classList.add("st-pw-harvesting-drawer"),je(i);try{await ft();const l=z().accountStorage||globalThis.localStorage,d="Personas_PerPage",s=l?.getItem?.(d)??null;if(!o.useRawNativeLeftList&&typeof o.hostPersonasModule?.getUserAvatars=="function")try{l?.setItem?.(d,"1000"),await o.hostPersonasModule.getUserAvatars(!0,lt())}catch(r){console.warn(`[${Y}] 唤醒原生 getUserAvatars 采集跳过:`,r)}finally{s!=null?l?.setItem?.(d,String(s)):l?.removeItem?.(d)}for(const r of[120,450,1100,2400])await new Promise(c=>setTimeout(c,r)),oe(),ne()}finally{n&&a&&a.classList.remove("st-pw-harvesting-drawer"),o.isHarvestingAvatars=!1,je(i)}if(t){const l=Math.max(0,o.resolvedExternalAvatars.size-e);M(),U(),globalThis.toastr?.success?.(l>0?`已同步捕获 ${l} 个云端/美化头像（共缓存 ${o.resolvedExternalAvatars.size} 个）`:"已同步刷新人设与头像列表")}}function Oe(t=220){o.isHarvestingAvatars||o.hasCompletedFullHarvestThisSession||o.harvestTimerId||(o.harvestTimerId=setTimeout(()=>{o.harvestTimerId=null,Re({manual:!1})},t))}function Fa(){if(typeof MutationObserver>"u")return;const t=document.querySelector("#PersonaManagement");if(!t)return;let e=null;const a=()=>{e&&clearTimeout(e),e=setTimeout(()=>{e=null,ne()>0&&!o.hasCompletedFullHarvestThisSession&&Oe(180)},80)},i=new MutationObserver(n=>{let l=!1,d=!1;const s=document.querySelector("#user_avatar_block");for(const r of n)r.target===t&&r.attributeName==="class"?t.classList.contains("openDrawer")&&(l=!0):s&&(r.target===s||s.contains(r.target))&&(d=!0);l?(xt(),a()):d&&a()});i.observe(t,{attributes:!0,attributeFilter:["class","src","style","data-src","data-lazy-src"],childList:!0,subtree:!0}),o.disposers.push(()=>{e&&clearTimeout(e),i.disconnect()})}function we(t){const e=String(t||"").trim();if(!e)return"img/ai4.png";Ra();const a=o.avatarCacheBust.get(e);if(!a){const i=o.resolvedExternalAvatars.get(e);if(i&&!ct(i))return i;try{const n=globalThis.CSS?.escape?globalThis.CSS.escape(e):e.replaceAll('"','\\"'),l=document.querySelector(`#user_avatar_block .avatar-container[data-avatar-id="${n}"]`);if(l){const d=l.querySelector("img"),s=Ue(d);if(s)return Rt(s,e)&&o.resolvedExternalAvatars.set(e,s),s;const r=d?.getAttribute("src")?.trim()||"";if(r&&!ct(r))return Rt(r,e)&&o.resolvedExternalAvatars.set(e,r),r;const c=na(l.querySelector(".avatar")?.style?.backgroundImage||l.style?.backgroundImage);if(c&&Rt(c,e))return o.resolvedExternalAvatars.set(e,c),c}}catch{}try{const n=G().avatarUrlCache?.[e];if(n&&!ct(n))return n}catch{}}if(!o.personaThumbnailUnsupported)try{const i=z();if(typeof i.getThumbnailUrl=="function"){const n=i.getThumbnailUrl("persona",e);return a?`${n}${n.includes("?")?"&":"?"}t=${a}`:n}}catch{}return jt(e)}function Ot(t){!t||t.dataset.avatarErrBound==="1"||(t.dataset.avatarErrBound="1",t.addEventListener("load",e=>{const a=e.target;if(!(a instanceof HTMLImageElement))return;const i=a.getAttribute("data-avatar-id");if(!i)return;const n=a.getAttribute("src")||"";if(n.endsWith("img/ai4.png")){a.classList.remove("st-pw-placeholder-pending");return}if(ct(n)){const l=Ue(a)||a.getAttribute("data-real-src")||"";if(l&&!ct(l)&&!a.dataset.restoredRealSrc){a.dataset.restoredRealSrc="1",a.classList.remove("b-lazy","lazyload"),a.classList.add("b-loaded","loaded"),a.setAttribute("data-loaded","true"),a.setAttribute("src",l);return}}if(la(a)){const l=o.resolvedExternalAvatars.get(i)||G().avatarUrlCache?.[i]||"";if(l&&l!==n&&!a.dataset.triedExt){a.dataset.triedExt="1",a.setAttribute("src",l);return}const d=a.getAttribute("data-fallback-src")||jt(i);if(!a.dataset.triedDirect&&n!==d&&n.includes("thumbnail")){a.dataset.triedDirect="1",a.setAttribute("src",d);return}a.classList.add("st-pw-placeholder-pending"),o.whitePlaceholderIds.add(i),Oe(150)}else a.classList.remove("st-pw-placeholder-pending"),o.whitePlaceholderIds.delete(i)},!0),t.addEventListener("error",e=>{const a=e.target;if(!(a instanceof HTMLImageElement))return;const i=a.getAttribute("data-avatar-id");if(!i)return;const n=a.getAttribute("src")||"",l=a.getAttribute("data-fallback-src")||jt(i);try{const d=G();d.avatarUrlCache?.[i]===n&&(delete d.avatarUrlCache[i],o.resolvedExternalAvatars.delete(i),o.hasCompletedFullHarvestThisSession=!1,Oe(250))}catch{}if(!a.dataset.triedDirect&&n!==l){a.dataset.triedDirect="1",n.includes("thumbnail")&&n.includes("persona")&&(o.personaThumbnailUnsupported=!0,document.querySelectorAll("img[data-avatar-id][data-fallback-src]").forEach(d=>{const s=d.getAttribute("src")||"",r=d.getAttribute("data-fallback-src")||"";d!==a&&!d.dataset.triedDirect&&r&&s.includes("thumbnail")&&s.includes("persona")&&(d.dataset.triedDirect="1",d.setAttribute("src",r))})),a.setAttribute("src",l);return}a.dataset.triedDefault||(a.dataset.triedDefault="1",a.classList.remove("st-pw-placeholder-pending"),a.setAttribute("src","img/ai4.png"))},!0))}async function De({targetAvatarId:t=""}={}){if(t){const a=document.querySelector("#avatar_upload_overwrite"),i=document.querySelector("#avatar_upload_file");if(a&&i){a.value=t,i.click();return}lt()!==t&&await ce(t,{allowChatAutoLock:!1});const n=document.querySelector("#persona_set_image_button");if(n){n.click();return}return}const e=document.querySelector("#user_avatar_block .avatar_upload");if(e)e.click();else{const a=document.querySelector("#avatar_upload_overwrite");a&&(a.value=""),document.querySelector("#avatar_upload_file")?.click()}}function ie(t){if(!t||typeof t!="object")return[];if(typeof o.hostPersonasModule?.getDedicatedPersonaEntriesFromCharacter=="function")try{const a=o.hostPersonasModule.getDedicatedPersonaEntriesFromCharacter(t);if(Array.isArray(a))return a}catch{}const e=t?.data?.extensions?.luker?.dedicated_personas;if(Array.isArray(e))return e;if(typeof t?.json_data=="string"&&t.json_data.trim())try{const a=JSON.parse(t.json_data)?.data?.extensions?.luker?.dedicated_personas;if(Array.isArray(a))return a}catch{}return[]}function X(){let t=null;try{t=z()}catch{}const e=t?.powerUserSettings||globalThis.power_user||{},a=e.personas&&typeof e.personas=="object"?e.personas:{},i=e.persona_descriptions&&typeof e.persona_descriptions=="object"?e.persona_descriptions:{},n=Array.isArray(t?.characters)&&t.characters.length>0?t.characters:o.cachedHostCharacters,l=re(),d=new Map(l.map(w=>[w.avatar,w])),s=new Map(l.map(w=>[w.name.toLowerCase(),w])),r=Array.isArray(t?.groups)?t.groups:[],c=new Map(r.map(w=>[String(w.id),String(w.name||w.id)])),p=lt(),m=new Map,h=o.diskAvatarFetched&&o.diskAvatarSet instanceof Set&&o.diskAvatarSet.size>0;let f=0,y=0;for(const[w,v]of Object.entries(a)){const _=String(w||"").trim();if(!_)continue;const A=_===p;if(h&&!o.diskAvatarSet.has(_)&&!A){f++;continue}const k=i[_]||{},T=String(k.lorebook||A&&e.persona_description_lorebook||""),E=Array.isArray(k.connections)?k.connections:[];m.set(_,{avatarId:_,name:String(v||_),description:String(k.description??(A?e.persona_description??"":"")),lorebook:T,position:k.position,depth:k.depth,role:k.role,title:String(k.title??""),connections:E,lukerDedicatedChars:[],isLukerCharacterOnly:!1,avatarUrl:we(_),isActive:A})}const u=(w,v,_)=>{if(m.has(w))return m.get(w);const A=String(v||"").trim().toLowerCase(),k=String(_||"").trim();if(!A)return null;for(const T of m.values())if(T.name.trim().toLowerCase()===A&&T.description.trim()===k)return T;for(const T of m.values())if(T.name.trim().toLowerCase()===A&&(!k||!T.description.trim()))return T;return null};for(const w of n){const v=String(w?.name||"").trim(),_=String(w?.avatar||"").trim();if(!v)continue;const A=ie(w);for(const k of A){const T=String(k?.avatar||"").trim(),E=String(k?.name||T).trim();if(!T&&!E)continue;const I=String(k?.description??""),P=!!(T&&T===p),N=u(T,E,I);if(N)N.avatarId!==T&&y++,N.lukerDedicatedChars.includes(v)||N.lukerDedicatedChars.push(v),!N.description&&I&&(N.description=I),!N.lorebook&&k.lorebook&&(N.lorebook=String(k.lorebook)),P&&(N.isActive=!0);else{const et=T||`luker_dedicated__${v}__${E}.png`;if(h&&T&&!o.diskAvatarSet.has(T)&&!I.trim()&&!P){f++;continue}m.set(et,{avatarId:et,name:E||et,description:String(I||(P?e.persona_description??"":"")),lorebook:String(k.lorebook||P&&e.persona_description_lorebook||""),position:k.position,depth:k.depth,role:k.role,title:String(k.title??""),connections:[],lukerDedicatedChars:[v],lukerCharacterAvatars:_?[_]:[],isLukerCharacterOnly:!0,avatarUrl:we(et),isActive:P})}}}if(o.lastExcludedOrphanCount=f,o.lastMergedDuplicateCount=y,document.querySelectorAll("#user_avatar_block .avatar-container[data-avatar-id]").forEach(w=>{const v=w.getAttribute("data-avatar-id");if(!v)return;const _=w.querySelector(".ch_name")?.textContent?.trim()||w.getAttribute("title")||v,A=w.querySelector(".ch_description")?.textContent?.trim()||"",k=we(v),T=w.classList.contains("selected")||v===p,E=i[v]||{};if(!m.has(v))m.set(v,{avatarId:v,name:_,description:String(E.description??A),lorebook:String(E.lorebook??""),title:String(E.title??""),connections:Array.isArray(E.connections)?E.connections:[],lukerDedicatedChars:[],isLukerCharacterOnly:!1,avatarUrl:k,isActive:T});else{const I=m.get(v);T&&(I.isActive=!0),k&&(I.avatarUrl=k)}}),!(typeof o.hostPersonasModule?.getDedicatedPersonaEntriesFromCharacter=="function"||typeof o.hostPersonasModule?.setCharacterDedicatedPersonaEntries=="function")&&h){for(const w of o.diskAvatarSet)if(!m.has(w)){const v=i[w]||{},_=w==="user-default.png"||w===p&&t?.name1?String(t?.name1||"User"):w.replace(/\.(png|webp|jpg|jpeg|gif)$/i,"");m.set(w,{avatarId:w,name:String(a[w]||_),description:String(v.description??(w===p?e.persona_description??"":"")),lorebook:String(v.lorebook??(w===p?e.persona_description_lorebook??"":"")),title:String(v.title??""),connections:Array.isArray(v.connections)?v.connections:[],lukerDedicatedChars:[],isLukerCharacterOnly:!1,avatarUrl:we(w),isActive:w===p})}}const b=[...m.values()];for(const w of b){const v=nt(w.avatarId),_=new Set(v.boundCharacters.filter(Boolean));for(const A of w.lukerDedicatedChars||[])A&&_.add(A);for(const A of w.connections)if(A?.id){if(A.type==="character"){const k=d.get(A.id)?.name||String(A.id).replace(/\.(png|webp|jpg|jpeg)$/i,"");k&&_.add(k)}else if(A.type==="group"){const k=c.get(String(A.id));k&&_.add(k)}}v.boundCharacters=[..._],w.meta=v,w.resolvedChars=v.boundCharacters.map(A=>{const k=s.get(A.toLowerCase());return{name:A,avatar:k?.avatar||"",avatarUrl:k?.avatarUrl||"",isCurrent:!!k?.isCurrent}})}return b}function Fe(t){return At(String(t||"").replaceAll("/","·"))}function ge(t){const e=new Map;for(const a of t||[]){const i=Fe(a?.name);if(!i)continue;const n=i.toLowerCase();e.has(n)||e.set(n,{name:i,keyLower:n,members:[]}),e.get(n).members.push(a)}return[...e.values()].filter(a=>a.members.length>=2).sort((a,i)=>i.members.length!==a.members.length?i.members.length-a.members.length:a.name.localeCompare(i.name,"zh-CN"))}function Wa(t){const e=G(),a=Array.isArray(t)?t:X(),i=ge(a);if(i.length===0)return{groupCount:0,memberCount:0};const n=[...new Set(e.groups.filter(Boolean))];let l=0,d=0;for(const s of i){const r=n.find(p=>{const m=tt(p);return p.toLowerCase()===s.keyLower||m.isSubgroup&&m.child.toLowerCase()===s.keyLower})||s.name;e.groups.includes(r)||e.groups.push(r),Array.isArray(e.excludedAutoSameNames)&&(e.excludedAutoSameNames=e.excludedAutoSameNames.filter(p=>String(p||"").trim().toLowerCase()!==s.keyLower));for(const p of s.members)zt(nt(p.avatarId),r),d++;o.collapsedSections.delete(`group:${r}`);const c=tt(r);c.isSubgroup&&o.collapsedSections.delete(`gparent:${c.parent}`),l++}return ht(),M(),q(),{groupCount:l,memberCount:d}}function Vt(t){const e=G(),a=re(),i=new Map(a.map(y=>[y.name.toLowerCase(),y])),n=Ct(),l=new Map;for(const y of t)for(const u of y.meta.boundCharacters){const b=String(u||"").trim();if(!b)continue;const w=b.toLowerCase();if(!l.has(w)){const v=i.get(w);l.set(w,{id:`char:${b}`,type:"character",name:v?.name||b,avatarUrl:v?.avatarUrl||"",isCurrentChar:!!(n&&n.name.toLowerCase()===w),members:[]})}l.get(w).members.push(y)}const d=[...l.values()].sort((y,u)=>y.isCurrentChar!==u.isCurrentChar?y.isCurrentChar?-1:1:u.members.length!==y.members.length?u.members.length-y.members.length:y.name.localeCompare(u.name,"zh-CN")),s=new Set(e.groups.filter(Boolean));for(const y of t)for(const u of st(y.meta))s.add(u);const r=ge(t),c=new Map,p=new Map;if(e.autoGroupSameName&&r.length>0){const y=new Set((e.excludedAutoSameNames||[]).map(b=>String(b||"").trim().toLowerCase())),u=[...s];for(const b of r){const w=u.find(v=>{const _=tt(v);return v.toLowerCase()===b.keyLower||_.isSubgroup&&_.child.toLowerCase()===b.keyLower});w?(c.set(b.keyLower,w),p.set(w,{bucket:b,isAutoOnly:!1})):y.has(b.keyLower)||(s.add(b.name),c.set(b.keyLower,b.name),p.set(b.name,{bucket:b,isAutoOnly:!0}))}}const m=new Set,h=[...s].map(y=>{const u=p.get(y)||null,b=t.filter(v=>{if(Ee(v.meta,y))return!0;if(e.autoGroupSameName){const _=Fe(v.name).toLowerCase();if(_&&c.get(_)===y)return!0}return!1});for(const v of b)m.add(v.avatarId);const w=b.find(v=>v.isActive)||b[0]||null;return{id:`group:${y}`,type:"group",name:y,isSameNameGroup:!!u,isAutoSameNameOnly:!!u?.isAutoOnly,repAvatarUrl:u&&w?w.avatarUrl:"",members:b}}),f=t.filter(y=>y.meta.boundCharacters.length===0&&!m.has(y.avatarId));return{characterGroups:d,customGroups:h,ungroupedMembers:f,sameNameBuckets:r}}async function It(t,e,{skipRefresh:a=!1}={}){const i=String(e||"").trim();if(!t||!i)return;const n=nt(t);n.boundCharacters.some(l=>l.toLowerCase()===i.toLowerCase())||n.boundCharacters.push(i);try{const l=z(),d=Array.isArray(l.characters)&&l.characters.length>0?l.characters:o.cachedHostCharacters,s=Ct()?.avatar||"",r=d.filter(m=>String(m?.name||"").trim().toLowerCase()===i.toLowerCase()).sort((m,h)=>m?.avatar===s?-1:h?.avatar===s?1:0),c=l.powerUserSettings||globalThis.power_user;if(c){c.persona_allow_multi_connections=!0;const m=document.querySelector("#persona_allow_multi_connections");m&&(m.checked=!0)}const p=typeof o.hostPersonasModule?.setCharacterDedicatedPersonaEntries=="function";for(const m of r)if(p)ie(m).length>0&&Object.values(G().profiles||{}).filter(h=>Array.isArray(h?.boundCharacters)&&h.boundCharacters.some(f=>String(f||"").trim().toLowerCase()===i.toLowerCase())).length>=2&&await o.hostPersonasModule.setCharacterDedicatedPersonaEntries(m.avatar,[],{restoreRemovedToGlobal:!0});else if(m?.avatar&&c){c.persona_descriptions||(c.persona_descriptions={}),c.persona_descriptions[t]||(c.persona_descriptions[t]={description:"",position:0,depth:2,role:0,lorebook:"",title:"",connections:[]}),Array.isArray(c.persona_descriptions[t].connections)||(c.persona_descriptions[t].connections=[]);const h=c.persona_descriptions[t].connections;h.some(f=>f.type==="character"&&f.id===m.avatar)||h.push({type:"character",id:m.avatar})}a||(o.hostPersonasModule?.updatePersonaConnectionsAvatarList?.(),o.hostPersonasModule?.updatePersonaUIStates?.())}catch{}a||(M(),q(),U())}async function Jt(t,e,{skipRefresh:a=!1}={}){const i=String(e||"").trim();if(!t||!i)return;const n=nt(t);n.boundCharacters=n.boundCharacters.filter(l=>l.toLowerCase()!==i.toLowerCase());try{const l=z(),d=Array.isArray(l.characters)&&l.characters.length>0?l.characters:o.cachedHostCharacters,s=Ct()?.avatar||"",r=d.filter(p=>String(p?.name||"").trim().toLowerCase()===i.toLowerCase()).sort((p,m)=>p?.avatar===s?-1:m?.avatar===s?1:0),c=l.powerUserSettings||globalThis.power_user;for(const p of r){if(p?.avatar&&typeof o.hostPersonasModule?.setCharacterDedicatedPersonaEntries=="function"){const m=ie(p),h=m.filter(f=>String(f?.avatar||"").trim()!==t);h.length!==m.length&&await o.hostPersonasModule.setCharacterDedicatedPersonaEntries(p.avatar,h,{restoreRemovedToGlobal:!0})}p?.avatar&&Array.isArray(c?.persona_descriptions?.[t]?.connections)&&(c.persona_descriptions[t].connections=c.persona_descriptions[t].connections.filter(m=>!(m.type==="character"&&m.id===p.avatar)))}a||(o.hostPersonasModule?.updatePersonaConnectionsAvatarList?.(),o.hostPersonasModule?.updatePersonaUIStates?.())}catch{}a||(M(),q(),U())}function Qt(){const t=new Set(X().map(e=>e.avatarId));for(const e of[...o.multiSelectedIds])t.has(e)||o.multiSelectedIds.delete(e);return[...o.multiSelectedIds]}function le(){const t=o.multiSelectedIds.size,e=t>0;document.querySelectorAll("#st_pw_inline_left_panel .st-pw-persona-item[data-avatar-id], #stm_pw_wardrobe_modal .st-pw-persona-item[data-avatar-id]").forEach(a=>{const i=a.getAttribute("data-avatar-id")||"",n=o.multiSelectedIds.has(i);a.classList.toggle("is-multi-checked",n);const l=a.querySelector(".st-pw-multi-check");l&&l.checked!==n&&(l.checked=n)}),document.querySelectorAll(".st-pw-multi-count-num").forEach(a=>{a.textContent=String(t)}),document.querySelectorAll(".st-pw-toggle-multi-btn").forEach(a=>{o.multiSelectMode?(a.classList.add("is-active-mode"),a.innerHTML=`<i class="fa-solid fa-check-double"></i> 完成${t>0?` (${t})`:""}`):(a.classList.remove("is-active-mode"),a.innerHTML='<i class="fa-regular fa-square-check"></i> 多选')}),document.querySelectorAll(".st-pw-multi-group-select, .st-pw-multi-char-select, .st-pw-multi-book-select, .st-pw-multi-fav-on, .st-pw-multi-fav-off, .st-pw-multi-export, .st-pw-multi-delete, .st-pw-multi-clear").forEach(a=>{a.disabled=!e})}async function Ha(t){const e=Qt();if(e.length===0)return;const a=G();if(t==="__new__"){Et({mode:"create_group",preselectedIds:e,onSaved:()=>{o.multiSelectedIds.clear(),U()}});return}if(t==="__ungroup__"){for(const n of e)Dt(nt(n),[]);o.multiSelectedIds.clear(),M(),q(),U(),globalThis.toastr?.success?.(`已清空 ${e.length} 个 User 的全部自定义分组`);return}if(String(t||"").startsWith("remove:")){const n=String(t).slice(7).trim();if(!n)return;for(const l of e)ae(nt(l),n);o.multiSelectedIds.clear(),M(),q(),U(),globalThis.toastr?.success?.(`已将 ${e.length} 个 User 从分组「${n}」移出`);return}const i=String(t||"").replace(/^add:/,"").trim();if(i){a.groups.includes(i)||a.groups.push(i);for(const n of e)zt(nt(n),i);o.collapsedSections.delete(`group:${i}`),ht(),o.multiSelectedIds.clear(),M(),q(),U(),globalThis.toastr?.success?.(`已将 ${e.length} 个 User 加入分组「${i}」`)}}async function Ba(t){const e=Qt();if(e.length===0||!t)return;if(t==="__clear_all_chars__"){if(!await $t("批量解绑角色卡",`确定清空所选 ${e.length} 个 User 身上的全部角色连线/绑定吗？`))return;const i=X(),n=new Map(i.map(l=>[l.avatarId,l]));for(const l of e){const d=[...n.get(l)?.meta?.boundCharacters||[]];for(const r of d)await Jt(l,r,{skipRefresh:!0});const s=nt(l);s.boundCharacters=[];try{const r=z().powerUserSettings||globalThis.power_user;Array.isArray(r?.persona_descriptions?.[l]?.connections)&&(r.persona_descriptions[l].connections=[])}catch{}}o.hostPersonasModule?.updatePersonaConnectionsAvatarList?.(),o.hostPersonasModule?.updatePersonaUIStates?.(),o.multiSelectedIds.clear(),M(),q(),U(),globalThis.toastr?.success?.(`已清空 ${e.length} 个 User 的全部角色绑定`);return}let a=t;if(t==="__custom_char__"){const i=await he("批量绑定到角色名","",{subtitle:`将选中的 ${e.length} 个 User 绑定到同一角色组`,placeholder:"输入角色名称…"});if(!i||!i.trim())return;a=i.trim()}await ft();for(const i of e)await It(i,a,{skipRefresh:!0});o.hostPersonasModule?.updatePersonaConnectionsAvatarList?.(),o.hostPersonasModule?.updatePersonaUIStates?.(),o.collapsedSections.delete(`char:${a}`),ht(),o.multiSelectedIds.clear(),M(),q(),U(),globalThis.toastr?.success?.(`已将 ${e.length} 个 User 绑定到角色「${a}」`)}async function za(t){if(!t)return!1;const e=X().find(n=>n.avatarId===t),a=[...e?.meta?.boundCharacters||[]];if(a.length===0||!await $t("清空绑定角色卡",`确定清空「${e?.name||t}」绑定的全部 ${a.length} 张角色卡吗？`))return!1;await ft();for(const n of a)await Jt(t,n,{skipRefresh:!0});const i=nt(t);i.boundCharacters=[];try{const n=z().powerUserSettings||globalThis.power_user;Array.isArray(n?.persona_descriptions?.[t]?.connections)&&(n.persona_descriptions[t].connections=[])}catch{}return o.expandedBoundCharsForAvatar.delete(t),o.hostPersonasModule?.updatePersonaConnectionsAvatarList?.(),o.hostPersonasModule?.updatePersonaUIStates?.(),M(),q(),U(),globalThis.toastr?.success?.(`已清空「${e?.name||t}」的 ${a.length} 个角色绑定`),!0}async function Ga(t){const e=Qt();if(e.length===0||!t)return;const a=t==="__clear_book__"?"":String(t).trim();await ft();for(const i of e)await ve(i,{lorebook:a});M(),q(),U(),globalThis.toastr?.success?.(a?`已为 ${e.length} 个 User 批量绑定主世界书「${a}」`:`已解绑 ${e.length} 个 User 的主世界书`)}function ca(t){const e=Qt();if(e.length!==0){for(const a of e){const i=nt(a);i.favorite=!!t}M(),q(),U(),globalThis.toastr?.success?.(t?`已批量收藏 ${e.length} 个 User`:`已取消 ${e.length} 个 User 的收藏`)}}async function Va(){const t=Qt();if(t.length===0)return;const e=lt(),a=[],i=[];for(const f of t)f==="user-default.png"||f===e||f.startsWith("luker_dedicated__")?a.push(f):i.push(f);if(i.length===0){globalThis.toastr?.warning?.("当前正在使用的人设与系统默认人设受保护，不可在批量操作中直接删除");return}const n=X(),l=new Map(n.map(f=>[f.avatarId,f.name])),d=i.slice(0,6).map(f=>l.get(f)||f).join("、"),s=a.length>0?`
（已自动跳过 ${a.length} 个当前使用中/默认保护人设）`:"";if(!await $t(`批量删除 ${i.length} 个人设`,`确定永久删除「${d}${i.length>6?"…":""}」共 ${i.length} 个人设及其头像吗？此操作不可撤销！${s}`))return;const r=z(),c=typeof r.getRequestHeaders=="function"?r.getRequestHeaders():{"Content-Type":"application/json"},p=r.powerUserSettings||globalThis.power_user||{},m=G();let h=0;for(const f of i)try{(await fetch("/api/avatars/delete",{method:"POST",headers:c,body:JSON.stringify({avatar:f})})).ok&&(h++,p.personas&&delete p.personas[f],p.persona_descriptions&&delete p.persona_descriptions[f],p.default_persona===f&&(p.default_persona=null),delete m.profiles[f],m.avatarUrlCache&&delete m.avatarUrlCache[f],o.multiSelectedIds.delete(f))}catch(y){console.warn(`[${Y}] 批量删除 ${f} 跳过:`,y)}await bt();try{await o.hostPersonasModule?.getUserAvatars?.(!0,lt())}catch{}M(),q(),U(),globalThis.toastr?.success?.(`已成功批量删除 ${h} 个人设${a.length?`（保留 ${a.length} 个受保护项）`:""}`)}async function ce(t,{allowChatAutoLock:e=!1}={}){if(!t)return!1;await ft();const a=X().find(b=>b.avatarId===t),i=()=>{try{const b=nt(t);b.lastUsedAt=Date.now(),q()}catch{}},n=z(),l=n?.powerUserSettings||globalThis.power_user,d=n?.chatMetadata||globalThis.chat_metadata,s=!e&&!!(d&&typeof d=="object"),r=s?Object.hasOwn(d,"persona"):!1,c=s?d.persona:void 0,p=s?Object.hasOwn(d,"last_user_persona"):!1,m=s&&d.last_user_persona?structuredClone(d.last_user_persona):void 0,h=s?Object.hasOwn(d,"luker_last_user_persona"):!1,f=s&&d.luker_last_user_persona?structuredClone(d.luker_last_user_persona):void 0,y=l?.persona_auto_lock,u=()=>{s&&(l&&(l.persona_auto_lock=y),d&&(r?d.persona=c:delete d.persona,p?d.last_user_persona=m:delete d.last_user_persona,h?d.luker_last_user_persona=f:delete d.luker_last_user_persona))};s&&l&&(l.persona_auto_lock=!1);try{if(typeof o.hostPersonasModule?.setUserAvatar=="function")return await o.hostPersonasModule.setUserAvatar(t,s?{syncChatPersona:!1}:void 0),u(),i(),globalThis.toastr?.success?.(`已切换：${a?.name||t}`),U(),!0;const b=CSS.escape?CSS.escape(t):t.replaceAll('"','\\"'),w=document.querySelector(`#user_avatar_block .avatar-container[data-avatar-id="${b}"]`);if(w)return w.click(),u(),i(),globalThis.toastr?.success?.(`已切换：${a?.name||t}`),U(),!0;try{if(typeof n.executeSlashCommandsWithOptions=="function")return await n.executeSlashCommandsWithOptions(`/persona-set mode=lookup "${t}"`),u(),i(),globalThis.toastr?.success?.(`已切换：${a?.name||t}`),U(),!0}catch(v){console.warn(`[${Y}] /persona-set 切换失败:`,v)}}finally{u()}return!1}async function ve(t,{description:e,lorebook:a}){try{const i=z(),n=i.powerUserSettings||globalThis.power_user,l=t===lt(),d=!!(n?.personas&&Object.hasOwn(n.personas,t));if(n&&((d||!n.persona_descriptions?.[t])&&(n.persona_descriptions||(n.persona_descriptions={}),d&&!n.persona_descriptions[t]&&(n.persona_descriptions[t]={description:"",position:0,depth:2,role:0,lorebook:"",title:"",connections:[]})),e!==void 0&&(n.persona_descriptions?.[t]&&(n.persona_descriptions[t].description=e),l&&(n.persona_description=e)),a!==void 0&&(n.persona_descriptions?.[t]&&(n.persona_descriptions[t].lorebook=a),l&&(n.persona_description_lorebook=a))),typeof o.hostPersonasModule?.setCharacterDedicatedPersonaEntries=="function"){const s=Array.isArray(i.characters)?i.characters:[];for(const r of s){if(!r?.avatar)continue;const c=ie(r),p=c.findIndex(m=>String(m?.avatar||"").trim()===t);if(p!==-1){const m=c.map((h,f)=>f!==p?h:{...h,...e!==void 0?{description:e}:{},...a!==void 0?{lorebook:a}:{}});await o.hostPersonasModule.setCharacterDedicatedPersonaEntries(r.avatar,m)}}}if(l){if(e!==void 0){const s=document.querySelector("#persona_description");s&&s.value!==e&&(s.value=e,s.dispatchEvent(new Event("input",{bubbles:!0})))}if(a!==void 0){const s=document.querySelector("#persona_lore_button");s&&s.classList.toggle("world_set",!!a);const r=document.querySelector("#persona_description_lorebook");r&&(r.value=a||"")}o.hostPersonasModule?.setPersonaDescription?.()}return q(),U(),!0}catch(i){return console.error(`[${Y}] 更新 Persona 数据失败:`,i),!1}}async function da(t,e,a=null){const i=String(e||"").trim();if(!t||!i)return null;let n=t.description||"";if(t.isActive){const s=document.querySelector("#persona_description");s&&typeof s.value=="string"&&(n=s.value)}const l=t.lorebook||"",d={};if(l)try{const s=await de(l);for(const[r,c]of Object.entries(s?.entries||{}))c&&typeof c=="object"&&(d[r]={disable:!!c.disable,constant:!!c.constant})}catch(s){console.warn(`[${Y}] 快照读取主世界书条目状态跳过:`,s)}return{id:a||`preset_${Date.now()}_${Math.random().toString(36).slice(2,6)}`,name:i,updatedAt:Date.now(),description:n,lorebook:l,primaryEntryStates:d,extraWorldbooks:structuredClone(t.meta.extraWorldbooks||[]),traits:structuredClone(t.meta.traits||[])}}async function ye(t,e){if(!t)return!1;const a=nt(t.avatarId),i=a.presets.find(s=>s.id===e);if(!i)return!1;a.extraWorldbooks=structuredClone(i.extraWorldbooks||[]),a.traits=structuredClone(i.traits||[]),a.activePresetId=i.id;const n=i.lorebook!==void 0?i.lorebook:t.lorebook,l=i.description!==void 0?i.description:t.description;ve(t.avatarId,{description:l,lorebook:n});const d=i.primaryEntryStates;if(n&&d&&typeof d=="object"&&Object.keys(d).length>0)try{const s=await de(n);let r=!1;for(const[c,p]of Object.entries(d))s?.entries?.[c]&&p&&(!!s.entries[c].disable!=!!p.disable&&(s.entries[c].disable=!!p.disable,r=!0),!!s.entries[c].constant!=!!p.constant&&(s.entries[c].constant=!!p.constant,r=!0));r&&await Lt(n,s)}catch(s){console.warn(`[${Y}] 还原快照主世界书条目开关失败:`,s)}return q(),U(),globalThis.toastr?.success?.(`已切换至状态快照「${i.name}」`),!0}async function pa(t,{customName:e="",fromPreset:a=null}={}){if(!t)return null;await ft();const i=a?`${t.name} (${a.name})`:`${t.name} (变体)`,n=e||await he("输入克隆出的新 User 变体名称",i,{subtitle:"将连同头像、世界书、随身设定与状态快照完整克隆"});if(!n||!n.trim())return null;const l=n.trim(),d=l.replace(/[^a-zA-Z0-9]/g,"").slice(0,20)||"variant",s=`${Date.now()}-${d}.png`,r=z(),c=r.powerUserSettings;try{let _=null;for(const A of[t.avatarUrl,`/User Avatars/${encodeURIComponent(t.avatarId)}`,"/img/ai4.png"])if(A)try{const k=await fetch(A);if(k.ok){_=await k.blob();break}}catch{}if(_){const A=new File([_],"avatar.png",{type:_.type||"image/png"}),k=new FormData;k.append("avatar",A),k.append("overwrite_name",s);const T=typeof r.getRequestHeaders=="function"?{...r.getRequestHeaders({omitContentType:!0})}:{};delete T["Content-Type"],delete T["content-type"],await fetch("/api/avatars/upload",{method:"POST",headers:T,cache:"no-cache",body:k})}}catch(_){console.warn(`[${Y}] 克隆头像上传警告（将继续写入人设记录）:`,_)}const p=a&&a.description!==void 0?a.description:t.description||"",m=a&&a.lorebook!==void 0?a.lorebook:t.lorebook||"",h=c?.persona_descriptions?.[t.avatarId]||{},f=h.position??0,y=h.depth??2,u=h.role??0;if(typeof o.hostPersonasModule?.initPersona=="function")try{await o.hostPersonasModule.initPersona(s,l,p,"",{position:f,depth:y,role:u,lorebook:m})}catch{}c&&(c.personas||(c.personas={}),c.persona_descriptions||(c.persona_descriptions={}),c.personas[s]=l,c.persona_descriptions[s]={description:p,position:f,depth:y,role:u,lorebook:m,title:"",connections:structuredClone(h.connections||[])});const b=G(),w=t.meta,v=st(w);b.profiles[s]={favorite:!!w.favorite,group:v[0]||"",groups:[...v],tags:[...w.tags||[]],boundCharacters:[...w.boundCharacters||[]],note:w.note||"",extraWorldbooks:structuredClone(a?a.extraWorldbooks||[]:w.extraWorldbooks||[]),traits:structuredClone(a?a.traits||[]:w.traits||[]),presets:structuredClone(w.presets||[]),activePresetId:a?a.id:w.activePresetId||""};for(const _ of w.boundCharacters||[])await It(s,_);q(),o.diskAvatarSet instanceof Set&&o.diskAvatarSet.add(s),await bt();try{await o.hostPersonasModule?.getUserAvatars?.(!0,s)}catch{}return o.selectedAvatarId=s,U(),globalThis.toastr?.success?.(`已完整克隆变体「${l}」`),s}function Ja(t,e){const a=typeof e=="string"?e:JSON.stringify(e,null,2),i=new Blob([a],{type:"application/json"}),n=URL.createObjectURL(i),l=document.createElement("a");l.href=n,l.download=t,l.style.display="none",document.body.appendChild(l),l.click(),l.remove(),setTimeout(()=>URL.revokeObjectURL(n),15e3)}function Qa(t){return new Promise((e,a)=>{if(typeof FileReader=="function"){const i=new FileReader;i.onload=()=>e(String(i.result||"")),i.onerror=()=>a(i.error||new Error("FileReader 读取失败")),i.readAsDataURL(t);return}t.arrayBuffer().then(i=>{const n=new Uint8Array(i);let l="";for(let s=0;s<n.length;s++)l+=String.fromCharCode(n[s]);const d=typeof btoa=="function"?btoa(l):globalThis.Buffer?.from(i).toString("base64")||"";e(`data:${t.type||"image/png"};base64,${d}`)}).catch(a)})}function Ka(t){const e=String(t||"").trim().match(/^data:([^;,]+)?(;base64)?,(.*)$/s);if(!e)return null;const a=e[1]||"image/png",i=!!e[2],n=e[3]||"";try{if(i){const l=typeof atob=="function"?atob(n):globalThis.Buffer?.from(n,"base64").toString("binary")||"",d=new Uint8Array(l.length);for(let s=0;s<l.length;s++)d[s]=l.charCodeAt(s);return new Blob([d],{type:a})}return new Blob([decodeURIComponent(n)],{type:a})}catch{return null}}async function Ya(t){const e=/^https?:\/\//i.test(String(t.avatarUrl||""))?String(t.avatarUrl):"";if(String(t.avatarUrl||"").startsWith("data:image/")&&!ct(t.avatarUrl))return{avatarDataUri:t.avatarUrl,externalAvatarUrl:e};const a=[`/User Avatars/${encodeURIComponent(t.avatarId)}`,t.avatarUrl].filter(Boolean);for(const i of a)try{const n=await fetch(i);if(!n.ok)continue;const l=await n.blob();if(!l||l.size<=68)continue;const d=await Qa(l);if(d&&!ct(d))return{avatarDataUri:d,externalAvatarUrl:e}}catch{}return{avatarDataUri:"",externalAvatarUrl:e}}async function ua(t){const e=(Array.isArray(t)?t:[t]).map(f=>String(f||"").trim()).filter(Boolean);if(e.length===0)return globalThis.toastr?.warning?.("请先选择要导出的 User 人设"),!1;const a=X(),i=new Map(a.map(f=>[f.avatarId,f])),n=e.map(f=>i.get(f)).filter(Boolean);if(n.length===0)return globalThis.toastr?.warning?.("未找到要导出的 User 人设"),!1;const l=new Set;for(const f of n){f.lorebook&&l.add(f.lorebook);for(const y of f.meta?.extraWorldbooks||[])y?.name&&l.add(y.name);for(const y of f.meta?.presets||[])y?.lorebook&&l.add(y.lorebook)}let d=!1;if(l.size>0){const f=[...l].slice(0,3).join("、");d=await $t("附带打包关联世界书？",`检测到所选人设关联了 ${l.size} 本世界书（${f}${l.size>3?"…":""}）。点「确定」将世界书条目一并打包方便好友导入；点「否/取消」仅导出人设与头像。`)}const s=z().powerUserSettings||globalThis.power_user||{},r=[];for(const f of n){let y=f.description||"";if(f.isActive){const v=document.querySelector("#persona_description");v&&typeof v.value=="string"&&(y=v.value)}const u=s.persona_descriptions?.[f.avatarId]||{},{avatarDataUri:b,externalAvatarUrl:w}=await Ya(f);r.push({name:f.name,originalAvatarId:f.avatarId,avatarDataUri:b,externalAvatarUrl:w,description:y,lorebook:f.lorebook||"",position:u.position??0,depth:u.depth??2,role:u.role??0,title:u.title??f.title??"",profile:{favorite:!!f.meta?.favorite,group:st(f.meta)[0]||"",groups:[...st(f.meta)],tags:[...f.meta?.tags||[]],note:f.meta?.note||"",extraWorldbooks:structuredClone(f.meta?.extraWorldbooks||[]),traits:structuredClone(f.meta?.traits||[]),presets:structuredClone(f.meta?.presets||[]),activePresetId:f.meta?.activePresetId||""}})}const c={};if(d)for(const f of l)try{const y=await de(f);y&&typeof y=="object"&&(c[f]=y)}catch(y){console.warn(`[${Y}] 导出分享包读取世界书「${f}」跳过:`,y)}const p={format:"st-persona-wardrobe-share-pack",version:1,exportedAt:new Date().toISOString(),personas:r,bundledWorldbooks:c},m=new Date().toISOString().slice(0,10);let h=`persona-share-pack-${r.length}items-${m}.json`;return r.length===1&&(h=`persona-share-${String(r[0].name||"user").replace(/[\\/:*?"<>|]/g,"_").trim().slice(0,32)||"user"}.json`),Ja(h,p),globalThis.toastr?.success?.(`已导出 ${r.length} 个人设分享包${Object.keys(c).length?`（含 ${Object.keys(c).length} 本世界书）`:""}`),!0}async function Xa(t){if(!t||typeof t!="object")throw new Error("无效的 JSON 文件内容");if(!Array.isArray(t.personas)&&t.profiles&&typeof t.profiles=="object"){const r=G();return Array.isArray(t.groups)&&(r.groups=[...new Set([...r.groups,...t.groups])]),Object.assign(r.profiles,t.profiles),M(),q(),U(),globalThis.toastr?.success?.("检测到整库配置备份，已合并恢复分组与配置"),[]}if(!Array.isArray(t.personas)||t.personas.length===0)throw new Error("分享包中未找到有效的人设数据 (personas)");await ft();const e=z(),a=e.powerUserSettings||globalThis.power_user,i=G();let n=0;if(t.bundledWorldbooks&&typeof t.bundledWorldbooks=="object"){const r=new Set(Ne());for(const[c,p]of Object.entries(t.bundledWorldbooks)){const m=String(c||"").trim();if(!(!m||!p||typeof p!="object")&&!r.has(m))try{await Lt(m,p),r.add(m),n++}catch(h){console.warn(`[${Y}] 导入附带世界书「${m}」跳过:`,h)}}}const l=[],d=Date.now();for(let r=0;r<t.personas.length;r++){const c=t.personas[r];if(!c||typeof c!="object")continue;const p=String(c.name||`导入人设_${r+1}`).trim()||`导入人设_${r+1}`,m=p.replace(/[^a-zA-Z0-9]/g,"").slice(0,18)||"persona",h=`${d+r}-${m}.png`;let f=c.avatarDataUri?Ka(c.avatarDataUri):null,y=!!(f&&f.size>68);if(!f)try{const E=await fetch("/img/ai4.png");E.ok&&(f=await E.blob())}catch{}if(f)try{const E=new File([f],"avatar.png",{type:f.type||"image/png"}),I=new FormData;I.append("avatar",E),I.append("overwrite_name",h);const P=typeof e.getRequestHeaders=="function"?{...e.getRequestHeaders({omitContentType:!0})}:{};delete P["Content-Type"],delete P["content-type"],await fetch("/api/avatars/upload",{method:"POST",headers:P,cache:"no-cache",body:I})}catch(E){console.warn(`[${Y}] 导入人设头像上传告警 (${p}):`,E)}const u=String(c.description??""),b=String(c.lorebook??""),w=Number.isFinite(Number(c.position))?Number(c.position):0,v=Number.isFinite(Number(c.depth))?Number(c.depth):2,_=Number.isFinite(Number(c.role))?Number(c.role):0,A=String(c.title??"");if(typeof o.hostPersonasModule?.initPersona=="function")try{await o.hostPersonasModule.initPersona(h,p,u,A,{position:w,depth:v,role:_,lorebook:b})}catch{}a&&(a.personas||(a.personas={}),a.persona_descriptions||(a.persona_descriptions={}),a.personas[h]=p,a.persona_descriptions[h]={description:u,position:w,depth:v,role:_,lorebook:b,title:A,connections:[]});const k=c.profile&&typeof c.profile=="object"?c.profile:{},T=st(k);for(const E of T)i.groups.includes(E)||i.groups.push(E),o.collapsedSections.delete(`group:${E}`);!y&&/^https?:\/\//i.test(String(c.externalAvatarUrl||""))&&(i.avatarUrlCache[h]=String(c.externalAvatarUrl)),i.profiles[h]={favorite:!!k.favorite,group:T[0]||"",groups:[...T],tags:Array.isArray(k.tags)?k.tags.map(E=>String(E).trim()).filter(Boolean):[],boundCharacters:[],note:String(k.note||""),extraWorldbooks:Array.isArray(k.extraWorldbooks)?structuredClone(k.extraWorldbooks):[],traits:Array.isArray(k.traits)?structuredClone(k.traits):[],presets:Array.isArray(k.presets)?structuredClone(k.presets):[],activePresetId:String(k.activePresetId||""),lastUsedAt:Date.now(),usageStats:{chats:{},extraLiveMs:0}},o.diskAvatarSet instanceof Set&&o.diskAvatarSet.add(h),l.push(h)}ht(),q(),await bt();const s=l[l.length-1]||"";if(s){try{await o.hostPersonasModule?.getUserAvatars?.(!0,lt()||s)}catch{}o.selectedAvatarId=s}return M(),U(),globalThis.toastr?.success?.(`成功导入 ${l.length} 个人设${n?`（自动补齐 ${n} 本世界书）`:""}`),l}function Za(){let t=document.querySelector("#st_pw_share_pack_file_input");t||(t=document.createElement("input"),t.type="file",t.id="st_pw_share_pack_file_input",t.accept=".json,application/json",t.style.display="none",t.addEventListener("click",e=>e.stopPropagation()),t.addEventListener("change",async e=>{const a=e.target.files?.[0];if(a)try{const i=await a.text(),n=JSON.parse(i);await Xa(n)}catch(i){globalThis.toastr?.error?.(`导入分享包失败：${i.message}`)}finally{t.value=""}}),document.body.appendChild(t)),t.click()}async function _e(t,{fromWardrobeModal:e=!1,uid:a=null}={}){const i=String(t||"").trim();if(!i)return globalThis.toastr?.warning?.("当前未绑定世界书"),!1;await ft();const n=a!=null&&String(a).trim()!=="";let l=!1,d=!1;if(n&&typeof globalThis.__TAURITAVERN__?.api?.worldInfo?.openEntry=="function")try{const s=Number.isFinite(Number(a))?Number(a):String(a).trim();(await globalThis.__TAURITAVERN__.api.worldInfo.openEntry({world:i,uid:s}))?.opened&&(l=!0,d=!0)}catch(s){console.warn(`[${Y}] TauriTavern worldInfo.openEntry 降级:`,s)}if(!l&&typeof o.hostWorldInfoModule?.openWorldInfoEditor=="function")try{await o.hostWorldInfoModule.openWorldInfoEditor(i),l=!0}catch{}if(!l){const s=document.querySelector("#WorldInfo")||document.querySelector("#world_info");s&&!ma(s)&&(document.querySelector("#WIDrawerIcon")||document.querySelector("#WI_button .drawer-toggle")||document.querySelector("#WI_button"))?.click();try{const c=z();typeof c.reloadWorldInfoEditor=="function"&&c.reloadWorldInfoEditor(i,!0)}catch{}const r=document.querySelector("#world_editor_select");if(r){let c=null;for(const p of r.options){const m=(p.textContent||"").trim(),h=(p.value||"").trim();if(m===i||h===i){c=p.value;break}}c!==null&&(r.value=c,globalThis.jQuery?globalThis.jQuery(r).trigger("change"):r.dispatchEvent(new Event("change",{bubbles:!0})),l=!0)}}if(!l)return globalThis.toastr?.warning?.(`未找到世界书「${i}」`),!1;if(n&&!d){const s=String(a).trim();setTimeout(()=>{try{const r=CSS.escape?CSS.escape(s):s.replaceAll('"','\\"'),c=document.querySelector(`#world_popup_entries_list .world_entry[uid="${r}"], #world_popup_entries_list [uid="${r}"]`);c instanceof HTMLElement&&(c.scrollIntoView({behavior:"smooth",block:"center"}),c.style.outline="2px solid rgba(255, 215, 110, 0.75)",setTimeout(()=>{c.style.outline=""},1800))}catch{}},220)}if(e){const s=document.querySelector("#stm_pw_wardrobe_modal");s&&!s.classList.contains("st-pw-hidden")?(s.classList.add("st-pw-hidden"),We(i,{returnTo:"modal"})):We(i,{returnTo:"native"})}else We(i,{returnTo:"native"});return!0}function ma(t){if(!t)return!1;const e=window.getComputedStyle(t);return e.display!=="none"&&e.visibility!=="hidden"&&t.offsetHeight>0}function Wt(t){!t||t.dataset.backdropBound==="1"||(t.dataset.backdropBound="1",t.addEventListener("click",e=>{e.target===t&&!t.classList.contains("stm-embedded-wardrobe")&&t.classList.add("st-pw-hidden")}),t.addEventListener("mousedown",e=>{e.stopPropagation()}),t.addEventListener("touchstart",e=>{e.stopPropagation()},{passive:!0}))}function ba(){const t=["#st_pw_group_member_modal","#st_pw_chat_picker_modal","#st_pw_preview_modal","#st_pw_wb_inspector_modal","#stm_pw_wardrobe_modal"];for(const e of t){const a=document.querySelector(e);if(!(a&&e==="#stm_pw_wardrobe_modal"&&a.classList.contains("stm-embedded-wardrobe"))&&a&&!a.classList.contains("st-pw-hidden"))return a.classList.add("st-pw-hidden"),!0}return!1}function Kt({fromWandClick:t=!1}={}){if(Yt(),!t){const i=document.querySelector("#extensionsMenu"),n=document.querySelector("#extensionsMenuButton");i&&window.getComputedStyle(i).display!=="none"&&(n?n.click():i.style.display="none")}(!o.diskAvatarFetched||!o.diskAvatarSet||o.diskAvatarSet.size===0)&&bt().then(()=>{M(),U()});const e=document.querySelector("#PersonaManagement"),a=document.querySelector("#persona-management-button > .drawer-toggle")||document.querySelector("#persona-management-button .drawer-icon");return e&&a?(e.classList.contains("openDrawer")||a.click(),xt(),!0):($e(),!1)}function We(t,{returnTo:e="native"}={}){Yt();const a=document.createElement("div");a.id="st_pw_return_pill",a.className="menu_button st-pw-return-pill",a.innerHTML=`
    <span class="st-pw-return-pill-main" title="返回 User 人设栏目">
      <i class="fa-solid fa-arrow-left"></i>
      <span>返回人设管理 (${C(t)})</span>
    </span>
    <span class="st-pw-return-pill-close" title="关闭此悬浮按钮">
      <i class="fa-solid fa-xmark"></i>
    </span>
  `,a.querySelector(".st-pw-return-pill-main")?.addEventListener("click",i=>{i.stopPropagation(),Yt(),e==="modal"?$e():Kt()}),a.querySelector(".st-pw-return-pill-close")?.addEventListener("click",i=>{i.stopPropagation(),Yt()}),document.body.appendChild(a),o.minimizedReturnPill=a}function Yt(){o.minimizedReturnPill&&(o.minimizedReturnPill.remove(),o.minimizedReturnPill=null),document.querySelector("#st_pw_return_pill")?.remove()}async function de(t){const e=String(t||"").trim();if(!e)throw new Error("世界书名称为空");const a=z();if(typeof a.loadWorldInfo=="function"){const d=await a.loadWorldInfo(e);if(d&&typeof d=="object")return(!d.entries||typeof d.entries!="object")&&(d.entries={}),o.worldbookCache.set(e,{fetchedAt:Date.now(),data:d}),d}const i=typeof a.getRequestHeaders=="function"?a.getRequestHeaders():{"Content-Type":"application/json"},n=await fetch("/api/worldinfo/get",{method:"POST",headers:i,body:JSON.stringify({name:e})});if(!n.ok)throw new Error(`读取世界书「${e}」失败 (HTTP ${n.status})`);const l=await n.json();if(!l||typeof l!="object")throw new Error(`世界书「${e}」返回格式无效`);return(!l.entries||typeof l.entries!="object")&&(l.entries={}),o.worldbookCache.set(e,{fetchedAt:Date.now(),data:l}),l}async function Lt(t,e){const a=String(t||"").trim();if(!a||!e)throw new Error("世界书名称或数据为空");const i=z();if(typeof i.saveWorldInfo=="function")return await i.saveWorldInfo(a,e,!0),o.worldbookCache.set(a,{fetchedAt:Date.now(),data:e}),i.reloadWorldInfoEditor?.(a,!1),!0;const n=typeof i.getRequestHeaders=="function"?i.getRequestHeaders():{"Content-Type":"application/json"},l=await fetch("/api/worldinfo/edit",{method:"POST",headers:n,body:JSON.stringify({name:a,data:e})});if(!l.ok)throw new Error(`保存世界书「${a}」失败 (HTTP ${l.status})`);o.worldbookCache.set(a,{fetchedAt:Date.now(),data:e});const d=document.querySelector("#world_editor_select");if(d){const s=d.options?.[d.selectedIndex];s&&(s.textContent.trim()===a||s.value===a)&&globalThis.jQuery?.(d).trigger("change")}return!0}async function ts(t){const e=String(t||"").trim();if(!e){globalThis.toastr?.warning?.("请先选择一本世界书");return}let a=document.querySelector("#st_pw_wb_inspector_modal");a||(a=document.createElement("div"),a.id="st_pw_wb_inspector_modal",a.className="st-pw-modal-backdrop",document.body.appendChild(a)),Wt(a),a.classList.remove("st-pw-hidden"),a.innerHTML=`
    <div class="st-pw-wb-dialog" role="dialog" aria-modal="true">
      <div class="st-pw-modal-header">
        <div class="st-pw-header-left">
          <span class="st-pw-modal-title">${C(e)}</span>
          <span class="st-pw-header-meta">读取中…</span>
        </div>
        <div class="st-pw-modal-header-actions">
          <button type="button" class="menu_button st-pw-mini-btn st-pw-close-wb-modal" title="关闭"><i class="fa-solid fa-xmark"></i> 关闭</button>
        </div>
      </div>
      <div class="st-pw-wb-body st-pw-loading-state">
        正在加载「${C(e)}」…
      </div>
    </div>
  `,a.querySelector(".st-pw-close-wb-modal")?.addEventListener("click",()=>{a.classList.add("st-pw-hidden")});try{const i=await de(e);es(a,e,i)}catch(i){const n=a.querySelector(".st-pw-wb-body");n&&(n.innerHTML=`
        <div class="st-pw-error-box">
          <p>读取失败：${C(i.message)}</p>
          <button type="button" class="menu_button st-pw-fallback-jump-btn">
            在酒馆世界书编辑器中打开
          </button>
        </div>
      `,n.querySelector(".st-pw-fallback-jump-btn")?.addEventListener("click",()=>{a.classList.add("st-pw-hidden"),_e(e,{fromWardrobeModal:!0})}))}}function es(t,e,a){let i="",n="all",l=null;function d(){const r=a.entries||{};return Object.entries(r).map(([c,p])=>({_key:c,uid:p.uid??Number(c),comment:String(p.comment??""),keyList:Array.isArray(p.key)?p.key:[],content:String(p.content??""),constant:!!p.constant,disable:!!p.disable,order:Number(p.order??100),depth:Number(p.depth??4),raw:p})).sort((c,p)=>p.order-c.order||Number(c.uid)-Number(p.uid))}function s(){const r=d(),c=r.filter(u=>!u.disable).length,p=r.filter(u=>!u.disable&&u.constant).length,m=c-p,h=r.length-c,f=i.trim().toLowerCase(),y=r.filter(u=>n==="enabled"&&u.disable||n==="constant"&&(u.disable||!u.constant)||n==="keyword"&&(u.disable||u.constant)||n==="disabled"&&!u.disable?!1:f?u.comment.toLowerCase().includes(f)||u.keyList.join(", ").toLowerCase().includes(f)||u.content.toLowerCase().includes(f):!0);t.innerHTML=`
      <div class="st-pw-wb-dialog" role="dialog" aria-modal="true">
        <div class="st-pw-modal-header">
          <div class="st-pw-header-left">
            <span class="st-pw-modal-title">${C(e)}</span>
            <span class="st-pw-header-meta">${c} / ${r.length} 启用</span>
          </div>
          <div class="st-pw-modal-header-actions">
            <button type="button" class="menu_button st-pw-mini-btn st-pw-wb-jump-host-btn" title="在酒馆原生世界书面板中打开">
              <i class="fa-solid fa-arrow-up-right-from-square"></i> 原生编辑器
            </button>
            <button type="button" class="menu_button st-pw-mini-btn st-pw-wb-add-entry-btn">
              <i class="fa-solid fa-plus"></i> 新建条目
            </button>
            <button type="button" class="menu_button st-pw-mini-btn st-pw-close-wb-modal" title="关闭">
              <i class="fa-solid fa-xmark"></i> 关闭
            </button>
          </div>
        </div>

        <div class="st-pw-wb-toolbar">
          <input type="search" class="text_pole st-pw-wb-search-input" placeholder="搜索标题、关键词或内容…" value="${g(i)}" />
          <div class="st-pw-wb-filter-tabs">
            <button type="button" class="st-pw-filter-pill ${n==="all"?"active":""}" data-filter="all">全部 (${r.length})</button>
            <button type="button" class="st-pw-filter-pill ${n==="constant"?"active":""}" data-filter="constant">常驻 (${p})</button>
            <button type="button" class="st-pw-filter-pill ${n==="keyword"?"active":""}" data-filter="keyword">关键词 (${m})</button>
            <button type="button" class="st-pw-filter-pill ${n==="disabled"?"active":""}" data-filter="disabled">停用 (${h})</button>
          </div>
          <div class="st-pw-wb-bulk-btns">
            <button type="button" class="menu_button st-pw-mini-btn st-pw-wb-enable-all">全开</button>
            <button type="button" class="menu_button st-pw-mini-btn st-pw-wb-disable-all">全关</button>
          </div>
        </div>

        <div class="st-pw-wb-list">
          ${y.length===0?'<div class="st-pw-empty-state">无匹配条目</div>':y.map(u=>{const b=l===String(u._key),w=u.constant?"is-constant":"is-keyword",v=u.constant?"常驻":"关键词",_=u.constant?"":u.keyList.length?u.keyList.join(", "):"未设关键词";return`
                      <div class="st-pw-wb-row ${u.disable?"is-disabled":""} ${b?"is-expanded":""}" data-entry-key="${g(u._key)}">
                        <div class="st-pw-wb-row-bar">
                          <input type="checkbox" class="st-pw-wb-toggle-enable" data-entry-key="${g(u._key)}" ${u.disable?"":"checked"} title="启用/停用" />
                          <button type="button" class="st-pw-mode-tag ${w} st-pw-wb-toggle-constant" data-entry-key="${g(u._key)}" title="点击切换常驻 / 关键词触发">
                            <span class="st-pw-dot"></span>${v}
                          </button>
                          <div class="st-pw-wb-row-title st-pw-wb-expand-trigger" data-entry-key="${g(u._key)}">
                            <span class="st-pw-entry-name">${C(u.comment||`(未命名 #${u.uid})`)}</span>
                            ${_?`<span class="st-pw-entry-keys">${C(_)}</span>`:""}
                          </div>
                          <span class="st-pw-entry-order" title="插入顺序 (Order)">#${u.order}</span>
                          <button type="button" class="st-pw-icon-btn st-pw-wb-jump-entry-btn" data-entry-uid="${g(u.uid??u._key)}" title="在酒馆世界书编辑器中定位此条目">
                            <i class="fa-solid fa-arrow-up-right-from-square"></i>
                          </button>
                          <button type="button" class="st-pw-icon-btn st-pw-wb-expand-trigger" data-entry-key="${g(u._key)}" title="展开/收起编辑">
                            <i class="fa-solid fa-chevron-${b?"up":"down"}"></i>
                          </button>
                        </div>
                        ${b?`
                              <div class="st-pw-wb-row-detail">
                                <div class="st-pw-wb-detail-grid">
                                  <div>
                                    <label>标题</label>
                                    <input type="text" class="text_pole st-pw-edit-comment" value="${g(u.comment)}" />
                                  </div>
                                  <div>
                                    <label>触发关键词（逗号分隔）</label>
                                    <input type="text" class="text_pole st-pw-edit-keys" value="${g(u.keyList.join(", "))}" placeholder="${u.constant?"当前为常驻模式，无需关键词":"输入触发词…"}" />
                                  </div>
                                  <div>
                                    <label>权重顺序 (Order)</label>
                                    <input type="number" class="text_pole st-pw-edit-order" value="${g(u.order)}" />
                                  </div>
                                </div>
                                <div class="st-pw-form-row">
                                  <label>内容 (${u.content.length} 字)</label>
                                  <textarea class="text_pole st-pw-edit-content" rows="6">${C(u.content)}</textarea>
                                </div>
                                <div class="st-pw-editor-footer">
                                  <button type="button" class="menu_button st-pw-delete-entry-btn" data-entry-key="${g(u._key)}">
                                    删除条目
                                  </button>
                                  <button type="button" class="menu_button st-pw-primary-btn st-pw-save-entry-btn" data-entry-key="${g(u._key)}">
                                    保存修改
                                  </button>
                                </div>
                              </div>
                            `:""}
                      </div>
                    `}).join("")}
        </div>
      </div>
    `,t.querySelector(".st-pw-close-wb-modal")?.addEventListener("click",()=>{t.classList.add("st-pw-hidden")}),t.querySelector(".st-pw-wb-jump-host-btn")?.addEventListener("click",()=>{t.classList.add("st-pw-hidden"),_e(e,{fromWardrobeModal:!0})}),t.querySelector(".st-pw-wb-search-input")?.addEventListener("input",u=>{i=u.target.value;const b=u.target.selectionStart;s();const w=t.querySelector(".st-pw-wb-search-input");w&&(w.focus(),w.setSelectionRange(b,b))}),t.querySelectorAll(".st-pw-filter-pill").forEach(u=>{u.addEventListener("click",()=>{n=u.getAttribute("data-filter")||"all",s()})}),t.querySelector(".st-pw-wb-add-entry-btn")?.addEventListener("click",async()=>{const u=Object.keys(a.entries||{}).map(Number).filter(Number.isFinite),b=u.length?Math.max(...u)+1:0,w=String(b);a.entries[w]={uid:b,key:[],keysecondary:[],comment:`新条目 #${b+1}`,content:"",constant:!0,vectorized:!1,selective:!0,selectiveLogic:0,addMemo:!0,order:100,position:0,disable:!1,excludeRecursion:!1,preventRecursion:!1,delayUntilRecursion:!1,probability:100,useProbability:!0,depth:4,group:"",groupOverride:!1,groupWeight:100,scanDepth:null,caseSensitive:null,matchWholeWords:null,useGroupScoring:null,automationId:"",role:null,sticky:0,cooldown:0,delay:0},l=w,n="all",await Lt(e,a),s()}),t.querySelector(".st-pw-wb-enable-all")?.addEventListener("click",async()=>{for(const u of y)a.entries?.[u._key]&&(a.entries[u._key].disable=!1);await Lt(e,a),s()}),t.querySelector(".st-pw-wb-disable-all")?.addEventListener("click",async()=>{for(const u of y)a.entries?.[u._key]&&(a.entries[u._key].disable=!0);await Lt(e,a),s()}),t.querySelectorAll(".st-pw-wb-toggle-enable").forEach(u=>{u.addEventListener("change",async b=>{const w=b.target.getAttribute("data-entry-key");w&&a.entries?.[w]&&(a.entries[w].disable=!b.target.checked,await Lt(e,a),s())})}),t.querySelectorAll(".st-pw-wb-toggle-constant").forEach(u=>{u.addEventListener("click",async b=>{b.stopPropagation();const w=u.getAttribute("data-entry-key");w&&a.entries?.[w]&&(a.entries[w].constant=!a.entries[w].constant,await Lt(e,a),s())})}),t.querySelectorAll(".st-pw-wb-jump-entry-btn").forEach(u=>{u.addEventListener("click",async b=>{b.stopPropagation();const w=u.getAttribute("data-entry-uid");t.classList.add("st-pw-hidden"),await _e(e,{fromWardrobeModal:!0,uid:w})})}),t.querySelectorAll(".st-pw-wb-expand-trigger").forEach(u=>{u.addEventListener("click",()=>{const b=u.getAttribute("data-entry-key");l=l===b?null:b,s()})}),t.querySelectorAll(".st-pw-save-entry-btn").forEach(u=>{u.addEventListener("click",async()=>{const b=u.getAttribute("data-entry-key"),w=u.closest(".st-pw-wb-row");if(!b||!w||!a.entries?.[b])return;const v=w.querySelector(".st-pw-edit-comment")?.value??"",_=w.querySelector(".st-pw-edit-keys")?.value??"",A=Number(w.querySelector(".st-pw-edit-order")?.value??100),k=w.querySelector(".st-pw-edit-content")?.value??"";a.entries[b].comment=v.trim(),a.entries[b].key=_.split(/[,，]/).map(T=>T.trim()).filter(Boolean),Number.isFinite(A)&&(a.entries[b].order=A),a.entries[b].content=k,await Lt(e,a),globalThis.toastr?.success?.("已保存"),l=null,s()})}),t.querySelectorAll(".st-pw-delete-entry-btn").forEach(u=>{u.addEventListener("click",async()=>{const b=u.getAttribute("data-entry-key");if(!b||!a.entries?.[b])return;const w=a.entries[b].comment||`#${b}`;await $t("删除世界书条目",`确定删除条目「${w}」吗？`)&&(delete a.entries[b],l=null,await Lt(e,a),s())})})}s()}async function ha(t=[]){const e=G();if(!e.enabled)return{blocks:[],summary:[]};const a=lt();if(!a)return{blocks:[],summary:[]};const i=nt(a),n=Math.max(1,Number(e.scanDepth)||5),l=t.filter(r=>r&&typeof r=="object"&&!r.is_system).slice(-n).map(r=>String(r?.mes??"")).join(`
`).toLowerCase(),d=[],s=[];for(const r of i.traits)if(!(!r||!r.enabled||!String(r.content||"").trim()))if(r.triggerMode==="keyword"){const c=String(r.keywords||"").split(/[,，]/).map(p=>p.trim().toLowerCase()).filter(Boolean).find(p=>l.includes(p));if(!c)continue;d.push(`[${r.title||"设定"}]
${r.content.trim()}`),s.push({type:"trait",title:r.title||"未命名设定",reason:`关键词: ${c}`})}else d.push(`[${r.title||"设定"}]
${r.content.trim()}`),s.push({type:"trait",title:r.title||"未命名设定",reason:"常驻"});for(const r of i.extraWorldbooks)if(!(!r||!r.enabled||!r.name))try{let c=o.worldbookCache.get(r.name)?.data;c||(c=await de(r.name));const p=Object.values(c?.entries||{});for(const m of p)if(!(!m||m.disable||!String(m.content||"").trim()))if(m.constant)d.push(m.content.trim()),s.push({type:"worldbook",book:r.name,title:m.comment||`#${m.uid}`,reason:"常驻"});else{const h=(Array.isArray(m.key)?m.key:[]).map(f=>String(f||"").trim().toLowerCase()).filter(Boolean).find(f=>l.includes(f));h&&(d.push(m.content.trim()),s.push({type:"worldbook",book:r.name,title:m.comment||`#${m.uid}`,reason:`关键词: ${h}`}))}}catch(c){console.warn(`[${Y}] 读取附加世界书「${r.name}」跳过:`,c)}return o.lastPromptInjectedSummary=s,{blocks:d,summary:s}}globalThis.PersonaWardrobe_interceptGeneration=async function(t,e,a,i){if(i!=="quiet")try{const{blocks:n}=await ha(Array.isArray(t)?t:[]);if(!n.length||!Array.isArray(t)||t.length===0)return;const l={is_user:!1,is_system:!1,name:"Persona Wardrobe",send_date:Date.now(),mes:n.join(`

`),extra:{isSmallSys:!0,source:Y}},d=Math.max(0,t.length-1);t.splice(d,0,l)}catch(n){console.error(`[${Y}] 生成拦截器执行异常:`,n)}};function $e(t=null){Yt();const e=document.querySelector("#extensionsMenu"),a=document.querySelector("#extensionsMenuButton");e&&window.getComputedStyle(e).display!=="none"&&(a?a.click():e.style.display="none"),(!o.diskAvatarFetched||!o.diskAvatarSet||o.diskAvatarSet.size===0)&&bt().then(()=>{M(),Ht({force:!0})});const i=X(),n=lt();t?o.selectedAvatarId=t:(!o.selectedAvatarId||!i.some(d=>d.avatarId===o.selectedAvatarId))&&(o.selectedAvatarId=n||i[0]?.avatarId||null);let l=document.querySelector("#stm_pw_wardrobe_modal");l||(l=document.createElement("div"),l.id="stm_pw_wardrobe_modal",l.className="st-pw-modal-backdrop",document.body.appendChild(l)),Wt(l),Ot(l),l.classList.remove("st-pw-hidden"),Ht({force:!0})}function fa(t,e,a,i){if(!o.multiSelectMode)return"";const n=o.multiSelectedIds.size,l=n===0?"disabled":"";return`
    <div class="st-pw-multi-bar">
      <div class="st-pw-multi-bar-top">
        <span class="st-pw-multi-count">已选 <strong class="st-pw-multi-count-num">${n}</strong> 项</span>
        <div class="st-pw-multi-quick-btns">
          <button type="button" class="menu_button st-pw-mini-btn st-pw-multi-select-visible" title="全选当前列表中的所有可见人设（配合搜索框使用更高效）">全选当前</button>
          <button type="button" class="menu_button st-pw-mini-btn st-pw-multi-invert-visible" title="反选当前列表中的可见人设">反选</button>
          <button type="button" class="menu_button st-pw-mini-btn st-pw-multi-clear" ${l}>清空</button>
          <button type="button" class="menu_button st-pw-mini-btn st-pw-multi-exit">退出</button>
        </div>
      </div>

      <div class="st-pw-multi-bar-actions">
        <select class="text_pole st-pw-multi-select-ctrl st-pw-multi-group-select" ${l} title="将已勾选的 User 一次性批量加入或移出分组（支持同时属于多个分组）">
          <option value="">批量分组操作…</option>
          ${(t.groups||[]).map(d=>`<option value="add:${g(d)}">加入分组：${C(d)}</option>`).join("")}
          <option value="__new__">+ 新建分组并加入…</option>
          ${o.activeFilter.startsWith("group:")?`<option value="remove:${g(o.activeFilter.slice(6))}">— 从当前分组「${C(o.activeFilter.slice(6))}」移出 —</option>`:""}
          <option value="__ungroup__">— 清空所选的全部自定义分组 —</option>
        </select>

        <select class="text_pole st-pw-multi-select-ctrl st-pw-multi-char-select" ${l} title="将已勾选的 User 一次性绑定到角色卡或清空绑定">
          <option value="">批量角色绑定…</option>
          ${a?`<option value="${g(a)}">★ 绑到当前：${C(a)}</option>`:""}
          ${e.filter(d=>d.name!==a).map(d=>`<option value="${g(d.name)}">绑到角色：${C(d.name)}</option>`).join("")}
          <option value="__custom_char__">+ 手动输入角色名绑定…</option>
          <option value="__clear_all_chars__">— 清空所选的全部角色绑定 —</option>
        </select>

        <select class="text_pole st-pw-multi-select-ctrl st-pw-multi-book-select" ${l} title="为已勾选的 User 批量设置或解绑主世界书">
          <option value="">批量设世界书…</option>
          ${i.map(d=>`<option value="${g(d)}">设为主书：${C(d)}</option>`).join("")}
          <option value="__clear_book__">— 解绑主世界书 —</option>
        </select>

        <button type="button" class="menu_button st-pw-mini-btn st-pw-multi-fav-on" ${l} title="批量设为收藏">
          <i class="fa-solid fa-star"></i> 收藏
        </button>
        <button type="button" class="menu_button st-pw-mini-btn st-pw-multi-fav-off" ${l} title="批量取消收藏">
          <i class="fa-regular fa-star"></i> 取消收藏
        </button>
        <button type="button" class="menu_button st-pw-mini-btn st-pw-multi-export" ${l} title="将已勾选的多个 User（含头像、描述、随身设定、状态快照）一键打包导出为分享包">
          <i class="fa-solid fa-file-export"></i> 导出分享包
        </button>
        <button type="button" class="menu_button st-pw-mini-btn st-pw-multi-delete" ${l} title="批量删除已勾选人设（自动保护当前使用中人设与系统默认人设）">
          <i class="fa-solid fa-trash-can"></i> 删除
        </button>
      </div>
    </div>
  `}function kt(t,e,{currentGroupName:a=""}={}){const i=!!o.multiSelectMode,n=i&&o.multiSelectedIds.has(t.avatarId),l=!i&&e===t.avatarId,d=t.meta.extraWorldbooks.filter(f=>f.enabled).length,s=t.meta.traits.filter(f=>f.enabled).length,r=Array.isArray(t.meta.presets)?t.meta.presets.length:0,c=Ut(t.avatarId),p=c.charCount>0||c.chatCount>0||c.durationMs>0,m=jt(t.avatarId),h=o.whitePlaceholderIds.has(t.avatarId)&&!o.resolvedExternalAvatars.has(t.avatarId)&&!G().avatarUrlCache?.[t.avatarId];return`
    <div class="st-pw-persona-item ${i?"is-multi-mode":""} ${n?"is-multi-checked":""} ${l?"is-selected":""} ${t.isActive?"is-active-user":""}" data-avatar-id="${g(t.avatarId)}">
      ${i?`<input type="checkbox" class="st-pw-multi-check" data-avatar-id="${g(t.avatarId)}" ${n?"checked":""} aria-label="勾选 ${g(t.name)}" />`:""}
      <img class="st-pw-item-avatar b-loaded loaded ${h?"st-pw-placeholder-pending":""}" src="${g(t.avatarUrl)}" data-real-src="${g(t.avatarUrl)}" data-no-lazy="1" data-loaded="true" data-avatar-id="${g(t.avatarId)}" data-fallback-src="${g(m)}" decoding="async" alt="" />
      <div class="st-pw-item-main">
        <div class="st-pw-item-title-line">
          <span class="st-pw-item-name" title="${g(t.name)}">${C(t.name)}</span>
          ${t.title?`<span class="st-pw-tiny-tag" title="人设称号/副标题：${g(t.title)}">${C(t.title)}</span>`:""}
          ${ta(t.meta,{excludeGroup:a,maxVisible:1})}
          ${t.isLukerCharacterOnly?'<span class="st-pw-tiny-tag" title="Luker 角色卡专属人设 (Character Only)">卡内专属</span>':""}
        </div>
        <div class="st-pw-item-sub-line">
          ${t.lorebook?`<span class="st-pw-item-book">${C(t.lorebook)}</span>`:'<span class="st-pw-muted">未绑书</span>'}
          ${d?`<span>+${d}书</span>`:""}
          ${s?`<span>· ${s}设定</span>`:""}
          ${r?`<span>· ${r}快照</span>`:""}
          ${(t.meta.boundCharacters?.length||0)===1?`<span title="绑定角色：${g(t.meta.boundCharacters[0])}">· 绑:${C(t.meta.boundCharacters[0])}</span>`:(t.meta.boundCharacters?.length||0)>=2?`<span title="${g(t.meta.boundCharacters.join(" / "))}">· 绑${t.meta.boundCharacters.length}卡</span>`:""}
          ${p?`<span class="st-pw-usage-badge" title="已聊 ${c.charCount} 个角色卡 · ${c.chatCount} 个聊天档 · 累计 ${xe(c.durationMs)}">· ${c.charCount}角/${c.chatCount}档/${Te(c.durationMs)}</span>`:""}
        </div>
      </div>
      <div class="st-pw-item-actions">
        <button type="button" class="st-pw-fav-btn ${t.meta.favorite?"is-fav":""}" data-avatar-id="${g(t.avatarId)}" title="收藏">
          <i class="fa-${t.meta.favorite?"solid":"regular"} fa-star"></i>
        </button>
        ${t.isActive?'<span class="st-pw-active-label">当前</span>':i?"":`<button type="button" class="menu_button st-pw-mini-btn st-pw-use-persona-btn" data-avatar-id="${g(t.avatarId)}">使用</button>`}
      </div>
    </div>
  `}function dt(t,e){return e?[t.name,t.avatarId,t.description,t.lorebook,...st(t.meta),t.meta.note,...t.meta.tags||[],...t.meta.boundCharacters||[],...(t.meta.extraWorldbooks||[]).map(a=>a.name),...(t.meta.traits||[]).map(a=>`${a.title} ${a.keywords}`)].join(" ").toLowerCase().includes(e):!0}function wa(t,e,a,i){const n=t.filter(f=>f.isLukerCharacterOnly).length,l=t.length-n,d=t.filter(f=>f.meta.favorite).length,s=t.filter(f=>{const y=Ut(f.avatarId);return y.chatCount>0||y.durationMs>0}).length,r=[];o.lastExcludedOrphanCount>0&&r.push(`已过滤 ${o.lastExcludedOrphanCount} 条无头像残留`),o.lastMergedDuplicateCount>0&&r.push(`已合并 ${o.lastMergedDuplicateCount} 条跨卡同名重复`);const c=e.find(f=>f.isCurrentChar)||null,p=e.filter(f=>!f.isCurrentChar),m=p.length>=2,h=o.activeFilter.startsWith("char:")&&(!c||o.activeFilter!==c.id);return`
    <div class="st-pw-group-tabs">
      <button type="button" class="st-pw-filter-pill ${o.activeFilter==="all"?"active":""}" data-filter="all" title="所有去重后的真实人设总数">
        全部 (${t.length})
      </button>
      ${n>0?`
            <button type="button" class="st-pw-filter-pill ${o.activeFilter==="global"?"active":""}" data-filter="global" title="全局人设列表中的人设数量（与 Luker 原生全局列表一致）">
              全局 (${l})
            </button>
            <button type="button" class="st-pw-filter-pill ${o.activeFilter==="dedicated"?"active":""}" data-filter="dedicated" title="Luker 中设为 Character Only 仅保存在角色卡内部的人设">
              卡内专属 (${n})
            </button>
          `:""}
      ${s>0?`
            <button type="button" class="st-pw-filter-pill ${o.activeFilter==="chatted"?"active":""}" data-filter="chatted" title="有过聊天档记录的 User">
              已聊过 (${s})
            </button>
          `:""}
      <button type="button" class="st-pw-filter-pill ${o.activeFilter==="fav"?"active":""}" data-filter="fav">
        收藏 (${d})
      </button>
      ${c?`
            <button type="button" class="st-pw-filter-pill ${o.activeFilter===c.id?"active":""}" data-filter="${g(c.id)}" title="当前打开角色绑定的 User">
              <i class="fa-solid fa-user-tag"></i> ${C(c.name)} (${c.members.length})
            </button>
          `:""}
      ${m?`
            <select class="text_pole st-pw-char-filter-select ${h?"is-active-select":""}" title="按绑定角色筛选 User（避免大量连线角色撑满屏幕）">
              <option value="all">按角色筛选 (${e.length})…</option>
              ${e.map(f=>`<option value="${g(f.id)}" ${o.activeFilter===f.id?"selected":""}>${f.isCurrentChar?"★ ":""}${C(f.name)} (${f.members.length})</option>`).join("")}
            </select>
          `:p.map(f=>`
                  <button type="button" class="st-pw-filter-pill ${o.activeFilter===f.id?"active":""}" data-filter="${g(f.id)}" title="角色绑定的 User 自动分组">
                    <i class="fa-solid fa-user-tag"></i> ${C(f.name)} (${f.members.length})
                  </button>
                `).join("")}
      ${(()=>{const f=ee(a),y=o.activeFilter.startsWith("group:")||o.activeFilter.startsWith("gparent:");return f.length<=3&&a.length<=4?f.map(u=>u.kind==="parent"?`
                  <button type="button" class="st-pw-filter-pill ${o.activeFilter===u.sectionId?"active":""}" data-filter="${g(u.sectionId)}" title="筛选大类「${g(u.parentName)}」及其全部子分组">
                    <i class="fa-regular fa-folder-open"></i> ${C(u.parentName)} (${u.uniqueCount})
                  </button>
                `:`
                  <button type="button" class="st-pw-filter-pill ${o.activeFilter===u.group.id?"active":""}" data-filter="${g(u.group.id)}">
                    ${C(u.group.name)} (${u.group.members.length})
                  </button>
                `).join(""):`
          <select class="text_pole st-pw-char-filter-select st-pw-group-filter-select ${y?"is-active-select":""}" title="按自定义大类或子分组筛选 User">
            <option value="all">按分组筛选 (${a.length})…</option>
            ${f.map(u=>{if(u.kind==="leaf")return`<option value="${g(u.group.id)}" ${o.activeFilter===u.group.id?"selected":""}>📁 ${C(u.group.name)} (${u.group.members.length})</option>`;const b=`<option value="${g(u.sectionId)}" ${o.activeFilter===u.sectionId?"selected":""}>📁 ${C(u.parentName)} · 全部 (${u.uniqueCount})</option>`,w=u.children.map(v=>`<option value="${g(v.group.id)}" ${o.activeFilter===v.group.id?"selected":""}>　├ 📂 ${C(v.childName)} (${v.group.members.length})</option>`).join("");return b+w}).join("")}
          </select>
        `})()}
      ${(e.length>0||a.length>0)&&i.length>0?`<button type="button" class="st-pw-filter-pill ${o.activeFilter==="ungrouped"?"active":""}" data-filter="ungrouped">未分组 (${i.length})</button>`:""}
    </div>
    ${r.length>0?`<div class="st-pw-dedup-notice">${C(r.join(" · "))}</div>`:""}
  `}function ga({mode:t="inline",searchId:e,charSelectId:a,targetPersona:i,hostChars:n,currentCharName:l,settings:d,sameNameBuckets:s=[]}){const r=t==="inline",c=r?"st-pw-inline-create-btn":"st-pw-modal-create-btn",p=r?"st-pw-inline-upload-btn":"st-pw-modal-upload-btn",m=r?"st-pw-inline-add-group-btn":"st-pw-add-group-btn",h=d.sortBy||"default",f=d.viewMode||"standard",y=Array.isArray(s)?s.length:0;return`
    ${o.updateAvailable&&!o.updateDismissedThisSession?`
          <div class="st-pw-update-banner">
            <span class="st-pw-update-banner-text">
              <i class="fa-solid fa-bell"></i> 检测到 User 人设管理有新版本
            </span>
            <div class="st-pw-update-banner-actions">
              <button type="button" class="menu_button st-pw-mini-btn st-pw-primary-btn st-pw-do-self-update-btn" ${o.isUpdatingExtension?"disabled":""}>
                <i class="fa-solid fa-${o.isUpdatingExtension?"spinner fa-spin":"cloud-arrow-down"}"></i>
                ${o.isUpdatingExtension?"更新中…":"一键更新"}
              </button>
              <button type="button" class="st-pw-icon-btn st-pw-dismiss-update-btn" title="本次会话隐藏此更新条">
                <i class="fa-solid fa-xmark"></i>
              </button>
            </div>
          </div>
        `:""}
    <div class="st-pw-inline-left-top">
      <input type="text" id="${g(e)}" class="text_pole st-pw-sidebar-search" placeholder="搜索人设、分组、世界书…" value="${g(o.searchQuery)}" autocomplete="off" />
      <button type="button" class="menu_button st-pw-mini-btn st-pw-toggle-multi-btn ${o.multiSelectMode?"is-active-mode":""}" title="开启多选模式，批量移入分组、绑卡、绑世界书、导出分享包或删除">
        ${o.multiSelectMode?`完成${o.multiSelectedIds.size>0?` (${o.multiSelectedIds.size})`:""}`:"多选"}
      </button>
      <button type="button" class="menu_button st-pw-mini-btn st-pw-primary-btn ${c}" title="新建人设">
        + 新建
      </button>
      <button type="button" class="menu_button st-pw-mini-btn st-pw-toggle-more-tools-btn ${o.showLeftMoreTools?"is-active-mode":""}" title="更多工具（导入/导出、扫描聊天统计、同名成组、展开收起分组、更换头像等）">
        <i class="fa-solid fa-ellipsis"></i>
      </button>
    </div>

    ${o.showLeftMoreTools?`
          <div class="st-pw-left-more-drawer">
            <div class="st-pw-left-more-btns">
              <button type="button" class="menu_button st-pw-mini-btn ${p}" title="上传头像直接新建人设">
                <i class="fa-solid fa-image"></i> 头像新建
              </button>
              ${i?`
                    <button type="button" class="menu_button st-pw-mini-btn st-pw-change-avatar-btn" data-avatar-id="${g(i.avatarId)}" title="更换当前选中人设的头像">
                      <i class="fa-solid fa-camera-rotate"></i> 换头像
                    </button>
                    <button type="button" class="menu_button st-pw-mini-btn st-pw-export-persona-btn" data-avatar-id="${g(i.avatarId)}" title="将当前人设连同头像、描述、随身设定与快照导出为分享包">
                      <i class="fa-solid fa-file-export"></i> 导出当前
                    </button>
                  `:""}
              <button type="button" class="menu_button st-pw-mini-btn st-pw-import-share-pack-btn" title="导入单人设或多选人设分享包 (.json)">
                <i class="fa-solid fa-file-import"></i> 导入分享包
              </button>
              <button type="button" class="menu_button st-pw-mini-btn st-pw-scan-history-btn" ${o.isScanningHistory?"disabled":""} title="扫描全部历史聊天存档的使用时长与场次">
                <i class="fa-solid fa-${o.isScanningHistory?"spinner fa-spin":"chart-simple"}"></i> ${o.isScanningHistory?C(o.scanProgressText||"扫描中…"):"扫描统计"}
              </button>
              <button type="button" class="menu_button st-pw-mini-btn st-pw-toggle-samename-btn ${d.autoGroupSameName?"is-active-mode":""}" title="开启后，名字相同的多个人设（≥2 个同名）将自动归为一组">
                <i class="fa-solid fa-user-group"></i> 同名成组${y>0?` (${y})`:""}
              </button>
              <button type="button" class="menu_button st-pw-mini-btn st-pw-collapse-all-folders-btn" title="一键收起所有分组文件夹">
                收起分组
              </button>
              <button type="button" class="menu_button st-pw-mini-btn st-pw-expand-all-folders-btn" title="一键展开所有分组文件夹">
                展开分组
              </button>
              <button type="button" class="menu_button st-pw-mini-btn st-pw-sync-cloud-avatars-btn" title="同步刷新图床或云端头像缓存">
                刷新头像
              </button>
              ${r?`
                    <button type="button" class="menu_button st-pw-mini-btn st-pw-toggle-raw-list-btn" title="切换到酒馆原生平铺列表">
                      原生列表
                    </button>
                  `:""}
            </div>
            <div class="st-pw-sidebar-create-bar">
              <select id="${g(a)}" class="text_pole st-pw-flex-select" title="选一个角色卡，把多个人设绑到它下面自动归为一组">
                <option value="">+ 按角色绑一组人设…</option>
                ${l?`<option value="${g(l)}">当前角色：${C(l)}</option>`:""}
                ${n.filter(u=>u.name!==l).map(u=>`<option value="${g(u.name)}">${C(u.name)}</option>`).join("")}
              </select>
            </div>
          </div>
        `:""}

    <div class="st-pw-list-prefs-bar">
      <select class="text_pole st-pw-sort-select" title="选择人设排序方式">
        <option value="default" ${h==="default"?"selected":""}>排序：默认</option>
        <option value="recent" ${h==="recent"?"selected":""}>排序：最近使用</option>
        <option value="duration" ${h==="duration"?"selected":""}>排序：聊天时长</option>
        <option value="chats" ${h==="chats"?"selected":""}>排序：聊天档数</option>
        <option value="fav" ${h==="fav"?"selected":""}>排序：收藏优先</option>
        <option value="name" ${h==="name"?"selected":""}>排序：名称 A-Z</option>
      </select>
      <div class="st-pw-view-seg" role="group" aria-label="列表视图切换">
        <button type="button" class="st-pw-view-seg-btn ${f==="standard"?"active":""}" data-view-mode="standard" title="标准卡片"><i class="fa-solid fa-bars"></i></button>
        <button type="button" class="st-pw-view-seg-btn ${f==="compact"?"active":""}" data-view-mode="compact" title="紧凑单行"><i class="fa-solid fa-grip-lines"></i></button>
        <button type="button" class="st-pw-view-seg-btn ${f==="grid"?"active":""}" data-view-mode="grid" title="头像宫格"><i class="fa-solid fa-border-all"></i></button>
      </div>
      <button type="button" class="menu_button st-pw-mini-btn ${m}" title="新建自定义分组">
        + 新建组
      </button>
    </div>
  `}function Ht({force:t=!1}={}){const e=document.querySelector("#stm_pw_wardrobe_modal");if(!e||e.classList.contains("st-pw-hidden")||!t&&document.activeElement&&e.contains(document.activeElement)&&(document.activeElement.tagName==="INPUT"||document.activeElement.tagName==="TEXTAREA"||document.activeElement.tagName==="SELECT")&&document.activeElement.type!=="checkbox")return;const a=G(),i=X(),n=Ne(),l=re(),d=Ct()?.name||"",{characterGroups:s,customGroups:r,ungroupedMembers:c,sameNameBuckets:p}=Vt(i),m=i.find(P=>P.isActive)||null,h=i.find(P=>P.avatarId===o.selectedAvatarId)||m||i[0]||null;if(h&&o.selectedAvatarId!==h.avatarId&&(o.selectedAvatarId=h.avatarId),o.activeFilter.startsWith("char:")&&!s.some(P=>P.id===o.activeFilter)&&(o.activeFilter="all"),o.activeFilter.startsWith("group:")&&!r.some(P=>P.id===o.activeFilter)&&(o.activeFilter="all"),o.activeFilter.startsWith("gparent:")){const P=o.activeFilter.slice(8);r.some(N=>tt(N.name).parent===P)||(o.activeFilter="all")}const f=o.searchQuery.trim().toLowerCase(),y=m?m.meta:null,u=y?y.extraWorldbooks.filter(P=>P.enabled&&P.name):[],b=y?y.traits.filter(P=>P.enabled&&String(P.content||"").trim()):[],w=e.classList.contains("stm-embedded-wardrobe"),v=`
    <div class="st-pw-wardrobe-dialog" role="dialog" aria-modal="true">
      <div class="st-pw-modal-header">
        <div class="st-pw-header-left">
          ${w?"":'<span class="st-pw-modal-title">人设管理</span>'}
          <span class="st-pw-header-meta">当前生效：<strong>${C(m?m.name:"无")}</strong></span>
          ${m?.lorebook?`
                <span class="st-pw-header-divider">·</span>
                <span class="st-pw-header-meta">世界书：<strong>${C(m.lorebook)}</strong></span>
                <button type="button" class="menu_button st-pw-mini-btn st-pw-act-popup-book" data-book="${g(m.lorebook)}">条目</button>
                <button type="button" class="menu_button st-pw-mini-btn st-pw-act-jump-book" data-book="${g(m.lorebook)}">跳转</button>
              `:""}
          ${u.length||b.length?`<span class="st-pw-header-divider">·</span><span class="st-pw-header-meta">附加书 ${u.length} · 随身设定 ${b.length}</span>`:""}
        </div>
        <div class="st-pw-modal-header-actions">
          ${w?"":`
                <button type="button" class="menu_button st-pw-mini-btn st-pw-import-share-pack-btn" title="导入单人设或多选人设分享包 (.json)">
                  导入分享
                </button>
                <button type="button" class="menu_button st-pw-mini-btn st-pw-scan-history-btn" ${o.isScanningHistory?"disabled":""}>
                  ${o.isScanningHistory?C(o.scanProgressText||"扫描中…"):"扫描统计"}
                </button>
              `}
          <button type="button" class="menu_button st-pw-mini-btn st-pw-preview-active-prompt-btn">生效预览</button>
          <button type="button" class="menu_button st-pw-mini-btn st-pw-refresh-host-btn" title="同步列表"><i class="fa-solid fa-rotate"></i></button>
          <button type="button" class="menu_button st-pw-mini-btn st-pw-close-wardrobe-btn" title="关闭"><i class="fa-solid fa-xmark"></i> 关闭</button>
        </div>
      </div>

      <div class="st-pw-workbench">
        <aside class="st-pw-sidebar">
          ${ga({mode:"modal",searchId:"st_pw_search_input",charSelectId:"st_pw_create_char_group_select",targetPersona:h,hostChars:l,currentCharName:d,settings:a,sameNameBuckets:p})}

          ${wa(i,s,r,c)}
          ${fa(a,l,d,n)}

          <!-- 分组树列表：同一角色下绑的多个 User 自动归在一组，自定义组也自动归在一组 -->
          <div class="st-pw-persona-list is-view-${g(a.viewMode||"standard")}">
            ${ka(i,h?.avatarId,s,r,c,f)}
          </div>
        </aside>

        <main class="st-pw-detail-pane">
          ${h?ss(h,n,l,d,a):'<div class="st-pw-empty-state">未选择 User</div>'}
        </main>
      </div>
    </div>
  `;if(e.childElementCount>0&&v===o.lastModalRenderedHtml)return;const _=e.querySelector(".st-pw-persona-list"),A=e.querySelector(".st-pw-detail-pane"),k=_?_.scrollTop:o.savedModalListScrollTop,T=A?A.scrollTop:o.savedModalDetailScrollTop;o.lastModalRenderedHtml=v,e.innerHTML=v,Ot(e),He(e,h,i);const E=e.querySelector(".st-pw-persona-list"),I=e.querySelector(".st-pw-detail-pane");E&&(E.scrollTop=k,E.addEventListener("scroll",()=>{o.savedModalListScrollTop=E.scrollTop},{passive:!0})),I&&(I.scrollTop=T,I.addEventListener("scroll",()=>{o.savedModalDetailScrollTop=I.scrollTop},{passive:!0}))}function va(t,e,a){return`
    <div class="st-pw-batch-box">
      <div class="st-pw-batch-head">
        <span>勾选要归入「<strong>${C(e)}</strong>」的 User：</span>
        <button type="button" class="st-pw-link-btn st-pw-close-batch">完成</button>
      </div>
      <div class="st-pw-batch-list">
        ${a.map(i=>{const n=t==="character"?i.meta.boundCharacters.some(l=>l.toLowerCase()===e.toLowerCase()):Ee(i.meta,e);return`
              <label class="st-pw-batch-item">
                <input type="checkbox" class="st-pw-batch-check" data-target-type="${g(t)}" data-target-name="${g(e)}" data-avatar-id="${g(i.avatarId)}" ${n?"checked":""} />
                <span>${C(i.name)}</span>
              </label>
            `}).join("")}
      </div>
    </div>
  `}function ya(t,e){const a=st(t?.meta),i=(e.groups||[]).filter(n=>!a.includes(n));return`
    <div class="st-pw-char-chips-row st-pw-group-chips-row">
      ${a.length===0?'<span class="st-pw-muted" style="font-size:0.82rem;">未加入自定义分组</span>':a.map(n=>`
                  <span class="st-pw-char-chip st-pw-group-chip">
                    <span class="st-pw-group-chip-jump" data-group="${g(n)}" title="点击在左侧筛选该分组下的所有 User"><i class="fa-regular fa-folder" style="opacity:0.75;margin-right:3px;"></i>${C(n)}</span>
                    <button type="button" class="st-pw-chip-remove st-pw-group-chip-remove" data-group="${g(n)}" title="从分组「${g(n)}」移出">×</button>
                  </span>
                `).join("")}
      <select id="st_pw_detail_group" class="text_pole st-pw-char-add-select" title="将此 User 加入自定义分组（支持同时属于多个分组）">
        <option value="">+ 加入自定义分组…</option>
        ${i.map(n=>`<option value="add:${g(n)}">加入分组：${C(n)}</option>`).join("")}
        <option value="__new__">+ 新建自定义分组…</option>
        ${a.length>=2?`<option value="__clear_all__">— 清空所属分组 (${a.length}) —</option>`:""}
      </select>
    </div>
  `}function Et({mode:t="create_group",targetName:e="",presetParent:a="",preselectedIds:i=[],draftParent:n=void 0,draftCustomParent:l="",draftGroupName:d=void 0,onSaved:s=null}={}){const r=G(),c=it(X(),r.sortBy||"default"),p=String(e||"").trim(),m=String(a||"").split("/")[0].trim(),h=t==="create_group",f=t==="edit_group",y=t==="edit_group_meta",u=t==="edit_character",b=h||f||y,w=tt(p),v=qa(r).filter(S=>h?!0:w.isSubgroup||S!==p);m&&!v.includes(m)&&v.unshift(m),w.isSubgroup&&w.parent&&!v.includes(w.parent)&&v.unshift(w.parent);const _=n!==void 0?String(n):h?m:w.isSubgroup?w.parent:"",A=String(l||""),k=d!==void 0?String(d):h?"":w.isSubgroup?w.child:w.fullName,T=ge(c),E=new Set(i.filter(Boolean));if((f||y)&&p){const S=(w.isSubgroup?w.child:w.fullName).toLowerCase();for(const x of c)(Ee(x.meta,p)||r.autoGroupSameName&&Fe(x.name).toLowerCase()===S)&&E.add(x.avatarId)}else if(u&&p){const S=p.toLowerCase();for(const x of c)x.meta.boundCharacters.some(K=>K.toLowerCase()===S)&&E.add(x.avatarId)}const I=new Set(E);let P="",N="all",et="",Z=[],B=document.querySelector("#st_pw_group_member_modal");B||(B=document.createElement("div"),B.id="st_pw_group_member_modal",B.className="st-pw-modal-backdrop st-pw-group-picker-backdrop",document.body.appendChild(B)),Wt(B),B.classList.remove("st-pw-hidden");const j=h?"新建分组并选择成员":y?`编辑分组「${p}」`:u?`管理角色「${p}」绑定的 User`:`编辑分组「${p}」与成员`,V=c.filter(S=>st(S.meta).length===0).length,ot=c.filter(S=>S.meta.favorite).length,at=_==="__custom_parent__",L=!h&&w.isSubgroup?`上级大类：无（移出「${C(w.parent)}」，恢复为一级分组）`:"上级大类：无（作为一级独立分组）";B.innerHTML=`
    <div class="st-pw-group-picker-dialog ${y?"st-pw-gp-meta-only-dialog":""}" role="dialog" aria-modal="true" aria-label="${g(j)}">
      <div class="st-pw-modal-header">
        <div class="st-pw-header-left">
          <span class="st-pw-modal-title">${C(j)}</span>
        </div>
        <div class="st-pw-modal-header-actions">
          <button type="button" class="menu_button st-pw-mini-btn st-pw-gp-close-btn" title="关闭"><i class="fa-solid fa-xmark"></i> 关闭</button>
        </div>
      </div>

      <div class="st-pw-gp-controls">
        ${b?`
              <div class="st-pw-gp-name-wrap">
                <div class="st-pw-gp-field-head">
                  <span class="st-pw-gp-field-label">所属上级大类</span>
                  <button type="button" class="st-pw-link-btn st-pw-gp-quick-new-parent" title="创建一个新的上级大类文件夹并将当前分组放进去">+ 新建大类</button>
                </div>
                <div class="st-pw-gp-parent-row">
                  <select id="st_pw_gp_parent_select" class="text_pole st-pw-gp-parent-select" title="选择已有上级大类、新建上级大类，或设为一级独立分组">
                    <option value="" ${_?"":"selected"}>${L}</option>
                    ${v.map(S=>`<option value="${g(S)}" ${_===S?"selected":""}>📁 归入大类：${C(S)}</option>`).join("")}
                    <option value="__custom_parent__" ${at?"selected":""}>+ 新建上级大类…</option>
                  </select>
                  <input type="text" id="st_pw_gp_custom_parent" class="text_pole st-pw-gp-custom-parent ${at?"":"st-pw-hidden"}" placeholder="输入新大类名称（如：古风）…" value="${g(A)}" autocomplete="off" />
                </div>
                <div class="st-pw-gp-field-head">
                  <span class="st-pw-gp-field-label">分组名称</span>
                  <span class="st-pw-gp-path-preview"></span>
                </div>
                <input type="text" id="st_pw_gp_group_name" class="text_pole st-pw-gp-name-input" placeholder="${_&&!at?`在「${g(_)}」下输入子分组名称…`:"输入组名（也可直接写 大类/子组，如：古风/仙侠）…"}" value="${g(k)}" autocomplete="off" />
                <div class="st-pw-gp-name-err st-pw-hidden">请先填写分组名称</div>
                ${!y&&T.length>0?`
                      <div class="st-pw-gp-samename-bar">
                        <div class="st-pw-gp-samename-head">
                          <span><i class="fa-solid fa-user-group"></i> 发现同名 User（点名字一键填组名并勾选全部同名成员）：</span>
                          <button type="button" class="st-pw-link-btn st-pw-gp-auto-all-samename" title="将所有 ≥2 个同名的 User 直接按名字各自创建并保存为分组">一键全部按同名建组 (${T.length}组)</button>
                        </div>
                        <div class="st-pw-gp-samename-chips">
                          ${T.map(S=>`
                                <button type="button" class="st-pw-filter-pill st-pw-gp-samename-chip" data-samename="${g(S.name)}" title="填入组名「${g(S.name)}」并自动勾选这 ${S.members.length} 个同名 User">
                                  ${C(S.name)} (${S.members.length})
                                </button>
                              `).join("")}
                        </div>
                      </div>
                    `:""}
              </div>
            `:""}

        ${y?"":`
              <div class="st-pw-gp-search-row">
                <div class="st-pw-gp-search-input-wrap">
                  <i class="fa-solid fa-magnifying-glass st-pw-gp-search-icon"></i>
                  <input type="text" id="st_pw_gp_search" class="text_pole st-pw-gp-search-input" placeholder="搜索 User 名称、分组、标签、世界书或角色…" autocomplete="off" />
                  <button type="button" class="st-pw-gp-search-clear st-pw-hidden" title="清空搜索">×</button>
                </div>
              </div>

              <div class="st-pw-gp-toolbar-row">
                <div class="st-pw-group-tabs st-pw-gp-tabs">
                  <button type="button" class="st-pw-filter-pill active" data-gp-tab="all">全部 (${c.length})</button>
                  <button type="button" class="st-pw-filter-pill" data-gp-tab="checked">已选 (<span class="st-pw-gp-tab-checked-num">${I.size}</span>)</button>
                  <button type="button" class="st-pw-filter-pill" data-gp-tab="ungrouped">未分组 (${V})</button>
                  ${ot>0?`<button type="button" class="st-pw-filter-pill" data-gp-tab="fav">收藏 (${ot})</button>`:""}
                </div>
                <div class="st-pw-gp-batch-btns">
                  <button type="button" class="menu_button st-pw-mini-btn st-pw-gp-select-visible">全选当前</button>
                  <button type="button" class="menu_button st-pw-mini-btn st-pw-gp-clear-visible">取消当前</button>
                </div>
              </div>

              <div class="st-pw-gp-subhint">
                ${u?"默认多选：点击整行即可勾选/取消绑定到此角色（支持 Shift 连选）":"默认多选：点击整行即可勾选，同一个 User 可同时放进多个分组（不会从原分组移出）"}
              </div>
            `}
      </div>

      ${y?"":'<div class="st-pw-gp-list"></div>'}

      <div class="st-pw-gp-footer">
        ${y?`
              <button type="button" class="st-pw-link-btn st-pw-gp-switch-members" title="展开成员列表，顺便批量勾选或移出组内 User">
                <i class="fa-solid fa-user-plus"></i> 顺便增减组内 User (${I.size})
              </button>
            `:`<span class="st-pw-gp-selected-summary">当前已勾选 <strong class="st-pw-gp-count-num">${I.size}</strong> 个 User</span>`}
        <div class="st-pw-gp-footer-btns">
          <button type="button" class="menu_button st-pw-gp-cancel-btn">取消</button>
          <button type="button" class="menu_button st-pw-primary-btn st-pw-gp-confirm-btn"></button>
        </div>
      </div>
    </div>
  `;const O=B.querySelector(".st-pw-gp-list"),J=B.querySelector("#st_pw_gp_parent_select"),H=B.querySelector("#st_pw_gp_custom_parent"),yt=B.querySelector(".st-pw-gp-quick-new-parent"),wt=B.querySelector(".st-pw-gp-path-preview"),$=B.querySelector("#st_pw_gp_group_name"),R=B.querySelector(".st-pw-gp-name-err"),D=B.querySelector("#st_pw_gp_search"),F=B.querySelector(".st-pw-gp-search-clear"),Q=B.querySelector(".st-pw-gp-confirm-btn");function rt(){if(!wt)return;let S="";J&&(J.value==="__custom_parent__"?S=String(H?.value||"").replaceAll("/","·").trim():S=String(J.value||"").trim());const x=String($?.value||"").trim();if(J?.value==="__custom_parent__"&&!S){wt.textContent=`待输入新大类名称 ▸ 📂 ${x.replaceAll("/","·")||"子分组"}`;return}if(S){wt.textContent=`保存后：📁 ${S} / 📂 ${x.replaceAll("/","·")||"子分组"}`;return}if(x.includes("/")){const K=tt(x);if(K.isSubgroup){wt.textContent=`保存后：📁 ${K.parent} / 📂 ${K.child}`;return}}wt.textContent=`保存后：📁 ${x||"未命名"}（一级分组）`}J?.addEventListener("change",()=>{const S=J.value==="__custom_parent__";H?.classList.toggle("st-pw-hidden",!S),H?.classList.remove("st-pw-input-invalid"),R?.classList.add("st-pw-hidden"),rt(),S?H?.focus():$&&($.placeholder=J.value?`在「${J.value}」下输入子分组名称…`:"输入组名（也可直接写 大类/子组，如：古风/仙侠）…",$.focus())}),yt?.addEventListener("click",()=>{J&&(J.value="__custom_parent__",H?.classList.remove("st-pw-hidden"),H?.classList.remove("st-pw-input-invalid"),rt(),H?.focus())}),H?.addEventListener("input",()=>{H.classList.remove("st-pw-input-invalid"),R?.classList.add("st-pw-hidden"),rt()}),H?.addEventListener("keydown",S=>{S.key==="Enter"&&(S.preventDefault(),$&&!$.value.trim()?$.focus():Q?.click())}),B.querySelectorAll(".st-pw-gp-samename-chip[data-samename]").forEach(S=>{S.addEventListener("click",()=>{const x=S.getAttribute("data-samename")||"";if(!x)return;const K=T.find(pt=>pt.keyLower===x.toLowerCase());if($&&($.value=x,$.classList.remove("st-pw-input-invalid"),R?.classList.add("st-pw-hidden"),rt()),K){I.clear();for(const pt of K.members)I.add(pt.avatarId);vt()}})}),B.querySelector(".st-pw-gp-auto-all-samename")?.addEventListener("click",()=>{r.autoGroupSameName=!0;const{groupCount:S,memberCount:x}=Wa(c),K=document.querySelector("#st_pw_auto_group_samename");K&&(K.checked=!0),qt(),U(),S>0&&globalThis.toastr?.success?.(`已按同名自动创建/归并 ${S} 个分组（共整理 ${x} 个同名 User）`)}),B.querySelector(".st-pw-gp-switch-members")?.addEventListener("click",()=>{Et({mode:"edit_group",targetName:p,draftParent:J?J.value:"",draftCustomParent:H?H.value:"",draftGroupName:$?$.value:k,onSaved:s})});function mt(){if(J?.value==="__custom_parent__"&&!String(H?.value||"").replaceAll("/","·").trim())return R&&(R.textContent="请先输入新上级大类名称（若不需要大类，可将下拉框切回「无」）",R.classList.remove("st-pw-hidden")),H?.classList.add("st-pw-input-invalid"),H?.focus(),globalThis.toastr?.warning?.("请先输入新上级大类名称"),null;const S=String($?.value||"").trim();if(!S)return R&&(R.textContent="请先填写分组名称",R.classList.remove("st-pw-hidden")),$?.classList.add("st-pw-input-invalid"),$?.focus(),globalThis.toastr?.warning?.("请先输入分组名称"),null;let x="";J&&(J.value==="__custom_parent__"?x=String(H?.value||"").replaceAll("/","·").trim():x=String(J.value||"").trim());const K=x?`${x}/${S.replaceAll("/","·").trim()}`:S;return At(K)||null}function gt(){const S=P.trim().toLowerCase();return c.filter(x=>N==="checked"&&!I.has(x.avatarId)||N==="ungrouped"&&st(x.meta).length>0||N==="fav"&&!x.meta.favorite?!1:dt(x,S))}function Pt(){const S=I.size;B.querySelectorAll(".st-pw-gp-count-num, .st-pw-gp-tab-checked-num").forEach(x=>{x.textContent=String(S)}),B.querySelectorAll("[data-gp-tab]").forEach(x=>{x.classList.toggle("active",x.getAttribute("data-gp-tab")===N)}),Q&&(h?Q.innerHTML=S>0?`<i class="fa-solid fa-check"></i> 创建并加入 (${S})`:'<i class="fa-solid fa-folder-plus"></i> 创建空分组':y?Q.innerHTML='<i class="fa-solid fa-check"></i> 保存修改':f?Q.innerHTML=`<i class="fa-solid fa-check"></i> 保存修改 (${S})`:Q.innerHTML=`<i class="fa-solid fa-check"></i> 保存成员 (${S})`)}function vt(){if(Pt(),!O)return;const S=gt();if(Z=S.map(x=>x.avatarId),S.length===0){O.innerHTML=`<div class="st-pw-empty-state">${P.trim()?"没有匹配当前搜索词的 User，试试换个关键词":N==="checked"?"暂未勾选任何 User，切回「全部」点击任意行即可多选":"当前筛选下暂无 User"}</div>`;return}O.innerHTML=S.map(x=>{const K=I.has(x.avatarId),pt=jt(x.avatarId),ut=st(x.meta),_t=f&&p?ut.filter(be=>be!==p):ut,Mt=_t.slice(0,2),Nt=_t.length-Mt.length,Xt=Mt.map(be=>`<span class="st-pw-tiny-tag">${f?`也在:${C(be)}`:C(be)}</span>`).join("")+(Nt>0?`<span class="st-pw-tiny-tag" title="${g(_t.join(" / "))}">+${Nt}组</span>`:""),Bt=x.meta.boundCharacters?.length||0,me=[];return me.push(x.lorebook?`<span class="st-pw-item-book">${C(x.lorebook)}</span>`:'<span class="st-pw-muted">未绑书</span>'),Bt>0&&me.push(`<span>· 绑${Bt}卡${Bt===1?`(${C(x.meta.boundCharacters[0])})`:""}</span>`),x.meta.tags?.length&&me.push(`<span class="st-pw-muted">· #${C(x.meta.tags.slice(0,2).join(" #"))}</span>`),`
          <div class="st-pw-gp-item ${K?"is-checked":""}" data-avatar-id="${g(x.avatarId)}">
            <input type="checkbox" class="st-pw-gp-check" data-avatar-id="${g(x.avatarId)}" ${K?"checked":""} aria-label="勾选 ${g(x.name)}" />
            <img class="st-pw-item-avatar st-pw-gp-avatar b-loaded loaded" src="${g(x.avatarUrl)}" data-real-src="${g(x.avatarUrl)}" data-no-lazy="1" data-loaded="true" data-avatar-id="${g(x.avatarId)}" data-fallback-src="${g(pt)}" decoding="async" alt="" />
            <div class="st-pw-item-main">
              <div class="st-pw-item-title-line">
                <span class="st-pw-item-name">${C(x.name)}</span>
                ${x.isActive?'<span class="st-pw-tiny-tag">当前</span>':""}
                ${Xt}
              </div>
              <div class="st-pw-item-sub-line">
                ${me.join(" ")}
              </div>
            </div>
          </div>
        `}).join(""),Ot(O)}function Ge(S,x,K=!1){if(!S||!O)return;const pt=typeof x=="boolean"?x:!I.has(S);if(K&&et&&et!==S){const ut=Z.indexOf(et),_t=Z.indexOf(S);if(ut!==-1&&_t!==-1){const[Mt,Nt]=ut<_t?[ut,_t]:[_t,ut];for(let Xt=Mt;Xt<=Nt;Xt++){const Bt=Z[Xt];pt?I.add(Bt):I.delete(Bt)}}else pt?I.add(S):I.delete(S)}else pt?I.add(S):I.delete(S);if(et=S,N==="checked"&&!pt){const ut=O.scrollTop;vt(),O.scrollTop=ut;return}O.querySelectorAll(".st-pw-gp-item").forEach(ut=>{const _t=ut.getAttribute("data-avatar-id"),Mt=I.has(_t);ut.classList.toggle("is-checked",Mt);const Nt=ut.querySelector(".st-pw-gp-check");Nt&&Nt.checked!==Mt&&(Nt.checked=Mt)}),Pt()}const qt=()=>{B.classList.add("st-pw-hidden")};B.querySelector(".st-pw-gp-close-btn")?.addEventListener("click",qt),B.querySelector(".st-pw-gp-cancel-btn")?.addEventListener("click",qt),$?.addEventListener("input",()=>{R?.classList.add("st-pw-hidden"),$.classList.remove("st-pw-input-invalid"),rt()}),$?.addEventListener("keydown",S=>{S.key==="Enter"&&(S.preventDefault(),h&&I.size===0&&D?D.focus():Q?.click())});let Se=!1;D?.addEventListener("compositionstart",()=>{Se=!0}),D?.addEventListener("compositionend",S=>{Se=!1,P=S.target.value||"",F?.classList.toggle("st-pw-hidden",!P),O&&(O.scrollTop=0),vt()}),D?.addEventListener("input",S=>{P=S.target.value||"",F?.classList.toggle("st-pw-hidden",!P),!Se&&(O&&(O.scrollTop=0),vt())}),F?.addEventListener("click",()=>{P="",D&&(D.value="",D.focus()),F.classList.add("st-pw-hidden"),O&&(O.scrollTop=0),vt()}),B.querySelectorAll("[data-gp-tab]").forEach(S=>{S.addEventListener("click",()=>{const x=S.getAttribute("data-gp-tab")||"all";N!==x&&(N=x,O&&(O.scrollTop=0),vt())})}),B.querySelector(".st-pw-gp-select-visible")?.addEventListener("click",()=>{if(O){for(const S of Z)I.add(S);O.querySelectorAll(".st-pw-gp-item").forEach(S=>{S.classList.add("is-checked");const x=S.querySelector(".st-pw-gp-check");x&&(x.checked=!0)}),Pt()}}),B.querySelector(".st-pw-gp-clear-visible")?.addEventListener("click",()=>{if(O){for(const S of Z)I.delete(S);if(N==="checked"){vt();return}O.querySelectorAll(".st-pw-gp-item").forEach(S=>{S.classList.remove("is-checked");const x=S.querySelector(".st-pw-gp-check");x&&(x.checked=!1)}),Pt()}}),O?.addEventListener("click",S=>{const x=S.target.closest(".st-pw-gp-item");if(!x)return;const K=x.getAttribute("data-avatar-id");K&&(S.target.classList.contains("st-pw-gp-check")?Ge(K,S.target.checked,!!S.shiftKey):(S.preventDefault(),Ge(K,!I.has(K),!!S.shiftKey)))}),Q?.addEventListener("click",async()=>{if(h){const S=mt();if(!S)return;r.groups.includes(S)||r.groups.push(S);for(const K of I)zt(nt(K),S);const x=tt(S);if(Array.isArray(r.excludedAutoSameNames)){const K=new Set([S.toLowerCase(),(x.child||x.fullName).toLowerCase()]);r.excludedAutoSameNames=r.excludedAutoSameNames.filter(pt=>!K.has(String(pt||"").trim().toLowerCase()))}o.batchAssignTarget=null,x.isSubgroup&&o.collapsedSections.delete(`gparent:${x.parent}`),o.collapsedSections.delete(`group:${S}`),ht(),M(),q(),qt(),U(),s?.(S,[...I]),globalThis.toastr?.success?.(I.size>0?`已创建分组「${S}」并加入 ${I.size} 个 User`:`已创建分组「${S}」`);return}if(y&&p){const S=mt();if(!S)return;if(S===p){qt();return}Le(new Map([[p,S]]));const x=tt(S);o.batchAssignTarget=null,ht(),M(),q(),qt(),U(),s?.(S,[...I]),globalThis.toastr?.success?.(!w.isSubgroup&&x.isSubgroup?`已将「${p}」归入大类「${x.parent}」`:w.isSubgroup&&!x.isSubgroup?`已将「${S}」移出大类，恢复为一级分组`:`已更新分组为「${S}」`);return}if(f&&p){const S=mt();if(!S)return;S!==p?Le(new Map([[p,S]])):r.groups.includes(S)||r.groups.push(S);for(const K of c){const pt=nt(K.avatarId),ut=E.has(K.avatarId);I.has(K.avatarId)?zt(pt,S):(S===p||ut)&&ae(pt,S)}const x=tt(S);o.batchAssignTarget=null,x.isSubgroup&&o.collapsedSections.delete(`gparent:${x.parent}`),o.collapsedSections.delete(`group:${S}`),ht(),M(),q(),qt(),U(),s?.(S,[...I]),globalThis.toastr?.success?.(`已保存分组「${S}」（共 ${I.size} 人）`);return}if(u&&p){Q.disabled=!0;for(const S of c){const x=E.has(S.avatarId),K=I.has(S.avatarId);!x&&K?await It(S.avatarId,p,{skipRefresh:!0}):x&&!K&&await Jt(S.avatarId,p,{skipRefresh:!0})}o.batchAssignTarget=null,o.collapsedSections.delete(`char:${p}`),ht(),M(),q(),qt(),U(),s?.(p,[...I]),globalThis.toastr?.success?.(`已更新角色「${p}」绑定的 User（共 ${I.size} 人）`)}}),rt(),vt(),requestAnimationFrame(()=>{at&&H?H.focus({preventScroll:!0}):(h||y)&&$?$.focus({preventScroll:!0}):D&&D.focus({preventScroll:!0})})}function as(t){const e=String(t||"").trim();if(!e)return;const a=X(),{customGroups:i}=Vt(a),n=new Map;for(const b of i){const w=tt(b.name);w.isSubgroup&&n.set(w.parent,(n.get(w.parent)||0)+1)}const l=i.filter(b=>{const w=tt(b.name);return w.isSubgroup&&w.parent===e}),d=i.filter(b=>!tt(b.name).isSubgroup&&b.name!==e&&!(n.get(b.name)>0)),s=[...l.map(b=>({fullName:b.name,displayName:tt(b.name).child,memberCount:b.members.length,wasChild:!0})),...d.map(b=>({fullName:b.name,displayName:b.name,memberCount:b.members.length,wasChild:!1}))],r=new Set(l.map(b=>b.name));let c=document.querySelector("#st_pw_group_member_modal");c||(c=document.createElement("div"),c.id="st_pw_group_member_modal",c.className="st-pw-modal-backdrop st-pw-group-picker-backdrop",document.body.appendChild(c)),Wt(c),c.classList.remove("st-pw-hidden");const p=`编辑大类文件夹「${e}」`;c.innerHTML=`
    <div class="st-pw-group-picker-dialog" role="dialog" aria-modal="true" aria-label="${g(p)}">
      <div class="st-pw-modal-header">
        <div class="st-pw-header-left">
          <span class="st-pw-modal-title">${C(p)}</span>
        </div>
        <div class="st-pw-modal-header-actions">
          <button type="button" class="menu_button st-pw-mini-btn st-pw-gp-close-btn" title="关闭"><i class="fa-solid fa-xmark"></i> 关闭</button>
        </div>
      </div>

      <div class="st-pw-gp-controls">
        <div class="st-pw-gp-name-wrap">
          <div class="st-pw-gp-field-head">
            <span class="st-pw-gp-field-label">大类文件夹名称</span>
          </div>
          <input type="text" id="st_pw_parent_edit_name" class="text_pole st-pw-gp-name-input" value="${g(e)}" placeholder="输入大类名称…" autocomplete="off" />
          <div class="st-pw-gp-name-err st-pw-hidden">请先填写大类名称</div>
        </div>
        <div class="st-pw-gp-subhint">
          勾选下方已有独立分组可一键并入此大类；取消勾选现有子分组可将其移回一级独立分组。
        </div>
      </div>

      <div class="st-pw-gp-list">
        ${s.length===0?'<div class="st-pw-empty-state">暂无可调整的子分组或独立分组</div>':s.map(b=>{const w=r.has(b.fullName);return`
                    <div class="st-pw-gp-item ${w?"is-checked":""}" data-folder-name="${g(b.fullName)}">
                      <input type="checkbox" class="st-pw-gp-check" data-folder-name="${g(b.fullName)}" ${w?"checked":""} />
                      <div class="st-pw-item-main">
                        <div class="st-pw-item-title-line">
                          <i class="fa-${b.wasChild?"solid fa-folder-tree":"regular fa-folder"}" style="opacity:0.8;"></i>
                          <span class="st-pw-item-name">${C(b.displayName)}</span>
                          <span class="st-pw-tiny-tag">${b.memberCount} 人</span>
                          <span class="st-pw-tiny-tag">${b.wasChild?"当前子组":"独立分组"}</span>
                        </div>
                      </div>
                    </div>
                  `}).join("")}
      </div>

      <div class="st-pw-gp-footer">
        <span class="st-pw-gp-selected-summary">归入此大类：<strong class="st-pw-gp-count-num">${r.size}</strong> 个子分组</span>
        <div class="st-pw-gp-footer-btns">
          <button type="button" class="menu_button st-pw-gp-cancel-btn">取消</button>
          <button type="button" class="menu_button st-pw-primary-btn st-pw-gp-confirm-btn"><i class="fa-solid fa-check"></i> 保存修改</button>
        </div>
      </div>
    </div>
  `;const m=()=>c.classList.add("st-pw-hidden");c.querySelector(".st-pw-gp-close-btn")?.addEventListener("click",m),c.querySelector(".st-pw-gp-cancel-btn")?.addEventListener("click",m);const h=c.querySelector("#st_pw_parent_edit_name"),f=c.querySelector(".st-pw-gp-name-err"),y=c.querySelector(".st-pw-gp-list"),u=c.querySelector(".st-pw-gp-count-num");h?.addEventListener("input",()=>{h.classList.remove("st-pw-input-invalid"),f?.classList.add("st-pw-hidden")}),y?.addEventListener("click",b=>{const w=b.target.closest(".st-pw-gp-item");if(!w)return;const v=w.getAttribute("data-folder-name");if(!v)return;const _=b.target.classList.contains("st-pw-gp-check")?b.target.checked:!r.has(v);b.target.classList.contains("st-pw-gp-check")||b.preventDefault(),_?r.add(v):r.delete(v),w.classList.toggle("is-checked",_);const A=w.querySelector(".st-pw-gp-check");A&&(A.checked=_),u&&(u.textContent=String(r.size))}),c.querySelector(".st-pw-gp-confirm-btn")?.addEventListener("click",()=>{const b=String(h?.value||"").replaceAll("/","·").trim();if(!b){f?.classList.remove("st-pw-hidden"),h?.classList.add("st-pw-input-invalid"),h?.focus(),globalThis.toastr?.warning?.("请填写大类名称");return}const w=new Map;if(b!==e){const v=G();((v.groups||[]).includes(e)||Object.values(v.profiles||{}).some(_=>st(_).includes(e)))&&w.set(e,b)}for(const v of s){const _=r.has(v.fullName);if(v.wasChild){const A=_?`${b}/${v.displayName}`:v.displayName;A!==v.fullName&&w.set(v.fullName,A)}else _&&w.set(v.fullName,`${b}/${v.displayName}`)}w.size>0&&Le(w),o.activeFilter===`gparent:${e}`&&(o.activeFilter=r.size>0?`gparent:${b}`:"all"),o.collapsedSections.delete(`gparent:${b}`),ht(),M(),q(),m(),U(),globalThis.toastr?.success?.(`已保存大类「${b}」（共 ${r.size} 个子分组）`)}),requestAnimationFrame(()=>{h?.focus({preventScroll:!0})})}function Tt(t,e,a=""){const i=St(t);return`
    <button type="button" class="st-pw-right-block-toggle" data-block-id="${g(t)}" title="点击折叠或展开此栏（自动记住折叠状态）">
      <i class="fa-solid fa-chevron-${i?"right":"down"} st-pw-folder-arrow"></i>
      <span class="st-pw-block-title">${C(e)}</span>
      ${i&&a?`<span class="st-pw-block-summary-pill">${C(a)}</span>`:""}
    </button>
  `}function _a(t,e,a=""){const i=Array.isArray(t?.meta?.boundCharacters)?t.meta.boundCharacters:[],n=String(a||"").toLowerCase(),l=[...i].sort((p,m)=>{const h=n&&p.toLowerCase()===n,f=n&&m.toLowerCase()===n;return h!==f?h?-1:1:0}),d=l.length,s=o.expandedBoundCharsForAvatar.has(t.avatarId),r=d>Ae&&!s,c=r?l.slice(0,Ae):l;return`
    <div class="st-pw-char-chips-row">
      ${d===0?'<span class="st-pw-muted" style="font-size:0.82rem;">未绑定角色</span>':c.map(p=>`
                  <span class="st-pw-char-chip">
                    <span class="st-pw-char-chip-jump" data-char="${g(p)}" title="点击在左侧筛选该角色组下的所有 User">${C(p)}</span>
                    <button type="button" class="st-pw-chip-remove" data-char="${g(p)}" title="移出该角色组">×</button>
                  </span>
                `).join("")}
      ${d>Ae?`
            <button type="button" class="menu_button st-pw-mini-btn st-pw-toggle-all-bound-chars" data-avatar-id="${g(t.avatarId)}">
              ${r?`展开全部 ${d} 个 ▾`:`收起 (${d}) ▴`}
            </button>
          `:""}
      ${d>=2?`
            <button type="button" class="menu_button st-pw-mini-btn st-pw-clear-persona-chars-btn" data-avatar-id="${g(t.avatarId)}" title="一键清空此 User 绑定的全部角色卡">
              清空绑定 (${d})
            </button>
          `:""}
      <select id="st_pw_bind_char_select" class="text_pole st-pw-char-add-select">
        <option value="">+ 选择角色卡加入该角色组…</option>
        ${e.map(p=>`<option value="${g(p.name)}">${C(p.name)}</option>`).join("")}
        <option value="__custom__">手动输入角色名…</option>
      </select>
    </div>
  `}function $a(t){const e=Ut(t.avatarId),a=St("right:stats"),i=`${e.charCount}角 · ${e.chatCount}档 · ${Te(e.durationMs)}`;return`
    <div class="st-pw-block ${a?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Tt("right:stats","使用足迹统计",i)}
        <div class="st-pw-inline-header-btns">
          <button type="button" class="menu_button st-pw-mini-btn st-pw-scan-history-btn" ${o.isScanningHistory?"disabled":""} title="扫描酒馆内所有角色卡的历史聊天档，自动回溯统计每个 User 聊过的角色卡、档数与时长">
            <i class="fa-solid fa-${o.isScanningHistory?"spinner fa-spin":"chart-simple"}"></i>
            ${o.isScanningHistory?C(o.scanProgressText||"扫描中…"):"扫描历史档"}
          </button>
          ${!a&&e.byCharacter.length>0?`
                <button type="button" class="menu_button st-pw-mini-btn st-pw-toggle-stats-detail-btn">
                  ${o.showStatsDetail?"收起明细":"角色明细"}
                </button>
              `:""}
          ${!a&&(e.chatCount>0||e.durationMs>0)?`
                <button type="button" class="menu_button st-pw-mini-btn st-pw-reset-user-stats-btn" title="清空此 User 的使用统计记录">
                  重置
                </button>
              `:""}
        </div>
      </div>

      ${a?"":`
            <div class="st-pw-stats-metrics-row">
              <div class="st-pw-stat-cell">
                <span class="st-pw-stat-label">聊过角色卡</span>
                <strong class="st-pw-stat-val">${e.charCount} <small>个</small></strong>
              </div>
              <div class="st-pw-stat-cell">
                <span class="st-pw-stat-label">聊天档数</span>
                <strong class="st-pw-stat-val">${e.chatCount} <small>个档</small></strong>
              </div>
              <div class="st-pw-stat-cell">
                <span class="st-pw-stat-label">互动消息</span>
                <strong class="st-pw-stat-val">${e.totalMsgs} <small>条</small></strong>
              </div>
              <div class="st-pw-stat-cell">
                <span class="st-pw-stat-label">累计聊天时长</span>
                <strong class="st-pw-stat-val">${C(xe(e.durationMs))}</strong>
              </div>
            </div>

            ${o.showStatsDetail&&e.byCharacter.length>0?`
                  <div class="st-pw-compact-rows">
                    ${e.byCharacter.map(n=>`
                          <div class="st-pw-compact-row">
                            <span class="st-pw-row-main-text"><strong>${C(n.charName)}</strong></span>
                            <span class="st-pw-muted" style="font-size:0.8rem;">${n.chatCount} 个档 · ${n.userMsgs+n.aiMsgs} 条消息 · ${C(xe(n.durationMs))}</span>
                          </div>
                        `).join("")}
                  </div>
                `:""}
          `}
    </div>
  `}function Sa(t){const e=t.meta,a=Array.isArray(e.presets)?e.presets:[],i=St("right:presets");return`
    <div class="st-pw-block ${i?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Tt("right:presets",`变体、分享包 & 状态快照 (${a.length})`,`${a.length} 套快照`)}
        <div class="st-pw-inline-header-btns">
          <button type="button" class="menu_button st-pw-mini-btn st-pw-save-preset-btn" title="将当前人设描述、主世界书及条目开关、附加书与随身设定保存为一套状态快照">
            + 存快照
          </button>
          <button type="button" class="menu_button st-pw-mini-btn st-pw-clone-variant-btn" title="完整克隆此 User（连带头像、描述、世界书、随身设定、所属角色组/自定义组及快照）">
            <i class="fa-solid fa-copy"></i> 克隆变体
          </button>
          <button type="button" class="menu_button st-pw-mini-btn st-pw-export-persona-btn" data-avatar-id="${g(t.avatarId)}" title="导出当前人设分享包（含头像、描述、随身设定、状态快照，可选打包关联世界书）">
            <i class="fa-solid fa-file-export"></i> 导出分享
          </button>
          <button type="button" class="menu_button st-pw-mini-btn st-pw-import-share-pack-btn" title="导入单人设或多选人设分享包 (.json)">
            <i class="fa-solid fa-file-import"></i> 导入分享
          </button>
        </div>
      </div>
      ${i?"":a.length===0?'<div class="st-pw-muted-hint">可保存多套「人设描述 + 主世界书条目开关 + 附加书 + 随身设定」状态快照（如日常态/战斗态/IF线），也可一键导出人设分享包发给好友。</div>':`
              <div class="st-pw-compact-rows">
                ${a.map(n=>{const l=e.activePresetId===n.id,d=Array.isArray(n.extraWorldbooks)?n.extraWorldbooks.filter(p=>p.enabled).length:0,s=Array.isArray(n.traits)?n.traits.filter(p=>p.enabled).length:0,r=n.primaryEntryStates&&typeof n.primaryEntryStates=="object"?Object.values(n.primaryEntryStates).filter(p=>p&&!p.disable).length:null,c=[n.lorebook?`${n.lorebook}${r!==null?`(${r}条开)`:""}`:"无主书"];return d&&c.push(`+${d}书`),s&&c.push(`${s}设定`),c.push(`${String(n.description||"").length}字`),`
                      <div class="st-pw-compact-row ${l?"is-active-preset":""}" data-preset-id="${g(n.id)}">
                        <span class="st-pw-mode-tag ${l?"is-constant":"is-keyword"} st-pw-apply-preset-btn" data-preset-id="${g(n.id)}" title="点击切换到此状态快照">
                          <span class="st-pw-dot"></span>${l?"当前快照":"快照"}
                        </span>
                        <span class="st-pw-row-main-text st-pw-apply-preset-btn" data-preset-id="${g(n.id)}" title="点击切换到此状态快照">
                          <strong>${C(n.name)}</strong>
                          <small class="st-pw-muted"> · ${C(c.join(" · "))}</small>
                        </span>
                        <button type="button" class="menu_button st-pw-mini-btn st-pw-apply-preset-btn" data-preset-id="${g(n.id)}" title="一键恢复此快照的描述、世界书条目开关与随身设定">
                          切换
                        </button>
                        <button type="button" class="menu_button st-pw-mini-btn st-pw-overwrite-preset-btn" data-preset-id="${g(n.id)}" title="用当前最新状态覆盖更新此快照">
                          更新
                        </button>
                        <button type="button" class="menu_button st-pw-mini-btn st-pw-preset-to-variant-btn" data-preset-id="${g(n.id)}" title="将此快照直接派生为一个新的独立 User 人设">
                          派生User
                        </button>
                        <button type="button" class="st-pw-icon-btn st-pw-delete-preset-btn" data-preset-id="${g(n.id)}" title="删除此快照">
                          <i class="fa-solid fa-xmark"></i>
                        </button>
                      </div>
                    `}).join("")}
              </div>
            `}
    </div>
  `}function ss(t,e,a,i,n){const l=t.meta,d=['<option value="">— 未绑定 —</option>',...e.map(u=>`<option value="${g(u)}" ${t.lorebook===u?"selected":""}>${C(u)}</option>`)].join(""),s=i&&l.boundCharacters.some(u=>u.toLowerCase()===i.toLowerCase()),r=a.filter(u=>!l.boundCharacters.some(b=>b.toLowerCase()===u.name.toLowerCase())),c=St("right:binding"),p=St("right:worldbooks"),m=St("right:traits"),h=St("right:desc"),f=l.extraWorldbooks.filter(u=>u.enabled).length,y=l.traits.filter(u=>u.enabled).length;return`
    <div class="st-pw-detail-top">
      <div class="st-pw-detail-user-row">
        <img class="st-pw-detail-avatar b-loaded loaded" src="${g(t.avatarUrl)}" data-real-src="${g(t.avatarUrl)}" data-no-lazy="1" data-loaded="true" data-avatar-id="${g(t.avatarId)}" data-fallback-src="${g(jt(t.avatarId))}" decoding="async" alt="" />
        <div class="st-pw-detail-user-info">
          <div class="st-pw-detail-name-line">
            <strong>${C(t.name)}</strong>
            <span class="st-pw-mono-id">${C(t.avatarId)}</span>
            <button type="button" class="menu_button st-pw-mini-btn st-pw-change-avatar-btn" data-avatar-id="${g(t.avatarId)}" title="直接上传更换该 User 的头像">
              <i class="fa-solid fa-image"></i> 换头像
            </button>
            <button type="button" class="menu_button st-pw-mini-btn st-pw-export-persona-btn" data-avatar-id="${g(t.avatarId)}" title="导出此人设分享包">
              <i class="fa-solid fa-file-export"></i> 导出分享包
            </button>
          </div>
          <div class="st-pw-detail-meta-inputs">
            <input type="text" id="st_pw_detail_tags" class="text_pole" placeholder="标签 (逗号分隔)" value="${g(l.tags.join(", "))}" />
          </div>
          ${ya(t,n)}
        </div>
        <div>
          ${t.isActive?'<span class="st-pw-current-pill">当前使用中</span>':`<button type="button" class="menu_button st-pw-primary-btn st-pw-detail-switch-btn" data-avatar-id="${g(t.avatarId)}">切换为此 User</button>`}
        </div>
      </div>
    </div>

    <!-- 使用足迹统计 -->
    ${$a(t)}

    <!-- 绑定角色卡（绑在同一个角色卡下的多个 User 会自动在左侧归为一组） -->
    <div class="st-pw-block ${c?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Tt("right:binding","绑定角色卡",`已绑 ${l.boundCharacters.length} 卡`)}
        ${i&&!s?`<button type="button" id="st_pw_bind_current_char_btn" class="menu_button st-pw-mini-btn" data-char="${g(i)}">+ 绑到当前角色「${C(i)}」</button>`:""}
      </div>
      ${c?"":_a(t,r,i)}
    </div>

    <!-- 变体克隆 & 状态快照预设 -->
    ${Sa(t)}

    <!-- 世界书绑定 -->
    <div class="st-pw-block ${p?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Tt("right:worldbooks","世界书绑定",`${t.lorebook?`主:${t.lorebook}`:"未绑主书"}${f?` · +${f}书`:""}`)}
      </div>
      ${p?"":`
            <div class="st-pw-wb-bind-row">
              <span class="st-pw-field-label">主世界书</span>
              <select id="st_pw_primary_book_select" class="text_pole st-pw-flex-select">
                ${d}
              </select>
              <button type="button" class="menu_button st-pw-act-popup-book" data-book="${g(t.lorebook)}" ${t.lorebook?"":"disabled"}>
                查看条目
              </button>
              <button type="button" class="menu_button st-pw-act-jump-book" data-book="${g(t.lorebook)}" ${t.lorebook?"":"disabled"}>
                跳转编辑器
              </button>
            </div>

            <div class="st-pw-wb-bind-row">
              <span class="st-pw-field-label">附加书</span>
              <select id="st_pw_add_extra_book_select" class="text_pole st-pw-flex-select">
                <option value="">添加额外关联世界书…</option>
                ${e.filter(u=>u!==t.lorebook&&!l.extraWorldbooks.some(b=>b.name===u)).map(u=>`<option value="${g(u)}">${C(u)}</option>`).join("")}
              </select>
              <button type="button" id="st_pw_add_extra_book_btn" class="menu_button">添加</button>
            </div>

            ${l.extraWorldbooks.length>0?`
                  <div class="st-pw-compact-rows">
                    ${l.extraWorldbooks.map((u,b)=>`
                          <div class="st-pw-compact-row ${u.enabled?"":"is-disabled"}" data-idx="${b}">
                            <input type="checkbox" class="st-pw-toggle-extra-book" data-idx="${b}" ${u.enabled?"checked":""} />
                            <span class="st-pw-row-main-text">${C(u.name)}</span>
                            <button type="button" class="menu_button st-pw-mini-btn st-pw-act-popup-book" data-book="${g(u.name)}">条目</button>
                            <button type="button" class="menu_button st-pw-mini-btn st-pw-act-jump-book" data-book="${g(u.name)}">跳转</button>
                            <button type="button" class="st-pw-icon-btn st-pw-remove-extra-book" data-idx="${b}" title="移除"><i class="fa-solid fa-xmark"></i></button>
                          </div>
                        `).join("")}
                  </div>
                `:""}
          `}
    </div>

    <!-- 随身设定 -->
    <div class="st-pw-block ${m?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Tt("right:traits",`随身设定 (${y}/${l.traits.length})`,`${y}/${l.traits.length} 启用`)}
        ${m?"":'<button type="button" id="st_pw_add_trait_btn" class="menu_button st-pw-mini-btn">+ 添加设定</button>'}
      </div>
      ${m?"":l.traits.length===0?'<div class="st-pw-muted-hint">可添加随该 User 独立开关的补充设定片段（支持常驻或关键词触发）。</div>':`
              <div class="st-pw-compact-rows">
                ${l.traits.map((u,b)=>{const w=o.expandedTraitIdx===b,v=u.triggerMode==="keyword";return`
                      <div class="st-pw-trait-row ${u.enabled?"":"is-disabled"}" data-idx="${b}">
                        <div class="st-pw-compact-row">
                          <input type="checkbox" class="st-pw-trait-enable" data-idx="${b}" ${u.enabled?"checked":""} />
                          <button type="button" class="st-pw-mode-tag ${v?"is-keyword":"is-constant"} st-pw-trait-toggle-mode" data-idx="${b}" title="点击切换常驻 / 关键词">
                            <span class="st-pw-dot"></span>${v?"关键词":"常驻"}
                          </button>
                          <span class="st-pw-row-main-text st-pw-trait-expand" data-idx="${b}">
                            ${C(u.title||`设定 #${b+1}`)}
                            ${v&&u.keywords?`<small class="st-pw-muted"> (${C(u.keywords)})</small>`:""}
                          </span>
                          <button type="button" class="st-pw-icon-btn st-pw-trait-expand" data-idx="${b}">
                            <i class="fa-solid fa-chevron-${w?"up":"down"}"></i>
                          </button>
                          <button type="button" class="st-pw-icon-btn st-pw-trait-delete" data-idx="${b}" title="删除">
                            <i class="fa-solid fa-xmark"></i>
                          </button>
                        </div>
                        ${w?`
                              <div class="st-pw-trait-editor">
                                <div class="st-pw-form-grid">
                                  <input type="text" class="text_pole st-pw-trait-title" data-idx="${b}" placeholder="标题" value="${g(u.title)}" />
                                  <input type="text" class="text_pole st-pw-trait-keywords" data-idx="${b}" placeholder="触发关键词（逗号分隔，仅关键词模式生效）" value="${g(u.keywords||"")}" />
                                </div>
                                <textarea class="text_pole st-pw-trait-content" data-idx="${b}" rows="4" placeholder="设定内容…">${C(u.content||"")}</textarea>
                              </div>
                            `:""}
                      </div>
                    `}).join("")}
              </div>
            `}
    </div>

    <!-- 人设描述 & 备注 -->
    <div class="st-pw-block ${h?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Tt("right:desc","人设描述 & 备注",`描述 ${(t.description||"").length} 字`)}
        ${h?"":'<button type="button" id="st_pw_save_base_desc_btn" class="menu_button st-pw-mini-btn">保存描述</button>'}
      </div>
      ${h?"":`
            <div class="st-pw-form-grid">
              <div>
                <label class="st-pw-sub-label">原生人设描述 (Persona Description)</label>
                <textarea id="st_pw_base_description" class="text_pole" rows="6" placeholder="发送给 AI 的基础人设描述…">${C(t.description)}</textarea>
              </div>
              <div>
                <label class="st-pw-sub-label">私密备注（仅自己可见，不发给 AI）</label>
                <textarea id="st_pw_private_note" class="text_pole" rows="6" placeholder="备注适用角色卡或剧情线…">${C(l.note)}</textarea>
              </div>
            </div>
          `}
    </div>
  `}function He(t,e,a){const i=G(),n=()=>{xt({forceRight:!0}),Ht({force:!0})};t.querySelector(".st-pw-close-wardrobe-btn")?.addEventListener("click",()=>{t.classList.add("st-pw-hidden")}),t.querySelectorAll(".st-pw-do-self-update-btn").forEach(s=>{s.addEventListener("click",async r=>{r.stopPropagation(),await bs()})}),t.querySelectorAll(".st-pw-dismiss-update-btn").forEach(s=>{s.addEventListener("click",r=>{r.stopPropagation(),o.updateDismissedThisSession=!0,M(),n()})}),t.querySelectorAll(".st-pw-manual-check-update-btn").forEach(s=>{s.addEventListener("click",async r=>{r.stopPropagation(),await ms({manual:!0})})}),t.querySelector(".st-pw-refresh-host-btn")?.addEventListener("click",async()=>{await bt(),await Re({manual:!0})}),t.querySelector(".st-pw-modal-create-btn")?.addEventListener("click",()=>{document.querySelector("#create_dummy_persona")?.click()}),t.querySelector(".st-pw-modal-upload-btn")?.addEventListener("click",async()=>{await De({targetAvatarId:""})}),t.querySelectorAll(".st-pw-toggle-more-tools-btn").forEach(s=>{s.addEventListener("click",r=>{r.stopPropagation(),o.showLeftMoreTools=!o.showLeftMoreTools,M(),n()})}),t.querySelectorAll(".st-pw-sort-select").forEach(s=>{s.addEventListener("change",r=>{i.sortBy=r.target.value||"default",r.target.blur?.(),q(),M(),n()})}),t.querySelectorAll(".st-pw-view-seg-btn[data-view-mode]").forEach(s=>{s.addEventListener("click",r=>{r.stopPropagation();const c=s.getAttribute("data-view-mode")||"standard";i.viewMode!==c&&(i.viewMode=c,q(),M(),n())})});const l=()=>{const{characterGroups:s,customGroups:r}=Vt(a||X()),c=ee(r),p=[];for(const m of s)p.push(m.id);for(const m of r)p.push(m.id);for(const m of c)m.kind==="parent"&&p.push(m.sectionId);return p.push("other_chars_archive","multi_char_general","ungrouped"),p};if(t.querySelectorAll(".st-pw-quick-fold-toggle-btn").forEach(s=>{s.addEventListener("click",r=>{r.stopPropagation();const{customGroups:c}=Vt(a||X());if([...ee(c).map(p=>p.sectionId),"ungrouped"].some(p=>!o.collapsedSections.has(p)))for(const p of l())o.collapsedSections.add(p);else o.collapsedSections.clear(),o.collapsedSections.add("other_chars_archive");ht(),M(),n()})}),t.querySelectorAll(".st-pw-toggle-samename-btn").forEach(s=>{s.addEventListener("click",r=>{r.stopPropagation(),i.autoGroupSameName=!i.autoGroupSameName,i.autoGroupSameName&&(i.excludedAutoSameNames=[]);const c=document.querySelector("#st_pw_auto_group_samename");c&&(c.checked=!!i.autoGroupSameName),q(),M(),n();const p=ge(a||X());i.autoGroupSameName?globalThis.toastr?.success?.(p.length>0?`已开启「同名自动成组」：已自动将 ${p.length} 组同名 User 归入对应分组`:"已开启「同名自动成组」（当存在 ≥2 个同名 User 时将自动归为一组）"):globalThis.toastr?.info?.("已关闭「同名自动成组」（已手动保存的自定义分组仍保留）")})}),t.querySelectorAll(".st-pw-collapse-all-folders-btn").forEach(s=>{s.addEventListener("click",r=>{r.stopPropagation();for(const c of l())o.collapsedSections.add(c);ht(),M(),n()})}),t.querySelectorAll(".st-pw-expand-all-folders-btn").forEach(s=>{s.addEventListener("click",r=>{r.stopPropagation(),o.collapsedSections.clear(),ht(),M(),n()})}),t.querySelectorAll(".st-pw-sync-cloud-avatars-btn").forEach(s=>{s.addEventListener("click",async r=>{r.stopPropagation(),await bt(),await Re({manual:!0})})}),t.querySelectorAll(".st-pw-export-persona-btn").forEach(s=>{s.addEventListener("click",async r=>{r.stopPropagation();const c=s.getAttribute("data-avatar-id")||e?.avatarId||"";c&&await ua([c])})}),t.querySelectorAll(".st-pw-import-share-pack-btn").forEach(s=>{s.addEventListener("click",r=>{r.stopPropagation(),Za()})}),t.querySelectorAll(".st-pw-right-block-toggle").forEach(s=>{s.addEventListener("click",r=>{r.stopPropagation();const c=s.getAttribute("data-block-id");c&&(Ma(c),n())})}),t.querySelectorAll(".st-pw-toggle-all-bound-chars").forEach(s=>{s.addEventListener("click",r=>{r.stopPropagation();const c=s.getAttribute("data-avatar-id")||e?.avatarId||"";c&&(o.expandedBoundCharsForAvatar.has(c)?o.expandedBoundCharsForAvatar.delete(c):o.expandedBoundCharsForAvatar.add(c),M(),n())})}),t.querySelectorAll(".st-pw-clear-persona-chars-btn").forEach(s=>{s.addEventListener("click",async r=>{r.stopPropagation();const c=s.getAttribute("data-avatar-id")||e?.avatarId||"";c&&await za(c)})}),t.querySelectorAll(".st-pw-change-avatar-btn").forEach(s=>{s.addEventListener("click",async r=>{r.stopPropagation();const c=s.getAttribute("data-avatar-id")||e?.avatarId||"";c&&await De({targetAvatarId:c})})}),t.querySelector(".st-pw-preview-active-prompt-btn")?.addEventListener("click",async()=>{await rs()}),t.querySelector("#st_pw_search_input")?.addEventListener("input",s=>{o.searchQuery=s.target.value;const r=s.target.selectionStart;Ht({force:!0});const c=t.querySelector("#st_pw_search_input");c&&(c.focus(),c.setSelectionRange(r,r))}),t.querySelectorAll(".st-pw-filter-pill[data-filter]").forEach(s=>{s.addEventListener("click",()=>{o.activeFilter=s.getAttribute("data-filter")||"all",n()})}),t.querySelectorAll(".st-pw-char-filter-select").forEach(s=>{s.addEventListener("change",r=>{o.activeFilter=r.target.value||"all",r.target.blur?.(),n()})}),t.querySelectorAll(".st-pw-folder-toggle").forEach(s=>{s.addEventListener("click",()=>{const r=s.getAttribute("data-section-id");r&&(o.collapsedSections.has(r)?o.collapsedSections.delete(r):o.collapsedSections.add(r),ht(),n())})}),t.querySelector("#st_pw_create_char_group_select, #st_pw_inline_char_group_select")?.addEventListener("change",s=>{const r=s.target.value;s.target.value="",r&&Et({mode:"edit_character",targetName:r,preselectedIds:e?[e.avatarId]:[]})}),t.querySelectorAll(".st-pw-open-batch-char").forEach(s=>{s.addEventListener("click",r=>{r.stopPropagation();const c=s.getAttribute("data-char-name");c&&Et({mode:"edit_character",targetName:c})})}),t.querySelectorAll(".st-pw-open-batch-group").forEach(s=>{s.addEventListener("click",r=>{r.stopPropagation();const c=s.getAttribute("data-group-name");c&&Et({mode:"edit_group",targetName:c})})}),t.querySelectorAll(".st-pw-close-batch").forEach(s=>{s.addEventListener("click",()=>{o.batchAssignTarget=null,n()})}),t.querySelectorAll(".st-pw-batch-check").forEach(s=>{s.addEventListener("change",r=>{const c=r.target.getAttribute("data-target-type"),p=r.target.getAttribute("data-target-name"),m=r.target.getAttribute("data-avatar-id");if(!(!p||!m)){if(c==="character")r.target.checked?It(m,p):Jt(m,p);else if(c==="group"){const h=nt(m);r.target.checked?zt(h,p):ae(h,p),q(),n()}}})}),t.querySelector(".st-pw-add-group-btn, .st-pw-inline-add-group-btn")?.addEventListener("click",()=>{Et({mode:"create_group"})}),t.querySelectorAll(".st-pw-add-subgroup-btn").forEach(s=>{s.addEventListener("click",r=>{r.stopPropagation();const c=s.getAttribute("data-parent-name")||"";Et({mode:"create_group",presetParent:c})})}),t.querySelectorAll(".st-pw-move-parent-group-btn").forEach(s=>{s.addEventListener("click",r=>{r.stopPropagation();const c=s.getAttribute("data-parent-name"),p=s.getAttribute("data-move-dir");c&&p&&aa(c,r.shiftKey&&p==="up"?"top":p)})}),t.querySelectorAll(".st-pw-rename-parent-group-btn").forEach(s=>{s.addEventListener("click",r=>{r.stopPropagation();const c=s.getAttribute("data-parent-name");c&&as(c)})}),t.querySelectorAll(".st-pw-delete-parent-group-btn").forEach(s=>{s.addEventListener("click",async r=>{r.stopPropagation();const c=s.getAttribute("data-parent-name");if(!c||!await $t(`删除大类文件夹「${c}」`,`将移除「${c}」及其下属全部子分组，组内 User 本身不会被删除（所属的其他分组不受影响）。`))return;const p=m=>tt(m).parent===c;i.groups=(i.groups||[]).filter(m=>!p(m));for(const m of Object.values(i.profiles)){if(!m)continue;const h=st(m);h.some(p)&&Dt(m,h.filter(f=>!p(f)))}(o.activeFilter===`gparent:${c}`||o.activeFilter===`group:${c}`||o.activeFilter.startsWith(`group:${c}/`))&&(o.activeFilter="all"),M(),q(),n()})}),t.querySelectorAll(".st-pw-move-group-btn").forEach(s=>{s.addEventListener("click",r=>{r.stopPropagation();const c=s.getAttribute("data-group-name"),p=s.getAttribute("data-move-dir");c&&p&&Na(c,r.shiftKey&&p==="up"?"top":p)})}),t.querySelectorAll(".st-pw-rename-group-btn").forEach(s=>{s.addEventListener("click",r=>{r.stopPropagation();const c=s.getAttribute("data-group-name");c&&Et({mode:"edit_group_meta",targetName:c})})}),t.querySelectorAll(".st-pw-delete-group-btn").forEach(s=>{s.addEventListener("click",async r=>{r.stopPropagation();const c=s.getAttribute("data-group-name");if(c&&await $t(`删除自定义分组「${c}」`,"组内 User 本身不会被删除，仅从该分组移出（其他所属分组不受影响）。")){i.groups=i.groups.filter(p=>p!==c);for(const p of Object.values(i.profiles))p&&ae(p,c);if(i.autoGroupSameName){Array.isArray(i.excludedAutoSameNames)||(i.excludedAutoSameNames=[]);const p=tt(c);for(const m of[c.toLowerCase(),(p.child||p.fullName).toLowerCase()])m&&!i.excludedAutoSameNames.includes(m)&&i.excludedAutoSameNames.push(m)}o.activeFilter===`group:${c}`&&(o.activeFilter="all"),M(),q(),n()}})}),t.querySelectorAll(".st-pw-toggle-multi-btn").forEach(s=>{s.addEventListener("click",r=>{r.stopPropagation(),o.multiSelectMode=!o.multiSelectMode,o.multiSelectMode||(o.multiSelectedIds.clear(),o.lastMultiClickedAvatarId=""),M(),n()})}),t.querySelectorAll(".st-pw-multi-exit").forEach(s=>{s.addEventListener("click",r=>{r.stopPropagation(),o.multiSelectMode=!1,o.multiSelectedIds.clear(),o.lastMultiClickedAvatarId="",M(),n()})}),t.querySelectorAll(".st-pw-multi-select-visible").forEach(s=>{s.addEventListener("click",r=>{r.stopPropagation(),t.querySelectorAll(".st-pw-persona-list .st-pw-persona-item[data-avatar-id]").forEach(c=>{const p=c.getAttribute("data-avatar-id");p&&o.multiSelectedIds.add(p)}),le()})}),t.querySelectorAll(".st-pw-multi-invert-visible").forEach(s=>{s.addEventListener("click",r=>{r.stopPropagation();const c=new Set;t.querySelectorAll(".st-pw-persona-list .st-pw-persona-item[data-avatar-id]").forEach(p=>{const m=p.getAttribute("data-avatar-id");!m||c.has(m)||(c.add(m),o.multiSelectedIds.has(m)?o.multiSelectedIds.delete(m):o.multiSelectedIds.add(m))}),le()})}),t.querySelectorAll(".st-pw-multi-clear").forEach(s=>{s.addEventListener("click",r=>{r.stopPropagation(),o.multiSelectedIds.clear(),o.lastMultiClickedAvatarId="",le()})}),t.querySelectorAll(".st-pw-multi-select-section").forEach(s=>{s.addEventListener("click",r=>{r.stopPropagation();const c=s.closest(".st-pw-folder-section");if(!c)return;const p=Array.from(c.querySelectorAll(".st-pw-persona-item[data-avatar-id]")).map(h=>h.getAttribute("data-avatar-id")).filter(Boolean);if(p.length===0)return;const m=p.every(h=>o.multiSelectedIds.has(h));for(const h of p)m?o.multiSelectedIds.delete(h):o.multiSelectedIds.add(h);le()})}),t.querySelectorAll(".st-pw-multi-group-select").forEach(s=>{s.addEventListener("change",async r=>{const c=r.target.value;r.target.value="",r.target.blur?.(),c&&await Ha(c)})}),t.querySelectorAll(".st-pw-multi-char-select").forEach(s=>{s.addEventListener("change",async r=>{const c=r.target.value;r.target.value="",r.target.blur?.(),c&&await Ba(c)})}),t.querySelectorAll(".st-pw-multi-book-select").forEach(s=>{s.addEventListener("change",async r=>{const c=r.target.value;r.target.value="",r.target.blur?.(),c&&await Ga(c)})}),t.querySelectorAll(".st-pw-multi-fav-on").forEach(s=>{s.addEventListener("click",r=>{r.stopPropagation(),ca(!0)})}),t.querySelectorAll(".st-pw-multi-fav-off").forEach(s=>{s.addEventListener("click",r=>{r.stopPropagation(),ca(!1)})}),t.querySelectorAll(".st-pw-multi-export").forEach(s=>{s.addEventListener("click",async r=>{r.stopPropagation();const c=Qt();c.length>0&&await ua(c)})}),t.querySelectorAll(".st-pw-multi-delete").forEach(s=>{s.addEventListener("click",async r=>{r.stopPropagation(),await Va()})}),t.querySelectorAll(".st-pw-persona-item").forEach(s=>{s.addEventListener("click",r=>{if(r.target.closest(".st-pw-fav-btn")||r.target.closest(".st-pw-use-persona-btn"))return;const c=s.getAttribute("data-avatar-id");if(c){if(o.multiSelectMode){const p=!o.multiSelectedIds.has(c);if(r.shiftKey&&o.lastMultiClickedAvatarId&&o.lastMultiClickedAvatarId!==c){const m=Array.from(t.querySelectorAll(".st-pw-persona-list .st-pw-persona-item[data-avatar-id]")),h=m.findIndex(y=>y.getAttribute("data-avatar-id")===o.lastMultiClickedAvatarId),f=m.findIndex(y=>y.getAttribute("data-avatar-id")===c);if(h!==-1&&f!==-1){const[y,u]=h<f?[h,f]:[f,h];for(let b=y;b<=u;b++){const w=m[b].getAttribute("data-avatar-id");w&&(p?o.multiSelectedIds.add(w):o.multiSelectedIds.delete(w))}}}p?o.multiSelectedIds.add(c):o.multiSelectedIds.delete(c),o.lastMultiClickedAvatarId=c,le();return}t.id==="stm_pw_wardrobe_modal"&&(o.selectedAvatarId=c,o.expandedTraitIdx=null,Ht())}})}),t.querySelectorAll(".st-pw-fav-btn").forEach(s=>{s.addEventListener("click",r=>{r.stopPropagation();const c=s.getAttribute("data-avatar-id");if(!c)return;const p=nt(c);p.favorite=!p.favorite,q(),n()})}),t.querySelectorAll(".st-pw-use-persona-btn, .st-pw-detail-switch-btn").forEach(s=>{s.addEventListener("click",async r=>{r.stopPropagation();const c=s.getAttribute("data-avatar-id");c&&(o.selectedAvatarId=c,await ce(c))})}),t.querySelectorAll(".st-pw-act-jump-book").forEach(s=>{s.addEventListener("click",()=>{const r=s.getAttribute("data-book");_e(r,{fromWardrobeModal:!0})})}),t.querySelectorAll(".st-pw-act-popup-book").forEach(s=>{s.addEventListener("click",()=>{const r=s.getAttribute("data-book");ts(r)})}),!e)return;const d=e.meta;t.querySelector("#st_pw_detail_group")?.addEventListener("change",async s=>{const r=s.target,c=r.value;if(r.value="",!!c){if(c==="__new__"){Et({mode:"create_group",preselectedIds:[e.avatarId]});return}else if(c==="__clear_all__")Dt(d,[]);else{const p=c.replace(/^add:/,"").trim();if(!p)return;i.groups.includes(p)||i.groups.push(p),zt(d,p)}M(),q(),n()}}),t.querySelectorAll(".st-pw-group-chip-remove").forEach(s=>{s.addEventListener("click",r=>{r.stopPropagation();const c=s.getAttribute("data-group");c&&(ae(d,c),M(),q(),n())})}),t.querySelectorAll(".st-pw-group-chip-jump").forEach(s=>{s.addEventListener("click",()=>{const r=s.getAttribute("data-group");r&&(o.activeFilter=`group:${r}`,o.collapsedSections.delete(`group:${r}`),ht(),n())})}),t.querySelector("#st_pw_detail_tags")?.addEventListener("change",s=>{d.tags=s.target.value.split(/[,，]/).map(r=>r.trim()).filter(Boolean),q(),n()}),t.querySelector("#st_pw_bind_current_char_btn")?.addEventListener("click",async s=>{const r=s.currentTarget.getAttribute("data-char");r&&await It(e.avatarId,r)}),t.querySelector("#st_pw_bind_char_select")?.addEventListener("change",async s=>{const r=s.target;let c=r.value;c&&(c==="__custom__"&&(c=await he("手动输入角色卡名称","",{placeholder:"输入要绑定的角色卡名称…"})||""),c.trim()?await It(e.avatarId,c.trim()):r.value="")}),t.querySelectorAll(".st-pw-chip-remove").forEach(s=>{s.addEventListener("click",()=>{const r=s.getAttribute("data-char");r&&Jt(e.avatarId,r)})}),t.querySelectorAll(".st-pw-char-chip-jump").forEach(s=>{s.addEventListener("click",()=>{const r=s.getAttribute("data-char");r&&(o.activeFilter=`char:${r}`,n())})}),t.querySelector("#st_pw_primary_book_select")?.addEventListener("change",s=>{const r=s.target.value;ve(e.avatarId,{lorebook:r})}),t.querySelector("#st_pw_add_extra_book_btn")?.addEventListener("click",()=>{const s=t.querySelector("#st_pw_add_extra_book_select")?.value?.trim();s&&(d.extraWorldbooks.some(r=>r.name===s)||(d.extraWorldbooks.push({name:s,enabled:!0}),q(),n()))}),t.querySelectorAll(".st-pw-toggle-extra-book").forEach(s=>{s.addEventListener("change",r=>{const c=Number(r.target.getAttribute("data-idx"));d.extraWorldbooks[c]&&(d.extraWorldbooks[c].enabled=r.target.checked,q(),n())})}),t.querySelectorAll(".st-pw-remove-extra-book").forEach(s=>{s.addEventListener("click",()=>{const r=Number(s.getAttribute("data-idx"));d.extraWorldbooks.splice(r,1),q(),n()})}),t.querySelector("#st_pw_add_trait_btn")?.addEventListener("click",()=>{d.traits.push({id:`trait_${Date.now()}`,title:`设定 #${d.traits.length+1}`,content:"",enabled:!0,triggerMode:"always",keywords:""}),o.expandedTraitIdx=d.traits.length-1,q(),n()}),t.querySelectorAll(".st-pw-trait-enable").forEach(s=>{s.addEventListener("change",r=>{const c=Number(r.target.getAttribute("data-idx"));d.traits[c]&&(d.traits[c].enabled=r.target.checked,q(),n())})}),t.querySelectorAll(".st-pw-trait-toggle-mode").forEach(s=>{s.addEventListener("click",()=>{const r=Number(s.getAttribute("data-idx"));d.traits[r]&&(d.traits[r].triggerMode=d.traits[r].triggerMode==="keyword"?"always":"keyword",o.expandedTraitIdx=r,q(),n())})}),t.querySelectorAll(".st-pw-trait-expand").forEach(s=>{s.addEventListener("click",()=>{const r=Number(s.getAttribute("data-idx"));o.expandedTraitIdx=o.expandedTraitIdx===r?null:r,n()})}),t.querySelectorAll(".st-pw-trait-title").forEach(s=>{s.addEventListener("change",r=>{const c=Number(r.target.getAttribute("data-idx"));d.traits[c]&&(d.traits[c].title=r.target.value.trim(),q(),n())})}),t.querySelectorAll(".st-pw-trait-keywords").forEach(s=>{s.addEventListener("change",r=>{const c=Number(r.target.getAttribute("data-idx"));d.traits[c]&&(d.traits[c].keywords=r.target.value,q())})}),t.querySelectorAll(".st-pw-trait-content").forEach(s=>{s.addEventListener("change",r=>{const c=Number(r.target.getAttribute("data-idx"));d.traits[c]&&(d.traits[c].content=r.target.value,q())})}),t.querySelectorAll(".st-pw-trait-delete").forEach(s=>{s.addEventListener("click",()=>{const r=Number(s.getAttribute("data-idx"));d.traits.splice(r,1),o.expandedTraitIdx===r&&(o.expandedTraitIdx=null),q(),n()})}),t.querySelector("#st_pw_save_base_desc_btn")?.addEventListener("click",()=>{const s=t.querySelector("#st_pw_base_description")?.value??"",r=t.querySelector("#st_pw_private_note")?.value??"";d.note=r,ve(e.avatarId,{description:s}),globalThis.toastr?.success?.("已保存")}),t.querySelector("#st_pw_private_note")?.addEventListener("change",s=>{d.note=s.target.value,q()}),t.querySelector(".st-pw-save-preset-btn")?.addEventListener("click",async()=>{const s=`状态 #${(d.presets?.length||0)+1}`,r=await he("保存状态快照预设",s,{subtitle:"例如：日常态 / 战斗态 / IF线"});if(!r||!r.trim())return;const c=await da(e,r.trim());c&&(d.presets.push(c),d.activePresetId=c.id,q(),n(),globalThis.toastr?.success?.(`已保存状态快照「${c.name}」`))}),t.querySelector(".st-pw-clone-variant-btn")?.addEventListener("click",async()=>{await pa(e)}),t.querySelectorAll(".st-pw-apply-preset-btn").forEach(s=>{s.addEventListener("click",async r=>{r.stopPropagation();const c=s.getAttribute("data-preset-id");c&&await ye(e,c)})}),t.querySelectorAll(".st-pw-overwrite-preset-btn").forEach(s=>{s.addEventListener("click",async r=>{r.stopPropagation();const c=s.getAttribute("data-preset-id"),p=d.presets.findIndex(f=>f.id===c);if(p===-1)return;const m=d.presets[p],h=await da(e,m.name,m.id);h&&(d.presets[p]=h,d.activePresetId=h.id,q(),n(),globalThis.toastr?.success?.(`已用当前状态更新快照「${h.name}」`))})}),t.querySelectorAll(".st-pw-preset-to-variant-btn").forEach(s=>{s.addEventListener("click",async r=>{r.stopPropagation();const c=s.getAttribute("data-preset-id"),p=d.presets.find(m=>m.id===c);p&&await pa(e,{fromPreset:p})})}),t.querySelectorAll(".st-pw-delete-preset-btn").forEach(s=>{s.addEventListener("click",async r=>{r.stopPropagation();const c=s.getAttribute("data-preset-id"),p=d.presets.find(m=>m.id===c);p&&await $t("删除状态快照",`确定删除状态快照「${p.name}」吗？`)&&(d.presets=d.presets.filter(m=>m.id!==c),d.activePresetId===c&&(d.activePresetId=""),q(),n())})}),t.querySelectorAll(".st-pw-scan-history-btn").forEach(s=>{s.addEventListener("click",async r=>{r.stopPropagation(),await oa()})}),t.querySelectorAll(".st-pw-toggle-stats-detail-btn").forEach(s=>{s.addEventListener("click",r=>{r.stopPropagation(),o.showStatsDetail=!o.showStatsDetail,n()})}),t.querySelectorAll(".st-pw-reset-user-stats-btn").forEach(s=>{s.addEventListener("click",async r=>{r.stopPropagation(),await $t("清空使用统计记录",`确定清空「${e.name}」的使用统计记录吗？`)&&(d.usageStats={chats:{},extraLiveMs:0},q(),n())})})}async function rs(){const t=X().find(l=>l.isActive);let e=[];try{e=z().chat||[]}catch{}const{blocks:a,summary:i}=await ha(e);let n=document.querySelector("#st_pw_preview_modal");n||(n=document.createElement("div"),n.id="st_pw_preview_modal",n.className="st-pw-modal-backdrop",document.body.appendChild(n)),Wt(n),n.classList.remove("st-pw-hidden"),n.innerHTML=`
    <div class="st-pw-wb-dialog" role="dialog" aria-modal="true">
      <div class="st-pw-modal-header">
        <div class="st-pw-header-left">
          <span class="st-pw-modal-title">当前生效预览：${C(t?.name||"无")}</span>
        </div>
        <div class="st-pw-modal-header-actions">
          <button type="button" class="menu_button st-pw-mini-btn st-pw-close-preview-btn" title="关闭"><i class="fa-solid fa-xmark"></i> 关闭</button>
        </div>
      </div>
      <div class="st-pw-wb-body">
        <div class="st-pw-block">
          <div class="st-pw-block-title">原生人设描述</div>
          <pre class="st-pw-code-preview">${C(t?.description||"（空）")}</pre>
        </div>
        <div class="st-pw-block">
          <div class="st-pw-block-title">主绑定世界书</div>
          <div>${t?.lorebook?C(t.lorebook):"未绑定"}</div>
        </div>
        <div class="st-pw-block">
          <div class="st-pw-block-title">本轮命中的附加书与随身设定 (${i.length})</div>
          ${i.length===0?'<div class="st-pw-muted">无额外命中项</div>':`
                <ul class="st-pw-hit-list">
                  ${i.map(l=>`<li><strong>${C(l.book?`[${l.book}] ${l.title}`:l.title)}</strong> <span class="st-pw-muted">(${C(l.reason)})</span></li>`).join("")}
                </ul>
                <pre class="st-pw-code-preview">${C(a.join(`

`))}</pre>
              `}
        </div>
      </div>
    </div>
  `,n.querySelector(".st-pw-close-preview-btn")?.addEventListener("click",()=>{n.classList.add("st-pw-hidden")})}function ka(t,e,a,i,n,l){const d=G().sortBy||"default";if(o.activeFilter==="fav"){const u=it(t.filter(b=>b.meta.favorite&&dt(b,l)),d);return u.length?`<div class="st-pw-flat-list-body">${u.map(b=>kt(b,e)).join("")}</div>`:'<div class="st-pw-empty-state">暂无收藏的 User</div>'}if(o.activeFilter==="global"){const u=it(t.filter(b=>!b.isLukerCharacterOnly&&dt(b,l)),d);return u.length?`<div class="st-pw-flat-list-body">${u.map(b=>kt(b,e)).join("")}</div>`:'<div class="st-pw-empty-state">无匹配的全局人设</div>'}if(o.activeFilter==="dedicated"){const u=it(t.filter(b=>b.isLukerCharacterOnly&&dt(b,l)),d);return u.length?`<div class="st-pw-flat-list-body">${u.map(b=>kt(b,e)).join("")}</div>`:'<div class="st-pw-empty-state">无匹配的卡内专属人设</div>'}if(o.activeFilter==="chatted"){const u=it(t.filter(b=>{const w=Ut(b.avatarId);return(w.chatCount>0||w.durationMs>0)&&dt(b,l)}),d);return u.length?`<div class="st-pw-flat-list-body">${u.map(b=>kt(b,e)).join("")}</div>`:'<div class="st-pw-empty-state">暂无有聊天记录的 User，可点右侧「扫描历史档」回溯</div>'}const s=[],r=new Map;for(const u of a)if(!u.isCurrentChar&&u.members.length===1){const b=u.members[0].avatarId;r.set(b,(r.get(b)||0)+1)}const c=new Map,p=(u,{isNested:b=!1}={})=>{const w=o.batchAssignTarget?.type==="character"&&o.batchAssignTarget?.name.toLowerCase()===u.name.toLowerCase(),v=it(u.members.filter(A=>dt(A,l)),d);if(l&&v.length===0)return"";const _=!l&&o.collapsedSections.has(u.id);return`
      <div class="st-pw-folder-section ${b?"st-pw-subfolder-section":""}" data-section-id="${g(u.id)}">
        <div class="st-pw-folder-header">
          <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="${g(u.id)}">
            <i class="fa-solid fa-chevron-${_?"right":"down"} st-pw-folder-arrow"></i>
            ${u.avatarUrl?`<img class="st-pw-folder-char-avatar" src="${g(u.avatarUrl)}" loading="lazy" decoding="async" alt="" onerror="this.style.display='none'" />`:'<i class="fa-solid fa-user-tag st-pw-folder-icon"></i>'}
            <span class="st-pw-folder-name">${C(u.name)}</span>
            <span class="st-pw-folder-count">${u.members.length}</span>
            ${u.isCurrentChar?'<span class="st-pw-tiny-tag">当前角色</span>':""}
          </div>
          <div class="st-pw-folder-actions">
            ${o.multiSelectMode&&!_&&v.length>0?'<button type="button" class="st-pw-link-btn st-pw-multi-select-section" title="全选或取消本组所有可见人设">全选本组</button>':""}
            <button type="button" class="st-pw-icon-btn st-pw-open-batch-char" data-char-name="${g(u.name)}" title="勾选/管理绑定到此角色下的多个 User">
              <i class="fa-solid fa-user-plus"></i>
            </button>
          </div>
        </div>
        ${w?va("character",u.name,t):""}
        ${_?"":`<div class="st-pw-folder-body">${v.length?v.map(A=>kt(A,e)).join(""):'<div class="st-pw-muted-hint">无匹配项</div>'}</div>`}
      </div>
    `},m=[],h=new Set;let f=0;for(const u of a){if(o.activeFilter!=="all"&&o.activeFilter!==u.id)continue;if(o.activeFilter===u.id||u.isCurrentChar){const w=p(u,{isNested:!1});w&&s.push(w);continue}if(!(o.batchAssignTarget?.type==="character"&&o.batchAssignTarget?.name.toLowerCase()===u.name.toLowerCase())&&u.members.length===1&&(r.get(u.members[0].avatarId)||0)>=3){const w=u.members[0];c.set(w.avatarId,w);continue}const b=p(u,{isNested:!0});if(b){m.push(b),f++;for(const w of u.members)h.add(w.avatarId)}}if(o.activeFilter==="all"&&c.size>0){const u=it([...c.values()].filter(b=>st(b.meta).length===0&&dt(b,l)),d);if(u.length>0){const b=!l&&o.collapsedSections.has("multi_char_general");for(const w of u)h.add(w.avatarId);f++,m.push(`
        <div class="st-pw-folder-section st-pw-subfolder-section" data-section-id="multi_char_general">
          <div class="st-pw-folder-header">
            <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="multi_char_general">
              <i class="fa-solid fa-chevron-${b?"right":"down"} st-pw-folder-arrow"></i>
              <i class="fa-solid fa-users-gear st-pw-folder-icon"></i>
              <span class="st-pw-folder-name">多角色通用绑定</span>
              <span class="st-pw-folder-count">${u.length}</span>
            </div>
            ${o.multiSelectMode&&!b&&u.length>0?'<div class="st-pw-folder-actions"><button type="button" class="st-pw-link-btn st-pw-multi-select-section">全选本组</button></div>':""}
          </div>
          ${b?"":`<div class="st-pw-folder-body">${u.map(w=>kt(w,e)).join("")}</div>`}
        </div>
      `)}}if(o.activeFilter==="all"&&m.length>0){const u=!l&&o.collapsedSections.has("other_chars_archive");s.push(`
      <div class="st-pw-folder-section st-pw-parent-folder-section st-pw-char-archive-section" data-section-id="other_chars_archive">
        <div class="st-pw-folder-header">
          <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="other_chars_archive">
            <i class="fa-solid fa-chevron-${u?"right":"down"} st-pw-folder-arrow"></i>
            <i class="fa-solid fa-masks-theater st-pw-folder-icon"></i>
            <span class="st-pw-folder-name">其他角色绑定</span>
            <span class="st-pw-folder-count">${h.size}</span>
            <span class="st-pw-tiny-tag">${f}组</span>
          </div>
        </div>
        ${u?"":`<div class="st-pw-subfolders-wrap">${m.join("")}</div>`}
      </div>
    `)}const y=(u,{displayTitle:b=u.name,isSubfolder:w=!1,idx:v=0,total:_=1,allowReorder:A=!1}={})=>{const k=it(u.members.filter(I=>dt(I,l)),d);if(l&&k.length===0)return"";const T=!l&&o.collapsedSections.has(u.id),E=o.batchAssignTarget?.type==="group"&&o.batchAssignTarget?.name===u.name;return`
      <div class="st-pw-folder-section ${w?"st-pw-subfolder-section":""}" data-section-id="${g(u.id)}">
        <div class="st-pw-folder-header">
          <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="${g(u.id)}">
            <i class="fa-solid fa-chevron-${T?"right":"down"} st-pw-folder-arrow"></i>
            <i class="fa-${u.isSameNameGroup?"solid fa-user-group":w?"solid fa-folder-tree":"regular fa-folder"} st-pw-folder-icon"></i>
            <span class="st-pw-folder-name">${C(b)}</span>
            <span class="st-pw-folder-count">${u.members.length}</span>
            ${u.isSameNameGroup?'<span class="st-pw-tiny-tag st-pw-samename-tag" title="同名 User 自动聚合分组">同名</span>':""}
          </div>
          <div class="st-pw-folder-actions">
            ${o.multiSelectMode&&!T&&k.length>0?'<button type="button" class="st-pw-link-btn st-pw-multi-select-section" title="全选或取消本组所有可见人设">全选本组</button>':""}
            ${A&&v>1?`<button type="button" class="st-pw-icon-btn st-pw-move-group-btn" data-group-name="${g(u.name)}" data-move-dir="top" title="置顶此分组"><i class="fa-solid fa-angles-up"></i></button>`:""}
            ${A&&v>0?`<button type="button" class="st-pw-icon-btn st-pw-move-group-btn" data-group-name="${g(u.name)}" data-move-dir="up" title="上移分组"><i class="fa-solid fa-arrow-up"></i></button>`:""}
            ${A&&v<_-1?`<button type="button" class="st-pw-icon-btn st-pw-move-group-btn" data-group-name="${g(u.name)}" data-move-dir="down" title="下移分组"><i class="fa-solid fa-arrow-down"></i></button>`:""}
            <button type="button" class="st-pw-icon-btn st-pw-open-batch-group" data-group-name="${g(u.name)}" title="编辑分组（可设上级大类、改名、批量增减组员）">
              <i class="fa-solid fa-user-plus"></i>
            </button>
            <button type="button" class="st-pw-icon-btn st-pw-rename-group-btn" data-group-name="${g(u.name)}" title="编辑分组名称与所属上级大类">
              <i class="fa-solid fa-pen"></i>
            </button>
            <button type="button" class="st-pw-icon-btn st-pw-delete-group-btn" data-group-name="${g(u.name)}" title="删除分组">
              <i class="fa-solid fa-trash-can"></i>
            </button>
          </div>
        </div>
        ${E?va("group",u.name,t):""}
        ${T?"":`<div class="st-pw-folder-body">${k.length?k.map(I=>kt(I,e,{currentGroupName:u.name})).join(""):'<div class="st-pw-muted-hint">组内暂无 User，点右上角小人图标可批量勾选加入</div>'}</div>`}
      </div>
    `};if(o.activeFilter.startsWith("group:")){const u=i.find(b=>b.id===o.activeFilter);if(u){const b=y(u,{displayTitle:u.name,isSubfolder:!1,allowReorder:!1});b&&s.push(b)}}else if(o.activeFilter==="all"||o.activeFilter.startsWith("gparent:")){const u=ee(i),b=o.activeFilter==="all"&&u.length>1;for(let w=0;w<u.length;w++){const v=u[w];if(o.activeFilter.startsWith("gparent:")&&o.activeFilter!==v.sectionId)continue;if(v.kind==="leaf"){const E=y(v.group,{displayTitle:v.group.name,isSubfolder:!1,idx:w,total:u.length,allowReorder:b});E&&s.push(E);continue}const _=v.directGroup?it(v.directGroup.members.filter(E=>dt(E,l)),d):[],A=[],k=v.children.length>1;for(let E=0;E<v.children.length;E++){const I=v.children[E],P=y(I.group,{displayTitle:I.childName,isSubfolder:!0,idx:E,total:v.children.length,allowReorder:k});P&&A.push(P)}if(l&&_.length===0&&A.length===0)continue;const T=!l&&o.activeFilter!==v.sectionId&&o.collapsedSections.has(v.sectionId);s.push(`
        <div class="st-pw-folder-section st-pw-parent-folder-section" data-section-id="${g(v.sectionId)}">
          <div class="st-pw-folder-header st-pw-parent-folder-header">
            <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="${g(v.sectionId)}">
              <i class="fa-solid fa-chevron-${T?"right":"down"} st-pw-folder-arrow"></i>
              <i class="fa-regular fa-folder${T?"":"-open"} st-pw-folder-icon"></i>
              <span class="st-pw-folder-name">${C(v.parentName)}</span>
              <span class="st-pw-folder-count">${v.uniqueCount}</span>
              <span class="st-pw-tiny-tag">${v.children.length}子组</span>
            </div>
            <div class="st-pw-folder-actions">
              ${b&&w>1?`<button type="button" class="st-pw-icon-btn st-pw-move-parent-group-btn" data-parent-name="${g(v.parentName)}" data-move-dir="top" title="置顶此大类"><i class="fa-solid fa-angles-up"></i></button>`:""}
              ${b&&w>0?`<button type="button" class="st-pw-icon-btn st-pw-move-parent-group-btn" data-parent-name="${g(v.parentName)}" data-move-dir="up" title="上移大类"><i class="fa-solid fa-arrow-up"></i></button>`:""}
              ${b&&w<u.length-1?`<button type="button" class="st-pw-icon-btn st-pw-move-parent-group-btn" data-parent-name="${g(v.parentName)}" data-move-dir="down" title="下移大类"><i class="fa-solid fa-arrow-down"></i></button>`:""}
              <button type="button" class="st-pw-icon-btn st-pw-add-subgroup-btn" data-parent-name="${g(v.parentName)}" title="在「${g(v.parentName)}」下新建子分组">
                <i class="fa-solid fa-folder-plus"></i>
              </button>
              <button type="button" class="st-pw-icon-btn st-pw-rename-parent-group-btn" data-parent-name="${g(v.parentName)}" title="编辑大类「${g(v.parentName)}」（改名 / 批量勾选已有分组并入或移出）">
                <i class="fa-solid fa-pen"></i>
              </button>
              <button type="button" class="st-pw-icon-btn st-pw-delete-parent-group-btn" data-parent-name="${g(v.parentName)}" title="删除大类「${g(v.parentName)}」及其子分组">
                <i class="fa-solid fa-trash-can"></i>
              </button>
            </div>
          </div>
          ${T?"":`
                ${_.length>0?`<div class="st-pw-folder-body">${_.map(E=>kt(E,e,{currentGroupName:v.parentName})).join("")}</div>`:""}
                <div class="st-pw-subfolders-wrap">${A.join("")}</div>
              `}
        </div>
      `)}}if(o.activeFilter==="all"||o.activeFilter==="ungrouped"){const u=it(n.filter(b=>dt(b,l)),d);if(a.length===0&&i.length===0)return u.length?`<div class="st-pw-flat-list-body">${u.map(b=>kt(b,e)).join("")}</div>`:'<div class="st-pw-empty-state">无匹配人设</div>';if(u.length>0||o.activeFilter==="ungrouped"){const b=o.collapsedSections.has("ungrouped");s.push(`
        <div class="st-pw-folder-section" data-section-id="ungrouped">
          <div class="st-pw-folder-header">
            <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="ungrouped">
              <i class="fa-solid fa-chevron-${b?"right":"down"} st-pw-folder-arrow"></i>
              <span class="st-pw-folder-name st-pw-muted">未分组</span>
              <span class="st-pw-folder-count">${u.length}</span>
            </div>
            ${o.multiSelectMode&&!b&&u.length>0?'<div class="st-pw-folder-actions"><button type="button" class="st-pw-link-btn st-pw-multi-select-section" title="一键全选未分组人设">全选本组</button></div>':""}
          </div>
          ${b?"":`<div class="st-pw-folder-body">${u.map(w=>kt(w,e)).join("")}</div>`}
        </div>
      `)}}return s.length?s.join(""):'<div class="st-pw-empty-state">无匹配人设</div>'}function xt({forceRight:t=!1}={}){const e=G(),a=document.querySelector("#PersonaManagement .persona_management_left_column"),i=document.querySelector("#st_pw_inline_left_panel"),n=document.querySelector("#st_pw_native_persona_helper");if(!e.enhanceNativePersonaPanel){fe(a),i?.remove(),n?.remove();return}const l=X(),d=l.find(L=>L.isActive)||null,s=Ne(),r=re(),c=Ct()?.name||"",{characterGroups:p,customGroups:m,ungroupedMembers:h,sameNameBuckets:f}=Vt(l);if(o.activeFilter.startsWith("char:")&&!p.some(L=>L.id===o.activeFilter)&&(o.activeFilter="all"),o.activeFilter.startsWith("group:")&&!m.some(L=>L.id===o.activeFilter)&&(o.activeFilter="all"),o.activeFilter.startsWith("gparent:")){const L=o.activeFilter.slice(8);m.some(O=>tt(O.name).parent===L)||(o.activeFilter="all")}const y=d||l.find(L=>L.avatarId===o.selectedAvatarId)||l[0]||null;y&&!o.selectedAvatarId&&(o.selectedAvatarId=y.avatarId);const u=document.querySelector("#PersonaManagement"),b=document.querySelector("#PersonaManagement .persona_management_right_column");if(a){let L=i;if(L||(L=document.createElement("div"),L.id="st_pw_inline_left_panel",L.className="st-pw-inline-left-panel",a.insertBefore(L,a.firstChild)),Ot(L),!(!t&&document.activeElement&&L.contains(document.activeElement)&&document.activeElement.tagName==="SELECT"))if(o.useRawNativeLeftList){fe(a);const O=`
          <div class="st-pw-raw-mode-bar">
            <span class="st-pw-muted">当前为原生平铺列表</span>
            <button type="button" class="menu_button st-pw-mini-btn st-pw-toggle-raw-list-btn">
              <i class="fa-solid fa-folder-tree"></i> 切回分组接管视图
            </button>
          </div>
        `;(L.childElementCount===0||o.lastLeftRenderedHtml!==O)&&(o.lastLeftRenderedHtml=O,L.innerHTML=O,L.querySelector(".st-pw-toggle-raw-list-btn")?.addEventListener("click",()=>{o.useRawNativeLeftList=!1,xt({forceRight:!0})}))}else{je(a);const O=o.searchQuery.trim().toLowerCase(),J=document.activeElement&&document.activeElement.id==="st_pw_inline_search_input",H=J?document.activeElement.selectionStart:null,yt=`
          ${ga({mode:"inline",searchId:"st_pw_inline_search_input",charSelectId:"st_pw_inline_char_group_select",targetPersona:y,hostChars:r,currentCharName:c,settings:e,sameNameBuckets:f})}

          ${wa(l,p,m,h)}
          ${fa(e,r,c,s)}

          <div class="st-pw-persona-list st-pw-inline-persona-list is-view-${g(e.viewMode||"standard")}">
            ${ka(l,y?.avatarId,p,m,h,O)}
          </div>
        `;if(L.childElementCount===0||yt!==o.lastLeftRenderedHtml){const wt=L.querySelector(".st-pw-inline-persona-list"),$=wt?wt.scrollTop:o.savedInlineListScrollTop,R=u?u.scrollTop:0,D=a?a.scrollTop:0,F=L.offsetHeight;if(F>0&&(L.style.minHeight=`${F}px`),o.lastLeftRenderedHtml=yt,L.innerHTML=yt,J){const rt=L.querySelector("#st_pw_inline_search_input");rt&&(rt.focus({preventScroll:!0}),typeof H=="number"&&rt.setSelectionRange(H,H))}L.querySelector("#st_pw_inline_search_input")?.addEventListener("input",rt=>{o.searchQuery=rt.target.value,o.savedInlineListScrollTop=0,xt()}),L.querySelector(".st-pw-inline-create-btn")?.addEventListener("click",()=>{document.querySelector("#create_dummy_persona")?.click()}),L.querySelector(".st-pw-inline-upload-btn")?.addEventListener("click",async()=>{await De({targetAvatarId:""})}),L.querySelector(".st-pw-toggle-raw-list-btn")?.addEventListener("click",async()=>{o.useRawNativeLeftList=!0,xt({forceRight:!0});try{await o.hostPersonasModule?.getUserAvatars?.(!0,lt())}catch{}}),He(L,y,l),L.querySelectorAll(".st-pw-persona-item").forEach(rt=>{rt.addEventListener("click",async mt=>{if(o.multiSelectMode||mt.target.closest(".st-pw-fav-btn")||mt.target.closest(".st-pw-use-persona-btn"))return;const gt=rt.getAttribute("data-avatar-id");gt&&(o.selectedAvatarId=gt,o.expandedTraitIdx=null,await ce(gt),U())})});const Q=L.querySelector(".st-pw-inline-persona-list");Q&&(Q.scrollTop=$,Q.addEventListener("scroll",()=>{o.savedInlineListScrollTop=Q.scrollTop},{passive:!0})),a&&(a.scrollTop=D),u&&(u.scrollTop=R),requestAnimationFrame(()=>{L.style.minHeight="",Q&&Math.abs(Q.scrollTop-$)>2&&(Q.scrollTop=$),u&&Math.abs(u.scrollTop-R)>2&&(u.scrollTop=R)})}}}const w=document.querySelector("#persona_controls")||document.querySelector("#persona_description_lorebook")||document.querySelector("#persona_description");if(!w||!y)return;let v=n;if(v||(v=document.createElement("div"),v.id="st_pw_native_persona_helper",v.className="st-pw-inline-right-workbench"),v.className="st-pw-inline-right-workbench",w.id==="persona_description"?v.nextElementSibling!==w&&w.insertAdjacentElement("beforebegin",v):v.previousElementSibling!==w&&w.insertAdjacentElement("afterend",v),!t&&document.activeElement&&v.contains(document.activeElement)&&(document.activeElement.tagName==="INPUT"||document.activeElement.tagName==="TEXTAREA"||document.activeElement.tagName==="SELECT")&&document.activeElement.type!=="checkbox")return;const _=y.meta,A=y.lorebook||"",k=c&&_.boundCharacters.some(L=>L.toLowerCase()===c.toLowerCase()),T=r.filter(L=>!_.boundCharacters.some(O=>O.toLowerCase()===L.name.toLowerCase())),E=St("right:binding"),I=St("right:worldbooks"),P=St("right:traits"),N=_.extraWorldbooks.filter(L=>L.enabled).length,et=_.traits.filter(L=>L.enabled).length,Z=st(_),B=`${Z.length===0?"未分组":Z.length===1?`组:${Z[0]}`:`${Z.length}组:${Z[0]}+`} · 绑${_.boundCharacters.length}卡`,j=`
    <!-- 0. 使用足迹统计（聊过几个角色卡 · 几个聊天档 · 聊了多久） -->
    ${$a(y)}

    <!-- 1. 分组、标签与角色分组绑定 -->
    <div class="st-pw-block ${E?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Tt("right:binding","分组与绑定角色卡",B)}
        <div class="st-pw-inline-header-btns">
          ${!E&&c&&!k?`<button type="button" id="st_pw_bind_current_char_btn" class="menu_button st-pw-mini-btn" data-char="${g(c)}">+ 绑到当前角色「${C(c)}」</button>`:""}
          <button type="button" class="menu_button st-pw-mini-btn st-pw-preview-active-prompt-btn">生效预览</button>
          <button type="button" class="menu_button st-pw-mini-btn st-pw-native-wardrobe-btn" title="打开独立双栏大窗口">独立窗口</button>
        </div>
      </div>

      ${E?"":`
            <div class="st-pw-detail-meta-inputs">
              <input type="text" id="st_pw_detail_tags" class="text_pole" placeholder="标签 (逗号分隔)" value="${g(_.tags.join(", "))}" />
            </div>

            ${ya(y,e)}

            ${_a(y,T,c)}
          `}
    </div>

    <!-- 1.5 变体克隆 & 状态快照预设 -->
    ${Sa(y)}

    <!-- 2. 世界书绑定（主世界书 + 附加世界书） -->
    <div class="st-pw-block ${I?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Tt("right:worldbooks","世界书绑定",`${A?`主:${A}`:"未绑主书"}${N?` · +${N}书`:""}`)}
      </div>
      ${I?"":`
            <div class="st-pw-wb-bind-row">
              <span class="st-pw-field-label">主世界书</span>
              <select id="st_pw_primary_book_select" class="text_pole st-pw-flex-select">
                <option value="">— 未绑定 —</option>
                ${s.map(L=>`<option value="${g(L)}" ${A===L?"selected":""}>${C(L)}</option>`).join("")}
              </select>
              <button type="button" class="menu_button st-pw-mini-btn st-pw-act-popup-book" data-book="${g(A)}" ${A?"":"disabled"}>
                查看条目
              </button>
              <button type="button" class="menu_button st-pw-mini-btn st-pw-act-jump-book" data-book="${g(A)}" ${A?"":"disabled"}>
                跳转编辑器
              </button>
            </div>

            <div class="st-pw-wb-bind-row">
              <span class="st-pw-field-label">附加书</span>
              <select id="st_pw_add_extra_book_select" class="text_pole st-pw-flex-select">
                <option value="">添加额外关联世界书…</option>
                ${s.filter(L=>L!==A&&!_.extraWorldbooks.some(O=>O.name===L)).map(L=>`<option value="${g(L)}">${C(L)}</option>`).join("")}
              </select>
              <button type="button" id="st_pw_add_extra_book_btn" class="menu_button st-pw-mini-btn">添加</button>
            </div>

            ${_.extraWorldbooks.length>0?`
                  <div class="st-pw-compact-rows">
                    ${_.extraWorldbooks.map((L,O)=>`
                          <div class="st-pw-compact-row ${L.enabled?"":"is-disabled"}" data-idx="${O}">
                            <input type="checkbox" class="st-pw-toggle-extra-book" data-idx="${O}" ${L.enabled?"checked":""} />
                            <span class="st-pw-row-main-text">${C(L.name)}</span>
                            <button type="button" class="menu_button st-pw-mini-btn st-pw-act-popup-book" data-book="${g(L.name)}">条目</button>
                            <button type="button" class="menu_button st-pw-mini-btn st-pw-act-jump-book" data-book="${g(L.name)}">跳转</button>
                            <button type="button" class="st-pw-icon-btn st-pw-remove-extra-book" data-idx="${O}" title="移除"><i class="fa-solid fa-xmark"></i></button>
                          </div>
                        `).join("")}
                  </div>
                `:""}
          `}
    </div>

    <!-- 3. 随身设定 & 私密备注 -->
    <div class="st-pw-block ${P?"is-block-collapsed":""}">
      <div class="st-pw-block-header">
        ${Tt("right:traits",`随身设定 (${et}/${_.traits.length})`,`${et}/${_.traits.length} 启用${_.note?" · 有备注":""}`)}
        ${P?"":'<button type="button" id="st_pw_add_trait_btn" class="menu_button st-pw-mini-btn">+ 添加设定</button>'}
      </div>
      ${P?"":`
            ${_.traits.length===0?'<div class="st-pw-muted-hint">可添加随该 User 独立开关的补充设定片段（支持常驻或关键词触发）。</div>':`
                  <div class="st-pw-compact-rows">
                    ${_.traits.map((L,O)=>{const J=o.expandedTraitIdx===O,H=L.triggerMode==="keyword";return`
                          <div class="st-pw-trait-row ${L.enabled?"":"is-disabled"}" data-idx="${O}">
                            <div class="st-pw-compact-row">
                              <input type="checkbox" class="st-pw-trait-enable" data-idx="${O}" ${L.enabled?"checked":""} />
                              <button type="button" class="st-pw-mode-tag ${H?"is-keyword":"is-constant"} st-pw-trait-toggle-mode" data-idx="${O}" title="点击切换常驻 / 关键词">
                                <span class="st-pw-dot"></span>${H?"关键词":"常驻"}
                              </button>
                              <span class="st-pw-row-main-text st-pw-trait-expand" data-idx="${O}">
                                ${C(L.title||`设定 #${O+1}`)}
                                ${H&&L.keywords?`<small class="st-pw-muted"> (${C(L.keywords)})</small>`:""}
                              </span>
                              <button type="button" class="st-pw-icon-btn st-pw-trait-expand" data-idx="${O}">
                                <i class="fa-solid fa-chevron-${J?"up":"down"}"></i>
                              </button>
                              <button type="button" class="st-pw-icon-btn st-pw-trait-delete" data-idx="${O}" title="删除">
                                <i class="fa-solid fa-xmark"></i>
                              </button>
                            </div>
                            ${J?`
                                  <div class="st-pw-trait-editor">
                                    <div class="st-pw-form-grid">
                                      <input type="text" class="text_pole st-pw-trait-title" data-idx="${O}" placeholder="标题" value="${g(L.title)}" />
                                      <input type="text" class="text_pole st-pw-trait-keywords" data-idx="${O}" placeholder="触发关键词（逗号分隔，仅关键词模式生效）" value="${g(L.keywords||"")}" />
                                    </div>
                                    <textarea class="text_pole st-pw-trait-content" data-idx="${O}" rows="4" placeholder="设定内容…">${C(L.content||"")}</textarea>
                                  </div>
                                `:""}
                          </div>
                        `}).join("")}
                  </div>
                `}
            <div class="st-pw-inline-note-row">
              <input type="text" id="st_pw_private_note" class="text_pole" placeholder="私密备注（仅自己可见，不发给 AI）…" value="${g(_.note)}" />
            </div>
          `}
    </div>
  `;if(v.childElementCount>0&&j===o.lastRightRenderedHtml)return;const V=u?u.scrollTop:0,ot=b?b.scrollTop:0,at=v.offsetHeight;at>0&&(v.style.minHeight=`${at}px`),o.lastRightRenderedHtml=j,v.innerHTML=j,Ot(v),v.querySelector(".st-pw-native-wardrobe-btn")?.addEventListener("click",()=>{$e(y.avatarId)}),He(v,y,l),b&&(b.scrollTop=ot),u&&(u.scrollTop=V),requestAnimationFrame(()=>{v.style.minHeight="",u&&Math.abs(u.scrollTop-V)>2&&(u.scrollTop=V)})}function U(){Ie();const t=X().find(n=>n.isActive),e=document.querySelector("#st_pw_drawer_active_user"),a=document.querySelector("#st_pw_drawer_primary_book"),i=document.querySelector("#st_pw_drawer_extra_summary");if(e){const n=t?st(t.meta):[];e.textContent=t?`${t.name}${n.length?` (${n.join(" / ")})`:""}`:"未检测到"}if(a&&(a.textContent=t?.lorebook||"未绑定"),i){const n=t?t.meta.extraWorldbooks.filter(d=>d.enabled).length:0,l=t?t.meta.traits.filter(d=>d.enabled).length:0;i.textContent=`${n} 附加书 · ${l} 随身设定`}xt(),Ht()}function os(t,{isBoundToChar:e=!1,isHighlighted:a=!1,showUnlinkBtn:i=!1,selectedAvatarId:n=""}={}){const l=t.meta.extraWorldbooks.filter(h=>h.enabled).length,d=t.meta.traits.filter(h=>h.enabled).length,s=Array.isArray(t.meta.presets)?t.meta.presets:[],r=Ut(t.avatarId),c=r.charCount>0||r.chatCount>0||r.durationMs>0,p=jt(t.avatarId),m=n&&n===t.avatarId;return`
    <div class="st-pw-persona-item st-pw-picker-card ${m?"is-selected":""} ${t.isActive?"is-active-user":""}" data-avatar-id="${g(t.avatarId)}">
      <img class="st-pw-item-avatar b-loaded loaded" src="${g(t.avatarUrl)}" data-real-src="${g(t.avatarUrl)}" data-no-lazy="1" data-loaded="true" data-avatar-id="${g(t.avatarId)}" data-fallback-src="${g(p)}" decoding="async" alt="" />
      <div class="st-pw-item-main">
        <div class="st-pw-item-title-line">
          <span class="st-pw-item-name">${C(t.name)}</span>
          ${ta(t.meta)}
          ${a?'<span class="st-pw-tiny-tag st-pw-used-tag" title="本聊天档内曾使用过此 User">本档曾用</span>':""}
          ${t.isActive?'<span class="st-pw-tiny-tag">当前</span>':""}
        </div>
        <div class="st-pw-item-sub-line">
          ${t.lorebook?`<span class="st-pw-item-book">${C(t.lorebook)}</span>`:'<span class="st-pw-muted">未绑书</span>'}
          ${l?`<span>+${l}书</span>`:""}
          ${d?`<span>· ${d}设定</span>`:""}
          ${c?`<span class="st-pw-usage-badge">· ${r.charCount}角/${r.chatCount}档/${Te(r.durationMs)}</span>`:""}
          ${t.meta.note?`<span class="st-pw-muted">· ${C(t.meta.note)}</span>`:""}
        </div>
        ${s.length>0?`
              <div class="st-pw-picker-preset-row">
                ${s.map(h=>`
                      <button type="button" class="st-pw-picker-preset-pill ${t.meta.activePresetId===h.id?"is-active-preset":""}" data-avatar-id="${g(t.avatarId)}" data-preset-id="${g(h.id)}" title="选用此 User 并立即切换至状态快照「${g(h.name)}」">
                        <i class="fa-solid fa-bolt"></i> ${C(h.name)}
                      </button>
                    `).join("")}
              </div>
            `:""}
      </div>
      <div class="st-pw-item-actions">
        <button type="button" class="st-pw-fav-btn ${t.meta.favorite?"is-fav":""}" data-avatar-id="${g(t.avatarId)}" title="收藏">
          <i class="fa-${t.meta.favorite?"solid":"regular"} fa-star"></i>
        </button>
        ${i&&e?`
              <button type="button" class="st-pw-icon-btn st-pw-picker-unlink-one" data-avatar-id="${g(t.avatarId)}" title="从当前角色移出此绑定">
                <i class="fa-solid fa-link-slash"></i>
              </button>
            `:""}
        <button type="button" class="menu_button st-pw-mini-btn ${m?"st-pw-primary-btn":""} st-pw-picker-choose-btn" data-avatar-id="${g(t.avatarId)}">
          ${m?"✓ 已选":"选用"}
        </button>
      </div>
    </div>
  `}function Be(t,{title:e="选择本次聊天 User 人设",subtitle:a="",currentChar:i=null,connectedIds:n=[],highlightedIds:l=new Set,selectedAvatarId:d="",compactEmbed:s=!1,hasRemoveAllBtn:r=!1,onSelect:c=null,onKeepCurrent:p=null,onRemoveAll:m=null,onOpenWardrobe:h=null}={}){if(!t)return;const f=G(),y=String(i?.name||"").trim();let u="",b=!1,w=new Set(o.collapsedSections);const v=T=>{const E=new Set(n.filter(Boolean));if(y){const I=y.toLowerCase();for(const P of T)P.meta.boundCharacters.some(N=>N.toLowerCase()===I)&&E.add(P.avatarId)}return E},_=X();let A=v(_).size>0?"char_bound":"all";function k(){const T=X(),E=T.find($=>$.isActive)||null,I=v(T),{customGroups:P}=Vt(T),N=f.sortBy||"default",et=f.viewMode||"standard",Z=u.trim().toLowerCase(),B=ee(P);A==="char_bound"&&I.size===0&&(A="all"),A.startsWith("group:")&&!P.some($=>$.id===A)&&(A=I.size>0?"char_bound":"all"),A.startsWith("gparent:")&&!B.some($=>$.kind==="parent"&&$.sectionId===A)&&(A=I.size>0?"char_bound":"all");const j=T.filter($=>$.meta.favorite).length,V=T.filter($=>{const R=Ut($.avatarId);return R.chatCount>0||R.durationMs>0}).length,ot=document.activeElement&&t.contains(document.activeElement)&&document.activeElement.classList.contains("st-pw-picker-search"),at=ot?document.activeElement.selectionStart:null,L=t.querySelector(".st-pw-picker-list"),O=L?L.scrollTop:0;let J="";const H=$=>os($,{isBoundToChar:I.has($.avatarId),isHighlighted:l.has($.avatarId),showUnlinkBtn:!!y,selectedAvatarId:d});if(A==="char_bound"){const $=it(T.filter(R=>I.has(R.avatarId)&&dt(R,Z)),N);J=$.length?`<div class="st-pw-flat-list-body">${$.map(H).join("")}</div>`:'<div class="st-pw-empty-state">无匹配的绑定人设，可切换上方「全部」或分组标签选用其他 User</div>'}else if(A==="fav"){const $=it(T.filter(R=>R.meta.favorite&&dt(R,Z)),N);J=$.length?`<div class="st-pw-flat-list-body">${$.map(H).join("")}</div>`:'<div class="st-pw-empty-state">暂无收藏的 User</div>'}else if(A==="chatted"){const $=it(T.filter(R=>{const D=Ut(R.avatarId);return(D.chatCount>0||D.durationMs>0)&&dt(R,Z)}),N);J=$.length?`<div class="st-pw-flat-list-body">${$.map(H).join("")}</div>`:'<div class="st-pw-empty-state">暂无有聊天记录的 User</div>'}else if(A.startsWith("gparent:")){const $=A.slice(8),R=it(T.filter(D=>st(D.meta).some(F=>tt(F).parent===$)&&dt(D,Z)),N);J=R.length?`<div class="st-pw-flat-list-body">${R.map(H).join("")}</div>`:'<div class="st-pw-empty-state">该大类下无匹配 User</div>'}else if(A.startsWith("group:")){const $=P.find(D=>D.id===A),R=it(($?$.members:[]).filter(D=>dt(D,Z)),N);J=R.length?`<div class="st-pw-flat-list-body">${R.map(H).join("")}</div>`:'<div class="st-pw-empty-state">该分组下无匹配 User</div>'}else if(!Z&&P.length>0){const $=[];if(I.size>0&&y){const F=`picker_char:${y}`,Q=w.has(F),rt=it(T.filter(mt=>I.has(mt.avatarId)),N);$.push(`
            <div class="st-pw-folder-section" data-section-id="${g(F)}">
              <div class="st-pw-folder-header">
                <div class="st-pw-folder-title-wrap st-pw-picker-folder-toggle" data-section-id="${g(F)}">
                  <i class="fa-solid fa-chevron-${Q?"right":"down"} st-pw-folder-arrow"></i>
                  <i class="fa-solid fa-user-tag st-pw-folder-icon"></i>
                  <span class="st-pw-folder-name">${C(y)}（当前角色绑定）</span>
                  <span class="st-pw-folder-count">${rt.length}</span>
                </div>
              </div>
              ${Q?"":`<div class="st-pw-folder-body">${rt.map(H).join("")}</div>`}
            </div>
          `)}for(const F of B)if(F.kind==="leaf"){const Q=F.group,rt=w.has(Q.id),mt=it(Q.members,N);if(mt.length===0)continue;$.push(`
              <div class="st-pw-folder-section" data-section-id="${g(Q.id)}">
                <div class="st-pw-folder-header">
                  <div class="st-pw-folder-title-wrap st-pw-picker-folder-toggle" data-section-id="${g(Q.id)}">
                    <i class="fa-solid fa-chevron-${rt?"right":"down"} st-pw-folder-arrow"></i>
                    <i class="fa-${Q.isSameNameGroup?"solid fa-user-group":"regular fa-folder"} st-pw-folder-icon"></i>
                    <span class="st-pw-folder-name">${C(Q.name)}</span>
                    <span class="st-pw-folder-count">${mt.length}</span>
                    ${Q.isSameNameGroup?'<span class="st-pw-tiny-tag st-pw-samename-tag">同名</span>':""}
                  </div>
                </div>
                ${rt?"":`<div class="st-pw-folder-body">${mt.map(H).join("")}</div>`}
              </div>
            `)}else{if(F.uniqueCount===0)continue;const Q=w.has(F.sectionId),rt=F.directGroup?it(F.directGroup.members,N):[],mt=F.children.map(gt=>{const Pt=it(gt.group.members,N);if(Pt.length===0)return"";const vt=w.has(gt.group.id);return`
                  <div class="st-pw-folder-section st-pw-subfolder-section" data-section-id="${g(gt.group.id)}">
                    <div class="st-pw-folder-header">
                      <div class="st-pw-folder-title-wrap st-pw-picker-folder-toggle" data-section-id="${g(gt.group.id)}">
                        <i class="fa-solid fa-chevron-${vt?"right":"down"} st-pw-folder-arrow"></i>
                        <i class="fa-solid fa-folder-tree st-pw-folder-icon"></i>
                        <span class="st-pw-folder-name">${C(gt.childName)}</span>
                        <span class="st-pw-folder-count">${Pt.length}</span>
                      </div>
                    </div>
                    ${vt?"":`<div class="st-pw-folder-body">${Pt.map(H).join("")}</div>`}
                  </div>
                `}).filter(Boolean).join("");$.push(`
              <div class="st-pw-folder-section st-pw-parent-folder-section" data-section-id="${g(F.sectionId)}">
                <div class="st-pw-folder-header st-pw-parent-folder-header">
                  <div class="st-pw-folder-title-wrap st-pw-picker-folder-toggle" data-section-id="${g(F.sectionId)}">
                    <i class="fa-solid fa-chevron-${Q?"right":"down"} st-pw-folder-arrow"></i>
                    <i class="fa-regular fa-folder${Q?"":"-open"} st-pw-folder-icon"></i>
                    <span class="st-pw-folder-name">${C(F.parentName)}</span>
                    <span class="st-pw-folder-count">${F.uniqueCount}</span>
                    <span class="st-pw-tiny-tag">${F.children.length}子组</span>
                  </div>
                </div>
                ${Q?"":`
                      ${rt.length?`<div class="st-pw-folder-body">${rt.map(H).join("")}</div>`:""}
                      <div class="st-pw-subfolders-wrap">${mt}</div>
                    `}
              </div>
            `)}const R=new Set(P.flatMap(F=>F.members.map(Q=>Q.avatarId))),D=it(T.filter(F=>!R.has(F.avatarId)&&!I.has(F.avatarId)),N);if(D.length>0){const F=w.has("picker_ungrouped");$.push(`
            <div class="st-pw-folder-section" data-section-id="picker_ungrouped">
              <div class="st-pw-folder-header">
                <div class="st-pw-folder-title-wrap st-pw-picker-folder-toggle" data-section-id="picker_ungrouped">
                  <i class="fa-solid fa-chevron-${F?"right":"down"} st-pw-folder-arrow"></i>
                  <span class="st-pw-folder-name st-pw-muted">其他未分组</span>
                  <span class="st-pw-folder-count">${D.length}</span>
                </div>
              </div>
              ${F?"":`<div class="st-pw-folder-body">${D.map(H).join("")}</div>`}
            </div>
          `)}J=$.length?$.join(""):'<div class="st-pw-empty-state">暂无人设</div>'}else{const $=it(T.filter(R=>dt(R,Z)),N);J=$.length?`<div class="st-pw-flat-list-body">${$.map(H).join("")}</div>`:'<div class="st-pw-empty-state">无匹配人设</div>'}if(t.innerHTML=`
      <div class="st-pw-picker-wrap ${s?"is-compact-embed":""}">
        ${s?"":`
              <div class="st-pw-picker-header">
                <div class="st-pw-picker-title-group">
                  ${i?.avatarUrl?`<img class="st-pw-picker-char-avatar" src="${g(i.avatarUrl)}" alt="" onerror="this.style.display='none'" />`:'<i class="fa-solid fa-masks-theater st-pw-picker-icon"></i>'}
                  <div class="st-pw-picker-titles">
                    <div class="st-pw-picker-main-title">${C(e)}</div>
                    <div class="st-pw-picker-sub-title">
                      ${a?`${C(a)} · `:""}当前使用：<strong>${C(E?.name||"无")}</strong>
                    </div>
                  </div>
                </div>
              </div>
            `}

        <div class="st-pw-picker-toolbar">
          <input type="text" class="text_pole st-pw-picker-search" placeholder="搜索 User、分组、标签、世界书…" value="${g(u)}" autocomplete="off" />
          <select class="text_pole st-pw-sort-select st-pw-picker-sort" title="排序方式">
            <option value="default" ${N==="default"?"selected":""}>排序：默认</option>
            <option value="recent" ${N==="recent"?"selected":""}>排序：最近使用</option>
            <option value="duration" ${N==="duration"?"selected":""}>排序：聊天时长</option>
            <option value="chats" ${N==="chats"?"selected":""}>排序：聊天档数</option>
            <option value="fav" ${N==="fav"?"selected":""}>排序：收藏优先</option>
            <option value="name" ${N==="name"?"selected":""}>排序：名称 A-Z</option>
          </select>
          <div class="st-pw-view-seg" role="group" aria-label="视图切换">
            <button type="button" class="st-pw-view-seg-btn ${et==="standard"?"active":""}" data-view-mode="standard" title="标准双行视图"><i class="fa-solid fa-bars"></i></button>
            <button type="button" class="st-pw-view-seg-btn ${et==="compact"?"active":""}" data-view-mode="compact" title="紧凑单行视图"><i class="fa-solid fa-grip-lines"></i></button>
            <button type="button" class="st-pw-view-seg-btn ${et==="grid"?"active":""}" data-view-mode="grid" title="头像宫格视图"><i class="fa-solid fa-border-all"></i></button>
          </div>
        </div>

        <div class="st-pw-group-tabs st-pw-picker-tabs">
          ${I.size>0?`
                <button type="button" class="st-pw-filter-pill ${A==="char_bound"?"active":""}" data-picker-tab="char_bound">
                  <i class="fa-solid fa-star"></i> 当前角色绑定 (${I.size})
                </button>
              `:""}
          <button type="button" class="st-pw-filter-pill ${A==="all"?"active":""}" data-picker-tab="all">
            全部 (${T.length})
          </button>
          ${V>0?`<button type="button" class="st-pw-filter-pill ${A==="chatted"?"active":""}" data-picker-tab="chatted">已聊过 (${V})</button>`:""}
          ${j>0?`<button type="button" class="st-pw-filter-pill ${A==="fav"?"active":""}" data-picker-tab="fav">收藏 (${j})</button>`:""}
          ${B.length<=3&&P.length<=4?B.map($=>$.kind==="parent"?`
                        <button type="button" class="st-pw-filter-pill ${A===$.sectionId?"active":""}" data-picker-tab="${g($.sectionId)}">
                          <i class="fa-regular fa-folder-open"></i> ${C($.parentName)} (${$.uniqueCount})
                        </button>
                      `:`
                        <button type="button" class="st-pw-filter-pill ${A===$.group.id?"active":""}" data-picker-tab="${g($.group.id)}">
                          ${C($.group.name)} (${$.group.members.length})
                        </button>
                      `).join(""):`
                <select class="text_pole st-pw-char-filter-select st-pw-picker-group-select ${A.startsWith("group:")||A.startsWith("gparent:")?"is-active-select":""}">
                  <option value="all">按分组筛选 (${P.length})…</option>
                  ${B.map($=>{if($.kind==="leaf")return`<option value="${g($.group.id)}" ${A===$.group.id?"selected":""}>📁 ${C($.group.name)} (${$.group.members.length})</option>`;const R=`<option value="${g($.sectionId)}" ${A===$.sectionId?"selected":""}>📁 ${C($.parentName)} · 全部 (${$.uniqueCount})</option>`,D=$.children.map(F=>`<option value="${g(F.group.id)}" ${A===F.group.id?"selected":""}>　├ 📂 ${C(F.childName)} (${F.group.members.length})</option>`).join("");return R+D}).join("")}
                </select>
              `}
        </div>

        <div class="st-pw-persona-list st-pw-picker-list is-view-${g(et)}">
          ${J}
        </div>

        <div class="st-pw-picker-footer">
          <div class="st-pw-picker-footer-left">
            ${y?`
                  <label class="st-pw-picker-bind-chk" title="勾选后，若从「全部」或其他分组选用了尚未绑定此角色的 User，会自动将其加入「${g(y)}」的角色组">
                    <input type="checkbox" class="st-pw-picker-auto-bind" ${b?"checked":""} />
                    <span>顺便绑到「${C(y)}」</span>
                  </label>
                `:""}
          </div>
          ${s?"":`
                <div class="st-pw-picker-footer-btns">
                  ${r&&I.size>0?'<button type="button" class="menu_button st-pw-mini-btn st-pw-picker-remove-all-btn">清空此卡绑定</button>':""}
                  <button type="button" class="menu_button st-pw-mini-btn st-pw-picker-open-wardrobe-btn">
                    <i class="fa-solid fa-id-card-clip"></i> 打开人设管理
                  </button>
                  <button type="button" class="menu_button st-pw-mini-btn st-pw-primary-btn st-pw-picker-keep-btn">
                    保持当前 (${C(E?.name||"不切换")})
                  </button>
                </div>
              `}
        </div>
      </div>
    `,Ot(t),ot){const $=t.querySelector(".st-pw-picker-search");$&&($.focus({preventScroll:!0}),typeof at=="number"&&$.setSelectionRange(at,at))}const yt=t.querySelector(".st-pw-picker-list");yt&&O>0&&(yt.scrollTop=O);const wt=t.querySelector(".st-pw-picker-search");wt?.addEventListener("keydown",$=>{$.key==="Enter"&&($.preventDefault(),$.stopPropagation())}),wt?.addEventListener("input",$=>{u=$.target.value,k()}),t.querySelector(".st-pw-picker-sort")?.addEventListener("change",$=>{f.sortBy=$.target.value||"default",$.target.blur?.(),q(),M(),k()}),t.querySelectorAll(".st-pw-view-seg-btn[data-view-mode]").forEach($=>{$.addEventListener("click",R=>{R.stopPropagation(),f.viewMode=$.getAttribute("data-view-mode")||"standard",q(),M(),k()})}),t.querySelectorAll("[data-picker-tab]").forEach($=>{$.addEventListener("click",R=>{R.stopPropagation(),A=$.getAttribute("data-picker-tab")||"all",k()})}),t.querySelector(".st-pw-picker-group-select")?.addEventListener("change",$=>{A=$.target.value||"all",$.target.blur?.(),k()}),t.querySelectorAll(".st-pw-picker-folder-toggle").forEach($=>{$.addEventListener("click",R=>{R.stopPropagation();const D=$.getAttribute("data-section-id");D&&(w.has(D)?w.delete(D):w.add(D),k())})}),t.querySelector(".st-pw-picker-auto-bind")?.addEventListener("change",$=>{b=!!$.target.checked}),t.querySelectorAll(".st-pw-fav-btn").forEach($=>{$.addEventListener("click",R=>{R.stopPropagation();const D=$.getAttribute("data-avatar-id");if(!D)return;const F=nt(D);F.favorite=!F.favorite,q(),M(),k()})}),t.querySelectorAll(".st-pw-picker-unlink-one").forEach($=>{$.addEventListener("click",async R=>{R.stopPropagation();const D=$.getAttribute("data-avatar-id");!D||!y||(await Jt(D,y),k())})}),t.querySelectorAll(".st-pw-picker-preset-pill").forEach($=>{$.addEventListener("click",async R=>{R.stopPropagation();const D=$.getAttribute("data-avatar-id"),F=$.getAttribute("data-preset-id")||"";D&&await c?.({avatarId:D,presetId:F,autoBind:b})})}),t.querySelectorAll(".st-pw-picker-card").forEach($=>{$.addEventListener("click",async R=>{if(R.target.closest(".st-pw-fav-btn")||R.target.closest(".st-pw-picker-unlink-one")||R.target.closest(".st-pw-picker-preset-pill"))return;R.stopPropagation();const D=$.getAttribute("data-avatar-id");D&&await c?.({avatarId:D,presetId:"",autoBind:b})})}),t.querySelector(".st-pw-picker-keep-btn")?.addEventListener("click",$=>{$.stopPropagation(),p?.()}),t.querySelector(".st-pw-picker-remove-all-btn")?.addEventListener("click",$=>{$.stopPropagation(),m?.()}),t.querySelector(".st-pw-picker-open-wardrobe-btn")?.addEventListener("click",$=>{$.stopPropagation(),h?.()})}k()}async function pe({avatarId:t,presetId:e="",autoBind:a=!1,charName:i="",lockToChatIfEnabled:n=!0}={}){if(t){if(await ft(),a&&i&&await It(t,i,{skipRefresh:!0}),await ce(t,{allowChatAutoLock:n}),e){const l=X().find(d=>d.avatarId===t);l&&await ye(l,e)}if(n)try{const l=z();typeof o.hostPersonasModule?.lockPersona=="function"?await o.hostPersonasModule.lockPersona("chat"):typeof o.hostPersonasModule?.setPersonaLockState=="function"?await o.hostPersonasModule.setPersonaLockState(!0,"chat"):l.chatMetadata&&typeof l.chatMetadata=="object"&&(l.chatMetadata.persona=t,l.saveMetadataDebounced?.()),l.chatMetadata&&typeof l.chatMetadata=="object"&&!l.chatMetadata.persona&&(l.chatMetadata.persona=t,l.saveMetadataDebounced?.())}catch{}M(),U()}}function ue(t){let e=null,a,i=!1;try{e=z().powerUserSettings||globalThis.power_user,e&&e.default_persona&&(a=e.default_persona,i=!0,e.default_persona=null)}catch{}const n=()=>{i&&e&&!e.default_persona&&(e.default_persona=a)};try{const d=(z()?.Popup||o.hostPopupModule?.Popup)?.util?.popups?.find(s=>s?.dlg===t);if(d&&typeof d.complete=="function"){Promise.resolve(d.complete(null)).finally(()=>{setTimeout(n,35)});return}}catch{}const l=t.querySelector(".popup-button-ok");if(l)l.click();else try{t.close?.()}catch{}setTimeout(n,35)}function ns(t){if(!(t instanceof HTMLElement)||t.dataset.stPwTaken==="1"||!G().takeoverChatPersonaSelector)return;const e=t.querySelector(".popup-content"),a=e?.querySelector(".persona-list.avatars_inline");if(!e||!a)return;t.dataset.stPwTaken="1";const i=new Map,n=new Set;if(a.querySelectorAll('.avatar[data-type="persona"][data-pid]').forEach(p=>{const m=String(p.getAttribute("data-pid")||"").trim();m&&(i.set(m,p),p.classList.contains("is_active")&&n.add(m))}),o.pendingNewChatPersonaChoice&&o.pendingNewChatPersonaChoice.confirmed&&o.pendingNewChatPersonaChoice.suppressPopupUntil>Date.now()){const p=o.pendingNewChatPersonaChoice;p.consumedByPopup=!0,o.pendingNewChatPersonaChoice=null,t.style.display="none",t.style.opacity="0",t.style.pointerEvents="none",setTimeout(async()=>{p.autoBind&&p.charName&&await It(p.avatarId,p.charName,{skipRefresh:!0});const m=i.get(p.avatarId);m?(m.click(),setTimeout(async()=>{if(nt(p.avatarId).lastUsedAt=Date.now(),p.presetId&&!p.appliedFallback){const h=X().find(f=>f.avatarId===p.avatarId);h&&await ye(h,p.presetId)}q(),U()},50)):(ue(t),p.appliedFallback||setTimeout(async()=>{await pe({avatarId:p.avatarId,presetId:p.presetId,autoBind:!1,charName:p.charName,lockToChatIfEnabled:!0})},40))},0);return}const l=Ct(),d=t.querySelector('.popup-controls .popup-button-custom[data-result="2"]'),s=e.querySelector("h3")?.textContent?.trim()||"";t.classList.add("st-pw-chat-picker-dialog"),Array.from(e.children).forEach(p=>{p instanceof HTMLElement&&(p.style.display="none")});const r=document.createElement("div");r.className="st-pw-chat-picker-host",r.addEventListener("mousedown",p=>p.stopPropagation()),r.addEventListener("touchstart",p=>p.stopPropagation(),{passive:!0}),e.appendChild(r);const c=l?.name?`为「${l.name}」选择聊天 User`:s||"选择聊天 User 人设";Be(r,{title:c,subtitle:i.size>0?`已关联 ${i.size} 套人设，也可切到全部分组任选`:"",currentChar:l,connectedIds:[...i.keys()],highlightedIds:n,hasRemoveAllBtn:!!d,onSelect:async({avatarId:p,presetId:m,autoBind:h})=>{h&&l?.name&&await It(p,l.name,{skipRefresh:!0});const f=i.get(p);f?(f.click(),setTimeout(async()=>{try{if(nt(p).lastUsedAt=Date.now(),m){const y=X().find(u=>u.avatarId===p);y&&await ye(y,m)}q(),U()}catch{}},60)):(ue(t),setTimeout(async()=>{await pe({avatarId:p,presetId:m,autoBind:!1,charName:l?.name||"",lockToChatIfEnabled:!0})},40))},onKeepCurrent:()=>{ue(t)},onRemoveAll:async()=>{if(l?.name){const p=l.name.toLowerCase();for(const m of X())m.meta.boundCharacters.some(h=>h.toLowerCase()===p)&&(m.meta.boundCharacters=m.meta.boundCharacters.filter(h=>h.toLowerCase()!==p));q(),M()}d?d.click():ue(t),setTimeout(()=>U(),50)},onOpenWardrobe:()=>{ue(t),setTimeout(()=>Kt(),40)}})}function is(t){if(!(t instanceof HTMLElement)||t.dataset.stPwNewChatEnhanced==="1"||!G().takeoverChatPersonaSelector)return;const e=t.querySelector("#del_chat_checkbox"),a=t.querySelector(".popup-content");if(!e||!a)return;t.dataset.stPwNewChatEnhanced="1",o.pendingNewChatPersonaChoice=null;const i=Ct();let n=!1,l="",d="",s=!1;const r=document.createElement("div");r.className="st-pw-newchat-inline-box",r.addEventListener("mousedown",p=>p.stopPropagation()),r.addEventListener("touchstart",p=>p.stopPropagation(),{passive:!0}),a.appendChild(r),t.querySelector(".popup-button-ok")?.addEventListener("click",()=>{l&&(o.pendingNewChatPersonaChoice={avatarId:l,presetId:d,autoBind:s,charName:i?.name||"",confirmed:!0,consumedByPopup:!1,appliedFallback:!1,suppressPopupUntil:Date.now()+5e3})},!0),t.querySelector(".popup-button-cancel")?.addEventListener("click",()=>{o.pendingNewChatPersonaChoice=null}),t.addEventListener("cancel",()=>{o.pendingNewChatPersonaChoice=null});function c(){const p=X(),m=p.find(u=>u.isActive)||p[0]||null,h=l&&p.find(u=>u.avatarId===l)||m,f=d&&h?(h.meta?.presets||[]).find(u=>u.id===d):null,y=i?.name?p.filter(u=>u.meta.boundCharacters.some(b=>b.toLowerCase()===i.name.toLowerCase())).length:0;if(t.classList.toggle("st-pw-newchat-expanded-dialog",n),r.innerHTML=`
      <div class="st-pw-newchat-bar ${l?"has-explicit-choice":""}">
        <div class="st-pw-newchat-cur">
          ${h?`<img class="st-pw-newchat-avatar b-loaded loaded" src="${g(h.avatarUrl)}" data-avatar-id="${g(h.avatarId)}" data-fallback-src="${g(jt(h.avatarId))}" alt="" />`:""}
          <div class="st-pw-newchat-info">
            <div class="st-pw-newchat-label">
              ${l?"已选新档 User：":"新聊天 User："}<strong>${C(h?.name||"默认")}</strong>
              ${f?`<span class="st-pw-tiny-tag">⚡ ${C(f.name)}</span>`:""}
            </div>
            <div class="st-pw-newchat-sub">
              ${!l&&y>=2?`该角色绑有 ${y} 套人设（点确定后将弹出人设选择，也可在此提前选定）`:h?.lorebook?`主世界书：${C(h.lorebook)}`:"可点右侧按分组切换新档人设"}
            </div>
          </div>
        </div>
        <button type="button" class="menu_button st-pw-mini-btn st-pw-newchat-toggle-btn">
          <i class="fa-solid fa-id-card-clip"></i> ${n?"收起列表 ▴":"按分组选人设 ▾"}
        </button>
      </div>
      ${n?'<div class="st-pw-newchat-picker-mount"></div>':""}
    `,Ot(r),r.querySelector(".st-pw-newchat-toggle-btn")?.addEventListener("click",u=>{u.stopPropagation(),n=!n,c()}),n){const u=r.querySelector(".st-pw-newchat-picker-mount");Be(u,{currentChar:i,selectedAvatarId:l||m?.avatarId||"",compactEmbed:!0,onSelect:async({avatarId:b,presetId:w,autoBind:v})=>{l=b,d=w||"",s=!!v,n=!1,c()}})}}c()}function ls(t,e=[]){let a=document.querySelector("#st_pw_chat_picker_modal");a||(a=document.createElement("div"),a.id="st_pw_chat_picker_modal",a.className="st-pw-modal-backdrop",document.body.appendChild(a)),Wt(a),a.classList.remove("st-pw-hidden"),a.innerHTML=`
    <div class="st-pw-wb-dialog st-pw-standalone-picker-dialog" role="dialog" aria-modal="true">
      <div class="st-pw-chat-picker-host"></div>
    </div>
  `;const i=a.querySelector(".st-pw-chat-picker-host");Be(i,{title:t?.name?`为「${t.name}」选择本次聊天 User`:"选择聊天 User 人设",subtitle:e.length>0?`检测到 ${e.length} 套关联人设`:"",currentChar:t,connectedIds:e.map(n=>n.avatarId),onSelect:async({avatarId:n,presetId:l,autoBind:d})=>{a.classList.add("st-pw-hidden"),await pe({avatarId:n,presetId:l,autoBind:d,charName:t?.name||"",lockToChatIfEnabled:!0})},onKeepCurrent:()=>{a.classList.add("st-pw-hidden")},onOpenWardrobe:()=>{a.classList.add("st-pw-hidden"),Kt()}})}function Aa(t){t instanceof HTMLElement&&t.matches?.("dialog.popup")&&(t.querySelector(".persona-list.avatars_inline")?ns(t):t.querySelector("#del_chat_checkbox")&&is(t))}function cs(){if(o.popupObserver||typeof MutationObserver!="function"||!document.body)return;try{document.querySelectorAll("dialog.popup").forEach(e=>Aa(e))}catch{}const t=new MutationObserver(e=>{for(const a of e)for(const i of a.addedNodes||[])i instanceof HTMLElement&&Aa(i)});try{t.observe(document.body,{childList:!0}),o.popupObserver=t,o.disposers.push(()=>{t.disconnect(),o.popupObserver=null})}catch{}}function ds(){Ft(),U();const t=G();if(o.pendingNewChatPersonaChoice&&o.pendingNewChatPersonaChoice.confirmed&&o.pendingNewChatPersonaChoice.suppressPopupUntil>Date.now()){const e=o.pendingNewChatPersonaChoice;setTimeout(async()=>{e.consumedByPopup||e.appliedFallback||(e.appliedFallback=!0,await pe({avatarId:e.avatarId,presetId:e.presetId,autoBind:e.autoBind,charName:e.charName,lockToChatIfEnabled:!0}))},320);return}try{const e=Ct();if(!e?.name)return;const a=X().filter(i=>i.meta.boundCharacters.some(n=>n.toLowerCase()===e.name.toLowerCase()));if(typeof o.hostPersonasModule?.setCharacterDedicatedPersonaEntries=="function"&&a.length>=1){const i=z();if(a.length>=2&&e.avatar){const s=(i.characters||[]).find(r=>r?.avatar===e.avatar);s&&ie(s).length>0&&o.hostPersonasModule.setCharacterDedicatedPersonaEntries(e.avatar,[],{restoreRemovedToGlobal:!0}).catch(()=>{})}const n=(Array.isArray(i.chat)?i.chat:[]).some(s=>s?.is_user),l=!!i.chatMetadata?.persona,d=`${e.avatar||e.name}::${i.chatId||""}`;if(!n&&!l&&o.lastLukerPromptedChatKey!==d){if(a.length>=2&&t.takeoverChatPersonaSelector){o.lastLukerPromptedChatKey=d,setTimeout(()=>{document.querySelector("dialog.st-pw-chat-picker-dialog[open]")||ls(e,a)},90);return}if(a.length===1&&t.autoSwitchOnCharacterChat){o.lastLukerPromptedChatKey=d,setTimeout(()=>{pe({avatarId:a[0].avatarId,charName:e.name,lockToChatIfEnabled:!0})},90);return}}}if(!t.autoSwitchOnCharacterChat)return;if(a.length>0&&!a.some(i=>i.isActive)){const i=a.map(n=>n.name).join(" / ");globalThis.toastr?.info?.(`当前角色「${e.name}」组内有 ${a.length} 套人设：${i}`)}}catch{}}function ps(){try{const t=z(),{SlashCommandParser:e,SlashCommand:a,SlashCommandArgument:i,ARGUMENT_TYPE:n}=t;if(!e?.addCommandObject||!a?.fromProps||e.commands?.pwardrobe)return;e.addCommandObject(a.fromProps({name:"pwardrobe",aliases:["userwardrobe"],callback:async(l,d)=>{const s=String(d??"").trim();if(!s)return Kt(),"";const r=X().find(c=>c.name.toLowerCase()===s.toLowerCase()||c.avatarId.toLowerCase()===s.toLowerCase());return r?(await ce(r.avatarId),r.name):(Kt(),"")},unnamedArgumentList:i?.fromProps?[i.fromProps({description:"User 名字（留空打开管理面板）",typeList:n?.STRING?[n.STRING]:["string"],isRequired:!1})]:[],helpString:"<div>打开 User 人设管理，或直接按名字切换当前 User。</div>"}))}catch(t){console.warn(`[${Y}] 注册斜杠命令跳过:`,t)}}async function Ca(t){const e=String(t||"").trim();if(!e)return;const a=[`User Avatars/${encodeURIComponent(e)}`];try{const i=z();typeof i.getThumbnailUrl=="function"&&!o.personaThumbnailUnsupported&&a.push(i.getThumbnailUrl("persona",e))}catch{}await Promise.all(a.map(i=>fetch(i,{cache:"reload"}).catch(()=>{})))}function us(){const t="__TAURITAVERN_HANDLE_BACK__";if(globalThis[t]?._stPwWrapped||!Ce()&&typeof globalThis[t]!="function")return;const e=typeof globalThis[t]=="function"?globalThis[t]:null,a=()=>Ke()?e?!!e():!1:ba()?!0:e?!!e():!1;a._stPwWrapped=!0,a._stPwPrev=e,globalThis[t]=a,o.disposers.push(()=>{globalThis[t]===a&&(e?globalThis[t]=e:delete globalThis[t])})}async function Ia(){try{const t=z(),e=typeof t.getRequestHeaders=="function"?t.getRequestHeaders():{},a=await fetch("/api/extensions/discover",{method:"GET",headers:e});if(!a.ok)return{found:!1,isGlobal:!1};const i=await a.json();if(!Array.isArray(i))return{found:!1,isGlobal:!1};const n=i.find(l=>l?.name===Ve||String(l?.name||"").endsWith(`/${Y}`));return{found:!!n,isGlobal:n?.type==="global"}}catch{return{found:!1,isGlobal:!1}}}async function ms({manual:t=!1}={}){if(o.isCheckingUpdate||o.isUpdatingExtension)return!1;if(!t){if(!G().autoCheckUpdate)return!1;try{globalThis.sessionStorage?.getItem(Zt)==="1"&&(o.updateAvailable=!0,M(),U());const i=Number(globalThis.sessionStorage?.getItem(ke)||0);if(i>0&&Date.now()-i<9e5)return o.updateAvailable}catch{}}o.isCheckingUpdate=!0,t&&(M(),U());const e=typeof AbortController<"u"?new AbortController:null,a=e?setTimeout(()=>e.abort(),12e3):null;try{const i=await Ia();o.updateScopeGlobal=i.isGlobal;const n=z(),l=typeof n.getRequestHeaders=="function"?n.getRequestHeaders():{"Content-Type":"application/json"},d=await fetch("/api/extensions/version",{method:"POST",headers:l,body:JSON.stringify({extensionName:Y,global:i.isGlobal}),...e?{signal:e.signal}:{}});if(!d.ok)return t&&globalThis.toastr?.warning?.("无法连接更新检查接口，请确认酒馆网络通畅或在扩展管理中查看"),!1;const s=await d.json();try{globalThis.sessionStorage?.setItem(ke,String(Date.now()))}catch{}if(!s?.remoteUrl){o.updateAvailable=!1;try{globalThis.sessionStorage?.removeItem(Zt)}catch{}return t&&globalThis.toastr?.info?.("当前为本地文件夹拷贝安装（未绑定 Git 仓库），如需在线一键更新建议通过仓库链接安装"),!1}if(s.isUpToDate===!1){o.updateAvailable=!0,t&&(o.updateDismissedThisSession=!1);try{globalThis.sessionStorage?.setItem(Zt,"1")}catch{}return(t||!o.hasShownAutoUpdateToast)&&(o.hasShownAutoUpdateToast=!0,globalThis.toastr?.info?.("检测到新版本可更新！打开人设栏点顶部「一键更新」即可直接升级。","User 人设管理 · 发现新版本 ✨",{timeOut:8500,onclick:()=>{Kt()}})),!0}o.updateAvailable=!1;try{globalThis.sessionStorage?.removeItem(Zt)}catch{}if(t){const r=s.currentCommitHash?` · ${String(s.currentCommitHash).slice(0,7)}`:"";globalThis.toastr?.success?.(`当前已是最新版本 (v${Ea}${r})`)}return!1}catch{return t&&globalThis.toastr?.warning?.("检查更新超时，请稍后再试或前往扩展管理手动更新"),!1}finally{a&&clearTimeout(a),o.isCheckingUpdate=!1,M(),U()}}async function bs(){if(o.isUpdatingExtension)return!1;o.isUpdatingExtension=!0,M(),U();try{const t=await Ia(),e=z(),a=typeof e.getRequestHeaders=="function"?e.getRequestHeaders():{"Content-Type":"application/json"},i=await fetch("/api/extensions/update",{method:"POST",headers:a,body:JSON.stringify({extensionName:Y,global:t.isGlobal})});if(!i.ok){const n=await i.text().catch(()=>"");return globalThis.toastr?.error?.(`自动更新未完成：${n||i.statusText}（可前往酒馆扩展管理中手动更新）`),!1}o.updateAvailable=!1,o.updateDismissedThisSession=!1;try{globalThis.sessionStorage?.removeItem(Zt),globalThis.sessionStorage?.setItem(ke,String(Date.now()))}catch{}return await Promise.all(["index.js","style.css","manifest.json"].map(n=>fetch(`/scripts/extensions/${Ve}/${n}`,{cache:"reload"}).catch(()=>{}))),o.isUpdatingExtension=!1,M(),U(),await $t("更新已完成 ✨","User 人设管理已拉取最新版本并刷新缓存！现在立即重新加载页面使新功能生效吗？")?(q(),location.reload()):globalThis.toastr?.success?.("更新已完成，下次刷新页面后生效"),!0}catch(t){return globalThis.toastr?.error?.(`更新失败：${t?.message||t}`),!1}finally{o.isUpdatingExtension&&(o.isUpdatingExtension=!1,M(),U())}}async function La(){if(o.initialized)return;o.initialized=!0,Xe(),await Qe(),await ft(),await bt(),G(),oe(),ne(),ps(),Fa(),cs(),Ft(),U(),se(450),o.updateCheckTimerId&&clearTimeout(o.updateCheckTimerId),o.updateCheckTimerId=setTimeout(()=>{o.updateCheckTimerId=null},3200);const t=d=>{if(o.lastUserInteractionAt=Date.now(),d.key==="Escape"){if(Ke())return;ba()&&d.stopPropagation()}};document.addEventListener("keydown",t),o.disposers.push(()=>document.removeEventListener("keydown",t));const e=()=>{o.lastUserInteractionAt=Date.now()};document.addEventListener("mousedown",e,{passive:!0}),document.addEventListener("touchstart",e,{passive:!0}),o.disposers.push(()=>{document.removeEventListener("mousedown",e),document.removeEventListener("touchstart",e)});const a=setInterval(()=>{try{if(document.hidden||Date.now()-o.lastUserInteractionAt>12e4)return;const d=z(),s=lt();if(!s)return;let r="",c="";if(d.groupId){const h=(Array.isArray(d.groups)?d.groups:[]).find(f=>String(f?.id)===String(d.groupId));if(!h)return;r=String(h.avatar_url||`group:${h.id}`).trim(),c=String(h.chat_id||d.chatId||(typeof d.getCurrentChatId=="function"?d.getCurrentChatId():"")||"active_group_chat").replace(/\.jsonl$/i,"").trim()}else{const h=d.characterId;if(h==null||Number(h)<0)return;const f=d.characters?.[h];if(!f?.avatar)return;r=String(f.avatar).trim(),c=String(f.chat||d.chatId||(typeof d.getCurrentChatId=="function"?d.getCurrentChatId():"")||"active_chat").replace(/\.jsonl$/i,"").trim()}if(!r||!c)return;const p=nt(s),m=`${r}::${c}`;p.usageStats.chats[m]?(p.usageStats.chats[m].durationMs=(Number(p.usageStats.chats[m].durationMs)||0)+15e3,p.usageStats.chats[m].lastActive=Date.now()):p.usageStats.extraLiveMs=(Number(p.usageStats.extraLiveMs)||0)+15e3,o.lastUsageDirty=!0}catch{}},15e3);o.disposers.push(()=>clearInterval(a));const i=()=>{document.hidden&&o.lastUsageDirty&&(o.lastUsageDirty=!1,q())};document.addEventListener("visibilitychange",i),o.disposers.push(()=>document.removeEventListener("visibilitychange",i));const n=d=>{const s=d.target;if(!(s instanceof HTMLInputElement)||s.id!=="avatar_upload_file"||!s.files||s.files.length===0)return;const r=document.querySelector("#avatar_upload_overwrite")?.value?.trim()||lt();for(const c of[700,2e3,4200])setTimeout(async()=>{const p=Date.now();r&&(o.avatarCacheBust.set(r,p),await Ca(r));const m=lt();m&&(o.avatarCacheBust.set(m,p),m!==r&&await Ca(m)),await bt(),M(),U()},c)};document.addEventListener("change",n,!0),o.disposers.push(()=>document.removeEventListener("change",n,!0));const l=document.querySelector("#persona-management-button > .drawer-toggle");if(l){const d=s=>{s?.target&&document.querySelector("#PersonaManagement")?.contains(s.target)||setTimeout(()=>{xt(),se(120)},30)};l.addEventListener("click",d),o.disposers.push(()=>l.removeEventListener("click",d))}try{const d=z(),{eventSource:s}=d,r=d.eventTypes||d.event_types;if(s&&r){const c=(h,f)=>{h&&(s.on(h,f),o.disposers.push(()=>s.removeListener?.(h,f)))},p=async()=>{await Qe(),await ft(),us(),await bt(),oe(),ne(),M(),Ft(),U(),se(350)},m=()=>{o.lastUserInteractionAt=Date.now(),o.lastUsageDirty&&(o.lastUsageDirty=!1,q()),Ft(),U()};c(r.APP_READY,p),c(r.SETTINGS_LOADED_AFTER,p),c(r.EXTENSION_SETTINGS_LOADED,p),c(r.CHAT_LOADED,()=>{Ft(),U(),se(300)}),c(r.CHAT_CHANGED,()=>{o.lastUsageDirty&&(o.lastUsageDirty=!1,q()),ds(),se(300)}),c(r.MESSAGE_SENT,m),c(r.MESSAGE_RECEIVED,m),c(r.GENERATION_ENDED,m),c(r.SETTINGS_UPDATED,U),c(r.WORLDINFO_UPDATED,()=>{o.worldbookCache.clear(),U()}),c(r.PERSONA_CHANGED,()=>{Ft(),U()}),c(r.PERSONA_CREATED,async()=>{await bt(),M(),U()}),c(r.PERSONA_UPDATED,()=>{M(),U()}),c(r.PERSONA_RENAMED,()=>{M(),U()}),c(r.PERSONA_DELETED,async()=>{await bt(),M(),U()})}}catch(d){console.warn(`[${Y}] 事件订阅警告:`,d)}}async function hs(){await La()}async function fs(){for(o.updateCheckTimerId&&(clearTimeout(o.updateCheckTimerId),o.updateCheckTimerId=null),o.harvestTimerId&&(clearTimeout(o.harvestTimerId),o.harvestTimerId=null),o.autoStatsScanTimerId&&(clearTimeout(o.autoStatsScanTimerId),o.autoStatsScanTimerId=null),o.avatarCacheSaveTimer&&(clearTimeout(o.avatarCacheSaveTimer),o.avatarCacheSaveTimer=null);o.disposers.length;){const t=o.disposers.pop();try{t?.()}catch{}}Yt(),Pa(),document.querySelector("#PersonaManagement")?.classList.remove("st-pw-harvesting-drawer"),fe(document.querySelector("#PersonaManagement .persona_management_left_column")),document.querySelector("#st_pw_inline_left_panel")?.remove(),document.querySelector("#st_pw_group_member_modal")?.remove(),document.querySelector("#st_pw_chat_picker_modal")?.remove(),document.querySelector("#stm_pw_wardrobe_modal")?.remove(),document.querySelector("#st_pw_wb_inspector_modal")?.remove(),document.querySelector("#st_pw_preview_modal")?.remove(),document.querySelector("#st_pw_native_persona_helper")?.remove(),document.querySelector("#st_pw_topbar_btn")?.remove(),document.querySelector("#st_pw_wand_btn")?.remove(),document.querySelector("#st_persona_wardrobe_settings")?.remove(),document.querySelector("#st_pw_share_pack_file_input")?.remove(),o.worldbookCache.clear(),o.initialized=!1}async function ws(){o.worldbookCache.clear()}async function ze({backgroundHooks:t=!1}={}){o.initialized||(t?await La():(Xe(),await ft(),await bt(),G(),oe()))}async function gs(t,e=null){await ze({backgroundHooks:!1});const a=X(),i=lt();e?o.selectedAvatarId=e:(!o.selectedAvatarId||!a.some(l=>l.avatarId===o.selectedAvatarId))&&(o.selectedAvatarId=i||a[0]?.avatarId||null);let n=document.querySelector("#stm_pw_wardrobe_modal");n||(n=document.createElement("div"),n.id="stm_pw_wardrobe_modal"),n.className="st-pw-modal-backdrop stm-embedded-wardrobe",n.parentElement!==t&&(t.innerHTML="",t.appendChild(n)),Wt(n),Ot(n),n.classList.remove("st-pw-hidden"),M(),Ht({force:!0})}function vs(){const t=document.querySelector("#stm_pw_wardrobe_modal");t&&t.classList.contains("stm-embedded-wardrobe")&&(t.classList.add("st-pw-hidden"),t.remove())}async function ys(t=null){await ze({backgroundHooks:!1});const e=document.querySelector("#stm_pw_wardrobe_modal");e&&e.classList.contains("stm-embedded-wardrobe")&&(e.classList.remove("stm-embedded-wardrobe"),document.body.appendChild(e)),$e(t)}async function _s(t,e,a,i){typeof globalThis.PersonaWardrobe_interceptGeneration=="function"&&await globalThis.PersonaWardrobe_interceptGeneration(t,e,a,i)}export{ze as ensureBundledWardrobeInitialized,gs as mountInlineWardrobe,hs as onActivate,ws as onClean,fs as onDisable,ys as openStandaloneWardrobeModal,_s as runBundledWardrobeInterceptor,vs as unmountInlineWardrobe};
//# sourceMappingURL=chunk-wardrobe-BX6o9tEK.js.map
