import {createPlayer} from '../core/player.js';
import {audioTrack,unlock} from '../core/sound.js';
import {TIME} from '../story/events.js';
import {stamp,clipLength} from '../story/footage.js';
import {saveRange,rangeAt,lightAt} from '../story/recordings.js';
import {recordingFrame} from './recording.js';
import {secondsOf,locate,hhmm,hms} from './camera-view.js';
import {cameraScene} from './scene.js';
import {mountRuler} from './ruler.js';

export function playback(G,el,mode,notifyCall){
  const $=sel=>el.querySelector(sel),s=G.state;
  const room=$('.room'),alert=mode==='alert',track=audioTrack();
  const play=$('#play'),scrub=$('#scrub'),speed=$('#rate'),speaker=$('#speaker');
  const output=$('#seconds');
  let day=alert?'today':s.day||'today',muted=!!s.cameraMuted;
  let rate=1,lastRun,lastTick=-1,ruler,frame;
  const limit=()=>day==='today'?secondsOf(G.trip.liveTime):86399.9;
  const position=()=>alert?0:Math.max(0,Math.min(limit(),
    s.minute?secondsOf(s.minute+':00')+(s.playhead||0):secondsOf(G.trip.liveTime)-60));
  const remember=()=>{
    if(!alert&&frame)G.save({day,minute:frame.minute,playhead:frame.t});
  };
  const player=createPlayer({duration:alert?clipLength:86399.9,draw(total,running){
    const pos=alert?total:Math.min(total,limit());
    const minute=alert?TIME.alarm:hhmm(pos),t=alert?total:pos%60;
    frame={day,minute,t,...lightAt(s,day,minute,t)};
    recordingFrame(G,room,track,{...frame,running,speed:rate,volume:muted?0:.82});
    if(alert){
      if(t>=5.8)notifyCall();
      scrub.value=t;
      output.textContent='0:'+stamp(t)+' / 0:12';
    }else{
      const tick=Math.floor(pos*20);
      if(lastTick!==tick){
        lastTick=tick;ruler.show(pos,limit());
        output.textContent=(day==='today'?'今天 ':'昨天 ')+hms(pos);
        const start=secondsOf(minute+':00')+rangeAt('replay',day,minute,t).start;
        $('#clip-info').textContent='片段 '+hms(start)+' – '+hms((start+clipLength)%86400);
      }
    }
    if(lastRun!==running){
      lastRun=running;
      play.innerHTML=G.icon(running?'pause':'play',18);
      play.setAttribute('aria-label',running?'暂停':'播放');
    }
    if(!alert&&running&&total>=limit()){player.pause();player.seek(limit())}
  }});
  function seek(t,commit=true){
    if(player.running)player.pause();
    player.seek(Math.min(limit(),t));
    if(commit)remember();
  }
  function dayButtons(){
    for(const button of el.querySelectorAll('[data-day]')){
      button.setAttribute('aria-pressed',String(day===button.dataset.day));
      button.onclick=()=>{
        if(day===button.dataset.day)return;
        day=button.dataset.day;dayButtons();lastTick=-1;seek(player.time);
      };
    }
  }
  if(alert){
    const preview=document.createElement('template');
    preview.innerHTML=cameraScene();
    $('.cam-still').append(preview.content.querySelector('svg'));
    $('#voice-event').onclick=()=>{unlock();player.seek(0);player.play()};
    scrub.oninput=()=>seek(scrub.valueAsNumber);
  }else{
    dayButtons();
    ruler=mountRuler($('#camera-ruler'),{onSeek:t=>seek(t,false),onCommit:t=>seek(t)});
    $('#jump-time').onclick=()=>{player.pause();locate(G,player.time,day,seek)};
  }
  const sound=()=>{
    speaker.innerHTML=G.icon(muted?'muted':'sound',18);
    speaker.setAttribute('aria-label',muted?'打开声音':'静音');
  };
  sound();
  speaker.onclick=()=>{unlock();muted=!muted;G.save({cameraMuted:muted});sound();player.seek(player.time)};
  speed.onclick=()=>{
    rate=rate===1?2:rate===2?.5:1;
    speed.textContent=rate+'×';player.speed(rate);
  };
  play.onclick=()=>{
    unlock();
    if(player.running){player.pause();remember();return}
    if(!alert&&player.time>=limit()){G.toast('已到最新录像');return}
    player.play();
  };
  room.onclick=()=>play.click();
  const pause=()=>player.pause();
  document.addEventListener('property-call-connected',pause);
  $('#save-record').onclick=()=>{
    player.pause();remember();
    const patch=saveRange(s,mode,day,frame.minute,frame.t);
    G.save(patch);
    if(patch.savedClip&&s.savedPhoto&&!s.synced){
      G.notify('codez','compare','已保存客厅录像','已保存两段影像，轻触对照');
    }else G.toast('已存到照片 · 12 秒');
  };
  player.seek(position());
  if(alert)player.play();
  return {frame:()=>frame,destroy(){
    remember();player.stop();track.stop();ruler?.destroy();
    document.removeEventListener('property-call-connected',pause);
  }};
}
