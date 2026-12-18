import {mountRide,rideWidget,followWidget} from './ride.js';
import {opening} from './opening.js';
import {TIME,now} from '../story/events.js';
import {tile,apps} from '../assets/tiles.js';

function inbox(G){
  const s=G.state;
  const notices=[];
  if(s.applause&&s.ticketSeen&&!s.finished)
    notices.push(['receipt','ticket','receipt','观演通 · 现场动态','前排　他看见我们了！',s.applauseAt||now(s)]);
  if(s.savedPhoto&&s.savedClip&&s.ticketSeen&&!s.synced)
    notices.push(['pair','codez','compare','CodeZ · 影像对照','已保存两段影像，轻触对照',now(s)]);
  const message=G.incoming();
  if(message){
    const {id,at,title,text}=message;
    notices.push(['im-'+at,'messages',id,title,text,now(s)]);
  }
  notices.push(['alarm','camera','camera','客厅 · 检测到说话声','家中无人　·　轻触查看 12 秒录像',TIME.alarm]);
  return notices.filter(([id])=>!s.dismissedNotices?.includes(id));
}

const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
function cards(items,hide){
  return items.map(([id,app,route,title,body,time])=>`<div class="os-alert" data-notice="${id}">
    <button class="os-clear" hidden>清除</button>
    <button class="notice" data-route="${route}">${tile(app)}
      <span><span class="row between"><b>${hide?apps[app][0]:escape(title)}</b><time>${time}</time></span>
        <span class="os-body">${hide?'收到一条新通知':escape(body)}</span></span>
    </button></div>`).join('');
}

// A short left swipe shows Clear. A full swipe removes the notification only.
function enableNotices(G,el){
  let opened;
  function reset(row){
    row.classList.remove('is-open');
    row.querySelector('.os-clear').hidden=true;
    opened=null;
  }
  function dismiss(rows){
    const ids=rows.map(row=>row.dataset.notice);
    G.save({dismissedNotices:[...(G.state.dismissedNotices||[]),...ids]});
    rows.forEach(row=>row.remove());
    opened=null;
    if(!el.querySelector('.os-alert')){
      const center=el.matches('.os-inbox')?el:el.querySelector('.os-inbox');
      if(center)center.hidden=true;
    }
  }
  el.addEventListener('pointerdown',e=>{
    if(opened&&!opened.contains(e.target))reset(opened);
  });
  for(const row of el.querySelectorAll('.os-alert')){
    const card=row.querySelector('.notice'),clear=row.querySelector('.os-clear');
    let drag,ignore=false;
    clear.onclick=()=>dismiss([row]);
    card.onkeydown=e=>{
      if(e.key==='Delete')dismiss([row]);
      if(e.key==='Escape')reset(row);
    };
    card.onpointerdown=e=>{
      if(!e.isPrimary||e.button!==0)return;
      ignore=false;
      drag={x:e.clientX,y:e.clientY,id:e.pointerId,start:row===opened?76:0};
    };
    card.onpointermove=e=>{
      if(!drag||drag.id!==e.pointerId)return;
      const dx=drag.x-e.clientX,dy=drag.y-e.clientY;
      if(!ignore){
        if(Math.max(Math.abs(dx),Math.abs(dy))<7)return;
        if(Math.abs(dy)>Math.abs(dx)){drag=null;return}
        ignore=true;
        card.setPointerCapture(drag.id);
        row.classList.add('is-dragging');
        clear.hidden=false;
      }
      drag.offset=Math.min(row.clientWidth,Math.max(0,drag.start+dx));
      card.style.transform=`translateX(-${drag.offset}px)`;
    };
    card.onpointercancel=card.onpointerup=e=>{
      if(!drag||drag.id!==e.pointerId)return;
      const offset=e.type==='pointerup'?drag.offset:0;
      drag=null;
      if(!ignore)return;
      card.style.removeProperty('transform');
      row.classList.remove('is-dragging');
      if(offset>row.clientWidth*.53)dismiss([row]);
      else if(offset>=38){opened=row;row.classList.add('is-open')}
      else reset(row);
    };
    card.onclick=e=>{
      if((ignore&&e.detail)||opened===row){
        e.preventDefault();
        e.stopPropagation();
        if(!ignore)reset(row);
        ignore=false;
        return;
      }
      if(card.dataset.route==='camera')G.save({monitor:'alert',openingNotice:false});
    };
  }
  const all=el.querySelector('#clear-notices');
  if(all)all.onclick=()=>G.dialog('清除所有通知？',`<p>消息和录像会保留在对应的应用里。</p>
    <button class="btn danger" id="confirm-clear">清除通知</button><button class="btn secondary" data-sys="close">取消</button>`,
    d=>d.querySelector('#confirm-clear').onclick=()=>{dismiss([...el.querySelectorAll('.os-alert')]);G.close()});
}

