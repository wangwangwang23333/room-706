import {roomArt} from '../assets/room-scene.js';
import {createPlayer} from '../core/player.js';
import {now} from '../story/events.js';

const claim='我一直在一楼前台。七楼早就没人了。';
const slip='镜子后面那排，手机都收起来！';
const cue={startle:.3,challenge:1.65,slip:3.5,turn:4.6,end:6};
const reaction=lit=>lit===false?'等下……谁关的灯？':'等下……谁开的灯？';
// Date.now() and the replay slider both resolve to milliseconds. Older
// recordings can contain sums like 11.123000000000001 instead of 11.123.
const ms=seconds=>Math.round(seconds*1000);
const offset=(base,delay)=>(ms(base)+ms(delay))/1000;

const timer=t=>[Math.floor(t/60),Math.floor(t%60)].map(n=>String(n).padStart(2,'0')).join(':');
const symbol=path=>`<svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg>`;
const hang=`<svg viewBox="0 0 32 32" width="31" height="31" fill="currentColor" aria-hidden="true"><path d="M1 18C1 7 31 7 31 18v2c0 2-8 2-8 0l-.5-4a26 26 0 0 0-13 0L9 20c0 2-8 2-8 0Z"/></svg>`;

// The front-facing lens only catches a shoulder and the window side of the room.
// Each rendering owns its paint servers, including the still in the chat history.
let instance=0;
function picture(lit=false,turned=false,night=false){
  const id='vc'+(++instance);
  return `<div class="vc-image${lit?' vc-lit':''}${lit&&night?' vc-night':''}${turned?' vc-flinch':''}" aria-hidden="true">
    <svg viewBox="0 0 252 420" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="${id}-uniform" x2="1" y2=".3">
          <stop stop-color="#0a1221"/><stop offset=".66" stop-color="#24344c"/><stop offset=".95" stop-color="#162539"/><stop offset="1" stop-color="#4e6570"/>
        </linearGradient>
        <linearGradient id="${id}-rim" x2="1" y2="0">
          <stop stop-color="#bd8c70" stop-opacity="0"/><stop offset="1" stop-color="#fcdca2" stop-opacity=".57"/>
        </linearGradient>
        <linearGradient id="${id}-neck" x2=".9" y2=".5">
          <stop stop-color="#341f27"/><stop offset=".9" stop-color="#925d4b"/><stop offset="1" stop-color="#efb893"/>
        </linearGradient>
      </defs>
      <g class="vc-background">
        <g transform="translate(263 -6) scale(-1.045 1.045)">${roomArt(id)}</g>
      </g>
      <g class="vc-coat">
        <path fill="#452d34" d="M-12 0H44L39 86l4 39-55 48Z"/>
        <path fill="url(#${id}-neck)" d="M-8-8H66L52 48Q41 71-9 79ZM22 71l15-8-3 42-31 10Z"/>
        <path fill="#251e29" d="M-3 58q30 4 50-15L46 60Q14 85-3 82Z" opacity=".55"/>
        <path fill="#1a2437" d="M-20 110 39 93l35 34 47 39 11 74-21 200H-20Z"/>
        <path fill="#8498a6" d="M-7 114 36 91l34 34L0 272Z"/>
        <path fill="#bbcccb" d="M-2 130 35 88l19 19-31 76Z"/>
        <path fill="url(#${id}-uniform)" d="M-8 260 52 107l79 41q27 10 24 80l-15 108 14 99H-9Z"/>
        <path fill="#0b1326" d="M-1 303 78 177l-11-10 22-16-42-47L-1 255Z"/>
        <path fill="#293f57" d="M-8 290 74 176l-15-13 23-14-38-53-13 8-23 96Z"/>
        <path fill="#182a40" d="M0 262 47 102l-10-2-22 72Z"/>
        <path fill="#101b2e" d="M122 179q-10 6-14 65l19 56-18-27-7 43-8-7 5 96 11 17-2-107 22-11-11-56Z"/>
        <path fill="#3a526a" d="m129 205 15 9-5 54-14-16Z"/>
        <path fill="#172f45" d="m130 209 13 6-5 46-11-12Z"/>
        <path stroke="#658391" fill="none" stroke-width="1.3" d="m130 222 7 5-7 13m-8-67q-17 51-10 81M36 107l11-9 35 51-21 14M25 278l68-19m-66 25 63-17"/>
        <path stroke="#7896ac" opacity=".45" stroke-width="1.3" fill="none" d="M77 139q18 12 40 14l18 7m-33 83-7 68M57 273l-2 44"/>
        <path class="vc-glint" fill="url(#${id}-rim)" d="M34 75 33 96 128 147Q161 163 154 242L141 339l-6-79-11-58-18-24-57-56Z"/>
        <path fill="#0b131f" d="M35 82Q68 137 51 252l-14 34-32-7 1-16 28 5 15-103-19-74Z"/>
        <path fill="#19746b" d="M32 85q32 49 12 154l-12 39-36-9v-14l29 8 6-26Q49 128 29 90Z"/>
        <path stroke="#8ab5ac" stroke-width="1.25" stroke-dasharray="2 2" fill="none" d="M35 93q28 45 3 144l-9 34-27-8"/>
        <g transform="translate(34 275) rotate(-10)">
          <rect x="-7" y="-8" width="15" height="17" rx="3" fill="#91a3a4"/>
          <rect x="-37" y="1" width="88" height="61" rx="6" fill="#070e1b" opacity=".78"/>
          <rect x="-38" width="86" height="57" rx="4" fill="#e6e9df"/>
          <path fill="#286c66" d="M-38 0h86v15h-86ZM-38 51h86v6h-86Z"/>
          <rect x="-9" y="-2" width="18" height="7" rx="3" fill="#162435"/>
          <path fill="#316c63" d="M-30 29l10-8 10 8v13h-20Z"/>
          <path fill="none" stroke="#e2e8df" stroke-width="2.4" d="M-25 30h9l-5 10"/>
          <text fill="#143c44" x="-4" y="34" font-weight="600" font-size="9.2">公寓管家</text>
          <text fill="#4f6d71" x="-4" y="44" font-size="6.8" letter-spacing="1">NO. 017</text>
          <path fill="#fff" opacity=".24" d="M13 0H40L-8 57h-21Z"/>
        </g>
      </g>
    </svg></div>`;
}

