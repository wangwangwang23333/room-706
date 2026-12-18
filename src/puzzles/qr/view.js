import {cropImage, sticker, fragment} from './art.js';
import {dims, url} from './collage.js';

const glyphs={
  edit:'<path d="M3 6h5m5 0h8M3 12h11m5 0h2M3 18h3m5 0h10"/><circle cx="10.5" cy="6" r="2.25"/><circle cx="16.5" cy="12" r="2.25"/><circle cx="8.5" cy="18" r="2.25"/>',
  crop:'<path d="M6 2v14a2 2 0 0 0 2 2h14M2 6h14a2 2 0 0 1 2 2v14M10 14l11-11"/>',
  cut:'<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M8 8L20 20M8 16L20 4"/>',
  paste:'<path d="M8 5H5v16h14V5h-3M8 3h8v4H8zM9 12h6M9 16h4"/>',
  undo:'<path d="M10 4L4 10l6 6M4 10h10a6 6 0 0 1 6 6v3"/>',
  turn:'<path d="M4 9a9 9 0 1 1 1 8M4 3v6h6"/><path d="M10 9h5v6h-5Z"/>',
  read:'<path d="M8 3H3v5M16 3h5v5M8 21H3v-5M16 21h5v-5M3 12h18M8 8h8M8 16h8"/>',
  plus:'<path d="M5 12h14M12 5v14"/>',
  less:'<path d="M5 12h14"/>',
  trash:'<path d="M4 6h16M9 3h6M6 6l1 15h10l1-15M10 10v7M14 10v7"/>',
  check:'<path d="M4 12l5 5L20 6"/>',
  share:'<path d="M12 15V2m-4 4 4-4 4 4M7 9H5c-1 0-1.5.5-1.5 1.5v9C3.5 20.5 4 21 5 21h14c1 0 1.5-.5 1.5-1.5v-9C20.5 9.5 20 9 19 9h-2"/>',
  heart:'<path d="M12 21S2 14.6 2 8.6A5.6 5.6 0 0 1 12 5a5.6 5.6 0 0 1 10 3.6C22 14.6 12 21 12 21Z"/>',
  more:'<g fill="currentColor" stroke="none"><circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/></g>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10v.5"/>'
};
glyphs.redo='<g transform="translate(24 0) scale(-1 1)">'+glyphs.undo+'</g>';
glyphs.left='<g transform="translate(24 0) scale(-1 1)">'+glyphs.turn+'</g>';
const icon=id=>`<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${glyphs[id]||''}</svg>`;
function button(action,label,id,cls='',disabled=false) {
  return `<button type="button" data-q7="${action}" aria-label="${label}" title="${label}" class="q7-tool ${cls}" ${disabled?'disabled':''}>${id?icon(id):''}<span>${label}</span></button>`;
}
const minimal=(a,label,id,disabled=false)=>button(a,label,id,'q7-only',disabled);
function stamp(crop){
  return /^\d{2}:\d{2}$/.test(crop?.time)?crop.time:'';
}

function film(s,crops) {
  const index=['home','chat'].filter(k=>crops[k]);
  return `<nav class="q7-film" aria-label="胶卷">${index.map((k,i)=>`<button type="button" data-q7="${k}" class="q7-thumb" aria-pressed="${s.key===k}" aria-label="校正图 ${i+1}　${stamp(crops[k])}">${cropImage(k)}</button>`).join('')}</nav>`;
}

function tray(state,kind,crops){
  if(kind==='won')return `
    <b>原七号摄影棚 · 隔墙合拍</b><span class="q7-url">${url}</span>
    ${button('open','打开活动相册','check','q7-primary')}`;
  if(kind==='info'){
    return `<b>校正图</b><div class="q7-info">今天　${stamp(crops[state.key])}<br>来自 CodeZ</div>`;
  }
  return button('info','照片信息','info')+button('share','分享','share');
}
export function menuHTML(state,kind,crops){
  return !kind?'':`<section class="q7-tray" role="dialog" aria-label="照片操作">${tray(state,kind,crops)}${button('close','取消')}</section>`;
}

