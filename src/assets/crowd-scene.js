import {ticketHolders} from '../story/audience.js';

// The live photo and the moment behind the glass use the very same seating plan.
// Coordinates here are those of the apartment camera, before the selfie flip.
const seats = [
  // hair, jacket, top, hair colour, skin, tilt, accessory
  ['crop',   '#e49b43','#423633','#231e27','#e5a575', -4,'cap'],
  ['lob',    '#588798','#e1cdb4','#402533','#f0b590',  6,'pendant'],
  ['sweep',  '#a09d96','#362f48','#171f30','#c98565', -2,'glasses'],
  ['bun',    '#b55650','#301e36','#282835','#f2bc96', -7,'earrings'],
  ['curls',  '#3e7880','#699793','#643d38','#b57457',  4,'scarf'],
  ['bob',    '#88667d','#f3d7a9','#182133','#ebb58c',  3,'collar'],
  ['part',   '#507284','#ecdfc9','#1c2331','#d48f6f',  3,'hood'],
  ['ribbon', '#d09c74','#672d37','#533443','#f2bc8b', -5,'earrings'],
  ['crop',   '#804452','#bed2c6','#161e2b','#ce8667',  2,'beanie'],
  ['bang',   '#2f777c','#c1b5af','#211e2f','#ebb485',  6,'glasses'],
  ['sweep',  '#786454','#2d2730','#513538','#b87355', -3,'beard'],
  ['lob',    '#9b4241','#c38b82','#1b202d','#f2bea1', -6,'hood']
];

const path=(d,fill,opacity=1)=>`<path d="${d}" fill="${fill}" opacity="${opacity}"/>`;
const line=(d,stroke,width=1,opacity=1)=>`<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}" opacity="${opacity}" stroke-linejoin="round" stroke-linecap="round"/>`;
const dot=(cx,cy,r,fill)=>`<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}"/>`;
const group=(markup,transform,cls='')=>`<g transform="${transform}" class="${cls}">${markup}</g>`;
const rim='#bceeff', rose='#ffb79f', shadow='#130f21';

function hairStyle(style,colour,accessory) {
  const swept = {
    crop:'M-28 5L-31-12L-27-11L-30-21L-25-20L-25-29L-15-31L-17-36L-7-34L-2-39L4-36L13-37L12-34L23-32L22-28L30-24L28-19L32-12L29-10L27 5L23 6L20-15Q5-12-3-17L-15-13L-13-17L-23-11L-24 5Z',
    lob:'M-28 24Q-40-12-25-28Q-18-40 2-36Q10-41 25-29Q37-16 32 19L28 40L22 13L21-3Q8-7 4-23Q-2-11-20-1L-19 4L-23 1L-23 26Z',
    sweep:'M-26 11L-31-10L-35-9Q-36-26-20-29L-23-36Q-14-32 2-39Q17-43 23-33Q29-35 35-23L30-24L34-14L29-16L26 7H23L20-11L17-9L16-20Q9-11-4-8L1-15Q-9-9-14-10L-10-15L-22-11L-24 10Z',
    bun:'M-27 8Q-37-15-21-31Q-10-42 10-36Q34-30 27 7L23 10L20-9Q6-13-8-24Q-11-11-21-8L-23 11Z',
    curls:'M-28 6Q-41 2-34-9Q-43-15-33-25Q-38-33-25-32Q-24-44-12-37Q-2-49 10-39Q21-44 24-32Q38-36 35-24Q44-14 34-12Q39 2 26 8L20 1Q26-14 14-13Q12-6 4-13Q-6-7-7-15Q-17-11-18-18Q-20-11-26-9L-23 7Z',
    bob:'M-30 28Q-38 11-31-19Q-26-37-9-38Q20-45 29-22Q34-9 30 13L35 29L21 27L20-8H10L9-16L6-8L-7-8L-10-14L-11-8L-22-9L-19 29Z',
    part:'M-26 9L-33-11L-31-10Q-34-37-5-35Q15-42 29-24L31-13L29-14L26 9L21 3L23-6Q3-12-5-23Q-5-11-23-4L-21-9L-24 10Z',
    ribbon:'M-26 11Q-38-17-20-31Q-9-40 9-35Q33-37 30-2Q24-10 20-11L21 4Q15-4 11-20Q2-9-15-10L-10-15L-21-9L-24 16Z',
    bang:'M-28 25L-32-5Q-30-37-7-37Q18-43 29-21Q36-10 29 24L25 41L22 10L19-5L14-4L10-12L9-6L-6-6L-5-11L-11-6L-22-9L-22 13L-25 32Z'
  };
  let extra='';
  if(accessory==='cap') extra=
    path('M-31-9Q-32-36-10-40Q16-47 24-23L27-13Z','#be542c')+
    path('M-22-17Q4-24 24-18L42-9Q43-6 31-5L2-10L-20-10Z','#ed8a49')+
    line('M-12-38Q-3-37 2-20M-18-10Q6-15 39-8','#ffd18b',1.8)+
    path('M1-33H11L4-24H0L5-30H1Z','#fbe6bc');
  if(accessory==='beanie') extra=
    path('M-28-13Q-26-36-6-42L2-45L20-39Q31-29 30-14Z','#c89749')+
    path('M-31-20Q-5-29 31-21L30-8Q6-14-30-8Z','#e5ac5d')+
    line('M-31-19Q-5-28 31-20M-30-9Q4-15 30-9','#ffdb92',1.2)+
    path('M-18-20L-7-22V-12L-18-11Z','#733d38');
  return path(swept[style],colour)+
    line('M-29-14Q-27-28-16-32L-9-34M8-33Q20-34 26-23',rim,1.8,.49)+
    line('M-23-23Q-16-31-7-31M-18-24L-12-27M19-24L24-17',rose,1.5,.32)+extra;
}

