import {registerHouse} from './house.js';
import {venueName} from '../story/events.js';
import {photoScene} from './scene.js';
import {albumLive,bindLivePhoto,liveImage,liveSeek} from './live-photo.js';

export default function registerVenue(G){
  const s=G.state;
  G.register('ticket',{title:'场次详情',share:true,render(el){
    if(!s.directorySeen){el.innerHTML='<p class="pad">请从场馆目录进入。</p>';return}
    G.save({ticketSeen:true});
    el.innerHTML=`<div class="pad flow">
      <div class="card flow venue-card" data-material><span>${venueName}　/　706B</span>
        <h2>隔壁今晚有人住</h2><p>周五场　20:00 – 22:00</p><span>12 人　·　今晚已满席</span></div>
      ${s.applause?G.item('receipt','ticket','本场现场动态','查看互动明细'):''}
      <p class="meta">观演须知　场内全程熄灯。开场后请将手机封袋，使用座席屏留言。散场合影请关闭闪光灯。请勿敲击玻璃。</p>
      <h3>最近评价</h3>
      <button class="card flow bad-review" data-route="review">
        <span class="meta">小马　·　昨天 22:08　　★★☆☆☆</span>
        <span>九点多了，还是只有一件棕外套。趁他没回来，隔着玻璃拍了张合影。说今天凭原票可以再进一次。</span>
        <span class="row">${photoScene()}<span class="meta">1 张实况照片 ›</span></span>
      </button>
      <div class="card flow"><span class="meta">南风　·　昨天 22:31　　06 座　　★★★★★</span><p>前半场很闷。最后他捡起胶带，又故意扔了一次。我们这排没一个人敢笑。</p></div>

    </div>`;
  }});
  G.register('review',{title:'评价照片 · 昨天',share:true,render:footage});
  G.register('album-live',{title:'昨天',share:true,render:el=>albumLive(G,el)});
  function footage(el){
    if(!s.ticketSeen){el.innerHTML='<p class="pad">暂无影像</p>';return}
    if(!s.reviewSeen)G.save({reviewSeen:true});
    el.innerHTML=`<div class="pad flow">
      <div class="row between"><b>实况照片　·　长按播放</b>
      <button id="flip" class="action" aria-pressed="false">水平翻转</button></div>
      ${liveImage()}
      <div class="card flow">
        <div class="row seek">${liveSeek()}</div>
        <div class="row between"><button id="play-photo" class="btn"></button>
        <button class="action" id="step-photo">前进 0.1 秒</button>
        <button class="action" id="save-photo">保存实况</button></div>
      </div>
      <p class="meta">小马　·　昨天 22:08　　★★☆☆☆</p>
      <p class="review-note">“楼下刚报过整点，我就拉人拍了这张。闪光灯亮的那下，玻璃那边也能看见吗？”</p>
      <div id="pair-link"></div>

      ${s.applause?G.item('receipt','ticket','本场现场动态'):''}
    </div>`;
    const $=selector=>el.querySelector(selector);
    function links(){
      $('#save-photo').textContent=s.savedPhoto?'已存相册':'保存实况';
      if(s.savedPhoto){
        const pair=$('#pair-link');
        pair.innerHTML=s.savedClip?G.item('compare','grid','用 CodeZ 对照两段影像'):'';
      }
    }
    links();
    $('#save-photo').onclick=()=>{G.save({savedPhoto:true});links();G.toast('已存到相册 · 实况照片')};
    return bindLivePhoto(G,el);
  }
  registerHouse(G);
}
