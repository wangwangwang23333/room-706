import {tile} from '../assets/tiles.js';
export const tripCard=proof=>`<section class="trip-card">
  <header>${tile('ride')} 出行 · 行程分享</header>
  <h3>行程中 · ${proof.time}</h3>
  <p>12 月 18 日　19:18　科技园南门上车</p>
  <p>开往　${proof.destination}</p>
  <div class="trip-photo"><img src="./assets/route.svg" alt="内环高架"></div>
  <small>行程快照　·　内环高架</small>
</section>`;
export function saveTripCard(G){
  const trip=G.trip;
  G.save({rideProof:{time:trip.clock,destination:trip.destination}});
  G.close();G.toast('行程卡片已存到照片');
}
