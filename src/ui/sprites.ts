// Sprites: gem bodies come from the locked gem sheet. The special marks are engraved
// glyphs drawn on top (ink, matching the locked arrows), and threats get a dark
// toothed rim. Spell and familiar art load from the art batches when present.
import { ctx } from '../engine/display';
import { C, img, makeCanvas, hex } from '../engine/gfx';
import { Mark, isThreat } from '../game/types';
import { SPELLS } from '../game/content';

const GLYPHS: Partial<Record<Mark, string[]>> = {
  needleH: ['.........', '..#...#..', '.##...##.', '#########', '.##...##.', '..#...#..', '.........'],
  needleV: ['...#...', '..###..', '.#####.', '...#...', '...#...', '...#...', '.#####.', '..###..', '...#...'],
  kiln: ['..#####..', '.#.....#.', '#..###..#', '#..#.#..#', '#..###..#', '.#.....#.', '..#####..'],
  moth: ['#.......#', '##.....##', '###.#.###', '.#######.', '..#####..', '.##.#.##.', '.#..#..#.'],
  bell: ['...#...', '..###..', '.#####.', '.#####.', '#######', '...#...'],
  dye: ['#.......#', '##.....##', '.#.....#.', '.#######.', '..#####..', '....#....'],
  quill: ['...#...', '..###..', '.##.##.', '.#...#.', '.#.#.#.', '..###..', '...#...', '...#...'],
  leaf: ['....###', '..#####', '.######', '.#####.', '#####..', '.#.....', '#......'],
  pearl: ['..#..', '..#..', '.###.', '#####', '#####', '.###.'],
  wild: ['.###.....', '#...#....', '#..####..', '#..#.#.#.', '.###.#.#.', '...#...#.', '....###..'],
  knot: ['#.....#', '##...##', '.##.##.', '..###..', '.##.##.', '##...##', '#.....#'],
  briar: ['#..#..#', '##.#.##', '#######', '.#####.'],
  snuff: ['#######', '.#####.', '.#####.', '..###..', '...#...'],
  press: ['#######', '#.#.#.#', '#######', '#######'],
};

export const gemBase: HTMLCanvasElement[] = [];
const gemMask: Uint8Array[] = [];
export const gemCenter: [number, number][] = [];
const cache = new Map<string, HTMLCanvasElement>();
export let spellAtlas: { img: HTMLImageElement; rects: Record<string, { x: number; y: number; w: number; h: number }> } | null = null;
const extraAtlases: { img: HTMLImageElement; rects: Record<string, { x: number; y: number; w: number; h: number }> }[] = [];
export let familiarAtlas: { img: HTMLImageElement; order: string[] } | null = null;
let concept: HTMLImageElement | null = null;
let logo: { img: HTMLImageElement; shine: HTMLCanvasElement } | null = null;
export function logoImage() { return logo; }

const FALLBACK_ART: Record<string, [number, number]> = { hue: [74, 235], lure: [130, 241], broom: [18, 241] };

export async function loadSprites() {
  const sheet = await img('/assets/gems_sheet.png');
  concept = await img('/assets/concept.png').catch(() => null);
  for (let c = 0; c < 5; c++) {
    const [cv, x] = makeCanvas(24, 24);
    x.drawImage(sheet, 0, c * 24, 24, 24, 0, 0, 24, 24);
    gemBase.push(cv);
    const d = x.getImageData(0, 0, 24, 24).data;
    const m = new Uint8Array(24 * 24);
    let sx = 0, sy = 0, n = 0;
    for (let i = 0; i < 24 * 24; i++) if (d[i * 4 + 3] > 0) { m[i] = 1; sx += i % 24; sy += Math.floor(i / 24); n++; }
    gemMask.push(m);
    gemCenter.push([Math.round(sx / n), Math.round(sy / n)]);
  }
  try {
    const im = await img('/assets/logo.png');
    const [sh, sx] = makeCanvas(im.width, im.height);
    sx.drawImage(im, 0, 0); sx.globalCompositeOperation = 'source-in'; sx.fillStyle = '#FFF3D4'; sx.fillRect(0, 0, im.width, im.height);
    logo = { img: im, shine: sh };
  } catch { logo = null; }
  try {
    const meta = await (await fetch('/assets/spells.json')).json();
    const im = await img('/assets/spells.png');
    spellAtlas = { img: im, rects: meta.rects };
  } catch { spellAtlas = null; }
  for (const name of ['spells2', 'spells3']) {
    try {
      const meta = await (await fetch(`/assets/${name}.json`)).json();
      extraAtlases.push({ img: await img(`/assets/${name}.png`), rects: meta.rects });
    } catch { /* not painted yet */ }
  }
  try {
    const meta = await (await fetch('/assets/familiars.json')).json();
    const im = await img('/assets/familiars.png');
    familiarAtlas = { img: im, order: meta.order };
  } catch { familiarAtlas = null; }
}

