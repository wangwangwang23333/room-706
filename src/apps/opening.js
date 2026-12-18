// Keep this exchange in the same local conversation the player will use.
const openingThread=()=>[
  {q:'隔壁好像天天半夜看综艺，租的房子贴那种隔音棉有用吗',
    result:{text:'如果你说的是网上那种波浪形的海绵，先别买。它主要用来减少房间里的回声，隔壁的电视声还是会传过来。'}},
  {q:'我一个人住，晚上在客厅就听见一群人笑，一句台词都听不见',
    result:{text:'笑声往往比对白响得多。隔着一堵墙，可能就那几秒听得清。',topic:'noise'}}
];

export function opening(el,G){
  el.innerHTML=`<section class="intro">
    <header><div class="chapter"><span>12 月 18 日　内环高架</span><time>20:05</time></div>
      <button id="wake" aria-label="跳过开场">跳过 ${G.icon('chevron-right',13)}</button>
    </header>
    <div class="narration" aria-live="polite">
      <div class="voice"><p>明早七点半交房。纸箱还差两个没封，车堵在高架上。</p><p>昨晚我蹲下去捡胶带，隔壁一阵笑。我又把胶带扔了一次。</p></div>
    </div>
    <footer><button class="intro-next" id="light-phone">拿起手机 ${G.icon('chevron-right',15)}</button></footer>
  </section>`;
  let timer,started,remaining=7600;
  function advance(){
    const s=G.state;
    if(s.openingRead||s.alarmSeen||s.conversation?.length||s.callWitness||s.qrWon||s.finished){
      G.go('lock');return;
    }
    G.save({openingRead:true,openingNotice:true,conversation:openingThread()});
    G.go('codez');
  }
  function schedule(){
    clearTimeout(timer);
    if(document.hidden||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
    started=performance.now();
    timer=setTimeout(advance,Math.max(remaining,0));
  }
  function visibility(){
    if(document.hidden&&started)remaining-=performance.now()-started;
    schedule();
  }
  el.querySelector('.intro').onclick=e=>{
    if(e.target.closest('#wake'))G.go('lock');
    else advance();
  };
  function keys(e){
    if(e.target.closest('button'))return;
    if(['ArrowRight',' ','Enter'].includes(e.key)){e.preventDefault();advance()}
  }
  document.addEventListener('visibilitychange',visibility);
  window.addEventListener('keydown',keys);
  schedule();
  return ()=>{
    clearTimeout(timer);
    document.removeEventListener('visibilitychange',visibility);
    window.removeEventListener('keydown',keys);
  };
}
