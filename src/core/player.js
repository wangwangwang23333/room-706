// One controllable clock for footage, subtitles, scrubbing and side-by-side playback.
export function createPlayer({duration,draw}){
  let t=0, running=false, rate=1, start=0, raf=0;
  const paint=()=>draw(t,running,rate);
  function tick(time){
    if(!running)return;
    t=Math.min(duration,t+Math.max(0,time-start)*.001*rate);
    start=time;
    if(t>=duration)running=false;
    paint();
    if(running)raf=requestAnimationFrame(tick);
  }
  function stop(){running=false;cancelAnimationFrame(raf)}
  return {
    get time(){return t},get running(){return running},
    seek(v){t=Math.max(0,Math.min(+v,duration));start=performance.now();paint()},
    play(){if(running)return; if(t>=duration)t=0;running=true;start=performance.now();paint();raf=requestAnimationFrame(tick)},
    pause(){stop();paint()},
    speed(value){rate=value;paint()},
    stop
  };
}
