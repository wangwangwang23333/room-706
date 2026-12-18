import {questions,nextQuestion,previousQuestion,TIME} from '../story/events.js';
import {recordings,recordedAt,hasCallRecording} from '../story/recordings.js';

const number='QH-1218-0706';
const residentSteps=[1,2,3,4,6,7,8];
function plan(old=false){
  return `<div class="plan-paper" data-material><div class="row between"><b>7F</b><small>原七号摄影棚　平面布置图</small></div>
    <div class="floorplan">
      <div class="unit-705">705</div>
      <div class="unit-706">706 <small>客厅</small><span>落地镜</span></div>
      ${old?'<div class="unit-old">设备墙</div>':'<div class="unit-b">706B</div>'}
      <div class="corridor">公共走道　　电梯厅</div>
    </div></div>`;
}

function originals(){
  return `<div class="row between"><h3>用电分摊依据</h3><small class="meta">原始记录</small></div>
    <dl class="survey-details">
      <dt>关联工单</dt><dd>${number}</dd>
      <dt>户内设备</dt><dd>客厅照明 · 安防</dd>
      <dt>用电账户</dt><dd>706 · 待结清</dd>
    </dl>
    ${plan()}
    <button class="survey-file" data-route="sheet"><span>七楼电费分摊</span><small>住户群文件　›</small></button>`;
}

function materials(s){
  return [
    s.rideProof&&{id:'ride',type:'image',label:'行程分享卡 · '+s.rideProof.destination,detail:'19:18 上车　'+s.rideProof.time+' 仍在行程中'},
    hasCallRecording(s)&&{id:'call',type:'video',label:'管家视频通话',detail:'今天　·　通话片段'},
    ...recordings(s).map(c=>({id:c.id,type:'video',label:c.id==='alert'?'客厅 · 检测到说话声':'客厅 · 录像',detail:recordedAt(c)+'　00:12'})),
    {id:'traffic',type:'image',label:'内环高架',detail:'照片'},
    ...(s.snapshots||[]).map(shot=>({id:shot.id,type:'image',label:'看家 · 客厅截图',detail:shot.minute})),
    s.boxPhoto&&{id:'chat',type:'image',label:'来自消息',detail:'照片'}
  ].filter(Boolean);
}

