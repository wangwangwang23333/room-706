import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

const url=process.env.BASE_URL||'http://127.0.0.1:8707/';
const cached=join(process.env.HOME||'','Library/Caches/ms-playwright/chromium_headless_shell-1178/chrome-mac/headless_shell');
const executablePath=process.env.CHROMIUM||(existsSync(cached)?cached:undefined);
const browser=await chromium.launch({headless:true,executablePath,args:['--no-sandbox']});

async function exercise(side){
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,locale:'zh-CN'});
  const errors=[];
  page.on('pageerror',error=>{errors.push(error.message);console.log(error.message)});
  page.on('console',m=>{if(m.type()==='warning')console.warn(m.text())});
  const key='room706.'+(new URL(url).searchParams.get('edition')||'v1');
  const state=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
  const tap=selector=>page.locator(selector).first().tap();
  page.setDefaultTimeout(4500);
  async function open(){
    if(await page.locator('#drawer[open]').count())await tap('#drawer [aria-label="关闭"]');
    if((await state()).route==='codez')return;
    await tap('#home');await tap('.desktop [data-app=codez]');
    if((await state()).route==='compare')await tap('#nav [data-sys=back]');
  }
  async function ask(command){
    await page.fill('.z-chat input',command);
    await tap('.z-chat [type=submit]');
  }
  async function hints(command){
    await open();
    assert.equal(await page.locator('#z-auto,[data-more]').count(),0);
    if(command)await ask(command);
    else await tap('[data-suggest]');
    assert.equal(await page.locator('#z-auto,.z-working').count(),0);
    assert.equal(await page.locator('[data-more]').innerText(),'再提示一点');
    const first=await page.locator('.z-a').last().innerText();
    await tap('[data-more]');
    assert.notEqual(await page.locator('.z-a').last().innerText(),first);
    assert.equal(await page.locator('.z-working').count(),0);
    assert.equal(await page.locator('#z-auto').innerText(),'帮我操作');
  }
  async function run(key,command){
    await hints(command);
    if(key==='alarmSeen')await ask('帮我来做');
    else await tap('#z-auto');
    await page.waitForSelector('.z-working');
    if(key==='snapshots'||key==='qrWon'){
      await page.waitForTimeout(key==='snapshots'?7600:9500);
      if(process.env.SCREENSHOTS)await page.screenshot({path:join(tmpdir(),'706-auto-'+key+'.png')});
    }
    await page.waitForSelector('.z-working',{state:'detached',timeout:65000});
    const s=await state();
    console.log(key,s.route,Boolean(s[key]));
    assert(s[key],key);
    if(key==='reviewSeen')assert(!s.savedPhoto);
    if(key==='savedPhoto')assert(s.photoClockSeen&&s.photoFlashSeen);
    if(key==='applause')assert(!s.receiptSeen);
    if(key==='echoSeen')assert(!s.castOff);
    if(key==='snapshots')assert(s.snapshots[0].poster);
    if(key==='crops')assert(s.crops.chat&&s.crops.home);
    if(key==='castOff')assert(s.echoSeen&&!s.posted);
    if(key==='callWitness')assert(!s.boxPhoto&&s.neighborAlert);
  }
  try{
    await page.goto(url);
    await tap('#wake');await tap('[data-route=home]');await open();
    if(side){
      await run('room','帮我填问卷');
      await run('sheetWon','帮我查电表');
      assert(!(await state()).qrWon);
    }else{
      await hints();await tap('#z-auto');await tap('#z-pause');await page.waitForTimeout(3500);
      assert.equal((await state()).route,'codez');await tap('#z-cancel');await page.waitForTimeout(500);
      assert(!(await state()).callWitness);
      await run('alarmSeen','帮我来做');
      const justOpened=await state();
      assert(!justOpened.callOffered&&!justOpened.callWitness);
      assert.equal(justOpened.monitor,'alert');
      assert.equal(await page.locator('#play').getAttribute('aria-label'),'暂停');
      assert(Number(await page.locator('#scrub').inputValue())<4);
      await page.waitForSelector('#call-accept',{timeout:9500});
      assert.equal(await page.locator('.z-working').count(),0);
      assert.equal((await state()).callPending,true);
      await tap('#call-decline');
      await page.waitForTimeout(1900);
      assert((await state()).callbackRequestedAt);
      await run('callAttempted');
      await page.waitForSelector('#property-call[data-state=live]');
      assert(!(await state()).callWitness);
      await tap('#call-minimize');
      await page.waitForSelector('#property-call [data-speaker=管家]:has-text("前台")',{timeout:7500});
      await run('callWitness');
      for(const k of ['boxPhoto','snapshots','crops','qrWon','mirrorSeen','ticketSeen','reviewSeen','savedPhoto',
        'savedClip','synced','applause','receiptSeen','echoSeen','castOff','posted','releaseSeen','room','sheetWon','projected','interruptedLight','accessRevoked','seatsSeen','ticketRead'])await run(k);
      await hints();await tap('#z-auto');
      await page.waitForSelector('#send-copy',{state:'detached'});
      await page.waitForSelector('[data-send-copy="neighbor"]',{timeout:25000});
      await page.waitForSelector('.z-working',{state:'detached',timeout:15000});
      assert(!(await state()).sentTo);
      await tap('[data-send-copy="neighbor"]');
      await page.waitForSelector('.curtain-call',{timeout:14000});
      assert((await state()).finished);
    }
    assert.deepEqual(errors,[]);
  }catch(e){
    const path=join(tmpdir(),'706-auto-fail'+(side?'-side':'')+'.png');
    await page.screenshot({path});console.log(path);throw e;
  }finally{await page.close()}
}
try{
  const results=await Promise.allSettled([exercise(false),exercise(true)]);
  for(const r of results)if(r.status==='rejected')throw r.reason;
}finally{await browser.close()}
