import {recordings,recordedAt,hasCallRecording} from '../story/recordings.js';
import {snapshotAt} from '../story/snapshots.js';
import {tripCard} from './trip-card.js';
import {albumVideos} from './album-video.js';
import {callStill} from './call.js';
import {cameraScene,photoScene} from './scene.js';

import {snapshotHTML} from './camera-pan.js';
import {mountStillZoom} from './ticket-detail.js';
import {cropImage} from '../puzzles/qr/art.js';

function snapshotTiles(el,shots){
  if(!shots.length)return;
  const frames=new Map(shots.map(shot=>[shot.id,shot]));
  const draw=tile=>{tile.innerHTML=snapshotHTML(frames.get(tile.dataset.photo),true)};
  const tiles=el.querySelectorAll('[data-photo^="snap-"]');
  // Room art is a full SVG. Don't build an entire long roll for one screen.
  if(shots.length<=12 || !globalThis.IntersectionObserver){tiles.forEach(draw);return}
  const observer=new IntersectionObserver(entries=>{
    for(const {target,isIntersecting} of entries){
      if(isIntersecting){draw(target);observer.unobserve(target)}
    }
  },{rootMargin:'200px'});
  tiles.forEach(tile=>observer.observe(tile));
  return ()=>observer.disconnect();
}

export default function registerPhotos(G){
  albumVideos(G);
  G.register('photos',{title:'照片',render(el){
    let stop=library(el);
    const refresh=()=>{
      if(!hasCallRecording(G.state))return;
      stop?.();
      stop=library(el);
    };
    document.addEventListener('property-call-ended',refresh);
    return ()=>{stop?.();document.removeEventListener('property-call-ended',refresh)};
  }});
  function library(el){
    const s=G.state;
    const cells=[
      ...['home','chat'].filter(key=>s.crops?.[key]).map(key=>
        ['qr',cropImage(key),'校正图 · '+(key==='home'?'客厅截图':'聊天图片'),'crop-'+key]),
      ...(s.snapshots??[]).map(shot=>['still','','客厅截图 · '+snapshotAt(shot),shot.id]),
      ['still','<img src="./assets/traffic.svg" alt="">','内环高架','traffic'],
      s.rideProof&&['still',tripCard(s.rideProof),'行程分享卡','ride'],
      hasCallRecording(s)&&['still','','管家视频通话','call','通话'],
      s.boxPhoto&&['still',G.poster('chat'),'来自消息','chat'],
      s.savedPhoto&&['album-live',photoScene(),'等人的合照','review','实况'],
      ...recordings(s).map(clip=>[clip.id==='archive'?'archive':'album-video',cameraScene(undefined,clip.minute),
        '客厅 · '+recordedAt(clip),clip.id,'00:12'])
    ].filter(Boolean);
    el.innerHTML=`<div class="library">
      <h2>图库</h2><div class="library-grid">${cells.map(([route,art,label,key,time])=>`<button aria-label="${label}" data-photo="${key}" data-route="${route}">${art}<span>${time||''}</span></button>`).join('')}</div>
      <p>${cells.length} 个项目</p>
      ${s.qrWon?`<h3>最近浏览</h3>${G.item('relay','image','隔墙合拍','七号摄影棚　·　16 张')}`:''}
      </div>`;
    const call=el.querySelector('[data-photo="call"]');
    if(call){
      // Reuse the saved video frame without nesting the chat's play button.
      const template=document.createElement('template');
      template.innerHTML=callStill(s.callFrame);
      const frame=template.content.querySelector('.vc-image');
      // Use the moment before the caller leans away, so the ID badge
      // remains in the square crop along with the background.
      frame.style.setProperty('--lean','0');
      call.style.isolation='isolate';
      call.prepend(frame);
    }
    el.querySelectorAll('[data-photo]').forEach(b=>b.onclick=()=>{
      const k=b.dataset.photo;
      if(k.startsWith('crop-'))G.save({qrDesk:{...s.qrDesk,key:k.slice(5)}});
      if(b.dataset.route==='album-video')G.save({albumClip:k});
      if(b.dataset.route==='still')G.save({still:k});
    });
    return snapshotTiles(el,s.snapshots??[]);
  }
  G.register('still',{title:'照片',share:true,render(el){
    const shot=G.state.snapshots?.find(frame=>frame.id===G.state.still);
    if(shot){
      el.innerHTML='<div class="single-photo" style="grid-template-columns:100%"><div class="saved-frame"></div><p>看家 · 客厅截图</p></div>';
      el.querySelector('.saved-frame').innerHTML=snapshotHTML(shot);
      el.querySelector('p').textContent='看家 · 客厅截图　'+snapshotAt(shot);
      return mountStillZoom(G,el.querySelector('.saved-frame'),shot);
    }
    if(G.state.still==='call'&&hasCallRecording(G.state))return G.callReplay(el);
    if(G.state.still==='ride'&&G.state.rideProof){
      el.innerHTML='<div class="single-photo">'+tripCard(G.state.rideProof)+'</div>';return;
    }
    const chat=G.state.still==='chat'&&G.state.boxPhoto;
    el.innerHTML=`<div class="single-photo"><div class="saved-frame">${chat?G.poster('chat'):'<img src="./assets/traffic.svg" alt="高架夜景">'}</div><p>${chat?'来自消息 · 11 月 12 日':'昨天 · 内环高架'}</p></div>`;
    bindZoom(el.querySelector('.saved-frame'));
  }});
}

function bindZoom(frame){
  const art=frame.firstElementChild;
  function zoom(e){
    if(frame.classList.toggle('zoomed')){
      const r=frame.getBoundingClientRect();
      art.style.transformOrigin=(e.clientX-r.left)+'px '+(e.clientY-r.top)+'px';
    }
  }
  frame.onclick=zoom;
}
