import {seenOnStage} from '../story/audience.js';
const edition=new URLSearchParams(globalThis.location?.search).get('edition');
export const storageKeyFor=version=>'room706.'+(['reverse','quiet','echo','desk','signal','glass','night'].includes(version)?version:'v1');
const key=storageKeyFor(edition);
const initial=()=>({answers:{}, question:1, monitor:'live', rideTo:'七号公寓', hints:{}, shared:[]});

export function createStore() {
  const state=initial();
  let transient=false;
  try { Object.assign(state, JSON.parse(localStorage.getItem(key))); } catch { transient=true; }
  function save(patch) {
    const log=seenOnStage(state,patch);
    Object.assign(state,patch);
    if(log)state.stageLog=log;
    try { localStorage.setItem(key,JSON.stringify(state)); } catch { transient=true; }
  }
  function reset() {
    for(const prop of Object.keys(state)) delete state[prop];
    save(initial());
  }
  return {state,save,reset,temporary:()=>transient};
}
