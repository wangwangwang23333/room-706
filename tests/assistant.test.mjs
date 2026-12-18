import {test} from 'node:test';
import assert from 'node:assert/strict';
import {answer} from '../src/story/assistant.js';
import {TIME,venueName} from '../src/story/events.js';
import {clipStart,recordStart,matchingOffset,moment} from '../src/story/footage.js';
import {saveSnapshot} from '../src/story/snapshots.js';
import {materials,suggest,hintsFor} from '../src/story/hints.js';
import {canRead,resize,move} from '../src/puzzles/qr/collage.js';
import {newTake,stepTake} from '../src/puzzles/relay/rules.js';

const dispute = {savedAlert:true,question:5,formDispute:true};
const survey = {heard:true,savedAlert:true,rideProof:{},room:true};
const connected = {alarmSeen:true,heard:true,callOffered:true,callWitness:true,neighborAlert:100};
const replied = {...connected,neighborReplyAt:200};
const boxed = {...replied,boxPhoto:true};
const originals = {...boxed,snapshots:[{id:'snap-2',poster:false},{id:'snap-1',poster:true}]};
const corrected = keys=>({photoIds:keys.map(k=>k==='chat'?'chat':'snap-1'),result:{cropKeys:keys}});
const scan = {...originals,crops:{home:true,chat:true},qrSeen:true};
const photo = {...scan,qrWon:true,relayWon:true,mirrorSeen:true};
const venue = {...photo,directorySeen:true};
const booking = {...venue,ticketSeen:true};

test('识别口语和全角输入，切换话题时重新从观察开始',()=>{
  const cases=[
    ['为什么播放声音这么小',{},'camera'],
    ['退租回访我明明答完了，为什么少了一题',{},'form'],
    ['这张图根本扫不出来啊',scan,'qr'],
    ['找不到另一张照片',connected,'neighbor'],
    ['群里的照片',{historySeen:true,boxSeen:true},'history'],
    ['六个人挥手怎么一直循环',{...scan,qrWon:true},'relay'],
    ['表格里怎么有两个同时跳１８Ｗ',{...survey,route:'sheet'},'sheet'],
    ['我应该在场馆目录搜什么',venue,'browser'],
    ['打车订单里昨天几点到家',booking,'ride'],
  ];
  const previous=answer('请直接告诉我问卷的步骤',{});
  for (const [text,state,route] of cases) {
    const a=answer(text,Object.freeze(state),previous);
    assert.equal(a.route,route,text);
    assert.equal(a.level,0,text);
    assert.equal(typeof a.text,'string');
  }
});

test('序列化后仍能承接追问，最多三档，主动要求不剧透时降档',()=>{
  const s={route:'codez',submitted:true};
  const a=answer('问卷填错了',s);
  const b=answer('具体怎么做',s,JSON.parse(JSON.stringify(a)));
  const c=answer('我还是没看懂',s,b);
  assert.deepEqual([a.level,b.level,c.level],[0,1,2]);
  assert.equal(c.route,'form');
  assert.match(c.text,/查看记录.*进度条.*5 \/ 8.*对记录有异议/);
  assert.equal(answer('不明白具体步骤',s,b).level,2);
  assert.deepEqual(answer('再具体一点',s,c),c);
  assert.deepEqual(answer('不要告诉我答案，只要一点提示',s,c),a);
  assert.equal(answer('说说方法',survey,c).level,0);
});

