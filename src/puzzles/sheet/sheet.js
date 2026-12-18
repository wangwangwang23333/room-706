import {meterSetup,meters,readMeter} from './sheet-model.js';

import {reconcile} from './reconcile.js';
import {registerBill} from './bill.js';

const delta=n=>(n>0?'+':'')+n;
const reading=e=>`<td class="${e.delta>0?'increase':'decrease'}">${delta(e.delta)}</td>`;
export default function registerSheet(G){
  registerBill(G);
  G.register('sheet',{title:'七楼电费分摊',share:true,render(el){
    const s=G.state;
    G.save({...meterSetup(s),meterSeen:true});
    const $=sel=>el.querySelector(sel);
    el.innerHTML=`<section class="power-book">
      <header>${G.icon('grid',18)}<b>七号公寓</b><span>物业抄表系统 · 只读</span></header>
      <div class="power-meta">7F　智能电表 <time></time></div>
      <div class="power-data"></div>
      <div class="power-tabs"><button data-tab="live">实时功率</button><button data-tab="log">变动明细</button>
        <button id="verify-meter">${s.sheetWon?'我的账单':'核对户表'}</button></div>
    </section>`;
    let tab='live',selected='',sorted=false,previous='';
    const ledger=$('.power-book');
    function update(trip){
      if(ledger.hidden)return;
      const rows=meters.map(id=>readMeter(id,s,trip.elapsed));
      $('.power-meta time').textContent=trip.liveTime+' 更新';
      for(const b of el.querySelectorAll('[data-tab]'))b.setAttribute('aria-pressed',String(tab===b.dataset.tab));
      if(sorted)rows.sort((a,b)=>b.power-a.power);
      const events=rows.filter(r=>!selected||r.id===selected).flatMap(r=>r.events.map(e=>({...e,id:r.id}))).sort((a,b)=>b.second-a.second||(b.seq||0)-(a.seq||0));
      const body=tab==='live'?`<table><thead><tr><th>表号</th><th><button data-sort>当前 W ${sorted?'↓':'⇅'}</button></th><th>变化 W</th><th>变动时间</th></tr></thead>
        <tbody>${rows.map(({id,power,events:[last]})=>`<tr data-meter="${id}"><td><button>${id}</button></td><td>${power}</td>${reading(last)}<td>${last.stamp}</td></tr>`).join('')}</tbody></table>`:
        `<div class="power-filter"><button data-all>${selected?'‹ 全部电表':'全部电表'}</button>${selected?'表号 '+selected:''}</div>
        <table><thead><tr><th>变动时间</th><th>表号</th><th>变化 W</th><th>摘要</th></tr></thead>
        <tbody>${events.map(e=>`<tr data-meter="${e.id}"><td>${e.stamp}</td><td><button>${e.id}</button></td>${reading(e)}<td>${e.note||(e.delta>0?'设备启用':'设备停用')}</td></tr>`).join('')}</tbody></table>`;
      if(body!==previous){$('.power-data').innerHTML=body;previous=body}
    }
    function bill(){
      if(!s.room)return G.dialog('七号公寓 · 706',`<p>已核对表号 ${s.meterId}。</p><p>现场交接中，本期账单已并入退租回访。</p>${G.item('form','form','查看交接记录')}`);
      G.go('bill');
    }
    function leaveCheck(){
      $('.meter-check')?.remove();
      ledger.hidden=false;
      update(G.trip);
    }
    function verify(){
      if(s.sheetWon)return bill();
      ledger.hidden=true;
      reconcile(G,el,leaveCheck,()=>{
        $('#verify-meter').textContent='我的账单';
        bill();
      });
    }
    function show(next,id=''){
      tab=next;selected=id;update(G.trip);$('.power-data').scrollTop=0;
    }
    ledger.onclick=e=>{
      const b=e.target.closest('button');
      if(b?.id==='verify-meter')return verify();
      if(b?.dataset.tab)return show(b.dataset.tab);
      if(b?.hasAttribute('data-all'))return show('log');
      if(b?.hasAttribute('data-sort')){sorted=!sorted;return update(G.trip)}
      const row=e.target.closest('[data-meter]');
      if(row)show('log',row.dataset.meter);
    };
    G.onBack(()=>{if(ledger.hidden){leaveCheck();return true}if(tab==='live')return false;show('live');return true});
    return G.followTrip(update);
  }});
}
