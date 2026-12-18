import {phoneTime} from './trip.js';
export const TIME={order:'19:59', form:'20:00', alarm:'20:06', arrived:'21:17', reflected:'20:54', archive:'21:01'};
export const venueName='半岸剧场';
export const now=phoneTime;
export const questions=[
  ['请确认退租房源','七号公寓 706 · 整租'],
  ['本次退租原因','租约到期','工作变动','房屋问题','其他'],
  ['居住期间遇到过哪些问题？','噪声干扰','设施损坏','卫生问题','没有'],
  ['水电结算单接收方式','站内信','短信'],
  ['现场交接签验'],
  ['明天需要协助搬运吗？','自行搬运','预约搬运'],
  ['门禁卡归还方式','交给验房员','已归还前台'],
  ['接受电话回访吗？','可以','仅限站内信']
];
// The resident's next/previous controls skip the management copy of the work order.
export function nextQuestion(n){return n===4?6:n+1}
export function previousQuestion(n){return n===6?4:Math.max(1,n-1)}
export const canPost=s=>Boolean(s.ticketSeen&&s.synced&&s.applause&&s.savedClip&&s.savedPhoto);
export const receipt=[
  ['19:51','场外连线 · 门禁报修','169'],
  [TIME.order,'首次知情 · 不可重演','1,999']
];
