import {saveSnapshot} from '../story/snapshots.js';
import {now} from '../story/events.js';
import {cameraView,symbol} from './camera-view.js';
import {playback} from './camera-playback.js';
import {liveFeed} from './camera-live.js';

export default function registerMonitor(G){
  const s=G.state;
  G.register('camera',{title:'客厅摄像机',render:mount});
  let timer;
  function notifyCall(){
    clearTimeout(timer);
    if(s.callWitness||s.ticketSeen||s.qrWon||s.callOffered||G.callBusy()||!s.alarmSeen)return;
    if((G.route!=='camera'||s.monitor==='replay')&&!s.heard)return;
    if(s.castOff){
      if(!s.propertyCheck)G.save({propertyCheck:Date.now(),propertyCheckTime:now(s)});
    }else G.offerPropertyCall();
  }
  function mount(el){
    const phone=el.closest('#phone'),$=selector=>el.querySelector(selector);
    let mode=s.monitor||'live',panel;
    const nav=phone.querySelector('#nav');
    const end=nav.lastElementChild;
    const menu=document.createElement('button');
    menu.className='cam-gear';menu.setAttribute('aria-label','设备信息');
    menu.innerHTML=G.icon('more',23);
    menu.onclick=()=>G.dialog('客厅摄像机',`<div class="row between">设备状态<b>在线</b></div>
      <div class="row between">位置<span>我的家 · 客厅</span></div>
      <div class="row between">录像方式<span>存储卡连续录像</span></div>
      <div class="row between">录像时间<span>自动校时 · 与手机同步</span></div>
      <div class="row between">声音侦测<span>离家时启用</span></div>
      <div class="row between">录像保留<span>最近两天</span></div>`);
    end.replaceWith(menu);
    if(!nav.querySelector('[data-sys=back]')){
      nav.firstElementChild.outerHTML=`<button data-sys="back" aria-label="返回">${G.icon('chevron-left',23)}</button>`;
    }
    function resize(){
      el.style.setProperty('--wide',Math.min(el.clientHeight,(el.clientWidth-40)*720/420)+'px');
    }
    function expand(on){
      phone.toggleAttribute('data-cam-full',on);resize();
      const b=$('#expand');
      b.innerHTML=symbol(on?'close':'expand',17);
      b.setAttribute('aria-label',on?'退出全屏':'全屏查看');
      el.scrollTop=0;
    }
    const observer=new ResizeObserver(resize);observer.observe(el);
    G.onBack(()=>{if(!phone.hasAttribute('data-cam-full'))return false;expand(false);return true});
    function scene(next){
      panel?.destroy();
      mode=next;
      G.save({monitor:mode});
      if(mode==='alert'&&!s.alarmSeen)G.save({alarmSeen:true,openingNotice:false});
      el.innerHTML=cameraView(G,mode);
      el.scrollTop=0;
      el.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{
        if(b.dataset.mode!==mode)scene(b.dataset.mode);
      });
      $('#expand').onclick=()=>expand(!phone.hasAttribute('data-cam-full'));
      panel=mode==='live'?liveFeed(G,el):playback(G,el,mode,notifyCall);
      $('#grab').onclick=()=>{
        const capture=saveSnapshot(s,panel.frame());
        G.save(capture);
        if(capture.snapshots[0].tickets){
          document.dispatchEvent(new Event('seats-captured'));
          panel.refresh?.();
        }
        G.toast('截图已存到照片');
      };
      // Leaving the event video for the live feed must not cancel a phone call.
      if(mode==='alert'&&!s.callOffered&&!s.callWitness){
        clearTimeout(timer);timer=setTimeout(notifyCall,7000);
      }
    }
    scene(mode);
    return ()=>{if(!s.heard)clearTimeout(timer);observer.disconnect();phone.removeAttribute('data-cam-full');panel.destroy()};
  }
}
