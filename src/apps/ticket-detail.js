import {returnSeat} from '../story/audience.js';

// Put the printing on the paper itself. Each copy inherits its holder's
// position, tilt and the original camera crop. Only the first arm is mirrored.
function ticket(i) {
  const secondShow=i+1===returnSeat;
  const seat=String(i%6+1).padStart(2,'0');
  const bar='12114031221022201013011132020121030';
  return `<g transform="translate(${i===0?72:26} -21) scale(${i===0?-.096:.096} .096)" font-family="PingFang SC, sans-serif" fill="#302c31">
    <path d="M3 4H484V256H3Z" fill="#190f19" opacity=".35"/>
    <path d="M0 0H398a8 8 0 0 0 16 0H480V252H414a8 8 0 0 0-16 0H0Z" fill="#fff1ca"/>
    <path d="M0 0H398V54H0Z" fill="#873425"/>
    <path d="M406 13V239" stroke="#986245" stroke-width="2.5" stroke-dasharray="6 6"/>
    <path d="M0 245H399M18 146H380" stroke="#c65d36" stroke-width="3"/>
    <g fill="#fff4d4"><text x="19" y="38" font-size="31" font-weight="700" letter-spacing="3">半岸剧场</text>
      <text x="380" y="37" text-anchor="end" font-size="25">706B 西区</text></g>
    <text x="19" y="94" font-size="29" font-weight="650">12.18 夜场</text>
    <text x="380" y="94" text-anchor="end" font-size="24">${i<6?2:1} 排　${seat} 座</text>
    <text x="19" y="130" font-size="24">住户授权　<tspan font-family="monospace">QH-1218-0706</tspan></text>
    <text x="19" y="175" font-size="22" fill="#833624">${secondShow?'补票 · 本票含一次转场':'入场联 · 本票限当晚使用'}</text>
    <text x="19" y="208" font-size="29" font-weight="700">${secondShow?'12.19　07:30　交房直播':'12.18　22:00　散场'}</text>
    <text x="19" y="236" font-size="22">${secondShow?'706 室内 / 入户机位':'散场后请凭票取回手机'}</text>
    <g transform="translate(465 13) rotate(90)">
      ${Array.from(bar,(d,j)=>`<rect x="${j*6.5}" width="${1+Number(d)}" height="42"/>`).join('')}
    </g>
  </g>`;
}

function insertTickets(svg,crop) {
  const items=[];
  const inverse=svg.getScreenCTM().inverse();
  svg.querySelectorAll('.witness .scene-ticket').forEach((paper,i)=>{
    if(paper.closest('.seated'))return;
    paper.dataset.seat=i+1;
    paper.setAttribute('aria-hidden','true');
    const grip=paper.nextElementSibling;
    grip.setAttribute('transform','translate(46 7) scale(1 .34)');
    // The ticket is in front of its owner's fingers and the adjacent seat.
    // Transfer its local transform before changing the paint order.
    const row=paper.closest('.scene-seat').parentNode;
    const matrix=row.getScreenCTM().inverse().multiply(paper.getScreenCTM());
    paper.transform.baseVal.initialize(svg.createSVGTransformFromMatrix(matrix));
    row.append(paper);
    const center=new DOMPoint(49,-9).matrixTransform(inverse.multiply(paper.getScreenCTM()));
    // A partial ticket at the edge of a saved frame cannot be restored.
    if(center.x>crop.x+13 && center.x<crop.x+crop.width-13 &&
       center.y>crop.y+9 && center.y<crop.y+crop.height-9) {
      items.push({x:center.x,y:center.y,paper});
    }
  });
  return items;
}

const bound=(value,min,max)=>Math.max(min,Math.min(max,value));

