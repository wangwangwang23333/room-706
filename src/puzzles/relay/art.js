const ink='#23313c', dark='#15232e', skin='#ffc99a', hair='#382932', milk='#fff1cc';
const r=(x,y,w,h,fill,rx=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}"/>`;
const c=(x,y,rad,fill)=>`<circle cx="${x}" cy="${y}" r="${rad}" fill="${fill}"/>`;
const p=(d,fill)=>`<path d="${d}" fill="${fill}"/>`;
const l=(d,color=ink,w=2)=>`<path d="${d}" stroke="${color}" stroke-linecap="round" stroke-linejoin="round" stroke-width="${w}" fill="none"/>`;
const group=(items,tr='',cl='')=>`<g transform="${tr}" class="${cl}">${items}</g>`;
const rep=(num,fn)=>Array.from({length:num},(_,i)=>fn(i)).join('');
function wall(tone,side,trim) {
  return r(0,0,128,128,tone)+r(0,101,128,27,trim)+r(0,97,128,4,side)+
    p('M0 0H57L1 98H0Z M70 0h22l-56 97H14Z','#fff6c82f')+
    r(12,0,2,97,side)+r(112,0,2,97,side)+p('M18 128l24-27h2l-22 27Zm83 0-20-27h3l22 27Z','#34253124');
}
const blinds = (x,y,h)=>r(x,y,46,h,'#f9dc9e')+rep(7,i=>r(x,y+3+i*8,46,3,'#bc7447'))+r(x+30,y,3,h,'#915b43');
const plant = group(
  rep(7,i=>group(l('M0 0Q0-22 3-44','#2b584a',1.5)+p('M0-18Q-18-28 3-55Q22-30 0-18Z',i%2?'#50875e':'#28554c')+l('M0-10L3-48','#a0b569',1.2),'rotate('+(i*21-63)+') translate(0 '+(i%2?-10:0)+')'))+
  p('M-21-1H21L15 32H-14Z','#ae533d')+r(-23,-2,46,8,'#e28954',2)+p('M-12 6H1V32H-9Z','#cf7145'));
const seats = rep(2,j=>rep(6,i=>{
  const x=15+i*11, y=53+18*j;
  return r(x,y+3,10,14,'#172132',2)+r(x,y,10,11,'#993f3b',3)+r(x+1,y+1,8,2,'#f29d62',1)+r(x+1,y+10,8,3,'#572e39',1)+r(x,y+11,10,2,'#843435',1);
}));
const camera = r(-24,-15,47,30,dark,4)+r(-10,-20,19,6,ink,2)+r(-21,-12,40,6,'#a5b2a2')+c(2,0,15,ink)+c(2,0,11,'#8ca4a1')+c(2,0,9,'#193740')+c(5,-3,3,'#cee6cd')+r(-19,-10,6,4,milk);
const curtain = r(40,8,81,82,'#111f2d')+rep(5,i=>r(49+i*15,14,2,73,'#32455b'))+r(42,84,77,4,'#995739');
// Actors keep their hands down until their picture receives a greeting.
function actor(n,x,y,scale,coat,wrist,style) {
  const toward = [9,10].includes(n)?-1:1;
  const scarf = n===3||n===9;
  const glasses = n===8||n===10;
  let locks=p('M-26-4Q-27-32 0-32Q25-34 26-3L22 0L17-13Q3-7 -6-13L-4-8L-17-10L-21 4Z',hair);
  if(style==='bob') locks=p('M-25 8Q-33-31-1-33Q31-34 25 9L20 8L16-13L11-8L10-15L6-9L-16-10L-21 10Z',hair);
  if(style==='wave') locks+=rep(5,i=>c(-20+10*i,-17-6*Math.sin(i*.8),10,hair));
  if(style==='cap') locks+=p('M-26-13Q-23-38-4-36Q22-38 25-13Z','#d78d38')+r(-29,-18,56,9,'#ffbe49',4)+p('M4-16H15V-11H4Z',milk);
  const eyes=rep(2,i=>r(-10+i*21,-5,4,7,hair,2)+l('M'+(-12+i*21)+'-9q3-2 7 0',hair,1.8))+
    l('M-2 10q6 5 11-1',hair,2)+(glasses?l('M-18-6h18v10q-11 6-17-1ZM0-4h3M3-6h17v9q-7 6-16 1Z',ink,2.5):'');
  const face=group((scarf?r(-27,-9,55,45,hair,12)+c(-20,-26,12,hair):'')+
    c(-22,2,6,skin)+c(22,2,6,skin)+r(-22,-26,44,48,skin,19)+locks+
    r(-18,4,8,4,'#f3916d',2)+r(11,4,8,4,'#f3916d',2)+group(eyes,'','r7-eyes'),'','r7-head');
  const shirt=p('M-36 91L-33 49Q-32 31-12 29H12Q32 31 33 48L37 91Z',coat)+
    p('M-10 28V17H9V28L12 30Q1 43-12 30Z','#e6a279')+
    (n===8||n===9?l('M-13 31l13 18 13-18',milk,5):l('M-14 32q14 15 28 0',milk,3))+
    r(-24,48,14,10,milk,2)+r(-22,50,10,4,coat,1);
  const relaxed=group(l('M-21 44Q-42 58-39 85',coat,17)+l('M21 44Q36 59 40 85',coat,17),'','r7-rest');
  const moving=l('M-21 42Q-36 57-35 80',coat,17)+l('M22 43Q42 54 '+wrist,coat,17)+group(
    l('M0 0V-7M-5-4l-1-9M-1-6V-15M4-4l1-9M7-1l3-9M-6 0l-5-6',skin,3.7)+c(0,0,8,skin),
    'translate('+wrist+') rotate('+({2:60,3:165,9:60,10:135,16:4}[n]||0)+')');
  let arms=relaxed+group(moving,'','r7-reach');
  if(n===8) arms=group(l('M-15 31L0 69 14 31',ink,4)+l('M-24 45L-21 64M22 45L26 59',coat,17)+
    group(camera,'translate(4 58)')+c(-18,60,8,skin)+c(26,60,8,skin),'','r7-lens');
  return group(shirt+face+arms,`translate(${x} ${y}) scale(${scale*toward} ${scale})`,'r7-body');
}

