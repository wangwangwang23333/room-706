import {framePose,lens,viewBox} from '../story/camera-angle.js';
import {cameraScene,setScene} from './scene.js';
import {snapshotAt,snapshotMinute} from '../story/snapshots.js';

export function snapshotHTML(shot,thumbnail=false){
  const container=document.createElement('div');
  container.innerHTML=cameraScene(shot.pose,snapshotMinute(shot));
  const room=container.firstElementChild;
  room.classList.toggle('warm',!!shot.lit);
  room.classList.toggle('night-lamp',!!shot.night);
  room.classList.toggle('house-lit',!!shot.house);
  room.classList.toggle('house-dim',!!shot.dim);
  room.classList.toggle('house-spill',!!shot.spill);
  if(!thumbnail)room.querySelector('.feed-time').textContent=snapshotAt(shot);
  setScene(room,shot,thumbnail?'':shot.caption);
  if(shot.house)room.querySelectorAll('.witness,.hands').forEach(node=>node.style.animation='none');
  return room.outerHTML;
}

const directions={left:[-118,0,'向左'],up:[0,-104,'向上'],right:[118,0,'向右'],down:[0,104,'向下'],center:[0,0,'回正']};

export function mountPan(G,el,afterMove){
  const room=el.querySelector('.room'),svg=room.querySelector('svg');
  const ptz=el.querySelector('#ptz'),pad=el.querySelector('.cam-ptz');
  const phone=el.closest('#phone');
  let pose=framePose(G.state.cameraPose||{}),drag,repeat,raf;
  room.tabIndex=0;
  room.removeAttribute('data-material');
  room.setAttribute('aria-label','客厅直播，可拖动画面或用方向键转动镜头');
  function aim(next){
    pose=framePose(next);
    svg.setAttribute('viewBox',viewBox(pose));
    svg.setAttribute('aria-label',pose.x>100&&pose.y>155?'客厅桌边，一张旧海报压在笔记本下':'客厅直播');
  }
  const save=()=>{G.save({cameraPose:pose});afterMove?.()};
  function move(dir){
    cancelAnimationFrame(raf);
    const [dx,dy]=directions[dir],from=pose;
    const to=framePose(dir==='center'?{}:{x:pose.x+dx,y:pose.y+dy});
    const start=performance.now();
    const draw=time=>{
      const t=Math.min(1,Math.max(0,(time-start)/160)),f=t*(2-t);
      aim({x:from.x+(to.x-from.x)*f,y:from.y+(to.y-from.y)*f});
      if(t<1)raf=requestAnimationFrame(draw);else save();
    };
    if(matchMedia('(prefers-reduced-motion:reduce)').matches){aim(to);save()}
    else raf=requestAnimationFrame(draw);
  }
  pad.innerHTML=`<div class="pan-dial">${Object.entries(directions).map(([dir,[,,label]])=>
    `<button aria-label="${label}" data-pan="${dir}">${dir==='center'?label:G.icon('chevron-right',20)}</button>`).join('')}</div>
    <div class="pan-note">按住方向键转动<br>也可直接滑动画面</div>`;
  ptz.onclick=()=>{
    pad.hidden=!pad.hidden;
    ptz.setAttribute('aria-expanded',String(!pad.hidden));
  };
  const stop=()=>clearInterval(repeat);
  for(const button of pad.querySelectorAll('button')){
    const dir=button.dataset.pan;
    button.onpointerdown=e=>{
      if(!e.isPrimary||e.button!==0)return;
      button.setPointerCapture(e.pointerId);
      move(dir);stop();
      if(dir!=='center')repeat=setInterval(()=>move(dir),217);
    };
    button.onlostpointercapture=button.onpointercancel=button.onpointerup=stop;
    button.onclick=e=>{if(!e.detail)move(dir)};
    button.oncontextmenu=e=>e.preventDefault();
  }
  room.onkeydown=e=>{
    const dir={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',Home:'center'}[e.key];
    if(dir){e.preventDefault();move(dir)}
  };
  room.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return;
    cancelAnimationFrame(raf);
    if(e.isTrusted)room.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,origin:pose,bounds:room.getBoundingClientRect()};
  };
  room.onpointermove=e=>{
    if(drag?.id!==e.pointerId)return;
    const {x,y,bounds,origin}=drag,rotated=phone.hasAttribute('data-cam-full');
    const dx=rotated?(y-e.clientY)/bounds.height:(x-e.clientX)/bounds.width;
    const dy=rotated?(e.clientX-x)/bounds.width:(y-e.clientY)/bounds.height;
    aim({x:origin.x+dx*lens.width*1.25,y:origin.y+dy*lens.height*1.35});
  };
  room.onpointerup=room.onpointercancel=room.onlostpointercapture=e=>{
    if(drag?.id===e.pointerId){save();drag=null}
  };
  return {pose:()=>pose,destroy(){stop();cancelAnimationFrame(raf);if(drag)G.save({cameraPose:pose})}};
}
