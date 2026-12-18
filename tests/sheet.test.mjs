import test from 'node:test';
import assert from 'node:assert/strict';
import {meterSetup,meters,readMeter,toggleLamp,verifyMeter,verifyMeterPair,watts} from '../src/puzzles/sheet/sheet-model.js';
import {tripAt} from '../src/story/trip.js';
import {TIME} from '../src/story/events.js';

const flip=(state,travelSeconds)=>({...state,...toggleLamp(state,tripAt({travelSeconds}))});
const matched=state=>meters.filter(id=>verifyMeter(id,state)==='matched');

// Compare only the timestamp and power change the resident can see in the table.
function candidates(state,elapsed) {
  return meters.filter(id=>{
    const {events}=readMeter(id,state,elapsed);
    return state.lampLog.every(({stamp,lit})=>
      events.some(e=>e.stamp===stamp && e.delta===(lit?18:-18)));
  });
}

test('每块电表都有机会被分配，读档后保持同一表号',()=>{
  assert.equal(new Set(meters).size,meters.length);
  for(const [i,id] of meters.entries()){
    const s=meterSetup({},()=>i/meters.length);
    assert.equal(s.meterId,id);
    assert.deepEqual(meterSetup(JSON.parse(JSON.stringify(s)),()=>assert.fail('读档不应重新分配')),{});
  }
  assert.equal(meterSetup({meterId:'invalid'},()=>.99999).meterId,meters.at(-1));
});

test('没有开关记录或者只有一个方向时，猜中表号也不能通过',()=>{
  for(const lampOn of [true,false]){
    const s={meterId:meters[0],lampOn};
    const once=flip(s,3.4);
    for(const id of meters){
      assert.equal(verifyMeter(id,s),'pending');
      assert.equal(verifyMeter(id,once),'pending');
    }
    assert.equal(verifyMeter('',once),'unmatched');
    assert.equal(verifyMeter('706',flip(once,18)),'unmatched');
  }
});

test('先开再关、先关再开都能核验，设备记录和实时读数同向变化 18W',()=>{
  assert.equal(watts,18);
  for(const meterId of meters)for(const lampOn of [false,true]){
    const s={meterId,lampOn};
    const once=flip(s,3.4),twice=flip(once,17.8);
    const baseline=readMeter(meterId,s,0).power;
    const delta=lampOn?-18:18;
    assert.equal(readMeter(meterId,once,4).power,baseline+delta);
    const {power,events}=readMeter(meterId,twice,18);
    assert.equal(power,baseline);
    assert.deepEqual(events.slice(0,2).map(e=>[e.stamp,e.delta]),[['20:07:05',-delta],['20:06:51',delta]]);
    assert.deepEqual(matched(twice),[meterId]);
  }
});

test('干扰表会跟随单次变化，两次反向变化后可从可见明细筛出唯一表号',()=>{
  for(const meterId of meters)for(const lampOn of [false,true]){
    const once=flip({meterId,lampOn},3.4),twice=flip(once,17.8);
    const possible=candidates(once,4);
    assert.ok(possible.includes(meterId));
    assert.ok(possible.length>1);
    for(const id of possible)if(id!==meterId)assert.equal(verifyMeter(id,twice),'unmatched');
    assert.deepEqual(candidates(twice,18),[meterId]);
  }
});

test('19:59 批量代付含多块表，单凭工单时间不能确认户表',()=>{
  for(const meterId of meters){
    const state={meterId};
    const batch=meters.filter(id=>readMeter(id,state,8).events.some(e=>
      e.stamp===TIME.order+':00' && e.note==='代付启动'));
    assert.ok(batch.includes(meterId));
    assert.ok(batch.length>1 && batch.length<meters.length);
    for(const id of batch)assert.equal(verifyMeter(id,state),'pending');
  }
});

test('两次开关都与其他住户的周期负载撞秒时，明细仍只有一个解',()=>{
  // 7441 的周期负载在第 25 秒上升、第 37 秒下降。
  for(const meterId of meters){
    const s=flip(flip({meterId},25.1),37.3);
    assert.deepEqual(candidates(s,39),[meterId]);
    assert.deepEqual(matched(s),[meterId]);
  }
});

test('先操作客厅主灯再打开分摊表，仍能从实时记录核对',()=>{
  const before=flip(flip({},5),12);
  assert.equal(verifyMeter(meters[0],before),'unmatched');
  const s={...before,...meterSetup(before,()=>.5)};
  assert.deepEqual(matched(s),[s.meterId]);
  assert.deepEqual(candidates(s,20),[s.meterId]);
});

