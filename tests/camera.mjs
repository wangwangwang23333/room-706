import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {join} from 'node:path';
import {wallAt} from '../src/story/footage.js';

const url=process.env.BASE_URL||'http://127.0.0.1:8707/';
const cached=join(process.env.HOME||'','Library/Caches/ms-playwright/chromium_headless_shell-1178/chrome-mac/headless_shell');
const executablePath=process.env.CHROMIUM||(existsSync(cached)?cached:undefined);
const browser=await chromium.launch({headless:true,executablePath,args:['--no-sandbox']});

try{
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,locale:'zh-CN'});
  const errors=[];
  page.on('pageerror',err=>errors.push(err.message));
  page.setDefaultTimeout(6500);
  const $=selector=>page.locator(selector);
  const tap=selector=>$(selector).tap();
  const app=id=>tap(`.desktop [data-app="${id}"]`);
  const leafletInView=()=>$('.room > svg').first().evaluate(svg=>{
    const caption=[...svg.querySelectorAll('text')].find(n=>n.textContent==='扫码看实景');
    if(!caption)return false;
    const paper=caption.getBoundingClientRect(),frame=svg.getBoundingClientRect();
    return paper.width>0&&paper.left>=frame.left&&paper.right<=frame.right&&
      paper.top>=frame.top&&paper.bottom<=frame.bottom;
  });
  const state=()=>page.evaluate(()=>{
    const edition=new URLSearchParams(location.search).get('edition');
    const key='room706.'+(['reverse','quiet','echo','desk','signal','glass','night'].includes(edition)?edition:'v1');
    return JSON.parse(localStorage.getItem(key));
  });
  async function pan(direction,times=1){
    for(let i=0;i<times;i++){
      await tap(`[data-pan="${direction}"]`);
      // Allow the 160 ms pan animation to finish before the next tap.
      await page.waitForTimeout(200);
    }
  }
  async function choose(hour,minute,second){
    await tap('#jump-time');
    await $('#hour').selectOption(hour);
    await $('#minute').selectOption(minute);
    await $('#second').selectOption(second);
    await tap('#apply-time');
  }
  async function scrollTape(){
    const track=$('.sd-ruler-track');
    await track.scrollIntoViewIfNeeded();
    const box=await track.boundingBox();
    const cdp=await page.context().newCDPSession(page);
    const touch=(type,x)=>cdp.send('Input.dispatchTouchEvent',{
      type,touchPoints:type==='touchEnd'?[]:[{x:box.x+box.width*x,y:box.y+box.height/2}]
    });
    try{
      await touch('touchStart',.75);
      for(let i=1;i<=9;i++)await touch('touchMove',.75-.05*i);
      await touch('touchEnd');
    }finally{await cdp.detach()}
  }

  await page.goto(url);
  await tap('#wake');
  await tap('.lock-screen [data-route=home]');
  await app('photos');
  await $('.library-grid').waitFor();
  assert.equal(await $('[data-photo=room],[data-photo=home],[data-photo^=snap-],[data-photo^=crop-]').count(),0,
    'A fresh phone must not contain the old room or handout photos');
  await tap('#home');
  await app('camera');
  await $('.cam-device[data-view=live]').waitFor();
  const [time,clock]=await $('.cam-stage').evaluate(el=>['.feed-time','.wall-clock'].map(sel=>el.querySelector(sel).textContent));
  assert.equal(clock,wallAt(time.slice(0,5)));
  assert.equal((await state()).snapshots?.length||0,0);
  assert.equal(await $('#lamp').getAttribute('aria-checked'),'false');
  assert.equal(await $('.room svg').first().getAttribute('viewBox'),'0 0 720 420');
  assert(!await leafletInView());
  await tap('#expand');
  await $('#phone[data-cam-full] #expand[aria-label="退出全屏"]').waitFor();
  assert(!await $('#grab').isVisible());
  await tap('#expand');
  await $('#phone:not([data-cam-full]) #grab').waitFor();
  await tap('#ptz');
  await pan('right',4);
  await pan('down',4);
  await $('.room svg[viewBox="390 355 720 420"]').first().waitFor();
  assert(await leafletInView());
  await tap('#lamp');
  assert.equal(await $('#lamp').getAttribute('aria-checked'),'true');
  assert(await $('.room.warm').isVisible());
  await tap('#grab');
  const paper=(await state()).snapshots[0];
  assert.deepEqual(paper.pose,{x:390,y:355});
  assert(paper.live&&paper.poster&&paper.lit);
  await pan('center');
  await $('.room svg[viewBox="0 0 720 420"]').first().waitFor();
  assert(!await leafletInView());
  await tap('#lamp');
  await tap('#grab');
  const [center,previous]=(await state()).snapshots;
  assert.deepEqual(center.pose,{x:0,y:0});
  assert(center.live&&!center.poster&&!center.lit);
  assert.deepEqual(previous,paper);
  assert.equal((await state()).lampLog.length,2);
  console.log('PASS live, full screen, PTZ, lamp changes and independent snapshot poses');

  await tap('[data-mode=replay]');
  const before=await $('#seconds').innerText();
  await choose('23','59','59');
  assert.match(await $('.cam-error').innerText(),/还没有这个时段/);
  await tap('#drawer [data-sys=close]');
  assert.equal(await $('#seconds').innerText(),before);
  await tap('[data-day=yesterday]');
  await choose('17','42','57');
  assert.equal(await $('#seconds').innerText(),'昨天 17:42:57');
  assert.equal(await $('.wall-clock').textContent(),'17:35');
  await scrollTape();
  const after=await $('#seconds').innerText();
  assert.match(after,/^昨天 17:43:/);
  assert.equal(await $('.wall-clock').textContent(),'17:36');
  assert.equal(await $('.sd-ruler-track').getAttribute('aria-valuetext'),after.slice(3));
  const saved=await state();
  assert.equal(saved.day,'yesterday');
  assert.equal(saved.minute,'17:43');
  assert.equal(Math.floor(saved.playhead),Number(after.slice(-2)));
  await tap('#save-record');
  const clip=(await state()).savedExcerpts.at(-1);
  assert.equal(clip.day,'yesterday');
  assert.equal(clip.minute,'17:43');
  assert.equal(clip.start,Math.floor(saved.playhead)-6);
  await tap('#grab');
  const replay=(await state()).snapshots[0];
  assert(!replay.live&&!replay.poster);
  assert.equal(replay.minute,saved.minute);
  assert.equal(replay.t,saved.playhead);
  await tap('#home');
  await app('camera');
  assert.equal(await $('#seconds').innerText(),after);
  await tap('[data-mode=live]');
  assert.equal(await $('#lamp').getAttribute('aria-checked'),'false');
  console.log('PASS future rejection, touch scrub across a minute, saved clip and playback position');

  await tap('#home');
  await app('photos');
  await $(`[data-photo="${paper.id}"]`).waitFor();
  assert.equal(await $('[data-photo=room],[data-photo=home]').count(),0);
  assert.equal(await $('[data-photo^=snap-]').count(),3);
  assert.equal(await $(`[data-photo="${paper.id}"] .room svg`).first().getAttribute('viewBox'),'390 355 720 420');
  assert.equal(await $(`[data-photo="${center.id}"] .room svg`).first().getAttribute('viewBox'),'0 0 720 420');
  await tap(`[data-photo="${paper.id}"]`);
  await $('.saved-frame .room.warm').waitFor();
  assert(await leafletInView());
  await tap('#nav [data-sys=back]');
  await tap(`[data-photo="${center.id}"]`);
  await $('.saved-frame .room:not(.warm)').waitFor();
  assert(!await leafletInView());
  await tap('#nav [data-sys=back]');
  await tap(`[data-photo="${replay.id}"]`);
  assert.equal(await $('.saved-frame .feed-time').textContent(),after);
  assert.equal(await $('.saved-frame .wall-clock').textContent(),'17:36');
  assert.deepEqual(errors,[]);
  console.log('PASS photo roll has only captured frames in their original poses, no legacy clues');
}finally{await browser.close()}
