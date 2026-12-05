// Shared visual effects: the scrolling geometric background (with shockwave pulses),
// pixel particles, floating text, screen shake and hit-stop.
import { ctx, view } from '../engine/display';
import { C, rect, text, makeCanvas, hex, withAlpha } from '../engine/gfx';
import { settings, reducedMotion } from '../engine/store';
import { PLACES, PlaceDef } from '../game/content';

// ---------------- background ----------------
const TILE = 24;
function shade(m: number, x: number, y: number): number {
  const dx = Math.abs(x - 12), dy = Math.abs(y - 12);
  switch (m) {
    case 1: { // rings and corner arcs
      const d = Math.hypot(x - 12 + 0.5, y - 12 + 0.5);
      const dc = Math.min(Math.hypot(x + 0.5, y + 0.5), Math.hypot(24 - x - 0.5, y + 0.5), Math.hypot(x + 0.5, 24 - y - 0.5), Math.hypot(24 - x - 0.5, 24 - y - 0.5));
      if (Math.abs(d - 7) < 0.55) return 3;
      if (Math.abs(dc - 7) < 0.55) return 2;
      if (dx + dy <= 1) return 3;
      return 1;
    }
    case 2: { // chevrons and studs
      if ((x + Math.abs(y - 12)) % 12 === 0) return 2;
      if (dx <= 1 && dy <= 1 && (dx + dy) % 2 === 0) return 3;
      if (y === 0 && x % 6 === 3) return 3;
      return 1;
    }
    case 3: { // nested diamonds
      const s = dx + dy;
      if (s === 11) return 2;
      if (s === 6) return 3;
      if (s === 0) return 3;
      if ((x === 0 || y === 0) && (x + y) % 4 === 2) return 2;
      return 1;
    }
    default: { // star lattice
      const a = (x + y) % TILE, b = (x - y + TILE * 4) % TILE;
      if (a === 0 || b === 0) return 2;
      if (Math.max(dx, dy) === 6 && Math.min(dx, dy) <= 2) return 3;
      if (dx + dy === 7 && Math.min(dx, dy) >= 2) return 3;
      if (dx + dy <= 1) return 3;
      return 1;
    }
  }
}

const patCache = new Map<string, HTMLCanvasElement>();
function pattern(motif: number, shades: string[]): HTMLCanvasElement {
  const key = motif + shades.join();
  let p = patCache.get(key);
  if (p) return p;
  const [c, x] = makeCanvas(TILE, TILE);
  const d = x.createImageData(TILE, TILE), cols = shades.map(hex);
  for (let yy = 0; yy < TILE; yy++) for (let xx = 0; xx < TILE; xx++) {
    const [r, g, b] = cols[shade(motif, xx, yy)];
    d.data.set([r, g, b, 255], (yy * TILE + xx) * 4);
  }
  x.putImageData(d, 0, 0);
  patCache.set(key, c);
  return c;
}

function brighter(h: string, k: number): string {
  const [r, g, b] = hex(h);
  const f = (v: number) => Math.min(255, Math.round(v + (255 - v) * k));
  return `#${[f(r), f(g), f(b)].map(v => v.toString(16).padStart(2, '0')).join('')}`;
}

let bgTime = 0;
let pulses: { x: number; y: number; t: number; strength: number }[] = [];
export let currentPlace: PlaceDef = PLACES[0];
export function setPlace(p: PlaceDef) {
  currentPlace = p;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', p.ramp[1]);
  document.documentElement.style.background = p.ramp[1];
  document.body.style.background = p.ramp[1];
}

export function tilePattern(): HTMLCanvasElement { return pattern(currentPlace.motif, currentPlace.ramp); }

export function bgPulse(x: number, y: number, strength = 1) {
  if (reducedMotion() || settings.flashes === 'reduced') return;
  pulses.push({ x, y, t: 0, strength });
}

export function drawBackground(dt: number, dim = 0) {
  if (settings.bgMotion && !reducedMotion()) bgTime += dt;
  const place = currentPlace;
  const shades = dim ? place.dim : place.ramp;
  const p = pattern(place.motif, shades);
  const off = Math.floor(bgTime / 90) % TILE;
  const W = view.W, H = view.H;
  for (let y = -TILE; y < H + TILE; y += TILE) for (let x = -TILE; x < W + TILE; x += TILE) ctx.drawImage(p, x + off, y + off);
  // shockwave pulses: a band of brighter tiles sweeping outward
  if (pulses.length) {
    const bright = pattern(place.motif, [shades[1], brighter(shades[1], 0.06), brighter(shades[2], 0.12), brighter(shades[3], 0.3)]);
    for (const pu of pulses) {
      pu.t += dt;
      const R = pu.t * 0.32, band = 30;
      for (let y = -TILE; y < H + TILE; y += TILE) for (let x = -TILE; x < W + TILE; x += TILE) {
        const tx = x + off + 12, ty = y + off + 12;
        const d = Math.abs(tx - pu.x) + Math.abs(ty - pu.y);
        if (d < R && d > R - band * pu.strength) ctx.drawImage(bright, x + off, y + off);
      }
    }
    pulses = pulses.filter(p2 => p2.t < 1400);
  }
}

