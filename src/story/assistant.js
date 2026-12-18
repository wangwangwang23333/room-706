import {hintPlan, materials, suggest} from './hints.js';

// Short, local utterances. Classification only picks a topic. The scene state
// decides which source can actually be opened, regardless of what was typed.
const samples = {
  call: '管家|管家视频通话|视频通话|打给管家|打电话给管家|给物业打视频|视频电话|通话小窗|管家在哪|管家说他在前台|通话背景|管家背后|那件外套|管家的衣服|管家在撒谎|打给前台|未接来电|视频邀请|没人打来|怎么回拨|错过来电|漏接|错过电话|没有来电|拒接了|小窗|视频接通以后|接电话|七号公寓管家',
  browser: '浏览器|浏览器能查什么|浏览器搜什么|浏览器怎么用|网上查|上网搜索|浏览器搜索|网页搜索|搜索网页|串表|单向玻璃',
  sound: '看家|监控消息|监控画面没人|检测到说话声|消息里的录像|声音听不清|为什么没声音|音量太小|听不到人说话|没有人声|听见什么声音|字幕在哪|客厅里有没有人|监控报警|说话声提醒|音量拉满|十二秒录音|听不清楚|没人怎么响了|录音|客厅录像',
  form: '退租回访|自助退租|问卷怎么填|问卷调查|问卷填错了|查看记录|申请没通过|已到场|本人在场|拒绝回执|申请回执|到场记录|交接签验|现场联|物业联|物业消息|对记录有异议|提交异议|签验时间|19:59|第5题去哪了|第5项去哪了|题号不连续|从4跳到6|四跳六|跳题|少了一题|漏了一题|没看到第五题|进度条|上一题|不在家|公寓服务|七号公寓管家|物业服务|平面图|楼层图|706b|镜子背后的房间|隔壁房号|租房合同|从相册添加|上传附件|没有附件|缺一份证明|提交不了|不能提交|异议材料|补交凭证|证明没到场|证明家里有人|照片不对|视频不对|视频无法核实|没有可用|提交完问卷|提交了怎么改|我不在房间|退租申请|交接工单',
  chat: '住户群|哪个群|群聊|住户在说谎吗|业主群|邻居|问问隔壁|有人说没这间房|群消息|群聊在哪里|置顶|群文件',
  sheet: '七楼电费分摊|共享表格|电费单|电费表|匿名电表|电表怎么找|表号|哪块表|哪一块是我家|核对户表|表格|功率历史|功率变化|电量记录|设备记录|18瓦|18W|加了18|变化记录|代付|分摊明细|代付账单|查看原单|7F用电|住户电表',
  lamp: '共享管理|控制权限|自己亮|又亮|灯又|抢灯|被打开|主灯|灯泡|开关灯|关灯|灯开了|再次开灯|开了灯|灯光变化|客厅灯|开灯|镜子那边的灯',
  photos: '相册|相册里没有|图库|照片在哪里|找不到原图|电梯口的旧照片|相册里只有一张',
  paper: '聊天记录|翻记录|怎么搜索历史|查聊天记录|群图片|群里的照片|原始照片|群里的纸箱照',
  neighbor: '林野|705|转发的图片|隔壁邻居|电梯照片|第二张海报|另一张照片|纸箱照片|纸箱|纸盒|缺一张图|另外半张|纸箱照片怎么保存|收手机|隔着墙都听到了',
  poster: '云台|镜头怎么转|监控能转吗|挪动摄像头|转动摄像头|摄像头角度|手指往哪滑|拖动画面|桌边|桌上那张纸|桌子上的纸|海报在哪里|家里的海报|另一半海报|客厅桌子|客厅截图|监控截图|截图|截图没用|截图不完整|海报没拍全|只拍到一角',
  correct: '透视校正|校正图|残码|方格歪了|图片怎么摆正|照片是斜的|发图|上传照片|两张原图|发给codez|怎么把照片发给你|给你看图片|能不能帮我处理照片|图片发过了|存入照片|收到小图|怎么发送图片|怎么发照片|怎么加图片|图片校正|输入框加号|相册点击分享|照片分享给codez|照片已经发给你|纸箱照发给你|发给你客厅截图|两张图怎么传|怎么导入图片',
  qr: '二维码|条码|扫码识别|识别失败|扫不出来|剪刀|剪下|左转|右转|转动方向|照片怎么拼|裁剪拼图|海报被挡住了|裁切海报|剪照片|粘贴|对齐海报|拼码|qr码|剪切|拼贴板|编辑照片|拼接二维码|缺半张码',
  relay: '隔墙合拍|接力|动态照片|活动相册|照片顺序|照片排序|最早在前|最新在前|打板|16张实况|七号摄影棚|挥手打招呼|没有传过去|传递卡住|三个人循环|循环了|每行几张|缩略图|调几列|列数|他们不动|照片换行|灯光师|摄影师|六个人|六列|最后的快门|第9张照片|9号镜子|九号实况|镜子有字|镜中实况|看不清字',
  directory: '观演通|搜索场馆|目录|场馆名|内部场馆|场馆目录|剧场名称|剧场全名|叫什么剧场|搜什么名字|场馆检索|搜不到|搜索框|关键字|关键词|内部搜索|场地名|查场馆|剧院|搜索不到|剧场名字|场馆入口|剧场|哪里获得链接|场地目录|预订链接',
  ticket: '场次详情|七号空间|预定页|预订页|买票|订票|评论区|两星评价|小马|差评|谁在等我|照片是谁拍的',
  review: '实况照片|实况合照|保存实况|评价里的照片|差评里的照片|评论里的合影|评价照片|合影|长按播放|水平翻转|电子钟|倒着的时间|时间是反的|镜像数字|照片里的时间|合照里的时钟|昨天几点拍的|合影里的数字|镜子里的时钟',
  replay: '墙钟不准|时间不对|光照到沙发|时差|车灯|时钟慢了|时间对不上|监控回放|昨天录像|监控几点|昨晚几点|回放选哪个时间|选时间|刻度尺|拖刻度|回放时间|定位几秒|哪一分钟|找不到录像|第几秒|哪里拖进度|快门声|霓虹灯|招牌闪了两下|保存客厅片段|保存录像|监控里什么也看不见|镜子里没人|镜子里有什么',
  talk: '对讲机|按住说话|我看见你们了|对讲没反应|直播|实时画面|我该说什么|对面有人吗|和他们说话',
  compare: '对照影像|影像对照|保存对照|同步播放两段|以当前帧同步|两段录像|两段影像|两个角度的证据|比对视频|对齐视频|上下两条进度|上面和下面分别几秒|差几秒|偏移量|没对齐|同步快门|同步失败|两个画面|对齐时间',
  project: '分摊原单|授权记录|签验凭证|住户出镜许可|第三幕|第三幕否认|单页展示|投屏|投影|幕布|留在右边|观众席太暗|票根|续场联|授权号|举票|交房直播|给谁看|观众举手|观众举票|发送给谁',
  receipt: '现场动态|本场互动明细|互动订单|付款记录|消费明细|掌声|鼓掌|购物订单|谁下的单|演员|已经发了|结局|真相|通关|观众席|小马回复|评价发布后|我已经发布了',
  echo: '写评价|草稿|打字|没有发送|我还没发|他们怎么知道|仅自己可见|看到我打的字|未发出的文字|他们看得见我|怎么会知道我写了什么',
  publish: '发表评价|发布评价|发布按钮|提交证据|怎么发出去|还差哪些附件|补充证据|补交材料|怎么发布|我想发评价',
  cast: '屏幕共享|共享屏幕|红色时间|红色胶囊|左上怎么红了|红色的时间|左上角红了|红色时钟|远程协助|停止共享|关闭共享|共享记录|共享已经停止|录屏|屏幕被看到了|左上角的红点|状态栏|屏幕分享',
  ride: '我在车上如何证明|车窗|出租车|行程凭证|行程卡片|如何保存行程|行程分享卡|出行证明|出行|打车记录|回家时间|叫车订单|打车订单|到家时间|网约车|昨天几点到家|出行记录|行程|堵车|终点|改目的地|不想回家|换个地方|派出所|司机|下车|车还没到',
};
const clean = q => q.normalize('NFKC').toLowerCase().replace(/[^a-z0-9\p{Script=Han}]/gu, '');
const features = q => {
  const text = clean(q).replace(/接下来|下一步|请问|告诉我|请帮我|怎么办|怎么|哪里|如何|为什么|什么|怎样|能不能|一下|这个|那个|有没有|现在|[呢吗啊呀了的]/g,'');
  const bag = new Set();
  for (let n=1;n<=3;n++) for (let i=0;i+n<=text.length;i++) bag.add(text.slice(i,i+n));
  return bag;
};