test('同一秒内连按两次按发生顺序倒排，更多操作后仍能核验',()=>{
  const meterId=meters.at(-1);
  let s=flip(flip({meterId},5.1),5.3);
  assert.deepEqual(readMeter(meterId,s,6).events.slice(0,2).map(e=>e.delta),[-18,18]);
  assert.deepEqual(matched(s),[meterId]);
  for(let t=10;t<24;t++)s=flip(s,t);
  assert.equal(s.lampLog.length,12);
  assert.deepEqual(matched(s),[meterId]);
  assert.equal(readMeter(meterId,s,30).events[0].stamp,s.lampLog.at(-1).stamp);
});

// Only fields shown by the ledger are used, including when the seconds match.
function readings(s,elapsed){
  return meters.flatMap(id=>readMeter(id,s,elapsed).events.map(({stamp,delta})=>({id,stamp,delta})));
}

test('同一时间轴上的相反变动只能在一块表中配成对，同秒也可核对，选取顺序不限',()=>{
  for(const meterId of meters)for(const lampOn of [false,true])for(const stop of [11.3,16.2]){
    const s=JSON.parse(JSON.stringify(flip(flip({meterId,lampOn},11.1),stop)));
    const lines=readings(s,20);
    const pairs=lines.flatMap(a=>lines.filter(b=>b.delta===-a.delta&&verifyMeterPair([a,b],s)==='matched').map(b=>[a,b]));
    assert.equal(pairs.length,2);
    assert.ok(pairs.flat().every(row=>row.id===meterId));
    assert.deepEqual(pairs[0],pairs[1].reverse());
    const [a,b]=pairs[0];
    const other=lines.find(row=>row.id!==a.id&&row.delta===a.delta&&row.stamp===a.stamp);
    assert.ok(other);
    assert.equal(verifyMeterPair([other,b],s),'unmatched');
    assert.equal(verifyMeterPair([a,a],s),'unmatched');
    assert.equal(verifyMeterPair([a],s),'unmatched');
    assert.equal(verifyMeterPair([a,{...b,stamp:'18:32:12'}],s),'unmatched');
  }
});

test('同表、同功率、不同时间的另一组设备不能核对本户，单次开关不能被替代',()=>{
  for(const meterId of meters){
    const first=flip({meterId},7),s=flip(first,11);
    const rows=readings(s,12);
    const alt=meters.filter(id=>id!==meterId)
      .map(id=>rows.filter(r=>r.id===id&&Math.abs(r.delta)===watts))
      .find(list=>list.length===2&&list[0].delta===-list[1].delta);
    assert.ok(alt);
    assert.equal(verifyMeterPair(alt,first),'pending');
    assert.equal(verifyMeterPair(alt,s),'unmatched');
    assert.equal(verifyMeterPair(alt.map(r=>({...r,id:meterId})),s),'unmatched');
  }
});

test('已从设备记录中移除的开关明细不能继续核对，最新一对仍可使用',()=>{
  const meterId=meters[8];
  let s=flip(flip({meterId},2),4);
  const old=readings(s,8).filter(r=>r.id===meterId&&Math.abs(r.delta)===watts);
  for(let t=11;t<35;t++)s=flip(s,t);
  assert.equal(verifyMeterPair(old,s),'unmatched');
  const fresh=readings(s,40).filter(r=>r.id===meterId&&Math.abs(r.delta)===watts).slice(0,2);
  assert.equal(verifyMeterPair(fresh,s),'matched');
});

test('夜灯切换按真实功率入账，调整下次开灯模式不会修改本次读数，仍能唯一核表',()=>{
  for(const meterId of meters){
    const s={meterId,lampOn:false,nightDefault:true};
    const base=readMeter(meterId,s,0).power;
    const low={...flip(s,10),nightDefault:false};
    assert.equal(readMeter(meterId,low,11).power,base+2);
    const off=flip(low,12);
    assert.equal(readMeter(meterId,off,13).power,base);
    const normal=flip(off,15);
    assert.equal(readMeter(meterId,normal,17).power,base+18);
    for(const history of [off,normal]){
      const pair=readMeter(meterId,history,17).events.slice(0,2).map(r=>({...r,id:meterId}));
      assert.equal(verifyMeterPair(pair,history),'matched');
      assert.deepEqual(matched(history),[meterId]);
      for(const id of meters.filter(id=>id!==meterId))
        assert.equal(verifyMeterPair(pair.map(row=>({...row,id})),history),'unmatched');
    }
  }
});
