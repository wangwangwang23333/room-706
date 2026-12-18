import {moment,onTape,stamp,voiceAt} from './footage.js';
import {TIME} from './events.js';
import {framePose,includesCode} from './camera-angle.js';
import {brightProjection,canRaise,seesGlass} from './audience.js';

// Keep just the immutable frame data in the save, never the SVG or a pointer
// to a player. A still must not trigger discoveries when the album is opened.
export function saveSnapshot(s,{day,minute,t,lit=false,night=false,house=false,live=false,pose,spill=false}){
  const shots=s.snapshots??[];
  const {flash=false,neon=false,sound='',headlights}=live?{}:moment(day,minute,t);
  const caption=!live && onTape(day,minute,t) && voiceAt(t)?'“他今天还回来吗？”':sound;
  const frame={
    id:'snap-'+(shots.length+1),day,minute,t,live,lit,house,
    ...(headlights!=null?{headlights}:{}),
    ...(live&&pose?{pose:framePose(pose),poster:includesCode(pose)}:{}),
    ...(lit&&night?{night:true}:{}),dim:live && lit && !night && brightProjection(s),flash,neon,caption,
    tickets:Boolean(live && house && (!lit||night) && canRaise(s) && seesGlass(pose)),
    spill:live && spill
  };
  return {snapshots:[frame,...shots]};
}

// Older saves indexed frames from the shoot by the reflected time.
export const snapshotMinute=frame=>frame.day==='yesterday' && frame.minute===TIME.reflected &&
  (frame.flash||frame.neon||frame.caption) ? TIME.archive : frame.minute;
export const snapshotAt=frame=>(frame.day==='today'?'今天':'昨天')+' '+snapshotMinute(frame)+':'+stamp(frame.t);
