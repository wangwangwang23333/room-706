// Shared by the physical handout and the viewfinder. Coordinates are in
// panorama units. A cut-off title is fine as long as the code fits.
export const paperMatrix=[1.18,.22,-.32,.94,754,445];
export const lens={width:720,height:420};
const clamp=(n,low,high)=>Math.max(low,Math.min(high,Math.round(Number(n)||0)));
export function framePose({x=0,y=0}={}){
  return {x:clamp(x,-135,390),y:clamp(y,-70,355)};
}
export function viewBox(pose){
  const {x,y}=framePose(pose);
  return [x,y,lens.width,lens.height].join(' ');
}
export function includesCode(pose){
  const {x,y}=framePose(pose);
  const [a,b,c,d,e,f]=paperMatrix;
  return [48.75,131.25].every(u=>[151,233.5].every(v=>{
    const dx=u*a+v*c+e-x,dy=u*b+v*d+f-y;
    return dx>=0&&dx<=lens.width&&dy>=0&&dy<=lens.height;
  }));
}
