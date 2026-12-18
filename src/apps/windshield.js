const rand=(a,b)=>a+Math.random()*(b-a);
const clamp=v=>Math.max(0,Math.min(1,v));

export function mountWindshield(canvas) {
  const ctx=canvas.getContext('2d');
  if(!ctx) return ()=>{};
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  let w=0,h=0,top,bottom,lanes,rain,specks;
  let visible=false,disposed=false,frame=0,last=0,time=0;

  // The bead refracts sky and road light on opposite sides of its rim.
  function bead(x,y,r,stretch,alpha) {
    if(alpha<=0) return;
    ctx.globalAlpha=alpha;
    const ry=r*stretch;
    ctx.beginPath();
    ctx.ellipse(x,y,r,ry,0,0,2*Math.PI);
    ctx.fillStyle='#06152294';
    ctx.fill();
    ctx.strokeStyle='#aecfe775';
    ctx.lineWidth=.64;
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(x-r*.14,y+ry*.48,r*.53,r*.42,0,0,2*Math.PI);
    ctx.fillStyle=y>h*.47?'#ffd5acde':'#dbf4ffde';
    ctx.fill();
    if(r>1.6) {
      ctx.beginPath();
      ctx.ellipse(x,y,r*.82,ry*.88,0,3.6,4.7);
      ctx.strokeStyle='#deefffbb';
      ctx.stroke();
    }
  }

  function stream(i,count) {
    // Stratify horizontally so both side windows get moving water.
    const x=(i+rand(.08,.92))*w/count, y=rand(top+6,top+(bottom-top)*.32);
    const drift=rand(-6,6);
    const drops=[.19,.42,.69].map(t=>({
      x:x+drift*t+rand(-2,2),y:y+(bottom-y)*(t+rand(-.06,.06)),r:rand(.9,1.8)
    }));
    return {x,y,drops,age:0,delay:rand(.4,4.8),speed:0,r:rand(1.55,2.35),
      phase:rand(0,6.28),flow:rand(.58,1.15),trail:[]};
  }

  // Draw the entire fading wake in two strokes, even during a long slide.
  function wake(d) {
    const points=d.trail;
    while(points.length && time-points[0].t>1.4) points.shift();
    if(points.length<2) return;
    const a=points[0],b=points[points.length-1];
    const alpha=clamp((bottom-b.y)/48)*clamp(1-(time-b.t)/1.4);
    if(!alpha) return;
    ctx.globalAlpha=alpha;
    const path=new Path2D();
    path.moveTo(a.x,a.y);
    for(let i=1;i<points.length;i++)path.lineTo(points[i].x,points[i].y);
    const shade=ctx.createLinearGradient(0,a.y,0,b.y);
    shade.addColorStop(0,'#10202c00');
    shade.addColorStop(1,'#0b20305e');
    ctx.lineWidth=d.r*1.25;
    ctx.strokeStyle=shade;
    ctx.stroke(path);
    const glint=ctx.createLinearGradient(0,a.y,0,b.y);
    glint.addColorStop(0,'#bceaff00');
    glint.addColorStop(1,'#d7f4ff78');
    ctx.lineWidth=.84;
    ctx.strokeStyle=glint;
    ctx.translate(-d.r*.42,0);
    ctx.stroke(path);
    ctx.translate(d.r*.42,0);
  }

  function run(d,dt) {
    d.age+=dt;
    const fade=clamp(d.age*3);
    if(d.age>d.delay) {
      // Surface tension checks a slow slide until a smaller drop joins it.
      const v=(21+20*Math.sin(d.age*4+d.phase)+d.r*5)*d.flow;
      d.speed+=(v-d.speed)*dt*3;
      d.y+=d.speed*dt;
      d.x+=Math.sin(d.y*.14+d.phase)*5*dt;
      const target=d.drops[0];
      if(target && target.y-d.y<18) {
        d.x+=(target.x-d.x)*dt*7;
        if(target.y-d.y<d.r) {
          d.drops.shift();
          d.r=Math.min(3.1,Math.hypot(d.r,target.r));
          d.speed+=rand(46,88);
        }
      }
      if(d.y<bottom) d.trail.push({x:d.x,y:d.y,t:time});
    }
    wake(d);
    for(const p of d.drops) bead(p.x,p.y,p.r,1.32,fade*.76);
    bead(d.x,d.y,d.r,1.22+d.speed*.005,fade*clamp((bottom-d.y)/50));
  }

  function speck() {
    return {x:rand(0,w),y:rand(top+4,bottom-4),r:rand(.48,1.38),age:0,life:rand(6,19)};
  }

  function draw(dt) {
    time+=dt;
    ctx.clearRect(0,top-15,w,bottom-top+30);
    ctx.strokeStyle='#c4e6ff';
    ctx.lineWidth=.74;
    for(const p of rain) {
      p.y+=p.v*dt;
      p.x-=p.v*dt*.105;
      if(p.y>bottom) {p.y=top;p.x=rand(0,w+(bottom-top)*.105)}
      ctx.globalAlpha=.23*clamp((p.y-top)/32)*clamp((bottom-p.y)/60);
      ctx.beginPath();
      ctx.moveTo(p.x,p.y);
      ctx.lineTo(p.x+1,p.y-p.v*.023);
      ctx.stroke();
    }
    for(let i=0;i<specks.length;i++) {
      const p=specks[i];
      p.age+=dt;
      const fade=clamp(p.age*5)*clamp(p.life-p.age);
      bead(p.x,p.y,p.r,1.28,fade*.62);
      if(p.age>=p.life) specks[i]=speck();
    }
    for(let i=0;i<lanes.length;i++) {
      const d=lanes[i];
      run(d,dt);
      if(d.y>=bottom && !d.trail.length) lanes[i]=stream(i,lanes.length);
    }
    ctx.globalAlpha=1;
  }

  function tick(now) {
    if(now-last>=32) {
      draw(last?Math.min((now-last)/1000,.08):0);
      last=now;
    }
    frame=requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    last=0;
    if(disposed||!visible||document.hidden||!w||!h) return;
    if(motion.matches) ctx.clearRect(0,0,w,h);
    else frame=requestAnimationFrame(tick);
  }
  const resize=new ResizeObserver(()=>{
    if(disposed) return;
    w=canvas.clientWidth; h=canvas.clientHeight;
    if(!w||!h) return sync();
    // Cap the backing buffer on high-DPI desktops and ultrawide screens.
    const ratio=Math.min(devicePixelRatio||1,1.8,Math.sqrt(1800000/(w*h)));
    canvas.width=Math.round(w*ratio);
    canvas.height=Math.round(h*ratio);
    ctx.scale(canvas.width/w,canvas.height/h);
    top=h*.18;
    bottom=h*.62;
    const count=Math.min(25,Math.max(4,Math.round(w/84)));
    const area=Math.min(5,w*h/(390*844));
    lanes=Array.from({length:count},(_,i)=>{
      const d=stream(i,count);
      if(i===0||i===count-1||i%4===2)d.delay=rand(.08,.65);
      return d;
    });
    rain=Array.from({length:Math.round(22*area)},()=>({x:rand(0,w),y:rand(top,bottom),v:rand(260,510)}));
    specks=Array.from({length:Math.round(24*area)},()=>{
      const p=speck(); p.age=rand(.2,p.life); return p;
    });
    sync();
  });
  const view=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()});
  resize.observe(canvas);
  view.observe(canvas);
  motion.addEventListener('change',sync);
  document.addEventListener('visibilitychange',sync);
  return ()=>{
    disposed=true;
    cancelAnimationFrame(frame);
    resize.disconnect();
    view.disconnect();
    motion.removeEventListener('change',sync);
    document.removeEventListener('visibilitychange',sync);
    ctx.clearRect(0,0,w,h);
  };
}
