import { audience } from './crowd-scene.js';

const rect=(x,y,w,h,color,r=0,opacity=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${color}" opacity="${opacity}"/>`;
const path=(d,color,opacity=1)=>`<path d="${d}" fill="${color}" opacity="${opacity}"/>`;
const stroke=(d,color,width=1,opacity=1)=>`<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" opacity="${opacity}"/>`;
const ellipse=(x,y,rx,ry,color,opacity=1)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${color}" opacity="${opacity}"/>`;
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const enamel='#b6e3ea', midnight='#091222', aqua='#86c6dd', brass='#e6b780';
const wrap=(tr,what,cls='')=>`<g transform="${tr}" class="${cls}">${what}</g>`;

function definitions(id) {
  const linear=(name,colors,axis='y')=>
    `<linearGradient id="${id}-${name}" x1="0" y1="0" x2="${axis==='y'?0:1}" y2="${axis==='x'?0:1}">${stops(colors)}</linearGradient>`;
  const radial=(name,colors)=>`<radialGradient id="${id}-${name}">${stops(colors)}</radialGradient>`;
  const stops=colors=>colors.map((v,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${v}"/>`).join('');
  return `<defs>
   ${linear('wall',['#2f556b','#638292','#3a5364','#1c314a'],'d')}
   ${linear('sky',['#112043','#3e6796','#c28a97','#efa07b'])}
   ${linear('shade',['#2d3c58','#203349','#0d192e'],'d')}
   ${linear('wood',['#263746','#495361','#252f41','#474450','#443439'],'x')}
   ${linear('floor',['#101d2b','#465362','#343845','#0e1d28'])}
   ${linear('bronze',['#81584b','#cc9c70','#62483c','#957160','#403440'],'d')}
   ${linear('glazing',['#8ec4de18','#92deee48','#76c4e509','#87e3ff34'],'d')}
   ${linear('curtain',['#1e2739','#6c879c','#455d77','#203045','#597389','#24374d','#0e253c'],'x')}
   ${linear('couch',['#95b2b7','#5b8590','#3b6777','#233c51'])}
   ${linear('front',['#5a868e','#315466','#182d44'])}
   ${linear('leather',['#e7a25d','#ac5d39','#6b3630','#482731'],'d')}
   ${linear('flap',['#f2b065','#a75f3a','#874038'],'x')}
   ${linear('oak',['#84553e','#453433','#5d413a','#382d30'],'d')}
   ${linear('velvet',['#ab4843','#5d2034','#301932'])}
   ${linear('lap',['#150e2500','#111327d9'])}
   ${linear('hall',['#253950','#221729','#3a1e32'])}
   ${radial('glow',['#e7fbffdc','#a7deff5e','#7dc8ff00'])}
   ${radial('pink',['#ffb2bece','#eb739951','#ea658400'])}
   ${radial('lamp',['#fff9bfde','#ffc873ae','#ffd09200'])}
   ${radial('shadeEdge',['#03061b00','#070e1b04','#040c1cd9'])}
   ${radial('velour',['#981e3477','#58162822','#210f1c00'])}
   <clipPath id="${id}-glass"><path d="M367 44H678V330H367Z"/></clipPath>
   <clipPath id="${id}-window"><rect x="7" y="0" width="240" height="269"/></clipPath>
   <clipPath id="${id}-selfie"><path d="M343 0H720V145L675 143L650 122L608 116L526 136L487 119L372 110Z"/></clipPath>
   <pattern id="${id}-grain" width="73" height="71" patternUnits="userSpaceOnUse">
    ${repeat(152,i=>rect((i*i*5%73+i*7)%73,(i*i*3%71+i*17)%71,i%2?1.1:1.9,i%3?.95:1.45,i%2?'#fffbdc':'#040717',0,.1))}
   </pattern>
   <pattern id="${id}-grainWood" width="31" height="160" patternUnits="userSpaceOnUse">
    ${repeat(6,i=>stroke('M'+(2+i*5)+' 0q2 20 0 58t0 102',i%2?'#291d21':'#a68a75',i%3?1:.5,.29))}
   </pattern>
   <pattern id="${id}-woven" width="5" height="6" patternUnits="userSpaceOnUse">
    ${stroke('M1 1L3 3L5 1M1 4L3 6L5 4','#cae8e7',.7,.2)}
   </pattern>
  </defs>`;
}

// Roof sign is intentionally textless. Its reflection is recognizable in both clips.
function sign(fill) {
  return `<g class="city-sign">
    ${stroke('M7 38V51M79 38V51M3 49H82M10 49l40-11M75 49L35 37','#122438',3)}
    ${rect(0,0,87,39,'#241931',3)}
    ${stroke('M2 37H85V2H2Z','#916779',1.5)}
    <g class="neon-glow">${ellipse(43,21,112,75,fill('pink'))}</g>
    <path class="neon" fill-rule="evenodd" d="M30 6a13 13 0 1 0 8 21L32 27A12 12 0 0 1 30 6ZM33 22L47 6H53L68 22H62L50 11L39 22ZM52 23L64 11H69L80 23H74L67 16L60 23ZM35 27H77L72 31H31Z"/>
    ${stroke('M7 4H83','#ffaaaa',.75,.6)}
  </g>`;
}

function skyline(fill) {
  const distant=[[0,85,39],[30,68,25],[54,87,34],[91,61,24],[118,94,45],[155,49,16],[178,70,33],[212,40,23],[235,101,23]];
  return rect(0,0,250,269,fill('sky'))+ellipse(155,130,190,99,fill('pink'),.29)+
    path('M0 63Q22 54 38 63L88 51L126 54L94 56L82 62L54 65L0 74ZM166 35L247 26L206 34Z','#b9dce9',.15)+
    stroke('M0 83L195 58M71 70L220 51',enamel,1,.3)+
    distant.map(([x,y,w],i)=>rect(x,y,w,160,i%2?'#425878':'#284967')+
      rect(x+6,y-4,w/3,4,'#354461')+
      (i%3?'':stroke('M'+(x+7)+' '+y+'V'+(y-24),'#26425f',1.5)+ellipse(x+7,y-24,1.6,1.6,'#ff685d'))+
      repeat(6,j=>rect(x+1,y+5+j*7,w*.77,1.8,j%3?'#5577a0':'#e1af89',0,.66))).join('')+
    wrap('translate(80 91)',sign(fill))+
    [[-9,120,54],[47,149,33],[74,140,105],[182,111,33],[213,83,48]].map(([x,y,w],i)=>
      rect(x,y,w,165,i%2?'#102539':'#1e344f')+rect(x,y+1,w,3,'#365575')+
      rect(x+w*.76,y+2,w*.24,180,'#112138')+
      repeat(Math.floor(w/10),col=>repeat(10,row=>{
        const seed=(col*11+row*(13+col)+i*47)%29;
        const tint=seed%6===0?'#ffd999':seed%5===0?'#ff9068':seed%4===0?'#77cced':'#28405e';
        return rect(x+3+9*col,y+8+11*row,5.6,6,tint,0,seed%3?.95:.48);
      }))).join('')+
    path('M0 216L54 211V196H87V231H129V189H145L174 215H216V163H234V237H250V270H0Z','#101e2f')+
    stroke('M21 130Q133 180 245 124M12 137Q128 182 245 129','#0c1d32',1.4,.72)+
    rect(0,0,250,267,fill('glazing'),0,.58);
}

function clock(time,clockClass) {
  return `<g>
    ${rect(-2,4,112,47,midnight,4,.68)}
    ${rect(0,0,107,45,'#13202b',4)}
    ${stroke('M0 40V4Q0 0 4 0H103',aqua,1.5,.65)}
    ${rect(4,4,99,37,'#0c141c',3)}
    ${rect(5,6,97,18,'#9a9485',1,.08)}
    <text class="${clockClass}" x="52" y="32.5" text-anchor="middle" font-size="29" letter-spacing="1" font-weight="600" font-family="ui-monospace,Menlo,monospace" fill="#ffd195">${time}</text>
  </g>`;
}

function windowLight(id,fill) {
  return `<g clip-path="url(#${id}-window)">${skyline(fill)}
    ${rect(0,0,12,269,midnight)}
    ${rect(61,0,9,262,'#142438')}
    ${stroke('M70 0V262M12 0V268','#77acc2',2)}
    ${rect(178,0,8,262,'#172d41')}
    ${stroke('M186 0V266','#93cfea',2)}
    ${rect(0,170,245,6,'#12243a')}
    ${stroke('M0 176H247',aqua,1)}
    ${path('M26 0H50L12 138ZM185 0H211L146 240H118Z','#e0f7fc',.078)}
    ${repeat(30,i=>stroke('M'+(18+i*17%219)+' '+(i*i*13%246)+'l-1 '+(2+i%7),enamel,.9,.33))}
  </g>
  ${path('M0 0H42L31 69L35 121L18 201L32 263L4 320H0Z',fill('curtain'))}
  ${path('M212 0H260L258 71L235 173L244 269L185 272L215 180L204 77Z',fill('curtain'))}
  ${stroke('M216 0L212 75L221 185L196 255M16 0L14 144L4 218',enamel,2,.48)}
  ${stroke('M252 0L237 115L226 181L242 241M14 144L29 15','#0f2536',3,.65)}
  ${rect(0,259,243,11,'#243446')}
  ${stroke('M0 259H241',enamel,2,.52)}`;
}

function flooring(fill) {
  return rect(0,315,720,105,fill('floor'))+
    repeat(16,i=>stroke('M'+(-270+i*87)+' 420L'+(-4+i*48)+' 315','#101629',1.8,.88))+
    stroke('M0 338H720M0 364H720M0 402H720','#152333',2,.6)+
    path('M44 316H73L35 420H0ZM102 317H196L144 420H71ZM221 316H239L221 420H205Z',aqua,.15)+
    path('M365 330L684 330L718 419L401 420Z',fill('glazing'),.32)+
    ellipse(404,391,334,36,midnight,.45)+
    path('M124 357H549L647 420H31Z','#6c4844')+
    path('M131 359H545L625 420H45Z','#2d3f47')+
    path('M146 364H541L609 420H71Z','#786157')+
    path('M156 366H532L590 420H88Z','#354459')+
    repeat(10,i=>path('M'+(156+i*40)+' 378l15-6 13 6-10 8ZM'+(132+i*46)+' 408l14-9 15 9-13 9Z',i%2?'#6f5552':'#847765',.52));
}

function sofa(fill) {
  return `<g>
   ${ellipse(191,340,211,28,midnight,.75)}
   ${stroke('M42 310L39 350M317 312L322 346','#191c24',12)}
   ${rect(37,346,8,4,'#957051',1)}
   ${rect(316,342,11,4,'#957051',1)}
   ${rect(22,204,310,121,'#23374a',19)}
   ${rect(19,201,154,86,fill('couch'),15)}
   ${rect(173,202,159,87,fill('couch'),14)}
   ${rect(25,202,305,84,fill('woven'),13,.72)}
   ${stroke('M22 238V217Q22 202 46 202H154Q169 203 171 218M176 231V215Q177 204 191 204H314Q327 204 327 230',enamel,2,.83)}
   ${stroke('M174 218V276M22 275H331','#173043',4,.56)}
   ${[49,83,117,150,203,237,271,305].map(x=>ellipse(x,234,4,3,midnight,.27)+stroke('M'+(x-5)+' 239l5-4 4 3',aqua,1.4,.42)).join('')}
   ${path('M30 269H320L341 304H14Z',fill('couch'))}
   ${rect(15,291,324,40,fill('front'),8)}
   ${rect(15,314,320,15,midnight,3,.36)}
   ${stroke('M31 294Q88 296 176 294H318M175 273V309M18 309H328','#1f3e4a',2)}
   ${stroke('M23 291H175M179 291L310 293',aqua,1.3)}
   ${rect(6,253,40,72,fill('front'),11)}
   ${rect(306,253,40,72,fill('front'),11)}
   ${rect(7,251,38,15,fill('couch'),7)}
   ${rect(305,251,40,15,fill('couch'),7)}
   ${stroke('M11 254H39M311 254H337',enamel,1.8,.84)}
   ${wrap('translate(265 246) rotate(15)',
      path('M-33-31Q-17-26-3-28L27-33L29-4L34 25Q6 31-5 27L-32 31L-28-2Z','#ab7e56')+
      path('M-31-29L-17 5L-32 31L0 15L31 24L26-4L18 10L-14 1Z','#704f44')+
      stroke('M-30-30Q1-26 27-33L31 22',brass,2)+
      path('M-24-20H20V21H-24Z',fill('woven'),.67))}
   ${wrap('translate(209 254) rotate(-9)',
      rect(-25,-26,53,49,'#374d5c',6)+
      path('M-24-24L25-20L16 10L20 20L-27 22L-20 0Z','#506874')+
      stroke('M-21-23L16 16M-5-23L25 9M-25-10L8 23','#8cb1b5',2,.7))}
   ${coat(fill)}
  </g>`;
}

function coat(fill) {
  // The long left sleeve and the lapel remain recognizable on a narrow preview.
  return `<g transform="translate(11 -5)">
    ${path('M91 212L78 226L65 280L60 329Q81 344 104 316L123 311L153 300L196 282L188 239L148 209Z',midnight,.53)}
    ${path('M107 194L88 204L68 219L50 265L56 278L49 317L73 323L89 281L105 286L119 297L152 291L181 283L164 259L167 227L137 202L125 195Z',fill('leather'))}
    ${path('M100 197L103 211L120 232L133 207L127 194Z','#482935')}
    ${path('M136 209L154 212L181 239L183 254L198 275L181 289L156 266L146 235Z',fill('flap'))}
    ${path('M121 230L105 202L107 193L93 201L93 223L99 221L98 230L118 251Z',fill('flap'))}
    ${path('M133 198L144 207L133 224L141 226L118 251L117 239Z','#d38a51')}
    ${path('M51 266L75 266L68 272L82 274L67 282L55 276L54 295L73 323L49 317Z','#774132')}
    ${path('M70 240L90 211L74 253L54 261Z','#e7a66d')}
    ${path('M84 247L98 230L89 262L99 258L118 281L89 275L81 289Z','#66312d')}
    ${path('M133 238L146 254L135 253L151 276L128 268L119 288L126 254Z','#804432')}
    ${path('M150 254L165 259L158 248L169 243L149 233Z','#854337')}
    ${stroke('M50 262L70 219L96 202L107 193H126L138 200L155 212M100 225L115 241L133 201M74 266L55 269',brass,2.1)}
    ${stroke('M92 204L92 222L100 221L98 229L118 250L134 291M135 220L142 225L121 249M83 243L80 266L86 281L74 323M49 308L76 315M174 282L192 268M180 245L166 248','#402632',2)}
    ${stroke('M59 305L72 309M92 253L105 254M129 250L145 246','#e09155',1.6)}
    ${[249,261,274].map((y,i)=>ellipse(118+i*5,y,2.7,2.7,'#402832')+ellipse(117+i*5,y-1,1,1,brass)).join('')}
  </g>`;
}

function coffeeTable(fill) {
  return path('M93 420L139 329H373L418 420Z','#171820')+
    path('M89 413L132 327H369L411 413Z',fill('oak'))+
    stroke('M95 405L134 328H368L408 410M121 348L377 348M102 386H396','#a17c61',1.5,.72)+
    repeat(10,i=>stroke('M'+(125-i*3)+' '+(335+i*8)+'q115 '+(i%3)+' 218 0','#342634',1,.48))+
    wrap('translate(279 351) rotate(-6)',
      rect(-36,-9,88,31,midnight,1)+rect(-36,-9,88,27,'#56717b')+
      rect(-33,-12,83,25,'#b69b78')+rect(-33,-16,83,25,'#25475b')+
      stroke('M-23-10H15M-23-5H-4M-23 4H-15',enamel,1.6))+
    wrap('translate(201 346)',ellipse(7,24,25,8,midnight,.5)+
      stroke('M11 5C34-7 28 17 13 17','#adaba0',5)+
      path('M-16-1H15L12 20Q3 28-11 20Z','#90a9af')+
      path('M-6 4L2 3L4 23L-7 23Z','#587483')+
      ellipse(0,0,16,5,'#d7d8c4')+ellipse(0,0,13,3,'#482c2b'))+
    wrap('translate(258 383) rotate(-7)',rect(-27,-6,54,14,midnight,3)+rect(-26,-5,52,10,'#344751',3)+ellipse(-21,0,2,2,'#ca6256')+repeat(6,i=>rect(-11+6*i,-2,3,3,'#9eafb3')));
}

function fern() {
  return repeat(8,i=>wrap('rotate('+(i*15-53)+' 0 0) scale('+(1-i%3*.12)+' '+(.89+i%3*.085)+')',
    path('M0 0C-1-29-30-38-1-102Q11-86 13-64L3-66L13-60L10-47L0-53L10-43Z',i%2?'#1f4a49':'#245861')+
    stroke('M0 1Q-5-72-1-101M0-74L-8-58',i%2?'#6fa8aa':'#528481',1.5,.8)))+
    path('M-29-5H29L20 44H-19Z','#673e39')+
    path('M-29-5H-12L-7 44H-19Z','#955843')+
    rect(-32,-6,64,10,'#845040',1)+stroke('M-30-6H31',brass,2,.75);
}

function readingLamp(fill) {
  return `<g transform="translate(322 166)">
   ${stroke('M0-2V94','#243b4a',6)}
   ${stroke('M-2-2V94',aqua,1.4,.65)}
   ${path('M-31 18L-19-19H18L31 18Z','#948575')}
   ${path('M-31 18L-19-19H-10L-16 18Z','#b3a793')}
   ${path('M13-19L22 18H31L18-19Z','#5c5d61')}
   ${ellipse(0,18,31,4,'#3a4653')}
   ${stroke('M-27 18H28M-18-19H19',enamel,1.5,.65)}
   ${stroke('M12 19V36',brass,1.5)}
   ${ellipse(12,37,2,2,brass)}
   <g class="scene-lit-bulb">
     ${ellipse(0,9,121,99,fill('lamp'),.6)}
     ${path('M-31 18L-19-19H18L31 18Z','#ffe3a7')}
     ${ellipse(0,18,31,4,'#fff9df')}
     ${path('M-27 22L-72 140H82L27 22Z',fill('lamp'),.62)}
   </g>
  </g>`;
}

function reflectedRoom(fill) {
  // Keep an actual second interior in the pane when the audience is unlit.
  return rect(364,37,320,300,fill('shade'))+
    path('M354 40L540 76L688 55V38Z',midnight)+
    path('M365 48L523 82V275L365 324Z','#40576a')+
    path('M523 82L691 53V324L523 275Z','#2c4054')+
    path('M366 318L523 273L688 320V339H364Z','#21313f')+
    stroke('M366 42L523 77L680 49M363 308L522 268L680 307','#5f7c88',3)+
    path('M396 101L465 110V177L396 180Z',midnight)+
    path('M400 106L461 114V173L400 175Z','#876f67')+
    path('M400 160L414 133L427 152L449 120L461 162V172L400 174Z','#2a4257')+
    ellipse(419,122,7,7,'#ebae7c')+
    path('M546 108L665 83V250L546 235Z',midnight)+
    path('M550 112L660 90V244L550 231Z','#527793')+
    path('M550 188H581V155H607V190H633V142H661V244L550 231Z','#1b344e')+
    repeat(6,i=>rect(584+i%3*9,162+Math.floor(i/3)*10,4.5,6,i%2?'#d59470':'#97b6b4'))+
    stroke('M616 95V239M549 151L661 140','#203244',6)+
    path('M626 83L662 80V262L637 257L650 162Z',fill('curtain'))+
    path('M450 79V159L431 180H472L450 159Z','#192631')+
    rect(367,215,165,54,'#2c555c',13)+rect(372,252,164,38,'#193139',5)+
    rect(376,245,162,14,'#3f6770',6)+
    path('M404 221L441 216L447 246L412 248Z','#8b684d')+
    path('M443 224L477 228L473 249L440 243Z','#365b69')+
    wrap('translate(593 257) scale(.64)',fern())+
    `<g class="scene-lit-bulb">${ellipse(447,179,102,98,fill('lamp'),.7)+ellipse(451,180,20,3,'#ffe2ab')}</g>`+
    path('M365 38H691V345H364Z','#071a2c',.26);
}

function hall(fill) {
  return rect(0,0,720,420,fill('hall'))+
    repeat(7,i=>rect(-25+i*120,0,107,400,i%2?'#231f30':'#1f2031',1)+
      stroke('M'+(80+i*120)+' 5V266','#394961',2,.5))+
    ellipse(337,186,480,220,fill('velour'))+
    repeat(6,i=>ellipse(64+i*115,122,2,2,'#eaa369'))+
    repeat(3,i=>ellipse(135+i*221,40,102,132,fill('glow'),.2)+ellipse(135+i*221,17,19,3,enamel,.9))+
    stroke('M0 134H720M0 256H720','#794149',4);
}

function glass(id,fill) {
  return rect(338,0,382,324,fill('wood'))+
    rect(338,0,382,325,fill('grainWood'))+
    repeat(11,i=>stroke('M'+(345+i*36)+' 0V325','#131c2b',2,.9))+
    rect(348,24,353,326,midnight,1,.55)+
    rect(353,28,339,316,fill('bronze'),2)+
    stroke('M354 339V29H690',brass,2,.8)+
    stroke('M356 32L366 43M691 29L678 44M356 342L368 330M691 342L678 330','#553832',1.8)+
    rect(361,36,324,300,'#151e2a')+
    stroke('M363 333H683V39',brass,2,.78)+
    `<g clip-path="url(#${id}-glass)">
      <g class="scene-reflection">${reflectedRoom(fill)}</g>
      <g class="witness">
        ${wrap('translate(364 43) scale(.44 .69)',hall(fill))}
        ${wrap('translate(365 86) scale(.437)',audience(id))}
        ${rect(365,267,316,65,'#121e29')}
        ${stroke('M366 266H684M366 284H684M366 315H684','#345059',2)}
        ${repeat(6,i=>rect(384+i*53,281,8,3,'#e5a175',1,.7))}
        ${ellipse(423,100,94,68,fill('glow'),.56)}
        ${ellipse(423,103,9,4,'#e2fbff')}
        ${path('M365 48H685V330H365Z',fill('glazing'),.45)}
      </g>
      ${rect(366,43,315,294,fill('glazing'),0,.39)}
      ${path('M506 43L368 251V313L558 43ZM597 43L395 331H397L610 43Z','#d3ebf6',.065)}
      ${stroke('M370 316L546 46M575 328L679 174',aqua,1.2,.19)}
      ${stroke('M369 49V329H678',enamel,2,.35)}
      ${wrap('',ellipse(620,105,105,92,fill('pink'),.53),'neon-glow')}
    </g>`;
}

function lens(fill) {
  return rect(0,0,720,420,fill('grain'),0,.47)+
    ellipse(360,200,512,324,fill('shadeEdge'),.81)+
    path('M0 0H720V420H0Z',fill('glazing'),.12);
}

export function roomArt(id,wallTime=''){
  const fill=name=>'url(#'+id+'-'+name+')';
  return definitions(id)+rect(0,0,720,420,fill('wall'))+
    path('M248 0L334 0V320H257Z','#0c1b2d',.22)+
    stroke('M254 4V301M339 0V283',midnight,3,.5)+
    path('M0 0H720V16L255 26H0Z',midnight,.54)+
    flooring(fill)+windowLight(id,fill)+glass(id,fill)+
    readingLamp(fill)+wrap('translate(243 90) scale(.84)',clock(wallTime,'wall-clock'))+sofa(fill)+
    wrap('translate(702 322) scale(.68)',fern())+
    wrap('translate(17 322) scale(.88)',fern())+
    coffeeTable(fill)+
    wrap('',ellipse(64,183,134,73,fill('glow'),.89)+
      path('M0 143L345 203L356 252L0 178Z M0 192L362 272L371 298L0 206Z','#ffefba',.32)+
      path('M367 221L677 276V308L367 259Z','#ffe6af',.15),'passing-light')+
    wrap('',path('M0 134L362 190L455 386L0 377Z',fill('pink'),.23),'neon-glow')+
    wrap('',ellipse(288,226,247,193,fill('lamp'),.24),'scene-lit-bulb')+
    wrap('',path('M351 330H695L720 419H258Z',fill('glow'),.52)+ellipse(445,192,283,245,fill('glow'),.09),'scene-shutter')+
    lens(fill);
}

export function photoArt(id,time) {
  const fill=name=>'url(#'+id+'-'+name+')';
  return definitions(id)+hall(fill)+
    `<g clip-path="url(#${id}-selfie)">
      ${wrap('translate(361 -104) scale(1.52)',skyline(fill))}
      ${path('M343 0H720V143H339Z','#0f1c30',.12)}
      ${stroke('M459 0V129M633 0V145','#192d45',9,.79)}
    </g>`+
    path('M0 0H359L328 132L0 112Z','#2b4253',.82)+
    stroke('M286 0L244 119M316 0L273 125M329 0L287 126','#8fb4bf',2,.34)+
    stroke('M268 0L225 124',aqua,19,.13)+
    wrap('translate(46 26) scale(1.52)',clock(time,'reflected-clock'))+
    path('M0 0H720V137H0Z',fill('glazing'),.61)+
    audience(id)+
    wrap('',ellipse(366,169,529,324,fill('glow'),.19)+ellipse(47,56,180,90,fill('glow'),.21),'scene-shutter')+
    lens(fill);
}