export function viewer(s, {crops,mode,crop,undo,redo}){
  const k=s.key,active=s.layers[k].length>0;
  if(!crops?.[k])return '';
  const historyButtons=minimal('undo','撤销','undo',!undo)+minimal('redo','重做','redo',!redo);
  let head=`<div class="q7-date"><b>今天</b><span>${stamp(crops[k])}</span></div>`;
  let foot=`${film(s,crops)}
    <div class="q7-actions">
      ${button('share','分享','share')}${button('favorite',s.favorite[k]?'已收藏':'收藏','heart',s.favorite[k]?'q7-liked':'')}
      ${button('edit','编辑','edit')}${button('read','识别','read')}${button('more','更多','more')}
    </div>`;
  if(mode==='document'){
    head=`<div class="q7-bar">${historyButtons}${button('done','完成',null,'q7-tint')}</div>`;
    foot=`${film(s,crops)}
      <div class="q7-actions">
      ${button('select','裁剪','crop')}${button('paste','粘贴','paste','',!s.clip)}
      ${active?button('left','左转','left')+button('turn','右转','turn')+button('del','删除','trash'):button('more','更多','more')}
      ${button('read','识别','read')}</div>`;
    if(crop){
      head=`<div class="q7-bar">${button('cancel','取消')}<b>裁剪</b>${button('reset','复位',null,'q7-tint')}</div>`;
      foot=`<div class="q7-actions q7-cut">${button('cut','剪下','cut','q7-primary')}</div>`;
    }
  }
  return head+`<div class="q7-board">
    <svg xmlns="http://www.w3.org/2000/svg" class="q7-paper" tabindex="0" aria-label="${crop?'裁剪框':'校正图'}"></svg>
  </div>
  ${mode==='document'?`<div class="q7-view-scale">${minimal('less','缩小','less')}<button type="button" aria-label="还原缩放" class="q7-zoom" data-q7="fit">100%</button>${minimal('plus','放大','plus')}</div>`:''}
  ${foot}<div class="q7-menu" hidden></div>`;
}

function outline(x,y,w,h,editing,zoom){
  const lw=(editing?.25:.145)/zoom;
  let shape=editing?`<path fill="#05070b" fill-opacity=".67" fill-rule="evenodd" d="M-5-5H30V30H-5Z M${x} ${y}h${w}v${h}h-${w}Z"/>`:'';
  shape+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="#14212756" stroke-width="${lw*1.85}"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="${editing?'white':'#ffcd49'}" stroke-width="${lw}" ${editing?'':'stroke-dasharray=".75 .48"'}/>`;
  if(!editing)return shape;
  const len=Math.min(2/zoom,w/3,h/3);
  for(const ratio of [1/3,2/3]){
    shape+=`<path d="M${x+w*ratio} ${y}v${h}M${x} ${y+h*ratio}h${w}" stroke="#9da5aa" stroke-opacity=".43" stroke-width="${lw*.5}"/>`;
  }
  shape+='<g style="filter:drop-shadow(0 .08px .15px #121211)">';

  for(const i of [0,1])for(const j of [0,1]){
    const cx=x+w*i,cy=y+h*j;
    shape+=`<path d="M${cx} ${cy+(j?-len:len)}V${cy}h${i?-len:len}" fill="none" stroke="white" stroke-linecap="square" stroke-width="${lw*2.1}"/>`;
  }
  const lx=Math.min(3/zoom,w/3),ly=Math.min(3/zoom,h/3);
  shape+=`<path d="M${x+(w-lx)/2} ${y}h${lx}M${x+(w-lx)/2} ${y+h}h${lx}M${x} ${y+(h-ly)/2}v${ly}M${x+w} ${y+(h-ly)/2}v${ly}" stroke="white" stroke-width="${lw*2.1}" stroke-linecap="round"/>`;
  return shape+'</g>';
}

export function artwork(s,crop,zoom,editing) {
  const stack=s.layers[s.key],p=stack.at(-1);
  let mark='';
  if(crop)mark=outline(crop.x,crop.y,crop.w,crop.h,true,zoom);
  else if(p&&editing)mark=outline(p.a,p.b,...dims(p),false,zoom);
  return `<rect x="-5" y="-5" width="35" height="35" rx=".2" fill="#123e43"/><path d="M-4.6-4.6H29.6V29.6H-4.6Z" fill="none" stroke="#f2d69f" stroke-width=".11"/><svg x="-4" y="-4" width="33" height="33" viewBox="-4 -4 33 33" overflow="hidden">${fragment(s.key)}${(crop?[]:stack).map(sticker).join('')}</svg>${mark}`;
}
