// Cabin geometry is in 1,000 units vertically. The narrow framing sees the
// space between the front seats. A widescreen includes the two side windows.
const linear=(id,stops,across=false)=>`<linearGradient id="cab-${id}" x2="${across?1:0}" y2="${across?0:1}">${stops.map(([offset,color])=>`<stop offset="${offset}" stop-color="${color}"/>`).join('')}</linearGradient>`;
const definitions=`<defs>
 ${linear('leather',[[0,'#060c16'],[.16,'#0e1a2a'],[.5,'#101b2a'],[.83,'#0a1424'],[.93,'#172237'],[1,'#354357']],true)}
 ${linear('bolster',[[0,'#162433'],[.18,'#0b1421'],[.84,'#07111d'],[1,'#060a13']])}
 ${linear('roof',[[0,'#050914'],[.6,'#0e1622'],[.95,'#192333'],[1,'#334254']])}
 ${linear('trim',[[0,'#333c47'],[.2,'#192432'],[.48,'#0e1523'],[.7,'#161d28'],[1,'#080d15']])}
 ${linear('chrome',[[0,'#0f1622'],[.32,'#293c4e'],[.64,'#a5a79f'],[.76,'#45515b'],[1,'#0c1726']],true)}
 ${linear('reflection',[[0,'#131d2b'],[.55,'#374658'],[1,'#121a28']])}
 <radialGradient id="cab-halo"><stop stop-color="#fa9154" stop-opacity=".33"/><stop offset="1" stop-color="#ea743d" stop-opacity="0"/></radialGradient>
 <pattern id="cab-hide" width="5" height="5" patternUnits="userSpaceOnUse"><circle cx="1.5" cy="2.5" r=".8" fill="#030614" opacity=".65"/></pattern>
</defs>`;

function seat(side,span,k){
  const head='M-119 -47Q-120 -112 -91 -127Q-55 -144 44 -140Q104 -139 116 -106L127 -28Q130 -5 108 2Q36 14 -93 5Q-119 3 -119 -47Z';
  const shoulders='M-282 520L-277 210Q-267 122 -217 81Q-191 52 -128 42Q-60 27 65 40Q177 46 209 101Q236 144 244 215L278 545Z';
  return `<g transform="scale(${side} 1) translate(${span} 530) scale(${-k} ${k})">
    ${side<0?'<path d="M-30-106Q-41-167 10-179Q88-191 109-144L111-83Q112-47 97-15L123 46L192 90L168 126L-64 104Z" fill="#08101c"/>':''}
    <path d="M-72-16V70M72-16V70" stroke="#050812" stroke-width="22"/>
    <rect x="-80" y="-16" width="15" height="86" fill="url(#cab-chrome)"/><rect x="64" y="-16" width="15" height="86" fill="url(#cab-chrome)"/>
    <path fill="url(#cab-leather)" d="${head}"/>
    <path d="M-92-125Q-23-146 85-130Q106-125 114-97L126-29" fill="none" stroke="#8695a8" opacity=".54" stroke-width="2"/>
    <path d="M-103 2L-101-91Q-99-126-69-127H61Q87-126 92-100L109 0" fill="#0c1422" stroke="#435061" stroke-opacity=".52" stroke-dasharray="3 3"/>
    <path d="M-105-67Q-55-84 92-84L110 0Q44 10-95 3Z" fill="url(#cab-hide)" opacity=".4"/>
    <path d="${shoulders}" fill="url(#cab-leather)"/>
    <path d="M-175 54Q-49 16 107 47Q191 59 212 113L234 176" fill="none" stroke="#9c9696" stroke-opacity=".5" stroke-width="3"/>
    <path d="M-223 103Q-174 21 98 63Q168 70 181 116Q206 210 192 535H-208Z" fill="url(#cab-bolster)" stroke="#334150" stroke-width="2"/>
    <path d="M-218 129Q-185 25 107 71Q179 86 181 157L186 510" fill="none" stroke="#617181" stroke-opacity=".54" stroke-width="1.3" stroke-dasharray="3 4"/>
    <path fill="url(#cab-hide)" d="M-164 132Q-153 104 12 108Q148 111 149 155L162 430H-171Z"/>
    <path d="M-199 296Q-67 335 192 299L194 535H-199Z" fill="#101c2b" stroke="#060d16" stroke-width="5"/>
    <path d="M-190 304Q-60 343 182 307" stroke="#596679" stroke-dasharray="4 4" fill="none"/>
    <path d="M102 45Q207 48 226 154L246 243" fill="none" stroke="#ff836a" opacity=".21" stroke-width="4"/>
    ${side===1?`<g transform="translate(70 123) rotate(2) scale(-1 1)" opacity=".76">
      <rect width="163" height="84" rx="7" fill="#121d27" stroke="#596778" stroke-width="3"/>
      <rect x="7" y="7" width="149" height="70" rx="4" fill="#8a9da9"/>
      <rect x="7" y="7" width="149" height="20" rx="2" fill="#255066"/>
      <text x="14" y="22" font-size="12" letter-spacing="2" fill="#d1dbdc">出租汽车</text>
      <text x="145" y="22" font-size="12" font-weight="700" text-anchor="end" fill="#e6ac67">TAXI</text>
      <path d="M16 40H112M16 50H99M16 62H75" stroke="#455965" stroke-width="3"/>
      <rect x="120" y="35" width="27" height="35" fill="#465b6b"/>
      <circle cx="133" cy="46" r="7" fill="#182834"/><path d="M122 68Q123 49 133 55Q144 49 145 68" fill="#162531"/>
    </g>`:''}
  </g>`;
}

