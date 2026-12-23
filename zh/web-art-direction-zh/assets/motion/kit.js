// Shared by the demos in this folder. Copy only what you need; there is nothing to install.
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// A weight on a spring. hz: how quick it is. damp: 1 stops without overshoot, .2 keeps swinging.
class Spring {
  constructor(x = 0, hz = 2, damp = 0.5) { Object.assign(this, { x, v: 0, to: x, hz, damp }); }
  step(dt) {
    const w = 2 * Math.PI * this.hz, n = Math.ceil(dt / 0.008);
    for (let i = 0; i < n; i++) { this.v += ((this.to - this.x) * w * w - this.v * 2 * this.damp * w) * dt / n; this.x += this.v * dt / n; }
    if (calm.matches || (Math.abs(this.to - this.x) < 0.0005 && Math.abs(this.v) < 0.0005)) { this.x = this.to; this.v = 0; }
    return this.x;
  }
  get still() { return this.x === this.to && this.v === 0; }
}

// Calls draw(seconds since last frame, clock) until it returns false. Sleeps off screen and in background tabs.
// Returns wake(), to be called whenever something changes.
function loop(el, draw) {
  let raf = 0, last = 0, seen = true;
  const tick = (now) => {
    const dt = clamp((now - last) / 1000, 0.001, 0.05); last = now;
    raf = seen && !document.hidden && draw(dt, now / 1000) ? requestAnimationFrame(tick) : 0;
  };
  const wake = () => { if (!raf && seen && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(tick); } };
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; wake(); }).observe(el);
  document.addEventListener('visibilitychange', wake);
  return wake;
}

// Reports the pointer as x, y (0–1 inside el) and vx, vy (element widths per second).
function follow(el, onMove, onLeave = () => {}) {
  let p = null;
  el.addEventListener('pointermove', (e) => {
    const r = el.getBoundingClientRect(), q = { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height, t: e.timeStamp };
    const dt = p ? Math.max(8, q.t - p.t) / 1000 : 1;
    onMove({ x: q.x, y: q.y, vx: p ? (q.x - p.x) / dt : 0, vy: p ? (q.y - p.y) / dt : 0, from: p ?? q });
    p = q;
  });
  const out = () => { p = null; onLeave(); };
  el.addEventListener('pointerleave', out); el.addEventListener('pointercancel', out);
}

// Keeps a canvas sharp at its CSS size and calls draw again when it changes.
function fit(cv, onSize) {
  const size = () => {
    const w = cv.clientWidth, h = cv.clientHeight, d = Math.min(devicePixelRatio || 1, 2);
    if (w < 2 || h < 2) return;
    cv.width = w * d; cv.height = h * d; onSize(w, h, d);
  };
  new ResizeObserver(size).observe(cv);
}
