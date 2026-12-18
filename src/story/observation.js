import {neighborStage} from './neighbor.js';

// Events that are still unfolding have no puzzle hint or automatic action.
// Never infer a line of dialogue from a scheduled call or a queued message.
export function pendingObservation(s){
  if(s.sentTo&&!s.finished&&Date.now()<s.replyDue)return '照片发出去了。等一等，看看对方怎么说。';
  if(s.callPending)return '是公寓管家发来的视频邀请。还没接通。';
  switch(s.callPhase){
    case 'dialing': return '还在呼叫，等接通再听听。';
    case 'connected': return '刚接通，先听听管家怎么说。';
    case 'reaction': return '视频还没结束，听听对面在说什么。';
  }
  if(s.callFrame?.pending)return '视频通话还在进行。';
  const neighbor=neighborStage(s);
  if(neighbor==='none'&&s.neighborAlert)return '通话刚结束。';
  if(neighbor==='waiting')return '消息发出去了，先等林野回话。';
  if(neighbor==='poster')return '林野说他在找照片，等他发过来再看。';
  if(neighbor==='photo')return '林野刚发来一张图片。';
}

export function callStep(s){
  if(s.callPhase==='claim')return 'call';
  if(s.callAttempted||s.callOffered||s.propertyCheck||(s.castOff&&s.alarmSeen))return 'callback';
  return 'sound';
}
