import {chromium} from 'playwright';
import {storageKeyFor} from '../src/core/store.js';
import {existsSync} from 'node:fs';
import {join} from 'node:path';
import assert from 'node:assert/strict';

const cached=join(process.env.HOME||'', 'Library/Caches/ms-playwright/chromium_headless_shell-1178/chrome-mac/headless_shell');
const url=process.env.BASE_URL||'http://127.0.0.1:8707/';
const edition=new URL(url).searchParams.get('edition');
const storageKey=storageKeyFor(edition);
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM||(existsSync(cached)?cached:undefined),args:['--no-sandbox']});

async function exercise(mode){
  const mobile=mode!=='decline';
  const context=await browser.newContext({
    viewport:mobile?{width:360,height:640}:{width:1280,height:840},
    isMobile:mobile,hasTouch:mobile,locale:'zh-CN'
  });
  try{
    const p=await context.newPage(),errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.setDefaultTimeout(7200);
    const $=sel=>p.locator(sel);
    const click=sel=>mobile?$(sel).tap():$(sel).click();
    const go=name=>click('[data-route="'+name+'"]');
    const state=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),storageKey);
    const range=(selector,value)=>$(selector).evaluate((input,v)=>{input.value=v;input.dispatchEvent(new Event('input',{bubbles:true}))},value);
    const mini='#property-call.mini',connected='#property-call[data-state=live]';
    const openChat=async()=>{
      await click('#home');await go('messages');
      if((await state()).route==='messages')await go('property');
    };
    if(mode==='timeout')await p.clock.install();
    await p.goto(url);await click('#wake');await go('camera');
    if(!mobile){
      await click('[data-mode=live]');await click('#lamp');
      assert((await state()).lampOn);assert(!(await state()).callWitness);
      await click('[data-mode=alert]');
    }
    if(mode!=='accept'){
      await range('#scrub',3.5);
      if(await $('#play').innerText()==='播放')await click('#play');
    }
    await $('#property-incoming').waitFor({timeout:9400});
    assert((await state()).heard);
    assert.equal(await $('#property-incoming').count(),1);
    if(mode==='timeout'){
      await p.clock.fastForward(25000);
      await $('#property-incoming').waitFor({state:'detached'});
      await $('.message-banner').filter({hasText:'未接'}).waitFor();
      await openChat();
      assert.match(await $('.im-redial').first().innerText(),/未接/);
      await click('.im-redial');await $(connected).waitFor();
      await click('#call-end');
      assert(!(await state()).callWitness);
      assert.deepEqual(errors,[]);
      console.log('PASS missed call after timeout, redial and hang up');
      return;
    }
    if(mobile){
      await click('#call-accept');
    }else{
      await click('#call-decline');
      await openChat();
      assert.match(await $('.im-redial').first().innerText(),/未接/);
      assert(await $('#call-property').isVisible());
      await click('#call-property');await click('#call-end');
      await $('.im-redial').first().click();
    }
    await $(connected).waitFor();
    const voice=who=>$('#property-call .vc-words [data-speaker="'+who+'"]');
    assert.match(await voice('我').innerText(),mobile?/人声/:/没接到/);
    assert.match(await voice('管家').innerText(),/门禁/);
    assert.match(await $('#property-call .vc-words').innerText(),/一楼前台/);
    assert.equal(await $('#property-call .vc-lit').count(),Number(!mobile));
    assert(!(await state()).callWitness);
    if(mobile)await voice('管家').filter({hasText:'我一直在一楼前台。七楼早就没人了。'}).waitFor();
    await click('#call-minimize');await $(mini).waitFor();
    if(mobile){
      await voice('我').filter({hasText:'那盏灯'}).waitFor();
      assert.match(await voice('我').innerText(),/棕外套/);
      assert(await $('#property-call .vc-words').evaluate(el=>{
        const r=el.getBoundingClientRect();
        return r.top>=document.querySelector('#nav').getBoundingClientRect().bottom-1&&
          r.bottom<=document.querySelector('#screen').getBoundingClientRect().top+1&&
          el.scrollHeight<=el.clientHeight&&parseFloat(getComputedStyle(el).fontSize)>=13;
      }));
      await voice('管家').filter({hasText:'那盏灯'}).waitFor();
    }
    const box=await $(mini).boundingBox(),x=box.x+box.width/2,y=box.y+box.height/2;
    if(mobile){
      const cdp=await context.newCDPSession(p);
      try{
        const touch=(type,dy)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y:y-dy}]});
        await touch('touchStart',0);await touch('touchMove',60);await touch('touchMove',130);await touch('touchEnd');
      }finally{await cdp.detach()}
    }else{
      await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x,y-130,{steps:8});await p.mouse.up();
    }
    assert((await $(mini).boundingBox()).y<box.y-70);
    await click('#call-expand');await $('#call-end').waitFor();
    await click('#home');await $(mini).waitFor();
    await go('camera');await click('[data-mode=live]');
    if(!mobile){
      const box=await $(mini).boundingBox(),lamp=await $('#lamp').boundingBox();
      await p.mouse.move(box.x+box.width/2,box.y+box.height/2);
      await p.mouse.down();await p.mouse.move(lamp.x+lamp.width/2,lamp.y+lamp.height/2,{steps:7});await p.mouse.up();
    }
    for(const id of ['#lamp','#home']){
      assert(await $(id).evaluate(el=>{
        const rect=el.getBoundingClientRect();
        return el.contains(document.elementFromPoint(rect.x+rect.width/2,rect.y+rect.height/2));
      }));
    }
    await click('#lamp');
    assert((await state()).callWitness);
    assert.equal(await $('#screen .room.warm').count(),Number(mobile));
    assert.equal(await $('#property-call .vc-lit').count(),Number(mobile));
    await $('#property-call .vc-reaction').waitFor();
    assert.match(await $('#property-call .vc-words').innerText(),mobile?/开的灯/:/关的灯/);
    if(!mobile){
      await click('#lamp');
      assert((await state()).lampOn);
      assert.equal(await $('#property-call .vc-lit').count(),1);
    }
    await voice('我').filter({hasText:'你在哪儿？'}).waitFor();
    assert.match(await voice('我').innerText(),mobile?/我开的/:/我关的/);
    const slip='镜子后面那排，手机都收起来！';
    await $('#property-call .vc-words').filter({hasText:slip}).waitFor();
    assert.equal(await $('#property-call .vc-flinch').count(),0);
    await $('#property-call[data-state=witness] .vc-flinch').waitFor();
    await $('#property-call').waitFor({state:'detached'});
    await openChat();
    await click('[data-call-frame]');
    await $('.vc-replay').waitFor();
    const seek=value=>range('.vc-replay input',value);
    const {before,switches,dialogue}=(await state()).callFrame;
    assert.equal(switches.length,mobile?1:2);
    for(const [t,who,text] of dialogue){
      const line=$('.vc-replay [data-speaker="'+who+'"]');
      assert.equal(t,Math.round(t*1000)/1000,'Saved cue is not seekable at millisecond precision');
      if(t>0){
        await seek(t-.001);
        assert.notEqual(await line.textContent(),who+text,`${mode} showed “${text}” before ${t}s`);
      }
      await seek(t);
      assert.equal(await line.textContent(),who+text,`${mode} at ${t}s (slider ${await $('.vc-replay input').inputValue()}s)`);
    }
    await seek(before-.2);assert.equal(await $('.vc-replay .vc-lit').count(),Number(!mobile));
    await seek(before+.1);assert.equal(await $('.vc-replay .vc-lit').count(),Number(mobile));
    await seek(before+.9);assert.match(await $('.vc-replay .vc-words').innerText(),mobile?/开的灯/:/关的灯/);
    if(!mobile){
      await seek(before+switches[1].t+.01);
      assert.equal(await $('.vc-replay .vc-lit').count(),1);
    }
    await seek(before+3.7);assert((await $('.vc-replay .vc-words').innerText()).includes(slip));
    await p.reload();await $('.vc-replay').waitFor();
    await click('#home');await go('photos');
    if(await $('.vc-replay').count())await click('#nav [data-sys=back]');
    await click('[data-photo=call]');await $('.vc-replay').waitFor();
    if(mobile){
      // A real pre-fix recording: 10.823 + 0.3 was saved one float above
      // the nearest position on the browser's millisecond range input.
      await p.addInitScript(key=>{
        const saved=JSON.parse(localStorage.getItem(key));
        const frame=saved.callFrame;
        frame.before=10.823;
        frame.dialogue=[
          [0,'我','像我的棕外套……前台那盏灯能照过去吗？'],
          [0,'管家','那盏灯照不到这儿。衣服是我的。'],
          [11.123000000000001,'管家','等下……谁开的灯？']
        ];
        localStorage.setItem(key,JSON.stringify(saved));
      },storageKey);
      await p.reload();await $('.vc-replay').waitFor();
      await seek(11.122);
      assert.match(await $('.vc-replay .vc-words').innerText(),/那盏灯照不到这儿/);
      await seek(11.123);
      assert.match(await $('.vc-replay .vc-words').innerText(),/等下……谁开的灯？/);
      assert.equal(await $('.vc-replay .vc-response').count(),1);
    }
    assert.deepEqual(errors,[]);
    console.log(mobile?'PASS mobile incoming + touch drag + light on + chat and gallery replay':'PASS desktop decline + drag + light off and on + recording');
  }finally{await context.close()}
}
try{await Promise.all(['accept','decline','timeout'].map(exercise))}
finally{await browser.close()}
