import {TIME} from '../story/events.js';
import {clipLength,clipStart,recordStart,moment,stamp,matchingOffset} from '../story/footage.js';
import {createPlayer} from '../core/player.js';
import {audioTrack,unlock} from '../core/sound.js';
import {cameraScene,photoScene,setScene} from './scene.js';

function transport(id,name,scene){
  return `<section class="take">
    <div class="row between"><b>${name}</b>${id==='photo'?'<button id="flip" class="action" aria-pressed="false">水平翻转</button>':'<small>昨天</small>'}</div>
    ${scene}
    <div class="row seek">
      <button class="transport" aria-label="播放${name}">▶</button>
      <input id="${id}-pos" type="range" min="0" max="${clipLength}" step=".1" aria-label="${name}进度">
      <output></output>
    </div>
  </section>`;
}
export default function registerCompare(G){
  G.register('compare',{title:'CodeZ · 影像对照',share:true,render(el){
    const s=G.state;
    const title=document.querySelector('#nav strong');
    title.innerHTML='<button class="action" data-route="codez" aria-label="返回 CodeZ 对话">CodeZ</button> · 影像对照';
    if(!s.ticketSeen||!s.savedPhoto||!s.savedClip){
      el.innerHTML='<p class="pad">暂无可对照的影像</p>';return;
    }
    el.innerHTML=`<div class="pad flow dual">
      ${transport('photo','合照 · 实况',photoScene())}
      ${transport('record','客厅 · 706',cameraScene(undefined,TIME.archive))}
      <div class="row between sync-actions">
        <button class="btn secondary" id="link-time"></button><button class="btn" id="save-sync" disabled>保存对照</button>
      </div>
      <p class="meta" role="status"></p>
      <div id="comparison-result"></div>
    </div>`;
    const $=sel=>el.querySelector(sel);
    const rows=[...el.querySelectorAll('.take')];
    const views=rows.map(r=>r.querySelector('.footage'));
    const ranges=rows.map(r=>r.querySelector('input'));
    const buttons=rows.map(r=>r.querySelector('.transport'));
    const audio=[audioTrack(),audioTrack()];
    const start=[clipStart,recordStart];
    function result(){
      const node=$('#comparison-result');
      if(!s.synced)return;
      if(s.applause){node.innerHTML=G.item('receipt','ticket','本场现场动态');return}
      node.innerHTML='<p>昨晚有人。今晚呢？</p>';
    }
    result();
    const pos=s.synced?[6,6+s.overlayOffset]:[0,0];
    const join=$('#link-time'),save=$('#save-sync'),status=$('[role=status]');
    let linked=!!s.synced,playback,active=-1;
    function flip(on){
      views[0].classList.toggle('flipped',on);
      if(on&&!s.photoClockSeen)G.save({photoClockSeen:true});
      $('#flip').setAttribute('aria-pressed',String(on));
      $('#flip').textContent=on?'还原方向':'水平翻转';
    }
    flip(Boolean(s.synced));
    $('#flip').onclick=()=>flip(!views[0].classList.contains('flipped'));
    function paint(){
      for(let i=0;i<2;i++){
        const t=pos[i]+start[i], cue=moment('yesterday',TIME.archive,t);
        const running=active>=0&&(linked||active===i);
        setScene(views[i],cue,cue.sound);
        if(i===0&&cue.flash&&!s.photoFlashSeen)G.save({photoFlashSeen:true});
        if(i===1){
          views[i].querySelector('.feed-time').textContent=TIME.archive+':'+stamp(t);
          if(cue.flash&&!s.witness)G.save({witness:true});
        }
        audio[i].sync(running?'crowd':null,t-clipStart,1,linked?.43:.82);
        ranges[i].value=pos[i];
        rows[i].querySelector('output').textContent=pos[i].toFixed(1)+'s';
        const label=running?'Ⅱ':'▶';
        if(buttons[i].textContent!==label)buttons[i].textContent=label;
      }
    }
    function stop(){
      playback?.stop();active=-1;
      audio.forEach(a=>a.stop());
    }
    function controls(){
      join.textContent=linked?'取消同步':'以当前帧同步';
      save.disabled=!linked;
      status.textContent=linked?'两条时间轴已联动。可回拖试听。':'拖动进度条分别定位两段影像。';
    }
    for(let i=0;i<2;i++){
      ranges[i].oninput=()=>{
        stop();
        let delta=ranges[i].valueAsNumber-pos[i];
        if(linked){
          delta=Math.max(-Math.min(...pos),Math.min(clipLength-Math.max(...pos),delta));
          pos[1-i]+=delta;
        }
        pos[i]+=delta;
        paint();
      };
      buttons[i].onclick=()=>{
        unlock();const pause=active>=0&&(linked||active===i);
        stop();
        if(pause){paint();return}
        active=i;
        const lowest=linked?Math.min(...pos):pos[i];
        const duration=clipLength-(linked?Math.abs(pos[1]-pos[0]):0);
        const origin=pos.map(v=>v-lowest);
        playback=createPlayer({duration,draw(t,running){
          if(!running)active=-1;
          pos[i]=origin[i]+t;
          if(linked)pos[1-i]=origin[1-i]+t;
          paint();
        }});
        playback.seek(lowest);active=i;playback.play();
      };
    }
    join.onclick=()=>{
      stop();paint();
      if(!linked&&Math.abs(pos[0]-pos[1])>=clipLength){
        status.textContent='这两段没有重叠时长。';return;
      }
      linked=!linked;controls();
    };
    save.onclick=()=>{
      stop();paint();
      if(!linked)return;
      const offset=pos[1]-pos[0];
      if(!matchingOffset(offset)){
        linked=false;controls();
        status.textContent='两段收音对不上，已解除联动。';return;
      }
      if(!views[0].classList.contains('flipped')){
        const bothVisible=views.every(view=>view.classList.contains('flash'));
        status.textContent=bothVisible?'声音对上了。可戴黄帽子的人，怎么一个在左边，一个在右边？':'声音对上了。再比一比两边电子钟的朝向。';
        G.toast('两幅画面的方向不同');
        return;
      }
      // Export opens on the matching flash even when both sources were synced by the countdown.
      pos[0]=6;pos[1]=6+offset;paint();
      G.save({synced:true,overlayOffset:offset,overlayFlipped:true});
      status.textContent='已保存到「我的材料」';
      result();
      el.scrollTop=el.scrollHeight;
      G.toast('已保存影像对照');
    };
    controls();paint();
    return stop;
  }});
}