test('从锁屏到读票分流的提示均能衔接，先看授权再追查凭据',()=>{
  const state={};
  for (const [key,route,value=true] of [
    ['start','camera'],['alarmSeen','camera'],['heard','camera'],['callOffered','property'],
    ['callPhase','property','claim'],['callWitness','property'],['neighborAlert','neighbor'],['neighborReplyAt','neighbor'],['boxPhoto','camera'],
    ['snapshots','codez',originals.snapshots],['conversation','codez',[corrected(['home','chat'])]],
    ['crops','qr',scan.crops],['qrSeen','qr'],
    ['qrWon','relay'],['relayWon','relay'],['mirrorSeen','browser'],
    ['ticketSeen','ticket'],['reviewSeen','review'],['savedPhoto','review'],['photoClockSeen','review'],['photoFlashSeen','camera'],
    ['savedClip','compare'],['witness','compare'],['synced','camera'],['applause','receipt'],
    ['receiptSeen','receipt'],['echoSeen','settings'],['castOff','receipt'],['posted','receipt'],['releaseSeen','form'],['room','sheet'],['sheetWon','sheet'],['billSeen','bill'],['projected','camera','bill'],['snapshots','photos',[{tickets:true}]],['ticketRead','still'],['finished','ride']
  ]) {
    state[key]=value;
    let a=answer('我该查什么',state);
    for (const level of [0,1,2]) {
      assert.equal(a.route,route,key);
      assert.equal(a.level,level,key);
      assert.ok(a.text && !a.text.includes(venueName),key);
      if(!state.releaseSeen)assert.doesNotMatch(a.text,/电表|电费|退租|问卷|行程卡片|提交异议/,key);
      if(!state.applause)assert.doesNotMatch(a.text,/草稿|停止共享|屏幕共享|发布评价/,key);
      a=answer('说说方法',state,a);
    }
  }
});

test('提交前后都能找到物业联，返回记录后不再要求重复查看回执',()=>{
  const steps=s=>answer('问卷直接给我答案',s).text;
  assert.match(steps({}),/管家.*退租回访.*4.*6.*拖动.*5 \/ 8/);
  for (const state of [{question:6},{submitted:true,viewRecord:true,question:8},{question:3,answers:{4:0}}]) {
    assert.match(steps(state),/进度条.*5 \/ 8/);
    assert.doesNotMatch(steps(state),/查看记录|退租回访/);
    const [a,b]=hintsFor('form',state);
    assert.doesNotMatch(a+b,/拖动|第 5|物业联/);
  }
  assert.match(steps({question:5}),/对记录有异议/);
  const paper=answer('有没有另一张照片，给我步骤',{...survey,snapshots:[{poster:true}]});
  assert.match(paper.text,/消息.*住户群.*查找聊天记录.*电梯.*图片.*长按.*保存/);
});

test('主动问起异议时分别核对卡片与录像，只补缺少或选错的附件',()=>{
  const steps=s=>answer('提交异议直接给我答案',s);
  const card=steps(dispute);
  assert.equal(card.route,'ride');
  assert.match(card.text,/出行.*右上角.*分享.*保存行程卡片/);
  const recording=steps({...dispute,savedAlert:false,rideProof:{}});
  assert.equal(recording.route,'camera');
  assert.match(recording.text,/20:06.*保存片段/);
  const files=formProof=>steps({...dispute,rideProof:{},formProof});
  assert.match(files({image:'room',video:'archive'}).text,/从相册添加.*行程分享卡.*从相册添加.*20:06.*提交异议/);
  const image=files({video:'alert'});
  assert.match(image.text,/行程分享卡/);
  assert.doesNotMatch(image.text,/20:06/);
  const video=files({image:'ride'});
  assert.match(video.text,/20:06/);
  assert.doesNotMatch(video.text,/行程分享卡/);
  const submit=files({image:'ride',video:'alert'});
  assert.match(submit.text,/提交异议/);
  assert.doesNotMatch(submit.text,/从相册添加/);
});

test('开头不预告来电，漏接或提前停止共享后可回拨，通话见证后优先提示林野的转发',()=>{
  const steps=s=>answer('下一步给我步骤',s).text;
  assert.match(steps({}),/「看家」→「消息」.*20:06.*字幕/);
  assert.doesNotMatch(steps({}),/5\.8 秒|接听|管家|来电/);
  assert.doesNotMatch(steps({heard:true}),/音量|保存片段/);
  assert.doesNotMatch(steps({castOff:true}),/管家|视频电话/);
  assert.match(steps({callPending:true}),/管家.*视频邀请/);
  assert.doesNotMatch(steps({callPending:true}),/前台|小窗|主灯/);
  for (const s of [{castOff:true,alarmSeen:true},{callOffered:true}]) {
    assert.match(steps(s),/管家私聊.*视频.*回拨/);
    assert.doesNotMatch(steps(s),/等待来电|5\.8 秒|小窗|开灯|前台/);
  }
  assert.doesNotMatch(steps(connected),/转发|纸箱|海报/);
  assert.match(steps(replied),/林野.*转发.*纸箱.*保存/);
  assert.match(answer('群里的照片给我步骤',replied).text,/查找聊天记录.*电梯/);
  assert.match(steps(boxed),/直播.*云台.*截图/);
  assert.match(steps(scan),/校正图.*编辑/);
});

