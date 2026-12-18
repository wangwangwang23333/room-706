import {test} from 'node:test';
import assert from 'node:assert/strict';
import {saveSnapshot,snapshotAt} from '../src/story/snapshots.js';
import {TIME} from '../src/story/events.js';

const replay={day:'yesterday',minute:TIME.archive,t:37.05};
const live={day:'today',minute:'20:13',t:5,live:true,lit:true};

test('每次截图独立保存，切换分页、灯光和读档不改变拍摄内容',()=>{
  const input={...live};
  const state=Object.freeze({monitor:'live',lampOn:true});
  const first=saveSnapshot(state,input);
  assert.deepEqual(Object.keys(first),['snapshots']);
  input.minute='21:15';input.lit=false;
  const second=saveSnapshot({...first,monitor:'replay',lampOn:false},input);
  assert.equal(first.snapshots.length,1);
  const [off,on]=JSON.parse(JSON.stringify(second)).snapshots;
  assert.equal(snapshotAt(on),'今天 20:13:05');
  assert.equal(on.lit,true);
  assert.equal(snapshotAt(off),'今天 21:15:05');
  assert.equal(off.lit,false);
  const another=saveSnapshot(second,input);
  assert.equal(new Set(another.snapshots.map(item=>item.id)).size,3);
  assert.ok(another.snapshots.every(item=>item.id.startsWith('snap-')));
});

test('闪光、灯牌和字幕按原始时点定格，同分钟不同秒的照片互不覆盖',()=>{
  const frames=[32.4,33,34,36.79,36.8,37.05,39.2]
    .reduce((s,t)=>saveSnapshot(s,{...replay,t}),{}).snapshots.reverse();
  assert.deepEqual(frames.map(f=>f.neon),[true,false,true,false,false,false,false]);
  assert.deepEqual(frames.map(f=>f.flash),[false,false,false,false,true,true,false]);
  assert.equal(snapshotAt(frames[5]),'昨天 21:01:37');
  assert.equal(frames[5].caption,'咔嚓。');
  const alert={day:'today',minute:TIME.alarm,t:4};
  assert.match(saveSnapshot({},alert).snapshots[0].caption,/他今天还回来吗/);
  assert.equal(saveSnapshot({},{...alert,live:true}).snapshots[0].caption,'');
  assert.equal(saveSnapshot({},{...replay,day:'today'}).snapshots[0].flash,false);
});
test('新版存档区分旧快门截图和错误时段的车灯截图',()=>{
  const shot=saveSnapshot({},{...replay,minute:TIME.reflected,t:37}).snapshots[0];
  assert.equal(snapshotAt(shot),'昨天 20:54:37');
  assert.equal(shot.headlights,.5);
  assert.equal(shot.flash,false);
  const old={...shot,headlights:undefined,flash:true,caption:'咔嚓。'};
  assert.equal(snapshotAt(old),'昨天 21:01:37');
});

test('直播灯光和镜后观众只按拍摄时情况保留，闪光回放不出现结尾的票',()=>{
  const finale={castOff:true,posted:true,ticketSeen:true,projected:'bill',billSeen:true,room:true,sheetWon:true};
  const regular=saveSnapshot({},live);
  const dark=saveSnapshot({...regular,...finale},live);
  const reveal=saveSnapshot({...dark,...finale},{...live,lit:false,house:true});
  const [clip,front,dim,empty]=saveSnapshot({...reveal,...finale},replay).snapshots;
  assert.deepEqual([clip.flash,clip.house,clip.dim],[true,false,false]);
  assert.deepEqual([front.flash,front.house,front.lit],[false,true,false]);
  assert.deepEqual([dim.dim,dim.lit,dim.house],[true,true,false]);
  assert.deepEqual([empty.dim,empty.lit,empty.house],[false,true,false]);
});
