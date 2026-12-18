import assert from 'node:assert/strict';
import {test} from 'node:test';
import {initialElapsed,tripAt} from '../src/story/trip.js';
import {now} from '../src/story/events.js';

test('手机、实时监控与车程用同一时钟，调查操作不跳时',()=>{
  assert.equal(now({travelSeconds:0}),'20:06');
  assert.equal(tripAt({travelSeconds:11.95}).liveTime,'20:06:59');
  assert.equal(tripAt({travelSeconds:12}).liveTime,'20:07:00');
  assert.equal(tripAt({travelSeconds:12}).duration,'49:00');
  assert.equal(tripAt({travelSeconds:0}).eta,'21:06');
  const s={travelSeconds:19,heard:true,witness:true,sheetWon:true};
  assert.equal(now(s),'20:07');
  assert.equal(initialElapsed(s),19);
  assert.equal(now({travelSeconds:initialElapsed({witness:true})}),'20:40');
});
test('同一路段有缓行和停车，离开行程页或者换目的地不会倒退',()=>{
  const at=travelSeconds=>tripAt({travelSeconds});
  assert(at(2).distance-at(0).distance>5);
  assert(at(12).distance-at(10).distance<.15);
  for(let t=0;t<7200;t+=5){
    const before=at(t),after=at(t+5);
    assert(after.distance>=before.distance && after.congestion<=before.congestion);
    assert(after.distance<3200 && after.congestion>=0);
    assert(after.eta>after.clock);
  }
  const change=tripAt({travelSeconds:100,rideTo:'城东派出所'});
  assert.equal(change.distance,at(100).distance);
  assert.notEqual(change.eta,at(100).eta);
});
