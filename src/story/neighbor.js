// The chat schedules messages ahead of time. Hints and replies must wait
// until each actual delivery, including after a reload.
export const neighborDelay={sound:980,poster:3000,photo:5050,question:5100};

export function neighborStage(s,now=Date.now()){
  if(!s.neighborAlert || now<s.neighborAlert)return 'none';
  if(!s.neighborReplyAt || now<s.neighborReplyAt)return 'alert';
  const elapsed=now-s.neighborReplyAt;
  if(elapsed>=neighborDelay.question)return 'question';
  if(elapsed>=neighborDelay.photo)return 'photo';
  if(elapsed>=neighborDelay.poster)return 'poster';
  return 'waiting';
}