test('收到林野私信后要回复，发过一次便不再提示重发；从群里找到原图也能继续',()=>{
  const [first,more,steps]=hintsFor('neighbor',connected);
  assert.doesNotMatch(first+more,/发送|转发|纸箱|保存/);
  assert.match(more,/输入框/);
  assert.match(steps,/林野.*回复.*输入框.*「发送」/);
  assert.doesNotMatch(steps,/转发|纸箱|保存/);
  const after=answer('我该查什么，直接给我步骤',replied);
  assert.equal(after.route,'neighbor');
  assert.match(after.text,/转发.*纸箱.*「保存」/);
  assert.doesNotMatch(after.text,/输入框|发送|改写/);
  assert.equal(suggest({...connected,boxPhoto:true}),'camera');
});

test('纸箱照之后回直播找桌边纸张，不相关截图不会触发校正，提示按追问逐步展开',()=>{
  for(const state of [boxed,{...boxed,qrSeen:true,snapshots:[{live:true,poster:false},{live:false}]}]) {
    for(const q of ['我该查什么','海报另一半在哪','怎么转动摄像头','云台怎么用','照片里只有一张','林野给的图扫不出来','桌上那张纸','截图不完整']) {
      const a=answer(q,state), b=answer('说说方法',state,a), c=answer('告诉我具体步骤',state,b);
      assert.deepEqual([a.route,b.route,c.route],['camera','camera','camera'],q);
      assert.deepEqual([a.level,b.level,c.level],[0,1,2],q);
      assert.doesNotMatch(a.text+b.text,/左上|右下|云台|截图|编辑|裁剪|校正图|存入照片/);
      assert.match(b.text,/看家.*直播.*桌边/);
      assert.match(c.text,/看家.*直播.*左上.*右下.*云台.*右.*下.*海报完整入镜.*点「截图」.*照片/);
    }
  }
  const early=answer('云台怎么用，直接说步骤',{});
  assert.match(early.text,/直播.*云台.*截图/);
  assert.doesNotMatch(early.text,/海报|桌边|纸箱|左上|右下/);
  assert.equal(suggest({snapshots:originals.snapshots}),'messages');
  assert.equal(suggest({...connected,snapshots:originals.snapshots}),'neighbor');
  assert.equal(suggest({...boxed,crops:{chat:true}}),'camera');
});

test('原图齐后可同发或单发，只有存进照片的校正图才能用于拼接',()=>{
  for(const q of ['我该查什么','怎么发图给你','照片是斜的','两张原图','二维码怎么拼','客厅截图怎么办','我从相册点击分享以后呢']) {
    const a=answer(q,originals), b=answer('说说方法',originals,a), c=answer('告诉我具体步骤',originals,b);
    assert.deepEqual([a.route,b.route,c.route],['codez','codez','codez'],q);
    assert.doesNotMatch(a.text+b.text,/＋|发送|校正图|存入照片|裁剪|粘贴/);
    assert.match(c.text,/CodeZ.*输入框左侧.*＋.*纸箱照.*客厅截图.*发送.*存入照片.*分开发.*分享.*在 CodeZ 中询问/);
  }
  const steps=state=>answer('下一步直接给我步骤',state);
  for (const conversation of [[corrected(['chat','home'])],[corrected(['chat']),corrected(['home'])]]) {
    const reply=steps({...originals,conversation:[{},...conversation,{result:{text:'另一条消息'}}]});
    assert.equal(reply.route,'codez');
    assert.match(reply.text,/校正图.*回复.*存入照片/);
    assert.doesNotMatch(reply.text,/＋|「发送」|编辑|裁剪/);
    assert.equal(steps({...scan,conversation}).route,'qr');
  }
  const one=steps({...originals,crops:{chat:true},conversation:[corrected(['chat'])]});
  assert.match(one.text,/客厅截图.*发送.*存入照片/);
  assert.doesNotMatch(one.text,/纸箱照/);
  const other=steps({...originals,crops:{home:true},conversation:[corrected(['chat'])]});
  assert.match(other.text,/纸箱照.*回复.*存入照片/);
  assert.doesNotMatch(other.text,/客厅截图|「发送」/);
  assert.equal(steps({...originals,crops:{chat:true},qrSeen:true}).route,'codez');
  assert.equal(steps({crops:{home:true,chat:true}}).route,'qr');
});