// Capture what the caller knew when the conversation began. Later discoveries
// should never change what was said in the saved video.
function opening(incoming,s){
  const last=s.imLog?.property?.findLast(m=>m.file==='call'&&m.text!=='视频通话已取消');
  const lines=incoming?[
    [0,'管家','门禁修好了。你还堵在路上吧？'],
    [0,'我',s.heard?'嗯，家里录到人声了。你还在一楼前台？':'嗯，监控刚报警。你还在一楼前台？']
  ]:[
    [0,'我',last?.text==='未接视频通话'?'刚没接到。你还在一楼前台吗？':'你还在一楼前台吗？门禁修好了吗？'],
    [0,'管家','在呢。门禁已经修好了。'],
    [2.5,'我',s.heard?'我家监控录到人声了。你上楼了？':s.alarmSeen?'我刚收到监控提醒。你上楼了？':'我还在路上。你刚去过七楼吗？']
  ];
  const denial=incoming?3:5.1;
  lines.push([denial,'管家',claim],
    [offset(denial,3.1),'我','像我的棕外套……前台那盏灯能照过去吗？'],
    [offset(denial,6.2),'管家','那盏灯照不到这儿。衣服是我的。']);
  return lines;
}
function response(before,lit){
  return [[offset(before,cue.startle),'管家',reaction(lit)],
    [offset(before,cue.challenge),'我',lit===false?'我关的是我家的灯。你在哪儿？':'我开的是我家的灯。你在哪儿？'],
    [offset(before,cue.slip),'管家',slip]];
}
// Keep one line from each speaker so the question remains visible with its
// answer. This is shared between live video, picture-in-picture and scrubbing.
function showDialogue(node,lines,t){
  const time=ms(t);
  const index=lines.findLastIndex(([at])=>ms(at)<=time);
  if(node.dataset.line===String(index))return;
  node.dataset.line=String(index);
  const current=lines[index];
  const other=lines.slice(0,index).findLast(line=>line[1]!==current[1]);
  node.replaceChildren(...[other,current].filter(Boolean).map(([,speaker,text])=>{
    const line=document.createElement('span'),tag=document.createElement('b');
    line.dataset.speaker=speaker;
    tag.textContent=speaker;
    line.append(tag,document.createTextNode(text));
    return line;
  }));
}
function isLit(frame,delta){
  if(!frame.switches)return delta>=0||delta<-(frame.dark??frame.before);
  return frame.switches.findLast(item=>item.t<=delta)?.lit??!frame.lit;
}
function isNight(frame,delta){
  return frame.switches?.findLast(item=>item.t<=delta)?.night??!!frame.beforeNight;
}
function clipLength(frame){
  const after=(frame.ended-frame.at)/1000;
  return offset(frame.before??3.2,Math.max(.01,Math.min(cue.end,after)));
}
// Older saves included the entire script, even when the call ended early.
export function callQuotes(frame){
  const spoken=frame?.dialogue?.filter(([t])=>ms(t)<=ms(clipLength(frame)))||[];
  const heard=line=>spoken.some(([,who,text])=>who==='管家'&&text===line);
  return {slip:heard(slip),claim:heard(claim)};
}
export function callStill(frame){
  return `<button class="vc-still" data-call-frame data-route="still" aria-label="回看视频通话">
    ${picture(isLit(frame,cue.end),frame.ended-frame.at>=cue.turn*1000,isNight(frame,cue.end))}<i>${symbol('M8 4L20 12L8 20Z')}</i><small>${frame.clock}　视频通话　${timer(clipLength(frame))}</small></button>`;
}

