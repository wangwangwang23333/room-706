import {offerCopy,chooseRecipient} from './exit.js';
import {presentationRow,bindPresentation} from './projection.js';
import {saveTripCard} from './trip-card.js';
import {materials} from '../story/hints.js';
import {guideReply,followup} from './guidance.js';
import {reasoning} from '../story/explanations.js';
import {takeover} from './auto.js';
import {pickPhotos,showReading,sourcePhotos} from './photo-reader.js';
import {readPhotos} from '../story/photo-reading.js';
import {tile} from '../assets/tiles.js';

export default function registerCodeZ(G){
  const s=G.state;
  const chat=()=>s.conversation||[];
  const keep=route=>{
    const view=route==='still'?{still:s.still}:route==='album-video'?{albumClip:s.albumClip}:route==='camera'?{monitor:s.monitor}:null;
    G.save({shared:[route,...s.shared.filter(r=>r!==route)],sharedViews:{...s.sharedViews,[route]:view}});
  };
  G.share=route=>{
    if(!Object.hasOwn(materials,route))return;
    const [name,symbol]=materials[route];
    G.dialog('分享',`<div class="row">${G.icon(symbol)} ${name}</div>
      ${route==='ride'?'<button class="item" id="save-trip">'+G.icon('download')+' 保存行程卡片</button>':''}
      ${offerCopy(G,route)}
      ${presentationRow(G,route)}
      <button class="item" data-keep>${tile('codez')} 存到 CodeZ</button>
      <button class="item" data-ask>${G.icon('spark')} 在 CodeZ 中询问</button>
      <button class="btn plain" data-sys="close">取消</button>`,d=>{
        if(d.querySelector('#send-copy'))d.querySelector('#send-copy').onclick=()=>chooseRecipient(G);
        bindPresentation(G,d,route,name);
        if(route==='ride')d.querySelector('#save-trip').onclick=()=>saveTripCard(G);
        d.querySelector('[data-keep]').onclick=()=>{keep(route);G.close();G.toast('已存入 CodeZ')};
        d.querySelector('[data-ask]').onclick=()=>{
          keep(route);G.save({askFrom:route,askPhoto:route==='still'?s.still:null});G.go('codez');
        };
      });
  };
  G.register('codez',{title:'CodeZ',render(el){
    const from=s.askFrom,askPhoto=s.askPhoto,selected=[];
    const log=chat();
    G.save({askFrom:null,askPhoto:null});
    el.innerHTML=`<section class="z-app">
      <div class="z-tools"><button class="action" id="materials">${G.icon('archive',17)} 我的材料</button><button class="action" id="clear-z">新对话</button></div>
      <div class="z-history" aria-live="polite"></div>
      <div class="z-options"></div>
      <form class="z-chat"><button type="button" id="z-plus" aria-label="添加照片">＋</button><input maxlength="180" aria-label="向 CodeZ 提问" autocomplete="off" placeholder="问问 CodeZ…"><button type="submit" aria-label="发送">↑</button></form>
      <small class="z-local">本机离线助手</small></section>`;
    const $=sel=>el.querySelector(sel);
    const history=$('.z-history'),input=$('input');
    let noticeTimer;
    if(s.openingNotice&&!s.alarmSeen){
      el.querySelector('.z-app').classList.add('z-opening');
      noticeTimer=setTimeout(()=>{
        if(document.hidden||G.callBusy()||!el.isConnected||document.querySelector('.z-working'))return;
        G.save({openingNotice:false});
        G.notify('camera','camera','看家 · 客厅','检测到说话声　·　查看 12 秒录像',20000,()=>G.save({monitor:'alert'}));
      },7200);
    }
    // Ringing, live subtitles and scheduled messages can change while the
    // conversation stays open. Only refresh the suggested action.
    let shown;
    function options(){
      const last=log.at(-1)?.result;
      const action=followup({...s,route:from||'codez'},last);
      const suggestion=last?.topic==='noise'&&!s.alarmSeen&&!s.callPending&&!s.callPhase?'怎么跟邻居说比较好？':'给我一点提示';
      const html=action==='operate'?'<button id="z-auto">帮我操作</button>'
        :action==='more'?'<button data-more>再提示一点</button>'
        :s.finished?'':'<button data-suggest>'+suggestion+'</button>';
      if(html!==shown){$('.z-options').innerHTML=html;shown=html}
    }
    function draw(){
      history.innerHTML=log.length?'':`<div class="z-lead">${tile('codez')}<h2>有什么可以帮你？</h2></div>`;
      for(const message of log){
        const {q,result}=message;
        const prompt=document.createElement('div');
        prompt.className='z-q';prompt.textContent=q;history.append(prompt);
        const reply=document.createElement('div');
        reply.className='z-a';reply.textContent=result.text;history.append(reply);
        if(message.photoIds)showReading(G,message,prompt,reply);
      }
      options();
      history.scrollTop=history.scrollHeight;
    }
    function sendPhotos(photoIds){
      const q=input.value.trim()||'帮我看看，能把图里的码弄清楚吗？';
      const result=readPhotos(s,photoIds);
      log.push({q,photoIds,result});if(log.length>30)log.shift();
      G.save({conversation:log});input.value='';draw();
    }
    $('#z-plus').onclick=()=>pickPhotos(G,selected,sendPhotos);
    function submit(q){
      q=q.trim().slice(0,180);if(!q)return;
      const {task,result}=guideReply(q,{...s,route:from||'codez'},log.at(-1)?.result);
      log.push({q,result:task?{text:reasoning[task]}:result});if(log.length>30)log.shift();
      G.save({conversation:log});input.value='';draw();
      if(task){
        clearTimeout(noticeTimer);
        return takeover(G,task);
      }
    }
    $('.z-chat').onsubmit=e=>{e.preventDefault();submit(input.value)};
    $('.z-options').onclick=e=>{if(e.target.matches('button'))submit(e.target.textContent)};
    $('#clear-z').onclick=()=>{log.length=0;G.save({conversation:[]});draw()};
    $('#materials').onclick=()=>{
      const ids=[...new Set([s.savedClip&&s.savedPhoto&&'compare',s.savedClip&&'archive',s.savedPhoto&&'album-live',...s.shared])].filter(id=>Object.hasOwn(materials,id));
      G.dialog('我的材料',ids.map(id=>G.item(id,materials[id][1],materials[id][0],id==='compare'?(s.synced?'已保存 · 2 段影像':'2 段影像'):'')).join('')||'<p>从其他应用的分享菜单把材料存进来。</p>',d=>{
        d.querySelectorAll('[data-route]').forEach(b=>b.onclick=()=>{
          if(s.sharedViews?.[b.dataset.route])G.save(s.sharedViews[b.dataset.route]);
        });
      });
    };
    if(from==='still'&&sourcePhotos(s).some(item=>item.id===askPhoto))sendPhotos([askPhoto]);
    else if(from&&materials[from])submit('看看'+materials[from][0]+'，有什么值得留意的？');else draw();
    const refresh=setInterval(options,250);
    return ()=>{clearTimeout(noticeTimer);clearInterval(refresh)};
  }});
}
