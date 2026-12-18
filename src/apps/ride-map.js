// Map coordinates are CSS pixels. The vehicle follows the centreline by arc
// length so a bend, a pause or reopening the app never changes its speed.
const pixelsPerMetre=.62;
const route='M300 302 C369 263 411 249 480 265 S594 305 703 307 S831 294 944 319 S1112 355 1232 293 S1394 181 1550 243 S1684 301 1812 325 S1964 397 2092 377 Q2150 366 2215 344';
const before='M-10 407 Q182 369 300 302';
const forks={
  '七号公寓':'M2215 344 Q2305 313 2331 284 T2455 230 L2680 205',
  '市民广场咖啡店':'M2215 344 C2331 310 2318 435 2418 462 L2670 540',
  '城东派出所':'M2215 344 C2330 301 2224 165 2328 102 L2543 -20'
};
const water='M414 -20 C378 87 356 139 436 248 S496 361 439 462 S461 570 534 673';
const creek='M1322 -40 C1250 122 1216 152 1231 246 S1354 343 1321 474 Q1300 535 1205 665';
let serial=0;

const line=(d,c,w,attrs='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" ${attrs}/>`;
const text=(x,y,name,color='#697785',size=11,deg=0)=>`<text transform="translate(${x} ${y}) rotate(${deg})" fill="${color}" font-size="${size}">${name}</text>`;

// One neighbourhood tile contains apartment courts, terraces, laneways
// and a garden. Blocks on the opposite banks follow different street grids.
function neighbourhood(id,angle,colour) {
  return `<pattern id="${id}" width="224" height="180" patternUnits="userSpaceOnUse" patternTransform="rotate(${angle})">
    <rect width="224" height="180" fill="#fcfdfe"/>
    <g fill="${colour}">
      <rect x="2" y="2" width="69" height="70" rx="3"/>
      <rect x="74" y="2" width="81" height="70" rx="3"/>
      <rect x="158" y="2" width="64" height="133" rx="3"/>
      <rect x="2" y="77" width="96" height="101" rx="4"/>
      <rect x="101" y="77" width="54" height="58" rx="3"/>
      <rect x="101" y="138" width="121" height="40" rx="3"/>
    </g>
    <path d="M13 30V14H50V9H8V30ZM56 22H62V58H56ZM11 41H17V57H44V64H11Z M84 10H101V21H84Z M111 10H145V21H111Z M83 30H125V51H120V38H83Z M134 31H147V54H134Z M85 58H145V64H85Z M166 10H189V18H166Z M196 10H215V33H206V19H196Z M168 34H191V53H168Z M166 99H213V106H166Z M166 118H213V126H166Z M9 86H32V93H9Z M42 86H91V93H42Z M10 103H50V111H10Z M61 103H91V126H82V111H61Z M9 122H34V145H9Z M45 122H70V145H45Z M10 154H69V161H10Z M109 84H133V97H109Z M141 84H149V123H141Z M112 146H155V155H112Z M168 146H211V155H168Z M112 163H190V171H112Z" fill="#d7dee4" opacity=".65"/>
    <path d="M21 22h28v13H21zM167 69h41v20h-41zM111 109h21v18h-21z" fill="#daf0dd"/>
    </pattern>`;
}
function poi(x,y,name,type='site'){
  const icons={
    park:['#43a668','M0-5-4 0H-2L-5 4H-1V6H1V4H5L2 0H4Z'],
    hospital:['#eb7486','M-1.5-5H1.5V-1.5H5V1.5H1.5V5H-1.5V1.5H-5V-1.5H-1.5Z'],
    site:['#8da4ba','M-4 4V-4H2V0H4V4H1V1H-1V4Z'],
    metro:['#527fcd','M-5 4V-4H-3L0 0 3-4H5V4H3V-1L0 3-3-1V4Z'],
    mall:['#d9924a','M-4-2H-2A2 2 0 0 1 2-2H4L5 4H-5ZM-1-2H1A1 1 0 0 0-1-2Z']
  };
  const [fill,d]=icons[type];
  return `<g transform="translate(${x} ${y})"><circle r="7.8" stroke="white" stroke-width="1.6" fill="${fill}"/><path d="${d}" fill="white" fill-rule="evenodd"/></g>`+
    text(x+12+name.length*5.5,y+3.7,name,type==='park'?'#3d8960':type==='site'?'#5a6f83':fill,11);
}
function baseMap(id) {
  const avenue='M-20 164L367 225 703 175 1226 159 1762 119 2110 186 2680 77 M-20 488L453 384 795 390 1303 457 1776 410 1933 448 2680 362 M146 -20L93 275 139 665 M316 -20L279 163 294 660 M648 -20L691 186 674 660 M819 -20L842 660 M1053 -20L1030 660 M1430 -20L1510 660 M1834 -20L1789 325 1834 660 M2046 -20L2064 660 M2536 -20L2480 660';
  const ramps='M105 200C142 303 187 341 233 332 M93 265C84 196 198 269 107 316L-12 409 M130 564C112 415 149 361 216 339 M93 332C55 270 5 359 52 375 M128 479C94 389 221 376 159 348 M564 288C680 330 684 280 690 174 M686 240C693 192 757 254 712 288L676 308 M687 309C700 392 769 322 703 321L660 304 M780 305C693 294 686 344 683 418 M912 312C1017 333 1006 396 1037 436 M1041 201C1037 319 981 322 952 321 M1410 216C1460 199 1481 161 1466 118 M1486 440Q1474 194 1580 255 M1475 245C1499 362 1377 268 1433 245L1506 226 M1548 244C1478 224 1543 130 1546 182Q1549 208 1481 214 M1680 292C1797 340 1807 266 1802 213 M1793 362C1781 295 1907 296 1853 338 M1808 479C1799 337 1829 314 1934 361 M1989 376C2084 399 2057 274 2055 157';
  const ring='M120 -20 C220 60 125 153 103 230 S118 364 149 431 Q183 517 102 687 M790 498 Q915 434 1103 408 C1309 376 1540 454 1723 175 L1870 -20';
  const parallel='M-20 329L278 234 M593 0L548 209 651 578 M919 -20L941 120 890 525 M1140 -20L1123 670 M1282 -12L1532 641 M1645 -20L1660 419 1768 647 M1918 -20L2007 654 M2188 -20L2199 660 M-20 503L450 543 893 499 1329 518 1790 460 2172 541 2680 427 M1711 217L2639 274';
  const roads=[...Object.values(forks),before,route].join(' ');
  return `<defs>
    ${neighbourhood(id+'a',-12,'#ebeff1')}${neighbourhood(id+'b',8,'#eceef2')}${neighbourhood(id+'c',-4,'#e7edef')}
  </defs>
  <rect width="2660" height="640" fill="url(#${id}a)"/>
  <path fill="url(#${id}b)" d="M0 0H438L370 168 480 335 458 640H0ZM801 390L838 0H1272L1240 219 1340 438 1240 640H892ZM1724 172L1824 0H2038L2188 640H1840L1790 325Z"/>
  <path fill="url(#${id}c)" d="M470 65L1120 12 1082 308 701 305ZM1310 78L1660 63 1765 382 1320 458ZM2121 197L2640 126 2640 448 2185 525Z"/>
  <path fill="#c2e9cb" d="M126 273L149 201 274 217 275 287 204 324 177 320ZM486 341L565 318 618 370 578 448 499 438ZM727 195L825 189 827 267 789 274 706 257ZM937 372L1011 382 1023 489 914 502ZM1279 112L1435 110 1453 188 1350 216 1275 203ZM1541 306L1627 305 1644 373 1549 394ZM1813 230L1933 248 1945 327 1879 314 1803 291ZM2100 410L2189 405 2197 520 2082 507Z"/>
  <path fill="#abdbe9" d="M220 229Q253 219 244 246T213 272Q165 271 187 246Z M521 359Q563 335 582 367T533 410Q493 374 521 359 M1327 143Q1410 136 1355 198L1303 187Z M1838 264Q1883 236 1912 268T1879 289Z"/>
  ${line('M130 262L198 288 250 257 273 272 M487 397Q562 427 586 384L568 335 M729 203L788 262 806 203 M1304 120L1371 165 1429 135 M1535 352L1608 329 1618 355 1569 374 M1830 249L1902 314','#f9fff2',2.6)}
  ${line(parallel,'#d8dfe3',7)}${line(parallel,'#fff',5.5)}
  ${line(water,'#c0e9cf',57)}${line(water,'#a1d6ef',41)}
  ${line(creek,'#c5e9cf',30)}${line(creek,'#acdcee',20)}
  ${line(avenue,'#d1dae1',11)}${line(avenue,'#fff',9)}
  ${line(ring,'#cfdae4',16)}${line(ring,'#fff',13)}${line(ring,'#f8d79b',7)}${line(ring,'#fff6df',1.4)}
  ${line(ramps,'#c6d1db',7.5)}${line(ramps,'#fff',5.5)}
  ${line(roads,'#c1ccd4',18)}${line(roads,'white',15)}${line(roads,'#f9e7bb',11)}
  ${line(before,'#9caebb',8)}
  ${[
    [180,255,'双桥公园','park'],[202,365,'金桂里'],[328,375,'滨江花园'],[508,209,'东港路站','metro'],
    [504,377,'江湾绿地','park'],[697,359,'文汇广场','mall'],[727,229,'百草园','park'],[899,231,'同仁医院','hospital'],
    [869,372,'连城里'],[1092,404,'东城客运站','metro'],[1080,250,'宁安新村'],[1296,164,'东湖公园','park'],
    [1350,327,'七里街站','metro'],[1515,174,'光华中心'],[1555,348,'南苑','park'],[1706,219,'市图书馆'],
    [1847,276,'白沙园','park'],[1864,401,'星光里'],[2077,309,'城东广场','mall'],[2089,462,'和雅公园','park'],[2270,415,'宁安里']
  ].map(args=>poi(...args)).join('')}
  ${[
    [210,202,'永宁东路',9],[261,428,'滨河路',-13],[413,224,'清江',54],[540,195,'东港路',-9],
    [641,287,'内环高架',8],[685,228,'青阳路',-88],[841,247,'平安路',90],[891,406,'文汇路',8],
    [1038,259,'兴业路',-87],[1156,308,'内环高架',-18],[1230,213,'新港河',83],
    [1472,275,'同福路',83],[1605,248,'内环高架',19],[1781,383,'江宁路',82],
    [1973,303,'新安路',82],[2087,425,'临江路',-7],[2223,324,'内环高架',-17],[2356,347,'朝阳路',-6]
  ].map(([x,y,t,d])=>text(x,y,t,t.endsWith('江')||t.endsWith('河')?'#4094b5':'#7a8793',10,d)).join('')}`;
}
const slowSections='stroke-dasharray="0 84 60 146 45 80 38 125 91 55 69 204"';
const car=`<svg class="rm-car" viewBox="0 0 74 74" aria-hidden="true">
  <circle cx="37" cy="37" r="26" fill="#167fff" opacity=".13"/>
  <path d="M61 31 72 37 61 43 63 37Z" fill="#167dff" stroke="white" stroke-width="1.5" stroke-linejoin="round"/>
  <rect x="17" y="25" width="40" height="24" rx="9" fill="#104179" stroke="white" stroke-width="2.5"/>
  <rect x="19" y="26" width="37" height="21" rx="7" fill="#217df2"/>
  <path fill="#152f56" d="M23 30L28 32 28 42 23 44ZM30 28H43L39 31H30ZM30 46H43L39 43H30ZM41 32L46 29Q50 37 46 45L41 42Z"/>
  <path d="M49 31H54M49 43H54" stroke="#e6f7ff" stroke-width="2"/>
  <path d="M21 31V35M21 39V43" stroke="#ff987d" stroke-width="2.1"/>
  <rect x="32" y="33" width="5" height="8" rx="1.4" fill="#fbf6d8"/>
  <path d="M45 27L44 24 M45 47L44 50" stroke="#154c9e" stroke-width="2.8" stroke-linecap="round"/>
</svg>`;

export function mountRideMap(container,initialTrip) {
  const id='rm'+(++serial);
  const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
  container.setAttribute('role','img');
  container.innerHTML=`<svg class="rm-world" xmlns="http://www.w3.org/2000/svg" width="2660" height="640" aria-hidden="true">
    ${baseMap(id)}
    ${line(route,'#cb312e',10,'class="rm-path"')}${line(route,'#fc5946',7.5)}
    ${line(route,'#ed8f1b',10,slowSections)}${line(route,'#ffad36',7.5,slowSections)}
    <g class="rm-traffic"></g><g class="rm-arrows" fill="white" opacity=".94"></g>
    ${line(route,'#9caebb',10,'class="rm-trail"')}
  </svg>${car}
  <div class="rm-info"><svg width="17" height="17" viewBox="0 0 18 18" aria-hidden="true"><rect width="18" height="18" rx="4" fill="#2876d4"/><path d="M3 15 6 3h1L6 15ZM15 15 12 3h-1L12 15Z M2 7H16V9H2Z" fill="white"/></svg>
    内环高架<span></span></div>
  <div class="rm-compass"><svg viewBox="0 0 24 24" width="25" height="25" aria-hidden="true">
    <path fill="#ec5647" d="M12 2 7.7 12H16.3Z"/><path fill="#627387" d="M12 22 7.7 12H16.3Z"/></svg></div>
  <div class="rm-key">100 米</div>`;
  const find=sel=>container.querySelector(sel);
  const world=find('.rm-world'),vehicle=find('.rm-car'),path=find('.rm-path');
  const length=path.getTotalLength(),info=find('.rm-info span');
  const point=n=>path.getPointAtLength(Math.max(0,Math.min(n,length)));
  function position(offset){
    const p=point(offset),a=point(offset-4),b=point(offset+4);
    return {x:p.x,y:p.y,angle:Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI};
  }
  let arrows='';
  for(let i=34;i<length;i+=43){
    const {x,y,angle}=position(i);
    arrows+=`<path d="M-3 -3H0L3 0 0 3H-3L0 0Z" transform="translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${angle.toFixed(2)})"/>`;
  }
  find('.rm-arrows').innerHTML=arrows;
  const trail=find('.rm-trail');
  let lastDistance=-Infinity,lastTrail=-Infinity,destination,lastCongestion,disposed=false;
  function update(trip) {
    if(disposed)return;
    if(destination!==trip.destination){
      destination=trip.destination;
      const turn=forks[destination]||forks['七号公寓'];
      find('.rm-traffic').innerHTML=line(turn,'#169b78',10)+line(turn,'#33c69a',7.5);
      container.setAttribute('aria-label','内环高架，驶往'+destination);
    }
    const km=Math.max(0,trip.congestion);
    const label=km<=0?'道路畅通':km<.1?'拥堵不足 100 米':`拥堵 ${km.toFixed(1)} 公里`;
    if(label!==lastCongestion){
      lastCongestion=label;info.textContent=label;info.classList.toggle('free',km<=0);
    }
    const distance=Math.max(0,Math.min(trip.distance,3200));
    if(lastDistance===distance)return;
    const first=!Number.isFinite(lastDistance);
    if(motion.matches&&!first&&distance-lastDistance<15&&distance>=lastDistance&&distance!==3200)return;
    const transition=first||motion.matches||Math.abs(distance-lastDistance)>14?'none':'transform 250ms linear';
    const offset=distance*pixelsPerMetre;
    const {x,y,angle}=position(offset);
    // The moving end is under the vehicle. Redraw only when it would
    // approach the rear bumper, not on every trip tick.
    if(Math.abs(offset-lastTrail)>12){
      trail.setAttribute('stroke-dasharray',offset+' 3000');
      lastTrail=offset;
    }
    world.style.transition=vehicle.style.transition=transition;
    world.style.transform=`translate3d(${-x}px,${-y}px,0)`;
    vehicle.style.transform=`rotate(${angle}deg)`;
    lastDistance=distance;
  }
  update(initialTrip);
  return {update,dispose(){disposed=true}};
}