export function mountStillZoom(G,frame,shot){
  const svg=frame.querySelector('svg'),crop=svg.viewBox.baseVal;
  const initial={x:crop.x,y:crop.y,width:crop.width,height:crop.height};
  const tickets=shot.tickets && shot.house ? insertTickets(svg,initial) : [];
  const controls=document.createElement('div');
  controls.className='still-controls';
  controls.innerHTML=`<button id="zoom-out" aria-label="缩小">${G.icon('minus')}</button>
    <button id="zoom-reset" aria-label="原始大小"></button>
    <button id="zoom-still" aria-label="放大">${G.icon('plus')}</button>`;
  frame.parentElement.append(controls);
  const [minus,reset,plus]=controls.children;
  const center=()=>({x:crop.x+crop.width/2,y:crop.y+crop.height/2});
  const scale=()=>initial.width/crop.width;
  const nearest=point=>tickets.reduce((best,item)=>{
    const distance=Math.hypot(item.x-point.x,item.y-point.y);
    return !best||distance<best.distance?{...item,distance}:best;
  },null);
  frame.classList.add('still-zoom');
  let timer,animation,drag,lastTap,printed=false;
  const originalLabel=svg.getAttribute('aria-label');
  const maxScale=28;
  function draw(zoom,point) {
    // Keep unreadable fine print out of find-in-page at the original size.
    if(zoom>8&&!printed){
      for(const {paper} of tickets)paper.innerHTML=ticket(Number(paper.dataset.seat)-1);
      printed=true;
    }
    if(zoom<20)svg.setAttribute('aria-label',originalLabel);
    const w=initial.width/zoom,h=initial.height/zoom;
    const x=bound(point.x-w/2,initial.x,initial.x+initial.width-w);
    const y=bound(point.y-h/2,initial.y,initial.y+initial.height-h);
    svg.setAttribute('viewBox',[x,y,w,h].join(' '));
    frame.classList.toggle('enlarged',zoom>1);
    reset.textContent=Math.round(zoom)+'×';
    minus.disabled=zoom<=1;
    plus.disabled=zoom>=maxScale;
  }
  function observe(){
    clearTimeout(timer);
    if(!tickets.length||scale()<20)return;
    timer=setTimeout(()=>{
      if(!frame.isConnected||document.hidden||G.route!=='still')return;
      const bounds=svg.getBoundingClientRect();
      const legible=tickets.find(({paper})=>{
        const b=paper.getBoundingClientRect();
        return b.width>=bounds.width*.60&&b.left>=bounds.left&&b.right<=bounds.right&&
          b.top>=bounds.top&&b.bottom<=bounds.bottom;
      });
      if(!legible)return;
      svg.setAttribute('aria-label',legible.paper.textContent.trim());
      if(G.state.ticketRead)return;
      if(Number(legible.paper.dataset.seat)!==returnSeat)return;
      G.save({ticketRead:true});
    },420);
  }
  function zoom(to,point) {
    clearTimeout(timer);
    cancelAnimationFrame(animation);
    const from=scale(),origin=center(),start=performance.now();
    const tick=now=>{
      const t=1-(1-bound((now-start)/255,0,1))**3;
      draw(from*(to/from)**t,{x:origin.x+(point.x-origin.x)*t,y:origin.y+(point.y-origin.y)*t});
      if(t<1)animation=requestAnimationFrame(tick);
      else observe();
    };
    tick(matchMedia('(prefers-reduced-motion:reduce)').matches?start+260:start);
  }
  function enlarge(point,button){
    // Toolbar zoom preserves the current centre. A double tap can focus on
    // a particular slip, but the app never picks one on the user's behalf.
    const item=!button&&nearest(point);
    if(item&&item.distance<Math.max(15,crop.width*.036))return zoom(maxScale,item);
    zoom(Math.min(maxScale,scale()*2),point);
  }
  reset.onclick=()=>zoom(1,center());
  minus.onclick=()=>zoom(Math.max(1,scale()/2),center());
  plus.onclick=()=>enlarge(center(),true);
  frame.onpointerdown=e=>{
    if(e.button!==0||!e.isPrimary)return;
    cancelAnimationFrame(animation);
    clearTimeout(timer);
    if(e.isTrusted)frame.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,origin:center(),factor:crop.width/svg.getBoundingClientRect().width};
  };
  frame.onpointermove=e=>{
    if(drag?.id!==e.pointerId)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(!drag.moved&&Math.hypot(dx,dy)<5)return;
    drag.moved=true;
    draw(scale(),{x:drag.origin.x-dx*drag.factor,y:drag.origin.y-dy*drag.factor});
  };
  frame.onpointerup=e=>{
    if(drag?.id!==e.pointerId)return;
    const tap=!drag.moved;
    drag=null;
    observe();
    if(tap&&lastTap&&e.timeStamp-lastTap.timeStamp<370&&
      Math.hypot(e.clientX-lastTap.clientX,e.clientY-lastTap.clientY)<26){
      lastTap=null;
      if(scale()>maxScale-.1)reset.click();
      else enlarge(new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse()),false);
    }else lastTap=tap?e:null;
  };
  frame.onpointercancel=()=>{drag=lastTap=null;observe()};
  draw(1,center());
  return ()=>{clearTimeout(timer);cancelAnimationFrame(animation)};
}
