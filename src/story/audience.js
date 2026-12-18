// Only events observed while this fictional phone was sharing are in the show.
// No browser screen capture, real clock, network, or other app data is used.
export function seenOnStage(state,patch){
  if(state.castOff||state.finished)return null;
  const log=state.stageLog||[];
  const next=[];
  const add=(key,line)=>{
    if(!log.some(entry=>entry.key===key))next.push({key,line});
  };
  if(patch.alarmSeen)add('alarm','刚才那个提醒算开场吗？我这排还没领到耳机。');
  if(patch.callWitness)add('lamp',patch.callFrame?.lit===false?'他关灯的时候，我旁边那个人把工作证摘了。':'一开灯我就认出来了。这个前台，昨天也在。');
  if(patch.room)add('form','右边有张交接单，谁看清编号了？');
  if(patch.sheetWon)add('meter','刚才灯一明一暗，是在对电表啊。');
  if(patch.qrWon)add('poster','真把两张照片拼到一块儿了。');
  if(patch.mirrorSeen)add('mirror','他把镜子那张放大了。场务刚往这边看了一眼。');
  if(patch.synced)add('clock','昨晚那张照片里有我。别往外传。');
  if(patch.rideTo&&patch.rideTo!==state.rideTo)add('route','他把终点改成了'+patch.rideTo+'。');
  return next.length?[...log,...next]:null;
}

// A pale document on the auditorium screen lights the viewers. Only a
// disputed bill connects the two room numbers to the audience's ticket.
export const paperPages=new Set(['bill','sheet','form','old','ride','ticket','receipt','browser','directory']);
export const brightProjection=s=>Boolean(s.castOff&&s.ticketSeen&&paperPages.has(s.projected));
export const curtainUp=s=>Boolean(brightProjection(s)&&s.projected==='bill'&&s.room&&s.sheetWon&&s.billSeen&&s.posted);
export const glare=s=>Boolean(s.lampOn&&!s.lampNight);
export const visibleFromHome=s=>curtainUp(s)&&!glare(s);
// A shared switch reports on/off. It cannot override the owner's power-on
// scene, so the desk can unwittingly leave a readable reflection.
export const canRaise=s=>visibleFromHome(s)&&(!!s.accessRevoked||!!s.lampOn);
export const seesGlass=pose=>(pose?.y??0)<=202;
// Camera order, left to right, back row first. Yesterday's selfie reverses it.
export const returnSeat=10;
export const ticketHolders=new Set([2,5,7,8,returnSeat,11]);
export const ticketShot=s=>s.snapshots?.find(frame=>frame.tickets);
export const canProject=(s,route)=>!s.finished&&(route!=='bill'||Boolean(s.room&&s.sheetWon&&s.billSeen))
    &&(paperPages.has(route)||['still','archive','album-live','album-video','compare'].includes(route));
