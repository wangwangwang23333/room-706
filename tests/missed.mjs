import {chromium} from 'playwright';
import {existsSync} from 'node:fs';
import {join} from 'node:path';
import assert from 'node:assert/strict';

const cached=join(process.env.HOME||'','Library/Caches/ms-playwright/chromium_headless_shell-1178/chrome-mac/headless_shell');
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM||(existsSync(cached)?cached:undefined),args:['--no-sandbox']});
const url=process.env.BASE_URL||'http://127.0.0.1:8707/';
const storageKey='room706.'+(new URL(url).searchParams.get('edition')||'v1');

async function exercise(mode){
  const page=await browser.newPage({isMobile:true,hasTouch:true,locale:'zh-CN',viewport:{width:390,height:844}});
  const tap=s=>page.locator(s).first().tap();
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(6500);
  const state=()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)),storageKey);
  const records=s=>(s.imLog?.property||[]).filter(m=>m.topic==='callback');
  try{
    if(mode==='timeout')await page.clock.install();
    await page.goto(url);
    await tap('#wake');
    await tap('[data-route=camera]');
    await page.locator('#scrub').evaluate(el=>{el.value=6.2;el.dispatchEvent(new Event('input',{bubbles:true}))});
    await page.locator('#property-incoming').waitFor();
    assert(!(await state()).callbackRequestedAt);
    if(mode==='timeout')await page.clock.fastForward(24010);
    else if(mode==='reload')await page.reload();
    else await tap('#call-decline');
    await page.locator('#property-incoming').waitFor({state:'detached'});
    await page.waitForFunction(key=>!!JSON.parse(localStorage.getItem(key))?.callbackDueAt,storageKey);
    const missed=await state();
    assert.equal(missed.imLog.property.at(-1).text,'未接视频通话');
    assert(!missed.callbackRequestedAt);
    if(mode==='early'){
      await tap('#home');await tap('[data-route=messages]');await tap('[data-route=property]');
      await tap('#call-property');await page.locator('#property-call[data-state=live]').waitFor();
      assert(!(await state()).callbackDueAt);
      await page.waitForTimeout(1600);
      assert.equal(records(await state()).length,0);
      assert.equal(await page.getByText(/回我个视频/).count(),0);
    }else{
      if(mode==='legacy'){
        await page.evaluate(key=>{
          const previous=JSON.parse(localStorage.getItem(key));
          delete previous.callbackDueAt;
          localStorage.setItem(key,JSON.stringify(previous));
        },storageKey);
      }
      if(mode==='decline'||mode==='legacy')await page.reload();
      await page.waitForFunction(key=>!!JSON.parse(localStorage.getItem(key))?.callbackRequestedAt,storageKey);
      const delivered=await state(),requests=records(delivered);
      assert.equal(requests.length,1);
      assert.equal(requests[0].at,delivered.callbackRequestedAt);
      assert(requests[0].at-missed.imLog.property.at(-1).at>=1400);
      assert.match(requests[0].text,/回我个视频.*门禁/);
      assert.doesNotMatch(requests[0].text,/前台|主灯|小窗|镜子|客厅/);
      await tap('#home');await tap('[data-route=messages]');await tap('[data-route=property]');
      assert.equal(await page.locator('.im-log').getByText(/回我个视频/).count(),1);
      await page.reload();await page.locator('.im-redial').first().waitFor();
      assert.equal(await page.locator('.im-log').getByText(/回我个视频/).count(),1);
      await tap('.im-redial');await page.locator('#property-call[data-state=live]').waitFor();
      assert.equal(records(await state()).length,1);
    }
    assert.deepEqual(errors,[]);
    console.log('PASS missed call',mode);
  }finally{await page.close()}
}
try{
  const runs=await Promise.allSettled(['early','decline','timeout','reload','legacy'].map(exercise));
  for(const r of runs)if(r.status==='rejected')throw r.reason;
}finally{await browser.close()}
