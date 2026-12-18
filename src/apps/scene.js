import {TIME} from '../story/events.js';
import {wallAt} from '../story/footage.js';
import {panorama} from '../assets/desk-scene.js';
import {viewBox} from '../story/camera-angle.js';
import {roomArt,photoArt} from '../assets/room-scene.js';

// Unique local paint-server IDs let the comparison screen show both takes at once.
let instance = 0;
export function cameraScene(pose,minute=TIME.alarm){
  const id='apt706-'+(++instance),room=roomArt(id,wallAt(minute));
  return `<div class="footage room" data-material>
  <svg width="720" height="420" viewBox="${viewBox(pose)}" role="img" aria-label="夜晚的客厅，沙发上搭着棕色外套，右侧是一面木框落地镜">
    ${pose?panorama(id,room):room}
  </svg><span class="feed-time"></span><span class="caption"></span></div>`;
}
export function photoScene(){
  return `<div class="footage viewer" data-material>
  <svg width="720" height="420" viewBox="${viewBox()}" role="img" aria-label="两排观众合影，玻璃反射着客厅电子钟和楼外灯牌">
    ${photoArt('box706-'+(++instance),TIME.reflected)}
  </svg><span class="caption"></span></div>`;
}
export function setScene(el,cue,caption){
  el.classList.toggle('flash',!!cue.flash);
  el.classList.toggle('lit',!!cue.neon);
  if(cue.headlights!=null||el.classList.contains('passing')){
    const phase=cue.headlights;
    el.classList.toggle('passing',phase!=null);
    if(phase!=null){
      const sweep=el.querySelector('.passing-light');
      sweep.setAttribute('transform','translate(0 '+(phase-.5)*210+')');
      sweep.setAttribute('opacity',Math.sin(phase*Math.PI));
    }
  }
  const p=el.querySelector('.caption');
  if(p.textContent!==caption)p.textContent=caption;
}
