// The camera is 1.55m above a three-lane elevated road. Project fixed objects
// from travelled metres; nearby cars brake on slightly different schedules.
const pi=Math.PI,clamp=x=>Math.max(0,Math.min(1,x));
const lampColor='#ffd5a1';
const beam=(ctx,x,y,r,color,opacity)=>{
  const grad=ctx.createRadialGradient(x,y,0,x,y,r);
  grad.addColorStop(0,color);grad.addColorStop(.25,color+'6b');grad.addColorStop(1,color+'00');
  ctx.fillStyle=grad;ctx.globalAlpha=opacity;ctx.fillRect(x-r,y-r,2*r,2*r);ctx.globalAlpha=1;
};
function car(ctx,x,y,k,color,brake){
  ctx.save();ctx.translate(x,y);ctx.scale(k,k);
  ctx.fillStyle='#091220cf';ctx.beginPath();ctx.ellipse(0,0,54,7,0,0,2*pi);ctx.fill();
  for(const side of [-1,1]){
    ctx.fillStyle='#030917';ctx.fillRect(side*36-7,-13,14,14);
  }
  ctx.fillStyle=color;ctx.beginPath();
  ctx.moveTo(-48,-6);ctx.lineTo(-49,-35);ctx.lineTo(-40,-43);ctx.lineTo(-33,-60);
  ctx.bezierCurveTo(-22,-67,22,-67,33,-60);ctx.lineTo(40,-43);ctx.lineTo(49,-35);
  ctx.lineTo(48,-6);ctx.quadraticCurveTo(0,1,-48,-6);ctx.fill();
  ctx.fillStyle='#122135';ctx.beginPath();ctx.moveTo(-36,-43);ctx.lineTo(-30,-59);
  ctx.quadraticCurveTo(0,-64,30,-59);ctx.lineTo(36,-43);ctx.fill();
  ctx.strokeStyle='#97acbf9c';ctx.stroke();
  ctx.fillStyle='#0f1928ce';ctx.fillRect(-46,-14,92,8);
  ctx.fillStyle='#4165a2';ctx.fillRect(-11,-26,22,8);
  ctx.fillStyle='#acd8fb';ctx.fillRect(-9,-24,15,1.4);
  ctx.fillStyle='#f53724';ctx.fillRect(-12,-44,24,2);
  for(const side of [-1,1]){
    ctx.fillStyle='#8b221e';ctx.fillRect(side*34-12,-36,24,10);
    ctx.fillStyle=brake>.5?'#ffcfa7':'#ff5847';ctx.fillRect(side*34-11,-35,22,3);
    ctx.fillStyle='#f43526';ctx.fillRect(side*42-3,-36,6,9);
    beam(ctx,side*36,-32,33,'#ff341e',.34+brake*.46);
    const light=ctx.createLinearGradient(0,0,0,89);
    light.addColorStop(0,'#ff351f77');light.addColorStop(1,'#ff361700');
    ctx.fillStyle=light;ctx.globalAlpha=.28+.67*brake;
    ctx.fillRect(side*35-9,1,18,89);ctx.globalAlpha=1;
  }
  ctx.restore();
}
export function highway(ctx,width,metres,elapsed){
  const f=Math.max(462,Math.min(765,width*.57));
  const grad=ctx.createLinearGradient(0,460,0,610);
  grad.addColorStop(0,'#51677a');grad.addColorStop(.48,'#25384a');grad.addColorStop(1,'#132132');
  ctx.fillStyle=grad;ctx.fillRect(-width/2,460,width,192);
  const rule=(x,y,a,b,width,tint)=>{
    ctx.strokeStyle=tint;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke();
  };
  for(const side of [-1,1]){
    const x=side*6.2;
    for(const [elevation,weight,color] of [[.35,6,'#102333'],[1,7,'#182938'],[1.15,2,'#7a9eb0']]){
      rule(0,460,x*210,460+210*(1.55-elevation),weight,color);
    }
    for(let j=20;j>0;j--){
      const d=j*6-metres%6;
      if(d<2)continue;
      const p=f/d,y=460+p*.40;
      rule(x*p,y,x*p,460+1.55*p,p*.13,'#162937');
      ctx.fillStyle='#ffc67b';ctx.fillRect(x*p,y+p*.12,Math.max(1,.105*p),Math.max(1,p*.12));
      const q=f/(d+2.3);
      rule(side*p*1.69,460+p*1.55,side*q*1.69,460+q*1.55,p*.083,'#ccd6d87f');
    }
    for(let i=8;i>=0;i--){
      const z=12+side*2+27*i-(metres+9)%27;
      if(z<2)continue;
      const p=f/z,px=side*6.05*p,sy=460-3.73*p,lx=side*4.98*p;
      if(Math.abs(lx)>width*.56+120)continue;
      rule(px,460+p,px,sy,p*.092,'#142735');
      rule(px,sy,lx,sy,p*.087,'#283845');
      beam(ctx,lx,sy,p*1.16,lampColor,.7);
      ctx.fillStyle='#fff0cf';ctx.fillRect(lx-p*.18,sy-p*.035,p*.36,p*.07);
    }
  }
  for(let n=15;n>=0;n--)for(let lane=-1;lane<=1;lane++){
    const phase=lane*2.4+n*.67;
    const z=8.7+n*8+(lane===1?-3.1:lane===-1?2.5:0)+.97*Math.sin(elapsed*.285+phase);
    const k=f/z,x=k*(3.35*lane-.08+n*.012),y=460+k*1.55;
    if(Math.abs(x)>width*.5+k)continue;
    const brake=clamp(.4-Math.cos(elapsed*.285+phase)*.68);
    car(ctx,x,y,k*.018,['#1c3045','#38404c','#577288','#19283a','#96756a'][(n*2+lane+6)%5],brake);
  }
}