function replay(G,el){
  if(!G.state.callFrame||!G.state.callWitness){el.innerHTML='<p class="pad">暂无通话录像。</p>';return}
  const frame={before:3.2,...G.state.callFrame};
  const duration=clipLength(frame);
  const lines=frame.dialogue||[...opening(true,{heard:true}).filter(([t])=>t<=frame.before),...response(frame.before,frame.lit)];
  el.innerHTML=`<section class="vc-replay">
    <header>七号公寓 · 管家<small>${frame.clock}　视频通话</small></header>
    <div class="vc-take">${picture()}<p class="vc-words"></p></div>
    <footer><button data-movie="play"></button><output></output>
      <input type="range" aria-label="视频进度" min="0" max="${duration}" step=".001" value="0">${timer(duration)}</footer></section>`;
  const $=sel=>el.querySelector(sel),pic=$('.vc-image'),words=$('.vc-words'),range=$('input'),play=$('button'),out=$('output');
  let last;
  const player=createPlayer({duration,draw(t,running){
    const delta=offset(t,-frame.before);
    pic.classList.toggle('vc-lit',isLit(frame,delta));
    pic.classList.toggle('vc-night',isNight(frame,delta));
    pic.classList.toggle('vc-response',delta>=cue.startle);
    const shift=Math.max(0,Math.min(1,(delta-cue.turn)/.46));
    pic.style.setProperty('--lean',String(1-(1-shift)**3));
    showDialogue(words,lines,t);
    range.value=t;
    const clock=timer(t);
    if(out.textContent!==clock)out.textContent=clock;
    if(last!==running){
      last=running;
      play.innerHTML=G.icon(running?'pause':'play',24);
      play.setAttribute('aria-label',running?'暂停':'播放');
    }
  }});
  range.oninput=()=>{const t=range.valueAsNumber;player.pause();player.seek(t)};
  play.onclick=$('.vc-take').onclick=()=>player.running?player.pause():player.play();
  player.play();
  return player.stop;
}

