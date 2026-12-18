import {TIME} from './events.js';

export const stamp=sec=>String(Math.floor(sec)).padStart(2,'0');
export const clipStart=31;
export const recordStart=28;
// Quantize to the 0.1 s resolution of the two transport controls.
export const matchingOffset=offset=>Math.abs(Math.round(offset*10)-(clipStart-recordStart)*10)<=4;
export const clipLength=12;
// The camera, phone and file metadata use network time. The clock on the
// wall has its own setting, including in the audience's mirrored Live Photo.
export const wallAt=minute=>changeMinute(minute,-7);
export function moment(day,minute,seconds) {
  const match=day==='yesterday' && minute===TIME.archive;
  // Light coming through the street window is visible on the sofa, but
  // can't illuminate the audience on the other side of the glass.
  if(day==='yesterday' && minute===TIME.reflected){
    const pass=seconds<10 ? seconds : seconds-34;
    if(pass>=1 && pass<5)return {flash:false,neon:false,sound:'',headlights:(pass-1)/4};
  }
  const flash=match && seconds>=36.8 && seconds<39.2;
  const neon=match && ((seconds>=32 && seconds<33)||(seconds>=34 && seconds<35));
  const cues=[
    [31.3,32.5,'三……'], [33,34,'二……'], [35,36,'一……'],
    [36.8,39.2,'咔嚓。']
  ];
  const sound=match?cues.find(([lo,hi])=>seconds>=lo&&seconds<hi)?.[2]:'';
  return {flash,neon,sound:sound||''};
}
export const voiceAt=t=>t>=3.3 && t<5.6;
export const onTape=(day,minute,seconds)=>day==='today' && minute===TIME.alarm && seconds<clipLength;
export function changeMinute(time,step){
  const [h,m]=time.split(':').map(Number);
  const total=(h*60+m+step+1440)%1440;
  return stamp(total/60)+':'+stamp(total%60);
}
