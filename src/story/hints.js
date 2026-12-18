import {ticketShot,curtainUp,glare} from './audience.js';
import {TIME,canPost} from './events.js';
import {pendingObservation,callStep} from './observation.js';
import {neighborStage} from './neighbor.js';
import {hasCallRecording} from './recordings.js';

// Public names are also shown in the share sheet and in CodeZ's saved items.
export const materials = {
  'album-video':['照片 · 客厅录像','video'],'album-live':['照片 · 实况合影','image'],
  camera:['看家 · 客厅','video'], archive:['已保存的客厅录像','video'], ride:['我的行程','car'],
  messages:['消息','chat'], property:['七号公寓 · 管家','chat'], form:['退租回访','form'],browser:['浏览器','search'],
  chat:['七号公寓住户群','chat'], neighbor:['705 林野','chat'], history:['查找聊天记录','search'],
  old:['退租回访样表 · 上周','form'], sheet:['七楼电费分摊','grid'],
  photos:['照片','image'], still:['照片','image'], codez:['CodeZ','spark'],
  qr:['校正图','image'], relay:['隔墙合拍','image'],
  bill:['分摊原单','grid'],directory:['观演通 · 场馆查询','search'], ticket:['场次详情','ticket'], review:['评价照片 · 昨天','image'],
  compare:['影像对照','grid'], receipt:['现场动态','ticket'], settings:['设置','settings']
};

const hasPoster = s => s.snapshots?.some(shot => shot.poster);

const images = {chat:'电梯口纸箱照',home:'海报完整入镜的客厅截图'};
const hasChat = s => s.boxPhoto || s.crops?.chat;
const hasHome = s => s.crops?.home || hasPoster(s);
function uncorrected(s) {
  return Object.keys(images).filter(k => !s.crops?.[k] && (k==='chat' ? s.boxPhoto : hasPoster(s)));
}

// The originals, a reply with corrected images, and the saved copies are
// distinct. Either original may arrive first and be sent on its own.
function album(s) {
  if (s.qrWon) return 'relay';
  if (s.crops?.chat && s.crops?.home) return 'qr';
  if (hasChat(s)) return hasHome(s) ? 'correct' : 'poster';
  if (neighborStage(s)!=='none') return 'neighbor';
  return hasHome(s) || s.boxSeen || s.qrSeen ? 'paper' : 'photos';
}

function correctionLines(s) {
  const needed=uncorrected(s);
  const ready=new Set(s.conversation?.flatMap(m=>m.result?.cropKeys || []));
  const waiting=needed.filter(k=>ready.has(k)), send=needed.filter(k=>!ready.has(k));
  const names=keys=>keys.map(k=>images[k]).join('和');
  const save=waiting.length ? '在 CodeZ 里找到'+names(waiting)+'对应的校正图，在回复里点「存入照片」。' : '';
  const upload=send.length ?
    '点 CodeZ 输入框左侧的「＋」，从相册选'+names(send)+'，点「发送」。在回复里点「存入照片」。' : '';
  return [
    waiting.length ? 'CodeZ 回复里的小图，你能在手机相册里找到吗？'
      : '照片里的方格有点歪。哪一个应用能帮你把它们摆正？',
    waiting.length ? '回到原来的对话，看看小图下面的操作。校正过的图得先留在手机里。'
      : '看看 CodeZ 输入框旁边。除了打字，你还能把什么交给它看？',
    save+upload+(send.length===2?'两张可以一起发。':'')+(needed.length>1?'如果分开发了两条消息，记得两条回复都要存。':'')+
      (send.length?'也可以从「照片」逐张点分享，选「在 CodeZ 中询问」。':'')
  ];
}

function survey(s) {
  if (s.submitted && !s.viewRecord) return 'rejection';
  if (s.question!==5) return 'form';
  if (!s.formDispute) return 'onsite';
  if (!s.rideProof) return 'rideProof';
  if (!s.savedAlert && !hasCallRecording(s)) return 'saveAlert';
  return 'files';
}

function meter(s) {
  if (!s.sheetWon) return 'sheet';
  if (!s.room) return survey(s);
  return 'bill';
}