function scene(n) {
  const warm=wall('#d29b68','#864c3d','#aa6244'), sea=wall('#72928a','#315f61','#955741');
  const flare=c(0,0,39,'#ffe7a85c')+c(0,0,23,'#ffecaa99')+
    p('M-3-7L0-32L4-7L21-20L8-3L34 0L8 4L21 20L4 8L0 32L-4 8L-21 20L-8 4L-34 0L-8-4L-21-20Z','#fffcea');
  switch(n) {
    case 1: return wall('#64786c','#405346','#a56b4d')+blinds(74,-1,57)+group(
      r(0,10,96,68,ink,4)+r(0,10,96,11,dark)+rep(5,i=>p(`M${5+i*18} 10h9l-6 11h-9Z`,milk))+
      group(r(0,-1,96,11,dark)+rep(5,i=>p(`M${5+i*18} -1h9l-6 11h-9Z`,milk)),'rotate(-15 0 10)')+
      c(5,15,3,'#8a9191')+l('M9 45H87M9 69H87M43 45V69',milk,1.3)+
      '<text x="10" y="41" fill="#fbeace" font-size="15" font-weight="bold">STUDIO 7</text><text x="10" y="61" fill="#faeac9" font-size="10" font-weight="600">TAKE</text><text x="48" y="62" fill="#fff4d4" font-size="14" font-weight="700">01/16</text>','translate(10 42) rotate(-7 50 45)');
    case 2: return sea+blinds(6,0,62)+group(plant,'translate(106 90) scale(.6)')+actor(2,48,56,.99,'#b54e38','64 3','wave');
    case 3: return warm+r(85,9,34,47,milk)+p('M87 52l14-18 8 4 7-11v26Z','#3c746f')+c(94,21,6,'#eaa144')+actor(3,53,42,1.01,'#20615e','22 66','bob');
    case 4: return r(0,0,128,128,'#c57f5d')+r(11,0,102,106,ink)+r(16,0,92,101,'#f2b16f')+c(78,43,20,'#ffe8a1')+p('M14 89V70h23V40h12V74h31V63h22V52h8v52H14Z','#bd6755')+
      p('M15 102V88h25V68h11V86h21V71h17V52h8V80h11v22Z','#674553')+l('M62 0V102M16 29H109',ink,5)+p('M0 0H31L14 78L23 109H0ZM92 0H128V115H93L106 73Z','#385962')+r(6,102,112,5,dark);
    case 5: return warm+group(r(0,0,126,87,dark,8)+r(4,4,118,78,'#e7d194',7)+r(8,8,110,44,'#bb503b',5)+r(12,14,102,31,milk,15)+r(19,20,88,19,ink,8)+
      [30,95].map(x=>c(x,29,11,dark)+c(x,29,7,milk)+c(x,29,4,'#846952')).join('')+r(49,24,26,10,'#bf8050')+p('M16 82L24 60H102L110 82Z','#76624a')+c(34,72,4,ink)+c(92,72,4,ink),'translate(1 22) rotate(14 63 44)');
    case 6: return sea+blinds(25,2,65)+group(plant,'translate(70 80) scale(1.25)');
    case 7: return wall('#ae6a58','#7f4f43','#683544')+group(
      l('M60 128V90Q32 90 32 64V42M60 90Q89 90 89 64V42',ink,6)+r(39,10,43,69,ink,22)+r(43,13,35,61,'#89ae9e',16)+rep(7,i=>r(46,22+i*6,29,3,ink,2))+r(57,16,7,53,'#a8c2a6')+c(61,83,4,'#e99842'),'rotate(20 62 55)');
    case 8: return sea+rep(4,i=>r(9+i*34,0,18,105,'#1b38436a'))+actor(8,50,57,1.02,'#d78230','35 0','cap')+group(flare,'translate(84 44)','r7-flash');
    case 9: return r(0,0,128,128,'#996043')+rep(8,i=>r(i*18,0,2,120,'#764939'))+
      r(5,8,86,108,'#4f3a30',2)+r(9,12,78,100,'#b07f55')+r(12,15,72,94,'#21343b')+
      group(r(12,15,72,94,'#1e2c3d')+r(12,15,72,9,'#102433')+c(29,20,1.8,'#fbd59a')+c(54,20,1.8,'#fbd59a')+seats,'','r7-seats')+
      group(r(12,15,72,94,'#b3c6b1')+r(15,16,15,93,'#7aa79c')+r(65,15,19,94,'#d2c39d')+r(18,67,62,32,'#438278',8)+r(14,80,70,27,'#356768',5)+r(26,70,18,14,'#f5b751',3)+r(46,20,2,32,ink)+p('M38 53L42 39H52L57 53Z',milk)+p('M12 80L52 15H70L12 105ZM20 109L81 15H84L22 109Z','#ffffff44'),'','r7-reflect')+
      group(r(0,0,128,128,'#06172e79'),'','r7-shade')+actor(9,103,54,.78,'#b9443c','60 6','bob')+group(flare,'translate(49 42)','r7-flash');
    case 10: return warm+r(21,44,5,70,ink)+l('M3 121L24 95L42 122',ink,4)+r(17,82,13,9,ink,2)+
      c(24,30,24,ink)+c(24,30,18,'#54463a')+group(c(24,30,46,'#ffe37f55')+c(24,30,19,'#ffd970')+c(24,30,14,'#fff6d3'),'','r7-bulb')+
      group(r(0,0,128,128,'#132337a1'),'','r7-shade')+actor(10,86,48,.97,'#375c6f','57 47','wave');
    case 11: return sea+group(r(-2,-4,109,83,dark,5)+r(2,0,101,73,'#5d5a52',6)+r(5,3,79,64,dark,8)+
      ['#f6cc6c','#76ae9c','#db6253','#ed9955','#537891'].map((v,i)=>r(11+i*13,10,13,42,v)).join('')+
      r(11,52,23,7,'#ffe0b0')+c(94,16,6,ink)+c(94,34,6,ink)+rep(4,i=>r(88,46+i*5,11,2,ink)),'translate(11 26) rotate(3 54 40)');
    case 12: return warm+group(r(6,55,78,43,ink,4)+r(82,60,18,30,dark)+p('M100 63L119 55V95L100 88Z',ink)+
      [27,78].map(x=>c(x,32,26,ink)+c(x,32,21,'#829b90')+rep(5,i=>group(c(x,19,6,ink),'rotate('+(i*72)+' '+x+' 32)'))+c(x,32,4,milk)).join('')+r(10,62,60,7,'#c39253')+c(23,83,6,'#ad5542')+l('M47 97V114M28 116H65',ink,5),'translate(3 6)');
    case 13: return r(0,0,128,128,'#315851')+rep(8,i=>r(i*18,0,3,128,'#203f3c'))+r(14,8,100,125,ink)+r(21,16,86,116,'#426964')+
      r(31,29,66,33,dark,3)+r(35,32,58,26,'#ae3f37',2)+'<text x="64" y="51" text-anchor="middle" font-size="15" font-weight="700" fill="#ffe4ae">ON AIR</text>'+r(77,93,21,7,'#f7b765',3);
    case 14: return warm+blinds(48,0,66)+r(10,57,106,47,'#235d58',13)+r(2,76,122,31,'#337c6b',7)+r(19,65,31,20,'#e5a141',4)+r(53,65,25,20,'#f0c889',4)+r(17,84,92,10,'#50917e',5)+group(plant,'translate(109 53) scale(.49)');
    case 15: return r(0,0,128,128,'#a35842')+group(r(-22,32,179,88,dark)+rep(9,i=>r(-21+i*20,36,18,77,milk,2))+
      rep(8,i=>[2,6].includes(i)?'':r(-7+i*20,35,12,48,ink,3))+l('M-16 26H144','#d99652',3),'rotate(-19 64 64)');
    case 16: return sea+r(40,8,81,82,'#95af9c')+r(44,65,74,20,'#426658')+r(58,57,17,16,'#d69755')+
      group(curtain,'','r7-cloth')+r(34,6,89,7,ink,2)+l('M110 12V69',milk,2)+c(110,71,3,milk)+actor(16,52,70,.89,'#257364','58 -44','cap');
  }
}
export function picture(n) {
  return `<svg viewBox="0 0 128 128" class="r7-art" aria-hidden="true">${scene(n)}</svg>`;
}

// Printed on the far wall. The name is only drawn in the exposed full-size frame.
export function plaque(name){
  return `<g class="r7-plaque"><rect x="15" y="27" width="66" height="20" rx="1" fill="#562a22" stroke="#e7ad59" stroke-width="1.1"/><text x="48" y="41.8" font-size="13.6" font-weight="700" font-family="serif" text-anchor="middle" fill="#ffe9a5">${name}</text></g>`;
}
