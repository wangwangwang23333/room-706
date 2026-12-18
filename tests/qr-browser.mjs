// Standalone mobile gestures + mouse checks. All requests are fulfilled from local source files.
import {chromium} from 'playwright';
import {existsSync, readFileSync} from 'node:fs';
import {join} from 'node:path';
import assert from 'node:assert/strict';

const cached=join(process.env.HOME||'', 'Library/Caches/ms-playwright/chromium_headless_shell-1178/chrome-mac/headless_shell');
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM||(existsSync(cached)?cached:undefined)});
const shell=`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="stylesheet" href="/core/base.css"><link rel="stylesheet" href="/puzzles/qr/qr.css">
<div id="phone"><div id="status">20:13</div><div id="nav"><strong>照片</strong></div><div id="screen"><article class="page"></article></div><div id="home"><span></span></div></div>
<script type="module">
import register from '/puzzles/qr/qr.js';
window.G={register(k,d){this.d=d}, save(o){Object.assign(this.state,o)},state:{boxPhoto:true},onBack(fn){this.back=fn},toast(m){this.toasted=m},go(k){this.next=k},share(k){this.shared=k}};
register(G);
window.mount=()=>{window.dispose?.();window.dispose=G.d.render(document.querySelector('.page'))};
mount();
</script>`;