function launcher(id,G){
  const s=G.state;
  const count=id==='camera'&&!s.alarmSeen?1:id==='messages'?G.messageUnread():id==='ticket'&&s.applause&&s.ticketSeen&&!s.finished?1:0;
  return `<button data-app="${id}" data-route="${id==='ticket'?'directory':id}" aria-label="${apps[id][0]}" title="${apps[id][0]}">
    <span>${tile(id)}${count||id==='messages'?`<i class="unread" ${count?'':'hidden'}>${count}</i>`:''}</span><span class="os-label">${apps[id][0]}</span></button>`;
}

function settings(G,el){
  const s=G.state;
  const row=(symbol,name,action,color='#347bf3')=>`<button ${action}><span style="background:${color}">${G.icon(symbol,18)}</span>${name}${G.icon('chevron-right',17)}</button>`;
  el.innerHTML=`<div class="os-settings">
    <h3>通知</h3>
    <section>${row('lock','锁定屏幕与通知中心','data-route="lock"','#ec5762')}
      <button role="switch" aria-checked="${!s.hidePreviews}" id="notice-preview"><span style="background:#7e8a99">${G.icon('chat',18)}</span>显示通知预览<i></i></button>
      ${s.dismissedNotices?.length?row('undo','恢复已清除的通知','id="restore-notices"','#ee963c'):''}
    </section>
    <p>关闭预览后，锁定屏幕仅显示应用名称和通知时间。</p>
    <h3>声音</h3>
    <section><button role="switch" aria-checked="${!s.muted}" id="game-sound"><span style="background:#435ca5">${G.icon('sound',18)}</span>声音与环境音<i></i></button></section>
    <p>关闭后仍可通过画面和字幕调查。看家和照片里的扬声器只控制当前应用。</p>
    <h3>连接</h3>
    <section>${row('video','屏幕共享','id="cast-history"','#e74d5e')}</section>
    <h3>使用与帮助</h3>
    <section>${row('help-circle','使用帮助','id="phone-help"')}
      ${row('play','重看开场','data-route="intro"','#6b64c9')}</section>
    <h3>调查进度</h3>
    <section><button data-sys="restart">重新开始</button></section>
    <p>${G.temporary()?'当前浏览器未开放存储，刷新后进度会丢失。':'进度自动保存在当前浏览器。重新开始会清除本次调查进度。'}</p>
  </div>`;
  el.querySelector('#game-sound').onclick=e=>{
    G.save({muted:!s.muted});e.currentTarget.setAttribute('aria-checked',String(!s.muted));
    if(!s.muted)G.cue('message');
  };
  el.querySelector('#cast-history').onclick=()=>G.castInfo();
  el.querySelector('#notice-preview').onclick=e=>{
    G.save({hidePreviews:!s.hidePreviews});
    e.currentTarget.setAttribute('aria-checked',String(!s.hidePreviews));
  };
  const restore=el.querySelector('#restore-notices');
  if(restore)restore.onclick=()=>{G.save({dismissedNotices:[]});restore.remove();G.toast('已恢复通知')};
  el.querySelector('#phone-help').onclick=()=>G.dialog('使用帮助',`<p>从屏幕顶部下拉，查看通知。轻触通知打开应用，向左滑动可以清除。</p>
    <p>轻触底部横条回桌面，点左上角返回。长按底部横条或上滑停住，可切换最近使用的应用。长按照片可查看可用操作，电脑上按住鼠标即可。</p>
    <p>点车窗可以放低手机，再点一下拿回来。通话中点左上角可缩成小窗，边聊边用手机。</p>
    <p>卡住时可以向 CodeZ 要一点提示。追问一次后，可以让它演示当前这一步，随时都能接手。</p>
    <button class="btn" data-app="codez" data-route="codez">打开 CodeZ</button>`);
}