function stamp(x: CanvasRenderingContext2D, rows: string[], ox: number, oy: number, color: string) {
  x.fillStyle = color;
  rows.forEach((row, r) => { for (let c = 0; c < row.length; c++) if (row[c] === '#') x.fillRect(ox + c, oy + r, 1, 1); });
}

// A gem sprite with its mark (cached). n = threat counter pips.
export function gemSprite(color: number, mark: Mark, n = 0, highContrast = false): HTMLCanvasElement {
  const key = `${color}|${mark}|${n}|${highContrast}`;
  let cv = cache.get(key);
  if (cv) return cv;
  const [c, x] = makeCanvas(24, 24);
  const mask = gemMask[color];
  if (isThreat(mark)) {
    // dark toothed rim: dilate the silhouette by one pixel, add corner teeth
    const ring = new Uint8Array(24 * 24);
    for (let y = 0; y < 24; y++) for (let xx = 0; xx < 24; xx++) {
      if (mask[y * 24 + xx]) continue;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const X = xx + dx, Y = y + dy;
        if (X >= 0 && X < 24 && Y >= 0 && Y < 24 && mask[Y * 24 + X]) { ring[y * 24 + xx] = 1; break; }
      }
    }
    x.fillStyle = C.bar;
    for (let i = 0; i < 24 * 24; i++) if (ring[i]) x.fillRect(i % 24, Math.floor(i / 24), 1, 1);
    x.fillStyle = C.blood;
    for (const [tx, ty] of [[0, 0], [22, 0], [0, 22], [22, 22]]) x.fillRect(tx, ty, 2, 2);
  }
  x.drawImage(gemBase[color], 0, 0);
  if (isThreat(mark)) {
    // darken the body: knock the gem back so threats read as hostile
    x.globalCompositeOperation = 'source-atop';
    x.fillStyle = 'rgba(16,14,24,0.38)';
    x.fillRect(0, 0, 24, 24);
    x.globalCompositeOperation = 'source-over';
  }
  if (mark === 'briar') {
    // glass shell: a pale lattice over the body
    x.globalCompositeOperation = 'source-atop';
    x.fillStyle = C.pale;
    for (let y = 2; y < 22; y++) for (let xx = 2; xx < 22; xx++) if ((xx + y) % 4 === 0 && (xx - y + 40) % 8 < 1) x.fillRect(xx, y, 1, 1);
    for (let y = 2; y < 22; y += 4) for (let xx = (y % 8 === 2 ? 2 : 4); xx < 22; xx += 4) x.fillRect(xx, y, 1, 1);
    x.globalCompositeOperation = 'source-over';
  }
  const g = GLYPHS[mark];
  if (g) {
    const [cx, cy] = gemCenter[color];
    const w = g[0].length, h = g.length;
    const ox = cx - Math.floor(w / 2), oy = cy - Math.floor(h / 2) + (mark === 'briar' ? -6 : 0);
    // pale backing so ink reads on dark bodies
    const back = isThreat(mark) ? C.red : C.white;
    const ink = C.bar;
    const t: string[] = g;
    // halo
    x.fillStyle = back;
    t.forEach((row, r) => { for (let cc = 0; cc < row.length; cc++) if (row[cc] === '#') {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const rr = r + dy, c2 = cc + dx;
        if (!(t[rr] && t[rr][c2] === '#')) { if (mask[(oy + rr) * 24 + ox + c2]) { x.globalAlpha = highContrast ? 0.9 : 0.45; x.fillRect(ox + c2, oy + rr, 1, 1); } }
      }
    } });
    x.globalAlpha = 1;
    stamp(x, t, ox, oy, mark === 'leaf' ? C.goldDk : ink);
    if (mark === 'leaf') stamp(x, ['....#..', '...#...', '..#....'], ox, oy + 1, C.goldLt);
  }
  if ((mark === 'snuff' || mark === 'press') && n > 0) {
    for (let i = 0; i < n; i++) { x.fillStyle = C.bar; x.fillRect(6 + i * 4, 0, 3, 3); x.fillStyle = C.ember; x.fillRect(7 + i * 4, 1, 1, 1); }
  }
  if (highContrast) {
    // extra ink outline around the silhouette for readability
    x.globalCompositeOperation = 'destination-over';
    x.fillStyle = C.white;
    for (let i = 0; i < 24 * 24; i++) if (mask[i]) { const xx = i % 24, y = Math.floor(i / 24); if (xx === 0 || y === 0) continue; }
    x.globalCompositeOperation = 'source-over';
  }
  cache.set(key, c);
  return c;
}

