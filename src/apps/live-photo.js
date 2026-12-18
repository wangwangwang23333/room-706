import {TIME} from '../story/events.js';
import {moment,clipStart,clipLength} from '../story/footage.js';
import {createPlayer} from '../core/player.js';
import {audioTrack,unlock} from '../core/sound.js';
import {photoScene,setScene} from './scene.js';

export function liveImage(){
  return `<button id="photo-live" aria-label="播放实况照片">${photoScene()}</button>`;
}
export function liveSeek(){
  return `<input id="photo-pos" type="range" min="0" max="${clipLength}" step=".1" aria-label="实况进度"><output for="photo-pos" aria-live="off"></output>`;
}

// Keep the album copy independent of the page the photo came from.
export function albumLive(G,el){
  if(!G.state.savedPhoto){el.innerHTML='<p class="pad">照片不存在</p>';return}
  el.innerHTML=`<div class="album-live">
    <header class="row between">
      <span class="live-tag"><svg aria-hidden="true" width="17" height="17" viewBox="0 0 20 20" stroke="currentColor" fill="none">
        <circle cx="10" cy="10" r="9" stroke-dasharray="1.6 1.23"/><circle cx="10" cy="10" r="6.35"/><circle cx="10" cy="10" r="4" fill="currentColor"/></svg>实况</span>
      <button id="flip" aria-pressed="false"><svg aria-hidden="true" width="19" height="19" viewBox="0 0 22 22" stroke="currentColor" fill="none" stroke-linejoin="round" stroke-width="1.6">
        <path d="M11 1v20" stroke-dasharray="2 2"/><path d="M8 4v14H1Z"/><path d="M14 4v14h7Z" fill="currentColor"/></svg><span>水平翻转</span></button>
    </header>
    <section>${liveImage()}</section>
    <footer>
      <div class="live-seek">${liveSeek()}<time>${clipLength.toFixed(1)}s</time></div>
      <div class="live-controls">
        <button id="back-photo" aria-label="后退 0.1 秒">${G.icon('chevron-left',17)} 0.1 秒</button>
        <button id="play-photo" aria-label="播放实况"></button>
        <button id="step-photo" aria-label="前进 0.1 秒">0.1 秒 ${G.icon('chevron-right',17)}</button>
      </div>
    </footer>
  </div>`;
  return bindLivePhoto(G,el,{album:true});
}

// The same recording, sound cues and transport are used in both viewers.
export function bindLivePhoto(G,el,{album=false}={}){
  const $=selector=>el.querySelector(selector);
  const play=$('#play-photo'),photo=$('.viewer'),slider=$('#photo-pos');
  const surface=$('#photo-live'),flip=$('#flip'),output=$('output');
  const track=audioTrack();
  let held=false,timer,toggled;
  function draw(t,running){
    const cue=moment('yesterday',TIME.archive,t+clipStart);
    if(!G.state.livePhoto&&(running||t>0))G.save({livePhoto:true});
    track.sync(running?'crowd':null,t,1,.8);
    setScene(photo,cue,cue.sound);
    if(cue.flash&&!G.state.photoFlashSeen)G.save({photoFlashSeen:true});
    if(toggled!==running){
      const label=running?'暂停':'播放实况';
      play.setAttribute('aria-label',label);
      surface.setAttribute('aria-label',running?'暂停实况照片':'播放实况照片');
      if(album){
        play.innerHTML=G.icon(running?'pause':'play',23);
        $('.live-tag').classList.toggle('playing',running);
      }else play.textContent=label;
      toggled=running;
    }
    slider.value=t;
    output.textContent=t.toFixed(1)+'s';
  }
  const player=createPlayer({duration:clipLength,draw});
  player.seek(0);
  play.onclick=()=>{unlock();if(player.running)player.pause();else player.play()};
  function seek(t){player.pause();player.seek(t)}
  slider.oninput=()=>seek(slider.value);
  $('#step-photo').onclick=()=>seek(player.time+.1);
  if(album)$('#back-photo').onclick=()=>seek(player.time-.1);
  surface.oncontextmenu=e=>e.preventDefault();
  surface.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return;
    unlock();
    held=false;surface.setPointerCapture(e.pointerId);
    timer=setTimeout(()=>{held=true;player.seek(0);player.play()},340);
  };
  surface.onpointerup=surface.onpointercancel=surface.onlostpointercapture=()=>clearTimeout(timer);
  surface.onclick=()=>{if(!held)play.click();held=false};
  flip.onclick=()=>{
    const mirrored=photo.classList.toggle('flipped');
    // The reflection is visible even on the still frame. Saving the file
    // alone does not mean the player has read the clock in the mirror.
    if(mirrored&&!G.state.photoClockSeen)G.save({photoClockSeen:true});
    flip.setAttribute('aria-pressed',String(mirrored));
    (flip.querySelector('span')||flip).textContent=mirrored?'还原方向':'水平翻转';
  };
  return ()=>{clearTimeout(timer);player.stop();track.stop()};
}
