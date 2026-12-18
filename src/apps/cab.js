import {mountWindshield} from './windshield.js';
import {makeSkyline} from './skyline.js';
import {cabinArt} from './cabin-art.js';
import {highway} from './highway.js';

export function mountCab(phone,read){
  const cab=document.createElement('div');
  cab.id='cab';cab.setAttribute('aria-hidden','true');
  cab.innerHTML='<canvas class="cab-road"></canvas><canvas class="cab-rain"></canvas><div class="cab-seat"></div>';
  phone.before(cab);
  const road=cab.firstElementChild, ctx=road.getContext('2d',{alpha:false});
  if(!ctx)return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let w,h,sky,last=-1000,animation,headStart=0,elapsed=0,offset=0,prevDistance=0;
  let outside=false;
  function view(lowered){
    const intro=phone.dataset.page==='intro';
    if(intro){
      cab.removeAttribute('role');
      cab.removeAttribute('aria-pressed');
      cab.setAttribute('aria-hidden','true');
      cab.tabIndex=-1;
    }else{
      cab.removeAttribute('aria-hidden');
      cab.setAttribute('role','button');
      cab.setAttribute('aria-pressed',String(lowered));
      cab.setAttribute('aria-label',lowered?'拿起手机':'看看车窗外');
      cab.tabIndex=0;
    }
    if(lowered===outside)return;
    outside=lowered;
    // A tap on the part of the handset still in view must only lift it.
    phone.inert=outside;
    phone.toggleAttribute('data-lowered',outside);
    phone.dispatchEvent(new Event(outside?'look-outside':'look-inside'));
  }
  cab.onclick=()=>{if(phone.dataset.page!=='intro')view(!outside)};
  cab.onkeydown=e=>{
    if(e.key==='Enter'||e.key===' '){
      e.preventDefault();
      if(!e.repeat)cab.click();
    }
  };
  document.addEventListener('keydown',e=>{
    if(outside&&e.key==='Escape'){
      e.stopPropagation();
      view(false);
    }
  },true);
  const paint=()=>{
    ctx.save();ctx.scale(h/1000,h/1000);
    sky(ctx,prevDistance);
    ctx.translate(w/h*500,0);
    highway(ctx,w/h*1000,prevDistance,elapsed);
    ctx.restore();
  };
  function resize(){
    w=Math.max(cab.clientWidth,1);h=Math.max(cab.clientHeight,1);
    const ratio=Math.min(1.6,devicePixelRatio||1,2000/w);
    road.width=Math.round(w*ratio);road.height=Math.round(h*ratio);
    ctx.setTransform(road.width/w,0,0,road.height/h,0,0);
    cab.querySelector('.cab-seat').innerHTML=cabinArt(1000*w/h);
    sky=makeSkyline(1000*w/h,1000,ratio*h/1000);
    paint();
  }
  function frame(t){
    animation=0;
    if(document.hidden)return;
    const step=Math.min(.12,(t-last)/1000);
    if(step>=.04){
      last=t;
      if(phone.dataset.page==='intro'){
        headStart+=step;
        offset=14*(1-Math.exp(-headStart*.16));
        elapsed=headStart;
        prevDistance=offset;
      }else{
        const trip=read();
        elapsed=headStart+trip.elapsed;
        const target=trip.distance+offset;
        prevDistance=target-prevDistance>4?target:prevDistance+(target-prevDistance)*Math.min(1,step*7);
      }
      paint();
    }
    if(!reduced.matches)animation=requestAnimationFrame(frame);
  }
  function sync(){
    cancelAnimationFrame(animation);
    if(!document.hidden){last=-1000;animation=requestAnimationFrame(frame)}
  }
  mountWindshield(cab.querySelector('.cab-rain'));
  new ResizeObserver(()=>{if(cab.clientWidth && (w!==cab.clientWidth||h!==cab.clientHeight))resize()}).observe(cab);
  new MutationObserver(()=>{view(false);sync()}).observe(phone,{attributes:true,attributeFilter:['data-page']});
  window.addEventListener('resize',sync);
  document.addEventListener('visibilitychange',sync);
  reduced.addEventListener('change',sync);
  view(false);resize();sync();
}