async function exercise(width,height,reverse){
  const mobile=width<600;
  const ctx=await browser.newContext({viewport:{width,height},hasTouch:mobile,isMobile:mobile,locale:'zh-CN'});
  const p=await ctx.newPage(),errors=[];
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  p.setDefaultTimeout(2200);
  await p.route('**/*',route=>{
    const path=new URL(route.request().url()).pathname;
    if(path==='/')return route.fulfill({contentType:'text/html',body:shell});
    if(!/^\/(core\/base\.css|puzzles\/qr\/[a-z]+\.(?:js|css))$/.test(path))return route.abort();
    return route.fulfill({contentType:path.endsWith('css')?'text/css':'text/javascript',body:readFileSync('src'+path)});
  });
  await p.goto('http://127.0.0.1/');
  const shot=async name=>{
    const overflow=await p.locator('.q7').evaluate(e=>[e.scrollWidth-e.clientWidth,e.scrollHeight-e.clientHeight]);
    assert(overflow.every(v=>v<3),name+' overflow '+overflow);
    if(process.env.SCREENSHOTS)await p.screenshot({path:join(process.env.SCREENSHOTS,'qr-'+width+'-'+name+'.png')});
  };
  const device=mobile?await ctx.newCDPSession(p):null;
  const touch=(type,points)=>device.send('Input.dispatchTouchEvent',{type,touchPoints:points.map(([x,y],id)=>({x,y,id}))});
  const btn=a=>p.locator('[data-q7="'+a+'"]').last();
  const tap=a=>mobile?btn(a).tap():btn(a).click();
  const st=()=>p.evaluate(()=>G.state);
  async function hold(sel){
    const r=await p.locator(sel).boundingBox();
    const x=r.x+r.width/2,y=r.y+r.height/2;
    if(mobile)await touch('touchStart',[[x,y]]);
    else{await p.mouse.move(x,y);await p.mouse.down()}
    await p.waitForTimeout(565);
    if(mobile)await touch('touchEnd',[]);
    else await p.mouse.up();
  }
  async function drag(a,b,c,d){
    const r=await p.locator('.q7-paper').boundingBox();
    const x=u=>r.x+u*r.width,y=v=>r.y+v*r.height;
    if(mobile){
      await touch('touchStart',[[x(a),y(b)]]);
      for(let i=1;i<=10;i++)await touch('touchMove',[[x(a+(c-a)*i/10),y(b+(d-b)*i/10)]]);
      await touch('touchEnd',[]);
    }else{
      await p.mouse.move(x(a),y(b));await p.mouse.down();
      await p.mouse.move(x(c),y(d),{steps:10});await p.mouse.up();
    }
  }
  const from=reverse?'chat':'home',to=reverse?'home':'chat';
  const crops={home:{source:'snap-1',time:'20:12'},chat:{source:'chat',time:'20:14'}};
  await p.locator('.q7-empty').waitFor();
  assert.equal(await p.locator('.q7-paper,.q7-thumb').count(),0);
  assert(!(await st()).qrSeen);
  await p.evaluate(({from,to,crops})=>{
    G.state.crops={[from]:crops[from]};
    G.state.qrDesk={key:to};
    mount();
  },{from,to,crops});
  await shot('single');
  assert.equal((await st()).qrDesk.key,from);
  assert.equal(await btn(to).count(),0);
  assert.equal(await p.locator('.q7-thumb svg[aria-label="校正后的局部"]').count(),1);
  assert.equal(await p.locator('.q7-date span').textContent(),crops[from].time);
  await drag(reverse?.2:.8,.5,reverse?.8:.2,.5);
  await p.locator('.q7-paper').press(reverse?'ArrowLeft':'ArrowRight');
  assert.equal((await st()).qrDesk.key,from);
  assert.equal(await btn(to).count(),0);
  await tap('more');
  assert.equal(await btn('extract').count(),0);
  await tap('info');
  assert((await p.locator('.q7-info').textContent()).includes(crops[from].time));
  await tap('close');
  await tap('share');assert.equal(await p.evaluate(()=>G.shared),'qr');
  await tap('favorite');await tap('read');assert(!(await st()).qrWon);
  await p.evaluate(crops=>{G.state.crops=crops;mount()},crops);
  assert.equal(await p.locator('.q7-thumb').count(),2);
  await shot('pair');
  await tap('edit');
  assert(await btn('paste').isDisabled());
  await tap('read');assert(!(await st()).qrWon);
  await tap('plus');await tap('less');await tap('select');
  if(reverse)await drag(.5,.054,.5,.5);
  else await drag(.946,.5,.5,.5);
  await shot('crop');
  const region=await p.locator('.q7-paper').innerHTML();
  await p.evaluate(()=>mount());
  assert.equal(await p.locator('.q7-paper').innerHTML(),region);
  await tap('cut');assert.equal((await st()).qrDesk.key,from);
  await tap('undo');assert.equal((await st()).qrDesk.clip,null);
  await tap('redo');assert((await st()).qrDesk.clip);
  if(mobile)await tap(to);
  else await p.evaluate(to=>{G.state.qrDesk.key=to;mount()},to);
  assert.equal((await st()).qrDesk.key,to);
  assert(await btn('paste').isEnabled());
  assert.equal(await btn('edit').count(),0);
  await tap('read');assert(!(await st()).qrWon);
  await tap('paste');await tap('read');assert(!(await st()).qrWon);
  await tap(reverse?'left':'turn');await tap('read');assert(!(await st()).qrWon);
  if(reverse)await drag(.5,.5,.74,.5);
  else await drag(.5,.5,.5,.26);
  await shot('joined');
  await tap('undo');await tap('read');assert(!(await st()).qrWon);
  await tap('redo');await tap('del');await tap('read');assert(!(await st()).qrWon);
  await tap('undo');
  await tap('done');await shot('saved');
  if(reverse)await hold('.q7-paper');else await tap('read');
  await p.locator('.q7-menu:not([hidden]) [data-q7=open]').waitFor();
  assert((await st()).qrWon);
  await shot('success');
  await tap('open');assert.equal(await p.evaluate(()=>G.next),'relay');
  // A restored route after a change of source must not reveal a prior layer.
  await p.evaluate(k=>{delete G.state.crops[k];mount()},from);
  assert.equal(await btn(from).count(),0);
  assert.equal((await st()).qrDesk.clip,null);
  assert.deepEqual((await st()).qrDesk.layers[to],[]);
  await tap('edit');
  assert(await btn('paste').isDisabled());
  assert(await btn('undo').isDisabled());
  assert.deepEqual(errors,[]);
  console.log('QR',width,height,from,'→',to,'passed');
  await ctx.close();
}
try{
  for(const args of [[390,844,false],[320,568,true],[1280,780,false]])await exercise(...args);
}finally{await browser.close()}
