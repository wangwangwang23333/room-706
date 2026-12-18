// World coordinates use a 900-unit tall view. The vanishing line is at 414.
const H=900, bank=435, bottom=598;
const tau=2*Math.PI;
function randomStream(seed){
  return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
}
function surface(w,h){
  const el=document.createElement('canvas');
  el.width=Math.ceil(w);el.height=Math.ceil(h);
  return el.getContext('2d');
}
function gradient(c,x,y,u,v,stops){
  const g=c.createLinearGradient(x,y,u,v);
  for(const [at,tone] of stops)g.addColorStop(at,tone);
  return g;
}
function box(c,x,y,w,h,colour){
  c.fillStyle=colour;c.fillRect(x,y,w,h);
}
function line(c,points,colour,width=1,fill){
  c.beginPath();c.moveTo(points[0],points[1]);
  for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
  if(fill){c.fillStyle=fill;c.fill()}
  if(colour){c.strokeStyle=colour;c.lineWidth=width;c.stroke()}
}
function glow(c,x,y,rx,ry,colour,alpha){
  c.save();c.translate(x,y);c.scale(rx,ry);
  c.globalAlpha*=alpha;
  const g=c.createRadialGradient(0,0,0,0,0,1);
  g.addColorStop(0,colour+'ff');g.addColorStop(.15,colour+'aa');
  g.addColorStop(.45,colour+'42');g.addColorStop(1,colour+'00');
  box(c,-1,-1,2,2,g);c.restore();
}
function light(c,x,y,colour,size=1){
  glow(c,x,y,7*size,6*size,colour,.69);
  box(c,x-size*.75,y-size*.5,size*1.5,size,colour);
}

// Render broad, low rain clouds in a small separate buffer. Each octave
// stretches further along the bank than upwards.
function cloudDeck(c,w,r){
  const d=surface(Math.min(430,w*.3),128),a=d.canvas.width;
  const pic=d.createImageData(a,128);
  const texture=Float32Array.from({length:65536},()=>r()-.5);
  for(let y=0;y<128;y++)for(let x=0;x<a;x++){
    let v=0;
    for(let n=1;n<=16;n*=2){
      const u=(x+y*.3)*n/65,t=y*n/17;
      const i=Math.floor(u),j=Math.floor(t),f=u-i,g=t-j;
      const p=j*256+i;
      v+=((texture[p]*(1-f)+texture[p+1]*f)*(1-g)+(texture[p+256]*(1-f)+texture[p+257]*f)*g)/n;
    }
    const k=(y*a+x)*4;
    pic.data[k]=v<0?5:131;pic.data[k+1]=v<0?13:175;pic.data[k+2]=v<0?25:210;
    pic.data[k+3]=Math.abs(v)*(v<0?145:54)+r()*4;
  }
  d.putImageData(pic,0,0);
  c.drawImage(d.canvas,0,0,w,bank);
}
function sky(c,w,r){
  box(c,0,0,w,bottom,gradient(c,0,0,0,bottom,[
    [0,'#020712'],[.26,'#071627'],[.44,'#132e45'],[.60,'#365978'],
    [.69,'#66839a'],[.73,'#20374a'],[.84,'#0d2031'],[1,'#050f1b']
  ]));
  glow(c,w*.26,407,w*.38,195,'#e3a384',.58);
  glow(c,w*.72,374,w*.34,222,'#359ad4',.45);
  glow(c,w*.89,407,w*.24,123,'#e7835a',.58);
  cloudDeck(c,w,r);
  // Farthest silhouettes, softened into the low cloud.
  for(let row=0;row<2;row++){
    for(let x=-20;x<w;){
      const width=7+r()*22;
      const top=410-(row?20:30)-r()**2*(row?67:54)-13*Math.sin(x/84);
      box(c,x,top,width,427-top,row?'#254058':'#334f67');
      box(c,x+3,top-3,width*.59,3,'#344c62');
      if(r()<.26)light(c,x+4,top-5,'#ff7661',.82);
      for(let i=0;i<16;i++)box(c,x+1+r()*(width-2),top+r()*(418-top),1+r()*2,1,r()<.5?'#ffc481a0':'#99daff8c');
      x+=width+.5;
    }
  }
  box(c,0,304,w,110,gradient(c,0,304,0,414,[[0,'#6ba3bb00'],[1,'#76b2d375']]));
  for(let i=0;i<850;i++)box(c,w*r(),bank+r()*160,2+r()*33,.75,r()>.5?'#5c98bf16':'#05121c72');
}

