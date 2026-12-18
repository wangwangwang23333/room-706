import {meters,readMeter,verifyMeterPair} from './sheet-model.js';

// Keep the ledger still while selecting. Reopening takes a fresh sample.
export function reconcile(G,el,onClose,onMatched){
  const rows=meters.flatMap(id=>readMeter(id,G.state,G.trip.elapsed).events.map(e=>({...e,id})))
    .sort((a,b)=>b.second-a.second||(b.seq||0)-(a.seq||0));
  const section=document.createElement('section');
  section.className='power-book meter-check';
  section.innerHTML=`
    <header><b>核对户表</b><span>${G.trip.liveTime} 读数</span></header>
    <div class="check-intro">
      <p>选取同一台家用设备的两次变动，分别对应一次开和一次关。</p>
      <select aria-label="筛选电表"><option value="">全部电表</option>${meters.map(id=>`<option value="${id}">${id}</option>`).join('')}</select>
    </div>
    <div class="power-data">
      <table><thead><tr><th></th><th>变动时间</th><th>表号</th><th>变化 W</th></tr></thead>
      <tbody>${rows.map((r,i)=>`<tr data-meter="${r.id}" data-index="${i}" ${r.seq?'data-seq="'+r.seq+'"':''}>
        <td><input type="checkbox" aria-label="${r.stamp} 电表 ${r.id} ${r.delta>0?'增加':'减少'} ${Math.abs(r.delta)} W"></td>
        <td>${r.stamp}</td><td>${r.id}</td>
        <td class="${r.delta>0?'increase':'decrease'}">${r.delta>0?'+':''}${r.delta}</td>
      </tr>`).join('')}</tbody></table>
    </div>
    <p role="status"></p>
    <div class="power-tabs"><button id="cancel-check">返回</button><button id="check-meter" disabled>核对</button></div>`;
  el.append(section);
  const $=sel=>section.querySelector(sel);
  const selected=new Set();
  const output=$('[role=status]'),submit=$('#check-meter');
  function update(){
    output.classList.remove('mismatch');
    output.textContent='已选 '+selected.size+' / 2'+(selected.size?'　'+[...selected].map(i=>rows[i].id+' '+(rows[i].delta>0?'+':'')+rows[i].delta+' W').join('，'):'');
    submit.disabled=selected.size!==2;
  }
  function error(msg){
    output.classList.add('mismatch');
    output.textContent=msg;
  }
  update();
  $('select').onchange=e=>{
    const id=e.target.value;
    for(const row of section.querySelectorAll('[data-meter]'))row.hidden=!!id&&row.dataset.meter!==id;
    $('.power-data').scrollTop=0;
  };
  $('tbody').onclick=e=>{
    const row=e.target.closest('[data-index]');
    if(!row)return;
    const i=Number(row.dataset.index),box=row.querySelector('input');
    if(!selected.has(i)&&selected.size===2){
      box.checked=false;
      return error('已选满两条，请先取消一条。');
    }
    if(selected.has(i))selected.delete(i);
    else selected.add(i);
    box.checked=selected.has(i);
    update();
  };
  $('#cancel-check').onclick=onClose;
  submit.onclick=()=>{
    const pair=[...selected].map(i=>rows[i]);
    const result=verifyMeterPair(pair,G.state);
    if(result==='pending')return error('本户设备还没有完整的开关记录。');
    if(result==='unmatched')return error('所选明细与本户设备记录不符。');
    G.save({sheetWon:true,sheetWonAt:G.trip.clock});
    onClose();
    onMatched();
  };
}
