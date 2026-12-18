import {venueName,now} from '../story/events.js';

// The index is local. Public articles don't unlock anything in the other apps.
const pages=[
  {
    id:'rent',site:'安居巷 · 城东租房',date:'2026-12-09',color:'#218868',
    title:'七号公寓｜朝阳路，拎包入住',
    keywords:'七号公寓 租房 房租 七号楼 公寓 朝阳路 七楼 户型 整租 租客 地址 物业 706 705',
    body:[
      '朝阳路东段，新港河西岸。原影像园改造，七楼整租开间，朝南带独立卫浴。楼下有洗衣房和便利店。',
      '本层层高比新楼盘高，靠走道的一侧没有窗。照片里的大镜子、玄关柜和轨道灯都随房交付。',
      '物业费含在租金里，水电另结。临近月底的空房要等上一户正式交接后才能约看。'
    ]
  },{
    id:'studio',site:'新港晚报 · 城市记忆',date:'2021-05-14',color:'#bc5937',
    title:'七号摄影棚最后一次开放，老楼下月改公寓',
    keywords:'七号摄影棚 七号公寓 七号影棚 影像园 影棚 摄影棚 观察间 老楼 旧址 改造 设备墙 镜子 镜后 镜子后面 镜子背面 落地镜 夹层 隔壁 平面图 布局 七楼 7f',
    related:['lift','open-day'],
    body:[
      '从七楼电梯出来往里走，到头就是试镜棚。场务老吴拆下走廊里的门牌，在背面写下了今天的日期。',
      '“第一次来的人都以为墙后面放机器。”他指了指棚内那面通顶的镜子。镜子后边其实还有一间狭长的观察间，导演和选角助理在里面做笔记，演员进棚时看不见他们。',
      '电梯口还贴着开放日的老海报。老吴说，最有意思的照片是从镜子背后拍的，能看清两边的布置。海报上的相册一直没撤。',
      '改造图纸上，这一段统一标成了设备墙。项目负责人说，部分隔断将原样保留。新楼名已经定了，叫七号公寓。'
    ]
  },{
    id:'lease',site:'创意园区网 · 场地出租',date:'2018-03-02',color:'#877452',
    title:'原影像园 7F 试镜棚及观察间短租说明',
    keywords:'七号摄影棚 706b 七零六乙 观察间 试镜棚 7f 七楼 招租 隔间 设备墙 影棚 共享电表 分时分摊',
    body:[
      '七号摄影棚七楼东侧，706 试镜棚一间，配套观察间一间。两间可合租，也可按半天分开预约。观察间另有工作通道，设备进出请走货梯。',
      '两间共用一块电表。场务在每段租期开始、结束时抄数，照明和设备用电按实际使用时段分摊。单独租观察间的团队也请在交接单上签字。',
      '此房源已下架。页面保存的是当年发布的信息。'
    ]
  },{
    id:'lift',site:'朝阳路街坊报',date:'2026-11-19',color:'#197889',
    title:'七号公寓电梯厅清理旧展板，本周六恢复搬运预约',
    keywords:'电梯 电梯间 电梯口 海报 公告 展板 牌子 七号公寓 搬家 货梯 纸箱 二维码 行李箱 旧图 老照片 住户群 群聊 群里',
    related:['open-day','studio'],
    body:[
      '昨天傍晚，七号公寓七楼电梯旁的旧展板拆了。最近搬家的住户多，纸箱和行李箱常常堵住展板下半截，也挡了货梯。',
      '展板上是原七号摄影棚的开放日海报，扫码能看当时的花絮。“我发到住户群里那张拍到了。”一位住户翻出 11 月 12 日的聊天记录。他本来是想问电梯口的纸箱是谁家的，海报恰好在箱子上方。',
      '老住户说，最早搬进来的那批人都收过一份纸质的开放日海报，有的还夹在租房合同里。',
      '本周六起，搬运大件可在一楼值班室预约货梯，时段为上午九点至下午五点。'
    ]
  },{
    id:'open-day',site:'新港文化周刊',date:'2019-09-22',color:'#745a9e',
    title:'在摄影棚里，六个工种合拍一张照片',
    keywords:'隔墙合拍 七号摄影棚 开放日 动态照片 实况照片 影棚 合拍 场记板 花絮 挥手 摄影师 扫码 海报 活动相册',
    related:['lift'],
    body:[
      '昨天在七号摄影棚开放日，几位工作人员临时客串了一次演员。两边棚里没有通话器，开拍全靠手势。',
      '场记打板后，看到信号的人再向下一位招手。最后，场务拉开布帘，摄影师才按下快门。相机里留下来的一串实况照片，比最后那张大合照还热闹。',
      '主办方将这组花絮做成电子相册。参观者可在七楼电梯厅的开放日海报上扫码留存。'
    ]
  },{
    id:'meter',site:'市民生活网 · 邻里互助',date:'2026-10-21',color:'#2876ba',
    title:'房号和表号对不上，怎么认出自家的电表？',
    keywords:'用电 核对电表 电表 表号 核对户表 串表 户表 对表 查表 水电 电费 功率 瓦数 用电量 主灯 开关灯 电灯 电器 抄表 智能电表 18w 18瓦',
    body:[
      '刚搬家时，楼栋群里发来一页表号，尾号跟我的房号一个都对不上。客服说这楼装修过几次，挂表的顺序早就乱了。',
      '楼下阿姨教了我个办法。她让家里人开了盏台灯，自己看手机上的实时功率。几块表都在涨，等那盏灯一关，只有一块表又少了刚才增加的瓦数。',
      '两次变化的时间也得对得上。她说上次只看了一次，差点认成隔壁的。后来我才发现，一直盯着累计度数等半天也看不出什么。'
    ]
  },{
    id:'bill',site:'七号公寓 · 服务公告',date:'2026-07-01',color:'#3177b5',
    title:'七楼分时用电结算调整说明',
    keywords:'分摊 七楼电费分摊 分时 物业 电表 电费 代付 用电 主灯 电量 账单 明细 串表 共用电表 电费单 706b',
    body:[
      '七楼部分单元沿用改造前的合表计量方式。两处共用一块表时，按各自登记的使用时段分摊，住户账单只收取本人承担的部分。',
      '楼层公示表保留表号尾号、即时功率和变动时间，不公开住户姓名。核对户表后可查看结算明细。',
      '如有其他单位代缴，明细中保留原始凭单。交接当日的费用随退租工单一并核算。'
    ]
  },{
    id:'mirror',site:'光圈手记 · 摄影课堂',date:'2024-04-11',color:'#695e95',
    title:'试镜室里的单向玻璃，为什么一开灯就穿帮？',
    keywords:'镜子 镜面 玻璃 单向镜 单面镜 双向镜 落地镜 双面镜 透视镜 观察窗 单向玻璃 反光 反射 透光 光线 试镜 镜后',
    related:['studio','lift'],
    body:[
      '拍试镜花絮那天，摄影助理在观察间开了补光灯。回看素材时，我们才发现，原本只有演员倒影的镜面里多了半张脸。',
      '这类玻璃既反光也透光。试镜室亮，观察间暗，演员看见的主要是自己的倒影。观察间里的人则能望见明亮的试镜室。',
      '两边的亮度一变，画面也跟着变。那天漏进去的光只持续了一瞬，定格才看清，连助理手上的表都拍进去了。'
    ]
  },{
    id:'leave',site:'七号公寓 · 住户服务',date:'2026-09-01',color:'#3177b5',
    title:'自助退租试行，交接前可在线提交申请',
    keywords:'退租 自助退租 退租回访 回访 退房 验房 物业 住户服务 自助搬离 问卷 退租申请 房租 门禁 押金 管家',
    body:[
      '退租前一晚，管家会通过消息发送回访单。申请线上交接的住户可提前确认钥匙、门禁卡和结算单的收取方式。',
      '住户和物业共用一个工单编号。住户只填自己的部分，现场签验由当班人员填写。已有现场交接记录的房源，暂不重复办理线上交接。',
      '提交后请妥善保留回执。查看记录时，已提交的内容不可直接修改。'
    ]
  },{
    id:'handover',site:'七号公寓 · 租务答疑',date:'2026-10-12',color:'#3177b5',
    title:'交接时间有出入，应该找谁复核？',
    keywords:'签验 交接 异议 回执 到场 不是本人 代签 签名 签收 物业联 第五项 退租 工单 交接单 出行凭证 行程分享卡',
    body:[
      '有人问，交接当天还在外地，物业却办了到场登记怎么办？服务中心的答复是，先核对本单现场联的登记时间和房号，直接在对应记录下提出异议。',
      '如需核实不在场的时间，可上传显示起止时间的行程凭证。若房间还有人使用，请保留带原始时间的室内录像。单独一张道路照片无法说明拍摄人是谁。',
      '异议受理后，结算暂缓办理。与本次交接有关的计费依据可在原工单内查阅。'
    ]
  },{
    id:'noise',site:'街坊夜谈 · 住户来信',date:'2026-11-06',color:'#308573',
    title:'夜里总有人说话，隔壁却说没听到',
    keywords:'夜间噪音 夜间噪声 噪声 噪音 笑声 人声 说话 录音 监控 看家 隔壁 有人 隔音 邻居 吵闹 投诉 声音 摄像头',
    body:[
      '读者来信说，晚上回去常听见隔壁有人聊天，可顺着走廊找过去，一家也没开门。后来物业和他一起查，才发现声音是从楼上的共用通风管传下来的。',
      '老楼里听着近的声音，未必来自最近的房间。接报修时，值班员通常会问清出现的日期、持续多久，还有当时屋里有没有人。',
      '如果家里有看护设备，尽量保留事件原片。转发过几次的语音，很难再核对原来的时间。'
    ]
  },{
    id:'photos',site:'手机影像志',date:'2025-06-17',color:'#7a689e',
    title:'合照里的字反了，手机上怎么还原？',
    keywords:'照片 实况 合照 镜像 文字反了 水平翻转 倒影 字反了 钟表 看不清 快门 录像 同步 对齐 拍照',
    body:[
      '我们在橱窗前拍合照，朋友想知道背后店铺几点关门，偏偏玻璃上映出的营业时间全是反的。',
      '相册里的水平翻转可以让倒影里的字恢复方向。实况照片还能停在快门前后，挑一帧反光最淡的看。',
      '后来朋友把自己的视频也发来了。我们找到两段画面里闪光灯亮的那一帧，就能把从不同位置拍的画面对上了。'
    ]
  },{
    id:'traffic',site:'新港出行 · 路况播报',date:'2026-12-18',color:'#2876ba',
    title:'晚高峰遇雨，内环高架往城东方向车多缓行',
    keywords:'天气 下雨 雨夜 路况 交通 堵车 堵塞 高架 内环 出租车 打车 行程 导航 回家 江宁路 青阳路 科技园 网约车 城东',
    body:[
      '19 时 30 分，内环高架往城东方向，车流从新安路匝道排到江宁路附近。受晚高峰降雨影响，这一段的通行时间比平时多了约半小时。',
      '从科技园南门出发前往新港河沿线的乘客反映，手机上预计到达的时间已经往后推了好几次。'
    ]
  },{
    id:'city',site:'新港生活 · 周末去处',date:'2026-12-16',color:'#c16f38',
    title:'市民广场的夜间书市，这周五开到九点半',
    keywords:'广场 市民广场 咖啡 咖啡店 附近 吃饭 宵夜 晚餐 美食 夜市 周末 书店 便利店 外卖',
    body:[
      '12 月 18 日晚，市民广场北侧连廊摆出二十多个旧书摊。天气预报说有雨，主办方已把露天摊位移到廊下。',
      '入口旁的咖啡店当晚延长营业至十点半。热汤和三明治供应到九点，靠窗的长桌可以拼坐。'
    ]
  },{
    id:'venue',site:'城东场地簿',date:'2026-03-08',color:'#91466d',
    title:venueName+' · 场地资料',
    keywords:'半岸 岸剧 剧场',
    body:[
      '朝阳路原影像园七楼。剧场沿用了老摄影棚的隔断，座位排成两排。前排离玻璃很近，摄影时请关闭闪光灯。',
      '仅接待提前预约的团体，现场不设售票窗口。场次安排及观众上传的照片由观演通提供。'
    ]
  }
];

