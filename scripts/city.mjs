import {writeFileSync} from 'node:fs';
let seed=706;
function rnd(){seed=48271*seed%2147483647;return seed/2147483647}
const rep=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const pick=a=>a[Math.floor(rnd()*a.length)];
const rect=(x,y,w,h,c,op=1)=>`<rect x="${x|0}" y="${y|0}" width="${w|0}" height="${h|0}" fill="${c}" opacity="${op}"/>`;
function skyline(count,body,minH,maxH,winW,contrast){
 return rep(count,i=>{
  let w=Math.ceil(450/count+5+rnd()*12),x=-8+i*450/count|0,h=minH+Math.floor(rnd()*(maxH-minH)),y=412-h;
  if(x>150&&x<290)y+=Math.floor(h*.46);
  return rect(x,y,w,h,body)+rect(x+3,y-7,w*.6,7,body)+rect(x+11,y-18,1,14,body)+
  rect(x+10,y-19,2,2,'#ef8060',.75)+rect(x,y,w*.24,h,'#051523',.3)+
  rep(1+h/7|0,row=>rep(w/(winW+3)|0,col=>{
    if(rnd()<.63)return '';
    return rect(x+3+col*(winW+3),y+5+row*7,winW,2,pick(['#eed2a6','#9fd9dc','#95c7d6','#fdf5ce']),pick(contrast))
  }));
 });
}
function lamp(x,y,s){
 return `<g transform="translate(${x} ${y}) scale(${s} ${Math.abs(s)})"><path d="M0 0V-153Q0-174 50-174" fill="none" stroke="#0b2031" stroke-width="4"/><path d="M0-158Q0-174 50-174" fill="none" stroke="#72838a"/><circle cx="53" cy="-172" r="64" fill="url(#orange)"/><rect x="39" y="-175" width="27" height="5" fill="#fff5cf" rx="2"/></g>`;
}
function car(x,y,s,c){
 return `<g transform="translate(${x} ${y}) scale(${s})">
 <ellipse cy="2" rx="51" ry="6" fill="#0c141e" opacity=".77"/>
 <path fill="${c}" d="M-44 0l-3-6v-23l9-8 9-19 14-3h34l14 4 8 20 6 6v21l-3 8z"/>
 <path d="M-34-36l6-18 14-2h32l12 3 6 17z" fill="#101f32"/><path d="M-33-36l5-18 14-2h32l12 3" fill="none" stroke="#8caaba"/>
 <path d="M-40-31Q0-28 41-31M-42-8h84" stroke="#b3b3aa" stroke-opacity=".45" fill="none"/>
 <rect x="-11" y="-17" width="22" height="7" rx="2" fill="#365379"/><path stroke="#7396ad" d="M-9-13H9"/>
 <path d="M-10-40h20" stroke="#ff472d" stroke-width="2"/>
 ${[-1,1].map(dir=>`<g transform="scale(${dir} 1)"><path d="M19-26l25-2v10l-20-1z" fill="#ea2b26"/><path d="M25-24l18-1" stroke="#ffede2" stroke-width="2.6"/><ellipse cx="35" cy="-23" rx="41" ry="27" fill="url(#red)"/><path d="M24 7l-7 95 20-3 1-93z" fill="url(#ref)" opacity=".68" filter="url(#glaze)"/></g>`).join('')}</g>`;
}
const asset=`<svg xmlns="http://www.w3.org/2000/svg" width="440" height="900" viewBox="0 0 440 900">
<defs>
 <linearGradient id="sky" x2="0" y2="1"><stop stop-color="#091624"/><stop offset=".63" stop-color="#204056"/><stop offset="1" stop-color="#73818d"/></linearGradient>
 <linearGradient id="road" x2="0" y2="1"><stop stop-color="#536477"/><stop offset=".55" stop-color="#162838"/><stop offset="1" stop-color="#081419"/></linearGradient>
 <linearGradient id="ref" x2="0" y2="1"><stop stop-color="#ff4b33"/><stop offset="1" stop-color="#f0442a" stop-opacity="0"/></linearGradient>
 <radialGradient id="orange"><stop stop-color="#fff3b6"/><stop offset=".14" stop-color="#ffc988" stop-opacity=".65"/><stop offset=".46" stop-color="#ff9f48" stop-opacity=".24"/><stop offset="1" stop-color="#f4a85f" stop-opacity="0"/></radialGradient>
 <radialGradient id="red"><stop stop-color="#ffb66f"/><stop offset=".13" stop-color="#ff5037" stop-opacity=".62"/><stop offset="1" stop-color="#ff1407" stop-opacity="0"/></radialGradient>
 <filter id="glaze" x="-100%" width="300%"><feGaussianBlur stdDeviation="4"/></filter>
 <filter id="fog"><feGaussianBlur stdDeviation="1.7"/></filter>
</defs>
${rect(0,0,440,410,'url(#sky)')}
<g filter="url(#fog)">${skyline(21,'#425c71',50,112,2,[.45,.25,.17])}</g>
${skyline(14,'#243e55',62,185,3,[.5,.32,.22,.57])}
${skyline(9,'#0d2436',81,214,4,[.45,.8,.58,.22])}
<g fill="#142435"><path d="M342 372V175l9-24h6v-18h1v18h9l9 26v201Z"/><path fill="#83b1c8" d="M348 191h1v140h-1zm25-7h1v128h-1z"/></g>
${rep(37,i=>rect(353,171+5*i,pick([6,12,13]),1,pick(['#619fbc','#f0ba7f','#a2cad3']),pick([.2,.5,.9,.14])))}
<circle cx="358" cy="134" r="2" fill="#fc7466"/>
<path fill="#0a1928" d="M0 279l141 84 76 32H0z"/><path d="M0 275l145 86 75 33" stroke="#7a96a8" stroke-width="2" fill="none"/>
${rect(0,393,440,507,'url(#road)')}
<path d="M0 368l184 23 35 10L0 460zm440 2-190 20-18 10 208 55" fill="#132739"/>
<path d="M0 416l185-21m255 24-186-25" stroke="#cae2ec" stroke-width="2"/>
${lamp(26,455,1.2)+lamp(406,446,-1.06)+lamp(108,428,.65)+lamp(338,426,-.58)+lamp(155,404,.35)+lamp(281,407,-.36)}
${rep(83,i=>rect(100+rnd()*263,386+rnd()*13,1+rnd()*5,2,pick(['#f05f3d','#d89857','#fac795']),.86))}
<path d="M223 394l-142 293m159-293 118 293" stroke="#bad7dc" stroke-width="4" stroke-dasharray="25 19" opacity=".6"/>
${rep(6,i=>car(233+6*i,397+i*i*2.4,.15+i*i*.022,pick(['#354858','#2b333e','#111e30']))+car(210-i*i*5,400+i*i*2.7,.13+i*i*.035,'#152839')+car(243+i*i*6,402+i*i*2.9,.16+i*i*.036,'#384854'))}
${car(194,512,1.32,'#182737')+car(22,578,1.64,'#364255')+car(450,590,2.12,'#18202b')}
<path d="M0 653q130-19 245-20t195 12v255H0" fill="#09131d"/>
${rep(265,()=>{const x=440*rnd()|0,y=660*rnd()|0,l=2+20*rnd()|0;return `<path d="M${x} ${y}l-${Math.ceil(l/4)} ${l}" stroke="#e0eced" opacity="${pick([.04,.075,.13,.18])}" stroke-width=".7"/>`})}
${rep(100,()=>`<g transform="translate(${440*rnd()|0} ${620*rnd()|0}) scale(${pick([.51,1.2,.98,.44])})"><ellipse rx="1.6" ry="2.7" fill="#1e3035" fill-opacity=".5" stroke="#c3ebeb" stroke-opacity=".21"/><circle cy="1.2" r=".8" fill="#f7e8ce" opacity=".4"/></g>`)}
</svg>`;
writeFileSync(new URL('../src/assets/traffic.svg',import.meta.url),asset);
