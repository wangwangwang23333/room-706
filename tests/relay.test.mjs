import test from 'node:test';
import assert from 'node:assert/strict';
import { neighbor, newTake, stepTake } from '../src/puzzles/relay/rules.js';

function replay(cols, steps) {
  let take = newTake(cols);
  return Array.from({length: steps}, () => (take = stepTake(take)));
}

test('相邻格不会跨行，也不会越过静物去找下一个人', () => {
  assert.equal(neighbor(2, 2), null);
  assert.equal(neighbor(3, 4), null);
  assert.equal(neighbor(8, 5), null);
  assert.equal(neighbor(4, 4), null);
  assert.equal(neighbor(8, 6), 3);
  assert.equal(neighbor(8, 7), 2);
});

for (const [cols, path] of [[2,[2]], [3,[2,3]], [4,[2,3]], [5,[2,3,8]], [8,[2,3]]]) {
  test(cols + ' 列无人接应时，最后一个人重复动作，其他人待机', () => {
    const takes = replay(cols, 50);
    assert.deepEqual(takes.slice(0, path.length).map(t=>t.at), path);
    for (const t of takes.slice(path.length)) {
      assert.deepEqual(t.seen, path);
      assert.equal(t.at, path.at(-1));
      assert.ok(!t.dark && !t.raised && !t.complete);
    }
  });
}

test('六列会回到第 3 格，三人反复接力，灯光与帘子不变', () => {
  const takes = replay(6, 301);
  assert.equal(takes[0].at, 2);
  for (const [i,t] of takes.slice(1).entries()) {
    assert.equal(t.at, [3,9,8][i%3]);
    assert.ok(!t.dark && !t.raised && !t.complete);
  }
  assert.deepEqual(takes.at(-1).seen, [2,3,9,8]);
});

test('七列按实际动作先关灯、再升帘，到摄影师按快门才拍到空座', () => {
  const takes = replay(7, 6);
  assert.deepEqual(takes.map(t=>t.at), [2,3,10,16,9,8]);
  takes.forEach((t,i) => {
    assert.equal(t.dark, i >= 2);
    assert.equal(t.raised, i >= 3);
    assert.equal(t.complete, i === 5);
  });
  assert.equal(neighbor(takes.at(-1).at, 7), takes[0].at);
  assert.equal(stepTake(takes.at(-1)), takes.at(-1));
});

test('只有一个排布能完成合拍，换列或重播不保留上次的布光', () => {
  const widths = [2,3,4,5,6,7,8];
  assert.deepEqual(widths.filter(n=>replay(n, 100).at(-1).complete), [7]);
  for(const n of widths) {
    const next = stepTake(newTake(n));
    assert.deepEqual(next.seen, [2]);
    assert.ok(!next.dark && !next.raised && !next.complete);
  }
  assert.equal(newTake().cols, 4);
  for(const n of [1, 2.5, 9]) assert.throws(()=>newTake(n), RangeError);
});