// Facades have continuous floor plates, shorter banks of windows, and
// separate exposure on the narrow side facing the reflected city light.
function block(c,r,x,foot,w,h,kind=0){
  const y=foot-h,side=w*(.18+r()*.18),edge=w-side;
  const warm=r()<.42,glass=r()<.4;
  const hot=warm?'#ffb05e':'#6fddff',pale=warm?'#ffe4a9':'#b0e7ff';
  const rows=3.1+r()*3.2;
  const seam=kind===2||r()<.17;
  const concrete=glass?'#19374a':'#101e32';
  box(c,x,y,w,h,gradient(c,x,0,x+w,0,[[0,concrete],[.28,'#0c192b'],[.82,'#162838'],[1,'#294058']]));
  box(c,x+edge,y,side,h,'#071423b9');
  box(c,x+.75,y+.5,edge-1,.8,'#7eafc172');
  const topHeight=1+r()*7;
  box(c,x+w*.18,y-topHeight,w*.48,topHeight,concrete);
  if(h>62&&r()<.33){
    const spike=4+r()*12;
    box(c,x+w*.3,y-topHeight-spike,.95,spike,concrete);
    light(c,x+w*.3,y-topHeight-spike,'#ff553b',1.1);
  }
  const size=1.3+r()*1.65;
  const occ=.21+r()*.5;
  for(let f=y+2;f<foot-2;f+=rows){
    const active=r()<occ;
    const intensity=active?1:.34;
    box(c,x,f+rows*.68,w,.65,glass?'#42657a73':'#040c1aba');
    for(let p=1;p<w-1;p+=size+.93){
      if(r()<(active?.36:.72))continue;
      const a=p>edge?.37:.92;
      c.globalAlpha=a*intensity*(r()*.7+.21);
      box(c,x+p,f,Math.min(w-p,size),rows*.44,r()<.17?(warm?'#96ceeb':'#ffbf7d'):r()<.3?pale:hot);
    }
    c.globalAlpha=1;
    if(kind&&r()<.12)box(c,x+.4,f,w*.91,1,hot+'cb');
  }
  for(let p=1;p<edge;p+=size*2+.5)box(c,x+p,y,1,h,'#02172240');
  if(seam&&w>17){
    box(c,x+edge,y,1,h*.75,hot+'ad');
    box(c,x+1,y+2,.85,h*.84,hot+'6f');
    glow(c,x+edge,y+h*.24,7,h*.57,hot,.25);
  }
  if(kind||r()<.18){
    box(c,x+.4,y+.65,edge,1.6,hot);
    glow(c,x+edge*.48,y,edge,12,hot,.24);
  }
}

// The western bank has a stepped, copper-coloured crown.
function crown(c,r,x){
  glow(c,x,245,87,99,'#ff9360',.18);
  const tiers=[[30,224],[42,239],[51,262],[63,308]];
  for(const [w,top] of tiers){
    block(c,r,x-w/2,427,w,427-top);
    box(c,x-w/2,top,w*.77,2,'#ffc186');
    box(c,x-w/2+1,top,1.25,427-top,'#ffbd7e');
    box(c,x+w*.28,top,1.2,427-top,'#ffcb87bf');
    glow(c,x-w*.1,top,w*.8,10,'#ffac73',.42);
  }
  line(c,[x-15,224,x-11,212,x+7,212,x+15,224],null,1,'#0d1c2b');
  for(let n=-3;n<=2;n++)box(c,x+n*3,213,1.6,10,'#ffc575');
  box(c,x-2,198,1.4,14,'#0a1b2b');
  light(c,x-1.5,198,'#ff4836',1.8);
  glow(c,x-2,220,43,26,'#ff9457',.36);
}

// A tapered wireframe tower with two circular observation galleries.
function tower(c,cx){
  glow(c,cx,258,70,107,'#43cdff',.21);
  c.save();c.translate(cx,0);
  box(c,-1.4,177,2.8,57,'#11243a');
  box(c,-.6,184,1.2,45,'#f3b198');
  for(let n=0;n<4;n++)box(c,-2,186+n*8,4,3,'#142434');
  light(c,0,177,'#ff4a3f',2);
  glow(c,0,177,22,12,'#ed4934',.24);
  for(const [w,y] of [[6,201],[10,210],[14,215],[19,220]]){
    box(c,-w/2,y,w,230-y,'#10283d');
    box(c,-w/2,y,w,1.6,'#b2edff');
  }
  const radius=y=>9+Math.pow((y-308)/88,2)*11;
  const spine=y=>Math.sin((y-230)/53)*4;
  const hull=[];
  for(let y=227;y<=427;y+=4)hull.push(spine(y)-radius(y),y);
  for(let y=427;y>=227;y-=4)hull.push(spine(y)+radius(y),y);
  line(c,hull,'#60b6cd',.9,gradient(c,0,227,0,427,[[0,'#13547c'],[.45,'#072139'],[1,'#18597d']]));
  for(let y=236;y<=426;y+=4){
    const rad=radius(y);
    box(c,spine(y)-rad+1,y,rad*2-2,1.45,y%12?'#42aad058':'#84eff88f');
  }
  for(let n=0;n<16;n++){
    const arc=[];
    for(let y=228;y<=424;y+=4){
      const t=tau*n/16+(y-228)*.013;
      arc.push(spine(y)+Math.cos(t)*radius(y),y);
    }
    line(c,arc,n%4?'#5ecaea75':'#a3ffff',n%4?.8:1.25);
  }
  for(const [x,y,w] of [[0,223,14],[1.3,247,20],[3.6,275,11]]){
    c.save();c.translate(x,y);
    line(c,[-w,0,-w*.6,10,w*.6,10,w,0],null,1,'#0a1c2b');
    box(c,-w,-5,w*2,7,'#0c293c');
    box(c,-w,-6,w*2,1.5,'#8efaff');
    box(c,-w,2,w*2,1.6,'#bef7ff');
    for(let i=-w+1;i<w-1;i+=3.5)box(c,i,-3,2.4,4,'#ffd48e');
    glow(c,0,0,w*1.95,9,'#68dfff',.49);
    c.restore();
  }
  glow(c,3,315,21,108,'#39bbff',.2);
  c.restore();
}

