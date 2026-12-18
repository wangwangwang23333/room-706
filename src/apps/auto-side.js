import {questions,TIME} from '../story/events.js';
import {hasCallRecording} from '../story/recordings.js';
import {curtainUp} from '../story/audience.js';
import {meters,readMeter,lampDelta} from '../puzzles/sheet/sheet-model.js';

// Only the resident's fields have defaults. Item 5 is the property's record.
const defaults={1:0,2:2,3:0,4:0,6:0,7:0,8:1};

async function survey(G,{go,click,input,focus}){
  const s=G.state;
  await go('form','打开七号公寓的退租回访');
  if(s.room){
    if(s.question!==5 || (s.submitted&&!s.viewRecord))await click('#show-plan','查看已受理的工单');
    return focus('.floorplan','查看这份工单附带的平面图');
  }

  if(!s.submitted&&s.question!==5){
    for(const [n,choice] of Object.entries(defaults)){
      if(s.answers[n]!==undefined)continue;
      if(s.question!==+n)await input('#form-progress',n,'从第 '+n+' 项继续');
      await click('[data-choice="'+choice+'"]',questions[n-1][0]+' · '+questions[n-1][choice+1]);
    }
  }
  if(s.submitted&&!s.viewRecord)await click('#see-record','回执写着本人到场，查看原始记录');
  if(s.question!==5)await input('#form-progress','5','把进度拖回跳过的第 5 项');
  if(!s.formDispute)await click('#dispute','对 '+TIME.order+' 的到场记录提出异议');

  if(!s.rideProof){
    await go('ride','查看当时还在进行的行程');
    await click('#nav [data-sys="share"]','打开行程分享菜单');
    await click('#save-trip','将行程卡片存入照片');
  }
  if(!s.savedAlert&&!hasCallRecording(s)){
    await go('camera','打开客厅摄像机');
    await click('[data-mode="alert"]','查看 '+TIME.alarm+' 的人声告警');
    await click('#save-record','把这段录像存入照片');
  }
  if(G.route!=='form')await go('form','回到现场交接记录');
  if(!s.rideProof||(!s.savedAlert&&!hasCallRecording(s))){
    return focus('#files','需要行程卡片和一段当晚的客厅告警或管家通话录像');
  }
  const video=hasCallRecording(s)&&(!s.savedAlert||s.formProof?.video==='call')?'call':'alert';
  for(const [type,id] of [['image','ride'],['video',video]]){
    if(s.formProof?.[type]===id)continue;
    await click('#files','从照片中选择附件');
    const label={ride:'行程分享卡',call:'管家视频通话',alert:TIME.alarm+' 的客厅告警'}[id];
    await click('[data-proof="'+id+'"]','附上'+label);
  }
  await click('#send-objection','提交记录异议');
  return s.room?focus('.floorplan','查看工单附带的平面图'):focus('#proof-error','核对附件和签验时间');
}

async function matchMeter(G,{go,click,input,focus,wait}){
  const s=G.state;
  await go('sheet','查看七楼的实时功率');
  if(s.sheetWon)return click('#verify-meter','查看已经核对过的账单');
  const log=s.lampLog||[];
  if(!log.some(e=>e.lit)||!log.some(e=>!e.lit)){
    // Opening live video at the end of the story or toggling during a
    // call could advance a different investigation without being asked.
    if((curtainUp(s)&&!s.finished)||G.callBusy?.()){
      return focus('#verify-meter','还缺一组开关记录。稍后在看家直播里切换两次主灯，再来核对');
    }
    await go('camera','打开客厅摄像机');
    await click('[data-mode="live"]','查看关联设备');
    await click('#lamp','切换客厅主灯并记下功率');
    await wait(1000);
    await click('#lamp','恢复原来的灯光，记下两次变化的时间');
    await go('sheet','回到七楼电费分摊');
  }
  await click('[data-tab="log"]','对照主灯记录和各户的功率变化');
  const samples=s.lampLog||[];
  const matches=meters.filter(id=>{
    const {events}=readMeter(id,s,G.trip.elapsed);
    return samples.every(e=>events.some(row=>row.stamp===e.stamp&&row.delta===lampDelta(e)));
  });
  if(matches.length!==1)return focus('#verify-meter','记录还不能唯一对应。再开关一次客厅主灯试试');
  const id=matches[0];
  // Realtime rows are replaced when a new reading arrives. Use the frozen
  // selection sheet for the explanation as well as for the two clicks.
  await click('#verify-meter','核对户表');
  await focus('.meter-check [data-meter="'+id+'"][data-seq="'+samples.at(-1).seq+'"]','只有 '+id+' 每次都和主灯记录的时间、功率相符');
  for(const e of samples.slice(-2)){
    await click('.meter-check [data-meter="'+id+'"][data-seq="'+e.seq+'"]',e.stamp+' · '+(e.lit?'+':'')+lampDelta(e)+' W');
  }
  return click('#check-meter','用主灯的开关记录核对这块表');
}

export async function runSide(task,G,actions){
  if(task==='form')return survey(G,actions);
  if(task==='sheet')return matchMeter(G,actions);
  throw new Error('未知操作 '+task);
}
