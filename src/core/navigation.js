// The system owns the desktop. Each app keeps its own path while in the background.
const roots={messages:'messages',photos:'photos',camera:'camera',ticket:'directory',
  ride:'ride',browser:'browser',settings:'settings',codez:'codez'};
const parents={
  property:'messages',form:'property',chat:'messages',neighbor:'messages',sheet:'chat',bill:'sheet',
  group:'chat',history:'group','group-photo':'history',old:'history',
  qr:'photos',relay:'photos',still:'photos',archive:'photos','album-video':'photos','album-live':'photos',
  compare:'codez',ticket:'directory',review:'ticket',receipt:'ticket'
};
const owners=new Map(Object.entries(roots).map(([id,root])=>[root,id]));
function pathTo(route){
  const path=[route];
  while(parents[route])path.unshift(route=parents[route]);
  return path;
}
export const appOf=route=>owners.get(pathTo(route)[0]);

export function navigation(saved){
  const stacks={};
  for(const [app,root] of Object.entries(roots)){
    const path=saved?.stacks?.[app];
    stacks[app]=Array.isArray(path)&&path[0]===root&&path.every(page=>appOf(page)===app)?[...path]:[root];
  }
  const recent=Array.isArray(saved?.recent)?saved.recent.filter(id=>Object.hasOwn(roots,id)):[];
  const top=id=>stacks[id].at(-1);
  let origin;
  function visit(route,from){
    const app=appOf(route),before=appOf(from);
    if(!app){origin=null;return route}
    if(from&&app!==before){
      origin=before?{from,entry:route}:null;
    }
    const path=stacks[app],index=path.indexOf(route);
    if(index>=0)path.splice(index+1);
    else if(app===before && path.at(-1)===from && parents[route]===from)path.push(route);
    else stacks[app]=pathTo(route);
    const i=recent.indexOf(app);
    if(i!==-1)recent.splice(i,1);
    recent.unshift(app);
    return route;
  }
  function previous(route){
    if(origin?.entry===route)return origin.from;
    return stacks[appOf(route)]?.at(-2)||'home';
  }
  return {
    data:{stacks,recent},top,visit,previous,
    launch(id,root=false){
      origin=null;
      return visit(root?roots[id]:top(id));
    },
    back(route){
      const target=previous(route);
      if(origin?.entry===route)origin=null;
      return visit(target);
    }
  };
}
