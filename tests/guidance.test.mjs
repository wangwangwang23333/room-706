import {test} from 'node:test';
import assert from 'node:assert/strict';
import {guideReply,followup} from '../src/apps/guidance.js';
import {runEarly} from '../src/apps/auto-early.js';

const phone={route:'codez'};
const first='给我一点提示', more='再提示一点', act='帮我操作';
const saved=reply=>JSON.parse(JSON.stringify(reply));

test('问两次才提供代操作，提前输入请求不会跳过任何一层',()=>{
  for(const questions of [[first,more,act],[act,act,act],['直接给我步骤','告诉我具体步骤','帮我来做']]){
    assert.equal(followup(phone),undefined);
    const a=guideReply(questions[0],phone);
    assert.equal(a.task,undefined);
    assert.equal(a.result.level,0);
    assert.equal(followup(phone,saved(a.result)),'more');
    const b=guideReply(questions[1],phone,saved(a.result));
    assert.equal(b.task,undefined);
    assert.equal(b.result.level,1);
    assert.equal(followup(phone,saved(b.result)),'operate');
    assert.doesNotMatch(a.result.text+b.result.text,/管家|来电|接听|5\.8/);
    assert.deepEqual(guideReply(questions[2],phone,b.result),{task:'alert'});
  }
});

test('照片、闲聊、切题和游戏进展都不能跨过新线索的提示',()=>{
  const a=guideReply(first,phone).result;
  const b=guideReply(more,phone,a).result;
  for(const prior of [{topic:'noise'},{cropKeys:['chat','home']},{text:'问候',route:'camera',level:1}]){
    assert.equal(followup(phone,prior),undefined);
    assert.equal(guideReply(act,phone,prior).result.level,0);
  }
  const call={...phone,alarmSeen:true,callOffered:true,callPending:true};
  assert.equal(followup(call,b),undefined);
  assert.equal(guideReply(act,call,b).task,undefined);
  const c=guideReply(act,{...call,callPending:false,callPhase:'claim'},b);
  assert.equal(c.result.level,0);
  assert.equal(c.result.route,'property');
  for(const [q,task] of [['帮我填问卷','form'],['帮我查电表','sheet']]){
    const fresh=guideReply(q,phone,b).result;
    assert.equal(fresh.level,0);
    const expanded=guideReply(more,phone,fresh).result;
    assert.deepEqual(guideReply(act,phone,expanded),{task});
  }
});

test('声音提醒代操作只打开录像，不改进度条，不提前得知或接听管家的电话',async()=>{
  for(const monitor of ['live','replay','alert']){
    const steps=[];
    await runEarly('alert',{state:{monitor}},{
      go:async route=>steps.push(route),
      click:async selector=>steps.push(selector)
    });
    assert.deepEqual(steps,monitor==='alert'?['camera']:['camera','[data-mode=alert]']);
  }
});
