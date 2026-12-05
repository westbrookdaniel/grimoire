// Scene stack with transitions. Screens swap behind a diamond wipe built from the
// background pattern's own 24 px grid; overlays (options, pause) stack on top and dim
// what's behind them.
import { ctx, view } from '../engine/display';
import { C, rect, withAlpha } from '../engine/gfx';
import { Action, InputSink } from '../engine/input';
import { reducedMotion } from '../engine/store';
import { ease } from '../engine/ease';
import { currentPlace } from '../ui/fx';
import { sfx } from '../engine/audio';

export abstract class Scene implements InputSink {
  overlay = false;
  t = 0;                 // ms since enter
  enter(): void {}
  leave(): void {}
  abstract update(dt: number): void;
  abstract draw(dt: number): void;
  pointerDown?(x: number, y: number): void;
  pointerMove?(x: number, y: number, down: boolean): void;
  pointerUp?(x: number, y: number): void;
  pointerCancel?(): void;
  action?(a: Action, repeat: boolean): void;
}

type Wipe = { t: number; dur: number; next: Scene; switched: boolean; style: 'diamond' | 'fade'; ox: number; oy: number };

class Director {
  stack: Scene[] = [];
  wipe: Wipe | null = null;

  get top(): Scene | null { return this.stack[this.stack.length - 1] ?? null; }
  get base(): Scene | null { return this.stack[0] ?? null; }

  set(s: Scene, origin?: [number, number]) {
    if (!this.base) { this.stack = [s]; s.t = 0; s.enter(); return; }
    if (this.wipe) { this.wipe.next = s; return; }
    sfx.whoosh();
    this.wipe = { t: 0, dur: reducedMotion() ? 360 : 480, next: s, switched: false, style: reducedMotion() ? 'fade' : 'diamond', ox: origin?.[0] ?? view.W / 2, oy: origin?.[1] ?? view.H / 2 };
  }
  push(s: Scene) { this.stack.push(s); s.t = 0; s.enter(); }
  pop() { const s = this.stack.pop(); s?.leave(); }
  popTo(s: Scene) { while (this.top && this.top !== s) this.pop(); }

  // input goes to the top scene, but not during the covering half of a wipe
  get sink(): InputSink | null { return this.wipe && !this.wipe.switched ? null : this.top; }

  frame(dt: number) {
    for (const s of this.stack) { s.t += dt; }
    for (const s of this.stack) s.update(dt);
    // draw base, then overlays
    for (const s of this.stack) s.draw(dt);
    if (this.wipe) this.drawWipe(dt);
  }

  private drawWipe(dt: number) {
    const w = this.wipe!;
    w.t += dt;
    const half = w.dur / 2;
    if (!w.switched && w.t >= half) {
      w.switched = true;
      for (const s of this.stack) s.leave();
      this.stack = [w.next]; w.next.t = 0; w.next.enter();
    }
    const k = w.t < half ? w.t / half : 1 - (w.t - half) / half;   // 0 -> 1 -> 0 coverage
    // the diamond curve already covers everything by k = 0.72; running past that left
    // the screen frozen fully covered for ~200 ms mid-wipe. Stop there instead.
    const kd = k * 0.72;
    if (w.style === 'fade') {
      withAlpha(ease.out(Math.min(1, k)), () => rect(0, 0, view.W, view.H, C.ink));
    } else {
      // diamonds grow tile by tile, delayed by distance from the origin. Each radius is
      // pre-rendered once, so a frame is one drawImage per tile.
      const T = 24, maxD = view.W + view.H;
      const stamps = diamondStamps(currentPlace.ramp[0], currentPlace.ramp[3]);
      for (let y = -T; y < view.H + T; y += T) for (let x = -T; x < view.W + T; x += T) {
        const cx = x + 12, cy = y + 12;
        const d = (Math.abs(cx - w.ox) + Math.abs(cy - w.oy)) / maxD;
        const local = Math.min(1, Math.max(0, (kd * 1.55 - d * 0.55)));
        const r = Math.round(ease.out(local) * 18);
        if (r <= 0) continue;
        ctx.drawImage(stamps[r], cx - 18, cy - 18);
      }
    }
    if (w.t >= w.dur) this.wipe = null;
  }
}

export const director = new Director();

let stampKey = '';
let stampCache: HTMLCanvasElement[] = [];
function diamondStamps(ink: string, edge: string): HTMLCanvasElement[] {
  const key = ink + edge;
  if (key === stampKey) return stampCache;
  stampKey = key;
  stampCache = [];
  for (let r = 0; r <= 18; r++) {
    const c = document.createElement('canvas'); c.width = c.height = 37;
    const x = c.getContext('2d')!;
    x.fillStyle = ink;
    for (let dy = -r; dy <= r; dy++) { const ww = r - Math.abs(dy); x.fillRect(18 - ww, 18 + dy, ww * 2 + 1, 1); }
    if (r < 17) { x.fillStyle = edge; for (let dy = -r; dy <= r; dy++) { const ww = r - Math.abs(dy); x.fillRect(18 - ww, 18 + dy, 1, 1); x.fillRect(18 + ww, 18 + dy, 1, 1); } }
    stampCache.push(c);
  }
  return stampCache;
}