export function next(s) {
  if (s.finished) return 'done';
  if (pendingObservation(s)) return 'waiting';
  if (s.posted) {
    if (s.sentTo) return 'lastLine';
    if (s.ticketRead) return 'recipient';
    if (ticketShot(s)) return 'readTicket';
    if (!s.castOff) return 'cast';
    if (!s.releaseSeen && !s.room) return 'release';
    if (!s.room) return survey(s);
    if (!s.sheetWon) return 'sheet';
    if (!s.billSeen) return 'openBill';
    if (!curtainUp(s)) return 'project';
    if (s.interruptedLight&&!s.accessRevoked&&glare(s)&&!s.nightDefault) return 'access';
    return 'finish';
  }
  if (!s.ticketSeen) {
    if (s.mirrorSeen) return 'directory';
    if ((s.witness || s.applause) && !s.savedClip) return 'archiveFirst';
    if (s.qrWon || hasChat(s) || hasHome(s) || s.boxSeen || s.qrSeen || s.neighborAlert) return album(s);
    return callStep(s);
  }
  if (!s.savedPhoto) return s.reviewSeen || s.livePhoto ? 'review' : 'ticket';
  if (!s.savedClip) return s.photoClockSeen && s.photoFlashSeen ? 'replay' : 'review';
  if (!s.synced) return 'compare';
  if (!s.witness && !s.applause) return 'inspect';
  if (!s.applause) return 'talk';
  if (!s.receiptSeen && !s.echoSeen) return 'receipt';
  if (s.castOff) return 'publish';
  return s.echoSeen ? 'cast' : 'draft';
}

// A search term alone must not disclose a later scene or a venue name.
function resolve(intent,s) {
  if(pendingObservation(s))return 'waiting';
  const paperKnown=hasChat(s)||hasHome(s)||s.boxSeen||s.qrSeen||s.qrWon||neighborStage(s)==='question';
  if(s.posted&&['bill','sheet','form','old','photos','still','receipt','ticket','chat','neighbor','property','lamp','project'].includes(intent))return next(s);
  switch (intent) {
    case 'bill': return meter(s);
    case 'project': return next(s);
    case 'next': case 'receipt': case 'talk': case 'echo': case 'sound': case 'camera':
    case 'messages': case 'album-video': case 'codez': return next(s);
    case 'publish': return !s.posted && canPost(s) ? 'publish' : next(s);
    case 'cast': case 'settings': return s.castOff ? 'castRecord' : 'cast';
    case 'lamp': return s.callPhase==='claim'?'call':next(s);
    case 'compare': return s.ticketSeen && s.savedClip && s.savedPhoto ? 'compare' : next(s);
    case 'archive': case 'replay':
      return s.ticketSeen && s.photoClockSeen && s.photoFlashSeen ? 'replay' : next(s);
    case 'album-live': case 'review':
      if (s.ticketSeen && s.savedClip && s.savedPhoto && !s.synced && s.route!=='review' && s.route!=='album-live') return 'compare';
      if (s.ticketSeen && (s.reviewSeen || s.livePhoto || s.savedPhoto || s.route==='review')) return 'review';
      return s.ticketSeen ? 'ticket' : next(s);
    case 'ticket': return s.ticketSeen ? 'ticket' : next(s);
    case 'directory': return s.mirrorSeen ? 'directory' : next(s);
    case 'browser': return s.mirrorSeen && !s.ticketSeen ? 'directory' : 'browser';
    case 'poster': {
      const progress=album(s);
      return progress==='photos' ? 'pan' : progress;
    }
    case 'correct': return !s.qrWon && uncorrected(s).length ? 'correct' : paperKnown?album(s):next(s);
    case 'still': case 'relay': case 'qr': case 'photos': return paperKnown?album(s):next(s);
    case 'group': case 'group-photo': case 'history': case 'paper': return paperKnown?'paper':next(s);
    case 'neighbor': return paperKnown||s.neighborAlert ? album(s) : next(s);
    case 'sheet': return meter(s);
    case 'old': case 'form': return s.room ? 'plan' : survey(s);
    case 'property': case 'call': return s.callPhase==='claim'?'call':next(s);
    case 'ride': return s.formDispute && !s.room ? 'rideProof' : 'ride';
    default: return intent;
  }
}

