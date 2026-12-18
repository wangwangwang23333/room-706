import {initialElapsed,tripAt} from '../story/trip.js';

// Share one monotonic foreground clock between the phone, ride and live feed.
// Followers are owned by the visible screen, never by individual animations.
export function startJourney(state,save,notify){
  state.travelSeconds=initialElapsed(state);
  let last=performance.now(),saved=state.travelSeconds, timer;
  const paused=()=>document.hidden || !state.route || state.route==='intro';
  const checkpoint=()=>{
    if(state.travelSeconds!==undefined && state.travelSeconds!==saved){
      saved=state.travelSeconds;
      save({travelSeconds:saved});
    }
  };
  const tick=()=>{
    const t=performance.now();
    if(!paused()){
      state.travelSeconds+=(t-last)/1000;
      notify(tripAt(state));
      if(state.travelSeconds-saved>=30)checkpoint();
    }
    last=t;
  };
  function visibility(){
    clearInterval(timer);
    last=performance.now();
    if(document.hidden)checkpoint();
    else timer=setInterval(tick,250);
  }
  document.addEventListener('visibilitychange',visibility);
  window.addEventListener('pagehide',checkpoint);
  visibility();
  return {
    snapshot:()=>tripAt(state),
    resetTime(){last=performance.now()}
  };
}
