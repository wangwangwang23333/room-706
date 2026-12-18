import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';

const url=process.env.BASE_URL||'http://127.0.0.1:8707/';
const cached=join(process.env.HOME||'','Library/Caches/ms-playwright/chromium_headless_shell-1178/chrome-mac/headless_shell');
const executablePath=process.env.CHROMIUM||(existsSync(cached)?cached:undefined);
const browser=await chromium.launch({headless:true,executablePath,args:['--no-sandbox']});

async function exercise(width,height){
  const mobile=width<600;
  const context=await browser.newContext({viewport:{width,height},isMobile:mobile,hasTouch:mobile,
    locale:'zh-CN',reducedMotion:'no-preference'});
  const page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())});
  page.setDefaultTimeout(4500);
  const cdp=mobile?await context.newCDPSession(page):null;
  const $=s=>page.locator(s);
  const click=s=>mobile?$(s).tap():$(s).click();
  const route=name=>$('#phone[data-page="'+name+'"]').waitFor();
  const app=id=>click('.desktop [data-app="'+id+'"]');
  const ready=async()=>page.evaluate(async()=>{
    // Wait for finite screen transitions, not the rain or dashboard clock.
    const animations=document.getAnimations().filter(a=>a.effect.getTiming().iterations!==Infinity);
    await Promise.allSettled(animations.map(a=>a.finished));
  });
  async function shot(name){
    if(!process.env.SCREENSHOTS||mobile)return;
    const path=join(tmpdir(),'706-os-'+width+'-'+name+'.png');
    await ready();await page.screenshot({path});console.log(path);
  }
  async function gesture(selector,dx,dy,hold=0){
    await ready();
    const b=await $(selector).boundingBox();
    assert(b,'Cannot gesture on '+selector);
    const x=b.x+b.width/2,y=b.y+b.height/2;
    if(mobile){
      const touch=(type,points)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:points});
      await touch('touchStart',[{x,y}]);
      for(let i=1;i<=6;i++)await touch('touchMove',[{x:x+dx*i/6,y:y+dy*i/6}]);
      if(hold)await page.waitForTimeout(hold);
      await touch('touchEnd',[]);
    }else{
      await page.mouse.move(x,y);await page.mouse.down();
      if(dx||dy)await page.mouse.move(x+dx,y+dy,{steps:8});
      if(hold)await page.waitForTimeout(hold);
      await page.mouse.up();
    }
  }
  async function wallpaper(){
    await ready();
    const [alpha,opacity,image]=await $('#phone').evaluate(async phone=>{
      const style=getComputedStyle(phone),src=style.backgroundImage.match(/url\("([^"]+)"\)/)?.[1];
      const c=document.createElement('canvas').getContext('2d');
      c.fillStyle=style.backgroundColor;c.fillRect(0,0,1,1);
      if(src){const img=new Image();img.src=src;await img.decode()}
      return [c.getImageData(0,0,1,1).data[3],style.opacity,src];
    });
    assert.equal(alpha,255,'Wallpaper must hide the moving cab');
    assert.equal(opacity,'1');assert(image,'Missing lock or home wallpaper');
  }
  async function movingCab(){
    await $('#cab .cab-road').waitFor();
    // Sample the outside scene directly, excluding the phone and clock.
    const sample=()=>$('#cab .cab-road').evaluate(el=>{
      const c=el.getContext('2d'),w=Math.floor(el.width*.32),h=Math.floor(el.height*.19);
      const pixels=c.getImageData(0,Math.floor(el.height*.24),w,h).data;
      let hash=0;
      for(let k=0;k<pixels.length;k+=16)hash=(Math.imul(hash,31)+pixels[k]+pixels[k+2]*256)|0;
      return hash;
    });
    const a=await sample();await page.waitForTimeout(700);
    assert.notEqual(await sample(),a,'Window scene stayed frozen');
  }
  async function recents(){
    if(mobile)await gesture('#home',0,-92,330);
    else await gesture('#home',0,0,580);
    await $('#switcher').waitFor();await ready();
    assert(await $('#screen').evaluate(n=>n.inert),'Switcher should block background controls');
  }
  const draft='我想再确认一下明天的时间。';
  const draftField='#screen .im-reply textarea';
  try{
    console.log('OS viewport',width,height);
    await page.goto(url);await route('intro');
    await movingCab();await shot('intro');
    await click('#wake');await route('lock');await wallpaper();await shot('lock');
    assert.equal(await $('.os-inbox .os-alert').count(),1);
    assert.match(await $('[data-notice=alarm]').innerText(),/20:06/);
    assert.equal(await $('[data-notice=survey]').count(),0);
    if(!mobile)await movingCab();
    if(mobile)await gesture('.unlock',0,-112);
    else await click('.unlock');
    await route('home');await wallpaper();await shot('home');
    assert.deepEqual(await $('.os-dock [data-app]').evaluateAll(items=>items.map(e=>e.dataset.app)),['messages','browser','photos','ride']);
    await movingCab();
    const handset=await $('#phone').boundingBox();
    if(mobile)assert(handset.y>=height*.09&&handset.y<=height*.12,'Cab must remain visible above the phone');
    const tapAt=(x,y)=>mobile?page.touchscreen.tap(x,y):page.mouse.click(x,y);
    await tapAt(mobile?width/2:width*.15,mobile?handset.y*.55:height*.42);
    await $('#phone[data-lowered]').waitFor();await ready();
    const lowered=await $('#phone').boundingBox();
    assert(lowered.y>height*.85&&lowered.y<height,'Part of the phone should still be visible');
    await tapAt(width/2,lowered.y+12);await $('#phone:not([data-lowered])').waitFor();
    await route('home');await wallpaper();
    assert.equal((await $('#phone').boundingBox()).y,handset.y);

    // Opening from search and relaunching from the dock must share the same stack.
    await click('.os-search');await $('#drawer input').fill('消息');
    assert.equal(await $('#drawer [data-app]').count(),1);
    await click('#drawer [data-app=messages]');await route('messages');
    await click('.im-preview[data-route=property]');await route('property');
    await $(draftField).fill(draft);
    if(mobile)await gesture('#home',0,-98);
    else await click('#home');
    await route('home');await app('messages');await route('property');
    assert.equal(await $(draftField).inputValue(),draft);

    await page.goBack();await route('messages');
    await click('.im-preview[data-route=chat]');await route('chat');
    assert.notEqual(await $(draftField).inputValue(),draft,'Draft leaked to a different conversation');
    await click('#home');await route('home');await app('codez');await route('codez');
    await recents();
    assert.equal(await $('.switch-card').count(),2);
    assert.deepEqual((await $('.switch-title').allTextContents()).map(s=>s.trim()),['CodeZ','消息']);
    assert.equal(await $('.switch-window>.page[inert]').count(),2);
    await shot('recent');
    if(mobile)await gesture('.switch-strip',-146,0);
    else {await $('.switch-strip').hover();await page.mouse.wheel(310,0)}
    await page.waitForFunction(()=>document.querySelector('.switch-strip').scrollLeft>60);
    await click('.switch-card>button[aria-label="切换到消息"]');
    await route('chat');assert(await $('#switcher').isHidden());assert(await $('.im-log').isVisible());
    await recents();await page.goBack();await $('#switcher').waitFor({state:'hidden'});
    await route('chat');assert(!(await $('#screen').evaluate(n=>n.inert)));
    await page.reload();await route('chat');
    await click('#nav [data-sys=back]');await route('messages');
    await click('.im-preview[data-route=property]');await route('property');
    assert.equal(await $(draftField).inputValue(),draft);

    // Notification centre over an app, swipe to dismiss, and return to the same draft.
    if(mobile)await gesture('#status',0,94);
    else await click('#status');
    await route('lock');
    await gesture('[data-notice=alarm] .notice',-78,0);
    await click('[data-notice=alarm] .os-clear');
    assert.equal(await $('[data-notice=alarm]').count(),0);
    await click('.unlock');await route('property');
    assert.equal(await $(draftField).inputValue(),draft);
    await click('#home');await route('home');
    await app('settings');await route('settings');
    await click('#restore-notices');await click('#notice-preview');
    await click('#status');await route('lock');
    assert.equal(await $('.os-alert').count(),1);
    assert.doesNotMatch(await $('.os-inbox').innerText(),/说话声|管家|回访/);
    await click('[data-notice=alarm] .notice');await route('camera');
    assert.equal(await $('[data-mode=alert]').getAttribute('aria-pressed'),'true');
    await page.goBack();await route('home');
    assert.deepEqual(errors,[]);
    console.log('PASS OS',width,height);
  }catch(error){
    const path=join(tmpdir(),'706-os-failure-'+width+'.png');
    await page.screenshot({path}).catch(()=>{});
    console.error(path,await $('#phone').getAttribute('data-page',{timeout:500}).catch(()=>null),errors);
    throw error;
  }finally{await context.close()}
}

try{
  await exercise(1280,840);
  await exercise(390,844);
}finally{await browser.close()}
