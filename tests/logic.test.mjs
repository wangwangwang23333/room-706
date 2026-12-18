import {test} from 'node:test';
import assert from 'node:assert/strict';
import {nextQuestion,previousQuestion,now,canPost,TIME} from '../src/story/events.js';
import {moment,voiceAt,onTape,changeMinute,matchingOffset,wallAt} from '../src/story/footage.js';
import {suggest,hintsFor} from '../src/story/hints.js';
import {createStore} from '../src/core/store.js';

test('退租回访的前后按钮都绕过物业联，单独查看第 5 项后仍能回住户路径',()=>{
  const path=[1,2,3,4,6,7,8];
  for(let i=1;i<path.length;i++){
    assert.equal(nextQuestion(path[i-1]),path[i]);
    assert.equal(previousQuestion(path[i]),path[i-1]);
  }
  assert.equal(previousQuestion(1),1);
  assert.equal(previousQuestion(5),4);
  assert.equal(nextQuestion(5),6);
});
test('空屋人声和镜中快门分属不同日期，闪灯先于拍照',()=>{
  assert.equal(voiceAt(4),true);
  assert.equal(onTape('today','20:06',5),true);
  assert.equal(onTape('yesterday','20:06',5),false);
  const flash=(day,time,t)=>moment(day,time,t).flash;
  assert.equal(flash('today','21:01',37),false);
  assert.equal(flash('yesterday','21:02',37),false);
  assert.equal(flash('yesterday','21:01',40),false);
  assert.equal(flash('yesterday','21:01',37),true);
  assert.deepEqual([31,32,33,34,35,37].map(t=>moment('yesterday','21:01',t).neon),[false,true,false,true,false,false]);
  assert.equal(changeMinute('19:59',1),'20:00');
  assert.equal(changeMinute('20:00',-1),'19:59');
});
test('电子钟比监控慢七分钟，车灯只有窗边的光，没有倒数、快门或观众',()=>{
  assert.equal(wallAt('00:05'),'23:58');
  assert.equal(wallAt(TIME.alarm),'19:59');
  assert.equal(wallAt(TIME.archive),TIME.reflected);
  assert.equal(wallAt(TIME.reflected),'20:47');
  for(let t=0;t<60;t+=.1){
    const cue=moment('yesterday',TIME.reflected,t);
    assert(!cue.flash&&!cue.neon&&!cue.sound);
  }
  assert.equal(moment('yesterday',TIME.reflected,37).headlights,.5);
  assert.equal(moment('today',TIME.reflected,37).headlights,undefined);
  assert.equal(moment('yesterday',TIME.archive,37).headlights,undefined);
  assert.equal(moment('yesterday',TIME.archive,37).sound,'咔嚓。');
});
test('可提前发现实况，桌面时钟不会因为回头查资料而倒退',()=>{
  const s={witness:true};
  assert.equal(suggest(s),'camera');
  const t=now(s);
  Object.assign(s,{qrWon:true,room:true,heard:true});
  assert.equal(now(s),t);
  assert.equal(canPost({...s,applause:true,savedClip:true}),false);
  assert.equal(canPost({...s,applause:true,savedClip:true,savedPhoto:true}),false);
  const pair={...s,ticketSeen:true,applause:true,savedClip:true,savedPhoto:true};
  assert.equal(canPost(pair),false);
  assert.equal(canPost({...pair,synced:true}),true);
});
test('两段录像需同一时刻对齐，允许手指控制的四成秒误差',()=>{
  assert.deepEqual([-3,0,2.5,2.6,3,3.4,3.5].map(matchingOffset),[false,false,false,true,true,true,false]);
});
test('CodeZ 观察提示不直接给出时间或列数，第三层可以恢复操作',()=>{
  assert.doesNotMatch(hintsFor('review',{ticketSeen:true,reviewSeen:true})[0],/20:54/);
  assert.doesNotMatch(hintsFor('review',{ticketSeen:true,reviewSeen:true})[2],/20:54/);
  assert.match(hintsFor('review',{ticketSeen:true,reviewSeen:true})[2],/水平翻转/);
  assert.doesNotMatch(hintsFor('relay',{qrWon:true})[0],/7|七/);
  assert.match(hintsFor('relay',{qrWon:true})[2],/7/);
});
test('禁用存储时仍能在当前页面完成游戏，重置只清理本游戏',()=>{
  const game=createStore();
  game.save({room:true,shared:['ride']});assert.equal(game.state.room,true);
  game.reset();assert.equal(game.state.room,undefined);assert.deepEqual(game.state.shared,[]);
});