test('镜头转到桌边才能截到残码，原图和校正图均可分开获取',()=>{
  const s={...boxed};
  const capture=(pose,live=true)=>Object.assign(s,saveSnapshot(s,{day:'today',minute:'20:11',t:2,live,pose}));
  const corner={x:390,y:355};
  capture(corner,false);
  capture({x:0,y:0});
  assert.equal(suggest(s),'camera');
  assert.match(answer('这张纸箱照怎么发给你，给我步骤',s).text,/纸箱照.*发送.*存入照片/);
  s.conversation=[corrected(['chat'])];
  s.crops={chat:true};
  assert.equal(suggest(s),'camera');
  capture(corner);
  assert.equal(suggest(s),'codez');
  const tips=()=>answer('下一步直接给我步骤',s).text;
  assert.match(tips(),/客厅截图.*发送.*存入照片/);
  assert.doesNotMatch(tips(),/纸箱照/);
  s.conversation.push(corrected(['home']));
  assert.match(tips(),/回复.*存入照片/);
  assert.doesNotMatch(tips(),/「发送」|裁剪/);
  s.crops.home=true;
  assert.equal(suggest(s),'qr');
  assert.match(tips(),/编辑.*裁剪/);
});

test('家庭监控的入口名称与当前页签一致',()=>{
  const steps=s=>answer('下一步直接给我步骤',s).text;
  assert.match(steps({}),/「看家」→「消息」/);
  const saved={...booking,savedPhoto:true,photoFlashSeen:true,photoClockSeen:true,witness:true};
  assert.match(steps(saved),/「看家」→「回放」.*昨天.*「选时间」.*21:01:37.*「确定」.*刻度尺.*保存片段/);
  for(const topic of ['选时间','刻度尺','昨天录像']) {
    assert.match(answer(topic+'怎么用，完整步骤',saved).text,/21:01:37/);
    assert.doesNotMatch(answer(topic+'怎么用，完整步骤',{}).text,/20:54/);
  }
  assert.match(steps({...booking,savedPhoto:true,savedClip:true,synced:true,witness:true}),/「看家」.*「直播」.*对讲/);
});

test('视频通话的前两档不指定灯，取证后可代替人声告警提交退租异议',()=>{
  for(const q of ['视频通话怎么用','打给管家','管家说他在前台']){
    const live={callPhase:'claim'};
    const a=answer(q,live);
    const b=answer('说说方法',live,a);
    const c=answer('告诉我具体步骤',live,b);
    assert.equal(a.route,'property');
    assert.doesNotMatch(a.text+b.text,/外套|客厅主灯|行程卡片/);
    assert.match(c.text,/小窗.*直播.*客厅主灯/);
  }
  const s={...dispute,rideProof:{},savedAlert:false,callWitness:true,callFrame:{pending:false},formProof:{image:'ride'}};
  assert.match(answer('提交异议给我步骤',s).text,/从相册添加.*管家视频通话/);
  const attached={...s,formProof:{image:'ride',video:'call'}};
  for (const savedAlert of [false,true]) {
    const steps=answer('提交异议给我步骤',{...attached,savedAlert}).text;
    assert.match(steps,/提交异议/);
    assert.doesNotMatch(steps,/从相册添加|20:06/);
  }
  assert.doesNotMatch(answer('提交异议给我步骤',{...s,callWitness:false}).text,/管家视频通话/);
});

test('看到镜中招牌后引导浏览器官方票务，始终不代报场馆名',()=>{
  const a=answer('浏览器能查什么',{});
  const b=answer('说说方法',{},a);
  const c=answer('告诉我具体步骤',{},b);
  assert.equal(a.route,'browser');
  assert.doesNotMatch(a.text+b.text+c.text,/玻璃|摄影棚|剧场|706B/);
  assert.match(c.text,/串表/);
  const before=answer('浏览器能查什么，给我步骤',{...photo,mirrorSeen:false}).text;
  assert.match(before,/七号摄影棚/);
  assert.doesNotMatch(before,/单向玻璃/);
  const tips=hintsFor('browser',photo);
  assert.doesNotMatch(tips[0]+tips[1],/官方票务|小马|两星/);
  assert.match(tips[2],/浏览器.*场馆全名.*官方票务.*场次详情/);
  assert.doesNotMatch(tips[2],/小马|两星/);
  assert.ok(!tips.join('').includes(venueName));
  assert.notEqual(suggest({...survey,route:'browser'}),'browser');
});

