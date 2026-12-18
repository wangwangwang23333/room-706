import {snapshotHTML} from './camera-pan.js';
import {poster,cropImage} from '../puzzles/qr/art.js';
import {snapshotAt} from '../story/snapshots.js';
import {photoScene} from './scene.js';
import {saveCrops} from '../story/photo-reading.js';
import {tripCard} from './trip-card.js';
import {now} from '../story/events.js';

export const sourcePhotos=s=>[
  ...(s.snapshots||[]).map(shot=>({id:shot.id,name:'客厅截图 · '+snapshotAt(shot),art:()=>snapshotHTML(shot,true)})),
  s.boxPhoto&&{id:'chat',name:'来自消息 · 11月12日',art:()=>poster('chat')},
  s.rideProof&&{id:'ride',name:'行程分享卡',art:()=>tripCard(s.rideProof)},
  s.savedPhoto&&{id:'review',name:'等人的合照',art:()=>photoScene()},
  {id:'traffic',name:'内环高架',art:()=>'<img src="./assets/traffic.svg" alt="内环高架">'}
].filter(Boolean);

export function pickPhotos(G,selected,onSend){
  const items=sourcePhotos(G.state);
  G.dialog('最近项目',`<div class="z-grid">${items.map(item=>
    `<button data-z-pick="${item.id}" aria-label="${item.name}">${item.art()}<i></i></button>`).join('')}</div>
    <button class="btn" id="z-send-photos">发送</button>`,d=>{
    const send=d.querySelector('#z-send-photos');
    const refresh=()=>{
      for(const cell of d.querySelectorAll('[data-z-pick]')){
        const pos=selected.indexOf(cell.dataset.zPick);
        cell.setAttribute('aria-pressed',String(pos!==-1));
        cell.querySelector('i').textContent=pos===-1?'':pos+1;
      }
      send.disabled=!selected.length;
      send.textContent=selected.length?'发送 ('+selected.length+')':'发送';
    };
    for(const cell of d.querySelectorAll('[data-z-pick]')){
      const id=cell.dataset.zPick;
      cell.onclick=()=>{
        if(selected.includes(id))selected.splice(selected.indexOf(id),1);
        else if(selected.length<9)selected.push(id);
        refresh();
      };
    }
    send.onclick=()=>{G.close();onSend([...selected]);selected.length=0};
    refresh();
  });
}

export function showReading(G,message,prompt,reply){
  const s=G.state;
  const source=sourcePhotos(s).filter(item=>message.photoIds.includes(item.id));
  const originals=document.createElement('div');
  originals.className='z-originals';
  originals.innerHTML=source.map(item=>`<div>${item.art()}</div>`).join('');
  prompt.prepend(originals);
  const keys=message.result.cropKeys;
  if(!keys.length)return;
  const row=document.createElement('div');
  row.className='z-result';
  row.innerHTML=keys.map(key=>`<figure>${cropImage(key)}<figcaption>${key==='home'?'客厅截图':'聊天图片'}</figcaption></figure>`).join('');
  reply.append(row);
  const button=document.createElement('button');
  button.className='z-save';
  const update=()=>{
    const saved=keys.every(k=>s.crops?.[k]);
    button.className=saved?'z-open':'z-save';
    button.textContent=saved?'已存入照片 · 查看':'存入照片';
  };
  button.onclick=()=>{
    if(button.classList.contains('z-open'))return G.go('photos');
    G.save(saveCrops(s,message,now(s)));
    for(const other of reply.closest('.z-history').querySelectorAll('.z-save'))other.refresh();
    G.toast('校正图已存入照片');
  };
  button.refresh=update;
  update();reply.append(button);
}
