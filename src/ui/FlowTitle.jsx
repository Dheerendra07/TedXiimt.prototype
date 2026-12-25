import React, { useEffect, useRef } from 'react';
import { buzz } from '../app/store';
import { navigate } from '../app/nav';

const ROWS = [['B', 'r', 'e', 'a', 'k', ' ', 't', 'h', 'e'], ['F', 'l', 'dot', 'w']];

/**
 * The headline is a small physics toy. The red dot is the "o" in Flow: pull it out and the
 * letters lose their balance, throw it and it knocks into them, tap it and it opens your pass.
 */
const FlowTitle = () => {
  const stage = useRef(null);
  const dotRef = useRef(null);
  const letterRefs = useRef([]);

  useEffect(() => {
    const root = stage.current;
    const dotEl = dotRef.current;
    const nodes = letterRefs.current.filter(Boolean);
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let letters = [];
    let home = { x: 0, y: 0, r: 0 };
    let bounds = null;
    let frame = 0;
    let last = 0;
    let freeTime = 0;
    let lastHit = 0;
    let slow = 0;
    const dot = { x: 0, y: 0, vx: 0, vy: 0, mode: 'home' };
    const pointer = { id: null, dx: 0, dy: 0, startX: 0, startY: 0, time: 0, moved: false, trail: [] };

    const centre = (el, frameBox) => {
      // offset* ignores transforms, so this stays right while letters are moving.
      let x = el.offsetLeft;
      let y = el.offsetTop;
      let parent = el.offsetParent;
      while (parent && parent !== root) { x += parent.offsetLeft; y += parent.offsetTop; parent = parent.offsetParent; }
      return { x: x + el.offsetWidth / 2, y: y + el.offsetHeight / 2, w: el.offsetWidth, h: el.offsetHeight, frameBox };
    };

    const measure = () => {
      const box = root.getBoundingClientRect();
      const d = centre(dotEl);
      home = { x: d.x, y: d.y, r: d.w / 2 };
      letters = nodes.map((el, i) => {
        const c = centre(el);
        const rest = Math.hypot(c.x - home.x, c.y - home.y);
        const reach = Math.min(home.r + Math.min(c.w, c.h) * 0.42, rest * 0.98);
        return { el, ...c, reach, ox: letters[i]?.ox || 0, oy: letters[i]?.oy || 0, or: letters[i]?.or || 0, vx: 0, vy: 0, vr: 0, last: el.dataset.letter === 'w', near: el.dataset.letter === 'l' };
      });
      bounds = { left: -box.left + home.r, right: window.innerWidth - box.left - home.r, top: -home.r * 0.6, bottom: box.height + home.r * 1.4 };
    };

    const paint = () => {
      const speed = Math.min(Math.hypot(dot.vx, dot.vy) / 9000, 0.14);
      const angle = Math.atan2(dot.vy, dot.vx);
      const lift = dot.mode === 'drag' ? 1.06 : 1;
      dotEl.style.transform = `translate3d(${dot.x}px,${dot.y}px,0) rotate(${angle}rad) scale(${lift * (1 + speed)},${lift * (1 - speed)}) rotate(${-angle}rad)`;
      letters.forEach((l) => { l.el.style.transform = `translate3d(${l.ox}px,${l.oy}px,0) rotate(${l.or}deg)`; });
    };

    const step = (dt) => {
      if (dot.mode === 'free') {
        freeTime += dt;
        dot.x += dot.vx * dt;
        dot.y += dot.vy * dt;
        const drag = Math.exp(-1.5 * dt);
        dot.vx *= drag;
        dot.vy *= drag;
        const ax = home.x + dot.x;
        const ay = home.y + dot.y;
        if (ax < bounds.left || ax > bounds.right) { dot.vx *= -0.72; dot.x = Math.min(Math.max(ax, bounds.left), bounds.right) - home.x; }
        if (ay < bounds.top || ay > bounds.bottom) { dot.vy *= -0.72; dot.y = Math.min(Math.max(ay, bounds.top), bounds.bottom) - home.y; }
        if (freeTime > 1.15 || Math.hypot(dot.vx, dot.vy) < 140) dot.mode = 'home';
      } else if (dot.mode === 'home') {
        dot.vx += (-dot.x * 150 - dot.vx * 15) * dt;
        dot.vy += (-dot.y * 150 - dot.vy * 15) * dt;
        dot.x += dot.vx * dt;
        dot.y += dot.vy * dt;
      }
      const gone = Math.min(Math.hypot(dot.x, dot.y) / (home.r * 2.2), 1);
      letters.forEach((l) => {
        // With the O missing, W tips into the gap and L leans after it.
        const tx = l.last ? -home.r * 0.34 * gone : 0;
        const ty = l.last ? home.r * 0.07 * gone : 0;
        const tr = l.last ? -13 * gone : l.near ? 6 * gone : 0;
        l.vx += ((tx - l.ox) * 190 - l.vx * 13) * dt;
        l.vy += ((ty - l.oy) * 190 - l.vy * 13) * dt;
        l.vr += ((tr - l.or) * 170 - l.vr * 11) * dt;
        const nx = l.x + l.ox - (home.x + dot.x);
        const ny = l.y + l.oy - (home.y + dot.y);
        const d = Math.hypot(nx, ny) || 1;
        const reach = l.reach * (0.96 + 0.04 * gone);
        if (d < reach && gone > 0.02) {
          const push = (reach - d) / reach;
          l.vx += (nx / d) * push * 9000 * dt;
          l.vy += (ny / d) * push * 9000 * dt;
          l.vr += ((nx * dot.vy - ny * dot.vx) / d) * push * 1.1 * dt + (nx > 0 ? 1 : -1) * push * 700 * dt;
          if (dot.mode === 'free') { dot.vx -= (nx / d) * push * 2600 * dt; dot.vy -= (ny / d) * push * 2600 * dt; }
          const now = performance.now();
          if (push > 0.12 && now - lastHit > 120) { lastHit = now; if (dot.mode !== 'home') buzz(6); }
        }
        l.ox += l.vx * dt;
        l.oy += l.vy * dt;
        l.or += l.vr * dt;
      });
    };

    const quiet = () => dot.mode === 'home' && Math.hypot(dot.x, dot.y, dot.vx, dot.vy) < 0.4
      && letters.every((l) => Math.abs(l.ox) + Math.abs(l.oy) + Math.abs(l.or) + Math.abs(l.vx) + Math.abs(l.vy) + Math.abs(l.vr) < 0.8);

    const loop = (now) => {
      const gap = now - last;
      const elapsed = Math.min(gap / 1000, 0.032);
      last = now;
      step(elapsed / 2);
      step(elapsed / 2);
      // A tab that barely gets frames would crawl home, so after a few long gaps it lands at once.
      slow = gap > 400 ? slow + 1 : 0;
      if (quiet() || (slow > 2 && dot.mode === 'home')) {
        Object.assign(dot, { x: 0, y: 0, vx: 0, vy: 0 });
        letters.forEach((l) => Object.assign(l, { ox: 0, oy: 0, or: 0, vx: 0, vy: 0, vr: 0 }));
        paint();
        frame = 0;
        return;
      }
      paint();
      frame = requestAnimationFrame(loop);
    };
    const wake = () => { if (!frame) { last = performance.now(); frame = requestAnimationFrame(loop); } };

    const down = (event) => {
      if (event.button) return;
      measure();
      dotEl.setPointerCapture(event.pointerId);
      Object.assign(pointer, { id: event.pointerId, startX: event.clientX, startY: event.clientY, dx: event.clientX - dot.x, dy: event.clientY - dot.y, moved: false, trail: [] });
      if (calm) return;
      dot.mode = 'drag';
      dot.vx = 0;
      dot.vy = 0;
      wake();
    };
    const move = (event) => {
      if (event.pointerId !== pointer.id) return;
      if (Math.hypot(event.clientX - pointer.startX, event.clientY - pointer.startY) > 6) pointer.moved = true;
      if (calm) return;
      const x = event.clientX - pointer.dx;
      const y = event.clientY - pointer.dy;
      pointer.trail = [...pointer.trail.filter((p) => event.timeStamp - p.t < 90), { x, y, t: event.timeStamp }];
      const first = pointer.trail[0];
      const dt = (event.timeStamp - first.t) / 1000;
      if (dt > 0.008) { dot.vx = (x - first.x) / dt; dot.vy = (y - first.y) / dt; }
      dot.x = x;
      dot.y = y;
    };
    const up = (event) => {
      if (event.pointerId !== pointer.id) return;
      pointer.id = null;
      if (calm) return;
      const stale = !pointer.trail.length || event.timeStamp - pointer.trail.at(-1).t > 80;
      const speed = stale ? 0 : Math.hypot(dot.vx, dot.vy);
      if (stale) { dot.vx = 0; dot.vy = 0; }
      if (speed > 3600) { dot.vx *= 3600 / speed; dot.vy *= 3600 / speed; }
      freeTime = 0;
      dot.mode = speed > 420 ? 'free' : 'home';
      buzz(pointer.moved ? 12 : 4);
      wake();
    };
    const click = (event) => {
      event.preventDefault();
      event.stopPropagation();
      if (!pointer.moved) navigate('/pass', { from: dotEl });
      pointer.moved = false;
    };

    measure();
    root.dataset.ready = 'true';
    if (!calm) {
      // Opening move: the dot drops in from above and shoulders its way into the word.
      dot.y = -Math.max(home.y + home.r * 2, 320);
      dot.x = home.r * 0.9;
      paint();
      wake();
    }
    const resize = new ResizeObserver(measure);
    resize.observe(root);
    dotEl.addEventListener('pointerdown', down);
    dotEl.addEventListener('pointermove', move);
    dotEl.addEventListener('pointerup', up);
    dotEl.addEventListener('pointercancel', up);
    dotEl.addEventListener('click', click);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      dotEl.removeEventListener('pointerdown', down);
      dotEl.removeEventListener('pointermove', move);
      dotEl.removeEventListener('pointerup', up);
      dotEl.removeEventListener('pointercancel', up);
      dotEl.removeEventListener('click', click);
    };
  }, []);

  let index = -1;
  return (
    <div className="flow" ref={stage}>
      <h1 className="sr-only">Break the Flow</h1>
      {ROWS.map((row, r) => (
        <div className={`flow-row flow-row-${r}`} key={row.join('')}>
          {row.map((letter, i) => {
            if (letter === 'dot') {
              return <a key="dot" ref={dotRef} href="/pass" draggable={false} className="flow-dot" aria-label="Open your pass" />;
            }
            if (letter === ' ') return <span key="space" className="flow-space" aria-hidden="true" />;
            index += 1;
            const at = index;
            return <span key={`${letter}${i}`} aria-hidden="true" data-letter={letter} className="flow-letter" ref={(el) => { letterRefs.current[at] = el; }}>{letter}</span>;
          })}
        </div>
      ))}
    </div>
  );
};

export default FlowTitle;
