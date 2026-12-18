import { people, neighbor, newTake, stepTake, printOrder } from './rules.js';

import { picture, plaque } from './art.js';
import { venueName } from '../../story/events.js';

export default function registerRelay(G) {
  // Retain the contact sheet and its viewer between app switches, never
  // detached DOM nodes or running timers.
  let session;
  const shapes = {
    more:'M5 11a1 1 0 1 1-2 0 1 1 0 1 1 2 0M13 11a1 1 0 1 1-2 0 1 1 0 1 1 2 0M21 11a1 1 0 1 1-2 0 1 1 0 1 1 2 0',
    check:'m4 12 5 5L20 6', info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v6M12 7v.1',
    minus:'M5 12h14', plus:'M5 12h14M12 5v14',
    play:'M7 4v16l13-8Z', pause:'M7 5h3v14H7zM14 5h3v14h-3z',
    reset:'M3 4v6h6M3.3 9a9 9 0 1 1 .2 7',
    next:'M5 5v14l10-7ZM19 5v14', right:'m9 5 7 7-7 7',
    left:'m15 5-7 7 7 7', close:'m5 5 14 14M5 19 19 5',
    photo:'M4 7h4l2-3h4l2 3h6v13H2V7h2ZM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
    live:'M19 12a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0'
  };
  const icon = (name,w=19) => '<svg width="'+w+'" height="'+w+'" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="'+(['pause','play'].includes(name)?'currentColor':'none')+'" aria-hidden="true"><path d="'+shapes[name]+'"/></svg>';
  const btn = (action,label,html,cls='') => '<button type="button" class="r7-'+(cls||'icon')+'" data-r7="'+action+'" title="'+label+'" aria-label="'+label+'">'+html+'</button>';
  const names = ['场记板','试镜','听见了吗','窗前','录音带','绿植','收音','摄影师','梳妆镜','灯光师','彩条','放映机','棚门口','沙发','琴键','场务'];
  const two = n=>String(n).padStart(2,'0');
  const capture = n=>'16:'+two(6+Math.floor((n-1)*23/60))+':'+two((n-1)*23%60);
  const date='2019 年 9 月 21 日';

  function render(el) {
    const resume=G.state.relaySeen && session?.won===!!G.state.relayWon ? session : null;
    session=null;
    G.save({relaySeen:true});
    el.innerHTML = `<section class="r7">
      <div class="r7-scroll">
        <header class="r7-top">
          <div class="r7-title"><b>七号摄影棚 · 开放日</b><span>${date}</span></div>
          ${btn('options','查看选项',icon('more',21),'more')}
        </header>
        <div class="r7-album" aria-label="隔墙合拍照片墙"></div>
        <div class="r7-controls">
          <div class="r7-indicator">${icon('live',16)} <span>实况</span></div>
          ${btn('reset','重播',icon('reset',18))}
          ${btn('play','暂停',icon('pause',18),'play')}
          ${btn('step','下一步',icon('next',19))}
        </div>
        <aside class="r7-note">
          <b>拍摄花絮</b>
          <p>单张看，六个人都在跟空气招手。洗成整版小样才好笑，隔着白边，居然一个接一个。从打板到小宋拉开帘子，最后那一下闪光，把梳妆镜背后的招牌都拍进去了。</p>
        </aside>
        <div class="r7-count">16 张照片</div>
      </div>
      <div class="r7-options" hidden>
        <small>按拍摄时间</small>
        ${btn('newest','最新在前',icon('check',17)+'最新在前','sort')}
        ${btn('oldest','最早在前',icon('check',17)+'最早在前','sort')}
        <div class="r7-scale">
          <span>缩略图<small></small></span>
          ${btn('out','缩小照片',icon('minus',17))}
          ${btn('in','放大照片',icon('plus',17))}
        </div>
      </div>
      <section class="r7-view" role="dialog" aria-modal="true" aria-label="照片详情" hidden>
        <div class="r7-viewbar">${btn('close','关闭大图',icon('close'))}<b></b>${btn('info','照片信息',icon('info'))}</div>
        <div class="r7-frame"></div>
        <div class="r7-actions">
          ${btn('prev','上一张',icon('left'))}
          ${btn('preview','播放实况',icon('live')+'实况','preview')}
          ${btn('after','下一张',icon('right'))}
        </div>
        <div class="r7-scrub" hidden><span>之前</span><input type="range" min="0" max="100" value="100" aria-label="快门前后"/><span>之后</span></div>
        <p class="r7-caption"></p>
        <div class="r7-details" hidden></div>
      </section>
    </section>`;
    const root=el.querySelector('.r7'), $=s=>root.querySelector(s), action=s=>$('[data-r7="'+s+'"]');
    const scroll=$('.r7-scroll'), album=$('.r7-album'), pane=$('.r7-options');
    const view=$('.r7-view'), frame=$('.r7-frame'), scrub=$('.r7-scrub input'), info=$('.r7-details');
    const abort=new AbortController(), on=(node,type,fn,opts={})=>node.addEventListener(type,fn,{...opts,signal:abort.signal});
    const tiles = [null,...names.map((name,i)=>{
      const tile=document.createElement('button');
      tile.type='button';
      tile.className='r7-tile';
      tile.dataset.print=i+1;
      tile.setAttribute('aria-label',name);
      tile.innerHTML=picture(i+1);
      return tile;
    })];
    let take=resume?.take??newTake(4,true), auto=resume?.auto??true, zooming=false;
    let nextTimer=0, endTimer=0, previewTimer=0, focusBefore=null, activePrint=0, still=false;
    let replaying=false, disposed=false;
    const between=(lo,n,hi)=>Math.max(lo,Math.min(hi,n));
    const order=()=>printOrder(take.newest);

    function updateControls() {
      const playing=auto&&!take.complete;
      const name=playing?'暂停':take.complete?'重播':'播放';
      const play=action('play');
      play.setAttribute('aria-label',name);
      play.title=name;
      play.innerHTML=icon(playing?'pause':'play',18);
      $('.r7-indicator span').textContent=playing?'实况':'实况 · 已暂停';
      root.classList.toggle('r7-paused',!playing);
    }
    function updateLayout() {
      album.style.setProperty('--r7-cols',String(take.cols));
      album.dataset.order=take.newest?'newest':'oldest';
      album.dataset.columns=take.cols;
      const sequence=order();
      if(album.firstElementChild!==tiles[sequence[0]]) {
        album.replaceChildren(...sequence.map(n=>tiles[n]));
      }
      action('in').disabled=take.cols===2;
      action('out').disabled=take.cols===8;
      action('newest').setAttribute('aria-pressed',String(take.newest));
      action('oldest').setAttribute('aria-pressed',String(!take.newest));
      $('.r7-scale small').textContent='每行 '+take.cols+' 张';
    }
    function idle() {
      clearTimeout(endTimer);
      for(const i of people) tiles[i].classList.remove('r7-now','r7-shot');
    }
    function stopTimers() {
      clearTimeout(nextTimer);
      clearTimeout(endTimer);
    }
    function schedule() {
      stopTimers();
      if(!auto||take.complete||!view.hidden||!pane.hidden||zooming||disposed) return;
      const missed=take.at&&!neighbor(take.at,take.cols,take.newest);
      if(take.at) endTimer=setTimeout(idle,missed?1250:975);
      nextTimer=setTimeout(advance,take.at?(missed?2400:1120):460);
    }
    function advance() {
      if(disposed||!view.hidden||zooming||!pane.hidden) return;
      stopTimers();idle();
      take=stepTake(take);
      const tile=tiles[take.at];
      void tile.offsetWidth;
      tile.classList.add('r7-now');
      album.classList.toggle('r7-dark',take.dark);
      album.classList.toggle('r7-lift',take.raised);
      if(take.at===8) tiles[9].classList.add('r7-shot');
      if(take.complete) {
        album.classList.add('r7-reveal');
        auto=false;
        if(!G.state.relayWon) {G.save({relayWon:true});G.status?.();}
        updateControls();
      }
      schedule();
    }
    function restart(columns=take.cols,newest=take.newest) {
      stopTimers();idle();
      take=newTake(columns,newest); auto=true;
      album.classList.remove('r7-dark','r7-lift','r7-reveal');
      updateLayout();updateControls();
      schedule();
    }
    function resize(value) {
      const n=between(2,Math.round(value),8);
      if(take.cols!==n) restart(n);
    }
    function sort(newest) {
      if(take.newest!==newest) {
        scroll.scrollTop=0;
        restart(take.cols,newest);
      }
    }
    function toggleMenu() {
      pane.hidden=!pane.hidden;
      action('options').setAttribute('aria-expanded',String(!pane.hidden));
      schedule();
    }
    function togglePlayback() {
      if(take.complete) return restart();
      auto=!auto;
      if(auto&&!take.at) advance(); else schedule();
      updateControls();
    }
    function step() {
      if(take.complete) restart();
      auto=false;
      updateControls();
      advance();
    }
    function drawStill(t) {
      const node=frame.firstElementChild;
      node.classList.toggle('r7-dark',t>=20);
      node.classList.toggle('r7-lift',t>=46);
      node.classList.toggle('r7-reveal',t>=72);
      node.classList.toggle('r7-shot',t>=72&&t<85);
      node.classList.toggle('r7-now',t>=49&&t<70);
      scrub.value=t;
      // Never put the name in an unexposed thumbnail, alt label or caption.
      const sign=node.querySelector('.r7-plaque');
      if(t>=72&&!sign) {
        node.querySelector('.r7-seats').insertAdjacentHTML('beforeend',plaque(venueName));
        if(!G.state.mirrorSeen){G.save({mirrorSeen:true});G.status?.();}
      } else if(t<72) sign?.remove();
      $('.r7-caption').textContent=t>=72?'镜子后面真有座位。那块招牌上的地方还开着吗？':'梳妆镜 · '+capture(9).slice(0,5);
    }
    function stopPreview() {
      clearInterval(previewTimer);
      replaying=false;
    }
    function preview() {
      if(!activePrint) return;
      stopPreview();
      const node=frame.firstElementChild;
      if(still) {
        let t=0;drawStill(t);
        replaying=true;
        previewTimer=setInterval(()=>{
          t+=2;drawStill(t);
          if(t>=100) stopPreview();
        },50);
      } else {
        node.classList.remove('r7-now','r7-dark','r7-lift','r7-shot');
        void node.offsetWidth;
        node.classList.add('r7-now');
        if(activePrint===10) node.classList.add('r7-dark');
        if(activePrint===16) node.classList.add('r7-lift');
        previewTimer=setTimeout(()=>node.classList.remove('r7-now'),1300);
      }
    }
    function toggleInfo(show=info.hidden) {
      info.hidden=!show;
      action('info').setAttribute('aria-pressed',String(show));
      view.classList.toggle('r7-showinfo',show);
    }
    function open(n,position=100) {
      stopTimers();stopPreview();
      if(view.hidden) focusBefore=document.activeElement;
      activePrint=n;
      still=n===9&&take.complete&&G.state.relayWon;
      view.hidden=false;
      scroll.inert=true;
      $('.r7-viewbar b').textContent=(order().indexOf(n)+1)+' / 16';
      frame.innerHTML='<div class="r7-tile" data-print="'+n+'">'+picture(n)+'</div>';
      $('.r7-scrub').hidden=!still;
      const play=action('preview');
      play.hidden=!people.includes(n);
      play.innerHTML=icon('live',18)+'实况';
      $('.r7-caption').textContent=names[n-1]+' · '+capture(n).slice(0,5);
      info.innerHTML=`<div><b>ST07_00${two(n)}.${people.includes(n)?'HEIC':'JPG'}</b><span>${two(n)} / 16</span></div>
       <div><span>拍摄时间</span><span>${date}　${capture(n)}</span></div>`;
      if(still) drawStill(position);
      else {
        const node=frame.firstElementChild;
        if(take.dark) node.classList.add('r7-dark');
        if(take.raised) node.classList.add('r7-lift');
        if(take.at===n&&tiles[n].classList.contains('r7-now')) node.classList.add('r7-now');
      }
      action('close').focus({preventScroll:true});
    }
    function close() {
      stopPreview();toggleInfo(false);
      activePrint=0;view.hidden=true;scroll.inert=false;
      frame.replaceChildren();
      focusBefore?.focus({preventScroll:true});
      schedule();
    }
    function back() {
      if(!pane.hidden)toggleMenu();
      else if(!info.hidden)toggleInfo(false);
      else if(!view.hidden)close();
      else return false;
      return true;
    }
    G.onBack?.(back);
    function browse(dir) {
      const prints=order();
      open(prints[(prints.indexOf(activePrint)+16+dir)%16]);
    }
    const actions={
      out:()=>resize(take.cols+1),in:()=>resize(take.cols-1),
      options:toggleMenu,newest:()=>sort(true),oldest:()=>sort(false),
      reset:restart,play:togglePlayback,step,close,info:toggleInfo,
      preview,prev:()=>browse(-1),after:()=>browse(1)
    };
    let suppressUntil=0;
    on(root,'click',e=>{
      const button=e.target.closest('button');
      if(!pane.hidden&&!pane.contains(e.target)&&button!==action('options')){
        toggleMenu();return;
      }
      if(!button||!root.contains(button))return;
      if(button.dataset.r7) actions[button.dataset.r7]?.();
      else if(album.contains(button)&&performance.now()>=suppressUntil) open(Number(button.dataset.print));
    });
    on(scrub,'input',()=>{stopPreview();drawStill(+scrub.value);});
    on(window,'keydown',e=>{
      if(root.closest('[inert]'))return;
      if(e.ctrlKey||e.altKey||e.metaKey)return;
      if(e.key==='Escape'){
        if(!back())return;
      } else if(e.target.matches?.('input,textarea'))return;
      else if(!view.hidden){
        if(e.key==='ArrowLeft') browse(-1);
        else if(e.key==='ArrowRight') browse(1);
        else return;
      }else if(e.key==='-') resize(take.cols+1);
      else if(e.key==='+'||e.key==='=') resize(take.cols-1);
      else return;
      e.preventDefault();e.stopPropagation();
    },{capture:true});
    let downX=0;
    on(frame,'pointerdown',e=>{downX=e.clientX;});
    on(frame,'pointerup',e=>{
      const dx=e.clientX-downX;
      if(Math.abs(dx)>40) browse(dx>0?-1:1);
      else if(people.includes(activePrint)&&!replaying) preview();
    });
    // Intermediate pinch layouts are previews. No one receives until both
    // pointers lift, and changing either order or width resets the take.
    const pointers=new Map();
    let span=0, initialCols=take.cols, startY=0, startScroll=0, dragging=false;
    const distance=()=>{
      const [a,b]=pointers.values();
      return Math.hypot(a.x-b.x,a.y-b.y);
    };
    on(album,'pointerdown',e=>{
      if(!pane.hidden||e.pointerType==='mouse'&&e.button!==0)return;
      pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
      if(pointers.size===1) {
        startY=e.clientY;startScroll=scroll.scrollTop;dragging=false;
      }
      if(pointers.size===2) {
        zooming=true;span=Math.max(distance(),10);initialCols=take.cols;
        stopTimers();idle();
        for(const id of pointers.keys()){try{album.setPointerCapture(id);}catch{}}
      }
    });
    on(window,'pointermove',e=>{
      if(!pointers.has(e.pointerId))return;
      pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
      if(zooming) {
        if(pointers.size===2){
          const next=initialCols*span/Math.max(distance(),10);
          if(Math.abs(next-take.cols)>.56) resize(next);
        }
      }else if(Math.abs(e.clientY-startY)>7||dragging) {
        dragging=true;
        scroll.scrollTop=startScroll+startY-e.clientY;
      }
    });
    const release=e=>{
      if(!pointers.delete(e.pointerId))return;
      if(zooming||dragging)suppressUntil=performance.now()+260;
      if(zooming&&!pointers.size){zooming=false;restart();}
    };
    on(window,'pointerup',release);on(window,'pointercancel',release);
    on(window,'blur',()=>{pointers.clear();if(zooming){zooming=false;restart();}});
    on(album,'wheel',e=>{
      if(!e.ctrlKey)return;
      e.preventDefault();
      resize(take.cols+Math.sign(e.deltaY));
    },{passive:false});
    on(album,'contextmenu',e=>e.preventDefault());
    if(!resume&&G.state.relayWon) {
      // A new session with a completed album opens the captured sheet.
      take=newTake(7,false);
      people.forEach(()=>{take=stepTake(take);});
      auto=false;
    }
    updateLayout();updateControls();
    album.classList.toggle('r7-dark',take.dark);
    album.classList.toggle('r7-lift',take.raised);
    album.classList.toggle('r7-reveal',take.complete);
    if(take.complete||resume?.gesture)tiles[take.at].classList.add('r7-now');
    if(resume)scroll.scrollTop=resume.scroll;
    if(resume?.activePrint){
      open(resume.activePrint,resume.position);
      focusBefore=tiles[resume.activePrint];
      toggleInfo(resume.info);
      view.scrollTop=resume.viewScroll;
    }else if(resume?.options)toggleMenu();
    else schedule();
    return ()=>{
      disposed=true;abort.abort();stopTimers();stopPreview();
      session={won:!!G.state.relayWon,take,auto,scroll:scroll.scrollTop,
        gesture:tiles[take.at]?.classList.contains('r7-now'),
        options:!pane.hidden,activePrint,info:!info.hidden,
        position:+scrub.value,viewScroll:view.scrollTop};
    };
  }
  G.register('relay',{title:'隔墙合拍',render});
}
