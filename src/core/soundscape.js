import * as sound from './sound.js';

// Audio follows events inside the simulated phone. The night drive sits
// behind calls and recordings. No microphone or real notification is used.
export function audioFor(state) {
  const play=id=>sound.cue?.(id);
  function sync(){
    sound.setAudio?.({muted:!!state.muted,locked:state.route==='lock'||!!state.finished,
      ringing:!!state.callPending,duck:!!state.callPhase||state.route==='camera'});
  }
  function changed(patch){
    const connected=patch.callPhase==='connected'&&state.callPhase!=='connected';
    const ended=patch.callPhase===null&&!!state.callPhase;
    const stop=patch.castOff&&!state.castOff||state.projected&&patch.projected===null;
    const shutter=patch.snapshots?.length>0;
    const tap=typeof patch.lampOn==='boolean'&&!!state.lampOn!==patch.lampOn;
    const echo=patch.echoSeen&&!state.echoSeen;
    return ()=>{
      if(['muted','callPending','callPhase','finished'].some(k=>k in patch))sync();
      if(connected)play('answer');
      if(ended)play('hangup');
      if(stop)play('power');
      if(tap&&(!state.cameraMuted||state.callPhase))play('switch');
      if(shutter)play('shutter');
      if(echo)play('message');
    };
  }
  return {changed,sync,play};
}
