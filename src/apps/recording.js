import {TIME} from '../story/events.js';
import {stamp,clipStart,moment,voiceAt,onTape,wallAt} from '../story/footage.js';
import {lightAt} from '../story/recordings.js';
import {setScene} from './scene.js';

// One source for picture, sound and clue timing in both players.
export function recordingFrame(G,room,track,{day,minute,t,running,speed,volume}){
  const alert=onTape(day,minute,t),crowd=day==='yesterday'&&minute===TIME.archive;
  const light=lightAt(G.state,day,minute,t);
  room.classList.toggle('warm',light.lit);
  room.classList.toggle('night-lamp',light.night);
  const cue=moment(day,minute,t);
  const display=room.querySelector('.feed-time'),clock=room.querySelector('.wall-clock');
  const time=(day==='today'?'今天 ':'昨天 ')+minute+':'+stamp(t);
  if(display.textContent!==time)display.textContent=time;
  const reading=wallAt(minute);
  if(clock.textContent!==reading)clock.textContent=reading;
  let caption=cue.sound;
  if(alert&&voiceAt(t)){
    caption='“他今天还回来吗？”';
    if(!G.state.heard)G.save({heard:true});
  }
  if(cue.flash&&!G.state.witness)G.save({witness:true});
  const kind=alert?'ambient':crowd?'crowd':null;
  track.sync(running&&volume>0?kind:null,alert?t:t-clipStart,speed,alert?Math.pow(volume,1.6):volume);
  setScene(room,cue,caption);
}
