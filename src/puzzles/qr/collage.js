const url = 'https://studio7.example/album';
// OpenCV QRCodeEncoder, version 2. The same pixels are used in the two photos,
// the rectified papers, the clipboard and the offline pattern check.
const modules = [
  '1111111010111000001111111',
  '1000001011101000101000001',
  '1011101000110111001011101',
  '1011101000110110001011101',
  '1011101011100110001011101',
  '1000001010001000001000001',
  '1111111010101010101111111',
  '0000000010101011100000000',
  '1110011011110000111110011',
  '1010110011111101011101011',
  '0001001010011101001001101',
  '0011100111010011100001000',
  '0011111001011001001000001',
  '0110100110011011011100011',
  '1111101110111111001001101',
  '0001010100101001110111000',
  '1110111011101000111110010',
  '0000000011111100100010001',
  '1111111001110100101010001',
  '1000001010000001100010010',
  '1011101001011001111110000',
  '1011101000111001010010110',
  '1011101011110101010111011',
  '1000001011011010110110000',
  '1111111010001010111001001'
];
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const dims=p=>p.r%2?[p.h,p.w]:[p.w,p.h];
// The neighbour held a portrait-locked camera sideways. Rectification
// removes the perspective distortion, but preserves the sensor orientation.
const orientation = key => key === 'chat' ? 1 : 0;
function pixel(k,x,y,original=false) {
  if (orientation(k)) [x,y]=[y,24-x];
  if (!original && ((k==='home' && x>=17) || (k==='chat' && x<10 && y>=10))) return -1;
  return Number(modules[y]?.[x] || 0);
}
function canRead(key,stack) {
  // The story has just one code. Compare the actual visible 25x25 modules
  // against its known print, including occlusions and all overlaid layers.
  for(let y=0;y<25;y++) for(let x=0;x<25;x++){
    let c=pixel(key,x,y);
    for (const p of stack) {
      const [w,h]=dims(p),u=x-p.a,v=y-p.b;
      if(u<0||v<0||u>=w||v>=h) continue;
      const xx=[u,v,p.w-1-u,p.w-1-v][p.r];
      const yy=[v,p.h-1-u,p.h-1-v,u][p.r];
      c=pixel(p.k,p.x+xx,p.y+yy);
    }
    if(c!==pixel(key,x,y,true)) return false;
  }
  return true;
}
function move(p,x,y,snap,destination) {
  const [w,h]=dims(p);
  p.a=clamp(Math.round(x),-4,29-w);
  p.b=clamp(Math.round(y),-4,29-h);
  if (!snap) return;
  const rotation=(orientation(destination)-orientation(p.k)+4)%4;
  if (p.r!==rotation) return;
  const left=[p.x,25-p.y-p.h,25-p.x-p.w,p.y][rotation];
  const top=[p.y,p.x,25-p.y-p.h,25-p.x-p.w][rotation];
  // Correct only final sub-module finger drift. A displaced piece stays displaced.
  if(Math.hypot(x-left,y-top)<=.85){p.a=left;p.b=top;}
}
function resize(q,edge,dx,dy){
  let x=q.x,y=q.y,r=x+q.w,b=y+q.h;
  if(!edge){return {...q, x:clamp(x+dx,-4,29-q.w), y:clamp(y+dy,-4,29-q.h)};}
  if(edge.includes('l'))x=clamp(x+dx,-4,r-2);
  if(edge.includes('r'))r=clamp(r+dx,x+2,29);
  if(edge.includes('t'))y=clamp(y+dy,-4,b-2);
  if(edge.includes('b'))b=clamp(b+dy,y+2,29);
  return {x,y,w:r-x,h:b-y};
}

export {url, modules, orientation, dims, clamp, canRead, move, resize};
