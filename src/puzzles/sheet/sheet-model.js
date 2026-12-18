// Floor meters report short changes in load. Labels are physical meter serials,
// never a resident's room number. Address assignment is stable for this save.
export const meters=['7421','7423','7426','7430','7432','7435','7437','7441','7448','7452'];
const nominal=[278,524,160,416,643,312,136,425,189,551];
const otherLoads=[42,9,26,60,35,6,13,28,24,8];
export const watts=18,nightWatts=2;
export const lampPower=night=>night?nightWatts:watts;
export const lampDelta=entry=>(entry.lit?1:-1)*lampPower(entry.night);

export function meterSetup(state,random=Math.random){
  return meters.includes(state.meterId)?{}:{meterId:meters[Math.floor(random()*meters.length)]};
}

export function toggleLamp(state,trip){
  const old=state.lampLog||[],n=old.length;
  const lit=!state.lampOn;
  // A wall switch or a shared account can power the lamp. Only the owner
  // sets the power-on scene. Switching off always releases the actual load.
  const night=Boolean(lit?state.nightDefault:state.lampNight);
  const sample={night,stamp:trip.liveTime,second:Math.floor(trip.elapsed),lit,seq:(old.at(-1)?.seq||0)+1};
  return {lampOn:lit,lampNight:lit&&night,lampLog:[...old.slice(Math.max(0,n-11)),sample]};
}

const start=20*3600+6*60+48;
function stamp(t){
  const s=start+t;
  return [Math.floor(s/3600)%24,Math.floor(s/60)%60,s%60].map(v=>String(v).padStart(2,'0')).join(':');
}
function changes(index,state){
  const home=meters.indexOf(state.meterId);
  const relative=(index-home+meters.length)%meters.length;
  const history=state.lampLog||[];
  if(!relative)return history.map(e=>({...e,delta:lampDelta(e)}));
  // Another flat has a similar light, but its changes don't follow both edges.
  if(relative===3||relative===7){
    return history.filter(e=>e.lit===(relative===3)).map(e=>({...e,delta:lampDelta(e)}));
  }
  // Similar fixtures on the same floor also drew 18 W earlier tonight.
  // They switched in both directions, but before the first remote operation.
  if([2,5,8].includes(relative)){
    const off=-4*relative;
    return [off,off-23-relative].map((second,i)=>({
      second,stamp:stamp(second),delta:i?watts:-watts
    }));
  }
  return [];
}

export function readMeter(id,state,elapsed){
  const index=meters.indexOf(id),own=id===state.meterId;
  const period=7+(index*7)%11,phase=index*5;
  const load=otherLoads[index],at=Math.floor((elapsed+phase)/period);
  const events=changes(index,state);
  let power=nominal[index]+(own?(state.lampOn?lampPower(state.lampNight):0):events.reduce((n,e)=>n+e.delta,0));
  const idle=[2,5,9].includes((index-meters.indexOf(state.meterId)+meters.length)%meters.length);
  if(!own&&!idle){
    power+=at%2?load:0;
    for(let n=at;n>at-6;n--){
      const second=n*period-phase;
      events.push({second,stamp:stamp(second),delta:n%2?load:-load});
    }
  }
  // At the handover several units change tariff together. The batch alone
  // cannot tell the resident which account powers their room.
  const batch=own||[2,5,8].includes((index-meters.indexOf(state.meterId)+meters.length)%meters.length);
  const startAt=batch?-468:-480-index*38;
  events.push({second:startAt,stamp:stamp(startAt),delta:nominal[index]-5,note:batch?'代付启动':'住户接电'});
  events.sort((a,b)=>b.second-a.second||(b.seq||0)-(a.seq||0));
  return {id,power,events};
}

export function verifyMeter(id,state){
  const log=state.lampLog||[];
  if(!meters.includes(id)||!meters.includes(state.meterId))return 'unmatched';
  if(!log.some(e=>e.lit)||!log.some(e=>!e.lit))return 'pending';
  const paired=changes(meters.indexOf(id),state);
  return log.every(e=>paired.some(p=>p.seq===e.seq&&p.stamp===e.stamp&&p.delta===lampDelta(e)))?'matched':'unmatched';
}

// Match only the visible fields. A pair can be picked in either order,
// including two opposite switches within a single second.
export function verifyMeterPair(pair,state){
  const log=state.lampLog||[];
  if(!log.some(e=>e.lit)||!log.some(e=>!e.lit))return 'pending';
  if(pair.length!==2)return 'unmatched';
  const [a,b]=pair;
  if(a.id!==b.id||!meters.includes(a.id)||!meters.includes(state.meterId)
      ||a.delta*b.delta>=0)return 'unmatched';
  const events=changes(meters.indexOf(a.id),state);
  return pair.every(row=>
    events.some(e=>e.stamp===row.stamp&&e.delta===row.delta)
    &&log.some(e=>e.stamp===row.stamp&&row.delta===lampDelta(e))
  )?'matched':'unmatched';
}
