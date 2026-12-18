import {ticketShot} from '../story/audience.js';
import {sendCopy,followPhoto,ticketNote,awaitingDetail} from '../story/exit.js';
import {renderLastLine,onCapture} from './exit.js';
import {tile} from '../assets/tiles.js';
import {now} from '../story/events.js';
import {neighborStage,neighborDelay} from '../story/neighbor.js';
import {hasCallRecording} from '../story/recordings.js';
import {asksAboutNextDoor,asksAboutPower,replyFor} from './replies.js';
import {installCall,callStill,callQuotes} from './call.js';
import {snapshotHTML} from './camera-pan.js';

const names={property:'七号公寓 · 管家',chat:'七号公寓住户群',neighbor:'705　林野',me:'我',du:'阿杜',man:'小满',gao:'老高',xu:'徐姐'};
const art={
  property:['#397d74','<path fill="#f7f2d9" d="M9 16 22 7l13 9v20H9z"/><path d="M16 17h12l-8 15" stroke="#267165" stroke-width="3.6" fill="none"/>'],
  neighbor:['#8299ac','<circle cx="28" cy="15" r="7" fill="#f9d99e"/><path d="M0 32 12 17 25 29l8-7 11 10v12H0" fill="#455667"/><path fill="#203e3f" d="m0 33 10-5 9 7 25-7v16H0"/><path d="M31 40v-9l-4 1 6-12 5 12-4-1v9" fill="#162c2d"/>'],
  me:['#7fbddc','<path fill="#e5f1e7" d="M0 16h14a5 5 0 0 0-5-5 7 7 0 0 0-10 0M44 22H24a5 5 0 0 1 6-4 8 8 0 0 1 14 0"/><path fill="#237f99" d="M0 28h44v16H0"/><path d="m11 34 6 3h11l6-3zM23 31H13l10-18z" fill="#fff6d9"/><path fill="#e27743" d="M25 17v14h6z"/>'],
  du:['#f5bc7a','<path fill="#fff5e0" d="m5 23 1-15 10 7q6-2 12 0l10-7 1 15c12 28-46 28-34 0"/><path fill="#704328" d="M6 8 3 26l18-12z"/><circle cx="14" cy="26" r="2"/><circle cx="30" cy="26" r="2"/><path d="m19 30 3 3 3-3z" fill="#c77d75"/>'],
  man:['#b9d7c1','<path d="M30 44 25 34l-7-6 7 1 4 6 4-7-1 7-3 3 4 6" fill="#328264"/><g fill="#fffcea"><ellipse cx="22" cy="19" rx="6" ry="16"/><ellipse cx="22" cy="19" rx="16" ry="6"/><ellipse cx="22" cy="19" rx="16" ry="6" transform="rotate(-45 22 19)"/></g><circle cx="22" cy="19" r="6" fill="#ffb629"/>'],
  xu:['#b0acd5','<circle cx="19" cy="19" r="13" fill="#fcdfbc"/><path fill="#7770a9" d="M0 21 19 32l25-12v24H0"/><path fill="#4d4168" d="m0 30 20 4 24-3v13H0"/><path stroke="#fff3cc" d="M12 28h12m-10 3h7m-3 3h5"/>'],
  gao:['#d5a369','<path d="M0 6h5v22h35V16h4v28H0" fill="#263848"/><circle cx="22" cy="22" r="15" fill="#323941"/><circle cx="22" cy="22" r="10" stroke="#b9c6c9" fill="#4e5d65"/><circle cx="22" cy="22" r="7" fill="#172532"/><circle cx="19" cy="19" r="3" fill="#829ea5"/>']
};
function avatar(id){
  const icon=k=>`<svg viewBox="0 0 44 44" aria-hidden="true"><path fill="${art[k][0]}" d="M0 0h44v44H0z"/>${art[k][1]}</svg>`;
  return `<i role="img" aria-label="${names[id]}" class="im-avatar${id==='chat'?' im-mosaic':''}">${id==='chat'?['property','du','man','xu'].map(icon).join(''):icon(id)}</i>`;
}
const escape=text=>String(text??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const norm=text=>text.toLowerCase().replace(/\s/g,'');
const files={
  form:['form','退租回访','七号公寓住户服务中心'],
  sheet:['sheet','七楼电费分摊','物业抄表 · 在线文档'],
  old:['old','退租回访样表','上周 · 只读'],
};
function card(key){
  const [route,title,detail]=files[key];
  return `<button class="im-link" data-route="${route}"><span>${tile('form')} 七号公寓</span><b>${title}</b><small>${detail}</small></button>`;
}
const plan=`<svg viewBox="0 0 260 156" role="img" aria-label="七楼平面图">
  <rect width="260" height="156" fill="#eff7fd"/><g fill="#456176" font-size="12">
  <text x="12" y="20">7F　原七号摄影棚　平面布置图</text>
  <path d="M12 30h236v113H12zM12 117h236M86 30v87M188 30v87" fill="none" stroke="#4b6577" stroke-width="2"/>
  <path d="M37 117v-14h15v14m61 0v-14h15v14m84 0v-14h15v14" fill="#eff7fd" stroke="#819daf"/>
  <g text-anchor="middle"><text x="49" y="77">705</text><text x="137" y="67">706</text>
  <text x="137" y="85">客厅</text><text x="218" y="77">706B</text><text x="130" y="134">公共走道　　 电梯厅</text></g>
  <text transform="translate(176 55) rotate(90)" font-size="10">落地镜</text></g></svg>`;
const summary=m=>m.text || (files[m.file]?'[小程序] '+files[m.file][1]:m.file==='alert'?'[视频]':'[图片]');
const initial={
  property:[
    {by:'property',clock:'17:26',text:'明早七点半交房，钥匙放进门口的盒子。你走线上自助退租就行，不用等我上楼。'},
    {by:'property',clock:'19:57',text:'门禁升级了，你手机上是不是也打不开了？'},
    {by:'me',text:'在车上，没试呢。'},
    {by:'property',text:'点一下远程协助，我帮你重新绑。有隐私的页面不用开，单独展示门禁卡那页也行。'},
    {by:'property',clock:'19:59',text:'好了，我这边挂了。今晚我在一楼前台。'},
    {by:'property',clock:'20:00',text:'706，今晚记得把退租回访填一下，辛苦啦。'},
    {by:'property',file:'form'}
  ],
  chat:[
    {by:'xu',clock:'18:23',text:'七楼这个月电费怎么又多了？我都出差半个月了。'},
    {by:'du',text:'我家水电单上的号跟门牌也对不上。'},
    {by:'property',text:'这层以前是摄影棚，改公寓的时候没换表，账单上写的都是表号。'},
    {by:'gao',clock:'19:49',text:'上回那间空着的，晚上功率还挺大呢。'},
    {by:'man',text:'我刚看了两眼，数怎么还一直变啊？'},
    {by:'property',clock:'19:52',text:'物业自动抄表，隔几秒就刷一次。分摊表我放群置顶了，有问题私聊我。'}
  ]
};

export default function registerMessages(G){
  const s=G.state;
  let refresh,callbackTimer;
  function queueCallback(){
    clearTimeout(callbackTimer);
    const due=s.callbackDueAt;
    if(!due)return;
    callbackTimer=setTimeout(()=>{
      if(s.callbackDueAt!==due)return;
      if(s.callbackRequestedAt||G.callBusy())return G.save({callbackDueAt:null});
      const at=Date.now(),property=(s.imLog?.property||[]).slice(-79);
      property.push({by:'property',at,clock:now(s),topic:'callback',
        text:'刚才没接到？方便的时候回我个视频吧，门禁的事想跟你确认一下。'});
      G.save({callbackDueAt:null,callbackRequestedAt:at,imLog:{...s.imLog,property}});
      refresh?.();
    },Math.max(0,due-Date.now()));
  }
  const beginDial=installCall(G,(duration,frame,kind)=>{
    const at=Date.now(),clock=now(s),log=(s.imLog?.property||[]).slice(-79);
    log.push({by:kind==='outgoing'?'me':'property',clock,at,file:'call',text:kind==='missed'?'未接视频通话':duration?'视频通话　'+duration:'视频通话已取消'});
    // Keep the last successful capture alongside the local call record,
    // independent of how many messages the player sends later.
    const patch=frame?{callFrame:{...frame,pending:false,ended:Math.min(frame.ended||at,at)+1}}:{};
    if(frame&&!s.neighborAlert)Object.assign(patch,{
      neighborAlert:at+250,neighborTime:clock,neighborQuotes:callQuotes(patch.callFrame)
    });
    if(kind==='missed'&&!s.callbackRequestedAt)patch.callbackDueAt=at+1500;
    G.save({...patch,imLog:{...s.imLog,property:log}});
    if(patch.callbackDueAt)queueCallback();
    refresh?.();
    document.dispatchEvent(new Event('property-call-ended'));
  });
  // Older saves have a missed call record but no scheduled follow-up.
  const lastCall=s.imLog?.property?.findLast(m=>m.file==='call'||m.topic==='callback');
  if(s.callbackDueAt===undefined&&!s.callbackRequestedAt&&!s.callWitness&&!s.callAttempted
      &&!s.qrWon&&!s.ticketSeen&&lastCall?.text==='未接视频通话'){
    G.save({callbackDueAt:Date.now()+1500});
  }
  queueCallback();
  function dial(){
    if(s.callbackDueAt){
      clearTimeout(callbackTimer);
      G.save({callbackDueAt:null});
    }
    beginDial();
  }
  const draft=id=>s.imDrafts?.[id]??'';
  const quotes=()=>s.neighborQuotes??callQuotes(s.callFrame);
  const isPoster=key=>key==='home'||key==='room';
  const posterShot=shotId=>s.snapshots?.find(x=>x.poster&&(shotId==null||String(x.id)===String(shotId)));
  document.addEventListener('seats-captured',()=>onCapture(G));
  const available=()=>!!(ticketShot(s)||s.imDmAt||s.neighborAlert||s.neighborSeen);
  const channels=()=>available()?['neighbor','property','chat']:['property','chat'];

  // Delayed replies live in the thread. Leaving the app or reloading can't
  // lose an incoming message or send the same reply a second time.
  function thread(id){
    const log=(s.imLog?.[id]||[]).filter(m=>!isPoster(m.file)||posterShot(m.shotId));
    const entries=[...(initial[id]||[]),...log];
    if(id==='property'&&s.propertyCheck){
      entries.push({by:'property',at:s.propertyCheck,clock:s.propertyCheckTime,text:'门禁修好了。方便回个视频吗？我还在前台。'});
    }
    if(id==='property'&&hasCallRecording(s)){
      entries.push({by:'property',at:s.callFrame.ended,file:'call-frame',text:'[视频通话] 已存到照片'});
    }
    if(id==='neighbor'&&s.imDmAt){
      const start=s.imDmAt,clock=s.imDmClock;
      const note=(delay,text,file)=>entries.push({by:'neighbor',clock,at:start+delay,text,file});
      note(0,'你好，刚在群里看到你问。我是 705 的林野。');
      note(810,s.imDmTopic==='power'?'我上个月也对过水电单，门牌号跟表号是两回事。':'我这边看过去，走廊到你家就没路了。');
      note(1720,'我还留着上周那份样表，里面有张七楼的图，你拿去对对。');
      note(2300,'','old');
    }
    if(id==='neighbor'&&s.neighborAlert){
      entries.push({by:'neighbor',at:s.neighborAlert,clock:s.neighborTime,topic:'heardCall',
        text:quotes().slip?'你到家了？你家那头刚有人喊“手机都收起来”，我隔着墙都听见了。':
          '你到家了？刚才听见你家那边好几个人在说话。'});
      if(s.neighborReplyAt){
        const add=(delay,text,file)=>entries.push({by:'neighbor',at:s.neighborReplyAt+delay,clock:s.neighborReplyTime,text,file});
        add(neighborDelay.sound,'我贴墙听了下，那边好几个人。声音是从你家那面大镜子后头传来的。');
        add(neighborDelay.poster,'以前这层是摄影棚。电梯口有张海报，扫码能看那间屋子，我找找。');
        add(neighborDelay.photo,'[图片] 阿杜 · 电梯口','box');
        entries.push({by:'neighbor',at:s.neighborReplyAt+neighborDelay.question,clock:s.neighborReplyTime,topic:'paperPoster',
          text:'纸箱挡住了……你搬进来那天，管家是不是也塞给你一张这个？'});
      }
    }
    return entries.sort((a,b)=>(a.at||0)-(b.at||0));
  }
  function unread(id,messages){
    return messages.filter(m=>m.by!=='me'&&m.at>(s.imRead?.[id]||0)).length;
  }
  G.incoming=()=>{
    const t=Date.now();
    let last=null;
    for(const id of channels()){
      const read=s.imRead?.[id]||0;
      const m=thread(id).findLast(m=>m.by!=='me'&&m.file!=='call-frame'&&!(m.file==='call'&&s.callWitness)&&m.at>read&&m.at<=t);
      if(!m||last&&m.at<=last.at)continue;
      const prefix=id==='chat'?names[m.by]+'：':'';
      last={id,at:m.at,title:names[id],text:prefix+summary(m)};
    }
    return last;
  };
  G.messageUnread=()=>{
    const t=Date.now();
    return channels().reduce((n,id)=>n+unread(id,thread(id).filter(m=>!m.at||m.at<=t)),0);
  };
  function watch(ids,update){
    let timer;
    function draw(){
      clearTimeout(timer);
      const t=Date.now();
      let next=Infinity;
      const data={};
      for(const id of ids){
        data[id]=thread(id).filter(m=>{
          if(!m.at||m.at<=t)return true;
          next=Math.min(next,m.at);return false;
        });
      }
      update(data,next-t);
      if(next<Infinity)timer=setTimeout(draw,Math.max(1,next-t));
    }
    draw();
    return {draw,stop:()=>clearTimeout(timer)};
  }
  G.register('messages',{title:'消息',render(el){
    el.innerHTML=`<section class="im-inbox"><label class="im-search">${G.icon('search',16)}<input type="search" placeholder="搜索" aria-label="搜索会话"></label><div class="im-list"></div></section>`;
    const field=el.querySelector('input');
    const inbox=watch(['neighbor','property','chat'],sessions=>{
      const q=norm(field.value);
      const items=Object.entries(sessions).map(([id,messages])=>{
        const last=messages.at(-1);
        if(!last)return;
        const key=m=>norm(names[m.by]+summary(m));
        const hit=q&&!norm(names[id]).includes(q);
        const selected=hit?messages.findLast(m=>key(m).includes(q)):last;
        if(!selected)return;
        const text=selected.by==='me'||id!=='chat'?'':names[selected.by]+'：';
        const unsent=!q&&s.imDrafts?.[id]?.trim();
        const count=unread(id,messages);
        const clock=selected.clock||messages.findLast(m=>m.clock)?.clock||now(s);
        return {at:last.at||(id==='property'?2:1),html:`<button class="im-preview" data-route="${id}">
          <span class="im-portrait">${avatar(id)}${count?`<em>${count}</em>`:''}</span>
          <span class="im-info"><span><b>${names[id]}</b><time>${escape(clock)}</time></span>
          <small>${unsent?`<i>[草稿]</i> ${escape(unsent)}`:text+escape(summary(selected))}</small></span></button>`};
      }).filter(Boolean).sort((a,b)=>b.at-a.at);
      el.querySelector('.im-list').innerHTML=items.map(v=>v.html).join('')||'<div class="im-empty">没有匹配的会话</div>';
    });
    field.oninput=inbox.draw;
    refresh=inbox.draw;
    return ()=>{refresh=null;inbox.stop()};
  }});

  function attachment(key,shotId){
    if(files[key])return card(key);
    if(key==='stub'){
      const frame=s.snapshots.find(sh=>sh.id===shotId);
      return frame?`<button class="im-snapshot" data-stub="${frame.id}" aria-label="客厅截图">${snapshotHTML(frame)}</button>`:'';
    }
    if(key==='box')return `<button class="im-snapshot" data-route="group-photo" data-material data-save-box aria-label="阿杜拍的电梯口">${G.poster('chat')}</button>`;
    if(key==='plan')return `<button class="im-snapshot" data-plan>${plan}</button>`;
    if(key==='alert')return `<button class="im-audio" data-route="album-video" data-clip="alert">${G.icon('video')}客厅 · 00:12</button>`;
    if(isPoster(key)){
      const shot=posterShot(shotId);
      return shot?`<button class="im-snapshot" data-photo-open="home" data-shot="${escape(shot.id).replaceAll('"','&quot;')}" aria-label="客厅截图">${snapshotHTML(shot)}</button>`:'';
    }
    if(key==='chat')return `<button class="im-snapshot" data-photo-open="chat">${G.poster('chat')}</button>`;
    return '';
  }
  function openAttachment(e){
    const shot=e.target.closest('[data-stub]');
    if(shot){G.save({still:shot.dataset.stub});G.go('still');return}
    const snap=e.target.closest('[data-photo-open]');
    if(snap){
      const still=snap.dataset.photoOpen==='chat'?'chat':posterShot(snap.dataset.shot)?.id;
      if(still!=null){G.save({still});G.go('still')}
    }
    if(e.target.closest('[data-plan]'))G.dialog('七楼平面图',plan);
  }
  function bubble(id,m){
    if(m.file==='call-frame')return `<div class="im-date">视频通话已存到照片${callStill(s.callFrame)}</div>`;
    if(m.file==='call')return `<div class="im-date"><button class="im-redial">${G.icon('video',17)} ${escape(m.text)}</button></div>`;
    const own=m.by==='me';
    const from=id==='chat'&&!own?`<small>${names[m.by]}</small>`:'';
    return `<div class="bubble${own?' self':''}">${avatar(m.by)}<div>${from}
      ${m.file?attachment(m.file,m.shotId):`<div class="words">${escape(m.text)}</div>`}</div></div>`;
  }
  function send(id,text,file){
    const at=Date.now(),clock=now(s);
    const log=(s.imLog?.[id]||[]).slice(-79);
    const patch={};
    if(file==='stub'){
      const copy=sendCopy(s,id,at,clock);
      if(copy)G.save(copy);
      return;
    }
    if(!file){
      const reply=followPhoto(s,id,text,at,clock);
      if(reply){
        G.save({...reply,imDrafts:{...s.imDrafts,[id]:''}});
        return;
      }
    }
    const outgoing={by:'me',text,file,at,clock};
    if(isPoster(file)){
      const shot=posterShot();
      if(!shot)return;
      outgoing.shotId=shot.id;
    }
    if(!file)patch.imDrafts={...s.imDrafts,[id]:''};
    if(id==='neighbor'&&neighborStage(s,at)==='alert'){
      const replyAt=Math.max(at,s.neighborAlert+1);
      log.push({...outgoing,at:replyAt});
      G.save({...patch,neighborReplyAt:replyAt,neighborReplyTime:clock,imLog:{...s.imLog,[id]:log}});
      return;
    }
    const received=thread(id).filter(m=>m.at<=at);
    const answer=replyFor(id,text,file,s,received);
    const previous=log.findLast(m=>m.by!=='me')?.at||0;
    const delay=file?1370:660+Math.min(860,answer.text.length*32);
    const replyAt=Math.max(previous+480,at+delay);
    log.push(outgoing,{...answer,at:replyAt,clock});
    if(id==='chat'&&!file&&!available()&&(asksAboutNextDoor(text)||asksAboutPower(text))){
      Object.assign(patch,{asked:true,askedAt:clock,imDmAt:replyAt+730,
        imDmClock:clock,imDmTopic:asksAboutPower(text)?'power':'wall'});
    }
    G.save({...patch,imLog:{...s.imLog,[id]:log}});
  }
  function attach(id,done){
    const shot=posterShot();
    const choices=[
      !s.sentTo&&id!=='property'&&ticketShot(s)&&['stub','看家 · 观众席截图',snapshotHTML(ticketShot(s))],
      s.room&&['plan','退租回访 · 七楼平面图',plan],
      s.savedAlert&&['alert','客厅 · 检测到说话声　00:12',G.icon('video',25)],
      s.boxPhoto&&['chat','来自消息 · 11 月 12 日',G.poster('chat')],
      shot&&['home','看家 · 客厅截图',snapshotHTML(shot)]
    ].filter(Boolean);
    if(!choices.length)return G.toast('还没有可发送的照片或视频');
    G.dialog('发送附件',`<div class="im-attachments">${choices.map(([file,name,pic])=>
      `<button class="item" data-im-file="${file}" ${file==='plan'&&id==='neighbor'?'id="send-plan"':''}><span>${pic}</span>${name}</button>`).join('')}</div>`,dialog=>{
      dialog.querySelectorAll('[data-im-file]').forEach(b=>b.onclick=()=>{
        G.close();done('',b.dataset.imFile);
      });
    });
  }
  function conversation(el,id){
    if(id==='property')G.save({propertyRead:true});
    if(id==='neighbor')G.save({neighborSeen:true});
    const group=id==='chat';
    const pin=group?`<button class="im-pin" data-route="sheet">${G.icon('grid',17)}<span>群置顶</span>七楼电费分摊${G.icon('chevron-right',15)}</button>`:'';
    el.innerHTML=`<section class="im-thread">${pin}
      <div class="im-log" role="log" aria-label="聊天记录"></div>
      <div class="im-jump"><button class="im-latest" hidden>↓ 新消息</button></div>
      <form class="im-reply">
        <textarea aria-label="输入消息" placeholder="发消息" enterkeyhint="send" maxlength="300" rows="1"></textarea>
        <button type="button" class="im-plus" aria-label="添加附件" ${id==='neighbor'?'id="share-plan"':''}>${G.icon('plus',19)}</button>
        <button type="submit" class="im-send" ${group?'id="ask-neighbors"':''}>发送</button>
      </form></section>`;
    const $=sel=>el.querySelector(sel),log=$('.im-log'),input=$('textarea'),latest=$('.im-latest');
    const title=document.querySelector('#nav strong');
    const originalTitle=title?.textContent;
    let end=0,opening=true,pinned=true;
    const read=()=>{
      latest.hidden=true;
      if(!opening&&!document.hidden&&end>(s.imRead?.[id]||0))G.save({imRead:{...s.imRead,[id]:end}});
    };
    const bottom=()=>{log.scrollTop=log.scrollHeight;pinned=true;read()};
    const nearEnd=()=>log.scrollHeight-log.scrollTop-log.clientHeight<48;
    function fit(){
      $('.im-send').hidden=!input.value.trim();
      input.style.height='auto';
      input.style.height=Math.min(104,input.scrollHeight)+'px';
    }
    input.value=draft(id);
    if(!input.value&&s.ticketRead&&awaitingDetail(s,id))input.value=ticketNote;
    fit();
    let follow=true,delivered=Date.now();
    const live=watch(group?['chat','neighbor']:[id],(sessions,wait)=>{
      const messages=sessions[id];
      const incoming=messages.findLast(m=>m.by!=='me'&&m.at>delivered);
      if(incoming){delivered=incoming.at;G.cue('message')}
      // A scheduled message may arrive while the player is already here.
      // Offer the reply once, after delivery, without replacing their draft.
      if(id==='neighbor'){
        const alert=!s.neighborReplyAt&&!s.neighborDraftOffered&&messages.find(m=>m.topic==='heardCall');
        const paper=!s.posterDraftOffered&&messages.find(m=>m.topic==='paperPoster');
        if(alert||paper){
          const patch=alert?{neighborDraftOffered:true}:{posterDraftOffered:true};
          if(!input.value&&!messages.some(m=>m.by==='me'&&m.at>(alert||paper).at)){
            const heard=quotes();
            const detail=heard.slip?(heard.claim?'刚才管家在视频里也喊了这句。他说他在一楼。':'刚才管家在视频里也喊了这句。'):'';
            input.value=alert?`我还在车上。${detail}你确定是我家那边？`:
              '有啊，我那张还搁客厅桌上呢。你这张我先发给 CodeZ 试试，看它能不能认出来。';
            patch.imDrafts={...s.imDrafts,neighbor:input.value};
            fit();
          }
          G.save(patch);
        }
      }
      const stick=follow||nearEnd(),pos=log.scrollTop;
      if(title&&!group)title.textContent=wait<1850?'对方正在输入…':originalTitle;
      let clock='';
      const html=messages.map(m=>{
        const stamp=m.clock&&clock!==m.clock?`<div class="im-date">${escape(m.clock)}</div>`:'';
        if(m.clock)clock=m.clock;
        return stamp+bubble(id,m);
      }).join('');
      log.innerHTML=html;
      renderLastLine(G,id,log);
      if(group&&!s.sentTo&&sessions.neighbor.length&&(!s.neighborSeen||unread('neighbor',sessions.neighbor))){
        log.insertAdjacentHTML('beforeend',`<button class="im-direct" data-route="neighbor">${avatar('neighbor')} 林野给你发来一条消息 ${G.icon('chevron-right',14)}</button>`);
      }
      end=messages.at(-1)?.at;
      if(stick)bottom();
      else {log.scrollTop=pos;pinned=false;latest.hidden=false}
      follow=false;
    });
    // The app stack restores its previous scroll offset after render(). Wait
    // for that position before consuming replies delivered while we were away.
    const settle=()=>{
      if(opening)return;
      pinned=nearEnd();
      if(pinned)read();
      else if(end>(s.imRead?.[id]||0))latest.hidden=false;
    };
    const ready=requestAnimationFrame(()=>{opening=false;settle()});
    log.onscroll=settle;
    document.addEventListener('visibilitychange',settle);
    const size=new ResizeObserver(()=>{if(!opening&&pinned)bottom()});
    size.observe(log);
    latest.onclick=bottom;
    log.onclick=e=>{
      if(e.target.closest('.im-redial'))return dial();
      if(e.target.closest('[data-call-frame]'))return G.save({still:'call'});
      openAttachment(e);
    };
    refresh=()=>{follow=true;live.draw()};
    if(id==='property'){
      const call=document.createElement('button');
      call.id='call-property';
      call.setAttribute('aria-label','视频通话');
      call.innerHTML=G.icon('video',23);
      call.onclick=()=>dial();
      document.querySelector('#nav').lastElementChild.replaceWith(call);
      refresh=()=>{follow=true;live.draw()};
    }
    input.oninput=()=>{
      const stick=nearEnd();
      fit();if(stick)bottom();
      G.save({imDrafts:{...s.imDrafts,[id]:input.value}});
    };
    const commit=(text,file)=>{
      send(id,text,file);
      if(!file){input.value='';fit()}
      follow=true;live.draw();
    };
    $('.im-plus').onclick=()=>attach(id,commit);
    const submit=e=>{
      e.preventDefault();
      const text=input.value.trim();
      if(text)commit(text);
    };
    $('.im-reply').onsubmit=submit;
    let shiftEnter=false;
    input.onkeydown=e=>{
      shiftEnter=e.key==='Enter'&&e.shiftKey;
      if(e.key==='Enter'&&!shiftEnter&&!e.isComposing&&e.keyCode!==229)submit(e);
    };
    input.onkeyup=()=>{shiftEnter=false};
    // Mobile keyboards may emit a line-break input without a keydown.
    input.onbeforeinput=e=>{
      if(!shiftEnter&&!e.isComposing&&['insertParagraph','insertLineBreak'].includes(e.inputType))submit(e);
    };
    return ()=>{
      refresh=null;
      live.stop();cancelAnimationFrame(ready);size.disconnect();
      document.removeEventListener('visibilitychange',settle);
    };
  }
  G.register('property',{title:names.property,render:el=>conversation(el,'property')});
  G.register('chat',{title:names.chat+' (28)',share:true,menu:'group',render:el=>conversation(el,'chat')});
  G.register('neighbor',{title:names.neighbor,share:true,render:el=>conversation(el,'neighbor')});

  G.register('group',{title:'聊天信息 (28)',render(el){
    el.innerHTML=`<div class="im-settings">
      <section class="im-people">${['property','me','du','man','xu','gao','neighbor'].map(id=>`<span>${avatar(id)}<small>${names[id].split('　').at(-1)}</small></span>`).join('')}</section>
      <section><div>群名称<small>七号公寓住户群</small></div><div>群公告<small>个人物品请勿堆放在公共区域。</small></div></section>
      ${G.item('history','search','查找聊天记录')}</div>`;
  }});
  let historyQuery='',historyFilter='全部';
  G.register('history',{title:'查找聊天记录',render(el){
    G.save({historySeen:true});
    const items=[
      {by:'property',clock:'今天 19:52',file:'sheet',text:'七楼电费分摊'},
      {by:'property',clock:'12 月 11 日',file:'old',text:'七号公寓退租回访样表'},
      {by:'du',clock:'11 月 12 日',file:'box',text:'电梯口这几个纸箱是谁家的？我推个小车都过不去。麻烦收一下。'},
      {by:'property',clock:'10 月 30 日',text:'电梯年检已经结束，现可正常使用。'}
    ];
    el.innerHTML=`<section class="im-history"><label class="im-search">${G.icon('search',16)}<input placeholder="搜索聊天内容" aria-label="搜索聊天内容" type="search"></label>
      <div class="im-filters">${['全部','图片','文件'].map(f=>`<button data-filter="${f}">${f}</button>`).join('')}</div><div id="matches"></div></section>`;
    const input=el.querySelector('input');
    el.querySelector('#matches').onclick=openAttachment;
    input.value=historyQuery;
    function draw(){
      const q=norm(historyQuery);
      el.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.filter===historyFilter));
      const recent=thread('chat').filter(m=>!m.at||m.at<=Date.now()).reverse();
      // The default view shows shared material. A text search also finds recent messages.
      const rows=[...recent.filter(m=>q||m.file),...items];
      el.querySelector('#matches').innerHTML=rows.filter(m=>{
        const type=files[m.file]?'文件':m.file&&m.file!=='alert'?'图片':'文字';
        return (historyFilter==='全部'||type===historyFilter)&&norm(names[m.by]+(m.clock||'')+summary(m)).includes(q);
      }).map(m=>{
        const thumb=m.file==='box'?`<button id="history-photo" data-route="group-photo" aria-label="查看聊天图片" data-material data-save-box>${G.poster('chat')}</button>`:
          m.file?attachment(m.file,m.shotId):'';
        return `<div class="im-hit">${avatar(m.by)}<div><header>${names[m.by]}<time>${escape(m.clock)}</time></header>
          ${files[m.file]?'':escape(m.text)}${thumb}</div></div>`;
      }).join('')||'<div class="im-empty">无相关聊天记录</div>';
    }
    el.querySelectorAll('[data-filter]').forEach(b=>b.onclick=()=>{historyFilter=b.dataset.filter;draw()});
    input.oninput=()=>{historyQuery=input.value;draw()};
    draw();
  }});
  function saveBox(){
    if(!s.boxPhoto)G.save({boxPhoto:true,boxSeen:true});
    G.close();G.toast('已保存到照片');
    const saved=document.querySelector('#im-save-photo');
    if(saved)saved.innerHTML=G.icon('image',19)+' 在照片中查看';
  }
  G.register('group-photo',{title:'11 月 12 日',menu:'save-box',render(el){
    if(!s.boxSeen)G.save({boxSeen:true});
    el.innerHTML=`<div class="im-photo" data-material data-save-box>${G.poster('chat')}</div>
      <div class="im-photo-footer"><span>${avatar('du')}阿杜</span>
      <button id="im-save-photo">${s.boxPhoto?G.icon('image',19)+' 在照片中查看':G.icon('download',19)+' 保存'}</button></div>`;
    el.querySelector('#im-save-photo').onclick=()=>{
      if(!s.boxPhoto)return saveBox();
      G.save({still:'chat'});
      G.go('still');
    };
    el.querySelector('.im-photo').onclick=()=>el.querySelector('.im-photo-footer').toggleAttribute('hidden');
  }});
  G.saveBox=()=>G.dialog('图片',`<button class="item" id="save-box">${G.icon('download')} 保存到照片</button>
    <button class="item" data-sys="close">取消</button>`,d=>d.querySelector('#save-box').onclick=saveBox);
}
