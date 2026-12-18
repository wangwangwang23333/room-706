import {TIME} from './events.js';
import {clipLength,onTape,recordStart,stamp} from './footage.js';

// A saved clip is an immutable range of the source footage. It never refers to
// the current camera tab, selected day or live playhead.
const alert={id:'alert',day:'today',minute:TIME.alarm,start:0};
const archive={id:'archive',day:'yesterday',minute:TIME.archive,start:recordStart};

function excerpt(day,minute,at){
  const start=Math.max(0,Math.min(60-clipLength,Math.floor(at)-6));
  return {id:[day,minute.replace(':',''),start].join('-'),day,minute,start};
}
// Witnessing the switch starts recording. The clip is available only
// after the call has ended and its dialogue has been finalized.
export const hasCallRecording=s=>Boolean(s.callWitness&&s.callFrame&&!s.callFrame.pending);

export function recordings(s){
  const other=s.savedExcerpts??(s.otherClip?[excerpt(s.otherClip.day,s.otherClip.minute,s.otherClip.playhead)]:[]);
  return [s.savedAlert&&alert,s.savedClip&&archive,...other].filter(Boolean);
}
export function lightAt(s,day,minute,t){
  const sample=day==='today'&&s.lampLog?.findLast(e=>e.stamp<=minute+':'+stamp(t));
  return {lit:!!sample?.lit,night:!!(sample?.lit&&sample.night)};
}
export const lampAt=(...args)=>lightAt(...args).lit;
export function rangeAt(mode,day,minute,at){
  if(mode==='alert'||onTape(day,minute,at))return alert;
  if(day==='yesterday'&&minute===TIME.archive&&at>=recordStart&&at<=recordStart+clipLength)return archive;
  return excerpt(day,minute,at);
}
export function saveRange(s,mode,day,minute,at){
  const clip=rangeAt(mode,day,minute,at);
  if(clip===alert)return {savedAlert:true};
  if(clip===archive)return {savedClip:true};
  const savedExcerpts=recordings(s).filter(c=>c.id!==clip.id && c.id!=='alert'&& c.id!=='archive');
  return {savedExcerpts:[...savedExcerpts,clip]};
}
export const recordedAt=clip=>(clip.day==='today'?'今天':'昨天')+' '+clip.minute+':'+stamp(clip.start);
