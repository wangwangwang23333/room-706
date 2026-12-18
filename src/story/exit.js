import {ticketShot} from './audience.js';

export const ticketNote='看第一排 04 座，明早七点半的交房直播，正好是我交房的时间。';
const recipient=id=>id==='chat'||id==='neighbor';
export const awaitingDetail=(s,id)=>!s.sentTo&&recipient(id)&&s.imLog?.[id]?.some(m=>m.file==='stub'&&m.by==='me');

// Sending a full frame is always allowed. A contact needs a reason to
// look at one particular slip among the rows of ordinary admission tickets.
export function sendCopy(s,id,at,clock,shot=ticketShot(s)){
  if(!shot?.tickets||s.sentTo||!recipient(id))return null;
  const log=(s.imLog?.[id]||[]).slice(-70);
  log.push({by:'me',file:'stub',shotId:shot.id,at,clock});
  if(!s.ticketRead){
    const group=id==='chat';
    log.push({by:group?'xu':'neighbor',clock,at:at+1420,topic:'photoDetail',
      text:group?'这是从你家拍的？好几个人举着票，你说的是哪张？':'我放大了最左边那张，写着十点散场。你让我看哪一张？'});
    return {imLog:{...s.imLog,[id]:log}};
  }
  return explainPhoto(s,id,ticketNote,at+240,clock,log);
}

// The recipient can also zoom in. Pointing out the seat in chat is enough,
// even if the sender never used our zoom controls.
export function followPhoto(s,id,text,at,clock){
  if(!awaitingDetail(s,id)||!ticketShot(s))return null;
  const q=text.normalize('NFKC').replace(/\s+/g,'');
  // The move-out time is known from the opening. Parroting it to the
  // neighbor shouldn't let him identify a ticket among six similar ones.
  const front=/(?:前排|第一排|第?1排)/.test(q);
  const seat=q.match(/(?:^|[^0-9])0?([1-6一二三四五六])(?:号?座|号位|号票)/);
  if(/后排|第?[二2]排|(?:黄.{0,5}帽|帽子).{0,3}左|不是.{0,5}(?:04|四|4|右)/.test(q))return null;
  if(seat&&!['4','四'].includes(seat[1]))return null;
  const located=(front&&/(?:眼镜|第四|第4|排0?[4四])/.test(q))||
    /黄.{0,4}帽.{0,6}右|绿衣.{0,5}眼镜|眼镜.{0,5}绿衣/.test(q)||
    Boolean(seat&&front);
  const detail=s.ticketRead&&/交房|明早|明天|小马|直播|七点|票背|7:30|7点半/.test(q);
  if(!located&&!detail&&!/交房直播/.test(q))return null;
  const log=(s.imLog[id]||[]).filter(m=>m.topic!=='photoDetail'||m.at<=at).slice(-70);
  return explainPhoto(s,id,text,at,clock,log);
}

function explainPhoto(s,id,text,at,clock,log){
  const group=id==='chat';
  log.push({by:'me',text,at,clock});
  if(!s.ticketRead){
    log.push({by:group?'xu':'neighbor',clock,at:at+1450,topic:'witness',
      text:'看见了，第一排 04 座那张。写的是明早七点半，交房直播。'});
    at+=1600;
  }
  const replies=group?[
    [1580,'property','这张照片里有其他住户，请先撤回。'],
    [3050,'xu','先别撤。我认得那个戴帽子的。'],
    [4750,'xu','是我弟。'],
    [6950,'xu','签租约送的体验券，我出差用不了，转给了他。'],
    [9060,'xu','我刚翻了一下自己的看房确认单。背面也印着「住户出镜许可」。']
  ]:[
    [1700,'neighbor',awaitingDetail(s,'chat')?'群里那张先撤了吧。':'你先别在群里说。'],
    [3500,'neighbor','刚才有人在走廊问我，明早能不能晚半小时再走。'],
    [5310,'neighbor','他手里也有张票。九点整，705。'],
    [8120,'neighbor','我还以为管家问我几点搬，是为了给我留电梯。']
  ];
  for(const [delay,by,text] of replies)log.push({by,text,clock,at:at+delay,topic:'witness'});
  return {sentTo:id,ticketRead:true,replyDue:log.at(-1).at,imLog:{...s.imLog,[id]:log},projected:null,projectedName:null};
}

export function epilogue(s){
  const publicCopy=s.sentTo==='chat';
  const route=s.rideTo==='城东派出所'?'司机在派出所门口打了双闪。我把手机递进值班室。':
      s.rideTo==='市民广场咖啡店'?'我在咖啡店门口下了车，借了个插座，把视频又备份了一份。':
      '前面的车开始动了。我请司机在下个路口靠边。';
  return {title:publicCopy?'那天夜里，群里陆续多了十一张旧票。':'第二天早上七点半，两把钥匙都没还。',
    line:publicCopy?'最早那张是我头一次来看房的日子。场名叫《他会租吗》。':'林野转来一张退票截图。退款事由一栏写着「演员缺席」。',
    ride:!publicCopy&&s.rideTo==='城东派出所'?'我在派出所门口等林野。他下车时，手里还攥着两串钥匙。':route};
}
