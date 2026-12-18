import test from 'node:test';
import assert from 'node:assert/strict';
import {renderSound,rate} from '../src/core/foley.js';

const peak=data=>data.reduce((n,v)=>Math.max(n,Math.abs(v)),0);
const rms=data=>Math.sqrt(data.reduce((n,v)=>n+v*v,0)/data.length);

test('每一层环境声和现场音效均有有效信号，峰值低于对白',()=>{
  for(const id of ['cab','wiper','passing','message','ring','answer','hangup','knock','rustle','seats','power','switch','shutter']){
    const data=renderSound(id);
    assert.ok(data.every(Number.isFinite),id);
    assert.ok(peak(data)<.26,id);
    assert.ok(rms(data)>.005&&rms(data)<.045,id);
    assert.ok(Math.abs(data.at(-1)-data[0])<.01,id);
    if(id==='cab')assert.ok(rms(data)<.015);
  }
});

test('敲玻璃为连续两声和迟疑后的一声，末声较远',()=>{
  const data=renderSound('knock');
  const part=(a,b)=>peak(data.subarray(rate*a,rate*b));
  const first=part(0,.12),second=part(.2,.35),last=part(1,1.2);
  assert.ok(first>second&&second>last&&last>.06);
  assert.ok(part(.61,1.03)<.01);
});
