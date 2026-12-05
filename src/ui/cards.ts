// Card rendering, Hearthstone-style: in hand a card shows only its art, school gem,
// name ribbon and a footprint icon; the full rules live on the large inspect card.
import { ctx } from '../engine/display';
import { C, rect, text, diamond, wrap, withAlpha } from '../engine/gfx';
import { SPELL, FAMILIAR } from '../game/content';
import { spellArt, footprintOn, familiarSprite } from './sprites';
import { CardInst } from '../game/run';

export const SCHOOL_COL = [C.red, C.gold, C.jade, C.teal, C.violet];
const RARITY_COL: Record<string, string> = { starter: C.r6, common: C.mist, uncommon: C.jade, rare: C.gold };
export const CARD_W = 48, CARD_H = 60;
export const MINI_W = 36, MINI_H = 36;

// Hand card: just the art in a frame coloured by its school. A small gold corner gem
// marks instant cards. Tapping it shows the words.
export function miniCard(card: CardInst, x: number, y: number, opts: { armed?: boolean; dim?: boolean } = {}) {
  const def = SPELL[card.id];
  x = Math.round(x); y = Math.round(y);
  const school = SCHOOL_COL[def.school];
  rect(x + 1, y + MINI_H, MINI_W, 1, C.ink);
  rect(x, y, MINI_W, MINI_H, C.ink);
  rect(x + 1, y + 1, MINI_W - 2, MINI_H - 2, opts.armed ? C.gold : card.up ? C.goldLt : school);
  ctx.drawImage(spellArt(card.id), x + 2, y + 2);
  if (def.target === 'none') diamond(x + MINI_W - 4, y + MINI_H - 4, 2, C.gold);
  if (def.burn) diamond(x + 4, y + 4, 2, C.ember);
  if (opts.dim) withAlpha(0.55, () => rect(x, y, MINI_W, MINI_H, C.ink));
}

export function handCard(card: CardInst, x: number, y: number, opts: { armed?: boolean; nameSpan?: number; nameOff?: number; dim?: boolean } = {}) {
  const def = SPELL[card.id];
  x = Math.round(x); y = Math.round(y);
  const school = SCHOOL_COL[def.school];
  rect(x + 1, y + CARD_H, CARD_W, 1, C.ink);
  rect(x, y, CARD_W, CARD_H, C.ink);
  rect(x + 1, y + 1, CARD_W - 2, CARD_H - 2, opts.armed ? C.gold : school);
  rect(x + 2, y + 2, CARD_W - 4, CARD_H - 4, C.r2);
  rect(x + 7, y + 4, 34, 34, card.up ? C.gold : C.bronze);
  rect(x + 7, y + 37, 34, 1, C.bronzeDk);
  ctx.drawImage(spellArt(card.id), x + 8, y + 5);
  // name ribbon overhangs the frame like a banner
  rect(x - 1, y + 40, CARD_W + 2, 12, C.ink);
  rect(x, y + 41, CARD_W, 10, card.up ? C.goldDk : C.bronzeDk);
  rect(x, y + 41, CARD_W, 1, card.up ? C.gold : C.bronze);
  const span = opts.nameSpan ?? CARD_W, off = opts.nameOff ?? 0;
  const label = def.name + (card.up ? '+' : '');
  text(label, x + off + Math.floor(span / 2), y + 43, opts.armed ? C.white : C.text, 'c', false);
  diamond(x + 4, y + 4, 3, school);
  if (def.burn) { rect(x + CARD_W - 8, y + 2, 5, 5, C.ink); rect(x + CARD_W - 7, y + 3, 3, 3, C.ember); }
  if (opts.dim) withAlpha(0.55, () => rect(x, y, CARD_W, CARD_H, C.ink));
}

