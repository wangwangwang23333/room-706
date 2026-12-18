import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {join} from 'node:path';
import {test, after} from 'node:test';
import {venueName} from '../src/story/events.js';

const cached=join(process.env.HOME||'','Library/Caches/ms-playwright/chromium_headless_shell-1178/chrome-mac/headless_shell');
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM || (existsSync(cached)?cached:undefined),args:['--no-sandbox']});
const url=process.env.BASE_URL||'http://localhost:8707/';
after(()=>browser.close());

function scenario(name,run){
  test(name,async()=>{
    const ctx=await browser.newContext({viewport:{width:360,height:640},hasTouch:true,isMobile:true,locale:'zh-CN'});
    const page=await ctx.newPage();
    const errors=[];
    page.on('pageerror',err=>errors.push(err.message));
    page.setDefaultTimeout(3500);
    const $=s=>page.locator(s);
    const tap=s=>$(s).tap();
    const go=id=>$('[data-route="'+id+'"]').first().tap();
    const key='room706.'+(new URL(url).searchParams.get('edition')||'v1');
    const state=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
    const hold=async selector=>{
      await $(selector).scrollIntoViewIfNeeded();
      const rect=await $(selector).boundingBox();
      const cdp=await ctx.newCDPSession(page);
      try {
        await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:rect.x+rect.width/2,y:rect.y+rect.height/2}]});
        await page.waitForTimeout(710);
        await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
      } finally {await cdp.detach()}
    };
    try {
      await page.goto(url);await tap('#wake');await $('.lock-screen').waitFor();
      await run({$,page,tap,go,state,hold});
      assert.deepEqual(errors,[]);
    } finally {await ctx.close()}
  });
}

scenario('群内旧文件只读，历史照片长按松手后可保存到图库',async({$,tap,go,hold,state,page})=>{
  await go('home');await go('messages');await go('chat');await tap('[data-sys=group]');await go('history');
  await tap('[data-filter="文件"]');await go('old');
  assert.match(await $('.floorplan').innerText(),/设备墙/);
  assert.equal(await $('.floorplan button').count(),0);
  await tap('#nav [data-sys=back]');await tap('[data-filter="图片"]');
  await $('input[type=search]').fill('纸箱');await tap('#history-photo');
  await tap('.im-photo');
  assert.equal(await $('#save-box').count(),0);
  assert(!(await state()).boxPhoto);
  await hold('.im-photo');await tap('#drawer #save-box');
  assert((await state()).boxPhoto);
  await page.reload();await tap('#home');await go('photos');
  await tap('[data-photo=chat]');
  assert.equal((await state()).still,'chat');
  assert(!(await state()).asked);
});

async function startSurvey({go,tap}){
  await go('home');await go('messages');await go('property');await go('form');
  for(let i=0;i<4;i++)await tap('[data-choice="0"]');
}
async function seekFifth({$,page}){
  const rect=await $('#form-progress').boundingBox();
  await page.touchscreen.tap(rect.x+9+(rect.width-18)*5/8,rect.y+rect.height/2);
  await $('#dispute').waitFor();
}

scenario('普通提交会收到冲突回执，重看仍能拖回物业联，不能替管家改签验记录',async device=>{
  const {tap,$,state,page}=device;
  await startSurvey(device);
  assert.equal((await state()).question,6);
  await tap('#form-prev');assert.equal((await state()).question,4);
  for(let i=0;i<4;i++)await tap('[data-choice="1"]');
  assert.match(await $('.survey-receipt').innerText(),/暂不符合.*[\s\S]*19:59/);
  await page.reload();await tap('#see-record');await seekFifth(device);
  assert.equal((await state()).question,5);
  assert.equal(await $('[data-choice]').count(),0);
  await tap('#form-receipt');assert(!(await state()).room);
});

scenario('申诉草稿跨应用保留，不相关的照片会被拒绝，可移除并替换',async device=>{
  const {tap,$,go,state,page}=device;
  await startSurvey(device);await seekFifth(device);await tap('#dispute');
  await tap('#files');await tap('[data-proof=traffic]');
  assert(await $('#send-objection').isDisabled());
  await tap('#home');await go('camera');await tap('[data-mode=alert]');await tap('#save-record');
  await tap('#home');await go('messages');await tap('#files');await tap('#attach');
  await tap('#send-objection');assert.match(await $('#proof-error').innerText(),/出行凭证/);
  await page.reload();assert.equal((await state()).formProof.video,'alert');
  await tap('[data-remove=image]');assert(await $('#send-objection').isDisabled());
  await tap('#home');await tap('[data-app=ride]');await tap('#nav [data-sys=share]');await tap('#save-trip');
  await tap('#home');await go('messages');await tap('#files');await tap('[data-proof=ride]');
  await tap('#send-objection');assert((await state()).room);
  await page.reload();assert.equal(await $('.unit-b').innerText(),'706B');
});

scenario('只猜表号不能确认户表，错选不会显示原单',async({go,tap,$,page,state})=>{
  await go('home');await go('messages');await go('chat');await go('sheet');
  const id=(await state()).meterId;
  const pick=async()=>{await tap('#verify-meter');await tap('.meter-check tr[data-index="0"]');await tap('.meter-check tr[data-index="1"]');await tap('#check-meter')};
  await pick();assert.match(await $('.meter-check [role=status]').innerText(),/完整/);
  await tap('#cancel-check');
  await tap('#home');await go('camera');await tap('[data-mode=live]');await tap('#lamp');await tap('#lamp');
  await tap('#home');await go('messages');await page.reload();assert.equal((await state()).meterId,id);
  await tap('#verify-meter');
  await tap('.meter-check tr[data-meter="'+id+'"][data-seq="1"]');
  await tap('.meter-check tr:not([data-meter="'+id+'"])[data-seq="2"]');
  await tap('#check-meter');assert.match(await $('.meter-check [role=status]').innerText(),/不符/);
  assert(!(await state()).sheetWon);
  assert.equal(await $('.meter-slip').count(),0);
});

