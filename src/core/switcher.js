import {apps,tile} from '../assets/tiles.js';
import {appOf} from './navigation.js';

// Keep an inert view of each app, never its timers or event listeners.
export function createSwitcher(phone,nav,pages){
  const cache=new Map(),screen=phone.querySelector('#screen');
  const panel=document.createElement('section');
  panel.id='switcher';panel.hidden=true;panel.setAttribute('aria-label','最近使用');
  phone.insertBefore(panel,phone.querySelector('#home'));
  const open=()=>!panel.hidden;
  function remember(route){
    const id=appOf(route),page=screen.firstElementChild;
    if(!id||!page)return;
    const copy=page.cloneNode(true);
    copy.inert=true;
    copy.querySelectorAll('[id]').forEach(node=>{
      if(!node.closest('svg'))node.removeAttribute('id');
    });
    copy.querySelectorAll('input,textarea,select').forEach(node=>node.disabled=true);
    cache.set(id,{route,copy,width:screen.clientWidth,height:screen.clientHeight,scroll:page.scrollTop,
      log:page.querySelector('.im-log')?.scrollTop});
  }
  function close(){
    if(!open())return;
    panel.hidden=true;panel.replaceChildren();
    screen.inert=false;phone.querySelector('#nav').inert=false;
    delete phone.dataset.switching;
  }
  function show(G){
    if(open())return close();
    remember(G.route);
    const recent=nav.data.recent;
    panel.hidden=false;
    screen.inert=true;phone.querySelector('#nav').inert=true;
    phone.dataset.switching='true';
    panel.innerHTML='<div class="switch-strip"></div>';
    if(!recent.length)panel.innerHTML='<p>没有最近使用的应用</p>';
    const strip=panel.firstElementChild;
    for(const id of recent){
      const entry=cache.get(id),title=pages.get(nav.top(id)).title;
      const card=document.createElement('div');
      card.className='switch-card';
      card.innerHTML=`<div class="switch-title">${tile(id)}${apps[id][0]}</div>
        <div class="switch-window"><strong></strong></div>
        <button aria-label="切换到${apps[id][0]}"></button>`;
      const view=card.querySelector('.switch-window');
      view.firstChild.textContent=title;
      strip.append(card);
      if(entry?.route===nav.top(id)){
        const {copy,width,height,scroll,log}=entry;
        const scale=view.clientWidth/width;
        copy.style.cssText=`width:${width}px;height:${height}px;transform-origin:0 0;transform:scale(${scale});overflow:hidden;flex:none`;
        view.append(copy);
        copy.scrollTop=scroll;
        if(log)copy.querySelector('.im-log').scrollTop=log;
      }else{
        view.insertAdjacentHTML('beforeend',tile(id));
      }
      card.lastElementChild.onclick=e=>{
        e.stopPropagation();close();
        if(appOf(G.route)!==id)G.openApp(id);
      };
    }
    panel.onclick=e=>{if(!e.target.closest('.switch-card'))close()};
  }
  return {open,show,close,remember};
}
