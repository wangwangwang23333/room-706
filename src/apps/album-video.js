import {createPlayer} from '../core/player.js';
import {audioTrack,unlock} from '../core/sound.js';
import {clipLength,stamp} from '../story/footage.js';
import {recordings,recordedAt} from '../story/recordings.js';
import {cameraScene} from './scene.js';
import {recordingFrame} from './recording.js';

export function albumVideos(G){
  const positions=new Map();
  G.register('album-video',{title:'视频',share:true,render:el=>mount(el,G.state.albumClip||'alert')});
  G.register('archive',{title:'视频',share:true,render:el=>mount(el,'archive')});
  function mount(el,id){
    const clip=recordings(G.state).find(c=>c.id===id);
    if(!clip){el.innerHTML='<p class="pad">照片图库中没有这段视频。</p>';return}
    const label=recordedAt(clip);
    el.innerHTML=`<div class="album-movie">
      <header>${label}<small>客厅　·　12 秒</small></header>
      <div class="album-frame">${cameraScene(undefined,clip.minute)}</div>
      <div class="movie-controls">
        <div class="movie-progress"><output></output>
          <input aria-label="视频进度" type="range" min="0" max="${clipLength}" step="0.1" value="0"><span>0:12</span>
        </div>
        <div class="movie-row">
          <button data-movie="sound" aria-label="声音"></button>
          <button data-movie="play"></button>
          <button data-movie="info" aria-label="视频信息">ⓘ</button>
        </div>
      </div>
    </div>`;
    const $=selector=>el.querySelector(selector),room=$('.room'),track=audioTrack();
    const play=$('[data-movie="play"]'),range=$('input'),out=$('output'),sound=$('[data-movie="sound"]');
    let last;
    const player=createPlayer({duration:clipLength,draw(t,running,speed){
      const volume=G.state.albumMuted?0:(G.state.albumVolume??.8);
      // At the end of a file keep its final captured frame. The exclusive
      // endpoint could belong to the next minute, outside this recording.
      const position=clip.start+Math.min(t,clipLength-.001);
      recordingFrame(G,room,track,{...clip,t:position,running,speed,volume});
      range.value=t;out.textContent='0:'+stamp(t);
      if(last!==running){
        last=running;play.innerHTML=G.icon(running?'pause':'play',27);
        play.setAttribute('aria-label',running?'暂停':'播放');
      }
    }});
    function speaker(){
      const muted=G.state.albumMuted;
      sound.innerHTML=G.icon(muted?'muted':'sound',22);
      sound.setAttribute('aria-label',muted?'打开声音':'静音');
    }
    speaker();
    sound.onclick=()=>{unlock();G.save({albumMuted:!G.state.albumMuted});speaker();player.seek(player.time)};
    play.onclick=()=>{unlock();if(player.running)player.pause();else player.play()};
    room.onclick=()=>play.click();
    range.oninput=()=>{const t=range.valueAsNumber;player.pause();player.seek(t)};
    $('[data-movie="info"]').onclick=()=>{
      player.pause();
      G.dialog('视频信息',`<b>${label}</b><p>客厅摄像机 · 706</p><p>时长　00:12</p><small>从「看家」保存</small>`);
    };
    player.seek(positions.get(id)??0);
    const pause=()=>{if(document.hidden)player.pause()};
    document.addEventListener('visibilitychange',pause);
    return ()=>{
      document.removeEventListener('visibilitychange',pause);
      positions.set(id,player.time>=clipLength?0:player.time);
      player.stop();track.stop();
    };
  }
}
