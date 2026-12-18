import {test} from 'node:test';
import assert from 'node:assert/strict';
import {guideReply,followup} from '../src/apps/guidance.js';
import {hintsFor,next} from '../src/story/hints.js';
import {answer} from '../src/story/assistant.js';
import {taskFor} from '../src/apps/auto.js';
import {reasoning} from '../src/story/explanations.js';

function probe(s){
  const tips=['camera','property','neighbor','photos','chat','history','qr','review','relay'];
  const questions=['告诉我管家那题的答案','怎么开灯','给我一点提示','再提示一点','帮我来做','群里的照片','林野','我该查什么','来电怎么接','看看实况照片'];
  return [...tips.flatMap(route=>hintsFor(route,s)),...questions.map(q=>answer(q,s).text)].join('\n');
}

test('猜关键词、分享或连问都不能把正在响铃和接通当作已经听见管家的回答',()=>{
  const clue={alarmSeen:true,heard:true,callOffered:true};
  for(const patch of [{callPending:true},{callPhase:'dialing'},{callPhase:'connected'}]){
    const s={...clue,...patch};
    assert.doesNotMatch(probe(s),/灯|前台|小窗|身后|海报|林野|摄影棚|镜子/);
    let last;
    for(const query of ['给我一点提示','管家','再提示一点','帮我操作','帮我操作']){
      const reply=guideReply(query,s,last);
      assert.equal(reply.task,undefined);
      assert.equal(followup(s,reply.result),undefined);
      last=reply.result;
    }
  }
  assert.equal(next(clue),'callback');
  assert.doesNotMatch(probe(clue),/前台|小窗|视频里|身后/);
  assert.match(hintsFor('property',{...clue,callbackRequestedAt:2})[0],/回个视频/);
  const live={...clue,callPhase:'claim'};
  assert.equal(next(live),'call');
  const first=guideReply('给我一点提示',live).result;
  const second=guideReply('再提示一点',live,first).result;
  assert.equal(followup(live,second),'operate');
  assert.equal(followup(clue,second),undefined);
  assert.equal(guideReply('帮我操作',clue,second).result.level,0);
});

test('林野消息按实际送达推进，提前翻群图和先拍桌面均可继续',()=>{
  assert.doesNotMatch(probe({}),/电梯|纸箱|林野|海报|招牌|快门/);
  const now=Date.now();
  const stillTalking={callWitness:true,callPhase:'reaction',callFrame:{pending:true}};
  assert.doesNotMatch(probe(stillTalking),/林野|私信|转发|海报/);
  assert.doesNotMatch(probe({neighborAlert:now+9000}),/林野|私信|转发|海报/);
  const neighbor={neighborAlert:now-10000};
  assert.doesNotMatch(probe(neighbor),/纸箱|转发|海报/);
  assert.doesNotMatch(probe({...neighbor,neighborReplyAt:now}),/纸箱|海报|照片|转发/);
  assert.doesNotMatch(probe({...neighbor,neighborReplyAt:now-3500}),/纸箱|转发|已发来/);
  assert.match(probe({...neighbor,neighborReplyAt:now-6000}),/转发.*纸箱/);
  assert.equal(taskFor({snapshots:[{poster:true}]}),'paper');
  assert.equal(taskFor({boxPhoto:true}),'poster');
  assert.doesNotMatch(reasoning.poster,/林野/);
});

test('存图、读钟、发现闪光分别生效，未看见客厅回放时不预知秒数',()=>{
  const base={ticketSeen:true,savedPhoto:true};
  for(const seen of [{},{photoClockSeen:true},{photoFlashSeen:true}]){
    const s={...base,...seen};
    assert.equal(taskFor(s),'review');
    assert.doesNotMatch(hintsFor('camera',s).join('')+reasoning.review,/20:54|37 秒/);
  }
  const clock={...base,photoFlashSeen:true,photoClockSeen:true};
  assert.equal(taskFor(clock),'replay');
  assert.doesNotMatch(hintsFor('camera',clock).join(''),/20:54:37/);
  assert.equal(taskFor({...clock,savedClip:true}),'compare');
  assert.equal(taskFor({...clock,savedClip:true,synced:true}),'inspect');
});

test('掌声、现场动态、草稿回声、停共享与新回复各有独立触发条件',()=>{
  const s={ticketSeen:true,savedPhoto:true,savedClip:true,synced:true,witness:true};
  for(const [key,action] of [['witness','talk'],['applause','receipt'],['receiptSeen','draft'],['echoSeen','cast'],['castOff','publish'],['posted','release'],['releaseSeen','form'],['room','sheet'],['sheetWon','openBill'],['billSeen','project']]){
    s[key]=true;
    assert.equal(taskFor(s),action,key);
    assert.ok(reasoning[action]);
  }
  assert.doesNotMatch(reasoning.draft,/屏幕|共享|手机|能读/);
  assert.doesNotMatch(reasoning.receipt,/评价|草稿|写字/);
  assert.doesNotMatch(reasoning.release,/开灯|关灯|点亮|镜子/);
});