export function installCall(G,ended){
  const phone=document.getElementById('phone'),s=G.state;
  let active,pending;
  // A live transport cannot survive a reload. A call log can.
  if(s.callPhase)G.save({callPhase:null});
  G.callReplay=el=>replay(G,el);
  G.callBusy=()=>!!(active||pending);
  G.dialProperty=()=>pending?pending.accept():start(false);
  G.offerPropertyCall=()=>{
    if(G.callBusy()||s.callOffered||s.callWitness)return false;
    const banner=document.createElement('aside');
    banner.id='property-incoming';
    banner.setAttribute('role','status');
    banner.innerHTML=`<span class="vc-avatar">7</span><span class="vc-id"><b>七号公寓 · 管家</b><small>视频通话邀请</small></span>
      <button id="call-decline" aria-label="拒接">${hang}</button>
      <button id="call-accept" aria-label="接听">${G.icon('video',24)}</button>`;
    phone.append(banner);
    const timeout=setTimeout(miss,24000);
    function dismiss(){
      clearTimeout(timeout);banner.remove();pending=null;
      G.save({callPending:false});
    }
    function miss(){
      dismiss();ended(null,null,'missed');
    }
    function accept(){
      dismiss();start(true);
    }
    banner.querySelector('#call-decline').onclick=miss;
    banner.querySelector('#call-accept').onclick=accept;
    pending={accept};
    G.save({callOffered:true,callPending:true});
    return true;
  };
  // Reloading while the phone rings still leaves a way to call back.
  if(s.callPending){
    G.save({callPending:false});
    ended(null,null,'missed');
  }
  // A reload tears down the call timers. Finalize the saved portion once,
  // through the same path as a manual hang-up, including the neighbor's DM.
  const frame=s.callFrame;
  if(s.callWitness&&frame&&(frame.pending||!s.neighborAlert)){
    const interrupted={...frame,ended:Math.min(frame.ended||Date.now(),Date.now())};
    ended(timer(clipLength(interrupted)),interrupted,frame.kind||'incoming');
  }
  function start(incoming){
    if(active){active.expand();return}
    const root=document.createElement('section');
    root.id='property-call';root.dataset.state='ringing';
    root.setAttribute('aria-label','与七号公寓管家视频通话');
    root.innerHTML=`${picture(!!s.lampOn,false,s.lampNight)}
      <header><button id="call-minimize" aria-label="缩小视频通话">${symbol('M20 4L5 19M5 8v11h11')}小窗</button>
        <b>七号公寓 · 管家</b><time>正在呼叫…</time></header>
      <p role="status" class="vc-words"></p>
      <button id="call-end" aria-label="挂断">${hang}</button>
      <button id="call-expand" aria-label="放大视频通话"></button>`;
    phone.append(root);
    const $=sel=>root.querySelector(sel),pic=$('.vc-image'),time=$('time'),words=$('.vc-words');
    const home=phone.querySelector('#home');
    let joined=0,clockTimer,witness,pointer,dragged=false;
    const intro=opening(incoming,s);
    G.save({callPhase:'dialing',callAttempted:true});
    const tasks=[];
    const later=(seconds,fn)=>tasks.push(setTimeout(fn,ms(seconds)));
    const observer=new MutationObserver(minimize);
    observer.observe(phone,{attributes:true,attributeFilter:['data-page','data-switching']});
    const size=new ResizeObserver(position);
    size.observe(phone);
    home.addEventListener('click',minimize);
    phone.addEventListener('click',afterModeChange);
    phone.addEventListener('scroll',keepLampVisible,true);
    document.addEventListener('room-lamp',lamp);
    function answer(){
      joined=Date.now();
      root.dataset.state='live';
      showDialogue(words,intro,0);
      G.save({callPhase:'connected'});
      for(const [t,who,line] of intro)if(t>0)later(t,()=>{
        if(witness)return;
        showDialogue(words,intro,t);
        if(who==='管家'&&line===claim)G.save({callPhase:'claim'});
      });
      const tick=()=>time.textContent=timer((Date.now()-joined)/1000);
      tick();clockTimer=setInterval(tick,1000);
      document.dispatchEvent(new CustomEvent('property-call-connected'));
    }
    function lamp(e){
      const lit=e.detail?.lit;
      if(typeof lit!=='boolean'||lit===pic.classList.contains('vc-lit'))return;
      const beforeNight=pic.classList.contains('vc-night'),night=!!(lit&&s.lampNight);
      pic.classList.toggle('vc-lit',lit);
      pic.classList.toggle('vc-night',night);
      if(!joined)return;
      const at=Date.now();
      if(witness){
        witness.switches.push({t:(at-witness.at)/1000,lit,night});
        G.save({callFrame:witness});
        return;
      }
      const before=(at-joined)/1000;
      const dialogue=intro.slice(0,Number(words.dataset.line)+1);
      witness={clock:now(s),at,before,beforeNight,lit,dialogue,switches:[{t:0,lit,night}],pending:true,
        kind:incoming?'incoming':'outgoing',ended:at+cue.end*1000};
      G.save({callWitness:true,callFrame:witness,callPhase:'reaction'});
      root.dataset.state='witness';
      later(cue.startle,()=>{
        pic.classList.add('vc-response');
        words.classList.add('vc-reaction');
      });
      for(const line of response(before,lit)){
        later(line[0]-before,()=>{
          dialogue.push(line);
          showDialogue(words,dialogue,line[0]);
          G.save({callFrame:witness});
        });
      }
      later(cue.turn,()=>pic.classList.add('vc-flinch'));
      later(cue.end,finish);
    }
    function finish(){
      if(!active)return;
      tasks.forEach(clearTimeout);clearInterval(clockTimer);
      observer.disconnect();size.disconnect();
      home.removeEventListener('click',minimize);
      phone.removeEventListener('click',afterModeChange);
      phone.removeEventListener('scroll',keepLampVisible,true);
      document.removeEventListener('room-lamp',lamp);
      phone.removeAttribute('data-in-call');
      root.remove();active=null;
      G.save({callPhase:null});
      ended(joined?timer((Date.now()-joined)/1000):null,witness,incoming?'incoming':'outgoing');
    }
    function expand(){
      root.classList.remove('mini');phone.dataset.inCall='full';
      $('#call-minimize').focus({preventScroll:true});
    }
    function minimize(){
      if(!active)return;
      root.classList.add('mini');phone.dataset.inCall='mini';position();
    }
    let x,y,positioned=false;
    function afterModeChange(e){
      if(e.target.closest('[data-mode]'))keepLampVisible();
    }
    function keepLampVisible(){
      if(G.route==='camera'&&!pointer)position();
    }
    function position(){
      if(!root.classList.contains('mini'))return;
      const screen=phone.querySelector('#screen');
      root.style.setProperty('--vc-top',screen.offsetTop-words.offsetHeight+'px');
      root.style.setProperty('--vc-width',phone.clientWidth+'px');
      const xmax=phone.clientWidth-root.offsetWidth-8;
      const ymax=phone.clientHeight-root.offsetHeight-home.offsetHeight-8;
      if(!positioned){
        x=xmax;
        y=ymax-(G.route==='home'?100:['property','chat','neighbor'].includes(G.route)?62:0);
      }
      x=Math.max(8,Math.min(x,xmax));y=Math.max(Math.min(screen.offsetTop+4,ymax),Math.min(y,ymax));
      // Preserve the player's placement unless the live lamp control would
      // actually be covered after a drag, a scroll or a switch to the live tab.
      const lamp=G.route==='camera'&&!pointer&&phone.querySelector('#lamp');
      if(lamp){
        const bounds=phone.getBoundingClientRect();
        const covered=e=>{
          const rect=e.getBoundingClientRect();
          return y+root.offsetHeight>rect.top-bounds.top-6&&y<rect.bottom-bounds.top+6&&
            x+root.offsetWidth>rect.left-bounds.left-6&&x<rect.right-bounds.left+6;
        };
        if(!positioned||[lamp,phone.querySelector('#mic'),phone.querySelector('.cam-tabs')].some(el=>el&&covered(el))){
          x=xmax;y=Math.min(ymax,screen.offsetTop+8);
        }
      }
      root.style.setProperty('--vc-x',x+'px');root.style.setProperty('--vc-y',y+'px');
    }
    const btn=$('#call-expand');
    btn.onpointerdown=e=>{
      if(!e.isPrimary||e.button!==0)return;
      e.stopPropagation();btn.setPointerCapture(e.pointerId);
      dragged=false;
      pointer={id:e.pointerId,x:e.clientX,y:e.clientY,left:x,top:y};
    };
    btn.onpointermove=e=>{
      if(pointer?.id!==e.pointerId)return;
      const dx=e.clientX-pointer.x,dy=e.clientY-pointer.y;
      if(!dragged&&Math.hypot(dx,dy)<=5)return;
      dragged=positioned=true;
      x=pointer.left+dx;y=pointer.top+dy;position();
    };
    btn.onpointercancel=btn.onpointerup=()=>{pointer=null;position()};
    btn.onclick=e=>{if(!dragged||!e.detail)expand()};
    btn.oncontextmenu=e=>e.preventDefault();
    $('#call-end').onclick=finish;
    $('#call-minimize').onclick=minimize;
    active={expand};expand();
    if(incoming)answer();else later(1.15,answer);
  }
  return G.dialProperty;
}
