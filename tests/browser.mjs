// Run with node tests/browser.mjs. All pages and assets are served from this checkout.
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import {searchPublic} from '../src/apps/browser.js';
import {venueName} from '../src/story/events.js';

const cached=join(process.env.HOME||'','Library/Caches/ms-playwright/chromium_headless_shell-1178/chrome-mac/headless_shell');
const root=fileURLToPath(new URL('../src/',import.meta.url));
const origin='http://localhost';
const partial=venueName.slice(0,2);
for(const query of [partial,'剧场','场馆','观演通','七号摄影棚','七号公寓','镜子','706B']){
  assert(!JSON.stringify(searchPublic(query)).includes(venueName),query);
}
assert.equal(searchPublic(partial,{mirrorSeen:true})[0].id,'venue');
assert.equal(searchPublic(venueName)[0].id,'venue');

const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM||(existsSync(cached)?cached:undefined),args:['--no-sandbox']});
async function run(seed,exercise){
  const context=await browser.newContext({viewport:{width:360,height:700},hasTouch:true,isMobile:true,locale:'zh-CN'});
  const page=await context.newPage(),errors=[];
  page.setDefaultTimeout(5000);
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',request=>{
    const url=new URL(request.request().url());
    if(url.origin!==origin){
      errors.push('Unexpected request to '+url.origin);
      return request.abort();
    }
    return request.fulfill({path:join(root,url.pathname==='/'?'index.html':url.pathname)});
  });
  if(seed)await page.addInitScript(data=>localStorage.setItem('room706.v1',JSON.stringify(data)),seed);
  const $=selector=>page.locator(selector);
  const tap=selector=>$(selector).tap();
  const state=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('room706.v1')));
  const search=async value=>{
    await $('#browser-query').fill(value);
    await tap('#browser-search');
  };
  try{
    await page.goto(origin);
    await exercise({$,tap,state,search,page});
    assert.deepEqual(errors,[]);
  }finally{await context.close()}
}

try{
  await run(null,async({$,tap,state,search,page})=>{
    await tap('#wake');await tap('.unlock');await tap('.desktop [data-app="browser"]');
    assert.equal(await $('.wb-content').innerText(),'');
    await search('镜子');
    await tap('[data-article="mirror"]');await tap('[data-related="studio"]');
    assert.match(await $('.wb-article').innerText(),/观察间/);
    await tap('[data-related="lift"]');
    assert.match(await $('.wb-article').innerText(),/住户群/);
    assert.match(await $('.wb-article').innerText(),/11 月 12 日/);
    await page.keyboard.press('Escape');
    assert.match(await $('.wb-article h1').innerText(),/摄影棚/);
    await tap('#browser-forward');
    assert.match(await $('.wb-article h1').innerText(),/电梯厅/);
    await search('<img src=x onerror="window.badInput=1">');
    await tap('#browser-history');
    assert.equal(await $('.wb-content img').count(),0);
    assert.match(await $('.wb-content').innerText(),/<img src=x/);
    assert(!await page.evaluate(()=>window.badInput));
    await tap('#browser-clear');await tap('#clear-web');
    assert.equal((await state()).browserHistory.length,0);
    await search(partial);
    assert.equal(await $('#browser-ticket').count(),0);
    assert(!(await $('.wb-content').innerText()).includes(venueName));
    await $('#browser-query').fill(venueName+' 门票');
    await $('#browser-query').press('Enter');
    assert(!(await state()).directorySeen);
    assert.match(await $('.wb-result').first().innerText(),/官方票务/);
    assert.doesNotMatch(await $('.wb-content').innerText(),/消费明细|订单|互动已结算|演员/);
    await tap('#browser-ticket');
    const s=await state();
    assert.equal(s.route,'ticket');
    assert(s.directorySeen&&s.ticketSeen&&!s.room&&!s.sheetWon&&!s.mirrorSeen);
    await tap('#nav [data-sys=back]');
    assert.equal((await state()).route,'browser');
    await tap('[data-article="venue"]');
    assert.match(await $('#browser-ticket').innerText(),/昨天/);
    await tap('#browser-ticket');await tap('[data-route="review"]');
    assert.equal((await state()).route,'review');
    assert(await $('#photo-live').isVisible());
  });

  // A completed contact sheet alone is not enough. Open the photo exposing the sign.
  await run({route:'relay',qrWon:true,relayWon:true},async({tap,state,search})=>{
    assert(!(await state()).mirrorSeen);
    await tap('.r7-album [data-print="9"]');
    assert((await state()).mirrorSeen);
    await tap('#home');await tap('.desktop [data-app="browser"]');
    await search(partial);await tap('#browser-ticket');
    const s=await state();
    assert(s.ticketSeen&&!s.sheetWon&&!s.room);
  });

  await run({route:'directory',room:true,sheetWon:true,mirrorSeen:true},async({$,tap,state})=>{
    await $('#venue').fill(partial);await tap('#lookup button');
    assert.equal(await $('[data-route="ticket"]').count(),0);
    await $('#venue').fill(venueName);await tap('#lookup button');await tap('[data-route="ticket"]');
    assert((await state()).ticketSeen);
  });
  console.log('PASS public articles, query history, official ticket, mirror reveal, review and billing directory');
}finally{await browser.close()}
