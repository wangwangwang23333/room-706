import {poster} from './art.js';
import {dims, clamp, canRead, move, resize} from './collage.js';
import {viewer, artwork, menuHTML} from './view.js';

const copy=v=>JSON.parse(JSON.stringify(v));
const full=()=>({x:-4,y:-4,w:33,h:33});

function restore(state){
  const keys=['home','chat'].filter(k=>state.crops?.[k]);
  if(!keys.length)return null;
  const old=state.qrDesk,key=keys.includes(old?.key)?old.key:keys[0];
  const sources=Object.fromEntries(keys.map(k=>[k,state.crops[k].source||k]));
  const desk={schema:3,key,sources,layers:{home:[],chat:[]},clip:null,favorite:{}};
  // A saved edit must not restore a clipboard or a layer from a missing photo.
  const retained=k=>keys.includes(k)&&old?.sources?.[k]===sources[k];
  if(old?.schema===desk.schema){
    for(const k of keys.filter(retained)){
      desk.layers[k]=copy(old.layers[k].filter(p=>retained(p.k)));
      if(old.favorite[k])desk.favorite[k]=true;
    }
    if(old.clip&&retained(old.clip.k))desk.clip=copy(old.clip);
  }
  return desk;
}

export default function registerQr(G) {
  // Keep the tool and unfinished edits in this phone session only. The
  // library can open a different source in the same viewer.
  let session;
  G.poster=poster;
  G.register('qr',{title:'照片',render});
  function render(el) {
    const s=restore(G.state);
    if(!s){
      session=null;
      el.innerHTML='<div class="q7-empty"><p>照片不可用</p><button class="btn secondary" data-route="photos">返回图库</button></div>';
      return;
    }
    const previous=G.state.qrSeen && session?.won===!!G.state.qrWon &&
      Object.keys(session.sources).every(k=>session.sources[k]===s.sources[k]) ? session : null;
    const resume=previous?.key===s.key ? previous : null;
    session=null;
    G.save({qrSeen:true,qrDesk:copy(s)});
    const root=document.createElement('div');
    root.className='q7';
    el.replaceChildren(root);
    const {history=[],future=[]}=previous||{};
    let mode=previous?.mode==='document'&&(resume||s.clip)?'document':'view';
    let crop=resume?.crop||null;
    let menu='',ignoreHeldClick=false;
    const editing=()=>mode==='document';
    const layers=()=>s.layers[s.key], last=()=>layers().at(-1);
    const save=()=>G.save({qrDesk:copy(s)});
    // Clipboard and layer edits share one history. Switching photos doesn't
    // rewind the user's favourite flags or selection.
    const snapshot=()=>copy({clip:s.clip,layers:s.layers});
    function checkpoint(){
      history.push(snapshot());
      if(history.length>35)history.shift();
      future.length=0;
    }
    function step(from,to){
      if(!from.length)return;
      to.push(snapshot());
      Object.assign(s,from.pop());
    }

    let {zoom=1,cx=12.5,cy=12.5}=resume||{};
    let drag=null,press=0,oldPinch=null;
    const pointers=new Map();
    function fit(){zoom=1;cx=cy=12.5;}
    function bound(){
      const r=18.5/zoom;
      cx=clamp(cx,-6+r,31-r);cy=clamp(cy,-6+r,31-r);
    }
    function panZoom(z,f=.5,g=.5){
      const prev=zoom;
      zoom=clamp(z,1,editing()?3:4);
      cx+=(f-.5)*37*(1/prev-1/zoom);
      cy+=(g-.5)*37*(1/prev-1/zoom);
      bound();repaint();
    }
    function repaint(){
      const stage=root.querySelector('.q7-paper'),n=37/zoom;
      stage.setAttribute('viewBox', [cx-n/2,cy-n/2,n,n].join(' '));
      stage.innerHTML=artwork(s,crop,zoom,editing());
      if(!editing())return;
      root.querySelector('[data-q7="less"]').disabled=zoom<=1;
      root.querySelector('[data-q7="plus"]').disabled=zoom>=3;
      root.querySelector('.q7-zoom').textContent=Math.round(zoom*100)+'%';
    }
    function showMenu(kind){
      menu=kind;
      clearTimeout(press);drag=null;
      const m=root.querySelector('.q7-menu');
      m.hidden=!kind;
      for(const child of root.children)if(child!==m)child.inert=!!kind;
      m.innerHTML=menuHTML(s,kind,G.state.crops);
    }
    function refresh(){
      clearTimeout(press);drag=null;menu='';pointers.clear();oldPinch=null;
      root.classList.toggle('q7-editing',mode!=='view');
      root.innerHTML=viewer(s,{crops:G.state.crops,mode,crop,
        undo:history.length,redo:future.length});
      repaint();
    }
    function scan(){
      showMenu('');
      if(!canRead(s.key,layers())){
        G.toast('未识别到二维码');
        return;
      }
      G.save({qrWon:true});
      G.status?.();
      showMenu('won');
    }
    function select(k){
      if(!s.sources[k]||k===s.key)return;
      s.key=k;crop=null;
      fit();
    }
    function action(a){
      switch(a){
        case 'home':case 'chat':select(a);break;
        case 'open':return G.go('relay');
        case 'close':return showMenu('');
        case 'more':return showMenu('options');
        case 'info':return showMenu('info');
        case 'share':showMenu('');return G.share('qr');
        case 'favorite':s.favorite[s.key]=!s.favorite[s.key];break;
        case 'read':return scan();
        case 'done':mode='view';crop=null;fit();break;
        case 'edit':mode='document';fit();break;
        case 'less':return panZoom(zoom-.5);
        case 'plus':return panZoom(zoom+.5);
        case 'fit':fit();return repaint();
        case 'select':case 'reset':fit();crop=full();break;
        case 'cancel':crop=null;fit();break;
        case 'cut':
          if(!crop)return;
          checkpoint();s.clip={...crop,k:s.key,r:0};crop=null;fit();
          G.toast('已复制到剪贴板');break;
        case 'paste': {
          if(!s.clip)return;
          checkpoint();
          const p={...s.clip},[w,h]=dims(p);
          move(p,(25-w)/2,(25-h)/2,false);
          layers().push(p);fit();break;
        }
        case 'turn':case 'left':{
          const p=last();if(!p)return;
          checkpoint();
          const [w,h]=dims(p);
          p.r=(p.r+(a==='turn'?1:3))%4;
          move(p,p.a+(w-h)/2,p.b+(h-w)/2,false);fit();break;
        }
        case 'del':if(last()){checkpoint();layers().pop();}break;
        case 'undo':step(history,future);break;
        case 'redo':step(future,history);break;
        default:return;
      }
      save();
      refresh();
    }

    root.onclick=e=>{
      // A held touch may send its click to the newly visible menu on release.
      if(ignoreHeldClick&&e.detail!==0){ignoreHeldClick=false;return;}
      const b=e.target.closest('[data-q7]');
      if(b&&!b.disabled)action(b.dataset.q7);
      else if(e.target.matches('.q7-menu'))showMenu('');
    };
    root.oncontextmenu=e=>e.preventDefault();
    root.ondblclick=e=>{
      const target=e.target.closest('.q7-paper');
      if(!target||menu)return;
      const rect=target.getBoundingClientRect();
      panZoom(zoom>1?1:2.1,(e.clientX-rect.left)/rect.width,(e.clientY-rect.top)/rect.height);
    };
    function back(){
      if(menu)showMenu('');
      else if(crop)action('cancel');
      else if(editing())action('done');
      else return false;
      return true;
    }
    G.onBack?.(back);
    root.onkeydown=e=>{
      if(e.key==='Escape'&&back()){
        e.stopPropagation();e.preventDefault();return;
      }
      if(!e.target.closest('.q7-paper'))return;
      const delta={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowRight:[1,0],ArrowLeft:[-1,0]}[e.key];
      if(e.key==='Enter'||e.key===' '){e.preventDefault();return showMenu('options');}
      if(!delta)return;
      e.preventDefault();
      const [dx,dy]=delta;
      if(crop)crop=resize(crop,e.shiftKey?'rb':e.altKey?'lt':'',dx,dy);
      else if(editing()&&last()){
        checkpoint();move(last(),last().a+dx,last().b+dy,false);commitDrag();
      }else if(dx&&mode==='view')return action(dx===1?'chat':'home');
      repaint();
    };
    function commitDrag(){
      root.querySelector('[data-q7="undo"]').disabled=!history.length;
      root.querySelector('[data-q7="redo"]').disabled=!future.length;
      save();
    }
    function pinch(){
      const [a,b]=pointers.values();
      return {d:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y)),x:(a.x+b.x)/2,y:(a.y+b.y)/2};
    }
    root.onpointerdown=e=>{
      ignoreHeldClick=false;
      const target=e.target.closest('.q7-paper');
      if(!target||e.button!==0||menu)return;
      e.preventDefault();
      if(e.isTrusted)target.setPointerCapture?.(e.pointerId);
      pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
      const rect=target.getBoundingClientRect();
      if(pointers.size>1){
        clearTimeout(press);
        if(drag?.moved&&drag.what==='layer')commitDrag();
        drag=null;oldPinch={...pinch(),rect};return;
      }
      const ux=37/zoom/rect.width,uy=37/zoom/rect.height;
      const x=cx+(e.clientX-rect.left-rect.width/2)*ux,y=cy+(e.clientY-rect.top-rect.height/2)*uy;
      let edge='',what='pan',before=null;
      if(crop){
        const hit=18*ux;
        const l=Math.abs(x-crop.x),r=Math.abs(x-crop.x-crop.w),t=Math.abs(y-crop.y),b=Math.abs(y-crop.y-crop.h);
        edge=(Math.min(l,r)<hit?(l<r?'l':'r'):'')+(Math.min(t,b)<hit?(t<b?'t':'b'):'');
        before={...crop};what='crop';
      }else if(editing()&&last()){
        const p=last(),[w,h]=dims(p);
        if(x>=p.a-ux*9&&x<=p.a+w+ux*9&&y>=p.b-uy*9&&y<=p.b+h+uy*9){
          what='layer';before={...p};
        }
      }
      drag={what,before,edge,ux,uy,x:e.clientX,y:e.clientY,cx,cy,moved:false};
      if(!crop)press=setTimeout(()=>{ignoreHeldClick=true;scan();},500);
    };
    root.onpointermove=e=>{
      if(!pointers.has(e.pointerId))return;
      pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
      if(pointers.size===2&&oldPinch){
        const p=pinch(),r=oldPinch.rect;
        panZoom(zoom*p.d/oldPinch.d,(p.x-r.left)/r.width,(p.y-r.top)/r.height);
        cx-=(p.x-oldPinch.x)*37/zoom/r.width;cy-=(p.y-oldPinch.y)*37/zoom/r.height;
        oldPinch={...p,rect:r};bound();repaint();return;
      }
      if(!drag)return;
      const d=drag,ax=e.clientX-d.x,ay=e.clientY-d.y;
      if(!d.moved){
        if(Math.hypot(ax,ay)<4)return;
        clearTimeout(press);
        if(d.what==='layer')checkpoint();
        d.moved=true;
      }
      const dx=ax*d.ux,dy=ay*d.uy;
      if(d.what==='layer')move(last(),d.before.a+dx,d.before.b+dy,true,s.key);
      else if(d.what==='crop')crop=resize(d.before,d.edge,Math.round(dx),Math.round(dy));
      else {cx=d.cx-dx;cy=d.cy-dy;bound();}
      repaint();
    };
    root.onpointerup=root.onpointercancel=e=>{
      if(!pointers.has(e.pointerId))return;
      pointers.delete(e.pointerId);clearTimeout(press);
      if(drag?.moved&&drag.what==='layer')commitDrag();
      if(drag?.moved&&mode==='view'&&zoom===1&&e.type==='pointerup'){
        const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
        if(Math.abs(dx)>Math.max(48,Math.abs(dy)*1.4))action(dx<0?'chat':'home');
      }
      oldPinch=null;drag=null;
    };
    refresh();
    return ()=>{
      clearTimeout(press);pointers.clear();
      if(drag?.moved&&drag.what==='layer'&&G.state.qrDesk?.key===s.key)save();
      session={key:s.key,sources:s.sources,won:!!G.state.qrWon,
        mode,crop,zoom,cx,cy,history,future};
    };
  }
}
