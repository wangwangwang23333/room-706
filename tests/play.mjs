import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

const url=process.env.BASE_URL||'http://127.0.0.1:8707/';
const cached=join(process.env.HOME||'', 'Library/Caches/ms-playwright/chromium_headless_shell-1178/chrome-mac/headless_shell');
const executablePath=process.env.CHROMIUM || (existsSync(cached)?cached:undefined);
const browser=await chromium.launch({headless:true,executablePath,args:['--no-sandbox']});
async function exercise(width,height){
  const mobile=width<600;
  const ctx=await browser.newContext({viewport:{width,height},hasTouch:mobile,isMobile:mobile,locale:'zh-CN'});
  const p=await ctx.newPage(),errors=[];
  p.setDefaultTimeout(6600);
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  p.on('request',r=>{if(!r.url().startsWith(new URL('.',url).href))errors.push(r.url())});
  const $=s=>p.locator(s).first();
  const click=sel=>mobile?$(sel).tap():$(sel).click();
  const go=id=>click('[data-route="'+id+'"]');
  const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('room706.'+(new URLSearchParams(location.search).get('edition')||'v1'))));
  const track=(sel,value)=>p.locator(sel).evaluate((e,v)=>{
    e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}));
  },value);
  const shot=async name=>{
    const overflow=await p.evaluate(()=>{const e=document.querySelector('.page');return e.scrollWidth-e.clientWidth});
    assert(overflow<3,'overflow '+name+' '+overflow);
    if(process.env.SCREENSHOTS)await p.screenshot({animations:'disabled',path:join(tmpdir(),'706-'+width+'-'+name+'.png')});
  };
  const drag=async(sel,x0,x1,y,y1=y)=>{
    const b=await $(sel).boundingBox();
    const start=b.x+x0*b.width,end=b.x+x1*b.width,h=b.y+b.height*y,h2=b.y+b.height*y1;
    if(mobile){
      const cdp=await ctx.newCDPSession(p);
      const touch=(type,x,yy=h)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:x==null?[]:[{x,y:yy}]});
      await touch('touchStart',start);
      for(let i=1;i<=8;i++)await touch('touchMove',start+(end-start)*i/8,h+(h2-h)*i/8);
      await touch('touchEnd');await cdp.detach();
    }else{
      await p.mouse.move(start,h);await p.mouse.down();await p.mouse.move(end,h2,{steps:10});await p.mouse.up();
    }
  };
  try{
    console.log('viewport',width,height);
    await p.goto(url);
    await $('#wake').waitFor();await shot('intro');await click('#wake');await shot('lock');
    assert.equal(await p.locator('.notice').count(),1);
    if(width===320){await click('#cast-indicator');await click('#cast-stop')}
    await go('camera');await shot('camera');
    if(width===390){
      await p.getByText('“他今天还回来吗？”').waitFor();
      await $('#call-accept').waitFor();
    }else await track('#scrub',6.3);
    if(width===320){await $('.message-banner').filter({hasText:'管家'}).waitFor();await click('.message-banner');await click('#call-property')}
    else {await shot('ring');await click('#call-accept')}
    await $('#property-call[data-state=live]').waitFor();
    await shot('connected');await click('#call-minimize');
    if(width===320){await click('#home');await go('camera')}
    await click('[data-mode=live]');await shot('lamp');
    await click('#lamp');await p.waitForTimeout(2100);await shot('flinch');
    await $('#property-call').waitFor({state:'detached'});
    await $('.message-banner').filter({hasText:'林野'}).waitFor();
    await click('.message-banner');
    assert.match(await $('.im-reply textarea').inputValue(),/在车上/);
    assert.equal(await p.locator('.im-log [data-route=group-photo]').count(),0);
    await click('.im-send');await $('.im-log .self').waitFor();await shot('sent');
    await $('.im-log [data-route=group-photo]').waitFor();
    await p.waitForTimeout(2000);await shot('neighbor');
    assert.match(await $('.im-reply textarea').inputValue(),/客厅桌.*CodeZ/);
    await click('.im-log [data-route=group-photo]');await click('#im-save-photo');
    await click('#home');await go('camera');await click('[data-mode=live]');
    await drag('.cam-stage .room',.81,.22,.87,.12);await shot('desk');
    await click('#grab');assert((await state()).snapshots[0].poster);
    await click('#home');await go('photos');await click('[data-photo=snap-1]');await shot('photo');
    if(width===320){
      await click('#nav [data-sys=share]');await click('[data-ask]');await click('.z-save');
      assert(!(await state()).crops.chat);await click('#z-plus');
    }else{
      await click('#home');await go('codez');await click('#z-plus');await click('[data-z-pick=snap-1]');
    }
    await click('[data-z-pick=chat]');await shot('pick');await click('#z-send-photos');await shot('codez');
    await click('.z-save:enabled');assert((await state()).crops.home&&(await state()).crops.chat);
    await click('#home');await go('photos');if((await state()).route==='still')await click('#nav [data-sys=back]');await shot('library');
    await click('[data-photo=crop-home]');await shot('qr');
    const q=async action=>{const b=p.locator('[data-q7="'+action+'"]').last();await (mobile?b.tap():b.click())};
    await q('edit');await q('select');
    await drag('.q7-paper',.946,.50,.5);
    await q('cut');await q('chat');await q('paste');
    await q('turn');await drag('.q7-paper',.5,.5,.5,.26);await shot('collage');
    await q('read');await click('.q7-menu:not([hidden]) [data-q7=open]');
    await shot('relay');
    const r=a=>click('[data-r7="'+a+'"]');
    await r('options');await r('oldest');await r('out');await r('out');await r('options');
    for(let i=0;i<7;i++)await r('step');
    assert(!(await state()).relayWon);assert(!(await state()).mirrorSeen);
    await r('options');await r('out');await r('options');
    for(let i=0;i<6;i++)await r('step');
    await shot('relay7');assert((await state()).relayWon);
    await click('.r7-album [data-print="9"]');await $('.r7-plaque').waitFor();
    assert((await state()).mirrorSeen);await shot('mirror');
    await click('#home');await go('browser');await $('#browser-query').fill('半岸剧场');
    await click('#browser-search');await shot('browser');await click('#browser-ticket');
    await shot('ticket');await go('review');await click('#flip');await click('#play-photo');
    await track('#photo-pos',6.3);await shot('review');await click('#save-photo');assert.equal(await p.locator('#look-back').count(),0);await click('#home');await go('camera');
    await click('[data-mode=replay]');await click('[data-day=yesterday]');
    await click('#jump-time');await $('#hour').selectOption('21');await $('#minute').selectOption('01');await $('#second').selectOption('37');await click('#apply-time');
    assert((await state()).witness);await shot('replay');
    await click('#save-record');await $('.message-banner').filter({hasText:'对照'}).waitFor();await click('.message-banner');
    await track('#photo-pos',6.1);await track('#record-pos',6.1);
    await click('#link-time');await click('#save-sync');assert(!(await state()).synced);
    await track('#record-pos',9.1);await click('#link-time');
    await click('#save-sync');assert(!(await state()).synced);
    await click('#flip');
    await track('#record-pos',9.3);assert.equal(await $('#photo-pos').inputValue(),'6.3');
    await shot('sync');await click('#save-sync');assert((await state()).synced);
    await click('#home');await go('camera');await click('[data-mode=live]');await click('#mic');await click('#found');
    await $('.message-banner').filter({hasText:'观演通'}).waitFor();await click('.message-banner');await shot('bill');await $('#comment').fill('我还在车上');
    await p.waitForTimeout(960);await shot('echo');
    if(width!==320){
      assert.match(await $('.mirrored').innerText(),/我还在车上/);
      assert(!(await state()).posted);
    }else assert.equal(await $('.mirrored').innerText(),'');
    const stop=async()=>{await click('#cast-indicator');await click('#cast-stop')};
    if(width===1280)await stop();
    await click('#publish');await click('#confirm-publish');await shot('posted');
    if(width===390){
      assert.equal(await p.locator('#back-live').count(),0);
      await p.reload();await stop();
    }
    assert(!(await state()).finished);
    await click('#release-record');await shot('record');
    assert.match(await $('.permit').innerText(),/QH-1218-0706/);
    await click('#drawer [aria-label="关闭"]');
    // Being able to post a review and stop sharing no longer completes the mystery.
    await click('#home');await go('camera');await click('[data-mode=live]');
    if((await state()).lampOn)await click('#lamp');
    if(width===320){
      await click('#lamp-history');await click('#lamp-members');await click('#lamp-revoke');await click('#confirm-revoke');
      assert(!(await state()).deskWarning);
    }
    assert.equal(await p.locator('.room.house-lit,.curtain-call').count(),0);
    await click('#home');await go('messages');
    for(let i=0;i<5&&(await state()).route!=='messages';i++)await click('#nav [data-sys=back]');
    await go('property');await go('form');
    for(let i=0;i<4;i++)await click('[data-choice="0"]');
    assert.equal((await state()).question,6);
    await track('#form-progress',5);await click('#dispute');
    await click('#home');await click('[data-app=ride]');
    await click('#nav [data-sys=share]');await click('#save-trip');
    await click('#home');await go('messages');
    for(const id of ['ride','call']){
      await click('#files');await click('[data-proof="'+id+'"]');
    }
    await click('#send-objection');await shot('plan');await go('sheet');
    const selectRow=async e=>click('.meter-check [data-meter="'+(await state()).meterId+'"][data-seq="'+e.seq+'"]');
    await click('#verify-meter');
    for(const e of (await state()).lampLog.slice(-2))await selectRow(e);
    await shot('meter');await click('#check-meter');await shot('invoice');
    assert.equal((await state()).route,'bill');
    const present=async()=>{
      await click('#nav [data-sys=share]');await click('#present-page');await click('#confirm-page');
    };
    if(width===390){
      await click('#nav [data-sys=back]');await present();
      await click('#home');await go('camera');await $('.room.house-spill').waitFor();
      await click('#grab');assert(!(await state()).snapshots[0].tickets);
      await click('#home');await go('messages');await click('#verify-meter');
    }
    await present();assert.equal((await state()).projected,'bill');
    await click('#home');await go('camera');
    if((await state()).cameraPose?.y>202){
      await click('#grab');assert(!(await state()).snapshots[0].tickets);
      assert(!(await state()).seatsSeen);
      assert.match(await $('#clue').innerText(),/镜子没拍全/);
    }
    await click('#ptz');await click('[data-pan=center]');await click('#ptz');
    if(width!==320){
      await $('#lamp[aria-checked=true]').waitFor();await shot('override');
      assert.equal((await state()).lampLog.at(-1).by,'desk');
      await click('#grab');assert(!(await state()).snapshots[0].tickets);
      await click('#lamp-history');await shot('control');
      assert.match(await $('#light-log').innerText(),/公寓前台/);
      if(width===1280){
        await $('#power-on').selectOption('night');
        assert(!(await state()).lampNight,'default should apply at the next switch, not retroactively');
        await click('#drawer [aria-label="关闭"]');
        await click('#lamp');
        await $('.room.night-lamp.house-lit').waitFor();
        const low=await state();
        assert(!low.accessRevoked&&low.lampOn&&low.lampNight);
        assert.equal(low.lampLog.at(-1).by,'desk');
      }else{
        await click('#lamp-members');await click('#lamp-revoke');await click('#confirm-revoke');
        assert((await state()).deskWarning);
        await click('#lamp');
      }
    }else assert(!(await state()).interruptedLight);
    await $('.room.house-lit').waitFor();
    await p.waitForTimeout(2200);await shot('tickets');
    await click('#grab');const stub=(await state()).snapshots[0];assert(stub.tickets);
    if(width===1280)assert(stub.lit&&stub.night&&!stub.dim);
    await click('#home');await go('photos');
    for(let i=0;i<4&&(await state()).route!=='photos';i++)await click('#nav [data-sys=back]');
    await click('[data-photo="'+stub.id+'"]');
    assert(!(await state()).ticketRead);
    await click('#zoom-still');await p.waitForTimeout(480);assert(!(await state()).ticketRead);
    for(let n=0;n<4;n++){await click('#zoom-still');await p.waitForTimeout(360)}
    await p.waitForTimeout(530);
    assert(!(await state()).ticketRead,'generic zoom must preserve the centre');
    await click('#zoom-reset');await p.waitForTimeout(400);
    const inspect=async seat=>{
      const paper=await $('.still-zoom [data-seat="'+seat+'"]').boundingBox();
      const x=paper.x+paper.width/2,y=paper.y+paper.height/2;
      if(mobile){await p.touchscreen.tap(x,y);await p.touchscreen.tap(x,y)}
      else await p.mouse.dblclick(x,y);
      await p.waitForTimeout(880);
    };
    await inspect(7);
    assert(!(await state()).ticketRead,'ordinary admission slip must not unlock the ending');
    assert.match(await $('.still-zoom svg').getAttribute('aria-label'),/本票限当晚使用/);
    await shot('ordinary');
    if(width===390){
      await click('#nav [data-sys=share]');await click('#send-copy');await click('[data-send-copy="chat"]');
      await p.getByText(/你说的是哪张/).waitFor();
      assert(!(await state()).sentTo&&!(await state()).ticketRead);
      await click('[data-stub="'+stub.id+'"]');await $('.still-zoom').waitFor();
    }else{
      await click('#zoom-reset');await p.waitForTimeout(380);
    }
    await inspect(10);assert((await state()).ticketRead);
    assert.match(await $('.still-zoom svg').getAttribute('aria-label'),/交房直播/);
    await shot('zoom');
    const send=width===320?'neighbor':'chat';
    await click('#nav [data-sys=share]');await click('#send-copy');await click('[data-send-copy="'+send+'"]');
    assert.equal((await state()).sentTo,send);assert(!(await state()).finished);
    await p.waitForTimeout(2000);await p.reload();
    await $('.curtain-call').waitFor({timeout:12500});await shot('ending');
    const s=await state();
    for(const key of ['callWitness','qrWon','relayWon','savedPhoto','savedClip','synced','posted','castOff','room','sheetWon','billSeen','seatsSeen','ticketRead','finished'])assert(s[key],key);
    assert.equal(s.projected,null);
    await p.reload();await $('.curtain-call').waitFor();
    await click('[data-sys=restart]');await click('[data-sys=reset]');await $('#wake').waitFor();
    assert(!(await state()).room);assert.deepEqual(errors,[]);
    console.log('PASS',width,height);
  }catch(err){
    const file=join(tmpdir(),'706-fail-'+width+'.png');
    await p.screenshot({path:file});console.error(file, (await state())?.route);
    throw err;
  }finally{await ctx.close()}
}
try{
  for(const size of (process.env.SIZES||'390x844,1280x840,320x568').split(','))await exercise(...size.split('x').map(Number));
}finally{await browser.close()}
