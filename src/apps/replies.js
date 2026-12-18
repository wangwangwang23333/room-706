import {neighborStage} from '../story/neighbor.js';
import {hasCallRecording} from '../story/recordings.js';

export function asksAboutNextDoor(text){
  const q=text.normalize('NFKC').replace(/\s/g,'');
  if(!q||/^(?:各位|隔壁的?|邻居们?)?(?:你好|晚上好|大家好|早上好|在吗|有人在吗)[呀啊嘛!。?]*$/.test(q))return false;
  if(/706B|七零六乙|^(?:我家)?隔壁$/i.test(q))return true;
  const place=/隔壁|隔墙|墙[后那里]|镜子?[后里]|旁边|边上|另一间|下一间|多一间/;
  const ask=/哪|谁|住|有人|房间|房号|怎么|什么|为啥|为什么|有没|知道|请问|进去|那间|动静|声音|笑声|[?吗呢]/;
  return (place.test(q)&&ask.test(q))||/谁住在我家|我家邻居是|哪位是我的?邻居/.test(q);
}

export const asksAboutPower=text=>/电费|电表|水电|表号|电号|抄表|功率|用电|分摊|电量|度电/.test(text);

// Local replies use only the conversation and clues the player already has.
export function replyFor(id,text,file,s,history){
  const q=text.trim();
  const last=history.findLast(m=>m.by!=='me');
  const choose=(by,topic,...lines)=>{
    const recent=history.findLast(m=>m.by===by&&m.topic===topic);
    const line=lines[(lines.indexOf(recent?.text)+1)%lines.length];
    return {by,topic,text:line};
  };
  const group=id==='chat',office=id==='property';
  const say=(topic,...lines)=>choose(group?'man':id,topic,...lines);
  const follow=/^(?:你说的?|你)?(?:那|然后|所以|到底|真的|怎么说|为什么|为啥|什么意思|怎么回事|还有呢|再说|啥|[?？])/.test(q);
  const about=topic=>follow&&last?.topic===topic;
  const heardClip=history.some(m=>m.file==='alert');
  const stage=id==='neighbor'&&neighborStage(s);
  const forwarded=stage==='photo'||stage==='question';
  if(!file&&office&&last?.topic==='detour'&&(/怎么|知道|跟踪|定位|屏幕|看|哪|派出所|咖啡|司机/.test(q)||follow))
    return say('detour','你刚才自己改的啊。','我以为你知道我这边还连着。');
  if(!file&&s.interruptedLight&&(/开灯|关灯|权限|胶带|设备|控制|回放|你干的/.test(q)||about('access'))){
    if(office)return say('access','你开着灯，那边就看不见你在看他们。听我的。','别再碰开关了。我跟场务说过了，你今晚不用回来。');
    if(group)return choose('gao','access','我家灯也有过这毛病。手机里能查到是谁开的。','查设备记录，拍下来，省得又说是线路老化。');
    return say('access','上回修门禁，他们也让我开了临时共享。你看看谁还连着。','先把他从设备里踢了，光关灯没用。');
  }
  if(!file&&!office&&!s.sentTo&&history.some(m=>m.file==='stub')&&(/举票|排|座|帽|哪张|看清|眼镜|补票/.test(q)||about('photoDetail'))){
    return choose(group?'xu':'neighbor','photoDetail',
      '你说的那个人我没认出来。原图能放大，你再看看他旁边坐着谁？',
      '哪一排？他旁边的人穿什么？');
  }
  if(!file&&s.ticketRead&&(/票|交房|明早|七点半|直播|搬家|七点三十|7[:：]30/.test(q)||about('stub'))){
    if(office)return say('stub','你明早把钥匙放门口就行。屋里有人收。','我发你的时间没变。');
    if(group)return choose('xu','stub','你说的票长什么样？能发张原图吗？','有个朋友也去过，我找他问问。');
    return say('stub','我明早也交房。你拍到的票，能让我看下吗？','发原图。我想看看场次。');
  }
  if(!file&&s.posted&&(/签字|同意|授权|合同|演出|字幕|剧本|演员|第三幕|退票|许可/.test(q)||about('permit'))){
    if(office)return say('permit','你当时是点过同意的。系统有留底。','工单上的签验我改不了。你得从原来的回访里提异议。');
    if(group)return choose('xu','permit','你也签过？我签的那张，抬头明明是交接单。','你看一下单号是不是一样的。');
    return say('permit','把编号记下来，我看看跟交房那张单是不是同一个。','你今晚都没到家，谁替你签的？');
  }
  if(!file&&s.ticketSeen&&(/观众|镜子|半岸|玻璃|剧场|演出|胶带|直播|拍我|偷拍/.test(q)||about('stage'))){
    if(office)return say('stage','楼上有个场地外包出去了。跟你租的那套没关系。','你从哪儿看的？截给我。');
    if(group)return choose('du','stage','那帮排队的是来看演出的？我一直以为是看房。','都从货梯走，没见人按我们这边的电梯。');
    return say('stage','我刚才又听见有人在叫好。你还在车上？','先别回来。我在门口看着。');
  }
  if(office&&hasCallRecording(s)&&!file&&/视频|镜子|刚才|哪[层里儿]|手机|你家|我家|喊|衣服|外套|开灯|关灯|七楼/.test(q))
    return say('slip','刚才信号不好，视频先不打了。你还要多久到家？','我在前台。等你回来再说吧。');
  if((stage==='waiting'||stage==='poster')&&!file&&/照片|海报|纸箱|二维码|code\s*z/i.test(q))
    return say('waiting','稍等，我翻翻聊天记录。','我看看。');
  if(forwarded&&!file&&/code\s*z|弄清楚/i.test(q))
    return say('poster','行。你对一下那个橘色胶卷，我家那张也印着这个。','有消息叫我，我还没睡。');
  if(forwarded&&!file&&/照片|海报|没拍|看不清|挡住|纸箱|二维码/.test(q))
    return say('poster','我这张右边是全的，左边被挡住了。你那张呢？','你上回收拾东西，找着那张旧海报了吗？');
  if(office&&!file){
    const specific=/19[:：]59|七点五十九|本人到场|现场签|签过|谁签|代签|签到|我没签|我没到|到场记录|怎么.*已到/.test(q);
    const blocked=/自助.*(失败|拒绝|不(了|行|能|成功)|没过|驳回)|退租.*(拒绝|失败|驳回|不了)|到场|签字/.test(q);
    if(/第五|第 ?5|少一题|漏了|跳题|物业端|住户端|工单.*(谁填|共用|跳过)/.test(q)||about('order'))
      return say('order','咱们看的是同一张工单，第五项是物业填的，住户不用填。','两个端用一张单，住户只要填自己那几项就行。');
    if(last?.topic==='arrival'&&(/不是我|我没|我还|没回|在车上|不在|谁|怎么|为什么|确认|查一下|再查|什么人/.test(q)||follow))
      return say('arrival','现场的人已经签过了。我这边能看到签收时间，签字原件不在我手里。','现场签过的单子，我这边没权限再办一次。');
    if(specific||blocked||s.submitted&&/自助|回执|被拒|驳回|不通过|没过|没法|退不|怎么回事|为什么|失败|不符合|刚提交/.test(q))
      return say('arrival','我帮你查了，系统 19:59 记的是本人到场。现场的人已经签过了，线上自助就办不了。','这单走了现场签收，系统不让再办一遍自助退租。');
  }
  if(!file&&(asksAboutPower(q)||about('power'))){
    if(office)return say('power','七楼按表号记账，你把账单上那串号发我，我找同事核一下。','抄表是自动的，几秒就更新一次。现在看到的是实时读数。');
    if(group)return choose('xu','power','我也在对这个月的账单，那个表号我找了半天。','我出差那几天数还挺高，问了管家还没回。');
    return say('power','我那张账单上用的还是老表号，跟 705 没啥关系。','以前这层是摄影棚，改完公寓线路好像没重排。');
  }
  if(!file&&/能帮.*忙|帮个忙|帮我个忙/.test(q))return say('help','什么事？你说。','你具体想让我帮你看什么？');
  if(!file&&last?.topic==='sound'&&/不在|在车上|在外面|还没回|家里没人|没人住|没人在/.test(q)){
    if(office)return say('away','好，我备注一下，是你外出的时候录到的。','知道了，明天当面核对。');
    if(group)return choose('xu','away','你不在家？那刚才说话的是谁啊？','这我还真说不准了。');
    return say('away','那就怪了，我在 705 没听见有人走动。','那句话不是你说的啊？');
  }
  if(heardClip&&/什么声音|说(了|的|的是)?什么|说啥|听(到|见|清)|哪句话/.test(q)){
    return say('sound',s.heard?'我只听清了后面那句「回来吗」。':'有个人在说话，声音太轻了。','就那一句。后面听着像是车声。');
  }
  if(heardClip&&about('sound')){
    if(office)return say('sound','能听见说话，但看不到人。我不好凭这段就认定是哪一户。','你先留着原片，明天验房时一起核对。');
    return say('sound','也可能是从墙那边传过来的。光凭声音我也说不好。','你录的这段这么短，我没听出是谁。');
  }
  if(file==='alert'||/语音|监控|录音|录像|视频/.test(q)||about('sound')){
    if(office)return file==='alert'||heardClip?
      say('sound','收到了。我听到一句人声，光听这段分不出是谁。你当时不在家吧？','我先记下来。明天验房时咱们一起听听，原片你也留着。'):
      say('sound','有录下来吗？有的话，麻烦把原片发来。','发到这里就行，我今晚值班。');
    if(group)return file==='alert'||heardClip?
      choose('xu','sound','这段我开大声音才听清。你当时在家吗？','我这边没听见，像是离你那台机器很近。'):
      say('sound','录到了什么？我这边挺安静的。','这会儿我听不见，你有录音吗？');
    return file==='alert'||heardClip?
      say('sound','听到了。有点像有人在压着嗓子说话。','我在 705 没听见。你留着这段，别删。'):
      say('sound','你家摄像头拍到什么了？','能把那一段发过来吗？');
  }
  if(file==='plan'){
    if(group)return choose('du','plan','你这张图是管家发的吗？','我收到的好像跟你这张不太一样。');
    if(office)return say('plan','图收到了。我得跟工程那边核对一下。','我先存下了，明天带你那份图来对。');
    return say('plan','收到了，我拿上周那张对一下。','我那份有点不一样。');
  }
  if(file==='home'||file==='chat'||/电梯|行李箱|纸箱|海报|影棚|照片|图片/.test(q)||about('lift')){
    if(file==='home'&&!forwarded&&!history.some(m=>m.file==='chat'||m.file==='box'))return say('lift','你桌上那张纸吗？右边好像压着本子。');
    if(file==='home')return say('lift','是同一张！不过有本东西压着右边。','你这张左边倒是拍全了。');
    if(file==='chat')return say('lift','这张我见过，上个月阿杜发的。','哦，那回箱子堆得连路都快堵上了。');
    if(office)return say('lift','电梯照常用，搬家的时候麻烦给人留条道。','以前这里是摄影棚，后来才改成公寓。');
    return say('lift','那个电梯两个人抬个大件就满了。','我上次搬东西也卡在门口了。');
  }
  if(/谢|辛苦|再见|晚安|拜拜|收到|明白了|知道了|^好的?[。!！]?$|^ok$/i.test(q)){
    return say('thanks',/谢|辛苦/.test(q)?'没事儿。':'好。','嗯，路上慢点。');
  }
  const greeting=q.replace(/^@?(?:大家|邻居们|群里|管家|物业|林野|你|您|705|老高|徐姐|小满|阿杜)[\s，,]*(?=还?在|睡|晚上|有空|你好|您好)/,'');
  if(/^(?:你好|您好|大家好|哈喽|嗨|hi|hello|晚上好|在不在|在吗|在么|有空吗|有人吗|有人在吗|有人在么|睡了|喂|怎么没人|有人回|还在|有人没)|怎么不回|没人回|没回我/i.test(greeting)&&q.length<15){
    if(office)return say('hello','在的，今晚我值班。什么事？','在看，你说。');
    if(group)return say('hello','在呀，怎么了？','我在。你说。');
    return say('hello','在，刚看到。','我还在看手机，你说。');
  }
  if(asksAboutNextDoor(q)||/隔壁|声响|笑声|噪[声音]|声音|镜子|听到|听见|动静|吵|说话声/.test(q)||about('wall')){
    if(office)return say('wall','我这边登记到 706 就到头了。你说的是走廊哪一边？','我得明天到楼上看看，光看登记表说不准。');
    if(group)return choose('gao','wall','你说的七楼？我在那头只见过 705 和 706 两个门。','我住另一头，这边倒是没听见。');
    return say('wall','我就在 705。再往你那边走，就是走廊尽头了。','我以前也以为那头还有个门，没找到。');
  }
  if(/平面图|户型|房号|我是706|我住\s*706|哪张图|什么图|样表/.test(q)||about('plan')){
    if(office)return say('plan','706 是吧？我这边登记的也是这个房号。','你说的是回访工单上那张图吗？');
    if(group)return choose('property','plan','706，收到。有什么事吗？','在的，你说。');
    if(/再发|给我|发下/.test(q))return {by:id,topic:'plan',text:'',file:'old'};
    return say('plan','我只有上周那份，图上写的是设备墙。','当时发在群里的，说是回访样表。');
  }
  if(/退租|搬家|搬走|验房|登记|回访|问卷|物业|押金|门禁|钥匙|自助|工单/.test(q)||about('lease')){
    if(office){
      if(/回访|问卷/.test(q)&&/再发|重发|在哪|链接|找不到/.test(q))return {by:id,topic:'lease',text:'',file:'form'};
      if(s.submitted)return say('lease','我这边看到你的回访了。后续以工单记录为准。','你先留着回执，有疑问我明早一起核对。');
      return say('lease','你明早要赶时间，可以先办线上自助退租，回访今晚填就行。','自助办好就不用等我上楼拿钥匙了。');
    }
    if(group)return choose('property','lease','退租的事麻烦私聊我，别把个人信息发群里。','我在值班，你单独发我就好。');
    return say('lease','管家在值班，手续的事问他比较准。','我没办过退租，这个真不清楚。');
  }
  if(!group&&!office&&/你是谁|哪位|林野|你住哪/.test(q))return say('who','我就住 705，咱们在电梯口碰见过。','上回在楼下推车的那个就是我。');
  if(/^(是的?|对|嗯|没有|不在|不是|有的)[啊呀呢。!！]*$/.test(q))return say('confirm','嗯嗯，知道了。','好，我在听。');
  if(follow)return say('follow','你说的是刚才哪件事？','我怕听岔了，再说具体点？');
  if(/[?？吗呢]|怎么|什么|为什么|谁/.test(q))return say('question','这个我还真不清楚。','我也没碰到过。你怎么突然问起这个？');
  if(office)return say('other','看到了。你说的是家里的事吗？','具体什么情况？我给你记下来。');
  return say('other','怎么了？','我刚看到，能多说两句吗？','嗯，我在听。');
}