function mirror(size){
  return `<g transform="translate(0,200) scale(${size})">
    <path d="M0 -101V-33" stroke="#070c14" stroke-width="27"/>
    <path d="M-136-28Q-132-46 0-44Q129-44 135-27L126 22Q125 33 111 33H-113Q-124 33-127 19Z" fill="#080d16" stroke="#131d29" stroke-width="5"/>
    <path d="M-127-25Q-110-37 0-35Q119-35 126-25L119 20Q0 29-120 20Z" fill="url(#cab-reflection)"/>
    <path d="M-122-10Q-49-19 84-12L118 20L-120 19Z" fill="#182539"/>
    <path d="M-36 17Q-35-5 -21-5H6Q21-5 22 17M71 21Q67-11 82-11H107L117 20" fill="#0b1627"/>
    <path d="M-110-25Q-11-31 104-25" fill="none" stroke="#728396" opacity=".57"/>
    <circle cx="14" cy="28" r="1.5" fill="#88edc3"/>
    <g fill="#ffcf8e" opacity=".8"><circle cx="38" cy="6" r="2"/><circle cx="48" cy="6" r="2.1"/><circle cx="-46" cy="1" r="2.9"/></g>
    <g class="cab-charm" style="transform-origin:84px 32px">
      <path d="M80 33L85 92L90 33" stroke="#492220" stroke-width="1.8" fill="none"/>
      <circle cx="85" cy="91" r="5" fill="#efbf71"/><path d="M85 96L98 110L85 124L72 110Z" fill="#9b3027" stroke="#c96139" stroke-width="3"/>
      <path d="M85 127L79 160H92Z" fill="#9e3029"/><circle cx="85" cy="127" r="3" fill="#efad59"/>
    </g></g>`;
}

