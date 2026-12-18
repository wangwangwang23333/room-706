// The assistant corrects perspective only. Crops retain the occlusion and
// camera orientation from each source; it cannot reconstruct unseen modules.
export function sourceKey(state,id){
  if(id==='chat'&&state.boxPhoto)return 'chat';
  if(state.snapshots?.some(shot=>shot.id===id&&shot.poster))return 'home';
  return null;
}

export function readPhotos(state,ids){
  const cropKeys=[...new Set(ids.map(id=>sourceKey(state,id)).filter(Boolean))];
  const failed=ids.some(id=>!sourceKey(state,id));
  const clipped=state.snapshots?.some(f=>ids.includes(f.id)&&!f.poster&&f.pose?.y>60&&f.pose?.x>10);
  let text='';
  if(cropKeys.length===2)text='两张都是七号摄影棚的开放日海报。我把码框单独裁出来了，纸箱和笔记本挡住的地方只能留着。';
  else if(cropKeys[0]==='chat')text='电梯口有张七号摄影棚的海报。我拉正了码框，有一角被纸箱挡住了，读不出链接。';
  else if(cropKeys[0]==='home')text='桌上有张七号摄影棚的海报。我校正了拍摄角度，右边压在笔记本下面，读不出完整的码。';
  if(failed)text+=(text?'\n':'')+(clipped?'桌边那张截图没拍全码框。':'有张图里没找到完整的码框，没法校正。');
  return {text,cropKeys};
}

export function saveCrops(state,message,time){
  const crops={...state.crops};
  for(const key of message.result.cropKeys){
    const source=message.photoIds.find(id=>sourceKey(state,id)===key);
    if(source&&!crops[key])crops[key]={source,time};
  }
  return {crops};
}
