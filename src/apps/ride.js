import {reroute} from '../story/interference.js';
import {TIME} from '../story/events.js';
import {tile} from '../assets/tiles.js';
import {mountRideMap} from './ride-map.js';

const write=(node,v)=>{if(node && node.textContent!==v)node.textContent=v};

export function rideWidget(trip){
  return `<button class="ride-mini" data-route="ride">
    <span class="mini-details">
      <span class="row">${tile('ride')}<b>${trip.destination==='七号公寓'?'回家 · ':''}${trip.destination}</b></span>
      <span class="eta"><b>${trip.eta}</b> 预计到达</span>
      <small class="congestion"></small>
      <span class="traffic-progress"><i></i></span>
    </span>
    <span class="ride-map" aria-hidden="true"></span>
  </button>`;
}

export function followWidget(G,el){
  const $=sel=>el.querySelector(sel);
  const map=mountRideMap($('.ride-map'),G.trip);
  const clock=$('.big-time strong'),eta=$('.eta b'),line=$('.traffic-progress i'),note=$('.congestion');
  const stop=G.followTrip(trip=>{
    map.update(trip);
    write(clock,trip.clock);
    write(eta,trip.eta);
    write(note,'内环高架 · '+(trip.congestion<.1?'拥堵不足 100 米':'拥堵 '+trip.congestion.toFixed(1)+' 公里'));
    line.style.left=(21+42*trip.distance/3200)+'%';
  });
  return ()=>{stop();map.dispose()};
}

export function mountRide(G,el){
  el.innerHTML=`<div class="flow">
    <div class="ride-map" role="img"></div>
    <div class="pad flow">
      <div class="card flow">
        <div class="row between meta"><span class="journey-live">行程中</span><span>已用时 <time id="travel-time"></time></span></div>
        <h2>预计 <span id="eta"></span> 到达</h2>
        <p id="traffic-note"></p>
        <div class="row between"><div>科技园南门 → <b id="destination"></b></div><button id="change" class="action">修改终点</button></div>
        <span class="meta">今晚 19:18 出发</span>
      </div><h3>历史行程</h3>
      <div class="card flow"><span class="meta">昨天　·　已完成</span><b>科技园南门 → 七号公寓</b><p>20:36 上车　 /　 ${TIME.arrived} 到达</p></div>
    </div></div>`;
  const $=sel=>el.querySelector(sel),map=mountRideMap($('.ride-map'),G.trip);
  function update(trip){
    map.update(trip);
    write($('#travel-time'),trip.duration);
    write($('#eta'),trip.eta);
    write($('#traffic-note'),'前方拥堵，预计晚到 '+trip.delay+' 分钟');
    write($('#destination'),trip.destination);
  }
  const stop=G.followTrip(update);
  $('#change').onclick=()=>G.dialog('修改终点',['七号公寓','城东派出所','市民广场咖啡店'].map(place=>`<button class="item" data-place="${place}">${place}${G.state.rideTo===place?' · 当前终点':''}</button>`).join(''),d=>{
    d.querySelectorAll('[data-place]').forEach(b=>b.onclick=()=>{G.save(reroute(G.state,b.dataset.place,G.trip.clock,Date.now()));G.close();update(G.trip);G.toast('已为你更新行程')});
  });
  return ()=>{stop();map.dispose()};
}
