import {visibleFromHome,seesGlass,ticketShot} from './audience.js';
import {toggleLamp} from '../puzzles/sheet/sheet-model.js';

// The shared user reacts only when the live camera is pointing at the seats.
// Merely opening a bill, panning over the desk, or watching yesterday cannot trigger it.
export function contested(s,pose){
  return !s.lampOn&&!s.accessRevoked&&!s.finished&&!ticketShot(s)&&visibleFromHome(s)&&seesGlass(pose);
}
export function relight(s,trip,pose){
  if(!contested(s,pose))return null;
  const patch=toggleLamp(s,trip);
  patch.lampLog.at(-1).by='desk';
  return {...patch,interruptedLight:trip.liveTime};
}

// A changed route is only observable during a full-device broadcast. A
// single-page presentation and a previously saved car card can't track it.
export function reroute(s,destination,clock,at){
  const patch={rideTo:destination};
  if(!s.ticketSeen||s.castOff||s.projected||s.sentTo||s.finished||s.routeNoticed||
    destination==='七号公寓'||destination===s.rideTo)return patch;
  const property=(s.imLog?.property||[]).slice(-77);
  const text=destination==='城东派出所'?'城东那边不好停车。你让司机就在派出所对面放你下来。':'广场那家咖啡店十点关门。你打算在那儿坐多久？';
  property.push({by:'property',clock,at:at+1700,topic:'detour',text});
  return {...patch,routeNoticed:true,imLog:{...s.imLog,property}};
}

// These messages are part of the same inbox as replies to the player.
// A tenant who cut access earlier never gets a message about an unseen ticket.
export function warning(s,clock,at){
  if(!s.interruptedLight||s.deskWarning||s.finished)return {};
  const log=(s.imLog?.property||[]).slice(-76);
  log.push({by:'property',at:at+900,clock,topic:'access',text:'主灯怎么掉出我的设备了？'},
    {by:'property',at:at+3300,clock,topic:'access',text:'把灯打开。我可以把昨晚那段从回放里剪掉。'},
    {by:'property',at:at+5700,clock,topic:'access',text:'你蹲在地上找胶带那段。'});
  return {deskWarning:true,imLog:{...s.imLog,property:log}};
}
