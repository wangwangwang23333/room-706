import {modules, orientation} from './collage.js';

const ink = modules.map((line,y) => [...line.matchAll(/1+/g)].map(m =>
  'M'+m.index+' '+y+'h'+m[0].length+'v1h-'+m[0].length+'z').join('')).join('');
const paper = `<path fill="#fffdf5" d="M-4-4H29V29H-4z"/><path fill="#14212b" d="${ink}"/>`;
const obstacles = {
  home:`<path fill="#25343e" d="M17-4H29V29H17Z"/><path fill="#687580" d="M17.5-4H22V29H17.5Z"/>
   <path fill="#b6bec0" d="M18.2-4H20V29H18.2Z"/><path fill="#859098" d="M20-4H21V29H20Z"/>
   <path fill="#43515e" d="M22-4h4v33h-4z"/><path fill="#14252f" d="M26-4H29V29H26Z"/>`,
  chat:`<path fill="#af7144" d="M-4 10H10V29H-4Z"/><path fill="#dba86a" d="M-4 10H9V29H-4Z"/>
   <path fill="#f0c894" d="M-4 10H9v.9H-4Z"/><path fill="#c28c50" d="M-4 10H1V29H-4Z"/>
   <path fill="#74462d" d="M-4 22H6V29H-4Z"/><path fill="#f5eddb" d="M-4 22.5H5.5V29H-4Z"/>
   <path stroke="#615647" stroke-width=".5" d="M-4 24H4M-4 25H3M-4 26H4"/>`
};
const fragment = key => `<g transform="rotate(${90*orientation(key)} 12.5 12.5)">${paper+obstacles[key]}</g>`;
function printDesign(tape=false){
  return `
  <path fill="#e6d6ac" d="M0 0H180V272H0Z"/>
  <path fill="#123e43" d="M6 7H174V267H6Z"/>
  <path d="M9 10H171V264H9Z" fill="none" stroke="#e6cd9f"/>
  <g fill="#f8ebc7" font-family="sans-serif">
  <text x="17" y="132" font-size="8" letter-spacing="1.5">STUDIO SEVEN</text>
  <text x="164" y="132" font-size="8" text-anchor="end">OPEN DAY</text>
  <circle cx="55" cy="73" r="38" fill="#e36638"/>
  <g transform="translate(55 73)" fill="#123e43">
    <circle r="7"/>${[0,72,144,216,288].map(deg=>'<circle r="10" cx="0" cy="-22" transform="rotate('+deg+')"/>').join('')}
  </g>
  <path d="M91 37H160V47L126 110H103L139 54H91Z"/>
  <path d="M15 117H165" stroke="#e5c392"/>
  <text x="90" y="30" font-size="18" font-weight="bold" text-anchor="middle" letter-spacing="2">原七号摄影棚</text>
  <text x="90" y="254" font-size="11" font-weight="bold" text-anchor="middle" letter-spacing="3">扫码看实景</text>
  ${tape?'<path fill="#bc9d6f" opacity=".78" d="M-7 8L19-7L26 4L0 19ZM155 264L185 249L190 260L160 275Z"/>':''}
  </g>`;
}
export function leaflet(){
  return printDesign()+`<g transform="translate(58.75 161) scale(2.5)">${paper}</g>
    <path d="M2 138H178M3 139H177" stroke="#f6e7cd" opacity=".18"/>
    <path d="M0 245L17 272H0" fill="#b6ac92"/><path d="M0 245L17 272L21 251Z" fill="#ede5c9"/>
    <g transform="translate(101.25 100)">
    <rect x="-4" y="2" width="143" height="191" rx="6" fill="#0d1018" opacity=".47"/>
    <rect width="137" height="187" rx="4" fill="#243543"/><rect x="3" y="165" width="131" height="19" rx="2" fill="#b3aa91"/>
    <rect y="-5" width="137" height="181" rx="4" fill="#354857"/><path fill="#637280" d="M1 0H12V177H1Z"/>
    <path d="M5-3V174" stroke="#a9b4af" stroke-width="3"/><path d="M15-4V176" stroke="#192b37" stroke-width="3"/>
    <path d="M107-6V181" stroke="#192630" stroke-width="7"/><path d="M30 42H87M30 49H69" stroke="#d5b37d" stroke-width="2"/>
    <text x="30" y="32" fill="#e4c894" font-size="11" letter-spacing="2">NOTES</text>
    <path d="M81 176v19l4-4 5 4v-19" fill="#ad5942"/></g>`;
}
export function cropImage(key){return `<svg viewBox="-5 -5 35 35" aria-label="校正后的局部" role="img"><rect x="-5" y="-5" width="35" height="35" fill="#123e43"/>${fragment(key)}</svg>`}
let uid = 0;
function poster(kind='home') {
  if(kind==='home')return `<svg viewBox="-10 -10 260 320" role="img" aria-label="纸质海报">${leaflet()}</svg>`;
  const id='q7photo'+(++uid);
  const metal = id+'m', wall=id+'w', shade=id+'s';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 460" role="img" aria-label="纸箱堆在电梯口" style="display:block;width:100%;height:auto">
  <defs>
    <linearGradient id="${metal}"><stop stop-color="#394850"/><stop offset=".14" stop-color="#879799"/><stop offset=".6" stop-color="#a7a9a3"/><stop offset=".88" stop-color="#606d72"/><stop offset="1" stop-color="#2b3337"/></linearGradient>
    <linearGradient id="${wall}" x2=".25" y2="1"><stop stop-color="#cac9b8"/><stop offset=".65" stop-color="#8f958a"/><stop offset="1" stop-color="#59635f"/></linearGradient>
    <radialGradient id="${shade}"><stop offset=".54" stop-opacity="0"/><stop offset="1" stop-color="#081622" stop-opacity=".3"/></radialGradient>
    <radialGradient id="${id}lamp"><stop stop-color="#fff7bf" stop-opacity=".92"/><stop offset=".33" stop-color="#ffdb83" stop-opacity=".42"/><stop offset="1" stop-color="#f6d998" stop-opacity="0"/></radialGradient>
    <linearGradient id="${id}steel" x2="0" y2="1"><stop stop-color="#061e2c" stop-opacity=".75"/><stop offset=".20" stop-color="#eed3a2" stop-opacity=".18"/><stop offset=".65" stop-color="#56717d" stop-opacity=".15"/><stop offset=".86" stop-color="#113747" stop-opacity=".56"/><stop offset="1" stop-color="#102736" stop-opacity=".7"/></linearGradient>
    <linearGradient id="${id}glass" x2=".45" y2="1"><stop stop-color="#fff5d4" stop-opacity="0"/><stop offset=".5" stop-color="#fff5d4" stop-opacity=".17"/><stop offset=".52" stop-color="#143547" stop-opacity="0"/><stop offset="1" stop-color="#163143" stop-opacity=".14"/></linearGradient>
    <pattern id="${id}brush" width="13" height="62" patternUnits="userSpaceOnUse">
      <path d="M1 0v62M5 0v62M8 0v62M12 10v40" stroke="#fffce6" stroke-opacity=".11" stroke-width=".45"/>
    </pattern>
    <pattern id="${id}grain" width="61" height="59" patternUnits="userSpaceOnUse">
      ${['#fef7d9','#142942'].map((c,j)=>`<path d="${Array.from({length:82},(_,i)=>'M'+(i*i*7+i*19+5*j)%61+' '+(i*13+i*i*4+8*j)%59+'h.9').join('')}" stroke="${c}" stroke-width="1.22" stroke-opacity=".16"/>`).join('')}
    </pattern>
  </defs>
  <g transform="translate(360 0) rotate(90)">
  <rect width="460" height="360" fill="url(#${wall})"/>
  <g transform="translate(30 -9) skewY(3) skewX(-4)">
  <path d="M-50 331H520V395H-50" fill="#353d3b"/><path d="M138 78H520M138 216H520M415-50V340" stroke="#495853" opacity=".5"/>
  <path d="M-60-60H150V351H-60Z" fill="#1c2b31"/>
  <path d="M-60-60H142V347H-60Z" fill="url(#${metal})"/>
  <path d="M-60 26H125V340H-60Z" fill="#1a2628"/><path d="M-60 30H121V337H-60Z" fill="url(#${metal})"/>
  <path d="M-48 30H121V337H-48Z" fill="url(#${id}steel)"/>
  <path d="M-48 30H121V337H-48Z" fill="url(#${id}brush)"/>
  <path d="M-45 34H120V40H-45ZM-45 46H120V48H-45Z" fill="#fdf4e5" opacity=".36"/>
  <path d="M73 33H87V335H67V33M92 33H98V335H92Z" fill="#fffde9" opacity=".08"/>
  <path d="M52 138Q73 131 101 152V332H57Z" fill="#122c37" opacity=".09"/>
  <path d="M149 -10h3v343h-3M-20 331H126V336H-20Z" fill="#172b34" opacity=".62"/>
  <path d="M-20 334H125" stroke="#c4c4af" stroke-width=".9"/>
  <path d="M32 30V338" stroke="#172327" stroke-width="4"/><path d="M37 30V338M136 0V343" stroke="#d2d1c6" opacity=".65"/>
  <ellipse cx="35" cy="11" rx="134" ry="48" fill="url(#${id}lamp)" opacity=".4"/>
  <ellipse cx="299" cy="4" rx="194" ry="127" fill="url(#${id}lamp)" opacity=".45"/>
  <path d="M164 95H198M164 210H198" stroke="#38565b" opacity=".36"/>
  <path d="M163 243h37v27h-37Z" fill="#334445"/>
  <g fill="#eac48c"><circle cx="170" cy="250" r="1.55"/><circle cx="170" cy="255" r="1.55"/><circle cx="174" cy="250" r="1.55"/><circle cx="181" cy="250" r="1.55"/><circle cx="185" cy="250" r="1.55"/><circle cx="181" cy="255" r="1.55"/><circle cx="191" cy="255" r="1.55"/></g>
  <path d="M168 263h22" stroke="#eac48c"/>
  <rect x="165" y="104" width="36" height="101" rx="2" fill="#31403e"/>
  <rect x="164" y="101" width="36" height="101" rx="2" fill="url(#${metal})"/>
  <path d="M167 105H197V140H167z" fill="#081922"/>
  <path fill="#edb174" d="M171 124l4-7 4 7Z"/><text x="181" y="131" font-size="21" fill="#ffd59c" font-family="monospace">7</text>
  <g fill="#738185" stroke="#1e2a2a" stroke-width="2"><circle cx="182" cy="157" r="9"/><circle cx="182" cy="183" r="9"/></g>
  <path d="M178 159l4-5 4 5M178 181l4 5 4-5" stroke="#f9edc1" stroke-width="1.6" fill="none"/>
  <ellipse cx="182" cy="122" rx="27" ry="23" fill="url(#${id}lamp)" opacity=".24"/>
  <circle cx="182" cy="183" r="8.5" fill="none" stroke="#f0b56b" stroke-width="1.2"/>
  <ellipse cx="182" cy="183" rx="21" ry="23" fill="url(#${id}lamp)" opacity=".35"/>
  <g transform="translate(223 26)">
  <path fill="#343127" opacity=".35" d="M4 6H186V279H4Z"/>
  ${printDesign(true)}
  <path d="M4 4H176V268H4Z" fill="url(#${id}glass)"/>
  <path d="M0 184H48M133 184H180M33 268V181" stroke="#f2ddc0" stroke-opacity=".22" stroke-width=".8"/>
  <path d="M4 184H48M133 184H177" stroke="#0c1924" stroke-opacity=".38" stroke-width=".4"/>
  <g transform="translate(58.75 161) scale(2.5)">
   ${paper+obstacles[kind]}

     <path d="M-99 10H-4V29H10V87H-99Z" fill="#ce965b"/>
     <path d="M-99 10H-4V11H-99Z" fill="#edbe87"/>
     <path d="M-99 36H10V37H-99Z" fill="#745033"/>
     <path d="M-38 10H-28V36H-38ZM-51 37H-40V80H-51Z" fill="#f4c891" opacity=".78"/>
     <path d="M-4 29H6V32H-4Z" fill="#f5eddb"/>
     <path d="M-59 50H-12V72H-59Z" fill="#efdbbd"/>
     <path d="M-53 54H-19M-53 57H-40M-53 63H-19M-53 65H-19M-53 67H-19" stroke="#6e482d" stroke-width="1"/>
     <path d="M-130 34H-76V82H-130Z" fill="#ad7142"/>
     <path d="M-130 34H-85V82H-130Z" fill="#e4b476"/>
     <path d="M-110 34H-101V82H-110Z" fill="#fdd391"/>

  </g></g></g>
  <rect width="460" height="360" fill="url(#${id}grain)"/>
  <rect width="460" height="360" fill="url(#${shade})"/>
  </g></svg>`;
}
// Each pasted layer is a crop of an original photograph. Pixels outside the
// crop stay transparent. Rotation turns the printed pattern and occluder together.
function sticker(p) {
  const tx=[0,p.h,p.w,0][p.r], ty=[0,0,p.h,p.w][p.r];
  return `<g transform="translate(${p.a} ${p.b}) translate(${tx} ${ty}) rotate(${p.r*90})"><svg x="0" y="0" width="${p.w}" height="${p.h}" viewBox="${p.x} ${p.y} ${p.w} ${p.h}" overflow="hidden">${fragment(p.k)}</svg></g>`;
}

export {poster, sticker, fragment};
