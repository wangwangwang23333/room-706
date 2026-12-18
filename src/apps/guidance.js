import {hintPlan} from '../story/hints.js';
import {pendingObservation} from '../story/observation.js';
import {answer} from '../story/assistant.js';
import {isTakeoverRequest,taskFor} from './auto.js';

// A hint belongs to a particular clue, not just an app. Several unrelated
// puzzles share the camera, for example. Recheck the current lines on resume.
function paths(s){
  const paths=['next'];
  // After publication, form and sheet are successive stages of the same investigation.
  if(s.posted)return paths;
  if(!s.room)paths.push('form');
  if(!s.sheetWon)paths.push('sheet');
  return paths;
}
function matches(plan,reply){
  return Number.isInteger(reply?.level)&&reply.route===plan.route&&reply.text===plan.lines[reply.level];
}
function pathFor(s,reply){
  if(!Number.isInteger(reply?.level))return;
  return paths(s).find(key=>matches(hintPlan(key,s),reply));
}

export function followup(s,previous){
  if(s.finished||pendingObservation(s))return;
  const path=pathFor(s,previous);
  if(path)return previous.level===0?'more':'operate';
  // An earlier question about an app may offer a text explanation, but it
  // must never authorize an unrelated operation when the player returns.
  if(previous?.guide || !Number.isInteger(previous?.level)||previous.level>=2)return;
  const next=answer('说说方法',s,previous);
  if(next.route===previous.route&&next.level>previous.level)return 'more';
}

export function guideReply(q,s,previous){
  const waiting=pendingObservation(s);
  if(waiting)return {result:{text:waiting}};
  const current=pathFor(s,previous);
  const requested=isTakeoverRequest(q);
  if(!s.finished&&(requested||q==='给我一点提示'||q==='再提示一点'&&current)){
    const source=current||s.route;
    const task=s.posted?taskFor(s):taskFor(s,q,source);
    const key=q==='给我一点提示'?'next':paths(s).includes(task)?task:'next';
    const plan=hintPlan(key,s);
    const same=current===key;
    if(requested&&same&&previous.level>=1)return {task};
    const level=same&&q!=='给我一点提示'?1:0;
    return {result:{route:plan.route,text:plan.lines[level],level,guide:key}};
  }
  const result=answer(q==='再提示一点'?'说说方法':q,s,previous,{progressive:true});
  const guide=pathFor(s,result);
  return {result:guide?{...result,guide}:result};
}