function portrait(i) {
  const [style,coat,under,colour,skin,tilt,accessory]=seats[i];
  const backHair = ['lob','bang','bob'].includes(style)
    ? path('M-28-22Q-37-5-33 17L-39 35L-34 33L-39 52L-2 48L42 54L35 34L38 36L31 13Q32-14 21-27Z',colour)
    : style==='bun'?dot(11,-34,15,colour)+line('M4-45Q18-55 24-35',rim,1.5,.4)
    : style==='ribbon'?path('M-21-19Q-44-41-40-9Q-33 3-42 35L-30 47L-18 30Z',colour)+path('M-36-29L-25-21L-18-39L-16-20L-30-9Z','#b84749'):'';
  const face = ['lob','bang','bob','bun','ribbon'].includes(style)
    ? 'M-25-10Q-21-31 4-30Q29-30 24 5L21 16Q7 34 1 34Q-5 35-20 19L-24 10Z'
    : 'M-25-11Q-23-32 0-31Q26-29 25-8L23 7L21 20L9 32L-6 33L-21 22L-24 8Z';
  function eye(side) {
    const folded = [3,6,11].includes(i);
    const bowl=folded ? line('M4 0Q10-6 17-1',shadow,2.7)
      :path('M4 0Q10-5 17-1Q11 5 4 0','#fff2db')+dot(10,-.1,3.1,shadow)+
       line('M4 0Q10-5 17-1',shadow,1.6)+dot(9,-1,.8,rim);
    return group(bowl+line('M4-6Q12-11 18-7',colour,2.1)+
      path('M4 2Q10 6 18 3Q11 9 4 2','#613036',.36),`scale(${side} 1)`);
  }
  let extra='';
  if(accessory==='glasses'||i===6) extra=
    path('M-21-5L-4-5L-5 5L-19 6ZM4-5L21-5L19 6H5Z','#a0c7da',.23)+
    line('M-25-4L-21-3M-21-5Q-13-8-3-5L-4 4Q-11 10-19 5ZM-3-3H3M3-5Q13-8 21-5L19 5Q11 10 4 4Z M21-4L25-5',shadow,2.2)+
    line('M-18-5L-14-5M6-5H10',rim,1.5)+line('M-17 3L-12-3M11 3L16-3',rim,1.4,.48);
  if(accessory==='earrings') extra=dot(-24,11,3,'#ffdc99')+dot(24,11,3,'#ffdc99')+line('M-24 11V20M24 11V20','#f9ba77',1.3);
  const mouth=i%3===1 && accessory!=='beard' ? line('M-6 17Q0 21 7 16','#873632',2.1) :
    path('M-9 14Q1 18 10 13Q3 25-3 22Q-7 20-9 14','#6d3039')+
    path('M-8 15Q2 18 9 14Q0 22-8 15','#fff4db');
  const head=dot(-24,5,6,skin)+dot(24,5,6,skin)+path(face,skin)+
    path('M-23-13L-8-21L15-18L-9-9L-19-5L-16 5L-18 12L-8 26L3 33L-6 32L-19 20L-24 9Z','#723544',.48)+
    path('M18-16L23-10L22 5L19 15L17 19L19 8L15 0Z','#ffe7c4',.53)+
    path('M0-2L-4 10L3 11L0 8Z','#793341',.53)+
    line('M2 2L4 8','#ffe6b4',1.5,.8)+
    (accessory==='beard'?path('M-24 6Q-21 15-8 11L4 12Q19 10 23 5L20 23L8 35L-5 36L-20 23Z',colour,.85):'')+
    group(eye(-1)+eye(1)+mouth,'','pose-for-photo')+
    group(line('M-18-6L-4-4M4-4L18-8',colour,2)+
      path('M-17 0Q-11-3-4 0Q-10 4-17 0M4 0Q10-4 17 0Q10 4 4 0','#f1e5cf')+
      dot(i%3-12,0,2.8,shadow)+dot(i%3+9,0,2.8,shadow)+
      line('M-6 18Q0 15 7 17',shadow,2.2),'','pose-in-house')+
    hairStyle(style,colour,accessory)+extra;
  const jacket=path('M-54 92L-51 57Q-49 47-17 38L-11 33H11L17 38Q48 45 51 57L54 92Z',coat)+
    path('M-17 38L-11 32H12L18 39L12 94L-10 94Z',under)+
    path('M-11 21L-12 38Q-2 52 12 38L11 23Z',skin)+
    path('M-11 21L-12 38L11 30V16Z',shadow,.56)+
    path('M-51 57L-35 64L-33 58L-24 83L-20 67L-13 91H-52ZM45 54L35 75L35 65L26 92H52Z',shadow,.31)+
    line('M-50 62L-47 54L-25 44M30 45L46 53L49 60',rim,1.6,.67)+
    (accessory==='hood'?
      path('M-9 34Q-33 27-33 43Q-20 64-3 58L-10 93H12L5 59Q22 62 33 40Q24 26 11 35Q9 48-1 51Q-12 44-9 34Z',coat)+
      line('M-30 39L-13 54L-1 56L18 50L29 38M-12 55V74M10 54V82',rim,2,.82)
    :accessory==='scarf'?
      path('M-23 37L-14 32Q1 45 18 31L23 44L5 49L14 83L-5 88L-9 51L-23 46Z','#b94f40')+
      line('M-17 40L-4 45L15 41M0 49L6 81','#f6ba87',3,.72)
    :['collar','beard','glasses','pendant'].includes(accessory)?
      path('M-28 40L-14 32L-1 93L-22 60L-16 56L-26 57ZM28 40L14 32L1 93L22 60L16 56L26 57Z',shadow,.45)+
      line('M-14 33L-4 83M14 33L4 83',rim,1.2,.4)
    :line('M-16 38Q0 63 16 38',under,5))+
    (accessory==='pendant'?line('M-12 39L0 61L13 39','#f8c780',1.2)+dot(0,61,3,'#f8c780'):'');
  return group(backHair,`rotate(${tilt})`)+group(jacket,'','scene-jacket')+group(head,`rotate(${tilt})`,'scene-head');
}

