import {TIME,venueName} from '../story/events.js';
import {returnSeat,ticketShot,canRaise,glare} from '../story/audience.js';
import {clipStart,recordStart} from '../story/footage.js';

export async function runLate(task,G,actions){
  const {go,click,input,focus,wait,explain}=actions;
  const s=G.state;
  const shutter=37;
  const photoTime=String(shutter-clipStart);
  const recordTime=String(shutter-recordStart);

  async function openReview(){
    await go('ticket','翻到最近评价');
    await click('.bad-review[data-route="review"]','打开小马的两星评价');
  }
  async function readPhoto(){
    if(s.savedPhoto)await go('album-live','打开已存的实况合照');
    else await openReview();
    if(document.querySelector('#flip[aria-pressed="false"]'))await click('#flip','把玻璃里反写的数字翻正');
    await focus('.reflected-clock','钟上是 '+TIME.reflected);
    await click('#play-photo','播放实况合照');
    await wait(4850);
    await input('#photo-pos',photoTime,'停在画面最亮的一刻');
    await wait(1350);
    if(!s.savedPhoto)await click('#save-photo','把实况合照存进照片');
  }
  async function center(){
    if(!s.cameraPose?.x&&!s.cameraPose?.y)return;
    await click('#ptz','打开云台');
    await click('[data-pan="center"]','镜头回正');
    await click('#ptz','收起云台');
  }
  async function saveFlash(returning){
    const [hour,minute]=TIME.archive.split(':');
    await go('camera','打开客厅摄像机');
    if(!returning){
      await click('[data-mode="live"]','先用直播校对墙上的钟');
      await center();
      await focus('.feed-time','摄像机跟手机用同一时间');
      await focus('.wall-clock','墙钟比它慢七分钟');
    }
    await click('[data-mode="replay"]','切到回放');
    const flashVisible=()=>document.querySelector('#screen .room.flash');
    if(!returning||!flashVisible()){
      await click('[data-day="yesterday"]',returning?'回到昨天的录像':'选合照拍摄的那一天');
      await click('#jump-time','打开时间选择器');
      await input('#hour',hour,returning?'回到刚才的时段':'跨过整点，选晚上九点');
      await input('#minute',minute,'选到 '+TIME.archive);
      await input('#second',returning?String(shutter):'30',returning?'回到刚才亮起的那一秒':'先从这一分钟的中间找');
      await click('#apply-time','打开这一段录像');
      if(!returning){
        // The clock in the photo gives the minute, never the second. Advance
        // the actual ruler until the camera shows the same flash.
        const ruler=await focus('.sd-ruler-track','沿着时间轴找刚才的闪光');
        for(let i=0;i<30&&!flashVisible();i++){
          ruler.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}));
          await wait(520);
        }
      }
    }
    await wait(1600);
    if(flashVisible()&&!s.savedClip)await click('#save-record','保存这段客厅录像');
  }

  switch(task){
    case 'directory':
      await go('browser','打开浏览器');
      await input('#browser-query',venueName,'输入镜子里的场馆名');
      await click('#browser-search','搜索场馆');
      return click('#browser-ticket','打开观演通的场次详情');
    case 'ticket':
      return openReview();
    case 'review':
      return readPhoto();
    case 'replay':
      if(!s.photoClockSeen||!s.photoFlashSeen||!s.savedPhoto)return readPhoto();
      return saveFlash(false);
    case 'archiveFirst':
      if(s.witness&&!s.savedClip)await saveFlash(true);
      return;
    case 'compare':
      await go('compare','在 CodeZ 中打开影像对照');
      if(document.querySelector('#save-sync:enabled'))await click('#link-time','先解除原有联动');
      if(document.querySelector('#flip[aria-pressed="false"]'))await click('#flip','让两边时钟的方向一致');
      await input('#photo-pos',photoTime,'合照停在快门响起的一刻');
      await input('#record-pos',recordTime,'在客厅录像里找同一声快门');
      await explain('合照的第 '+photoTime+' 秒对应录像的第 '+recordTime+' 秒。让两段始终相差 '+(clipStart-recordStart)+' 秒。',3400);
      await click('#link-time','以当前帧同步');
      return click('#save-sync','保存影像对照');
    case 'inspect':
      await go('compare','查看保存的影像对照');
      await input('#record-pos',recordTime,'停在客厅亮起来的那一刻');
      return focus('.take .room','看看镜子里有什么');
    case 'talk':
      if(!s.witness||s.applause)return;
      await go('camera','回到客厅摄像机');
      await click('[data-mode="live"]','切回今晚的直播');
      await center();
      await click('#mic','打开客厅对讲');
      await click('#found','说一句「我看见你们了」');
      await wait(2100);
      return;
    case 'receipt':
      if(s.applause&&s.ticketSeen)await go('receipt','打开观演通的现场动态');
      return;
    case 'draft': {
      await go('receipt','查看现场动态');
      if(s.castOff||s.posted)return;
      const draft=s.reviewDraft||'';
      await input('#comment',draft.trim()?draft:'我还在车上','在评价里写几个字，先不发布');
      await wait(850);
      if(s.echoSeen)await focus('.mirrored','还没发布，小马怎么就读到了？');
      await wait(750);
      if(draft&&!draft.trim())await input('#comment',draft,'保留原来的草稿');
      return;
    }
    case 'cast':
      if(s.castOff||(!s.posted&&!s.echoSeen))return;
      await click('#cast-indicator','看看左上角的红色标记');
      return click('#cast-stop','停止屏幕共享');
    case 'publish':
      await go('receipt','查看现场动态');
      if(s.posted)return;
      await click('#publish','核对评价和随附的影像');
      return click('#confirm-publish','确认发布评价');
    case 'release':
      await go('receipt','看一下现场字幕');
      await click('#release-record','打开演出授权记录');
      return focus('.permit','记住凭证编号和签验时间');
    case 'openBill':
      await go('sheet','查看本户分摊');
      return click('#verify-meter','打开财务联');
    case 'project':
      await go('bill','查看两户共用的分摊原单');
      await click('#nav [data-sys=share]','原件可以单独分享');
      await click('#present-page','只让右边的投影停在这一页');
      return click('#confirm-page','把原单留给观众核对');
    case 'access':
      await go('camera','看看刚才谁又把灯打开了');
      await click('[data-mode="live"]','回到关联设备');
      await click('#lamp-history','查看两次操作的来源');
      await click('#lamp-members','打开共享管理');
      await click('#lamp-revoke','只收回公寓前台对主灯的控制');
      return click('#confirm-revoke','保留自己的开关权限');
    case 'finish': {
      await go('camera','看看玻璃那头的光');
      await click('[data-mode="live"]','打开直播');
      await center();
      if(glare(s))await click('#lamp','关掉客厅主灯');
      if(!canRaise(s)){
        await wait(1800);
        if(!canRaise(s))return focus('#lamp-history','又亮了。我刚才只按了一次。');
      }
      await wait(2200);
      return click('#grab','留下观众举票的这一帧');
    }
    case 'readTicket': case 'recipient': {
      const frame=ticketShot(s);
      if(!frame)return;
      await go('photos','打开相册');
      await click('[data-photo="'+frame.id+'"]','找到刚才的客厅截图');
      if(task==='readTicket'){
        const paper=await focus('.still-zoom [data-seat="'+returnSeat+'"]','自拍里在黄毛线帽左边，监控里就该在右边');
        const rect=paper.getBoundingClientRect();
        const pointer={bubbles:true,isPrimary:true,pointerId:1,button:0,
          clientX:rect.left+rect.width/2,clientY:rect.top+rect.height/2};
        for(let n=0;n<2;n++){
          paper.dispatchEvent(new PointerEvent('pointerdown',pointer));
          paper.dispatchEvent(new PointerEvent('pointerup',pointer));
        }
        await wait(1300);return;
      }
      await click('#nav [data-sys=share]','保留原图，打开分享');
      await click('#send-copy','你来选收件人');
      return explain('我停在这里。发给谁由你决定。');
    }
    case 'lastLine': return go(s.sentTo,'回去看看新消息');
    default: throw new Error('未知操作 '+task);
  }
}
