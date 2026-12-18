// Original mono source sounds. Render a short sound once and reuse its AudioBuffer.
// Levels are deliberately below the dialogue in assets/audio.
export const rate=22050;
const {sin,PI,exp,min,max}=Math;
const tau=2*PI;
const frames=t=>Math.round(t*rate);
const lengths={
  cab:8.4,wiper:1.63,passing:4.3,
  ring:3.75,message:.23,answer:.22,hangup:.36,
  knock:1.85,rustle:.58,seats:1.65,power:1.7,switch:.15,shutter:.24
};

export function renderSound(id){
  if(!Object.hasOwn(lengths,id))return;
  const data=new Float32Array(frames(lengths[id]));
  let seed=706;
  const noise=()=>((seed=Math.imul(seed,1664525)+1013904223|0)/2147483648);
  function mix(at,duration,sample){
    const start=frames(at),len=min(frames(duration),data.length-start);
    for(let i=0;i<len;i++)data[start+i]+=sample(i/rate,i/len);
  }
  // Knuckles, latches and camera springs excite different resonances.
  function tap(at,f,gain,decay=.009){
    mix(at,decay*7,t=>gain*min(1,t*2000)*exp(-t/decay)*(
      sin(tau*f*t)+(.62*sin(tau*f*2.47*t)+.9*noise())*exp(-3*t/decay)));
  }
  function tone(at,f,level,decay){
    mix(at,decay*7,t=>level*min(1,210*t)*exp(-t/decay)*(sin(tau*f*t)+.18*sin(tau*f*2*t)));
  }
  function buzz(at,level){
    mix(at,.16,(t,x)=>{
      const p=tau*(154*t+62*t*t);
      return level*min(1,x*10,(1-x)*4)*(sin(p)+.29*sin(2*p)+.14*sin(3*p)+.1*noise());
    });
  }
  // Turbulence through glass, rubber and cloth. Remove subsonic rumble.
  function air(at,duration,speed,envelope){
    let low=0,base=0;
    mix(at,duration,(t,x)=>{
      low+=speed*(noise()-low);
      base+=.008*(low-base);
      return (low-base)*envelope(t,x);
    });
  }

  switch(id){
    case 'cab': {
      // Slowly shifting engine harmonics under rolling tyres and rain on the roof.
      air(0,8.4,.046,t=>.116+.019*sin(1.5*t));
      air(0,8.4,.54,t=>.014+.003*sin(2.27*t));
      mix(0,8.4,t=>{
        const p=tau*49*t+3.2*sin(1.5*t);
        return .0058*sin(p*2)+.0031*sin(p*3+.44)+.0018*sin(p*4+.2);
      });
      // Crossfade the first 0.4 s into the end. The loop starts 0.4 s in.
      const overlap=frames(.4),end=data.length-overlap;
      for(let i=0;i<overlap;i++)data[end+i]+=(data[i]-data[end+i])*i/overlap;
      return data.subarray(overlap);
    }
    case 'wiper':
      for(const at of [.01,.78]){
        tap(at,146,.023,.028);
        air(at,.68,.16,(t,x)=>.072*sin(x*PI));
        mix(at,.68,(t,x)=>.016*sin(tau*(128*t+68*t*t)+.3*sin(80*t))*sin(x*PI));
      }
      tap(1.47,125,.031,.019);
      break;
    case 'passing':
      air(0,4.3,.12,(t,x)=>.13*sin(PI*x)**5);
      air(.5,3.6,.52,(t,x)=>.027*sin(PI*x)**7);
      mix(0,4.3,(t,x)=>.013*sin(tau*(172*t-6*t*t))*sin(PI*x)**4);
      break;
    case 'ring':
      for(const at of [.012,.41]){
        buzz(at,.053);
        tone(at,493.9,.066,.096);
        tone(at+.1,659.3,.052,.127);
      }
      break;
    case 'message':
      buzz(.01,.061);
      tap(.028,375,.023);
      break;
    case 'answer':
      tap(.005,422,.066);
      tone(.019,728,.046,.036);
      break;
    case 'hangup':
      tone(.01,586,.044,.034);
      tone(.105,392,.053,.043);
      break;
    case 'switch':
      tap(.002,1356,.068);
      tap(.024,482,.088,.014);
      break;
    case 'shutter':
      tap(.001,1430,.092);
      tap(.016,786,.05);
      air(.011,.095,.67,(t,x)=>.058*sin(x*PI));
      tap(.098,978,.102);
      tap(.114,487,.055,.016);
      break;
    case 'knock':
      // Two close taps on a pane, a hesitant third from farther back.
      for(const [at,gain] of [[.012,.115],[.225,.096],[1.05,.068]]){
        tap(at,218,gain,.048);
        tap(at,643,gain*.53,.097);
        tap(at,1387,gain*.29,.08);
        tap(at+.047,323,gain*.28,.076);
        tap(at+.093,217,gain*.14,.098);
      }
      break;
    case 'rustle':
      air(.002,.33,.28,(t,x)=>.057*sin(PI*x)**2);
      tap(.106,263,.058,.036);
      tap(.108,546,.027,.022);
      break;
    case 'seats':
      for(const at of [0,.24,.56]){
        air(at,.67,.36,(t,x)=>.072*sin(PI*x)**2);
        tap(at+.11,173,.076,.024);
        mix(at+.14,.41,(t,x)=>.026*sin(tau*((285-at*182)*t-160*t*t)+2*sin(t*27))*sin(PI*x)**3);
        tap(at+.67,126,.07,.04);
      }
      break;
    case 'power':
      tap(.005,376,.11,.018);
      tap(.046,895,.076);
      air(0,1.56,.15,(t,x)=>.075*(1-x)*min(1,t*45));
      mix(.003,1.5,(t,x)=>{
        const p=269*(1-exp(-t*1.3));
        return .046*min(1,t*41)*(1-x)**2*(sin(tau*p)+.33*sin(tau*p*2));
      });
      break;
  }
  return data;
}
