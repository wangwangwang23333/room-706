import {tile} from '../assets/tiles.js';
import {appOf} from './navigation.js';

// A reply is delivered even when its conversation isn't mounted. Only show
// each new arrival once. The unread marker belongs to the conversation.
export function mountBanners(G,phone){
  const banner=document.createElement('button');
  banner.className='message-banner';
  banner.hidden=true;
  banner.setAttribute('aria-live','polite');
  banner.innerHTML=tile('messages')+'<span><b></b><small></small></span><time>现在</time>';
  phone.append(banner);
  let last=Date.now(),timer;
  const hide=()=>{clearTimeout(timer);banner.hidden=true};
  let pressY;
  banner.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return;
    pressY=e.clientY;
    banner.setPointerCapture(e.pointerId);
  };
  banner.onpointerup=e=>{
    if(pressY!=null&&pressY-e.clientY>22)hide();
    pressY=null;
  };
  banner.onpointercancel=()=>{pressY=null};
  G.notify=(app,target,title,text,ms=6500,beforeOpen)=>{
    if(document.hidden||G.route===target||phone.dataset.switching)return;
    banner.querySelector('.app-icon').outerHTML=tile(app);
    banner.querySelector('b').textContent=G.state.hidePreviews?'通知':title;
    banner.querySelector('small').textContent=G.state.hidePreviews?'收到一条新通知':text;
    banner.onclick=()=>{if(banner.hidden)return;hide();beforeOpen?.();G.go(target)};
    banner.hidden=false;
    G.cue('message');
    clearTimeout(timer);timer=setTimeout(hide,ms);
  };
  const update=()=>{
    if(document.hidden)return;
    const msg=G.incoming(),route=G.route;
    if(!msg||msg.at<=last)return;
    if(!appOf(route)&&route!=='home'||appOf(route)==='messages'||phone.dataset.switching||phone.querySelector('#drawer').open||G.callBusy())return;
    last=msg.at;
    if(G.state.dismissedNotices?.includes('im-'+msg.at))return;
    G.notify('messages',msg.id,msg.title,msg.text,msg.id==='neighbor'&&!G.state.ticketRead?11000:4200);
  };
  setInterval(update,450);
  new MutationObserver(hide).observe(phone,{attributes:true,attributeFilter:['data-page','data-switching']});
  document.addEventListener('visibilitychange',()=>document.hidden?hide():update());
}
