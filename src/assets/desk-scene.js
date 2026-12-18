import {paperMatrix} from '../story/camera-angle.js';
import {leaflet} from '../puzzles/qr/art.js';

const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('');
// A fixed foreground, revealed by moving the lens. The edges of the normal
// shot stay at (0,0)–(720,420), including the original mirror and lamp.
export function panorama(id,room){
  return `<defs>
    <clipPath id="${id}-base"><rect width="720" height="420"/></clipPath>
    <linearGradient id="${id}-desk" x2=".25" y2="1"><stop stop-color="#3a3033"/><stop offset=".45" stop-color="#805440"/><stop offset="1" stop-color="#473032"/></linearGradient>
    <linearGradient id="${id}-side" x2=".35" y2="1"><stop stop-color="#111927"/><stop offset=".48" stop-color="#344152"/><stop offset="1" stop-color="#141d2d"/></linearGradient>
    <radialGradient id="${id}-corner"><stop stop-color="#ffdfad" stop-opacity=".12"/><stop offset="1" stop-color="#090f20" stop-opacity=".27"/></radialGradient>
    </defs>
    <rect x="-140" y="-72" width="1260" height="860" fill="url(#${id}-side)"/>
    <path d="M-140 -8L360 -45L1120 0V-78H-140Z" fill="#111b28"/>
    <path d="M722 -32V330H1120M-136 329H0" fill="none" stroke="#162232" stroke-width="10"/>
    ${repeat(13,i=>`<path d="M-140 ${338+29*i+1.15*i*i}H1120" stroke="#0f1825" stroke-width="2" opacity=".75"/>`)}
    ${repeat(18,i=>`<path d="M${i*64-170} 327l${(i-8)*80} 460" stroke="#101624" opacity=".55" stroke-width="2"/>`)}
    <path d="M25 415H635L1100 761H-140V550Z" fill="#4f4043"/><path d="M70 416H610L978 705H-140V566Z" fill="#313544"/>
    ${repeat(8,i=>`<path d="M-120 ${422+i*31}H640" stroke="#54494d" stroke-dasharray="28 22" stroke-width="12" opacity=".6"/>`)}
    <path d="M-140 -4H-4V315H-140Z" fill="#2a394b"/>
    ${repeat(8,i=>`<path d="M${-130+i*17} -8l-10 325" stroke="#101c2a" stroke-width="8" opacity=".36"/>`)}
    <g transform="translate(748 60)">
      <path d="M0 0H354V272H0Z" fill="#1a202d" stroke="#593d34" stroke-width="10"/>
      ${repeat(2,r=>repeat(18,i=>`<rect x="${8+i*18}" y="${100+r*121-(i%4)*10}" width="15" height="${27+(i%4)*10}" fill="${['#695247','#395260','#877660','#51403e','#224554'][i%5]}"/>`))}
      <path d="M0 130H354M0 251H354M162 0V270" stroke="#593d34" stroke-width="10"/>
    </g>
    <g transform="translate(874 237)">
      <path d="M0 0H180L232 34V169L52 180L0 141Z" fill="#72503a"/>
      <path d="M0 0H180L232 34H52Z" fill="#9d7351"/><path d="M52 34H232V169L52 180Z" fill="#896144"/>
      <path d="M85 0L122 35V78H145V35L108 0" fill="#d8b178" opacity=".7"/>
      <path d="M70 86H121V115H70Z" fill="#d2c7ac"/><text x="75" y="105" font-size="13" fill="#373537">客厅</text>
    </g>
    <g clip-path="url(#${id}-base)">${room}</g>
    <path d="M93 419H418V434H398V477H380V435H126V478H107V434H93Z" fill="#281f25"/>
    <path d="M551 434L1120 393V790H357L507 482Z" fill="#131620" opacity=".66"/>
    <path d="M545 420L1094 400L1200 788H403Z" fill="#251e24"/>
    <path d="M550 417L1095 399L1200 775H408Z" fill="url(#${id}-desk)" stroke="#a17755" stroke-width="3"/>
    ${repeat(50,i=>`<path d="M${551-i*2.84} ${423+i*7}q220 ${i%7} 620 -18" stroke="${i%5?'#1c1a25':'#d0956b'}" stroke-width="${i%5?1.5:2.7}" fill="none" opacity=".19"/>`)}
    <g transform="translate(537 590) rotate(-12) skewX(-15)">
      <rect width="188" height="132" fill="#181722" opacity=".52"/><rect y="-7" width="188" height="132" fill="#aba08d"/>
      <path d="M0 -7L98 89L188 -7" stroke="#746c63" fill="#c6bba9" stroke-width="2"/>
      <path d="M15 102H84M15 109H61" stroke="#7d6b5f" stroke-width="3"/>
    </g>
    <g transform="matrix(${paperMatrix.join(' ')})">
      <path d="M-4 1H186V279H-4Z" fill="#1c1721" opacity=".45"/>${leaflet()}
    </g>
    <g transform="translate(633 478) rotate(19)">
      <ellipse cy="13" rx="43" ry="24" opacity=".34"/>
      <path d="M0 5L54 19l-4 14-6-1-1-7-5-1-2 6-38-11Z" fill="#ae8654" stroke="#724c2b" stroke-width="2"/>
      <ellipse rx="20" ry="13" fill="none" stroke="#cab99e" stroke-width="5"/>
      <rect x="-54" y="-13" width="39" height="27" rx="7" fill="#233646" stroke="#748086" stroke-width="2"/>
      <text x="-47" y="5" font-family="monospace" font-size="13" fill="#e3d3ad">706</text>
    </g>
    <ellipse cx="987" cy="474" rx="49" ry="29" fill="none" stroke="#38272a" opacity=".45" stroke-width="5"/>
    <path d="M574 718l127-21-8 9-119 19-16-2Z" fill="#172537"/><path d="M581 720l99-17" stroke="#b19273" stroke-width="2"/>
    <path d="M410 776L551 417L1100 400L1180 775Z" fill="url(#${id}-corner)"/>
  `;
}