function surveyLines(s) {
  const passed=s.submitted || s.question>=6 || s.answers?.[4]!=null;
  return [
    passed ? '翻回去时，题号和刚才填过的一样吗？' : '管家的回访可以照实填。留心每次选完以后，题号往前走了几格。',
    passed ? '「上一题」沿着你走过的路线后退。页面上还有别的东西能显示位置吗？'
      : '把题号和上面的进度放在一起看。中间有一段你答过吗？',
    (!passed?'从「消息」打开七号公寓管家的退租回访，按实际情况答到第 4 项，选完会到第 6 项。':'')+
      '拖动上方的进度条，停在 5 / 8，查看物业联。'
  ];
}

function meterLines(s) {
  const count=s.lampLog?.length||0;
  const entry=s.meterSeen || s.route==='sheet' ? '' : '在住户群打开置顶的「七楼电费分摊」。';
  return [
    count>=2 ? '只碰巧对上一次的表，下一次还对得上吗？'
      : count ? '这一跳真是你造成的吗？能不能让它往反方向再跳一次？'
      : '表号没写房号。你人在车里，还能让家里的用电量变一下吗？',
    count>=2 ? '把设备记录和电表明细摆在一起，比较每次变化的时间和方向。'
      : '看看「看家」直播画面下的设备。能控制的电器，功率是多少？',
    entry+'到「看家」→「直播」，'+(count>=2?'':'把客厅主灯'+(count?'再切换一次':'开、关各一次')+'，')+'点「设备记录」记下时间。'+
      '回到分摊表，点表号看历史，'+(s.nightDefault||s.lampLog?.some(e=>e.night)?'核对每次开关时的实际功率。夜灯是 2W，日常是 18W。':'找每次开灯同时增加 18W、关灯同时减少 18W 的那块。')+'点底部「核对户表」，勾选同一表号下符合开、关时间的那两条变动，再点「核对」。'
  ];
}

