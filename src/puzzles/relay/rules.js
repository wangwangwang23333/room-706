// Every print retains its original number and its gestures in both sort orders.
const directions = {
  2: [1, 0], 3: [0, 1], 8: [1, -1],
  9: [-1, 0], 10: [-1, 1], 16: [0, -1]
};
export const people = Object.freeze(Object.keys(directions).map(Number));
export const printOrder = newest => Array.from({length:16},(_,i)=>newest?16-i:i+1);

export function neighbor(print, cols, newest=false) {
  if (!people.includes(print)) return null;
  const [dx, dy] = directions[print];
  const index = newest ? 16-print : print-1;
  const col = index % cols + dx;
  const row = Math.floor(index / cols) + dy;
  if (col < 0 || col >= cols || row < 0) return null;
  const pos = row * cols + col;
  const other = newest ? 16-pos : pos+1;
  return people.includes(other) ? other : null;
}

export function newTake(cols = 4, newest=false) {
  if (!Number.isInteger(cols) || cols < 2 || cols > 8) throw RangeError('相册每行可放 2 至 8 张照片');
  return { cols, newest, at: 0, seen: [], dark: false, raised: false, complete: false };
}

export function stepTake(take) {
  if (take.complete) return take;
  const { cols, newest } = take;
  // A live album starts with the first portrait that has a responding neighbor.
  // When none can connect we keep the first portrait's unanswered gesture.
  const next = n=>neighbor(n,cols,newest);
  const portraits = newest ? [...people].reverse() : people;
  const at = take.at ? (next(take.at) ?? take.at) : (portraits.find(next) ?? portraits[0]);
  const seen = take.seen.includes(at) ? take.seen : [...take.seen, at];
  const dark = take.dark || at === 10;
  const raised = take.raised || at === 16;
  const complete = at === 8 && dark && raised && seen.length === people.length && next(at) === seen[0];
  return { cols, newest, at, seen, dark, raised, complete };
}
