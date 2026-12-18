import {cameraScene} from './scene.js';
import {TIME} from '../story/events.js';
import {stamp} from '../story/footage.js';

const paths={
  ptz:'M9 5l3-3 3 3m4 4 3 3-3 3M9 19l3 3 3-3M5 9l-3 3 3 3M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
  light:'M8 17v-2a7 7 0 1 1 8 0v2ZM9 20h6m-5 3h4',
  expand:'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',
  close:'M9 4v5H4m16 0h-5V4M4 15h5v5m6 0v-5h5',
  clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 7v5l3.5 2',
  shield:'M12 2 3 6v5c0 6 5 10 9 11 4-1 9-5 9-11V6zM8 12l3 3 5-6',
  motion:'M5 9V5h4m6 0h4v4M5 15v4h4m6 0h4v-4M9 12h1l1-4 2 8 1-4h1'
};
export const symbol=(id,size=20)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.7" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[id]}"/></svg>`;
export const secondsOf=time=>time.split(':').reduce((t,n)=>60*t+Number(n),0);
export const hhmm=t=>stamp(t/3600)+':'+stamp(t/60%60);
export const hms=t=>hhmm(t)+':'+stamp(t%60);
const option=(count,selected)=>Array.from({length:count},(_,i)=>
  `<option ${i===selected?'selected':''}>${stamp(i)}</option>`).join('');
export function locate(G,t,day,seek){
  G.dialog('选择回放时间',`<p class="meta">${day==='today'?'今天　12 月 18 日':'昨天　12 月 17 日'}</p>
    <div class="cam-picker">${['hour','minute','second'].map((id,i)=>
    `<select id="${id}" aria-label="${['时','分','秒'][i]}">${option(i?60:24,Math.floor(t/[3600,60,1][i])%60)}</select>`).join(' : ')}</div>
    <p role="status" class="cam-error"></p><button class="btn" id="apply-time">确定</button>`,d=>{
      d.querySelector('#apply-time').onclick=()=>{
        const pos=secondsOf([...d.querySelectorAll('select')].map(e=>e.value).join(':'));
        if(day==='today'&&pos>secondsOf(G.trip.liveTime)){
          d.querySelector('[role=status]').textContent='还没有这个时段的录像。';return;
        }
        G.close();seek(pos);
      };
    });
}

export function cameraView(G,mode){
  const live=mode==='live',alert=mode==='alert',replay=mode==='replay';
  const tab=(key,name)=>`<button data-mode="${key}" aria-pressed="${key===mode}">${name}${key==='alert'&&!G.state.alarmSeen?'<i></i>':''}</button>`;
  const tool=(id,icon,name)=>`<button id="${id}">${G.icon(icon,23)}<span>${name}</span></button>`;
  const tools=`<div class="cam-tools">${tool('grab','camera','截图')}
    ${live?tool('mic','mic','按住对讲'):tool('save-record','download','保存片段')}
    ${live?'<button id="ptz" aria-expanded="false">'+symbol('ptz',23)+'<span>云台</span></button>':''}
    <button data-sys="share">${G.icon('share',22)}<span>分享</span></button></div>`;
  return `<section class="cam-device" data-view="${mode}">
    <div class="cam-stage">
      ${cameraScene(live?(G.state.cameraPose||{}):undefined)}
      <div id="intercom" aria-live="polite"></div>
      <div class="cam-console">
        ${live?'<b class="cam-online"><i></i>直播</b>':'<button id="play"></button>'}
        <button id="speaker"></button>
        ${alert?'<input type="range" id="scrub" min="0" max="12" step=".1" aria-label="录像进度"><output id="seconds"></output>':''}
        ${replay?'<output id="seconds"></output>':''}
        ${live?'<small>超清 1080P</small>':'<button id="rate" aria-label="播放速度">1×</button>'}
        <button id="expand" aria-label="全屏查看">${symbol('expand',17)}</button>
      </div>
    </div>
    <nav class="cam-tabs">${tab('live','直播')}${tab('replay','回放')}${tab('alert','消息')}</nav>
    <div class="cam-panel">
      ${replay?`<div class="cam-dates"><button data-day="yesterday">昨天 12/17</button><button data-day="today">今天 12/18</button>
          <button id="jump-time">${symbol('clock',16)} 选时间</button></div>
        <div id="camera-ruler" data-action="ruler"></div>`:''}
      ${tools}
      ${live?'<div class="cam-ptz" hidden></div>':''}
      ${live?`<div class="cam-module">
        <div class="cam-heading">关联设备</div>
        <div class="cam-row"><button id="lamp-history" aria-label="客厅主灯设备记录">
          <span class="cam-light">${symbol('light',24)}</span>
          <span>客厅主灯<small></small></span>${G.icon('chevron-right',15)}</button>
          <button id="lamp" role="switch"><i></i></button>
        </div></div>`:''}
      ${alert?`<div class="cam-module">
        <div class="cam-heading"><b>今天</b><small>12 月 18 日</small></div>
        <button class="cam-event" id="voice-event">
          <span class="cam-still"><i>00:12</i></span>
          <span><b>检测到说话声</b><small>${TIME.alarm}:00　·　声音告警</small></span>${G.icon('play',17)}
        </button>
        <div class="cam-away">${symbol('shield',17)}<span>离家布防已开启</span><time>19:18</time></div>
        </div>`:''}
      ${replay?'<div class="cam-source"><i></i> 存储卡录像<span id="clip-info"></span></div>':''}
    </div>
    <div id="clue" aria-live="polite"></div>
  </section>`;
}