// Binary term frequency, inverse topic frequency and cosine similarity.
// A two-character match carries more information than isolated shared Hanzi.
function train() {
  const docs = [], df = new Map();
  for (const [intent, phrases] of Object.entries(samples)) {
    const seen = new Set();
    for (const phrase of phrases.split('|')) {
      const grams = features(phrase);
      grams.forEach(g=>seen.add(g));
      docs.push({intent, grams});
    }
    for (const g of seen) df.set(g,(df.get(g)||0)+1);
  }
  const total = Object.keys(samples).length;
  const weights = new Map([...df].map(([g,n]) => [g, (g.length===1 ? .12 : 1) * Math.log(1+total/n)**2]));
  const length = grams => Math.sqrt([...grams].reduce((sum,g)=>sum+(weights.get(g)||0),0)) || 1;
  for (const doc of docs) doc.length=length(doc.grams);
  return query => {
    const words=features(query), norm=length(words);
    let best=.23, predicted='';
    for (const doc of docs) {
      let dot=0, matched=false;
      for (const g of doc.grams) if (words.has(g)) {
        dot += weights.get(g);
        if (g.length>=2) matched=true;
      }
      const score=dot/(doc.length*norm);
      if (matched && score>best) { best=score; predicted=doc.intent; }
    }
    return predicted;
  };
}
const classify = train();

