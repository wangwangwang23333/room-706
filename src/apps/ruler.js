const dayEnd = 86399.9;
const two = number => String(number).padStart(2, '0');
function clock(t, seconds = true) {
  const h = Math.floor(t / 3600), m = Math.floor(t / 60) % 60;
  return two(h) + ':' + two(m) + (seconds ? ':' + two(Math.floor(t) % 60) : '');
}

// Times are absolute within the selected day. The caller owns playback and
// storage. Only a user gesture emits a seek or commits a new position.
export function mountRuler(root, {onSeek, onCommit}) {
  const frame = document.createElement('section');
  frame.className = 'sd-ruler';
  frame.innerHTML = `
    <div class="sd-ruler-head">
      <span class="sd-ruler-key">连续录像</span>
      <time class="sd-ruler-time"></time>
      <div class="sd-ruler-scale" role="group" aria-label="刻度单位">
        <button type="button" data-scale="minute" aria-label="分钟刻度">分</button>
        <button type="button" data-scale="second" aria-label="秒钟刻度">秒</button>
      </div>
    </div>
    <div class="sd-ruler-track" data-action="seek" role="slider" tabindex="0"
      aria-label="回放时间" aria-orientation="horizontal" aria-valuemin="0">
      <canvas aria-hidden="true"></canvas><i aria-hidden="true"></i>
    </div>`;
  root.replaceChildren(frame);
  const track = frame.querySelector('.sd-ruler-track');
  const readout = frame.querySelector('time');
  const buttons = frame.querySelectorAll('button');
  const canvas = frame.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const events = new AbortController();
  const listen = (target, type, fn) => target.addEventListener(type, fn, {signal: events.signal});
  let position = 0, limit = dayEnd, unit = 1, gesture = null;
  const clamp = t => Math.min(limit, Math.max(0, t));
  const tenth = t => Math.round(t * 10) / 10;
  // Each major tick is 10 seconds or 10 minutes. Keep labels legible in a
  // narrow camera card, even when the phone is scaled to fit a desktop.
  const span = () => (track.clientWidth < 292 ? 30 : 40) * unit;

  function paint() {
    const text = clock(position);
    if (readout.textContent !== text) {
      readout.textContent = text;
      track.setAttribute('aria-valuetext', text);
    }
    track.setAttribute('aria-valuenow', tenth(position));
    const w = track.clientWidth, h = track.clientHeight;
    if (!w || !h) return;
    const dpr = window.devicePixelRatio || 1;
    if (canvas.width !== Math.round(w * dpr)) canvas.width = Math.round(w * dpr);
    if (canvas.height !== Math.round(h * dpr)) canvas.height = Math.round(h * dpr);
    ctx.setTransform(canvas.width / w, 0, 0, canvas.height / h, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const scale = w / span();
    const x = t => w / 2 + (t - position) * scale;
    const left = Math.max(0, x(0)), right = Math.min(w, x(limit));
    ctx.fillStyle = '#f1f4f8';
    ctx.fillRect(0, 21, w, 14);
    ctx.fillStyle = '#bedbff';
    ctx.fillRect(left, 21, right - left, 14);
    ctx.fillStyle = '#8ebfff';
    ctx.fillRect(left, 21, right - left, 1);
    ctx.font = '11px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    const margin = unit === 1 ? 25 : 16;
    const first = Math.ceil(clamp(position - span() / 2) / unit);
    const last = Math.floor(clamp(position + span() / 2) / unit);
    for (let mark = first; mark <= last; mark++) {
      const px = Math.round(x(mark * unit));
      const major = mark % 10 === 0;
      const height = major ? 13 : mark % 5 ? 5 : 9;
      ctx.fillStyle = major ? '#8194ac' : '#c7d1de';
      ctx.fillRect(px, 21 - height, 1, height);
      if (major && px >= margin && px <= w - margin) {
        ctx.fillStyle = '#65788f';
        ctx.fillText(clock(mark * unit, unit === 1), px, 51);
      }
    }
  }

  function show(seconds, maxSeconds = limit) {
    const max = Number.isFinite(maxSeconds) ? maxSeconds : dayEnd;
    limit = Math.max(0, Math.min(dayEnd, max));
    track.setAttribute('aria-valuemax', limit);
    // A playback frame or an onSeek callback may echo an older position.
    // Freeze the finger's anchor until the gesture has finished.
    position = clamp(gesture || !Number.isFinite(seconds) ? position : seconds);
    paint();
  }
  function zoom(next) {
    unit = next;
    for (const button of buttons) {
      button.setAttribute('aria-pressed', button.dataset.scale === (unit === 1 ? 'second' : 'minute'));
    }
    paint();
  }
  function seek(t, commit = false) {
    const next = clamp(tenth(t));
    position = next;
    paint();
    onSeek(next);
    if (commit) onCommit(next);
  }

  for (const button of buttons) listen(button, 'click', () => {
    if (!gesture) zoom(button.dataset.scale === 'second' ? 1 : 60);
  });
  const pointers = new Map();
  const distance = () => {
    const [a, b] = pointers.values();
    return Math.hypot(a.x - b.x, a.y - b.y);
  };
  listen(track, 'pointerdown', e => {
    if (e.button !== 0 || pointers.size >= 2) return;
    track.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, {x:e.clientX, y:e.clientY});
    if (pointers.size === 2) {
      gesture.pinch = Math.max(1, distance());
      return;
    }
    const box = track.getBoundingClientRect();
    gesture = {x:e.clientX, origin:position, center:box.left + box.width / 2, perPixel:span() / box.width};
    track.classList.add('sd-dragging');
  });
  listen(track, 'pointermove', e => {
    if (!pointers.has(e.pointerId)) return;
    pointers.set(e.pointerId, {x:e.clientX, y:e.clientY});
    if (gesture.pinch) {
      if (pointers.size === 2) {
        const ratio = distance() / gesture.pinch;
        if (ratio > 1.2 && unit !== 1) zoom(1);
        if (ratio < .8 && unit !== 60) zoom(60);
      }
      return;
    }
    const dx = e.clientX - gesture.x;
    if (!gesture.moved && Math.abs(dx) < 3) return;
    gesture.moved = true;
    seek(gesture.origin - dx * gesture.perPixel);
  });
  function release(e) {
    if (!pointers.delete(e.pointerId) || pointers.size) return;
    const g = gesture;
    if (e.type === 'pointerup' && !g.pinch) {
      // Tapping chooses a mark. Dragging slides the tape under the needle.
      const dx = e.clientX - g.x;
      const delta = g.moved || Math.abs(dx) >= 3 ? -dx : e.clientX - g.center;
      seek(g.origin + delta * g.perPixel);
      g.moved = true;
    }
    gesture = null;
    track.classList.remove('sd-dragging');
    if (g.moved) onCommit(position);
  }
  for (const type of ['pointerup','pointercancel','lostpointercapture']) listen(track, type, release);
  listen(track, 'contextmenu', e => e.preventDefault());
  listen(track, 'keydown', e => {
    if (gesture || e.metaKey || e.ctrlKey || e.altKey) return;
    const by = e.shiftKey ? .1 : unit;
    const t = {
      ArrowLeft:position - by, ArrowRight:position + by,
      ArrowDown:position - by, ArrowUp:position + by,
      PageDown:position - 10 * unit, PageUp:position + 10 * unit,
      Home:0, End:limit
    }[e.key];
    if (!Number.isFinite(t)) return;
    e.preventDefault();
    seek(t, true);
  });

  const observer = new ResizeObserver(paint);
  observer.observe(track);
  zoom(1);
  show(0);
  return {
    show,
    destroy() {
      events.abort();
      observer.disconnect();
      pointers.clear();
      gesture = null;
      frame.remove();
    }
  };
}
