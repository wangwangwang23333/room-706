import test from 'node:test';
import assert from 'node:assert/strict';
import {recordings,saveRange,recordedAt} from '../src/story/recordings.js';
import {TIME} from '../src/story/events.js';
import {recordStart} from '../src/story/footage.js';
import {asksAboutNextDoor,replyFor} from '../src/apps/replies.js';

test('video in Photos keeps its timestamp when the camera changes tabs',()=>{
  const s=saveRange({},'alert','yesterday','03:01',1.1);
  const clip=recordings(s)[0];
  assert.equal(recordedAt(clip),'今天 '+TIME.alarm+':00');
  Object.assign(s,{monitor:'live',day:'today',minute:'17:21'});
  assert.deepEqual(recordings(s)[0],clip);
  Object.assign(s,saveRange(s,'replay','yesterday',TIME.archive,37.5));
  assert.equal(recordings(s)[1].start,recordStart);
  assert.equal(recordings(s)[1].id,'archive');
  assert.equal(recordedAt(recordings(s)[1]),'昨天 21:01:28');
});
test('saving the passing headlights never counts as the audience footage',()=>{
  const s=saveRange({},'replay','yesterday',TIME.reflected,37);
  assert(!s.savedClip);
  assert.equal(recordedAt(recordings(s)[0]),'昨天 20:54:31');
  Object.assign(s,saveRange(s,'replay','yesterday',TIME.archive,37));
  assert.deepEqual(recordings(s).map(recordedAt),['昨天 21:01:28','昨天 20:54:31']);
});
test('distinct saved ranges survive alongside clips from old saves',()=>{
  const s={otherClip:{day:'yesterday',minute:'22:22',playhead:59}};
  Object.assign(s,saveRange(s,'replay','today','18:00',1));
  Object.assign(s,saveRange(s,'replay','today','18:00',1));
  assert.deepEqual(recordings(s).map(recordedAt),['昨天 22:22:48','今天 18:00:00']);
  assert(!s.savedAlert&&!s.savedClip);
});
test('ordinary texts get replies without starting the scripted thread',()=>{
  for(const text of ['大家好','有人在吗？','我住 706']){
    assert(!asksAboutNextDoor(text));
    for(const id of ['chat','neighbor','property'])assert(replyFor(id,text,null,{},[]).text);
  }
  assert(asksAboutNextDoor('我住 706，有人知道隔壁住了谁吗？'));
  assert(asksAboutNextDoor('请问 706B 在哪？'));
});
