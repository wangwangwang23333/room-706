// The cab is already in traffic when the camera alert arrives, 48 s into 20:06.
const start=(20*60+6)*60+48;
const departure=(19*60+18)*60;
const two=n=>String(Math.floor(n)).padStart(2,'0');
const format=t=>two(t/3600)+':'+two(t/60%60);
const current=s=>start+Math.floor(s.travelSeconds||0);
export const phoneTime=s=>format(current(s));

// Reconstruct the clock for players partway through the previous build only.
export function initialElapsed(s){
  if(Number.isFinite(s.travelSeconds))return s.travelSeconds;
  const minute=s.posted?47:s.applause?44:s.witness?40:s.livePhoto?34:s.ticketSeen?31:
    s.sheetWon||s.relayWon?28:s.qrWon?21:s.room?13:s.heard?9:6;
  return (minute-6)*60;
}

// Integrate a nonnegative, stop-and-go speed. It eases to a halt behind the
// queue, never exhausting a clue or timing out a player who takes a long time.
export function tripAt(s){
  const elapsed=s.travelSeconds||0, destination=s.rideTo||'七号公寓';
  const t=current(s), cycle=2*Math.PI/22;
  const moved=1.7*(elapsed+Math.sin(cycle*elapsed)/cycle);
  const distance=3200*(1-Math.exp(-moved/3200));
  const congestion=(3200-distance)/1000;
  const detour=destination==='城东派出所'?5:destination==='市民广场咖啡店'?-6:0;
  const left=(59.2+detour)*60-distance*.76;
  const eta=Math.round((start+elapsed+left)/60);
  const delay=eta-(20*60+56+detour);
  const duration=t-departure;
  return {
    elapsed,destination,distance,congestion,delay,
    eta:format(eta*60),clock:format(t),liveTime:format(t)+':'+two(t%60),
    duration:two(duration/60)+':'+two(duration%60),
    remaining:Math.ceil(left/60)
  };
}