export function cabinArt(w){
  const half=w/2, k=Math.max(.6,Math.min(1.24,w/1470));
  const span=Math.max(w*.358,Math.min(half*1.12,224)), top=Math.min(w*.322,670);
  const bottom=Math.min(w*.558,930);
  const consoleScale=Math.min(1,w/700);
  const sides=[-1,1].map(d=>`<g transform="scale(${d} 1)">
    <path d="M${top-15} 134Q${top+12} 136 ${top+74} 197L${bottom+31} 570H${bottom-36}L${top-47} 162Z" fill="url(#cab-trim)"/>
    <path d="M${top-29} 156L${bottom-36} 571" stroke="#070d16" stroke-width="13"/>
    <path d="M${top+67} 204L${bottom+25} 566" stroke="#8d9ba1" opacity=".56" stroke-width="3"/>
    <path d="M${half} 503Q${half-123} 527 ${bottom-57} 572L${half} 667Z" fill="#142032"/>
    <path d="M${top-67} 130Q${top+25} 176 ${half+5} 131V0H0V137Z" fill="#0d1621"/>
    <path d="M${top+40} 98L${half} 82" stroke="#293442" stroke-width="7"/>
    <g transform="translate(${top*.61} 96) scale(${k})">
      <ellipse rx="166" ry="64" fill="url(#cab-halo)"/>
      <rect x="-65" y="-9" width="130" height="18" fill="#0b1017" rx="7"/>
      <rect x="-57" y="-6" width="114" height="9" fill="#eeb782" opacity=".55" rx="4"/>
      <path d="M-52-2H52" stroke="#ffd699" stroke-width="2"/>
    </g>
  </g>`).join('');
  return `<svg viewBox="${-half} 0 ${w} 1000" preserveAspectRatio="none" width="100%" height="100%">
    ${definitions}${sides}
    <path d="M${-half} 0H${half}V82Q${top*.76} 163 0 136T${-half} 112Z" fill="url(#cab-roof)"/>
    <path d="M${-top-48} 179Q-40 114 ${top+46} 177" fill="none" stroke="#060b12" stroke-width="20"/>
    <path d="M${-top-68} 169Q0 95 ${top+64} 169V95H${-top-68}Z" fill="#101823"/>
    ${mirror(Math.min(.99,w/830))}
    <path d="M${-half} 611Q0 515 ${half} 611V1000H${-half}Z" fill="url(#cab-trim)"/>
    <path d="M${-half} 615Q0 519 ${half} 615" fill="none" stroke="#52616e" stroke-width="3"/>
    <g transform="translate(0 571) scale(${consoleScale})">
      <path d="M-182 55Q-170-5-126-6H126Q166-5 182 55Z" fill="#101725"/>
      <rect x="-109" y="7" width="218" height="41" rx="8" fill="#030913" stroke="#364453" stroke-width="3"/>
      <text x="-83" y="34" font-size="21" font-weight="bold" fill="#ff9050" letter-spacing="3">TAXI</text>
      <text x="30" y="34" font-size="21" fill="#ff8259" letter-spacing="3">载客</text>
      <ellipse rx="130" ry="55" cy="30" fill="url(#cab-halo)"/>
      <path d="M-182 68H182L136 370H-136Z" fill="#101a24" stroke="#334251" stroke-width="5"/>
      <rect x="-162" y="83" width="324" height="49" rx="7" fill="#070e19" stroke="#555f6d" stroke-width="3"/>
      <path d="M-150 96H150M-150 107H150M-150 118H150" stroke="#2b3846" stroke-width="4"/>
      <rect x="-30" y="84" width="60" height="46" fill="#182435"/><path d="M0 94L13 116H-13Z" fill="none" stroke="#cc5941" stroke-width="3"/>
      <rect x="-131" y="158" width="262" height="127" rx="6" fill="#233a4b" stroke="#060b17" stroke-width="9"/>
      <path d="M-121 218H-55L-19 245H125M-53 168V273M65 168L33 273" fill="none" stroke="#35576c" stroke-width="6"/>
      <path d="M-99 270L-8 218H96V172" fill="none" stroke="#227980" stroke-width="4"/>
      <circle cx="-90" cy="263" r="7" fill="#c3ecf4"/><circle cx="-90" cy="263" r="5" fill="#2680dd"/>
    </g>
    ${seat(-1,span,k)}${seat(1,span,k)}
  </svg>`;
}
