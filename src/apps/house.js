import {canPost,receipt,venueName} from '../story/events.js';
import {curtainUp,canRaise,glare,seesGlass,brightProjection,ticketShot} from '../story/audience.js';

// A ticket holder sees the staged version, until the tenant can speak freely.
export function registerHouse(G){
  G.register('receipt',{title:'现场动态',share:true,render(el){
    const s=G.state,$=sel=>el.querySelector(sel);
    if(!s.applause||!s.ticketSeen){el.innerHTML='<p class="pad">今晚还没有演出动态。</p>';return}
    if(!s.receiptSeen)G.save({receiptSeen:true});
    let echoTimer;
    function render(){
      clearTimeout(echoTimer);
      const ready=canPost(s);
      el.innerHTML=`<div class="pad flow house">
        <header class="housebill"><small>${venueName}　/　七楼 · 706B</small>
          <h2>隔壁今晚有人住</h2>
          <p>${s.applauseAt||'刚刚'}　对讲收音　“我看见你们了。”</p>
          <hr>
          <b>本场追加项目</b>
          ${receipt.map(([time,name,price])=>`<div class="row between"><small>${time}</small><span>${name}</span><b>¥${price}</b></div>`).join('')}
        </header>
        <article class="room-talk">
          <header class="row between"><b>观众席</b><small>12 人在场</small></header>
          <div class="audience-log"></div>

        </article>
        <section class="card flow tenant">
          ${s.posted?`<b>我的评价 · 已发布</b><p id="statement"></p>`:
          `<b>写评价</b><p class="meta">本场评价将同步至现场字幕。</p>
           <textarea id="comment" maxlength="140" rows="2" placeholder="写下你的亲身经历…" aria-label="评价草稿"></textarea>
           <small class="meta">草稿仅自己可见</small><p class="mirrored" aria-live="polite"></p>`}
          <div class="row proof-pair">
            ${s.savedPhoto?G.item('album-live','image','实况合照'):'<span>未附合照</span>'}
            ${s.savedClip?G.item('archive','video','客厅录像'):'<span>未附录像</span>'}
          </div>
          ${s.savedPhoto&&s.savedClip?G.item('compare','grid',s.synced?'已附影像对照':'两段影像尚未同步'):''}

          ${!s.posted&&ready?'<button class="btn" id="publish">发布评价</button>':''}
          ${!ready?'<p class="meta">要让他们相信我，得拿出同一秒、从两边拍到的画面。</p>'+G.item('review','image','昨天的两星评价'):''}
        </section>
        <div class="after-post flow"></div>
      </div>`;
      function line(who,text){
        const row=document.createElement('p'),name=document.createElement('b');
        name.textContent=who;
        row.append(name,text);$('.audience-log').append(row);
      }
      const watched=s.stageLog||[];
      const first=watched.find(e=>e.key==='alarm');
      if(first)line('后排',first.line);
      const last=watched.find(e=>e.key==='route')||watched.filter(e=>!['alarm','clock'].includes(e.key)).at(-1);
      if(last)line('右侧',last.line);
      line('06 座','你们怎么还在鼓掌？他刚才一直盯着我这边。');
      if(watched.some(e=>e.key==='clock'))line('左侧','昨晚那张合照里有我。别往外传。');
      if(s.projected){
        line('前排',brightProjection(s)?'白得晃眼。现在坐最后一排都看得清票上的字了。':'右边停在一帧上了。');
        line('小马',curtainUp(s)?'号一样。可你这张写的是退租。你等我一下。':'页面不跟着手机走了。');
      }else if(s.castOff){
        line('前排','右边那块屏怎么黑了？');
        line('小马','我这里也停在 '+s.castEndedAt+' 了。左边还能看到他家。');
      }else{
        line('小马','客厅里没人，右边那块屏怎么还在动？');
        line('前排','刚才白底那页一闪，我都能看清旁边人的脸。');
      }
      const out=$('.mirrored');
      const input=$('#comment');
      const statement='我是 706 的租客。我没签过演出合同。昨晚这两段录像拍的是同一秒。';
      if(input){
        input.value=s.reviewDraft||'';
        const reflect=()=>{
          if(s.castOff||s.posted||!input.isConnected)return;
          const text=Array.from(input.value.trim()).slice(0,24).join('');
          if(!text&&!s.echoSeen)return;
          out.textContent=text?'小马　「'+text+'」？奇怪。右边投影上有这句，我这里没刷出来。':'小马　怎么又删了？投影上也没了。';
          if(!s.echoSeen)G.save({echoSeen:true});
          if(out.getBoundingClientRect().bottom>el.getBoundingClientRect().bottom)out.scrollIntoView({block:'nearest'});
        };
        input.oninput=e=>{
          clearTimeout(echoTimer);
          if(e.isComposing)return;
          G.save({reviewDraft:input.value});
          if(!s.castOff)echoTimer=setTimeout(reflect,750);
        };
        if(s.echoSeen)reflect();
      }else $('#statement').textContent=s.statement||statement;
      const publish=$('#publish');
      if(publish)publish.onclick=()=>{
        const note=input.value.trim();
        const words=note?note+'\n'+statement:statement;
        G.dialog('发布评价',`<p id="preview-text"></p><small class="meta">附实况合照和录像对照 · 仅在游戏中发布</small>
          <button class="btn" id="confirm-publish">发布</button>`,d=>{
          d.querySelector('#preview-text').textContent=words;
          d.querySelector('#confirm-publish').onclick=()=>{
            G.close();
            G.save({posted:true,statement:words,reviewDraft:'',postedWhileLive:!s.castOff});
            render();el.scrollTop=el.scrollHeight;
          };
        });
      };
      if(s.posted){
        const next=$('.after-post');
        next.innerHTML=`<section class="program-copy">
          <div class="row between"><b>现场字幕</b><small>主办方标注</small></div>
          <p>第三幕　否认</p><blockquote id="verbatim"></blockquote>
          <small>本段含即兴互动　·　住户已授权</small>
          <button id="release-record">查看授权记录 ${G.icon('chevron-right',15)}</button>
        </section>
        <section class="card flow" id="house-answer">
        <small class="meta">小马 · 回复了你的评价</small>
        ${curtainUp(s)||ticketShot(s)?'<p>昨晚散场，他们给我补了张票。刚看到背面印的时间。</p><p>我没换座。昨天我发的合影原图里，紧挨着黄毛线帽左边的就是我。</p>':
          !s.castOff?'<p>你换应用，右边那块屏也跟着换。你现在看的这条消息，我这里也有两份。</p>':
          '<p>上个月看这场，那个女孩子也说自己没签过。我当时还笑了。</p><p>可你这句话为什么在我这儿叫「第三幕」？</p>'}
        ${s.castOff&&!curtainUp(s)&&!ticketShot(s)?'<p>票背面有个授权号。我想跟你们公寓的结算原单对一下。能把那一页留在右边吗？</p>':''}
        </section>`;
        $('#verbatim').textContent=s.statement||statement;
        $('#release-record').onclick=()=>{
          G.save({releaseSeen:true});
          G.dialog('场次授权记录',`<div class="permit flow">
            <small>半岸文化传媒有限公司　·　706B</small>
            <h3>住户出镜许可</h3>
            <p>12 月 18 日　19:59　本人到场</p>
            <p>签验凭证　QH-1218-0706</p>
            <p>来源　七号公寓 / 自助退租</p>
            <hr class="rule"><small>授权范围包括室内影像、现场收音及移动设备画面。凭证由场地方提供。</small>
          </div>`);
        };
        if(!s.replySeen)G.save({replySeen:true});
      }
    }
    function stopCasting(){
      render();
      if(s.posted)el.scrollTop=el.scrollHeight;
    }
    render();
    if(s.posted)el.scrollTop=el.scrollHeight;
    document.addEventListener('display-change',stopCasting);
    document.addEventListener('cast-ended',stopCasting);
    return ()=>{clearTimeout(echoTimer);document.removeEventListener('display-change',stopCasting);document.removeEventListener('cast-ended',stopCasting)};
  }});
}

// A document can light the seats without persuading anyone to raise a ticket.
export function finalView(G,room,el,pose){
  const s=G.state;
  const lit=brightProjection(s),visible=canRaise(s);
  room.classList.toggle('house-lit',visible);
  room.classList.toggle('house-spill',lit&&!glare(s)&&!visible);
  room.classList.toggle('house-dim',lit&&glare(s));
  el.replaceChildren();
  if(!lit||!s.posted)return false;
  const framed=seesGlass(pose);
  if(visible&&framed&&!s.seatsSeen)G.save({seatsSeen:true});
  const note=!framed?'云台还对着茶几，镜子没拍全。':
    glare(s)?s.interruptedLight&&!s.accessRevoked?'开关又自己跳了回去。玻璃里只剩下我家的倒影。':'玻璃上还映着我家的落地灯。':
    !visible?curtainUp(s)?'有人站起来了。':'右边那片白光照出了两排人。有个人在摇头。':
    ticketShot(s)?'小马在现场动态里说过，他坐在哪儿来着？':'好几个人把票举在玻璃前。字太小了。';
  el.innerHTML='<p class="meta seat-whisper">'+note+'</p>';
  return visible&&framed;
}
