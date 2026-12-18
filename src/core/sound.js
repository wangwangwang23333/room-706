import {rate,renderSound} from './foley.js';

const sampleCache=new Map(),effects=new Map();
const options={muted:false,locked:false,ringing:false,duck:false};
const live=new Set(),speech=new Set(),recent=new Map();
let ctx,bed,cab,ring,epoch=0,away=false;
const enabled=()=>ctx&&!options.muted&&!options.locked&&!away&&!document.hidden;

function buffer(id){
  if(!sampleCache.has(id)){
    const file=new URL('../assets/audio/'+id+'.wav', import.meta.url);
    sampleCache.set(id,fetch(file).then(r=>r.arrayBuffer()).then(b=>ctx.decodeAudioData(b)).catch(()=>null));
  }
  return sampleCache.get(id);
}
function effect(id){
  if(!effects.has(id)){
    const pcm=renderSound(id);
    if(!pcm)return;
    const b=ctx.createBuffer(1,pcm.length,rate);
    b.copyToChannel(pcm,0);
    effects.set(id,b);
  }
  return effects.get(id);
}
function duck(){
  // Leave space for both sides of an aligned recording, including paused seeks.
  const quiet=options.duck||options.ringing||speech.size;
  bed.gain.setTargetAtTime(quiet?.12:1,ctx.currentTime,quiet?.035:.29);
}

function play(data,{target=ctx.destination,level=1,speed=1,offset=0,when=0,loop=false,voice=false,sweep=0,then}={}){
  const node=ctx.createBufferSource(),gain=ctx.createGain();
  node.buffer=data;
  node.loop=loop;
  node.playbackRate.value=speed;
  gain.gain.value=level;
  node.connect(gain);
  if(sweep&&ctx.createStereoPanner){
    const pan=ctx.createStereoPanner();
    pan.pan.setValueAtTime(-sweep,when);
    pan.pan.linearRampToValueAtTime(sweep,when+data.duration/speed);
    gain.connect(pan).connect(target);
  }else gain.connect(target);
  const handle={gain:gain.gain,stop(){
    if(!live.has(handle))return;
    node.onended=null;
    node.stop();
    remove();
  }};
  function remove(){
    live.delete(handle);
    if(speech.delete(handle))duck();
    node.disconnect();gain.disconnect();
  }
  node.onended=()=>{remove();then?.()};
  live.add(handle);
  if(voice){speech.add(handle);duck()}
  node.start(when,offset);
  return handle;
}

// Schedule on the audio clock. Nothing loops or queues up while the device sleeps.
function traffic(id,delay){
  const car=id==='passing';
  play(effect(id),{
    when:ctx.currentTime+delay,target:bed,speed:.92+Math.random()*.16,
    level:.8+Math.random()*.2,sweep:car?(Math.random()<.5?.6:-.6):0,
    then:()=>traffic(id,car?16+Math.random()*25:7+Math.random()*5)
  });
}
function refresh(){
  if(!ctx)return;
  if(!enabled()){
    ++epoch;
    for(const source of live)source.stop();
    recent.clear();
    ring=cab=null;
    bed.gain.cancelScheduledValues(ctx.currentTime);
    bed.gain.value=0;
    ctx.suspend().catch(()=>{});
    return;
  }
  if(ctx.state!=='running')ctx.resume().catch(()=>{});
  if(!cab){
    cab=play(effect('cab'),{target:bed,loop:true});
    traffic('wiper',2.4);
    traffic('passing',9);
  }
  if(options.ringing&&!ring)ring=play(effect('ring'),{loop:true});
  if(!options.ringing&&ring){ring.stop();ring=null}
  duck();
}
export function setAudio(patch){
  if(Object.keys(patch).every(k=>options[k]===patch[k]))return;
  Object.assign(options,patch);
  refresh();
}
export function unlock(){
  try {
    const Context=window.AudioContext||window.webkitAudioContext;
    if(!Context)return;
    if(!ctx){
      ctx=new Context();
      bed=ctx.createGain();
      bed.gain.value=0;
      bed.connect(ctx.destination);
      document.addEventListener('visibilitychange',refresh);
      window.addEventListener('pagehide',()=>{away=true;refresh()});
      window.addEventListener('pageshow',()=>{away=false;refresh()});
      ['ambient','crowd','talk','hello','applause'].forEach(buffer);
    }
    refresh();
  } catch { /* Captions remain available. */ }
}

export function cue(id){
  if(!enabled()||ctx.currentTime-(recent.get(id)??-1)<.16)return;
  const version=epoch;
  let playing=true,source;
  if(id==='applause'){
    buffer(id).then(data=>{
      if(playing&&data&&epoch===version)source=play(data,{level:.5,voice:true});
    });
  }else{
    const data=effect(id);
    if(!data)return;
    source=play(data);
  }
  recent.set(id,ctx.currentTime);
  return ()=>{playing=false;source?.stop()};
}

// Audio and stills use the same clip position, including after a manual seek.
export function audioTrack(){
  let source,token=0,version,active,offset=0,volume=1,factor=1;
  function stop(){
    source?.stop();source=null;active=null;token++;
  }
  function sync(kind,pos,rate,level=1){
    if(!enabled()||!kind||pos<0||pos>=12){if(active)stop();return}
    volume=level;
    if(epoch===version&&active===kind&&factor===rate&&Math.abs(pos-offset)<.25){
      offset=pos;
      if(source)source.gain.value=level;
      return;
    }
    stop();active=kind;factor=rate;offset=pos;version=epoch;
    const request=token;
    buffer(kind).then(b=>{
      if(!b||request!==token||epoch!==version||offset>=b.duration)return;
      source=play(b,{speed:rate,level:volume,offset,voice:true});
    });
  }
  return {sync,stop};
}
export function say(found){
  unlock();
  if(!enabled())return;
  const nodes=[],version=epoch;
  let playing=true;
  const files=found?['talk','applause']:['hello'];
  Promise.all(files.map(buffer)).then(tracks=>{
    if(!playing||version!==epoch)return;
    if(!found)tracks.push(effect('rustle'));
    let when=ctx.currentTime;
    for(const data of tracks){
      if(!data)continue;
      nodes.push(play(data,{when,voice:true}));
      when+=data.duration;
    }
  });
  return ()=>{playing=false;nodes.forEach(node=>node.stop())};
}