function reflections(c,r,x,y,width,colour,bias=1){
  for(let i=0;i<46;i++){
    const t=r()**1.5,dx=(r()-.5)*(width+32*t);
    c.globalAlpha=(1-t)*(.09+r()*.48)*bias;
    box(c,x+dx,y+t*145,1+r()*(4+t*15),.45+r()*1.24,colour);
  }
  c.globalAlpha=1;
}
// Retain a small amount of bloom and soften the small window grid before
// the layer is cached. This never runs during a frame of the journey.
function soften(c,amount){
  const src=c.canvas;
  const reduced=surface(src.width*.36,src.height*.36);
  reduced.drawImage(src,0,0,reduced.canvas.width,reduced.canvas.height);
  c.save();c.resetTransform();c.globalAlpha=amount;
  c.drawImage(reduced.canvas,0,0,src.width,src.height);
  c.globalAlpha=.15;c.globalCompositeOperation='screen';
  c.drawImage(reduced.canvas,0,0,src.width,src.height);
  c.restore();
}

export function makeSkyline(width,height,ratio=1){
  const w=Math.max(630,Math.min(3220,width*H/Math.max(1,height)));
  const scale=Math.min(1.12,Math.max(.42,height*ratio/H),1920/w);
  const r=randomStream(706);
  // Keep both crowns visible beside the fixed-width phone on compact screens.
  const east=Math.min(.857,Math.max(.694,.5+244/width))*w;
  const west=Math.max(.136,Math.min(.278,.5-252/width-.028))*w;
  const layers=[];
  function layer(scroll,top,end,render,softness){
    // The extra strip to the left covers the entire 3.2 km journey.
    // There is no seam to wrap through, even if the user leaves and returns.
    const pad=Math.ceil(w*scroll)+3;
    const ctx=surface((w+pad+3)*scale,(end-top)*scale);
    ctx.scale(scale,scale);ctx.translate(pad,-top);
    render(ctx,pad);soften(ctx,softness);
    layers.push({image:ctx.canvas,scroll,top,end,pad});
  }
  layer(0,0,bottom,c=>sky(c,w+4,r),.42);
  layer(.032,134,bottom,(c,pad)=>{
    for(let x=-pad-12;x<w;){
      const bw=14+27*r();
      const tall=49+Math.pow(r(),1.75)*85;
      block(c,r,x,418,bw,tall,r()<.19?1:0);x+=bw+1+r()*6;
    }
    crown(c,r,west);
    tower(c,east);
    block(c,r,west-82,424,39,159,2);
    block(c,r,west+41,425,33,142,1);
    block(c,r,east+45,422,37,153,2);
    block(c,r,east-68,425,40,129);
    box(c,-pad,296,w+pad+4,133,gradient(c,0,296,0,429,[[0,'#45719000'],[.72,'#44678065'],[1,'#5490ac9c']]));
    reflections(c,r,west,438,42,'#ffa866');
    reflections(c,r,east,438,24,'#53dfff');
  },.38);
  layer(.127,236,bottom,(c,pad)=>{
    for(let x=-pad-30;x<w+35;){
      const bw=13+r()*38;
      const bh=30+r()**2*65+(Math.abs(x/w-.5)>.36?46:0);
      block(c,r,x,bank,bw,bh,r()<.18?1:0);
      if(r()<.52)reflections(c,r,x+bw*.5,438,bw*.64,r()<.5?'#ffbd7a':'#73ceff',.61);
      x+=bw*.95;
    }
    box(c,-pad,bank-9,w+pad+4,12,'#081724');
    for(let x=-pad;x<w;x+=r()*14+4){
      const col=r()<.75?'#ffb259':'#78d6fd';
      light(c,x,bank-6-r()*4,col,.6+r());
      if(r()>.55)reflections(c,r,x,441,5,col,.75);
    }
    box(c,-pad,341,w+pad+4,101,gradient(c,0,341,0,442,[[0,'#44627a00'],[1,'#5697af49']]));
    for(let i=0;i<14;i++){
      const x=r()*(w+pad)-pad;
      glow(c,x,408+r()*30,75+r()*128,38+r()*80,r()<.54?'#f98135':'#187eb8',.15);
    }
  },.29);
  return (ctx,distance=0)=>{
    const t=Math.max(0,Math.min(1,distance/3200));
    ctx.save();
    box(ctx,0,height*.662,width,height*.338,'#050f1b');
    for(const {image,scroll,top,end,pad} of layers){
      ctx.drawImage(image,(pad-w*scroll*t)*scale,0,w*scale,(end-top)*scale,
        0,height*top/H,width,height*(end-top)/H);
    }
    ctx.restore();
  };
}
