import {test} from 'node:test';
import assert from 'node:assert/strict';
import {next,hintPlan} from '../src/story/hints.js';
import {contested,relight,warning,reroute} from '../src/story/interference.js';
import {brightProjection,curtainUp,canRaise,seenOnStage,canProject} from '../src/story/audience.js';
import {saveSnapshot} from '../src/story/snapshots.js';
import {sendCopy,epilogue,followPhoto} from '../src/story/exit.js';
import {replyFor} from '../src/apps/replies.js';
import {guideReply,followup} from '../src/apps/guidance.js';

const bill={posted:true,ticketSeen:true,sheetWon:true,billSeen:true,room:true,releaseSeen:true,
  projected:'bill',castOff:true,lampOn:false,meterId:'7421'};
const trip={liveTime:'20:25:22',elapsed:1114};
const frame=(s,patch={})=>saveSnapshot(s,{live:true,house:true,day:'today',minute:'20:25',t:21,pose:{},...patch}).snapshots[0];

test('提交评价后，问卷和核表不再和旧提示重复，能连续追问并执行当前操作',()=>{
  for(const [patch,task] of [[{room:false},'form'],[{sheetWon:false},'sheet'],[{billSeen:false},'openBill']]){
    const state={...bill,...patch,projected:null};
    const first=guideReply('给我一点提示',state).result;
    const more=guideReply('再提示一点',state,first).result;
    assert.equal(more.level,1);
    assert.notEqual(first.text,more.text);
    assert.equal(guideReply('帮我操作',state,more).task,task);
  }
});

