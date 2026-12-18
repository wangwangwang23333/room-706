import {audioFor} from './soundscape.js';
import {navigation,appOf} from './navigation.js';
import {mountGestures} from './gestures.js';
import {createSwitcher} from './switcher.js';
import {startJourney} from './journey.js';
import {createStore} from './store.js';
import {icon} from './icon.js';
import {now} from '../story/events.js';

const $=s=>document.querySelector(s);
const statusIcons=`<svg width="69" height="15" viewBox="0 0 69 15" fill="currentColor" aria-hidden="true"><path d="M0 13v-3h3v3zm5 0V8h3v5zm5 0V5h3v8zm5 0V2h3v11zM23 5q8-7 16 0l-2 2q-6-5-12 0zm3 3q5-5 10 0l-2 2q-3-3-6 0zm3 3q2-2 4 0l-2 2z"/><rect x="44" y="2" width="21" height="11" rx="3" stroke="currentColor" fill="none"/><rect x="46" y="4" width="14" height="7" rx="1.5"/><path d="M67 5q3 2 0 5z"/></svg>`;

export function createPhone(){
  const {state,save,reset,temporary}=createStore();
  const audio=audioFor(state);
  const pages=new Map(), phone=$('#phone'),drawer=$('#drawer');
  let current,dispose,toastTimer,follow;
  const statusText=document.createElement('span');
  $('#status').innerHTML=statusIcons;
  $('#status').prepend(statusText);
  const journey=startJourney(state,save,trip=>{
    G.status();
    follow?.(trip);
  });
  const stack=navigation(state.navigation),switcher=createSwitcher(phone,stack,pages);
  const session=Date.now(),positions=new Map();
  let backHandler,returnTo;
  // One browser history entry protects the running app. The desktop never
  // pushes a new entry when the player presses the browser's back button.
  function guard(){
    if(history.state?.room706!==session&&current!=='home'&&current!=='intro'){
      history.pushState({room706:session},'');
    }
  }
  const G={
    state, save(patch){const notify=audio.changed(patch);save(patch);notify();G.status()}, icon, temporary,
    cue:audio.play,
    register(name,page){pages.set(name,page)},
    get route(){return current},
    get trip(){return journey.snapshot()},
    followTrip(fn){
      follow=fn;
      fn(G.trip);
      return ()=>{if(follow===fn)follow=null};
    },
    item:(route,symbol,label,detail='')=>`<button class="item" data-route="${route}">${icon(symbol,24)}<span><b>${label}</b>${detail?`<small>${detail}</small>`:''}</span>${icon('chevron-right',17)}</button>`,
    toast(message){
      clearTimeout(toastTimer);
      $('#toast').textContent=message;
      toastTimer=setTimeout(()=>$('#toast').textContent='',2400);
    },
    close(){drawer.close(); drawer.replaceChildren(); $('#screen').inert=false;},
    dialog(title,body,init){
      drawer.innerHTML=`<div class="sheet-title"><h3>${title}</h3><button data-sys="close" aria-label="关闭">${icon('x')}</button></div>${body}`;
      $('#screen').inert=true;
      if(!drawer.open) drawer.show();
      drawer.scrollTop=0;
      init?.(drawer);
    },
    onBack(fn){backHandler=fn},
    go(name){
      if(!pages.has(name)) throw Error('Unknown page '+name);
      if(current==='lock'&&name==='home')return G.unlock();
      if(name===current)return G.close();
      returnTo=null;
      const motion=current==='intro'&&name==='lock'?'wake':name==='home'?'home':
        appOf(name)&&appOf(name)===appOf(current)?'push':'launch';
      render(stack.visit(name,current),motion);
    },
    openApp(id,{root=false}={}){
      returnTo=null;
      const target=stack.launch(id,root);
      if(target===current)return G.close();
      render(target,'launch',!root);
    },
    notifications(){
      if(current==='intro'||switcher.open())return;
      if(current==='lock')return G.unlock();
      returnTo=current;
      render('lock','drop');
    },
    unlock(){
      const name=returnTo||'home';
      returnTo=null;
      render(name,'unlock',true);
    },
    back(){
      if(drawer.open)return G.close();
      if(switcher.open())return switcher.close();
      if(current==='lock')return G.unlock();
      if(!appOf(current)||backHandler?.())return;
      const name=stack.back(current);
      render(name,name==='home'?'home':'back',true);
    },
    start(){
      const url=new URL(location.href);
      const replay=url.searchParams.get('intro')==='1';
      if(replay){
        url.searchParams.delete('intro');
        history.replaceState(null,'',url);
      }
      const route=!replay&&pages.has(state.route)?state.route:'intro';
      render(stack.visit(route));
    },
    restart(){
      G.dialog('重新开始这段车程','<p>会清除这部虚构手机里的答题、相册和调查进度。</p><button class="btn danger" data-sys="reset">清除并重新开始</button><button class="btn secondary" data-sys="close">取消</button>');
    },
    status(){
      const text=current==='lock'?'中国移动':now(state);
      if(statusText.textContent!==text)statusText.textContent=text;
    }
  };
  function render(name,motion='',restore=false){
    switcher.close();
    G.close();
    if(appOf(current)){
      const page=$('#screen .page'),log=page.querySelector('.im-log,.z-history');
      const atEnd=log&&log.scrollHeight-log.scrollTop-log.clientHeight<24;
      positions.set(current,{top:page.scrollTop,log:atEnd?null:log?.scrollTop});
      if(appOf(current)!==appOf(name))switcher.remember(current);
    }
    backHandler=null;
    clearTimeout(hold);
    dispose?.();
    $('#toast').textContent='';
    follow=null;
    if(current==='intro'||!current)journey.resetTime();
    current=name;
    save({route:name,navigation:stack.data});audio.sync();
    guard();
    phone.dataset.transition=motion;
    const page=pages.get(name),nav=$('#nav');
    phone.dataset.page=name;
    G.status();
    nav.hidden=!!page.full;
    const back=stack.previous(name)==='home'?'<span class="nav-end"></span>':
      `<button data-sys="back" aria-label="返回">${icon('chevron-left',24)}</button>`;
    nav.innerHTML=page.full?'':`${back}<strong>${page.title}</strong>
      ${page.menu?`<button class="etc" aria-label="更多" data-sys="${page.menu}">•••</button>`:page.share?`<button data-sys="share" aria-label="分享">${icon('share',18)}</button>`:'<span class="nav-end"></span>'}`;
    const el=document.createElement('article');
    el.className='page';
    $('#screen').replaceChildren(el);
    dispose=page.render(el);
    const pos=restore&&positions.get(name);
    if(pos){
      el.scrollTop=pos.top;
      const log=el.querySelector('.im-log,.z-history');
      if(log&&pos.log!=null)log.scrollTop=pos.log;
    }
    G.status();
    document.title=page.full?'隔壁今晚有人住':page.title+' · 隔壁今晚有人住';
  }
  // Handle an already-open sheet before page handlers can open a new one.
  phone.addEventListener('click',e=>{
    if(drawer.open && !drawer.contains(e.target)){e.preventDefault();e.stopImmediatePropagation();if(suppressUntil<=performance.now())G.close()}
  },true);
  let hold, holdAt, suppressUntil=0;
  phone.addEventListener('pointerdown',e=>{
    clearTimeout(hold);
    suppressUntil=0;
    if(drawer.open||!e.target.closest('[data-material]')||e.target.closest('#photo-live'))return;
    const savePhoto=e.target.closest('[data-save-box]');
    holdAt=[e.clientX,e.clientY];
    hold=setTimeout(()=>{
      suppressUntil=performance.now()+1200;
      if(savePhoto) G.saveBox();
      else G.share(current);
    },560);
  });
  phone.addEventListener('pointermove',e=>{
    if(holdAt && Math.hypot(holdAt[0]-e.clientX,holdAt[1]-e.clientY)>9)clearTimeout(hold);
  });
  for(const evt of ['pointerup','pointercancel'])window.addEventListener(evt,()=>clearTimeout(hold));
  phone.addEventListener('contextmenu',e=>{if(e.target.closest('[data-material]'))e.preventDefault()});
  phone.addEventListener('click',e=>{if(suppressUntil>performance.now()){e.stopImmediatePropagation();e.preventDefault()}},true);
  phone.addEventListener('click',e=>{

    const app=e.target.closest('[data-app]');
    if(app)return G.openApp(app.dataset.app);
    const link=e.target.closest('[data-route]');
    if(link?.dataset.clip)G.save({albumClip:link.dataset.clip});
    if(link)return G.go(link.dataset.route);
    const sys=e.target.closest('[data-sys]')?.dataset.sys;
    if(sys==='back') G.back();
    if(sys==='close') G.close();
    if(sys==='group')G.go('group');
    if(sys==='save-box')G.saveBox();
    if(sys==='share') G.share(current);
    if(sys==='help') G.help(current);
    if(sys==='reset'){reset();location.reload()}
    if(sys==='restart') G.restart();
  });
  mountGestures(phone,G,switcher,()=>{
    clearTimeout(hold);
    suppressUntil=performance.now()+410;
  });
  window.addEventListener('popstate',()=>{
    if(current==='home'&&!drawer.open&&!switcher.open())return;
    G.back();
    guard();
  });
  return G;
}
