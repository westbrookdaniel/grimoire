// The game draws to a low-resolution canvas (one art pixel = one canvas pixel) and is
// presented two ways:
//  - 'fit'   (default): fills the screen at any scale. To keep pixels crisp at
//            non-integer scales we upscale nearest-neighbour to the next whole multiple,
//            then smooth-downscale ("sharp bilinear").
//  - 'pixel': whole-number scaling only, in device pixels.
// The 180x320 play column is centred; the low-res canvas is as large as the window so
// the background fills every edge.
import { settings } from './store';

export const COL_W = 180;
export const COL_H = 320;

const screen = document.getElementById('screen') as HTMLCanvasElement;
const sctx = screen.getContext('2d', { alpha: false })!;
export const low = document.createElement('canvas');
export const ctx = low.getContext('2d')!;
const mid = document.createElement('canvas');
const mctx = mid.getContext('2d')!;

export const view = {
  W: COL_W, H: COL_H,
  scale: 1,            // CSS px per logical px
  dpr: 1,
  x0: 0,               // left edge of the 180-wide column
  safe: { t: 0, b: 0, l: 0, r: 0 },   // safe-area insets in logical px
  mode: 'fit' as 'fit' | 'pixel',
  k: 1,                // device px per logical px (pixel mode)
};

function readSafe() {
  const el = document.getElementById('safe')!;
  const cs = getComputedStyle(el);
  return { t: parseFloat(cs.paddingTop) || 0, b: parseFloat(cs.paddingBottom) || 0, l: parseFloat(cs.paddingLeft) || 0, r: parseFloat(cs.paddingRight) || 0 };
}

// The canvas covers the large viewport (under browser chrome). Anything the browser
// draws over the bottom (Safari's toolbar) is added to the bottom safe inset.
function viewportSize(): { vw: number; vh: number; hiddenBottom: number } {
  const r = screen.getBoundingClientRect();
  const vw = Math.max(1, r.width || window.innerWidth);
  const vh = Math.max(1, r.height || window.innerHeight);
  const vv = window.visualViewport;
  const visibleBottom = vv ? vv.offsetTop + vv.height : window.innerHeight;
  return { vw, vh, hiddenBottom: Math.max(0, vh - visibleBottom) };
}

export function resize() {
  const { vw, vh, hiddenBottom } = viewportSize();
  const dpr = Math.min(window.devicePixelRatio || 1, 3);
  view.dpr = dpr;
  view.mode = settings.scaling;
  const safe = readSafe();
  safe.b = Math.max(safe.b, hiddenBottom);
  if (view.mode === 'pixel') {
    const k = Math.max(1, Math.floor(Math.min((vw * dpr) / COL_W, (vh * dpr) / COL_H)));
    view.k = k;
    view.scale = k / dpr;
    view.W = Math.ceil((vw * dpr) / k);
    view.H = Math.ceil((vh * dpr) / k);
  } else {
    // fit: the column touches the window's limiting edge
    const s = Math.min(vw / COL_W, vh / COL_H);
    view.scale = s;
    view.W = Math.ceil(vw / s);
    view.H = Math.ceil(vh / s);
    view.k = Math.max(1, Math.ceil(s * dpr));
  }
  view.x0 = Math.floor((view.W - COL_W) / 2);
  view.safe = { t: Math.ceil(safe.t / view.scale), b: Math.ceil(safe.b / view.scale), l: Math.ceil(safe.l / view.scale), r: Math.ceil(safe.r / view.scale) };
  low.width = view.W; low.height = view.H;
  ctx.imageSmoothingEnabled = false;
  screen.width = Math.round(vw * dpr); screen.height = Math.round(vh * dpr);
  if (view.mode === 'fit') { mid.width = view.W * view.k; mid.height = view.H * view.k; }
}

export function present() {
  if (view.mode === 'pixel') {
    sctx.imageSmoothingEnabled = false;
    sctx.drawImage(low, 0, 0, view.W * view.k, view.H * view.k);
    return;
  }
  const target = view.scale * view.dpr;
  // At 4+ device pixels per art pixel, uneven pixel widths are invisible but blur is
  // not, so draw nearest-neighbour straight to the screen. Below that, sharp-bilinear.
  if (target >= 4 || Math.abs(target - Math.round(target)) < 0.01) {
    sctx.imageSmoothingEnabled = false;
    sctx.drawImage(low, 0, 0, view.W * target, view.H * target);
    return;
  }
  mctx.imageSmoothingEnabled = false;
  mctx.drawImage(low, 0, 0, mid.width, mid.height);
  sctx.imageSmoothingEnabled = true;
  sctx.imageSmoothingQuality = 'high';
  sctx.drawImage(mid, 0, 0, view.W * target, view.H * target);
}

// CSS client coords -> logical canvas coords
export function toLogical(cx: number, cy: number): [number, number] {
  return [cx / view.scale, cy / view.scale];
}

export const screenCanvas = screen;
