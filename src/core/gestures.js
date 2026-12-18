// Edges belong to the OS. Sliders, image tools and horizontal lists keep their own gestures.
export function mountGestures(phone,G,switcher,suppress){
  const home=phone.querySelector('#home'),status=phone.querySelector('#status');
  const unlock=()=>G.unlock();
  const homeAction=()=>{
    if(switcher.open())switcher.close();
    if(G.route==='lock')return unlock();
    if(G.route!=='home')G.go('home');
  };
  let action,timer;
  function cancel(){
    clearTimeout(timer);action=null;
  }
  function recent(){
    if(!action||action.kind!=='home'||G.route==='lock')return;
    action.done=true;suppress();switcher.show(G);
  }
  function begin(e){
    cancel();
    if(!e.isPrimary||e.button!==0||G.route==='intro'||phone.querySelector('#drawer').open)return;
    const target=e.target;
    let kind;
    if(home.contains(target))kind='home';
    else if(switcher.open())return;
    else if(status.contains(target))kind='status';
    else if(G.route==='lock')kind='unlock';
    else if(G.route!=='home'&&e.clientX-phone.getBoundingClientRect().left<19&&
      !target.closest('button,input,textarea,select,[data-material],canvas,[data-action],[contenteditable]'))kind='edge';
    if(!kind)return;
    action={kind,x:e.clientX,y:e.clientY,id:e.pointerId};
    if(kind==='home'||kind==='status') {
      (kind==='home'?home:status).setPointerCapture(e.pointerId);
      if(kind==='home')timer=setTimeout(recent,460);
    }
  }
  phone.addEventListener('pointerdown',begin);
  window.addEventListener('pointermove',e=>{
    if(!action||action.done||action.id!==e.pointerId)return;
    const dy=e.clientY-action.y,dx=e.clientX-action.x;
    if(action.kind==='home'&&Math.abs(dy)>10){
      clearTimeout(timer);
      if(dy<-40)timer=setTimeout(recent,235);
    }
    if(action.kind==='edge'&&Math.abs(dy)>Math.abs(dx)+12)cancel();
  });
  window.addEventListener('pointerup',e=>{
    if(!action||action.id!==e.pointerId)return;
    const {kind,x,y,done}=action,up=y-e.clientY,right=e.clientX-x;
    cancel();
    if(done){suppress();return}
    if(kind==='status'&&up<-36){suppress();G.notifications()}
    if(kind==='home'&&up>22){suppress();homeAction()}
    if(kind==='edge'&&right>62&&right>Math.abs(up)*1.8){suppress();G.back()}
    if(kind==='unlock'&&up>50&&up>Math.abs(right)*1.35){suppress();unlock()}
  });
  window.addEventListener('pointercancel',cancel);
  // Scrolling a long lock screen must reveal the lower notifications first.
  let lockTouch;
  phone.addEventListener('touchstart',e=>{
    lockTouch=null;
    if(G.route!=='lock'||e.touches.length!==1||e.target.closest('#home,#drawer'))return;
    const el=phone.querySelector('.page');
    if(el.scrollHeight-el.scrollTop-el.clientHeight<3)lockTouch=e.touches[0];
  },{passive:true});
  phone.addEventListener('touchend',e=>{
    const start=lockTouch,t=e.changedTouches[0];lockTouch=null;
    if(!start||G.route!=='lock'||start.clientY-t.clientY<52||Math.abs(t.clientX-start.clientX)>40)return;
    cancel();suppress();unlock();
  },{passive:true});
  status.setAttribute('role','button');status.tabIndex=0;status.setAttribute('aria-label','通知中心');
  status.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();G.notifications()}};
  status.onclick=()=>{if(!switcher.open())G.notifications()};
  home.onclick=homeAction;
  home.oncontextmenu=e=>e.preventDefault();
  home.title='轻触回到桌面，长按切换应用';
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&G.route!=='intro')G.back();
  });
}
