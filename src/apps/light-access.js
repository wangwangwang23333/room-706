import {watts,nightWatts,lampPower} from '../puzzles/sheet/sheet-model.js';
import {warning} from '../story/interference.js';

export function lightHistory(G,refresh){
  const s=G.state;
  function manage(){
    G.dialog('共享管理',`<div class="flow">
      <div class="row between">我<small>所有者</small></div>
      ${s.accessRevoked?'<p class="meta">当前没有其他成员。</p>':
      '<div><div class="row between"><b>七号公寓 · 前台</b><small>仅开关</small></div><p class="meta">19:59 通过门禁报修获得临时权限。仅同步开关状态，无法修改亮度。明早交房后失效。</p></div><button id="lamp-revoke" class="btn danger">移除共享成员</button>'}</div>`,d=>{
      const remove=d.querySelector('#lamp-revoke');
      if(remove)remove.onclick=()=>G.dialog('移除七号公寓 · 前台？',`<p>对方将无法开关客厅主灯。其他设备和屏幕共享不受影响。</p>
        <button class="btn danger" id="confirm-revoke">移除</button><button class="action" data-sys="close">取消</button>`,box=>{
        box.querySelector('#confirm-revoke').onclick=()=>{
          G.save({accessRevoked:true,...warning(s,G.trip.clock,Date.now())});
          G.close();refresh();G.toast('已移除共享成员');
        };
      });
    });
  }
  G.dialog('客厅主灯',`<div id="light-log" class="flow">
    <label class="row between">开灯默认亮度
      <select id="power-on" aria-label="开灯默认亮度">
        <option value="normal">日常 · ${watts} W</option>
        <option value="night">夜灯 · ${nightWatts} W</option>
      </select></label>
    <p class="meta">下次开灯生效，墙壁开关和远程开关通用。</p>
    <button class="item" id="lamp-members">${G.icon('lock',21)}<span>共享管理<small>${s.accessRevoked?'仅自己':'1 位临时成员'}</small></span>${G.icon('chevron-right',17)}</button>
    <b>设备记录</b>
    ${s.lampLog?.slice().reverse().map(e=>`<p class="row between"><time>${e.stamp}</time><span>${e.by==='desk'?'公寓前台':'我的手机'} · ${e.lit?'开灯':'关灯'}　${lampPower(e.night)} W</span></p>`).join('')||'<small>今天还没有开关记录</small>'}
    <p class="row between meta"><time>19:59:00</time><span>门禁报修 · 临时共享</span></p></div>`,d=>{
      const mode=d.querySelector('#power-on');
      mode.value=s.nightDefault?'night':'normal';
      mode.onchange=()=>{
        G.save({nightDefault:mode.value==='night'});
        refresh();
        G.toast('下次开灯使用'+(s.nightDefault?'夜灯':'日常')+'亮度');
      };
      d.querySelector('#lamp-members').onclick=manage;
  });
}
