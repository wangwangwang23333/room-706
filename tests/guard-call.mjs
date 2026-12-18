import {chromium} from 'playwright';
import {existsSync} from 'node:fs';
import {join} from 'node:path';
import assert from 'node:assert/strict';

const cached=join(process.env.HOME||'','Library/Caches/ms-playwright/chromium_headless_shell-1178/chrome-mac/headless_shell');
const url=process.env.BASE_URL||'http://127.0.0.1:8707/';
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM||(existsSync(cached)?cached:undefined),args:['--no-sandbox']});
const spoilers=/小窗|前台|开灯|关灯|主灯|灯光|那盏灯|切换灯|身后|外套|他人在哪|两个画面|一个画面|林野|纸箱/;

async function exercise(accept){
  const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,locale:'zh-CN'});
  const errors=[];
  p.on('pageerror',err=>errors.push(err.message));
  p.setDefaultTimeout(8000);
  const $=selector=>p.locator(selector);
  const tap=selector=>$(selector).tap();
  const reply=()=>$('.z-history .z-a').last().innerText();
  async function ask(text){
    const count=await $('.z-history .z-a').count();
    // The call can float over the send icon. Enter also submits the form.
    await $('.z-chat input').fill(text);
    await $('.z-chat input').press('Enter');
    assert.equal(await $('.z-history .z-a').count(),count+1,text);
    return reply();
  }
  async function noSpoilers(text){
    assert.doesNotMatch(await ask(text),spoilers,text);
    assert.equal(await $('.z-working,#z-auto').count(),0,text);
  }
  try{
    await p.goto(url);
    await tap('#wake');
    await tap('[data-route="camera"]');
    await $('#property-incoming').waitFor({timeout:10000});
    await tap('#home');
    await tap('.desktop [data-app="codez"]');
    await $('.z-chat input').waitFor();
    for(const q of ['给我一点提示','管家','再提示一点','帮我操作','帮我操作']){
      await noSpoilers(q);
      assert(await $('#call-accept').isVisible(),'CodeZ must leave the incoming call to the player');
    }

    if(accept){
      await tap('#call-accept');
      await tap('#call-minimize');
      await $('#property-call.mini[data-state="live"]').waitFor();
      const manager=$('#property-call .vc-words [data-speaker="管家"]');
      // The player's opening question mentions the desk. Only the manager's
      // own answer counts, so observe his live subtitle and avoid a fake timer.
      await noSpoilers('给我一点提示');
      await noSpoilers('管家');
      assert.doesNotMatch(await manager.innerText(),/前台/);
      await manager.filter({hasText:'前台'}).waitFor();
      const first=await ask('给我一点提示');
      assert.doesNotMatch(first,/开灯|关灯|主灯|小窗/);
      assert.equal(await $('#z-auto,.z-working').count(),0);
      await tap('[data-more]');
      assert.notEqual(await reply(),first);
      assert.equal(await $('#z-auto').innerText(),'帮我操作');
      assert.equal(await $('.z-working').count(),0);
      console.log('PASS ringing and connected call with no early location hints, then progressive hints after the claim');
    }else{
      await tap('#call-decline');
      await $('#property-incoming').waitFor({state:'detached'});
      const texts=[await ask('给我一点提示'),await ask('管家'),await ask('再提示一点')].join('\n');
      assert.doesNotMatch(texts,spoilers);
      assert.match(texts,/回拨|回个视频|回过去|打回|拨回|回电|重新拨|打视频|打给|再拨/);
      assert.equal(await $('.z-working,#property-call').count(),0);
      console.log('PASS declined call offers redial without revealing the video puzzle');
    }
    assert.deepEqual(errors,[]);
  }finally{await p.close()}
}

try{
  const runs=await Promise.allSettled([exercise(true),exercise(false)]);
  for(const run of runs)if(run.status==='rejected')throw run.reason;
}finally{await browser.close()}