const normalize=q=>q.normalize('NFKC').toLowerCase().replace(/[\s\p{P}\p{S}]/gu,'').replaceAll('7号','七号').replaceAll('7楼','七楼');
const indexed=pages.map(page=>({...page,terms:[...new Set(page.keywords.split(' ').map(normalize))],titleKey:normalize(page.title)}));

export function searchPublic(query,state={}){
  const key=normalize(query);
  if(key.length<2)return [];
  const topic=key.replace('七号公寓','');
  return indexed.map(item=>{
    if(item.id==='venue'&&!state.mirrorSeen&&!key.includes(venueName))return null;
    const hits=item.terms.filter(term=>key.includes(term));
    const local=topic!==key&&item.site.startsWith('七号公寓')&&hits.length;
    const score=(local?4:0)+(item.titleKey.includes(key)?15:0)+
      hits.reduce((n,term)=>n+term.length*(term===key?6:topic.includes(term)?4:1),0);
    return score?{item,score}:null;
  }).filter(Boolean).sort((a,b)=>b.score-a.score).map(({item})=>item);
}

const icons={
  home:'m3 10 9-7 9 7v10h-6v-7H9v7H3Z',
  history:'M3 11a9 9 0 1 1 2 7 M3 5v6h6 M12 7v5l3 2',
  globe:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M2 12h20 M12 2c6 4 6 16 0 20-6-4-6-16 0-20'
};
const symbol=id=>`<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[id]}"/></svg>`;
const compass=`<svg width="66" height="66" viewBox="0 0 64 64" aria-hidden="true">
  <circle cx="32" cy="32" r="31" fill="#2876ee"/>
  <circle cx="32" cy="32" r="26" fill="none" stroke="#fff" stroke-dasharray="1.4 3.14" stroke-width="3"/>
  <path d="M12 49 28 26 52 15 36 38Z" fill="white"/>
  <path d="M28 26 52 15 36 38Z" fill="#ff705f"/>
  <circle cx="32" cy="32" r="2.3" fill="#2465bf"/></svg>`;
