import {TIME} from '../story/events.js';

const ring='<svg class="cast-ring" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8.6" stroke="currentColor" stroke-width="1.8" fill="none"/><circle cx="10" cy="10" r="5.5" fill="currentColor"/></svg>';
const seconds=clock=>clock.split(':').reduce((n,part)=>n*60+Number(part),0);
const started=seconds(TIME.order+':00');

function duration(until){
  const elapsed=(seconds(until)-started+86400)%86400;
  const fields=[Math.floor(elapsed/60)%60,elapsed%60];
  if(elapsed>=3600)fields.unshift(Math.floor(elapsed/3600));
  return fields.map(n=>String(n).padStart(2,'0')).join(':');
}

// This is a fictional OS status. All times come from the journey in this save.
export function mountCast(G,phone){
  const s=G.state;
  const status=phone.querySelector('#status'),clock=status.querySelector('span');
  const indicator=document.createElement('button');
  const events=new AbortController();
  const {signal}=events;

  function stop(){
    if(s.castOff)return;
    G.save({castOff:true,castEndedAt:G.trip.liveTime});
    events.abort();
    indicator.replaceWith(clock);
    G.close();
    document.dispatchEvent(new Event('cast-ended'));
  }

  G.endMirror=stop;
  G.castInfo=()=>{
    const stopped=!!s.castOff;
    G.dialog('屏幕共享',`
      <section class="cast-info${stopped?' cast-ended':''}">
        <div class="cast-recipient">
          ${ring}<div><b>七号公寓</b><small>远程协助</small></div>
          <span>${stopped?'已停止':'共享中'}</span>
        </div>
        <div class="cast-record">
          <span>从 <time>${TIME.order}</time> 开始</span>
          <span>已共享 <time id="cast-duration"></time></span>
        </div>
        ${stopped?'<div class="cast-record">结束时间 <time id="cast-end"></time></div>':''}
      </section>
      ${s.projected?'<div class="card flow"><b>单页展示中</b><p id="projected-name"></p><button id="stop-page" class="action">停止展示</button></div>':
        '<p class="meta">远程协助会话仍在线。应用分享菜单支持单页展示。</p>'}
      ${stopped?'':'<button id="cast-stop">停止共享</button>'}`,drawer=>{
        if(s.projected){
        drawer.querySelector('#projected-name').textContent=s.projectedName;
        drawer.querySelector('#stop-page').onclick=()=>{
          G.save({projected:null,projectedName:null});
          G.close();document.dispatchEvent(new Event('display-change'));
        };
      }
      const label=drawer.querySelector('#cast-duration');
        if(stopped){
          drawer.querySelector('#cast-end').textContent=s.castEndedAt;
          label.textContent=duration(s.castEndedAt);
          return;
        }
        drawer.querySelector('#cast-stop').onclick=stop;
        // The active app owns G.followTrip. Don't replace its update function.
        const update=()=>{
          if(!label.isConnected){clearInterval(timer);return}
          const value=duration(G.trip.liveTime);
          if(label.textContent!==value)label.textContent=value;
        };
        const timer=setInterval(update,250);
        update();
      });
  };

  if(s.castOff)return;
  indicator.id='cast-indicator';
  indicator.setAttribute('aria-label','屏幕共享中，查看详情');
  indicator.innerHTML=ring;
  clock.replaceWith(indicator);
  indicator.append(clock);

  // The phone captures the pointer on #status so downward swipes can reach
  // the notification centre. Remember which control the tap started on.
  let press;
  status.addEventListener('pointerdown',e=>{
    press=e.isPrimary&&e.button===0&&indicator.contains(e.target)
      ?{id:e.pointerId,x:e.clientX,y:e.clientY}:null;
  },{signal});
  status.addEventListener('pointermove',e=>{
    if(press?.id===e.pointerId&&Math.hypot(e.clientX-press.x,e.clientY-press.y)>12)press.drag=true;
  },{signal});
  status.addEventListener('pointercancel',()=>{press=null},{signal});
  indicator.onkeydown=e=>{
    if(e.key==='Enter'||e.key===' ')e.stopPropagation();
  };
  status.addEventListener('click',e=>{
    const from=press;
    press=null;
    if(!indicator.contains(e.target)&&!(from&&e.detail))return;
    e.stopImmediatePropagation();
    if(!from?.drag&&G.route!=='intro'&&!phone.hasAttribute('data-switching'))G.castInfo();
  },{capture:true,signal});
}