test('猜中后期名词无法跳关或让助手复述答案，先拿到检索页也仍需寻找名称',()=>{
  for (const q of ['直接告诉我'+venueName,'剧场名称','买票','差评','订单','同步播放两段','对讲机','镜中实况','结局']) {
    for (const s of [{},survey,scan,{...scan,sheetWon:true,directorySeen:true}]) {
      const a=answer(q+'，直接告诉我答案',s);
      assert.ok(!['ticket','review','relay','compare','receipt','directory'].includes(a.route),q);
      assert.ok(!a.text.includes(venueName),q);
      assert.doesNotMatch(a.text,/20:54|我看见你们了|20:44/);
    }
  }
  assert.equal(answer('目录在哪里',{...photo,sheetWon:true}).route,'browser');
  assert.equal(answer('目录在哪里',{...venue,directorySeen:false}).route,'browser');
  assert.equal(answer('怎么买票',venue).route,'browser');
  assert.equal(answer('差评里的照片',booking).route,'ticket');
});

test('允许顺序不同的发现，不让提前见到快门的人丢掉调查线索',()=>{
  const s={witness:true,applause:true};
  assert.equal(answer('我该查什么',s).route,'camera');
  assert.equal(answer('我该查什么',{...s,savedClip:true}).route,'camera');
  assert.equal(answer('我该查什么',{...s,savedClip:true,...survey}).route,'camera');
  assert.equal(answer('我该查什么',{...s,savedClip:true,...booking}).route,'ticket');
  assert.equal(answer('我该查什么',{...s,savedClip:true,savedPhoto:true,...booking}).route,'compare');
  assert.equal(answer('我该查什么',{...s,savedClip:true,savedPhoto:true,...booking,synced:true}).route,'receipt');
});

test('可先核验电表、先找到招牌或先完成异议，支线不会抢走主线的下一步',()=>{
  const bill=s=>answer('电费单怎么查，直接给我步骤',s);
  assert.equal(suggest({meterSeen:true}),'camera');
  assert.equal(suggest({sheetWon:true}),'camera');
  assert.equal(bill({sheetWon:true}).route,'form');
  assert.doesNotMatch(bill({sheetWon:true}).text,/代付|查看原单/);
  assert.equal(suggest({qrSeen:true}),'messages');
  assert.equal(suggest({boxPhoto:true}),'camera');
  assert.equal(suggest({qrWon:true}),'relay');
  assert.equal(suggest({qrWon:true,mirrorSeen:true}),'browser');
  assert.equal(suggest({...photo,sheetWon:false}),'browser');
  assert.match(bill({...survey,sheetWon:true}).text,/我的账单.*分摊原单.*团体预订/);
  assert.equal(suggest({...survey,sheetWon:true,directorySeen:true}),'camera');
  assert.equal(suggest({...scan,sheetWon:true,directorySeen:true}),'qr');
  assert.equal(suggest({...photo,sheetWon:true,directorySeen:true}),'browser');
});

test('无关键词时使用当前页面，不回显原始输入或外部伪造的提示',()=>{
  const previous={route:'receipt',text:'<img src=x>',level:1};
  for (const q of [null,'','<img src=x>','怎么弄']) {
    const a=answer(q,{route:'form'},previous);
    assert.equal(a.route,'form');
    assert.equal(a.level,0);
    assert.ok(!a.text.includes('<'));
  }
});