const source=item=>`<span class="wb-source"><i style="background:${item.color}">${item.site[0]}</i>${item.site}<time>${item.date}</time></span>`;
const clean=q=>typeof q==='string'?q.trim().slice(0,80):'';

function ticketLink(G,fromArticle=false){
  const detail=fromArticle
    ? `<span><b>观演通 · 观众评价</b><small>昨天 22:08 更新　含 1 张实况照片</small></span>${G.icon('chevron-right',18)}`
    : `<span class="wb-source"><i>${G.icon('ticket',14)}</i>观演通<em>官方票务</em></span>
       <b>${venueName} · 场次与票务</b>
       <span class="wb-snippet">朝阳路 · 原影像园 7F　团体预订</span>
       <span class="wb-ticket-info">今日场次　观众评价　场馆信息 ${G.icon('chevron-right',16)}</span>`;
  return `<button id="browser-ticket" data-route="ticket" class="${fromArticle?'wb-review-link':'wb-result wb-ticket'}">${detail}</button>`;
}

export default function registerBrowser(G){
  const s=G.state;
  G.register('browser',{title:'浏览器',full:true,render(el){
    const $=selector=>el.querySelector(selector);
    const records=Array.isArray(s.browserHistory)?s.browserHistory.filter(r=>r&&clean(r.query)):[];
    const trail=[{}];
    let index=0;
    const article=page=>page.id&&searchPublic(page.query,s).find(item=>item.id===page.id);
    const saved=s.browserPage;
    if(clean(saved?.query)){
      trail.push({query:clean(saved.query)});
      if(article(saved))trail.push({query:saved.query,id:saved.id});
      index=trail.length-1;
    }

    el.innerHTML=`<div class="wb-app">
      <div class="wb-top">
        <div class="wb-logo">${compass}</div>
        <form role="search">
          <label>${G.icon('search',19)}<input id="browser-query" type="search" maxlength="80" placeholder="搜索网页" autocomplete="off" spellcheck="false" aria-label="网页搜索" enterkeyhint="search"></label>
          <button type="submit" id="browser-search">搜索</button>
        </form>
      </div>
      <div class="wb-content"></div>
      <nav aria-label="浏览工具">
        <button id="browser-back" aria-label="后退">${G.icon('chevron-left',25)}</button>
        <button id="browser-forward" aria-label="前进">${G.icon('chevron-right',25)}</button>
        <button id="browser-home" aria-label="起始页">${symbol('home')}</button>
        <button id="browser-history" aria-label="浏览记录">${symbol('history')}</button>
      </nav>
    </div>`;
    const app=$('.wb-app'),content=$('.wb-content'),input=$('#browser-query');
    function save(){
      const {query,id}=trail[index];
      G.save({browserHistory:records,browserPage:query?{query,id}:null});
    }
    function renderRecords(history){
      if(!records.length){
        if(history)content.innerHTML='<h2>浏览记录</h2><p class="wb-empty">暂无浏览记录</p>';
        return;
      }
      content.innerHTML=`<div class="row between"><h2>${history?'浏览记录':'最近浏览'}</h2>
        <button class="wb-link" id="browser-clear">清除</button></div>`;
      records.slice(0,history?32:5).forEach((record,i)=>{
        const item=article(record);
        const row=document.createElement('button');
        row.className='wb-record';
        row.dataset.record=i;
        row.innerHTML=(item?symbol('globe'):G.icon('search',19))+'<span></span><time></time>';
        row.querySelector('span').textContent=item?.title||record.query;
        row.querySelector('time').textContent=record.time;
        row.onclick=()=>visit({query:record.query,id:item?.id});
        content.append(row);
      });
      $('#browser-clear').onclick=()=>G.dialog('清除浏览记录？',
        '<p>将删除这部手机里最近浏览的网页和搜索记录。</p><button class="btn danger" id="clear-web">清除记录</button><button class="btn secondary" data-sys="close">取消</button>',d=>{
          d.querySelector('#clear-web').onclick=()=>{
            G.close();records.length=0;trail.splice(1);index=0;render();
          };
        });
    }
    function renderResults(query){
      const hits=searchPublic(query,s);
      if(!hits.length){
        content.innerHTML='<section class="wb-empty"><b>没有找到相关网页</b><p>请检查关键词，或试试更简短的说法。</p></section>';
        return;
      }
      const official=hits.some(item=>item.id==='venue')?ticketLink(G):'';
      content.innerHTML=official+hits.map(item=>`<button class="wb-result" data-article="${item.id}">
        ${source(item)}<b>${item.title}</b><span class="wb-snippet">${item.body[0]}</span>
      </button>`).join('');
      content.querySelectorAll('[data-article]').forEach(b=>b.onclick=()=>visit({query,id:b.dataset.article}));
    }
    function renderArticle(item){
      const related=(item.related||[]).map(id=>pages.find(p=>p.id===id));
      content.innerHTML=`<article class="wb-article">
        <h1>${item.title}</h1>${source(item)}
        ${item.body.map(p=>`<p>${p}</p>`).join('')}
        ${item.id==='venue'?ticketLink(G,true):''}
        ${related.length?`<aside><h2>相关阅读</h2>${related.map(p=>
          `<button data-related="${p.id}">${p.title}${G.icon('chevron-right',16)}</button>`).join('')}</aside>`:''}
      </article>`;
      for(const page of related){
        content.querySelector(`[data-related="${page.id}"]`).onclick=()=>visit({query:page.title,id:page.id});
      }
    }
    function render(){
      const page=trail[index],item=article(page);
      app.classList.toggle('wb-start',!page.query&&!page.history);
      input.value=page.query||'';
      content.replaceChildren();
      if(item)renderArticle(item);
      else if(page.query)renderResults(page.query);
      else renderRecords(page.history);
      const ticket=$('#browser-ticket');
      if(ticket)ticket.onclick=e=>{
        e.stopPropagation();
        G.save({directorySeen:true});
        G.go('ticket');
      };
      $('#browser-back').disabled=index===0;
      $('#browser-forward').disabled=index===trail.length-1;
      $('#browser-home').disabled=!page.query&&!page.history;
      $('#browser-history').disabled=!!page.history;
      content.scrollTop=page.scroll||0;
      save();
    }
    function visit(page){
      input.blur();
      if(page.query){
        const old=records.findIndex(r=>page.id?r.id===page.id:!r.id&&r.query===page.query);
        if(old>=0)records.splice(old,1);
        records.unshift({...page,time:now(s)});
        records.splice(32);
      }
      trail[index].scroll=content.scrollTop;
      trail.splice(index+1);
      trail.push(page);
      if(trail.length>32)trail.splice(1,1);
      index=trail.length-1;
      render();
    }
    function move(by){
      if(!trail[index+by])return false;
      input.blur();
      trail[index].scroll=content.scrollTop;
      index+=by;
      render();return true;
    }
    $('.wb-top form').onsubmit=e=>{
      e.preventDefault();
      const query=clean(input.value);
      if(!query){input.focus();return}
      visit({query});
    };
    $('#browser-home').onclick=()=>visit({});
    $('#browser-history').onclick=()=>visit({history:true});
    $('#browser-back').onclick=()=>move(-1);
    $('#browser-forward').onclick=()=>move(1);
    G.onBack(()=>move(-1));
    render();
  }});
}
