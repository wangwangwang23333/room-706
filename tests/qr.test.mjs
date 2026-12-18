import test from 'node:test';
import assert from 'node:assert/strict';
import {canRead, dims, move, resize, modules, url} from '../src/puzzles/qr/collage.js';
import {poster, sticker, fragment, cropImage} from '../src/puzzles/qr/art.js';
import {viewer, menuHTML} from '../src/puzzles/qr/view.js';

const crop=(k,x,y,w,h,r=0,a=x,b=y)=>({k,x,y,w,h,a,b,r});
const left=crop('home',-4,-4,17,33,1,-4,-4);
const right=crop('chat',-4,13,33,16,3,13,-4);

const saved={home:{source:'snap-1',time:'20:12'},chat:{source:'chat',time:'20:14'}};
const desk={favorite:{},layers:{home:[],chat:[]}};
test('only CodeZ images saved to Photos can enter the viewer or its filmstrip',()=>{
  for(const key of ['home','chat']){
    const s={...desk,key};
    for(const crops of [{}, {home:saved.home}, {chat:saved.chat}, saved]){
      const html=viewer(s,{mode:'view',crops});
      if(!crops[key]){
        assert.equal(html,'');
        continue;
      }
      assert.match(html,/class="q7-paper"/);
      assert(html.includes(saved[key].time));
      for(const k of ['home','chat']){
        assert.equal(html.includes('data-q7="'+k+'"'),!!crops[k]);
        assert.equal(html.includes(cropImage(k)),!!crops[k]);
      }
      assert.doesNotMatch(html,/提取文档|粘贴|裁剪|剪贴板|纸箱堆|纸质海报|验房/);
      for(const action of ['more','read','edit','share'])assert(html.includes('data-q7="'+action+'"'));
    }
  }
});
test('edit opens the crop tools directly and photo info uses the actual save time',()=>{
  const s={...desk,key:'home'};
  const html=viewer(s,{mode:'document',crops:saved});
  assert.match(html,/data-q7="select"/);
  assert.match(html,/data-q7="paste"/);
  assert.doesNotMatch(html+menuHTML(s,'options',saved),/提取文档|曝光|原图/);
  assert.match(menuHTML(s,'info',saved),/20:12.*CodeZ/);
});
test('a single source or a full overlay fails even after rotation',()=>{
  for(const k of ['home','chat']){
    assert.equal(canRead(k,[]),false);
    for(const src of ['home','chat'])for(const r of [0,1,2,3]){
      assert.equal(canRead(k,[crop(src,-4,-4,33,33,r)]),false);
    }
  }
});
test('either source works with the right rotation and eight valid seams',()=>{
  const seams=[];
  for(let x=0;x<=25;x++){
    const one=canRead('home',[crop('chat',-4,x,33,29-x,3,x,-4)]);
    const two=canRead('chat',[crop('home',-4,-4,x+4,33,1,-4,-4)]);
    assert.equal(one,two);
    if(one)seams.push(x);
  }
  assert.deepEqual(seams,[10,11,12,13,14,15,16,17]);
});
test('a tight crop and several small patches work, layer order matters',()=>{
  const a=crop('home',0,10,10,8,1,7,0),b=crop('home',0,18,10,7,1,0,0);
  assert.equal(canRead('chat',[a]),false);
  assert.equal(canRead('chat',[a,b]),true);
  assert.equal(canRead('chat',[crop('home',0,10,10,15,1,0,0)]),true);
  const extra=crop('chat',0,2,3,6);
  assert.equal(canRead('chat',[a,b,extra]),false);
  assert.equal(canRead('chat',[a,extra,b]),true);
});
test('a near miss stays wrong and only sub-module drift snaps',()=>{
  for(const [base,p] of [['home',right],['chat',left]]){
    assert.equal(canRead(base,[p]),true);
    for(const r of [0,1,2,3].filter(r=>r!==p.r))assert.equal(canRead(base,[{...p,r}]),false);
    for(const shift of [-1,1])assert.equal(canRead(base,[{...p,a:p.a+shift}]),false);
    const temp={...p},[dx,dy]=p.k==='chat'?[-1,0]:[0,1];
    move(temp,p.a+dx,p.b+dy,true,base);assert.equal(canRead(base,[temp]),false);
    move(temp,p.a+.78*dx,p.b+.78*dy,true,base);assert.equal(canRead(base,[temp]),true);
    assert.deepEqual(dims(p),[p.h,p.w]);
    assert(sticker(p).includes('rotate('+p.r*90+')'));
  }
});
test('dragging crop handles constrains the rectangle to the document',()=>{
  const initial={x:-4,y:-4,w:33,h:33};
  assert.deepEqual(resize(initial,'lt',-30,-22),initial);
  const small=resize(initial,'rb',-35,-35);
  assert.deepEqual(small,{x:-4,y:-4,w:2,h:2});
  assert.deepEqual(resize(small,'',70,70),{x:27,y:27,w:2,h:2});
});
test('offline QR print and corrected images retain both sensor orientations',()=>{
  assert.equal(modules.length,25);
  for(const line of modules)assert.match(line,/^[01]{25}$/);
  assert.equal(new URL(url).hostname,'studio7.example');
  for(const name of ['home','chat']){
    const svg=poster(name);
    assert.match(svg,/原七号摄影棚/);
    assert.doesNotMatch(svg,/<image |<script |href=/);
    assert.equal(svg.includes('translate(360 0) rotate(90)'),name==='chat');
    assert.equal(fragment(name).includes('rotate(90 12.5 12.5)'),name==='chat');
  }
});
