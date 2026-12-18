import {sendCopy,epilogue,ticketNote} from '../story/exit.js';
import {ticketShot} from '../story/audience.js';

export function offerCopy(G,route){
  const s=G.state;
  if(route!=='still'||s.sentTo||!s.snapshots?.some(sh=>sh.id===s.still&&sh.tickets))return '';
  return '<button class="item" id="send-copy">'+G.icon('chat',21)+' 发送给…</button>';
}
export function chooseRecipient(G){
  G.dialog('发送给',`<p class="meta">客厅截图　·　原图</p>
      ${G.state.ticketRead?'<p>附言　'+ticketNote+'</p>':''}
      <button class="item" data-send-copy="neighbor">${G.icon('chat',21)} 705　林野</button>
      <button class="item" data-send-copy="chat">${G.icon('chat',21)} 七号公寓住户群</button>
      <button class="action" data-sys="close">取消</button>`,el=>{
    el.querySelectorAll('[data-send-copy]').forEach(b=>b.onclick=()=>{
      const id=b.dataset.sendCopy;
      const patch=sendCopy(G.state,id,Date.now(),G.trip.clock,G.state.snapshots.find(sh=>sh.id===G.state.still));
      if(patch)G.save(patch);
      G.go(id);
    });
  });
}

export function onCapture(G){
  const s=G.state;
  if(!ticketShot(s)||s.stubNotified)return;
  const first={by:'neighbor',clock:G.trip.clock,at:Date.now()+2200,topic:'lastNight',
    text:'他们把明早的电梯锁了，说七点半有人拍东西。你不是七点半搬家吗？'};
  G.save({stubNotified:true,imLog:{...s.imLog,neighbor:[...(s.imLog?.neighbor||[]),first]}});
}

export function renderLastLine(G,id,log){
  const s=G.state;
  if(s.sentTo!==id||Date.now()<s.replyDue)return;
  if(!s.finished)G.save({finished:true,exitRide:s.rideTo});
  const lines=epilogue({...s,rideTo:s.exitRide||s.rideTo});
  log.insertAdjacentHTML('beforeend',`<section class="curtain-call">
    <small>内环高架　/　12 月 18 日</small>
    <p>${lines.ride}</p><b>${lines.title}</b><p>${lines.line}</p>
    <hr><small>隔壁今晚有人住　·　完</small>
    <div class="row between"><button class="action" data-route="ride">查看行程</button>
      <button class="action" data-sys="restart">重新开始</button></div></section>`);
}
