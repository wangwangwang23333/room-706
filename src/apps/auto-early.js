export async function runEarly(task,G,a){
  const {go,focus,click,wait,find,input,drag,explain}=a;
  const s=G.state;
  const has=selector=>document.querySelector(selector)?.getClientRects().length;
  if(task==='alert'){
    // Opening the event starts normal playback. The call belongs to the
    // monitor, and answering it is the player's decision.
    await go('camera','打开「看家」');
    if(s.monitor!=='alert')await click('[data-mode=alert]','查看客厅的声音提醒');
    return;
  }
  if(task==='callback'){
    if(G.callBusy())return;
    await go('property','打开和管家的聊天');
    if(!G.callBusy())await click('#call-property','回拨视频');
    return;
  }
  if(task==='call'){
    if(s.callPhase!=='claim'||!has('#property-call[data-state=live]'))return;
    if(!has('#property-call.mini'))await click('#call-minimize','保持通话，把视频缩小');
    G.save({cameraPose:null});
    await go('camera','回到看家');
    await click('[data-mode=live]','对照他身后的客厅');
    if(s.callPhase!=='claim'||!has('#property-call[data-state=live]'))return;
    await click('#lamp','切换主灯，观察视频里的光线');
    await wait(6400);
    return;
  }
  if(task==='paper'){
    await go('chat','翻翻七号公寓住户群');
    await click('[data-sys=group]','查看群聊信息');
    await click('[data-route=history]','查找聊天记录');
    await input('.im-history input','','查看历史附件');
    await click('[data-filter=图片]','只看群友拍的图片');
    await click('#history-photo','看看电梯口拍到的东西');
    return click('#im-save-photo','把这张图存起来');
  }
  if(task==='neighbor'){
    if(!s.neighborAlert||s.neighborAlert>Date.now())return;
    await go('neighbor','看看隔壁林野听到了什么');
    if(!s.neighborReplyAt){
      const box=await find('.im-reply textarea');
      if(!box.value.trim())await input('.im-reply textarea','我还在车上。你确定是我家那边？','回复林野');
      await click('.im-send','发出回复，听听他怎么说');
    }
    const photo='.im-log [data-route=group-photo]';
    await find(photo,8500);
    await wait(Math.max(0,s.neighborReplyAt+7250-Date.now()));
    await click(photo,'打开林野转来的电梯口照片');
    return click('#im-save-photo','把纸箱照存进照片');
  }
  if(task==='poster'){
    await go('camera','看看客厅里有没有同样的海报');
    await click('[data-mode=live]','切换直播');
    await click('#ptz','打开摄像机云台');
    if(s.cameraPose?.x||s.cameraPose?.y)await click('[data-pan=center]','回正镜头');
    await drag('.cam-stage .room',[.83,.89],[.20,.12],'转向客厅桌子');
    await explain('同样是橘色胶卷和数字 7。桌上这张露出了左半边。',3100);
    return click('#grab','把桌上的海报截下来');
  }
  if(task==='correct'){
    const saved=()=>s.crops?.home&&s.crops?.chat;
    while(has('.z-save')&&!saved())await click('.z-save','保存之前校正过的图片');
    if(saved())return;
    await click('#z-plus','从相册添加图片');
    if(!s.crops?.home){
      const shot=s.snapshots.find(x=>x.poster);
      await click('[data-z-pick="'+shot.id+'"]','选中桌边海报');
    }
    if(!s.crops?.chat)await click('[data-z-pick=chat]','选中纸箱照');
    await click('#z-send-photos','校正两张海报的拍摄角度');
    await click('.z-save','把校正后的图存到照片');
    return;
  }
  if(task==='qr'){
    const q=(key,text)=>click('[data-q7="'+key+'"]',text);
    await go('photos','打开照片');
    await click('[data-photo=crop-home]','选中客厅海报的校正图');
    if(has('[data-q7=cancel]'))await q('cancel','退出先前的裁剪');
    if(has('[data-q7=edit]'))await q('edit','编辑照片');
    await q('select','裁出左侧没被挡住的部分');
    await drag('.q7-paper',[.946,.5],[.5,.5],'把右边线拖到中间');
    await q('cut','剪下左半边');
    await q('chat','切到纸箱照');
    if(has('[data-q7=del]')){
      await focus('[data-q7=del]','移除之前错位的贴片');
      while(has('[data-q7=del]')){document.querySelector('[data-q7=del]').click();await wait(40)}
    }
    await q('paste','粘贴刚剪下的部分');
    await explain('找到三个大方框。贴片上的方框应该和原图的角对齐。');
    await q('turn','向右转九十度');
    await drag('.q7-paper',[.5,.5],[.5,.26],'沿上边缘对齐');
    await q('read','识别补全的二维码');
    return q('open','打开活动相册');
  }
  if(task==='relay'){
    const r=(key,text)=>click('[data-r7="'+key+'"]',text);
    await go('relay','回到拍摄花絮');
    if(has('.r7-view'))await r('close','先退出单张照片');
    if(!has('.r7-options'))await r('options','查看拍摄顺序');
    await r('oldest','从打板的第一张开始');
    const cols=()=>Number(document.querySelector('.r7-album').dataset.columns);
    while(cols()!==7)await r(cols()<7?'out':'in','把相邻的招手方向排在一起');
    await r('options','按现在的排列重播');
    await explain('看第一排第二张。他一挥手，右边那位就接上了。');
    for(let i=0;i<6&&!has('.r7-album.r7-reveal');i++)await r('step','跟着挥手的方向看下一张');
    await wait(1300);
    return click('.r7-album [data-print="9"]','放大拍到梳妆镜的那张');
  }
  throw new Error('无法执行 '+task);
}