function context(s) {
  if (s.route==='group' || s.route==='group-photo') return 'paper';
  return Object.hasOwn(materials,s.route) ? s.route : 'next';
}

// Recover follow-up context from the three public fields alone, including
// after a reload. A newly discovered clue must not advance an unrelated hint.
function resume(previous,s) {
  if (!previous || !Number.isInteger(previous.level) || previous.level<0 || previous.level>2) return null;
  for (const intent of [context(s),'next',...Object.keys(samples)]) {
    const p=hintPlan(intent,s);
    if (p.route===previous.route && p.lines[previous.level]===previous.text) return p;
  }
  return null;
}

export function answer(question, state = {}, previous = null, {progressive=false}={}) {
  const q=clean(String(question ?? '').slice(0,300));
  if(previous?.topic==='noise'&&!state.alarmSeen&&/邻居|怎么说|怎么问|群里|委婉|客气/.test(q)){
    return {text:'可以先在住户群里问一句，别点名，免得找错人。\n\n“打扰一下，七楼这两天晚上有人听见电视声吗？我这边听得挺清楚的，麻烦晚上稍微调小一点，谢谢啦。”'};
  }
  const gentle=/(不要|不用|不必|不想|先不|别).{0,8}(剧透|答案|解法|步骤|谜底|说穿)|不剧透|一点提示|只要提示/.test(q);
  const direct=/直接.{0,5}(答案|步骤|告诉|解法|攻略|说|操作)|给.{0,3}(答案|攻略|步骤)|完整步骤|详细步骤|标准答案|完整攻略|通关攻略|^答案$/.test(q);
  const more=/具体|详细|展开|再说|再来|没懂|不懂|没明白|没听懂|然后呢|进一步|再提示|继续|没看懂|方法|操作|做法|下一条|怎么做|看不懂|还是不行|怎么弄/.test(q);
  const progress=/我该查什么|下一步|还缺什么|接下来|查到哪|做完了|继续调查|还有什么|怎么开始|从哪开始/.test(q);
  if (/^(你好|你是谁|你能做什么|你是干嘛的|你有什么用|你是ai吗|你是模型吗|你能干嘛)[吗啊呀呢]*$/.test(q)) {
    return {text:'我是 CodeZ，会在手机里离线匹配你提到的材料。可以直接问我卡住的地方，或说「我该查什么」。',route:suggest(state),level:0};
  }
  // A number alone is ambiguous: the survey skips items and the game doesn't
  // label its puzzles. Never treat a guess as a request for solution steps.
  const numbered=/第?[0-9一二三四五六七八九十两]+道?(题|关)/.exec(q);
  const shared=Object.hasOwn(materials,state.route) && q===clean('看看'+materials[state.route][0]+'，有什么值得留意的？');
  const prior=resume(previous,state);
  const intent=classify(q.replace(/我该查什么|接下来|下一步|我该干嘛|还缺什么|我该做什么|我该怎么办|我?还(是)?没看懂/g,''));
  const target=shared ? hintPlan(context(state),state)
    : numbered && !/问卷|回访|退租|填表|第五题去哪|第5题去哪/.test(q) ? hintPlan(context(state),state)
    : progress && /已经|做完了|完成了|保存了|之后|然后/.test(q) ? hintPlan('next',state)
    : intent ? hintPlan(intent,state) : progress ? hintPlan('next',state)
    : prior && !numbered && (more || direct || gentle) ? prior : hintPlan(context(state),state);
  const same=prior && prior.route===target.route && prior.lines[0]===target.lines[0];
  const requested=gentle || numbered || shared ? 0 : direct ? 2 : same && more && !progress ? Math.min(previous.level+1,2) : 0;
  const level=progressive ? Math.min(requested,same?previous.level+1:0) : requested;
  return {text:target.lines[level], route:target.route, level};
}