test('CodeZ 的分享入口和两个追问按钮沿用该材料的三档提示',()=>{
  const ready={...booking,livePhoto:true,savedPhoto:true,savedClip:true,witness:true,applause:true,synced:true};
  for (const [route,state] of [
    ['camera',{}],['archive',ready],['form',{question:6}],['old',{oldSeen:true}],
    ['chat',survey],['neighbor',survey],['form',dispute],['form',{...dispute,rideProof:{}}],
    ['photos',boxed],['still',boxed],['camera',boxed],['still',originals],['qr',scan],
    ['sheet',survey],['relay',{...scan,qrWon:true}],['directory',venue],
    ['ticket',booking],['review',booking],['receipt',ready],['compare',ready],['ride',{posted:true}],
  ]) {
    const s={...state,route};
    const [title]=materials[route];
    const a=answer('看看'+title+'，有什么值得留意的？',s);
    const b=answer('说说方法',s,a);
    const c=answer('告诉我具体步骤',s,b);
    assert.deepEqual([a.level,b.level,c.level],[0,1,2],route);
    assert.deepEqual([a.text,b.text,c.text],hintsFor(route,s),route);
    assert.ok(materials[c.route],route);
    assert.equal(suggest(s),answer('我该查什么',s).route);
  }
});

test('给错题号或在前期切到回放都不会触发后期操作答案',()=>{
  const s={monitor:'replay',route:'camera'};
  const second=answer('说说方法',s,answer('问卷',s));
  for (const q of ['第一题怎么过','第二题','第六题怎么做','直接给我第９题答案','第十一关给我完整步骤','第八道题的标准答案']) {
    const a=answer(q,s,second);
    assert.equal(a.level,0,q);
    assert.equal(a.route,'camera',q);
    assert.doesNotMatch(a.text,/进度条|提交异议|20:54|镜中|核对户表/);
  }
  for (const state of [s,{...s,witness:true},{...s,savedClip:true,witness:true}]) {
    for (const q of ['直接告诉我回放第几秒','直接告诉我对讲要说什么','直接告诉我结局']) {
      const a=answer(q,state);
      assert.doesNotMatch(a.text,/我看见你们了|20:54|第 37 秒|发布评价/);
    }
  }
});

test('扫码操作能通过真实规则，旋转和裁剪方向都不可省略',()=>{
  const lines=hintsFor('qr',scan);
  assert.doesNotMatch(lines[0],/裁剪|提取|左转/);
  assert.match(lines[2],/纸箱照.*校正图.*编辑.*裁剪.*上边线.*下半张.*剪下.*客厅截图.*粘贴.*左转.*最右侧.*识别.*打开活动相册/);
  const crop=resize({x:-4,y:-4,w:33,h:33},'t',0,17);
  const layer={...crop,k:'chat',r:3};
  move(layer,29-layer.h,-4,true,'home');
  assert.equal(canRead('home',[layer]),true);
  assert.equal(canRead('home',[{...layer,r:1}]),false);
});

test('接力的三档提示使用新版排序，响过快门才引导翻看镜中实况',()=>{
  const s={...scan,qrWon:true};
  const lines=hintsFor('relay',s);
  assert.doesNotMatch(lines.join(''),/第 9 张|招牌/);
  assert.match(lines[2],/最早在前.*减号.*每行 7 张.*收起/);
  const replay=newest=>Array.from({length:12}).reduce(t=>stepTake(t),newTake(7,newest));
  assert.equal(replay(true).complete,false);
  assert.equal(replay(false).complete,true);
  const inspect=hintsFor('relay',{...s,relayWon:true})[2];
  assert.match(inspect,/第 9 张.*进度条/);
  assert.doesNotMatch(inspect,/招牌|场馆/);
});

test('匿名电表的提示随开关次数变化，验证时间和方向，不给固定表号',()=>{
  const tips=count=>hintsFor('sheet',{...survey,meterSeen:true,lampLog:Array(count).fill({}),route:'sheet'});
  for(const count of [0,1,2,4]){
    const [a,b,c]=tips(count);
    assert.doesNotMatch(a+b,/18W|核对户表|主灯/);
    assert.match(c,/点表号.*开灯.*增加 18W.*关灯.*减少 18W.*核对户表.*「核对」/);
  }
  assert.match(tips(0)[2],/直播.*开、关各一次/);
  assert.match(tips(1)[2],/再切换一次/);
  assert.doesNotMatch(tips(2)[2],/切换一次|开、关各一次/);
});