export function cardBack(x: number, y: number, pattern: HTMLCanvasElement | null) {
  x = Math.round(x); y = Math.round(y);
  rect(x, y, CARD_W, CARD_H, C.ink); rect(x + 1, y + 1, CARD_W - 2, CARD_H - 2, C.bronze); rect(x + 2, y + 2, CARD_W - 4, CARD_H - 4, C.r3);
  if (pattern) {
    ctx.save(); ctx.beginPath(); ctx.rect(x + 4, y + 4, 40, 52); ctx.clip();
    for (let yy = -6; yy < 60; yy += 24) for (let xx = -12; xx < 48; xx += 24) ctx.drawImage(pattern, x + xx, y + yy);
    ctx.restore();
  }
  for (const [a, b, w, h] of [[4, 4, 40, 1], [4, 55, 40, 1], [4, 4, 1, 52], [43, 4, 1, 52]]) rect(x + a, y + b, w, h, C.goldDk);
  diamond(x + 24, y + 30, 6, C.gold);
}

export const BIG_W = 116, BIG_H = 146;
export function bigCard(card: CardInst, x: number, y: number) {
  const def = SPELL[card.id];
  const W = BIG_W, H = BIG_H, m = x + W / 2;
  x = Math.round(x); y = Math.round(y);
  const school = SCHOOL_COL[def.school];
  rect(x + 2, y + H, W, 2, C.ink);
  rect(x, y, W, H, C.ink);
  rect(x + 1, y + 1, W - 2, H - 2, school);
  rect(x + 2, y + 2, W - 4, H - 4, C.r2);
  rect(x + 4, y + 4, W - 8, H - 8, C.r3); rect(x + 5, y + 5, W - 10, H - 10, C.r2);
  rect(m - 21, y + 10, 42, 42, C.ink); rect(m - 20, y + 11, 40, 40, card.up ? C.gold : C.bronze); rect(m - 19, y + 12, 38, 38, C.bronzeDk);
  rect(m - 17, y + 14, 34, 34, C.ink);
  ctx.drawImage(spellArt(card.id), m - 16, y + 15);
  rect(x - 4, y + 56, W + 8, 14, C.ink);
  rect(x - 3, y + 57, W + 6, 12, card.up ? C.goldDk : C.bronzeDk); rect(x - 3, y + 57, W + 6, 1, card.up ? C.gold : C.bronze); rect(x - 3, y + 68, W + 6, 1, C.ink);
  text(def.full + (card.up ? '+' : ''), m, y + 60, C.white, 'c', false);
  text(`${def.rarity}${def.burn ? ' - burns' : ''}`, m, y + 75, RARITY_COL[def.rarity], 'c', false);
  rect(x + 16, y + 86, W - 32, 1, C.r4);
  const lines = wrap(def.desc + (card.up ? ' +1 Power.' : ''), W - 14);
  lines.slice(0, 5).forEach((l, k) => text(l, m, y + 92 + k * 10, C.text, 'c', false));
  diamond(x + 6, y + 6, 5, school);
}

// Familiar: painted sprite if available, otherwise a sigil in its colour.
export function familiarIcon(id: string, x: number, y: number, t: number, hop = 0) {
  const f = FAMILIAR[id];
  const s = familiarSprite(id, Math.floor(t / 520) % 6 === 0 ? 1 : 0);
  const dy = -Math.round(hop);
  if (s) ctx.drawImage(s.img, s.sx, s.sy, 24, 24, Math.round(x), Math.round(y) + dy, 24, 24);
  else {
    diamond(x + 12, y + 12 + dy, 6, f?.color ?? C.gold);
    rect(x + 10, y + 11 + dy, 1, 1, C.ink); rect(x + 14, y + 11 + dy, 1, 1, C.ink);
  }
}

export function socket(x: number, y: number, size = 26) {
  rect(x, y, size, size, C.ink); rect(x + 1, y + 1, size - 2, size - 2, C.r3); rect(x + 1, y + size - 2, size - 2, 1, C.r2);
}
