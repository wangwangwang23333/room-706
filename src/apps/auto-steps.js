// Only simulated controls within this game's phone are addressable. Manual
// takeover aborts the outstanding gesture and prevents any further clicks.
export function startSteps(G){
  const phone=document.getElementById('phone');
  const stop=new AbortController(),{signal}=stop;
  const overlay=document.createElement('aside');
  overlay.className='z-working';
  overlay.innerHTML='<div role="status"><b>CodeZ</b><span>正在接手…</span><button id="z-pause">暂停</button><button type="button" id="z-cancel">我来接手</button></div><i></i>';
  phone.append(overlay);
  const label=overlay.querySelector('span'),dot=overlay.querySelector('i');
  const cancel=()=>stop.abort(),pause=overlay.querySelector('#z-pause');
  let paused=false;
  pause.onclick=()=>{
    paused=!paused;pause.textContent=paused?'继续':'暂停';
    pause.setAttribute('aria-pressed',String(paused));
  };
  overlay.querySelector('#z-cancel').onclick=cancel;
  dot.hidden=true;
  const interrupt=e=>{
    if(e.isTrusted&&!overlay.contains(e.target))cancel();
  };
  phone.addEventListener('pointerdown',interrupt,{capture:true,signal});
  window.addEventListener('keydown',interrupt,{capture:true,signal});
  window.addEventListener('popstate',cancel,{signal});
  function delay(ms){
    signal.throwIfAborted();
    return new Promise((resolve,reject)=>{
      const timer=setTimeout(()=>{signal.removeEventListener('abort',cancelWait);resolve()},ms);
      function cancelWait(){clearTimeout(timer);reject(signal.reason)}
      signal.addEventListener('abort',cancelWait,{once:true});
    });
  }
  async function wait(ms){
    await delay(ms);
    while(paused||document.hidden)await delay(110);
  }
  function explain(text,ms=2650){
    label.textContent=text;
    dot.hidden=true;
    overlay.classList.add('upper');
    return wait(ms);
  }
  async function find(selector,timeout=2800){
    const end=performance.now()+timeout;
    do{
      signal.throwIfAborted();
      const el=Array.from(phone.querySelectorAll(selector)).find(x=>x.getClientRects().length&&!x.disabled);
      if(el)return el;
      await wait(70);
    }while(performance.now()<end);
    throw new Error('CodeZ 找不到当前操作 '+selector);
  }
  function point(x,y,caption){
    const r=phone.getBoundingClientRect();
    label.textContent=caption;
    overlay.classList.toggle('upper',y>r.bottom-105);
    dot.style.left=(x-r.left)+'px';
    dot.style.top=(y-r.top)+'px';
    dot.hidden=false;
  }
  async function focus(selector,caption){
    const el=await find(selector);
    el.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});
    await wait(90);
    const b=el.getBoundingClientRect();
    point(b.left+b.width/2,b.top+b.height/2,caption);
    await wait(Math.max(670,caption.length*85));
    if(!el.isConnected)throw new Error('操作界面已切换 '+selector);
    return el;
  }
  async function click(selector,caption){
    const el=await focus(selector,caption);
    el.click();
    await wait(315);
  }
  async function input(selector,value,caption){
    const el=await focus(selector,caption);
    el.value=value;
    for(const type of ['input','change'])el.dispatchEvent(new Event(type,{bubbles:true}));
    await wait(370);
  }
  async function go(route,caption){
    signal.throwIfAborted();
    label.textContent=caption;dot.hidden=true;
    G.go(route);
    await wait(860);
  }
  async function drag(selector,start,end,caption){
    const el=await find(selector),b=el.getBoundingClientRect();
    function dispatch(type,t){
      const x=b.left+b.width*(start[0]+(end[0]-start[0])*t);
      const y=b.top+b.height*(start[1]+(end[1]-start[1])*t);
      point(x,y,caption);
      el.dispatchEvent(new PointerEvent(type,{bubbles:true,clientX:x,clientY:y,
        isPrimary:true,pointerId:711,pointerType:'touch',button:0,buttons:type==='pointerup'?0:1}));
    }
    dispatch('pointerdown',0);
    try{
      for(let i=1;i<=15;i++){await wait(66);dispatch('pointermove',i/15)}
      dispatch('pointerup',1);await wait(550);
    }catch(error){dispatch('pointercancel',0);throw error}
  }
  return {go,click,focus,input,drag,wait,find,signal,explain,
    dispose(){cancel();overlay.remove()}};
}