test('白底文件能照出人影，证明不了用场和签验来自同一张单子',()=>{
  for(const projected of ['ride','form','sheet','receipt','browser']){
    const s={...bill,projected};
    assert(brightProjection(s));
    assert(!curtainUp(s)&&!contested(s,{}));
    assert.equal(next(s),'project');
    assert(!frame(s).tickets);
  }
  assert.equal(brightProjection({...bill,projected:'archive'}),false);
  assert(!canProject({...bill,room:false},'bill'));
  for(const key of ['room','sheetWon','billSeen','posted','ticketSeen','castOff']){
    assert(!curtainUp({...bill,[key]:false}),key);
  }
});
test('只有在镜面入镜且客厅变暗时前台才干预，提前取消临时权限可绕过',()=>{
  const record=relight(bill,trip,{y:0});
  assert(record.lampOn&&record.interruptedLight);
  assert.equal(record.lampLog.at(-1).by,'desk');
  assert.equal(record.lampLog.at(-1).stamp,trip.liveTime);
  assert.equal(relight(bill,trip,{y:355}),null);
  for(const patch of [record,{accessRevoked:true},{projected:null},{finished:true}]){
    assert.equal(relight({...bill,...patch},trip,{}),null);
  }
  assert.deepEqual(warning(bill,'20:01',103),{});
  const sent=warning({...bill,...record},'20:01',103);
  assert.equal(sent.imLog.property.length,3);
  assert.deepEqual(warning({...record,...sent},'20:01',104),{});
  assert(!canRaise(bill));
  assert(canRaise({...bill,accessRevoked:true}));
});
test('第一次关灯不给出对手身份，看到灯被打开后才有这条提示，追问两次才可接手',()=>{
  const plan=hintPlan('next',bill);
  assert.doesNotMatch(plan.lines.join(''),/前台|权限/);
  const s={...bill,...relight(bill,trip,{})};
  assert.equal(next(s),'access');
  const one=guideReply('帮我操作',s).result;
  assert.equal(followup(s,one),'more');
  const two=guideReply('再提示一点',s,one).result;
  assert.equal(followup(s,two),'operate');
  assert.equal(guideReply('帮我操作',s,two).task,'access');
  s.accessRevoked=true;
  assert.equal(next(s),'finish');
  assert.equal(followup(s,two),undefined);
});
test('录像、亮灯、错失镜面或票还没举起时截图都不能读到票面',()=>{
  const s={...bill,accessRevoked:true};
  for(const patch of [{live:false},{lit:true},{house:false},{pose:{y:355}}])assert(!frame(s,patch).tickets);
  const shot=frame(s);
  assert(shot.tickets);
  const saved=JSON.parse(JSON.stringify({...s,snapshots:[shot],lampOn:true,projected:null}));
  assert.equal(next(saved),'readTicket');
  const raw=sendCopy(saved,'neighbor',100,'20:25');
  assert(!raw.sentTo&&!raw.ticketRead);
  assert.match(raw.imLog.neighbor.at(-1).text,/哪一张/);
  const asked={...saved,...raw};
  assert.equal(followPhoto(asked,'chat','前排04座',2400,'20:26'),null);
  for(const wrong of ['第一排01座','第二排04座','黄帽子左边','哪张是补票？','七点半搬家','7:30','第二排04座，七点半吗？','04座','前排01座，戴眼镜的'])
    assert.equal(followPhoto(asked,'neighbor',wrong,2400,'20:26'),null);
  assert.equal(followPhoto(asked,'neighbor','黄帽子右边的',2400,'20:26').sentTo,'neighbor');
  for(const detail of ['第一排04座','前排戴眼镜的','第一排第四个','１排０４座'])
    assert.equal(followPhoto(asked,'neighbor',detail,2400,'20:26').sentTo,'neighbor');
  saved.ticketRead=true;
  assert.equal(next(saved),'recipient');
  assert.equal(sendCopy(saved,'property',100,'20:25'),null);
  for(const id of ['neighbor','chat']){
    const patch=sendCopy(saved,id,100,'20:25');
    assert(patch.replyDue>100);
    assert.equal(sendCopy({...saved,...patch},id,120,'20:25'),null);
    assert.notEqual(patch.imLog[id].at(-1).text,'');
    assert.match(epilogue(patch).line,id==='chat'?/他会租吗/:/演员缺席/);
  }
});
test('停共享、单页展示和看场次前改道都不会触发管家的私信',()=>{
  const s={ticketSeen:true,rideTo:'七号公寓'};
  const route=state=>reroute(state,'城东派出所','20:31',800);
  const notice=route(s);
  assert.match(notice.imLog.property[0].text,/派出所/);
  for(const patch of [{ticketSeen:false},{castOff:true},{projected:'form'},notice]){
    assert.deepEqual(route({...s,...patch}),{rideTo:'城东派出所'});
  }
  assert(!seenOnStage({},{relayWon:true}));
  assert(seenOnStage({},{mirrorSeen:true}));
});
test('不提前揭示票背面或管家控制灯的细节',()=>{
  const reply=(s,q)=>replyFor('neighbor',q,null,s,[]).text;
  assert.doesNotMatch(reply({},'明早的票是几点'),/票|七点半/);
  assert.match(reply({ticketRead:true},'明早的票是几点'),/票/);
  assert.doesNotMatch(reply({},'刚才谁在开灯'),/权限|共享/);
  assert.match(reply({interruptedLight:true},'刚才谁在开灯'),/共享/);
});


test('允许前台开灯也是解法，夜灯的亮度不足以洗掉反光，截图和历史保留实际档位',async()=>{
  const {lightAt}=await import('../src/story/recordings.js');
  const low={...bill,...relight({...bill,nightDefault:true},trip,{})};
  assert(low.lampOn&&low.lampNight&&canRaise(low));
  assert(!low.accessRevoked&&!contested(low,{}));
  assert.equal(next(low),'finish');
  const actual=lightAt(low,'today','20:25',22);
  assert(actual.lit&&actual.night);
  assert.equal(lightAt(low,'today','20:25',21).lit,false);
  const shot=frame(low,actual);
  assert(shot.tickets&&shot.night&&!shot.dim);
  assert(!frame({...low,projected:'sheet'},actual).tickets);
  assert(!frame(low,{...actual,pose:{y:300}}).tickets);
  assert(!canRaise({...low,lampNight:false}));
});