// White silhouette of a gem (for hit flashes)
const flashCache: HTMLCanvasElement[] = [];
export function gemFlash(color: number): HTMLCanvasElement {
  if (flashCache[color]) return flashCache[color];
  const [c, x] = makeCanvas(24, 24);
  x.drawImage(gemBase[color], 0, 0);
  x.globalCompositeOperation = 'source-in';
  x.fillStyle = C.white; x.fillRect(0, 0, 24, 24);
  flashCache[color] = c;
  return c;
}

export function drawGem(color: number, mark: Mark, n: number, x: number, y: number, scale = 1) {
  const s = gemSprite(color, mark, n);
  if (scale === 1) ctx.drawImage(s, Math.round(x), Math.round(y));
  else {
    const w = Math.max(1, Math.round(24 * scale));
    ctx.drawImage(s, Math.round(x + 12 - w / 2), Math.round(y + 12 - w / 2), w, w);
  }
}

// ---------------- spell art ----------------
const SCHOOL_BG = ['#752E33', '#895723', '#264C42', '#315155', '#583C63'];
const iconCache = new Map<string, HTMLCanvasElement>();
export function spellArt(id: string): HTMLCanvasElement | HTMLImageElement {
  if (iconCache.has(id)) return iconCache.get(id)!;
  const [c, x] = makeCanvas(32, 32);
  const r = spellAtlas?.rects[id];
  const extra = extraAtlases.find(a => a.rects[id]);
  if (spellAtlas && r) {
    x.drawImage(spellAtlas.img, r.x, r.y, r.w, r.h, 0, 0, 32, 32);
  } else if (extra) {
    const r2 = extra.rects[id];
    x.drawImage(extra.img, r2.x, r2.y, r2.w, r2.h, 0, 0, 32, 32);
  } else if (concept && FALLBACK_ART[id]) {
    const [sx, sy] = FALLBACK_ART[id];
    x.drawImage(concept, sx, sy, 32, 32, 0, 0, 32, 32);
  } else {
    // code-drawn sigil until the painted art lands: school field + the spell's footprint
    const def = SPELLS.find(s => s.id === id)!;
    x.fillStyle = SCHOOL_BG[def.school]; x.fillRect(0, 0, 32, 32);
    x.fillStyle = 'rgba(0,0,0,0.25)';
    for (let i = 0; i < 32; i += 4) x.fillRect(i, 0, 1, 32);
    const [rr, gg, bb] = hex(['#F7864D', '#FFCC38', '#9DD39D', '#C4DDDF', '#E4B9D6'][def.school]);
    x.fillStyle = `rgb(${rr},${gg},${bb})`;
    footprintOn(x, def.foot, 16, 16, 3);
  }
  iconCache.set(id, c);
  return c;
}

export function footprintOn(x: CanvasRenderingContext2D, kind: string, cx: number, cy: number, s: number) {
  const dot = (dx: number, dy: number) => x.fillRect(cx + dx * s - Math.floor(s / 2), cy + dy * s - Math.floor(s / 2), s - 1 || 1, s - 1 || 1);
  switch (kind) {
    case 'row': for (let i = -3; i <= 3; i++) dot(i, 0); break;
    case 'col': for (let i = -3; i <= 3; i++) dot(0, i); break;
    case 'plus': for (let i = -2; i <= 2; i++) { dot(i, 0); dot(0, i); } break;
    case 'cross3': dot(0, -1); dot(0, 0); dot(0, 1); break;
    case 'ray': for (let i = 0; i <= 3; i++) dot(i, 0); break;
    case 'all': for (let i = -2; i <= 2; i += 2) for (let j = -2; j <= 2; j += 2) dot(i, j); break;
    case 'block': for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) dot(i, j); break;
    case 'arc': dot(-2, 1); dot(-1, -1); dot(1, -1); dot(2, 1); break;
    case 'pair': dot(-1, 0); dot(1, 0); break;
    case 'swap': dot(-1, 1); dot(1, -1); break;
    case 'up': dot(0, 0); dot(0, -1); break;
    default: dot(0, 0);
  }
}

export function familiarSprite(id: string, frame: number): { img: CanvasImageSource; sx: number; sy: number } | null {
  if (!familiarAtlas) return null;
  const i = familiarAtlas.order.indexOf(id);
  if (i < 0) return null;
  return { img: familiarAtlas.img, sx: i * 24, sy: (frame % 2) * 24 };
}