scenario('提前发现镜中人可听到掌声，监控、相册、通知与 CodeZ 均不提前显示订单或场馆名',async({$,tap,hold,go,state,page})=>{
  async function noSpoilers(){
    const s=await state();
    assert(!s.ticketSeen&&!s.directorySeen&&!s.room,s.route);
    assert.equal(await $('[data-route=receipt],#publish').count(),0,s.route);
    const text=await $('#phone').innerText();
    assert(!text.includes(venueName),s.route);
    assert.doesNotMatch(text,/七号空间|互动已结算|消费明细/,s.route);
  }
  await go('camera');await tap('[data-mode=live]');await tap('#lamp');await hold('#mic');
  assert.match(await $('#intercom').innerText(),/有人在吗/);
  assert(!(await state()).applause);
  await tap('[data-mode=replay]');await tap('[data-day=yesterday]');
  await tap('#jump-time');await $('#hour').selectOption('21');await $('#minute').selectOption('01');
  await $('#second').selectOption('32');await tap('#apply-time');
  assert.equal((await state()).minute,'21:01');
  await $('.sd-ruler-track').scrollIntoViewIfNeeded();
  const rect=await $('.sd-ruler-track').boundingBox();
  await page.touchscreen.tap(rect.x+rect.width*.625,rect.y+rect.height/2);
  assert((await state()).witness);
  await noSpoilers();
  await tap('#save-record');await page.reload();assert((await state()).savedClip);
  await tap('[data-mode=live]');await hold('#mic');
  await tap('[data-mode=replay]');await page.waitForTimeout(1350);
  assert(!(await state()).applause);
  await tap('[data-mode=live]');await hold('#mic');
  assert(!(await state()).applause);
  await $('#intercom').filter({hasText:'掌声'}).waitFor();
  assert((await state()).applause);
  await noSpoilers();
  await page.reload();await noSpoilers();
  await tap('#home');await noSpoilers();
  await go('settings');await go('lock');await noSpoilers();
  await go('home');await go('photos');await tap('[data-photo=archive]');await noSpoilers();
  await tap('#home');await go('codez');await tap('[data-suggest]');await noSpoilers();
  await tap('#materials');await noSpoilers();
  await tap('#drawer [aria-label="关闭"]');await tap('#home');
  await go('settings');await tap('[data-sys=restart]');await tap('[data-sys=reset]');await $('#wake').waitFor();
  const s=await state();
  assert(!s.witness&&!s.applause&&!s.savedClip);
});

scenario('只保存合照不会读钟、听见快门或看到客厅里的人，翻转和快门独立记录',async({$,tap,go,state,page})=>{
  await go('home');await go('browser');
  await $('#browser-query').fill(venueName);await tap('#browser-search');await tap('#browser-ticket');
  assert(!(await state()).reviewSeen);
  await go('review');await tap('#save-photo');
  const stored=await state();
  assert(stored.reviewSeen&&stored.savedPhoto&&!stored.photoClockSeen&&!stored.photoFlashSeen&&!stored.witness);
  await tap('#home');await go('photos');await tap('[data-photo=review]');
  await tap('#flip');
  const flipped=await state();
  assert(flipped.photoClockSeen&&!flipped.photoFlashSeen&&!flipped.witness);
  await $('#photo-pos').evaluate(el=>{el.value='6.1';el.dispatchEvent(new Event('input'))});
  const flash=await state();
  assert(flash.photoFlashSeen&&!flash.witness);
  await page.reload();
  assert((await state()).photoClockSeen);
});

scenario('原图先发给林野，指出正确位置后他能代读，发错时仍可打开聊天原图重看',async({$,tap,go,state,page})=>{
  const key='room706.'+(new URL(url).searchParams.get('edition')||'v1');
  // Seed on the new page, after the previous page's final trip checkpoint.
  await page.addInitScript(k=>{
    if(sessionStorage.preparedFrame)return;
    sessionStorage.preparedFrame='1';
    const s=JSON.parse(localStorage.getItem(k));
    Object.assign(s,{castOff:true,posted:true,ticketSeen:true,openingRead:true,stubNotified:true,
      snapshots:[{id:'snap-1',day:'today',minute:'20:28',t:19,live:true,house:true,pose:{x:0,y:0},tickets:true}]});
    localStorage.setItem(k,JSON.stringify(s));
  },key);
  await page.reload();
  await tap('#home');await go('photos');await tap('[data-photo="snap-1"]');
  await tap('#nav [data-sys=share]');await tap('#send-copy');await tap('[data-send-copy="neighbor"]');
  await page.getByText(/你让我看哪一张/).waitFor();
  assert(!(await state()).ticketRead&&!(await state()).sentTo);
  const send=async text=>{await $('.im-reply textarea').fill(text);await tap('.im-send')};
  await send('我明天七点半搬家');
  assert(!(await state()).sentTo);
  await send('第一排01座');
  assert(!(await state()).sentTo);
  await tap('[data-stub="snap-1"]');await $('.still-zoom').waitFor();
  await tap('#nav [data-sys=back]');
  await send('黄帽子右边的那个戴眼镜的人');
  await page.getByText(/看见了，第一排/).waitFor();
  assert.equal((await state()).sentTo,'neighbor');
  assert.equal(await $('[data-stub="snap-1"]').count(),1);
});