function hand(i) {
  const [,coat,,,skin]=seats[i];
  const angle=[-8,4,-5,3,7,-2,2,-3,-2,3,0,5][i];
  const fingers=i%4===1?
    'M-5 6L-9-5Q-12-11-9-11L-4-7L-9-25Q-8-29-5-25L0-13L5-26Q9-28 9-24L6-9Q14-12 11-3L7 7Z':
    'M-6 8L-9-4L-15-10Q-16-15-12-13L-8-10L-10-24Q-8-27-6-23L-4-14L-4-29Q-3-33 0-29L1-15L3-27Q5-30 7-26L6-13L10-22Q13-24 13-20L11-6L7 8Z';
  return group(
    path('M23 60L31 44L38 7L54 8L53 61Q47 74 37 76L18 70Z',coat)+
    path('M26 56L31 49L34 32L36 60L47 56L45 61L29 69Z',shadow,.38)+
    line('M40 9L36 30M54 9L52 50',rim,1.8,.68)+
    '<g class="scene-ticket"><rect x="26" y="-22" width="46" height="29" rx="2" fill="#ffedc9"/><path d="M31-16H65 M31-11H51 M31-5H46" stroke="#a85636" stroke-width="2.5"/><rect x="55" y="-10" width="10" height="11" fill="#293447"/></g>'+
    group(path(fingers,skin)+path('M-6 7L-9-3L0 1L6-10L5 7Z','#994953',.52)+
      line('M-6 0L-3-4L3-6M8-4L8 0','#834047',1)+
      line('M-7 0L-5 7H6L9-1','#ffd8b2',1.3),'translate(46 1)')+
    line('M37 9L55 10',shadow,5)+line('M39 8L53 9',rim,1.5),
    `scale(${i===0?-1:1} 1) rotate(${angle} 40 50)`,ticketHolders.has(i+1)?'hands':'hands seated');
}

export function audience(id) {
  return seats.map((_,i)=>{
    const x=[70,179,295,409,522,635,69,182,293,408,520,631][i];
    const y=[187,177,187,181,188,178,309,303,315,306,315,304][i];
    return group(
      `<rect x="-55" y="-9" width="110" height="114" fill="url(#${id}-velvet)" rx="23"/>`+
      line('M-51 32V11Q-51-5-34-6H30Q53-6 52 15V40','#eb926e',2,.56)+
      line('M-48 7L-45 79M47 7L44 79','#500f23',3,.67)+
      group(portrait(i)+hand(i),`scale(${i>=6?1.06:1})`)+
      `<rect x="-55" y="65" width="110" height="40" fill="url(#${id}-lap)"/>`+
      line('M-52 82H-40M39 82H52','#81353d',8)+line('M-50 81H-41M40 81H50','#d38a6b',2,.65),
      `translate(${x} ${y})`,'scene-seat'
    );
  }).join('');
}
