// Easing and tweening. Curves follow the animation guidance: strong ease-out for
// entrances, strong ease-in-out for on-screen movement, never ease-in on UI.
export type Ease = (t: number) => number;

function bezier(x1: number, y1: number, x2: number, y2: number): Ease {
  // Newton-Raphson on x(t), then evaluate y(t).
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const sx = (t: number) => ((ax * t + bx) * t + cx) * t;
  const sy = (t: number) => ((ay * t + by) * t + cy) * t;
  const dx = (t: number) => (3 * ax * t + 2 * bx) * t + cx;
  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 6; i++) {
      const err = sx(t) - x;
      if (Math.abs(err) < 1e-4) break;
      const d = dx(t);
      if (Math.abs(d) < 1e-6) break;
      t -= err / d;
    }
    return sy(Math.min(1, Math.max(0, t)));
  };
}

export const ease = {
  linear: (t: number) => t,
  out: bezier(0.23, 1, 0.32, 1),          // strong ease-out (UI entrances)
  inOut: bezier(0.77, 0, 0.175, 1),       // strong ease-in-out (movement on screen)
  drawer: bezier(0.32, 0.72, 0, 1),       // iOS sheet curve
  outBack: (t: number) => { const c = 1.6; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); },
  fall: (t: number) => t * t,             // gravity: accelerating fall (physical, not UI)
};

export const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// Critically-damped-ish spring for things that should feel alive and stay interruptible.
export class Spring {
  v = 0;
  constructor(public x: number, public target = x, public stiffness = 520, public damping = 32) {}
  step(dt: number): number {
    const steps = Math.max(1, Math.ceil(dt / 0.008));
    const h = dt / steps;
    for (let i = 0; i < steps; i++) {
      const a = -this.stiffness * (this.x - this.target) - this.damping * this.v;
      this.v += a * h; this.x += this.v * h;
    }
    return this.x;
  }
  get settled() { return Math.abs(this.x - this.target) < 0.05 && Math.abs(this.v) < 0.5; }
  snap(v: number) { this.x = this.target = v; this.v = 0; }
}

// A tiny timeline: tweens keyed by owner so re-triggering retargets instead of stacking.
export interface Tween { t: number; dur: number; delay: number; ease: Ease; update: (k: number) => void; done?: () => void; }

export class Tweens {
  private list: Tween[] = [];
  add(dur: number, update: (k: number) => void, opts: { delay?: number; ease?: Ease; done?: () => void } = {}): Tween {
    const tw: Tween = { t: 0, dur: Math.max(1, dur), delay: opts.delay ?? 0, ease: opts.ease ?? ease.out, update, done: opts.done };
    this.list.push(tw);
    if (tw.delay <= 0) update(0);
    return tw;
  }
  wait(ms: number, done: () => void) { return this.add(ms, () => {}, { ease: ease.linear, done }); }
  cancel(tw?: Tween) { if (tw) this.list = this.list.filter(x => x !== tw); }
  clear() { this.list = []; }
  get busy() { return this.list.length > 0; }
  step(ms: number) {
    const cur = this.list;
    for (const tw of cur) {
      if (tw.delay > 0) { tw.delay -= ms; if (tw.delay > 0) continue; tw.t = -tw.delay; tw.delay = 0; }
      else tw.t += ms;
      const k = Math.min(1, tw.t / tw.dur);
      tw.update(tw.ease(k));
    }
    const finished = cur.filter(tw => tw.delay <= 0 && tw.t >= tw.dur);
    if (finished.length) {
      this.list = this.list.filter(tw => !finished.includes(tw));
      for (const tw of finished) tw.done?.();
    }
  }
}