export default function registerDesktop(G){
  const s=G.state;
  G.register('intro',{full:true,render:el=>opening(el,G)});
  G.register('lock',{full:true,render(el){
    const notices=inbox(G);
    el.innerHTML=`<div class="lock-screen">
      <div class="big-time">
        <svg width="20" height="23" viewBox="0 0 20 23" aria-hidden="true"><path d="M4.5 11V7a5.5 5.5 0 1 1 11 0v4" stroke="currentColor" stroke-width="2.4" fill="none"/><rect x="1" y="9" width="18" height="13" rx="3.5" fill="currentColor"/></svg>
        <div>12月18日 星期五</div><strong>${now(s)}</strong>
      </div>
      ${rideWidget(G.trip)}
      <section class="os-inbox" ${notices.length?'':'hidden'}>
        <header class="row between"><h2>通知中心</h2><button id="clear-notices" aria-label="清除所有通知">${G.icon('x',16)}</button></header>
        ${cards(notices,s.hidePreviews)}
      </section>
      <button class="unlock" data-route="home">上滑或轻触解锁</button>
    </div>`;
    enableNotices(G,el);
    const stop=followWidget(G,el);
    let latest=G.incoming()?.at;
    const timer=setInterval(()=>{
      const at=G.incoming()?.at;
      if(latest===at)return;
      latest=at;
      const section=el.querySelector('.os-inbox');
      const rows=inbox(G);
      section.hidden=!rows.length;
      section.querySelectorAll('.os-alert').forEach(row=>row.remove());
      section.insertAdjacentHTML('beforeend',cards(rows,s.hidePreviews));
      enableNotices(G,section);
    },800);
    return ()=>{stop();clearInterval(timer)};

  }});
  G.register('home',{full:true,render(el){
    const list=['camera','codez','settings'];
    if(s.directorySeen)list.push('ticket');
    const dock=['messages','browser','photos','ride'];
    el.innerHTML=`<div class="desktop">
      <div class="home-widget">${rideWidget(G.trip)}</div>
      <div class="app-grid">${list.map(id=>launcher(id,G)).join('')}</div>
      ${cards(inbox(G).filter(([id])=>id==='receipt'||id==='alarm'&&!s.alarmSeen&&!s.callWitness&&!s.ticketSeen),s.hidePreviews)}
      ${G.temporary()?'<p class="os-warning">当前浏览器未开放存储，刷新后进度会丢失。</p>':''}
      <button class="os-search" aria-label="搜索应用">${G.icon('search',14)} 搜索</button>
      <div class="app-grid os-dock">${dock.map(id=>launcher(id,G)).join('')}</div>
    </div>`;
    enableNotices(G,el);
    el.querySelector('.os-search').onclick=()=>G.dialog('搜索应用',`<input class="field" type="search" aria-label="搜索应用" placeholder="应用名称" autocomplete="off">
      <div class="app-grid os-results"></div><p class="meta" hidden>没有找到该应用</p>`,d=>{
      const input=d.querySelector('input'),results=d.querySelector('.os-results');
      input.oninput=()=>{
        const term=input.value.trim().toLowerCase();
        const ids=[...list,...dock].filter(id=>apps[id][0].toLowerCase().includes(term)||id.includes(term));
        results.innerHTML=ids.map(id=>launcher(id,G)).join('');
        d.querySelector('p').hidden=ids.length>0;
      };
      input.oninput();
      input.focus();
    });
    const stopWidget=followWidget(G,el);
    const timer=setInterval(()=>{
      const count=G.messageUnread();
      for(const badge of document.querySelectorAll('.app-grid [data-app="messages"] .unread')){
        if(badge.textContent!==String(count))badge.textContent=String(count);
        badge.hidden=!count;
      }
    },1000);
    return ()=>{clearInterval(timer);stopWidget()};
  }});
  G.register('settings',{title:'设置',render:el=>settings(G,el)});
  G.register('ride',{title:'我的行程',share:true,render:el=>mountRide(G,el)});
}
