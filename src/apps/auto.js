import {next} from '../story/hints.js';
import {startSteps} from './auto-steps.js';
import {runEarly} from './auto-early.js';
import {runLate} from './auto-late.js';
import {runSide} from './auto-side.js';

const early=['alert','callback','call','paper','neighbor','poster','correct','qr','relay'];
const tasks={sound:'alert',rejection:'form',onsite:'form',rideProof:'form',saveAlert:'form',files:'form'};

export function isTakeoverRequest(q){
  return !/不要|不用|别|先不|怎么|如何|提示|步骤|操作方法|不想|不需要/.test(q)&&
    /帮我(来|直接|自动)?(操作|做|完成|过|拼|填|查电表|解题|跳过|核对|截图|找海报|对齐)|代我操作|代操作|自动(操作|过关|完成)|^跳(过|关)|^你来(吧|做|操作)/.test(q.trim());
}

export function taskFor(s,question='',source){
  if(/电表|电费|分摊|表格/.test(question)||source==='sheet'&&!s.sheetWon)return 'sheet';
  if(/问卷|填表|退租|回访|异议/.test(question)||source==='form'&&!s.room)return 'form';
  const stage=next(s);
  return tasks[stage]||stage;
}

let busy=false;
export async function takeover(G,task){
  if(busy)return;
  if(task==='done')return G.toast('调查已经结束了');
  busy=true;
  const steps=startSteps(G);
  const run=early.includes(task)?runEarly:['sheet','form'].includes(task)?runSide:runLate;
  try{
    await steps.explain(task==='alert'?'我打开刚才那段录像。':'我会边操作边解释。',task==='alert'?1900:3200);
    await run(task,G,steps);
    await steps.wait(1000);
    if(task==='alert'||task==='callback'||task==='recipient')return;
    if(!G.state.finished)G.toast('CodeZ 已停下，接下来交给你');
  }catch(error){
    if(steps.signal.aborted)G.toast('已交还操作');
    else{
      console.warn(error);
      G.toast('操作中断了，可以回 CodeZ 继续');
    }
  }finally{
    steps.dispose();busy=false;
  }
}