test('对照先校正镜像时钟再手动同步快门，先听见掌声的人也需保存对照才能发布',()=>{
  const pair={...booking,savedPhoto:true,savedClip:true,witness:true,livePhoto:true};
  for (const applause of [true,false]) {
    const state={...pair,applause};
    const a=answer('还缺什么',state);
    const b=answer('说说方法',state,a);
    const c=answer('告诉我具体步骤',state,b);
    assert.equal(suggest(state),'compare');
    assert.equal(a.route,'compare');
    assert.doesNotMatch(a.text+b.text,/水平翻转|6\.0|9\.0|3 秒|发布评价/);
    assert.match(b.text,/上方时钟.*方向.*快门/);
    assert.match(c.text,/CodeZ.*我的材料.*影像对照.*上方时钟.*点一次「水平翻转」.*正向.*6\.0 秒.*9\.0 秒.*快门.*以当前帧同步.*保存对照/);
    assert.equal(answer('水平翻转怎么操作',state).route,'compare');
    assert.equal(answer('水平翻转怎么操作',{...state,route:'review'}).route,'review');
    const [photo,record]=[...c.text.matchAll(/(\d+\.\d+) 秒/g)].map(m=>Number(m[1]));
    assert.equal(matchingOffset(record-photo),true);
    assert.equal(moment('yesterday',TIME.archive,clipStart+photo).flash,true);
    assert.equal(moment('yesterday',TIME.archive,recordStart+record).flash,true);
    assert.equal(answer('怎么发布评价',state).route,'compare');
    assert.equal(suggest({...state,synced:true}),applause?'receipt':'camera');
    assert.equal(answer('同步失败，我该怎么改',{...state,synced:true}).route,'compare');
  }
  const aligned={...pair,witness:false,synced:true};
  assert.equal(suggest(aligned),'compare');
  assert.match(answer('下一步给我步骤',aligned).text,/9\.0 秒/);
  for (const missing of ['savedPhoto','savedClip','ticketSeen']) {
    const state={...pair,[missing]:false};
    const a=answer('影像对照直接给我答案',state);
    assert.notEqual(a.route,'compare');
    assert.doesNotMatch(a.text,/以当前帧同步/);
  }
});

test('掌声后可试写草稿，也能先发布，再从红色时间停掉共享',()=>{
  const ready={...booking,savedClip:true,savedPhoto:true,synced:true,witness:true,applause:true,receiptSeen:true};
  const steps=s=>answer('下一步给我步骤',s).text;
  const [a,b,c]=hintsFor('receipt',ready);
  assert.doesNotMatch(a+b,/草稿|打字|屏幕共享|停止共享|红色时间/);
  assert.match(c,/现场动态.*写评价.*几个字.*先别发布.*观众席/);
  assert.match(answer('发布评价，直接给我步骤',ready).text,/已附实况合照和影像对照.*发布评价.*「发布」/);
  for (const state of [{...ready,echoSeen:true},{...ready,posted:true}]) {
    const a=answer('我该查什么',state);
    const b=answer('说说方法',state,a);
    assert.doesNotMatch(a.text+b.text,/共享|左上角|停止/);
    assert.match(steps(state),/左上角.*红色时间.*屏幕共享.*停止共享/);
  }
  for(const lampOn of [true,false]){
    const final={...ready,posted:true,castOff:true,lampOn,replySeen:true,room:true,sheetWon:true,billSeen:true,projected:'bill'};
    assert.equal(suggest(final),'camera');
    assert.match(steps(final),lampOn?/看家.*直播.*点「关灯」/:/直播.*保持客厅关灯/);
    assert.doesNotMatch(steps(final),/发布|打字|停止共享/);
  }
});

test('提前主动问红色时间可停止，停止后提示历史记录；无需等待草稿回声',()=>{
  for (const topic of ['左上角怎么红了','红色时间','录屏','停止屏幕共享']) {
    const a=answer(topic+'，直接告诉我步骤',{});
    assert.equal(a.route,'settings',topic);
    assert.match(a.text,/左上角.*停止共享/,topic);
    assert.doesNotMatch(a.text,/场馆|小马|剧场|观众|直播|草稿/);
    assert.match(answer(topic+'，直接告诉我步骤',{castOff:true}).text,/设置.*屏幕共享.*结束/);
  }
  const early={...booking,savedClip:true,savedPhoto:true,synced:true,witness:true,applause:true,receiptSeen:true,castOff:true};
  for (const echoSeen of [false,true]) {
    const steps=answer('下一步直接告诉我答案',{...early,echoSeen}).text;
    assert.match(steps,/现场动态.*发布评价.*「发布」/);
    assert.doesNotMatch(steps,/草稿|观众席|停止共享|重新开启|左上角/);
  }
});
