import {venueName} from '../story/events.js';

export function lookup(query){
  const term=query.normalize('NFKC').replace(/\s+/g,'');
  return term===venueName;
}
export default function registerDirectory(G){
  G.register('directory',{title:'观演通',render(el){
    const s=G.state;
    G.save({directorySeen:true});
    el.innerHTML=`<div class="directory">
      <header><small>观演通　/　团体预订</small><h2>查找演出场馆</h2>
      <form id="lookup" role="search"><input type="search" id="venue" maxlength="32" placeholder="输入场馆名称" autocomplete="off" required><button>搜索</button></form>
      <small>${s.room&&s.sheetWon?'团体账单需核对场馆全名':'团体预订请填写场馆全名'}</small></header>
      <div id="results" aria-live="polite"></div></div>`;
    const search=el.querySelector('#venue'),results=el.querySelector('#results');
    const regular=[['城北艺术中心','民乐专场','19:00'],['滨江小剧场','《桃花记》','19:30'],['玻璃花房','冬日音乐会','20:00']];
    function list(){
      const term=search.value.trim();
      if(lookup(term)){
        results.innerHTML=`<h3>场馆　1</h3>${G.item('ticket','ticket',venueName,'朝阳路 · 原影像园 7F　·　团体预订')}`;
      }else{
        const visible=regular.filter(([name])=>name.includes(term));
        results.innerHTML=`<h3>${term?'搜索结果':'本周热门'}</h3>`+(visible.map(([name,show,time])=>`<button class="item" data-show="${name}"><i class="ticket-stub">票</i><span><b>${name}</b><small>${show}　${time}</small></span>${G.icon('chevron-right')}</button>`).join('')||'<p class="meta">暂无匹配场馆</p>');
        results.querySelectorAll('[data-show]').forEach(b=>b.onclick=()=>{
          const [name,show,time]=regular.find(v=>v[0]===b.dataset.show);
          G.dialog(name,`<b>${show}</b><p>周五　${time} 开演</p><span>本场已停止售票</span>`);
        });
      }
    }
    el.querySelector('form').onsubmit=e=>{e.preventDefault();search.blur();list()};
    search.oninput=()=>{if(!search.value)list()};
    if(s.ticketSeen)search.value=venueName;
    list();
  }});
}
