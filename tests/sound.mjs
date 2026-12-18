import {chromium} from 'playwright';
import {existsSync} from 'node:fs';
import {join} from 'node:path';
import assert from 'node:assert/strict';

const cached=join(process.env.HOME||'', 'Library/Caches/ms-playwright/chromium_headless_shell-1178/chrome-mac/headless_shell');
const url=process.env.BASE_URL||'http://127.0.0.1:8707/';
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM||(existsSync(cached)?cached:undefined),args:['--no-sandbox']});
try{
  const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  // Isolate the mixer from gameplay and tap its actual rendered output.
  await page.route(url,route=>route.fulfill({contentType:'text/html',body:'<button>Start</button>'}));
  await page.goto(url);
  await page.evaluate(async()=>{
    const connect=AudioNode.prototype.connect;
    AudioNode.prototype.connect=function(node,...args){
      if(node instanceof AudioDestinationNode){
        const ctx=this.context;
        if(!window.meter){
          window.meter=ctx.createAnalyser();
          meter.fftSize=8192;
          connect.call(meter,node);
        }
        return connect.call(this,meter);
      }
      return connect.call(this,node,...args);
    };
    window.sound=await import('./core/sound.js');
    sound.cue('message');
    document.querySelector('button').onclick=sound.unlock;
    window.sample=async ms=>{
      await new Promise(resolve=>setTimeout(resolve,ms));
      const a=new Float32Array(meter.fftSize);
      meter.getFloatTimeDomainData(a);
      return a.reduce((p,v)=>Math.max(p,Math.abs(v)),0);
    };
  });
  assert.ok(await page.evaluate(()=>!window.meter));
  await page.tap('button');
  const peak=ms=>page.evaluate(ms=>sample(ms),ms);
  const config=opts=>page.evaluate(opts=>sound.setAudio(opts),opts);
  const wait=state=>page.waitForFunction(s=>meter.context.state===s,state,{timeout:3000});
  await wait('running');
  assert.ok(await peak(780)>.01);
  await config({duck:true});
  assert.ok(await peak(460)<.016);
  const knock=await page.evaluate(async()=>{sound.cue('knock');return sample(110)});
  assert.ok(knock>.04&&knock<.32);
  await config({ringing:true});
  assert.ok(await peak(100)>.04);
  await config({ringing:false});
  await config({muted:true});
  await wait('suspended');
  await page.evaluate(()=>{sound.cue('power');sound.say(true)});
  await config({muted:false});
  await wait('running');
  assert.ok(await peak(330)<.018);
  await config({locked:true});
  await wait('suspended');
  await config({locked:false});
  await wait('running');
  await page.evaluate(()=>window.dispatchEvent(new Event('pagehide')));
  await wait('suspended');
  await page.evaluate(()=>window.dispatchEvent(new Event('pageshow')));
  await wait('running');
  await page.evaluate(()=>{window.track=sound.audioTrack();track.sync('ambient',3.8,1)});
  assert.ok(await peak(160)>.04);
  await page.evaluate(()=>{track.stop();sound.say(false)});
  assert.ok(await peak(1390)>.022);
  await page.evaluate(()=>{sound.setAudio({muted:true});sound.setAudio({muted:false})});
  await page.waitForTimeout(150);
  await wait('running');
  assert.deepEqual(errors,[]);
  console.log('PASS mixer output, gesture, ambience, ducking, knock, ringtone, mute, lock, background, recording, sofa rustle, rapid toggles');
}finally{
  await browser.close();
}