// ---------------- particles ----------------
interface Particle { x: number; y: number; vx: number; vy: number; life: number; max: number; color: string; size: number; g: number; kind: 'chip' | 'spark' | 'ring' }
let parts: Particle[] = [];
export function burst(x: number, y: number, color: string, n: number, speed = 1, kind: Particle['kind'] = 'chip') {
  const lim = reducedMotion() ? Math.ceil(n / 3) : n;
  for (let i = 0; i < lim; i++) {
    const a = Math.random() * Math.PI * 2, s = (0.4 + Math.random()) * speed;
    parts.push({ x, y, vx: Math.cos(a) * s * 60, vy: Math.sin(a) * s * 60 - 30 * speed, life: 0, max: 280 + Math.random() * 320, color, size: kind === 'chip' ? (Math.random() < 0.4 ? 2 : 1) : 1, g: kind === 'spark' ? 60 : 340, kind });
  }
  if (parts.length > 600) parts.splice(0, parts.length - 600);
}
export function sparkLine(x0: number, y0: number, x1: number, y1: number, color: string, n: number) {
  for (let i = 0; i < n; i++) {
    const t = Math.random();
    parts.push({ x: x0 + (x1 - x0) * t, y: y0 + (y1 - y0) * t, vx: (Math.random() - 0.5) * 40, vy: (Math.random() - 0.7) * 50, life: 0, max: 200 + Math.random() * 260, color, size: 1, g: 120, kind: 'spark' });
  }
}
export function drawParticles(dt: number, ox = 0, oy = 0) {
  const s = dt / 1000;
  for (const p of parts) {
    p.life += dt; p.vy += p.g * s; p.x += p.vx * s; p.y += p.vy * s;
    p.vx *= 0.985;
    const k = p.life / p.max;
    const col = k > 0.7 && p.kind === 'spark' ? C.dim : p.color;
    rect(p.x + ox, p.y + oy, p.size, p.size, col);
  }
  parts = parts.filter(p => p.life < p.max);
}
export function clearParticles() { parts = []; pulses = []; floats = []; }

// ---------------- floating text ----------------
interface Float { x: number; y: number; s: string; color: string; t: number; max: number; rise: number; delay: number }
let floats: Float[] = [];
export function floatText(x: number, y: number, s: string, color: string, opts: { max?: number; rise?: number; delay?: number } = {}) {
  floats.push({ x, y, s, color, t: 0, max: opts.max ?? 800, rise: opts.rise ?? 14, delay: opts.delay ?? 0 });
}
export function drawFloats(dt: number, ox = 0, oy = 0) {
  for (const f of floats) {
    if (f.delay > 0) { f.delay -= dt; continue; }
    f.t += dt;
    const k = f.t / f.max;
    const e = 1 - Math.pow(1 - Math.min(1, k * 1.6), 3);
    const a = k < 0.75 ? 1 : 1 - (k - 0.75) / 0.25;
    // keep text inside the play column
    const half = (f.s.length * 6 - 1) / 2;
    const fx = Math.max(view.x0 + 3 + half, Math.min(view.x0 + 177 - half, f.x));
    withAlpha(a, () => text(f.s, fx + ox, f.y + oy - e * f.rise, f.color, 'c'));
  }
  floats = floats.filter(f => f.t < f.max);
}

// ---------------- shake + hit-stop ----------------
let shakeT = 0, shakeAmp = 0;
export function shake(amp: number, ms = 180) {
  if (settings.shake === 'off' || reducedMotion()) return;
  const a = settings.shake === 'low' ? Math.ceil(amp / 2) : amp;
  if (a >= shakeAmp || shakeT <= 0) { shakeAmp = a; shakeT = ms; }
}
export function shakeOffset(dt: number): [number, number] {
  if (shakeT <= 0) return [0, 0];
  shakeT -= dt;
  const a = Math.max(0, Math.round(shakeAmp * Math.min(1, shakeT / 120)));
  if (a === 0) return [0, 0];
  return [Math.round((Math.random() * 2 - 1) * a), Math.round((Math.random() * 2 - 1) * a)];
}
let stopT = 0;
export function hitStop(ms: number) { if (!reducedMotion()) stopT = Math.max(stopT, ms); }
export function consumeHitStop(dt: number): number {
  if (stopT <= 0) return dt;
  stopT -= dt;
  return stopT > 0 ? 0 : -stopT;
}

// screen flash (reduced setting tones it down)
let flashT = 0, flashColor = C.white, flashMax = 1;
export function flash(color: string, ms = 90) {
  if (settings.flashes === 'reduced' || reducedMotion()) return;
  flashT = ms; flashMax = ms; flashColor = color;
}
export function drawFlash(dt: number) {
  if (flashT <= 0) return;
  flashT -= dt;
  withAlpha(0.22 * Math.max(0, flashT / flashMax), () => rect(0, 0, view.W, view.H, flashColor));
}
