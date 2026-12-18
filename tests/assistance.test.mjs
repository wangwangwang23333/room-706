import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readPhotos,saveCrops} from '../src/story/photo-reading.js';
import {saveSnapshot} from '../src/story/snapshots.js';
import {framePose,includesCode} from '../src/story/camera-angle.js';
import {isTakeoverRequest,taskFor} from '../src/apps/auto.js';
import {seenOnStage,visibleFromHome} from '../src/story/audience.js';

const frame={day:'today',minute:'20:12',t:9,live:true};
const desk={x:390,y:355};
const send=(s,...photoIds)=>({photoIds,result:readPhotos(s,photoIds)});

test('只有直播取景框内拍全的码框能被识别，移开镜头后仍按保存时的角度读取',()=>{
  assert.deepEqual(framePose({x:420,y:500}),desk);
  assert.ok(includesCode(desk));
  let s={};
  for(const pose of [{x:0,y:0},{x:0,y:355},{x:390,y:0},{x:65,y:320}]){
    assert.ok(!includesCode(pose));
    s=saveSnapshot(s,{...frame,pose});
    const reading=readPhotos(s,[s.snapshots[0].id]);
    assert.deepEqual(reading.cropKeys,[]);
    if(pose.x===65)assert.match(reading.text,/没拍全/);
  }
  s=saveSnapshot(s,{...frame,live:false,pose:desk});
  assert.deepEqual(readPhotos(s,[s.snapshots[0].id]).cropKeys,[]);
  const pose={...desk};
  s=saveSnapshot(s,{...frame,pose});
  pose.x=0;
  const id=s.snapshots[0].id;
  const reading=readPhotos(s,[id,'chat','unknown']);
  assert.deepEqual(reading.cropKeys,['home']);
  assert.match(reading.text,/笔记本/);
  assert.match(reading.text,/没找到/);
});

test('分别发送、重复发送和合并发送保留来源，玩家存入校正图后才进入拼码',()=>{
  const s={boxPhoto:true,...saveSnapshot({},{...frame,pose:desk})};
  const id=s.snapshots[0].id;
  const together=send(s,id,'chat',id);
  assert.deepEqual(together.result.cropKeys,['home','chat']);
  assert.equal(taskFor(s),'correct');
  assert.equal(s.crops,undefined);
  const half={...s,...saveCrops(s,send(s,'chat'),'20:15')};
  assert.equal(taskFor(half),'correct');
  const both={...half,...saveCrops(half,together,'20:18')};
  assert.deepEqual(both.crops,{chat:{source:'chat',time:'20:15'},home:{source:id,time:'20:18'}});
  assert.equal(taskFor(both),'qr');
  assert.ok(!both.qrWon);
  const single=saveCrops(half,send(half,id),'20:18');
  assert.deepEqual(single.crops,both.crops);
});

test('询问或拒绝时不代操作，明确请求时按当前线索或指定支线执行',()=>{
  for(const q of ['怎么操作','不要帮我操作','先不用帮我做','给我提示','如何跳关'])assert.equal(isTakeoverRequest(q),false,q);
  for(const q of ['帮我来做','帮我操作','帮我填问卷','帮我查电表'])assert.equal(isTakeoverRequest(q),true,q);
  assert.equal(taskFor({}),'alert');
  assert.equal(taskFor({boxPhoto:true}),'poster');
  assert.equal(taskFor({boxPhoto:true},'帮我填问卷'),'form');
  assert.equal(taskFor({boxPhoto:true},'帮我查电表'),'sheet');
  assert.equal(taskFor({finished:true}),'done');
});

test('观众只看到分享期间的操作，单独发布和关灯不能让观众举票',()=>{
  const stageLog=seenOnStage({},{qrWon:true});
  assert.equal(stageLog.length,1);
  assert.equal(seenOnStage({stageLog},{qrWon:true}),null);
  assert.equal(seenOnStage({stageLog,castOff:true},{synced:true}),null);
  assert.ok(!visibleFromHome({posted:true,lampOn:false}));
  assert.ok(!visibleFromHome({castOff:true,lampOn:false}));
  assert.ok(!visibleFromHome({posted:true,castOff:true,lampOn:true}));
  assert.ok(!visibleFromHome({posted:true,castOff:true,lampOn:false}));
  assert.ok(visibleFromHome({posted:true,castOff:true,lampOn:false,ticketSeen:true,room:true,sheetWon:true,billSeen:true,projected:'bill'}));
});
