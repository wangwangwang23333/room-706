import assert from 'node:assert/strict';
import {test} from 'node:test';
import {neighborStage} from '../src/story/neighbor.js';
import {hasCallRecording} from '../src/story/recordings.js';
import {replyFor} from '../src/apps/replies.js';

test('开灯、挂断、私信送达和收到图片按实际时间推进',()=>{
  const state={callWitness:true,callFrame:{pending:true}};
  assert.equal(hasCallRecording(state),false);
  assert.equal(neighborStage(state,1000),'none');
  state.callFrame.pending=false;
  state.neighborAlert=1250;
  assert.equal(hasCallRecording(state),true);
  assert.equal(neighborStage(state,1249),'none');
  assert.equal(neighborStage(state,1250),'alert');
  state.neighborReplyAt=2000;
  for(const [at,stage] of [[1999,'alert'],[2000,'waiting'],[4999,'waiting'],[5000,'poster'],[7049,'poster'],[7050,'photo'],[7100,'question']]){
    assert.equal(neighborStage(state,at),stage,at+'ms');
  }
});

test('林野没发图前，连续追问不会收到二维码遮挡信息',()=>{
  for(const elapsed of [10,3400,6500]){
    const state={neighborAlert:1,neighborReplyAt:Date.now()-elapsed};
    for(const q of ['海报发了吗','我去问问 CodeZ']){
      const reply=replyFor('neighbor',q,null,state,[]);
      if(elapsed<5050)assert.doesNotMatch(reply.text,/胶卷|挡住|左边|右边/);
      else assert.match(reply.text,/胶卷|挡住/);
    }
  }
  assert.doesNotMatch(replyFor('neighbor','','home',{},[]).text,/同一张/);
  assert.match(replyFor('neighbor','','home',{},[{file:'chat'}]).text,/同一张/);
});
