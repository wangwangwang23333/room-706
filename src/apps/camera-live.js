import {lightHistory} from './light-access.js';
import {contested,relight} from '../story/interference.js';
import {seesGlass} from '../story/audience.js';
import {mountPan} from './camera-pan.js';
import {say} from '../core/sound.js';
import {now} from '../story/events.js';
import {wallAt} from '../story/footage.js';
import {meterSetup,toggleLamp,lampPower} from '../puzzles/sheet/sheet-model.js';
import {finalView} from './house.js';

export function liveFeed(G,el){
  const s=G.state,$=sel=>el.querySelector(sel);
  const room=$('.room'),lamp=$('#lamp'),speaker=$('#speaker'),mic=$('#mic');
  const line=$('#intercom'),clock=room.querySelector('.wall-clock'),time=room.querySelector('.feed-time');
  const pan=mountPan(G,el,stage);
  let relayTimer,glassTimer,stopSeats,stopKnock,glass=false,ready=false;
  function clearGlass(){
    clearTimeout(relayTimer);clearTimeout(glassTimer);relayTimer=null;
    stopSeats?.();stopKnock?.();glass=false;ready=false;
  }
  function shifts(){
    const pose=pan.pose();
    const watching=room.classList.contains('house-lit')&&seesGlass(pose);
    if(!watching&&glass)clearGlass();
    if(!contested(s,pose)){clearTimeout(relayTimer);relayTimer=null}
    else if(!relayTimer){
      relayTimer=setTimeout(()=>{
        relayTimer=null;
        const patch=relight(s,G.trip,pan.pose());
        if(!patch||!room.isConnected)return;
        G.save(patch);stage();
        if(el.closest('#phone').querySelector('#light-log'))lightHistory(G,stage);
        G.toast(patch.lampNight?'夜灯已开启 · 远程操作':'客厅主灯已开启 · 远程操作');
        document.dispatchEvent(new CustomEvent('room-lamp',{detail:{lit:true}}));
      },1350);
    }
    if(!watching||glass)return;
    glass=true;
    if(!s.cameraMuted)stopSeats=G.cue('seats');
    glassTimer=setTimeout(()=>{
      if(!room.isConnected||!seesGlass(pan.pose())){clearGlass();return}
      ready=true;
      if(!s.cameraMuted)stopKnock=G.cue('knock');
      const note=$('#clue .seat-whisper');
      if(note)note.textContent='（玻璃上响了三下）有几张票贴上了玻璃。';
    },1450);
  }
  let start=null,stopSound,subTimer,replyTimer,noticeTimer;
  function stage(){
    const lit=!!s.lampOn;
    room.classList.toggle('warm',lit);
    room.classList.toggle('night-lamp',lit&&!!s.lampNight);
    lamp.setAttribute('aria-checked',String(lit));
    lamp.setAttribute('aria-label',lit?'关灯':'开灯');
    $('.cam-light').classList.toggle('lit',lit);
    $('#lamp-history small').textContent=(lit?(s.lampNight?'夜灯':'已开启'):'已关闭')+' · '+lampPower(lit?s.lampNight:s.nightDefault)+' W · 设备记录';
    finalView(G,room,$('#clue'),pan.pose());
    shifts();
  }
  stage();
  document.addEventListener('display-change',stage);
  document.addEventListener('cast-ended',stage);
  const unsubscribe=G.followTrip(trip=>{
    const reading=wallAt(trip.clock);
    if(clock.textContent!==reading)clock.textContent=reading;
    if(time.textContent!==trip.liveTime)time.textContent=trip.liveTime;
  });
  function voice(){
    speaker.innerHTML=G.icon(s.cameraMuted?'muted':'sound',18);
    speaker.setAttribute('aria-label',s.cameraMuted?'打开声音':'静音');
  }
  voice();
  speaker.onclick=()=>{G.save({cameraMuted:!s.cameraMuted});if(s.cameraMuted){stopSound?.();stopSeats?.();stopKnock?.()}voice()};
  lamp.onclick=()=>{
    G.save({...meterSetup(s),...toggleLamp(s,G.trip)});
    stage();
    document.dispatchEvent(new CustomEvent('room-lamp',{detail:{lit:s.lampOn}}));
  };
  $('#lamp-history').onclick=()=>lightHistory(G,stage);
  const clear=()=>{
    clearTimeout(subTimer);clearTimeout(replyTimer);clearTimeout(noticeTimer);stopSound?.();
  };
  function speak(found){
    clear();
    if(!s.cameraMuted)stopSound=say(found);
    line.innerHTML='<b>我</b>'+(found?'我看见你们了。':'有人在吗？');
    const spokenAt=now(s);
    replyTimer=setTimeout(()=>{
      line.append(document.createElement('br'),found?'（镜子那边响起一阵掌声）':'（沙发旁边传来一声轻响）');
      if(found&&!s.applause)G.save({applause:true,applauseAt:spokenAt});
    },1180);
    if(found&&s.ticketSeen)noticeTimer=setTimeout(()=>{
      G.notify('ticket','receipt','观演通 · 现场动态','前排　他看见我们了！');
    },2000);
    subTimer=setTimeout(()=>line.replaceChildren(),7300);
  }
  const label=mic.querySelector('span');
  function reset(){
    mic.classList.remove('listening');label.textContent='按住对讲';
  }
  mic.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return;
    start=performance.now();mic.setPointerCapture(e.pointerId);
    mic.classList.add('listening');label.textContent='松开发送';
  };
  mic.onpointerup=reset;
  mic.onpointercancel=()=>{start=null;reset()};
  mic.oncontextmenu=e=>e.preventDefault();
  mic.onclick=()=>{
    const held=start!=null&&performance.now()-start>390;start=null;
    if(held){speak(!!s.witness);return}
    G.dialog('客厅对讲',`<button class="btn secondary" id="hello">有人在吗？</button>${s.witness?'<button class="btn" id="found">我看见你们了。</button>':''}`,d=>{
      d.querySelectorAll('button[id]').forEach(b=>b.onclick=()=>{G.close();speak(b.id==='found')});
    });
  };
  return {
    frame:()=>({pose:pan.pose(),day:'today',minute:G.trip.clock,t:Number(G.trip.liveTime.slice(-2)),lit:!!s.lampOn,night:!!s.lampNight,
      house:ready&&glass&&seesGlass(pan.pose()),spill:room.classList.contains('house-spill')||(!ready&&glass),live:true}),
    refresh:stage,
    destroy(){clearGlass();pan.destroy();document.removeEventListener('display-change',stage);document.removeEventListener('cast-ended',stage);unsubscribe();clear()}
  };
}
