// Drawing primitives on the low-res canvas: palette, rects, pixel text (Monogram,
// thresholded to hard pixels), outlines, diamonds.
import { ctx } from './display';

export const C = {
  ink: '#0C0E1C', bar: '#100E18', r1: '#101324', r2: '#191E34', r3: '#232B47', r4: '#293451', r5: '#303E59',
  r6: '#3E5574', dim: '#507593', mist: '#78AACA', pale: '#C4DDDF',
  text: '#F3DFBC', white: '#FFF3D4', gold: '#FFCC38', goldLt: '#FFD969', goldDk: '#BD792B', amber: '#ECAF37',
  ember: '#F7864D', red: '#DB5438', redDk: '#AE392F', blood: '#752E33',
  teal: '#8AB5A9', jade: '#57A581', jadeDk: '#39795D', violet: '#AD77B4', violetDk: '#80568A', pink: '#E4B9D6',
  frost: '#78AACA', bronze: '#907052', bronzeDk: '#66523E', parch: '#EBC69A', parchLt: '#F3DFBC', mint: '#9DD39D',
};

export const hex = (h: string): [number, number, number] => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];

export function rect(x: number, y: number, w: number, h: number, c: string) {
  ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}
export function frame(x: number, y: number, w: number, h: number, c: string) {
  rect(x, y, w, 1, c); rect(x, y + h - 1, w, 1, c); rect(x, y, 1, h, c); rect(x + w - 1, y, 1, h, c);
}
export function diamond(cx: number, cy: number, r: number, fill: string, edge: string | null = C.ink, shine = true) {
  cx = Math.round(cx); cy = Math.round(cy);
  if (edge) for (let dy = -r - 1; dy <= r + 1; dy++) { const w = r + 1 - Math.abs(dy); if (w >= 0) rect(cx - w, cy + dy, w * 2 + 1, 1, edge); }
  for (let dy = -r; dy <= r; dy++) { const w = r - Math.abs(dy); rect(cx - w, cy + dy, w * 2 + 1, 1, fill); }
  if (shine && r >= 2) rect(cx - Math.max(0, r - 2), cy - 1, 1, 1, C.white);
}
export function line(x0: number, y0: number, x1: number, y1: number, c: string, step = 1) {
  x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
  for (let i = 0; i <= n; i += step) rect(x0 + ((x1 - x0) * i) / Math.max(1, n), y0 + ((y1 - y0) * i) / Math.max(1, n), 1, 1, c);
}

// ---------------- pixel text ----------------
// Monogram's native size is 16px: caps are 7px tall with a 6px advance. We render the
// ASCII set once, threshold it to hard pixels, and keep one tinted atlas per colour.
const SLOT = 8, FIRST = 32, LAST = 126;
let baseAtlas: HTMLCanvasElement | null = null;
const tinted = new Map<string, HTMLCanvasElement>();
export const CHAR_W = 6;

export async function loadFont(url: string) {
  const face = new FontFace('monogram', `url(${url})`);
  await face.load();
  (document.fonts as unknown as { add(f: FontFace): void }).add(face);
  const n = LAST - FIRST + 1;
  const c = document.createElement('canvas'); c.width = n * SLOT; c.height = 16;
  const x = c.getContext('2d', { willReadFrequently: true })!;
  x.font = '16px monogram'; x.fillStyle = '#fff'; x.textBaseline = 'alphabetic';
  for (let i = 0; i < n; i++) x.fillText(String.fromCharCode(FIRST + i), i * SLOT, 11);
  const d = x.getImageData(0, 0, c.width, 16);
  for (let i = 0; i < d.data.length; i += 4) {
    const on = d.data[i + 3] > 110;
    d.data[i] = d.data[i + 1] = d.data[i + 2] = 255; d.data[i + 3] = on ? 255 : 0;
  }
  x.putImageData(d, 0, 0);
  baseAtlas = c;
}

function atlas(color: string): HTMLCanvasElement {
  let a = tinted.get(color);
  if (a) return a;
  a = document.createElement('canvas'); a.width = baseAtlas!.width; a.height = 16;
  const x = a.getContext('2d')!;
  x.drawImage(baseAtlas!, 0, 0);
  x.globalCompositeOperation = 'source-in';
  x.fillStyle = color; x.fillRect(0, 0, a.width, 16);
  tinted.set(color, a);
  return a;
}

export const textWidth = (s: string) => Math.max(0, s.length * CHAR_W - 1);

function raw(s: string, x: number, y: number, color: string) {
  const a = atlas(color);
  for (let i = 0; i < s.length; i++) {
    let code = s.charCodeAt(i);
    if (code < FIRST || code > LAST) code = 63;
    if (code === 32) continue;
    ctx.drawImage(a, (code - FIRST) * SLOT, 0, SLOT, 16, x + i * CHAR_W, y - 4, SLOT, 16);
  }
}

export type Align = 'l' | 'c' | 'r';
// y is the cap top. outline draws a 1px ink ring (all HUD text sits on the pattern).
export function text(s: string, x: number, y: number, color = C.text, align: Align = 'l', outline = true, outlineColor = C.ink): number {
  if (!baseAtlas) return 0;
  const w = textWidth(s);
  let ox = align === 'c' ? Math.round(x - w / 2) : align === 'r' ? Math.round(x - w) : Math.round(x);
  const oy = Math.round(y);
  if (outline) {
    for (const [dx, dy] of OUT) raw(s, ox + dx, oy + dy, outlineColor);
  }
  raw(s, ox, oy, color);
  return w;
}
const OUT = [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, 1], [-1, 1], [1, -1]];

// word-wrap to a pixel width
export function wrap(s: string, maxW: number): string[] {
  const maxChars = Math.max(1, Math.floor((maxW + 1) / CHAR_W));
  const out: string[] = [];
  for (const para of s.split('\n')) {
    let cur = '';
    for (const w of para.split(' ')) {
      if (!cur) cur = w;
      else if ((cur + ' ' + w).length <= maxChars) cur += ' ' + w;
      else { out.push(cur); cur = w; }
    }
    out.push(cur);
  }
  return out;
}

export function compact(n: number): string {
  if (n < 100000) return n.toLocaleString('en-US');
  if (n < 1e6) return (n / 1000).toFixed(n < 1e5 ? 1 : 0) + 'k';
  if (n < 1e9) return (n / 1e6).toFixed(2).replace(/\.?0+$/, '') + 'm';
  return (n / 1e9).toFixed(2).replace(/\.?0+$/, '') + 'b';
}

export function withAlpha(a: number, fn: () => void) {
  if (a <= 0) return;
  const prev = ctx.globalAlpha;
  ctx.globalAlpha = prev * Math.min(1, a);
  fn();
  ctx.globalAlpha = prev;
}

export function img(src: string): Promise<HTMLImageElement> {
  return new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
}

export function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d')!; x.imageSmoothingEnabled = false;
  return [c, x];
}