export default function registerInquiry(G){
  const s=G.state;
  G.register('form',{title:'退租回访',share:true,render(el){
    const $=sel=>el.querySelector(sel);
    const bind=(sel,fn)=>{const b=$(sel);if(b)b.onclick=fn};
    const proofLabel=item=>`${G.icon(item.type,19)}<span><b>${item.label}</b><small>${item.detail}</small></span>`;
    const heading=`<div class="survey-head"><small>七号公寓　/　住户服务</small>
      <h2>自助退租申请</h2><span>12 月 18 日　${TIME.form}　·　${number}</span></div>`;
    const footer='<small class="survey-footer">七号公寓物业服务中心</small>';
    const planLink=()=>s.room?'<button class="action" id="show-plan">查看用电分摊依据</button>':'';

    function receipt(){
      G.save({viewRecord:false});
      el.innerHTML=`<div class="pad flow survey">${heading}
        <section class="card flow survey-receipt">
          <div class="meta">申请回执</div>
          <h3>暂不符合自助退租条件</h3>
          <p>19:59 本人已到场，现场交接尚未结束</p>
          <dl class="survey-details"><dt>房源</dt><dd>七号公寓 706</dd><dt>回执编号</dt><dd>${number}</dd>
            ${s.room?'<dt>记录异议</dt><dd>已受理，待人工复核</dd>':''}</dl>
          <button class="btn" id="see-record">查看记录</button>
          ${planLink()}
        </section>${footer}</div>`;
      bind('#see-record',()=>openForm(8));
      bind('#show-plan',revealPlan);
      el.scrollTop=0;
    }
    function choose(i){
      const n=s.question;
      if(s.submitted||n===5)return;
      G.save({answers:{...s.answers,[n]:i}});
      if(n===8){G.save({submitted:true});receipt();return}
      show(nextQuestion(n));
    }
    function files(){
      const items=materials(s);
      G.dialog('最近项目',`<p class="meta">照片和视频各限一份，同类文件会替换原件。</p>${items.map(item=>
        `<button class="item" data-proof="${item.id}" ${item.id==='alert'?'id="attach"':''}>${proofLabel(item)}
        ${s.formProof?.[item.type]===item.id?G.icon('check',17):''}</button>`).join('')}`,d=>{
        d.querySelectorAll('[data-proof]').forEach(b=>b.onclick=()=>{
          const item=items.find(i=>i.id===b.dataset.proof);
          G.save({formProof:{...s.formProof,[item.type]:item.id}});
          G.close();renderStep();
        });
      });
    }
    function verify(){
      const {image,video}=s.formProof||{};
      const fail=message=>{$('#proof-error').textContent=message};
      if(image!=='ride'||!s.rideProof)return fail('照片无法证明签验时本人所在的位置。请提供带起止时间的出行凭证。');
      if(!(video==='call'&&hasCallRecording(s))&&!(video==='alert'&&s.savedAlert))return fail('该录像无法核实本次交接期间的室内人声，请核对录像日期和时间。');
      G.save({room:true,attached:true,formDispute:false});
      revealPlan();
    }
    function revealPlan(){
      if(s.submitted&&!s.viewRecord)openForm(5);
      else show(5);
      el.scrollTop=$('.survey-status').offsetTop-12;
    }
    function siteCopy(){
      if(s.room)return `<p class="survey-status">记录异议已受理　·　待人工复核</p>${originals()}`;
      const selected=materials(s).filter(item=>s.formProof?.[item.type]===item.id);
      return `<div class="row between"><h3>${questions[4][0]}</h3><small class="meta">物业联</small></div>
        <dl class="survey-details">
          <dt>房源</dt><dd>七号公寓 706</dd>
          <dt>签验时间</dt><dd>今天　19:59</dd>
          <dt>现场记录</dt><dd>706 本人到场</dd>
          <dt>交接状态</dt><dd>办理中</dd>
        </dl>
        ${!s.formDispute?'<button id="dispute" class="action">对记录有异议</button>':`
          <div class="survey-dispute"><b>并非本人到场</b>
            <p>请附上照片和录像，说明您当时在哪里，以及房间内的实际情况。</p>
          </div>
          ${selected.map(item=>`<div class="survey-attachment">${proofLabel(item)}
            <button data-remove="${item.type}" aria-label="移除${item.label}">${G.icon('x',17)}</button></div>`).join('')}
          <button id="files" class="btn plain">${G.icon('clip',17)} 从相册添加</button>
          <p id="proof-error" role="alert"></p>
          <button id="send-objection" class="btn" ${selected.length===2?'':'disabled'}>提交异议</button>`}`;
    }

    // All eight items share a work order. The progress track can revisit any
    // position already passed, including the non-editable property copy.
    function furthest(){
      if(s.submitted)return 8;
      const pending=residentSteps.find(n=>s.answers[n]===undefined);
      return Math.max(pending??8,s.question,s.room?6:1);
    }
    function show(n){
      const target=Math.max(1,Math.min(furthest(),n));
      G.save({question:target});
      renderStep();el.scrollTop=0;
    }
    function renderStep(){
      const n=s.question,q=questions[n-1],choice=s.answers[n],progress=$('#form-progress');
      progress.value=n;
      progress.style.setProperty('--completion',n/8*100+'%');
      progress.setAttribute('aria-valuetext','第 '+n+' 项，共 8 项');
      $('.survey-progress small').textContent=n+' / 8';
      const normal=n===5?'':`<h3>${q[0]}</h3>
        ${s.submitted?`<div class="survey-readonly">${q[choice+1]||'未填写'}</div>`:
          q.slice(1).map((text,i)=>`<button class="choice ${i===choice?'chosen':''}" data-choice="${i}">${text}</button>`).join('')}`;
      $('.survey-body').innerHTML=`${n===5?siteCopy():normal}
        <div class="row between survey-nav">
          ${n>1?'<button class="action" id="form-prev">上一题</button>':'<span></span>'}
          ${n===5||s.submitted&&n<8?'<button class="action" id="form-next">下一题</button>':''}
          ${s.submitted?'<button class="action" id="form-receipt">返回回执</button>':''}
        </div>${n!==5?planLink():''}`;
      el.querySelectorAll('[data-choice]').forEach(b=>b.onclick=()=>choose(+b.dataset.choice));
      el.querySelectorAll('[data-remove]').forEach(b=>b.onclick=()=>{
        const proof={...s.formProof};
        delete proof[b.dataset.remove];
        G.save({formProof:proof});renderStep();
      });
      bind('#form-prev',()=>show(previousQuestion(n)));
      bind('#form-next',()=>show(nextQuestion(n)));
      bind('#form-receipt',receipt);
      bind('#show-plan',revealPlan);
      bind('#dispute',()=>{G.save({formDispute:true});renderStep()});
      bind('#files',files);
      bind('#send-objection',verify);
    }
    function openForm(n){
      G.save({viewRecord:!!s.submitted,question:n});
      el.innerHTML=`<div class="pad flow survey">${heading}
        <section class="card">
          ${s.submitted?'<small class="meta">申请记录　·　已提交</small>':''}
          <div class="row survey-progress">
            <input type="range" min="0" max="8" step="1" id="form-progress" aria-label="申请进度">
            <small class="meta"></small>
          </div>
          <div class="survey-body flow"></div>
        </section>${footer}</div>`;
      const progress=$('#form-progress');
      progress.oninput=()=>show(+progress.value);
      renderStep();el.scrollTop=0;
    }
    G.onBack(()=>{
      if(s.submitted&&s.viewRecord){receipt();return true}
      return false;
    });
    if(s.submitted&&!s.viewRecord)receipt();
    else openForm(s.question);
  }});
  G.register('old',{title:'回访样表 · 上周',share:true,render(el){
    G.save({oldSeen:true});
    el.innerHTML=`<div class="pad flow survey"><div class="card flow"><div class="meta">七号公寓　·　物业群文件　·　只读</div>
      <h3>退租回访样表</h3><p>住户联　/　七楼用电分摊范围</p>${plan(true)}</div></div>`;
  }});
}
