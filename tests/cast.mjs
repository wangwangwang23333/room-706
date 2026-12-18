import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

const url=new URL(process.env.BASE_URL||'http://127.0.0.1:8707/');
assert(['127.0.0.1','localhost','[::1]'].includes(url.hostname),'Only use a local test server');
const cached=join(process.env.HOME||'','Library/Caches/ms-playwright/chromium_headless_shell-1178/chrome-mac/headless_shell');
const executablePath=process.env.CHROMIUM||(existsSync(cached)?cached:undefined);
const browser=await chromium.launch({headless:true,executablePath,args:['--no-sandbox']});
const seconds=value=>value.split(':').reduce((n,v)=>n*60+Number(v),0);

async function exercise(width,height,mobile,early){
  const ctx=await browser.newContext({viewport:{width,height},hasTouch:mobile,isMobile:mobile,locale:'zh-CN'});
  const p=await ctx.newPage(),errors=[];
  await ctx.route('**/*',route=>{
    const requested=route.request().url();
    if(new URL(requested).origin===url.origin)return route.continue();
    errors.push(requested);
    return route.abort();
  });
  p.setDefaultTimeout(4000);
  p.on('pageerror',e=>errors.push(e.message));
  const $=s=>p.locator(s);
  const tap=s=>mobile?$(s).tap():$(s).click();
  const route=name=>$('#phone[data-page="'+name+'"]').waitFor();
  const close=()=>tap('#drawer .sheet-title button');
  const indicator='#cast-indicator';
  const duration=async()=>seconds(await $('#cast-duration').textContent());
  async function shot(key){
    if(!process.env.SCREENSHOTS)return;
    await p.waitForTimeout(350);
    await p.screenshot({path:join(tmpdir(),'706-cast-'+width+'-'+key+'.png')});
  }
  async function drag(){
    const b=await $(indicator).boundingBox();
    const x=b.x+b.width/2,y=b.y+b.height/2;
    if(mobile){
      const cdp=await ctx.newCDPSession(p);
      const send=(type,dy)=>cdp.send('Input.dispatchTouchEvent',{
        type,touchPoints:dy==null?[]:[{x,y:y+dy}]
      });
      await send('touchStart',0);
      await p.waitForTimeout(520);
      for(let dy=10;dy<=80;dy+=10)await send('touchMove',dy);
      await send('touchEnd');
      await cdp.detach();
    }else{
      await p.mouse.move(x,y);await p.mouse.down();await p.waitForTimeout(520);
      await p.mouse.move(x,y+80,{steps:8});await p.mouse.up();
    }
  }
  async function checkDialog(){
    await $('.cast-info').waitFor();
    const text=await $('#drawer').innerText();
    assert.match(text,/屏幕共享/);
    assert.match(text,/七号公寓/);
    assert.match(text,/远程协助/);
    assert.match(text,/19:59/);
    assert.match(text,/已共享/);
    assert.doesNotMatch(text,/剧场|观众|演出/);
    assert(await duration()>=468);
  }
  try{
    await p.goto(url.href);
    await route('intro');assert(await $(indicator).isHidden());
    await p.evaluate(()=>{
      window.stops=0;
      document.addEventListener('cast-ended',()=>window.stops++);
    });
    await tap('#wake');await route('lock');
    await shot('lock');
    assert.match(await $(indicator).innerText(),/中国移动/);
    assert.equal(await $(indicator+' circle').count(),2);
    assert.equal(await $(indicator).evaluate(b=>getComputedStyle(b,'::before').display),'none');
    await tap(indicator);
    await checkDialog();await route('lock');
    if(!early){
      await close();
      await tap('.unlock');await route('home');
      const clock=await $(indicator).elementHandle();
      assert.match(await clock.innerText(),/^\d\d:\d\d$/);
      assert.equal(await clock.evaluate(b=>getComputedStyle(b,'::before').display),'block');
      const box=await clock.boundingBox(),status=await $('#status').boundingBox();
      assert(box.x+box.width<status.x+status.width/2-42);
      await shot('home');
      await drag();await route('lock');
      assert(await $('#drawer').isHidden(),'A swipe must only open notifications');
      await tap('.unlock');await route('home');
      await tap('#status');await route('lock');
      await tap('.unlock');await route('home');
      await tap(indicator);await checkDialog();
      await shot('active');
      const first=await duration();
      await p.waitForTimeout(1400);
      assert(await duration()>first);
      assert(await clock.evaluate(b=>b.isConnected));
      await close();
      await tap('.desktop [data-app=settings]');await route('settings');
      await tap('#cast-history');await checkDialog();
    }
    await tap('#cast-stop');await $('#drawer').waitFor({state:'hidden'});
    assert.equal(await p.evaluate(()=>window.stops),1);
    assert(await $(indicator).isHidden());
    if(early){await tap('.unlock');await route('home')}
    await tap('#status');await route('lock');
    await tap('.unlock');await route(early?'home':'settings');
    if(early)await tap('.desktop [data-app=settings]');
    await route('settings');
    await tap('#cast-history');await checkDialog();
    await shot('ended');
    const end=await $('#cast-end').innerText(),elapsed=await duration();
    assert.equal(seconds(end)-seconds('19:59:00'),elapsed);
    assert(await $('#cast-stop').isHidden());
    await p.reload();await route('settings');
    await tap('#cast-history');await checkDialog();await p.waitForTimeout(1150);
    assert.equal(await duration(),elapsed,'Stopped time should be fixed after reload');
    assert.equal(await $('#cast-end').innerText(),end);
    assert(await $(indicator).isHidden());
    assert(await $('#cast-stop').isHidden());
    assert.deepEqual(errors,[]);
    console.log('PASS cast',width,height,early?'lock':'settings',end);
  }catch(error){
    await p.screenshot({path:join(tmpdir(),'706-cast-error-'+width+'.png')}).catch(()=>{});
    console.error(width,height,errors);
    throw error;
  }finally{await ctx.close()}
}
try{
  await exercise(390,844,true,false);
  await exercise(320,568,true,true);
  await exercise(1280,840,false,false);
  await exercise(844,390,true,false);
}finally{await browser.close()}
