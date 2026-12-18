import test from 'node:test';
import assert from 'node:assert/strict';
import {navigation} from '../src/core/navigation.js';

test('notifications open the right conversation with a real back path',()=>{
  const n=navigation();
  n.visit('property','lock');
  assert.equal(n.back('property'),'messages');
  assert.equal(n.back('messages'),'home');
  n.visit('group-photo','lock');
  assert.equal(n.back('group-photo'),'history');
  assert.equal(n.back('history'),'group');
  assert.equal(n.back('group'),'chat');
});
test('the desktop preserves different apps, including after reload',()=>{
  const n=navigation();
  n.visit('form','property');n.visit('home','form');n.launch('photos');n.visit('qr','photos');
  n.visit('home','qr');
  const restored=navigation(JSON.parse(JSON.stringify(n.data)));
  assert.equal(restored.launch('messages'),'form');
  assert.equal(restored.back('form'),'property');
  assert.equal(restored.launch('photos'),'qr');
  assert.deepEqual(restored.data.recent,['photos','messages']);
  assert.equal(restored.launch('messages',true),'messages');
});
test('cross-app links return once, never bouncing between two apps',()=>{
  const n=navigation();
  n.visit('chat','messages');n.visit('directory','chat');n.visit('ticket','directory');
  assert.equal(n.back('ticket'),'directory');
  assert.equal(n.back('directory'),'chat');
  assert.equal(n.back('chat'),'messages');
  assert.equal(n.launch('ticket'),'directory');
});
test('entering another conversation replaces the previous thread',()=>{
  const n=navigation();
  n.visit('sheet','chat');n.visit('neighbor','sheet');
  assert.equal(n.back('neighbor'),'messages');
  n.visit('review','lock');
  assert.equal(n.back('review'),'ticket');
  assert.equal(n.back('ticket'),'directory');
});
