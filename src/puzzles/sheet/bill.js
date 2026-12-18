import {TIME} from '../../story/events.js';

export function registerBill(G){
  G.register('bill',{title:'分摊原单',share:true,render(el){
    const s=G.state;
    if(!s.sheetWon||!s.room){
      el.innerHTML=`<div class="pad flow"><p>本期分摊尚未核实。</p>${G.item('sheet','grid','七楼电费分摊')}</div>`;
      return;
    }
    G.save({billSeen:true});
    el.innerHTML=`<div class="pad flow">
      <article class="meter-slip" data-material>
        <header><span>七号公寓　/　财务联</span><time>12 月 18 日</time></header>
        <h2>用电分摊确认单</h2>
        <p>七楼　·　共用电表尾号 ${s.meterId}</p>
        <table>
          <thead><tr><th>房号</th><th>用途</th><th>结算</th></tr></thead>
          <tbody><tr><td>706</td><td>整租</td><td>住户自付</td></tr>
          <tr><td>706B</td><td>临时用场</td><td>商户代付</td></tr></tbody>
        </table>
        <dl>
          <dt>代付方</dt><dd>半岸文化传媒有限公司</dd>
          <dt>计费起点</dt><dd>${TIME.order}　按场次结算</dd>
        </dl>
        <dl>
          <dt>交接工单</dt><dd>QH-1218-0706</dd>
          <dt>现场签验</dt><dd>${TIME.order}　住户本人到场</dd>
          <dt>复核状态</dt><dd>住户已提出异议</dd>
          <dt>行程凭证</dt><dd>19:18 上车　·　核验中</dd>
        </dl>
        <footer>异议受理期间暂停扣款，原始签验记录予以保留。</footer>
      </article>
      ${G.item('directory','ticket','观演通 · 团体预订','查看商户订单')}
    </div>`;
  }});
}
