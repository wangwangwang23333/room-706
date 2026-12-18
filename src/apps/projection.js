import {canProject,paperPages,curtainUp} from '../story/audience.js';

// This in-game remote assistance session is simulated from save data. No
// device, external display, browser permission or screen capture is involved.
export function presentationRow(G,route){
  if(!canProject(G.state,route))return '';
  return `<button id="present-page" class="item">${G.icon('video',22)}
    <span><b>七号公寓</b><small>远程协助 · 单页展示</small></span>${G.icon('chevron-right',17)}</button>`;
}
export function bindPresentation(G,dialog,route,name){
  const s=G.state;
  const entry=dialog.querySelector('#present-page');
  if(!entry)return;
  entry.onclick=()=>{
    G.dialog('单页展示',`<div class="card flow">
      <span class="meta">七号公寓 · 远程协助</span><b>${name}</b>
      <p>对方只能看到这一页。切到其他应用，投影仍停在这里。</p>
      ${s.castOff?'':'<p>开始展示后，将停止共享整个屏幕。</p>'}
      </div><button class="btn" id="confirm-page">展示此页</button><button class="action" data-sys="close">取消</button>`,d=>{
      d.querySelector('#confirm-page').onclick=()=>{
        if(!canProject(s,route))return;
        G.save({projected:route,projectedName:name,projectedAt:G.trip.liveTime});
        G.endMirror();
        G.close();
        document.dispatchEvent(new Event('display-change'));
        G.toast('正在展示「'+name+'」');
        if(!s.posted||G.route==='receipt')return;
        const caption=curtainUp(s)?'小马　别切。昨天发的合影里，黄毛线帽左边挨着的就是我。看我的补票。':
          paperPages.has(route)?'前排　这页太亮了。小马，你能对上单号吗？':'小马　右边也在放录像。场务说这是你自己剪的。';
        G.notify('ticket','receipt','观演通 · 现场动态',caption);
      };
    });
  };
}