function material(key,s) {
  const page=(route,lines)=>({route,lines});
  const group=s.historySeen || s.route==='chat' ? 'chat' : 'messages';
  const history=s.historySeen ? 'history' : group;
  switch (key) {
    case 'waiting': return page('messages',Array(3).fill(pendingObservation(s)||'等一下，看有没有新消息。'));
    case 'callback': return page('property',[
      s.callAttempted?'刚才的视频已经结束了。想再问问管家，可以从聊天记录里回拨。'
        :s.callbackRequestedAt?'管家刚发来一条私信，想让你回个视频。'
        :s.callOffered?'管家的视频没接通，看看消息里能不能回拨。':'管家现在方便打视频吗？去消息里问问他。',
      '打开「消息」里和管家的对话。通话记录和右上角的视频图标都能用来打视频。',
      '去「消息」打开管家私聊，点右上角的视频图标回拨。'
    ]);
    case 'call': return page('property',[
      '他人在哪儿，除了听他说，还能从视频里看出什么？',
      '通话时可以同时打开「看家」。想个办法，让一个画面里发生的变化在另一个画面里也看得见。',
      '通话中点左上角「小窗」，打开「看家」→「直播」，切换一次客厅主灯，开灯或关灯都行。看他身后的外套。'
    ]);
    case 'neighbor': return page('neighbor',neighborStage(s)==='question' ? [
      '林野说要帮你找东西，他后来又发了什么？',
      '看看他转来的图片。要留着和别的图一起看，可以先把它放在哪里？',
      '打开「消息」→「705 林野」，等几秒，点开他转发的电梯口纸箱照，点「保存」。'
    ] : [
      '刚才的动静，住在隔壁的人听见了吗？',
      '等通话结束，看看「消息」里隔壁邻居问了什么。输入框里的那句话，他收到了吗？',
      '打开「消息」→「705 林野」，回复他刚才的消息。输入框里的话可以改，写好点「发送」。'
    ]);
    case 'browser': return page('browser',[
      '试着从手边的材料里挑一个你不熟悉的名词。',
      s.room ? '平面图上除了房号，还印着这里从前的名字。' : '要是邻居也遇到过电表和房号对不上的麻烦，他们会用什么词搜索？',
      '在「浏览器」里搜「串表」'+(s.room || s.qrSeen ? '或「七号摄影棚」' : '')+(s.mirrorSeen || s.witness ? '，也可以查「单向玻璃」' : '')+'。这些资料可以帮你核实猜想。'
    ]);
    case 'sound': return page('camera',[
      s.heard ? '刚才那句话，你听清了吗？' : '客厅的摄像头有一条声音记录，听听看是什么动静。',
      '「看家」的消息里有段 12 秒的录像。听不清的话，画面下方还有字幕。',
      '在「看家」→「消息」播放今天 '+TIME.alarm+' 的录像，约第 4 秒看字幕。'
    ]);
    case 'saveAlert': return page('camera',[
      '异议还需要一份能证明交接时屋里有人说话的材料。',
      '「看家」里的告警录像能存到照片里吗？',
      '打开「看家」→「消息」，在今天 '+TIME.alarm+' 的人声录像下点「保存片段」。'
    ]);
    case 'form': return page('form',surveyLines(s));
    case 'rejection': return page('form',[
      '回执上的时间，你人在哪儿？你亲自填过这条记录吗？',
      '回执下面能翻到提交过的内容。回头看看，哪些项目是你答的？',
      '点「查看记录」，把上方进度条拖回 5 / 8。看完物业联，点「对记录有异议」。'
    ]);
    case 'onsite': return page('form',[
      '签验那一分钟，你和手机明明都在路上。',
      '这份记录是谁填的？看看记录下方留给住户的操作。',
      '点「对记录有异议」，看清物业要求证明的两件事。'
    ]);
    case 'rideProof': return page('ride',s.rideProof ? [
      '这张卡片上能看出你什么时候上车吗？',
      '回到签验记录，看看照片附件里有没有刚才存下的那一张。',
      '回到退租回访第 5 项，在异议里点「从相册添加」，选「行程分享卡」。'
    ] : [
      '哪一份记录能证明，签验时你还在车上？',
      '看看「出行」里正在进行的那一单。别人怎样才能看到这趟行程？',
      '点开「出行」，点右上角的分享图标，选「保存行程卡片」。回到退租回访第 5 项的异议，点「从相册添加」，选「行程分享卡」。'
    ]);
    case 'files': {
      const image=s.formProof?.image==='ride';
      const video=(s.formProof?.video==='alert' && s.savedAlert) || (s.formProof?.video==='call' && hasCallRecording(s));
      const clip=s.savedAlert?'今天 '+TIME.alarm+' 的「客厅 · 检测到说话声」':'「管家视频通话」';
      const missing=[!image&&'「行程分享卡」',!video&&clip].filter(Boolean);
      return page('form',missing.length ? [
        '两件事得分开证明。你在哪里，家里又发生了什么？',
        '检查每份附件的时间和类型。再选一份同类文件，会替换掉前一份。',
        '回到退租回访第 5 项，'+missing.map(item=>'点「从相册添加」选'+item).join('，再')+'，点「提交异议」。'
      ] : [
        '两份附件都在了，物业收到你的说法了吗？',
        '回到签验记录，看看附件下方。',
        '在第 5 项点「提交异议」，查看工单附带的原始记录。'
      ]);
    }
    case 'plan': return page('form',[
      '工单上，谁在和你分摊同一盏灯的电费？',
      '留意平面图里落地镜的另一侧，以及图纸上方的旧名字。',
      '在退租回访里看「用电分摊依据」，下方能打开「七楼电费分摊」。也可以在「浏览器」里搜图上的旧名。'
    ]);
    case 'photos': return page('photos',[
      '照片里能找到的，除了你自己拍的，还有哪些？',
      '住户群有以前的聊天记录，看看有没有人拍过楼里的公共区域。',
      '进「消息」里的住户群，从右上角的更多查找聊天记录，搜「电梯」。点开带纸箱的照片，长按选「保存到照片」。'
    ]);
    case 'paper': return page(history,[
      hasPoster(s) ? '桌上这张纸，你的邻居们会不会也见过？翻翻群里的旧图。'
        : '找找以前有没有人拍过电梯口。群聊顶部能查到旧消息。',
      '点群名旁的更多，按地点搜索聊天记录。也可以只看图片。',
      '在「消息」打开住户群，点顶部的更多，选「查找聊天记录」，搜「电梯」或点「图片」。点开带纸箱的照片，长按选「保存到照片」。'
    ]);
    case 'pan': return page('camera',[
      '这台摄像机一直朝着一个方向吗？',
      '在「看家」里切到实时画面，看看镜头能不能跟着手指动。',
      '进「看家」→「直播」，在画面上滑动，或点「云台」用方向键转动镜头。点「截图」就能把当前画面存到「照片」。'
    ]);
    case 'poster': return page('camera',[
      s.snapshots?.some(f=>f.pose?.x>10&&f.pose?.y>60) ? '再看一眼刚才截到的画面。纸上的图案拍全了吗？'
        : '电梯口那张海报有点眼熟。家里是不是也有一张？',
      '回「看家」的直播看看客厅桌边。摄像头能看到的地方，可能比现在画面里的多。',
      '打开「看家」→「直播」，在画面上向左上方滑动，让镜头转向右下方。也可以点「云台」，分别按右和下。等桌边的海报完整入镜，点「截图」。去「照片」查看刚保存的客厅截图。'
    ]);
    case 'correct': return page('codez',correctionLines(s));
    case 'qr': return page('qr',[
      '把桌上的海报和电梯口那张放在一起看，两边被挡住的是同一块吗？',
      '打开两张校正图，看看「编辑」里有什么工具。三个大方框原本应该在哪几个角上？',
      '回「照片」打开纸箱照的校正图，点「编辑」→「裁剪」，把上边线拖到正中，保留下半张，点「剪下」。切到客厅截图的校正图，在编辑工具里点「粘贴」，再点一次「左转」。把补片拖到最右侧，沿白边对齐，点「识别」→「打开活动相册」。'
    ]);
    case 'relay': return page('relay',s.relayWon ? [
      '快门响起的时候，镜面里多了什么？',
      '点开拍到镜子的那张，前后拖动，留意亮起的一瞬间。',
      '快门响过后点开第 9 张，将进度条拖到最右边，看看原先一片黑的地方多了什么。'
    ] : [
      '留意拍摄花絮写的先后顺序。发出招呼的人正看向谁？',
      '同一张照片，换个排法，旁边的人还是原来那位吗？看看照片墙右上角有哪些选项。',
      '点右上角的更多，选「最早在前」，用缩略图的减号调到每行 7 张。点菜单外收起，等到快门响起。'
    ]);
    case 'chat': return page(group,[
      '看看七楼的住户最近在核对什么。',
      '住户群里，哪些东西一直留在新消息上面？',
      '在「消息」打开七号公寓住户群，点置顶的「七楼电费分摊」。'
    ]);
    case 'sheet': return page('sheet',meterLines(s));
    case 'bill': return page('sheet',[
      '电表是你家的，费用全是你自己付的吗？',
      '翻一下代付明细，有一笔发生的时间和签验记录一样。',
      '打开「七楼电费分摊」→「我的账单」，在分摊原单下方打开「观演通 · 团体预订」。'
    ]);
    case 'directory': return page('browser',[
      '镜子里那块招牌上的字，你在别处见过吗？',
      '如果从外面来这里，你会用什么名字在网上查地址？',
      '在「隔墙合拍」第 9 张看清镜里的招牌。打开「浏览器」，输入招牌上的场馆全名并搜索，点「观演通」的「官方票务」，打开场次详情。'
    ]);
    case 'ticket': return page('ticket',[
      '昨天来过的人，有谁拍到了你熟悉的东西？',
      '看看评分最低的那条评价。照片可能多留了几秒。',
      '点开小马的两星评价，长按合照播放实况。看看玻璃里的电子钟，再点「保存实况」。'
    ]);
    case 'review': return page('review',[
      '这张照片会动。背景里的数字是从哪一侧看到的？',
      '长按看实况。留意玻璃里的电子钟，还有快门前那几次闪光。',
      '点「播放实况」和「水平翻转」，看清闪光时的时钟读数。'+(s.savedPhoto?'':'点「保存实况」。')
    ]);
    case 'archiveFirst': return page('camera',[
      '刚才闪光的那一刻值得留下。',
      '回到那段回放，找一找保存片段的操作。',
      '打开「看家」→「回放」，先选昨天，再用「选时间」回到刚才看到闪光的时刻。拖动刻度尺微调，点「保存片段」。'
    ]);
    case 'replay': return page('camera',[
      s.day==='yesterday'&&s.minute===TIME.reflected?'光从哪儿来？合照里亮起来的是沙发，还是玻璃另一边？':'小马听见了整点报时。玻璃里那只钟，走得准吗？',
      '同一幅客厅画面里有两个时间。看家右上角的设备信息能告诉你，录像跟哪只钟走。再找招牌连闪两次之后的那声快门。',
      '看看直播里的钟。墙钟比录像慢 7 分钟，所以合照里的 '+TIME.reflected+' 对应 '+TIME.archive+'。在「看家」→「回放」选昨天，点「选时间」，调到 '+TIME.archive+(s.witness?':37':'')+'，点「确定」。拖动刻度尺，找倒数后的闪光，点「保存片段」。'
    ]);
    case 'inspect': return page('compare',[
      '两段时间轴已经连在一起。闪光的那一刻，客厅里多了什么？',
      '在「我的材料」打开刚保存的影像对照，拖动上方进度条，注意下方的镜子。',
      '在影像对照里把下方录像拖到 9.0 秒。停在镜子亮起的一刻，仔细看里面的人。'
    ]);
    case 'compare': return page('compare',[
      '两边拍的是同一只钟，数字看起来一样吗？哪一瞬间能在两个画面里都找到？',
      '在 CodeZ 的「我的材料」打开「影像对照」。先看上方时钟的方向，再分别拖动两条进度，找同一声快门。',
      '打开 CodeZ →「我的材料」→「影像对照」。若上方时钟是镜像，点一次「水平翻转」，确认数字正向。若进度条已联动，点「取消同步」。把上方实况拖到 6.0 秒，下方录像拖到 9.0 秒，对齐快门。点「以当前帧同步」，再点「保存对照」。'
    ]);
    case 'talk': return page('camera',[
      '刚才看到的是昨天的录像。今晚客厅那头能听见你吗？',
      '回到「看家」的「直播」，寻找能把声音送到家里的功能。',
      '在「看家」切到「直播」，轻点「按住对讲」，选择「我看见你们了」。'
    ]);
    case 'receipt': return page('receipt',[
      '刚才的掌声是从哪儿传来的？',
      '看看观演通刚刚发来的消息。',
      '进「观演通」，打开本场的「现场动态」，看看刚才的互动记录。'
    ]);
    case 'draft': return page('receipt',[
      '掌声之后，看看谁在手机上接了你的话。',
      '在「现场动态」看看观众的留言。写评价时，哪些内容应该只有你能看见？',
      '打开「观演通」的「现场动态」，在「写评价」里随便打几个字，先别发布。等一秒，看看输入框下方有没有来自观众席的消息。'
    ]);
    case 'cast': return page('settings',[
      s.posted || s.echoSeen ? '他们能看见的东西里，有什么是客厅摄像头拍不到的？' : '你是什么时候注意到手机上那个标记的？',
      '切换几个应用，留意屏幕最上面一直没变的颜色。点一下，看看是哪个服务在运行。',
      '点手机左上角的红色时间，查看「屏幕共享」的对象和开始时间，点「停止共享」。'
    ]);
    case 'castRecord': return page('settings',[
      '这次共享已经结束，系统还留着记录。',
      '在「设置」里找找共享的起止时间。',
      '打开「设置」→「屏幕共享」，查看共享给谁、何时开始和结束。无需重新开启。'
    ]);
    case 'publish': return page('receipt',[
      '小马似乎以为你也是来参加演出的。你能从自己的角度补充点什么？',
      '回到「现场动态」，看一眼评价下面附上的材料。那两个视角正好能讲清楚这件事。',
      '打开「观演通」→「现场动态」，在「写评价」下确认已附实况合照和影像对照。点「发布评价」，再点「发布」。'
    ]);
    case 'release': return page('receipt',[
      '你刚刚说的话，和他们读到的，差了什么？',
      '主办方给那句否认起了个幕名。他们凭什么说你同意了？',
      '再看「现场动态」下方的字幕卡，点「查看授权记录」，留意凭证编号、时间和来源。'
    ]);
    case 'openBill': return page('sheet',[
      '户表核对完了。电费里还有谁的份？',
      '签验和代付是两件事。核对两个记录的时间和单号。',
      '回「七楼电费分摊」，点「我的账单」，对照财务联和剧场的授权记录。'
    ]);
    case 'project': return page('bill',[
      s.projected?'他们能看到的这一页上，能同时找到代付方和签验异议吗？':'如果你的每句话都能被写进剧本，观众还能从哪里看到原件？',
      '想想小马刚才是怎么读到草稿的。有没有办法只把财务联留在他面前，手机仍能做别的事？',
      '从「七楼电费分摊」→「我的账单」打开分摊原单。点右上分享，选「七号公寓 · 单页展示」→「展示此页」。'
    ]);
    case 'access': return page('camera',[
      '刚才那一亮，和你按开关的时间对得上吗？',
      '核对电费时看过一份设备记录。里面除了时间，还能看到谁在操作。',
      '点「看家」直播下方的「客厅主灯」名称，打开「共享管理」，取消七号公寓前台的控制权限。'
    ]);
    case 'finish': return page('camera',[
      '昨晚你是怎么第一次看见观众的？那次只有一瞬间，现在呢？',
      '白纸照亮了观众席。想从玻璃这边拍到票，哪一边应该更暗？',
      '回到「看家」→「直播」，'+(glare(s)?'点「关灯」关掉客厅主灯':s.lampOn?'留着夜灯':s.nightDefault?'让客厅保持暗一些':'保持客厅关灯')+'。如果还在拍桌子，用云台回正。拍到镜中举起的票时，点「截图」。'
    ]);
    case 'readTicket': return page('photos',[
      '那么多人举着票，谁拿的是补票？小马在现场动态里提过自己的座位。',
      '昨天那张合影里的钟，数字是反的。小马说的左边，在监控里是哪边？',
      '进「照片」打开刚截的举票画面。前排戴黄毛线帽的右边，紧挨着他戴眼镜的就是小马。双击他手里的票，读一下背面的时间。'
    ]);
    case 'recipient': return page('still',[
      '明早七点半，除了你，还有谁以为那只是一次搬家？',
      '留一份给剧场以外的人。私下找邻居和在群里说，会得到不同的回应。',
      '打开刚才那张票根截图，点右上分享 →「发送给…」。选林野或住户群。也可以从对应聊天的＋发送这张截图。由你决定收件人。'
    ]);
    case 'lastLine': return page(s.sentTo,Array(3).fill('回到你发照片的那段聊天，看看新消息。'));
    case 'done': return page(s.sentTo||'ride',[
      '车还在往前走。你已经留下了一份独立的记录。',
      '可以回到最后发照片的那段聊天再看看。',
      '结尾保存在最后的聊天记录里。想换一种选择，可以从设置中重新开始。'
    ]);
    case 'ride': return page('ride',s.posted ? [
      '评价已经发出。车仍在路上，你还可以决定接下来去哪儿。',
      '查看「出行」里这趟车现在的目的地。',
      '点「修改终点」，选择你想去的地方。'
    ] : [
      '你昨天真的在那个时候到家了吗？',
      '看「出行」里的历史行程，分清上车时间和到达时间。',
      '昨天 '+TIME.arrived+' 才到家。想改今晚的去处，可以点「修改终点」。'
    ]);
    default: throw new Error('Unknown hint '+key);
  }
}

export function hintPlan(intent,s={}) {
  const key=resolve(intent,s);
  return material(key,s);
}

export const suggest = s => hintPlan('next',s).route;

// A page can request its own tips. Free text goes through hintPlan instead.
export function hintsFor(route,s={}) {
  return hintPlan(Object.hasOwn(materials,route) ? route : 'next',s).lines;
}
