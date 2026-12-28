import { avatarRotationImagePath } from '../core/avatarRotation';

// Native zoom windows are siblings of the app. The hidden template reuses
// closeZoom, and the host binds callbacks to all previous windows on each open.
const windowSelector = 'body > .zoomed_avatar[forchar]';
export function installAvatarZoom(signal: AbortSignal) {
  // The host writes src, then this attribute, then immediately preloads it
  // with new Image(). A document click listener after the host is too late.
  const $=window.jQuery;
  if ($?.attrHooks) {
    const hooks=$.attrHooks;
    const key='data-izoomify-url';
    const previous=hooks[key];
    let pending: {src:string; expected:string; popupId:string}|undefined;
    // Listen below document so native taps and jQuery-triggered clicks both
    // provide the original URL before the host parses it as a thumbnail.
    const body=$(document.body);
    body.on('click.stnAvatarZoom', (e:Event)=>{
      pending=undefined;
      if (!(e.target instanceof Element)) return;
      const avatar=e.target.closest('#chat .mes[is_user="false"] .mesAvatarWrapper .avatar')?.querySelector<HTMLImageElement>(':scope > img');
      if (!avatar?.src.startsWith(location.origin + '/')) return;
      const src=avatar.getAttribute('src');
      if (!src || !(src.includes('/characters/') || avatarRotationImagePath(src))) return;
      const file=src.slice(src.lastIndexOf('=')+1);
      const popupId='zoomFor_'+file.replace('.png','');
      if (!document.getElementById(popupId)) pending={src,expected:'/characters/'+file,popupId};
    });
    const hook={...previous, set(photo:Element,url:string,name:string) {
      if (!pending || url!==pending.expected || !photo.matches('.zoomed_avatar_img') ||
          photo.closest(windowSelector)?.id!==pending.popupId || photo.getAttribute('src')!==url) {
        return previous?.set?.(photo,url,name);
      }
      const {src}=pending;
      pending=undefined;
      photo.setAttribute('src',src);
      const result=previous?.set?.(photo,src,name);
      if (result!==undefined) return result;
      photo.setAttribute(name,src);
      return src;
    }};
    hooks[key]=hook;
    signal.addEventListener('abort',()=>{
      body.off('click.stnAvatarZoom');
      pending=undefined;
      if (hooks[key]!==hook) return;
      if (previous) hooks[key]=previous;
      else delete hooks[key];
    },{once:true});
  }
  let start: {x:number;y:number;id:number;drag:boolean}|undefined;
  document.addEventListener('pointerdown', e=>{
    if (!(e.target instanceof Element && e.target.closest(windowSelector))) return;
    if (!e.isPrimary && start) { start.drag=true; return; }
    start={x:e.clientX,y:e.clientY,id:e.pointerId,drag:false};
  },{capture:true,signal});
  document.addEventListener('pointermove', e=>{
    if(start && start.id===e.pointerId && Math.hypot(e.clientX-start.x,e.clientY-start.y)>8) start.drag=true;
  },{capture:true,signal});
  document.addEventListener('pointercancel',()=>{if(start) start.drag=true},{capture:true,signal});
  const close = (popup:Element,e:Event)=>{
    e.preventDefault();
    e.stopImmediatePropagation();
    popup.remove();
  };
  // Native touchend handlers run before the synthetic click on phones.
  document.addEventListener('touchend', e=>{
    if (!(e.target instanceof Element && e.target.closest('.dragClose'))) return;
    const popup=e.target.closest(windowSelector);
    if(popup && !start?.drag) close(popup,e);
  },{capture:true,passive:false,signal});
  document.addEventListener('click', e=>{
    if (!(e.target instanceof Element)) return;
    const popup=e.target.closest(windowSelector);
    if(!popup)return;
    const photo=e.target.closest('.zoomed_avatar_container');
    if(e.target.closest('.dragClose') || (photo && !start?.drag && !document.querySelector('#zoomed_avatar_magnification:checked'))) close(popup,e);
    start=undefined;
  },{capture:true,signal});
  document.addEventListener('keydown',e=>{
    if(e.key!=='Escape'||e.repeat||e.defaultPrevented||document.querySelector('dialog[open]'))return;
    const popup=Array.from(document.querySelectorAll<HTMLElement>(windowSelector)).reverse().find(el=>el.getClientRects().length);
    if(popup)close(popup,e);
  },{capture:true,signal});
}
