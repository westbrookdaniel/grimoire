// The round: board, hand, HUD.
// Two separate actions:
//  - swipe gems (plain match-3, costs a swap), and
//  - play a card: drag it onto a gem (or tap it, then tap a gem). While you aim, the
//    gems it will touch light up and its rule shows in the bottom row. Instant cards
//    (no target) boost your next swipe.
// You draw one card after every swipe. Every beat from the engine plays out as motion.
import { ctx, view, COL_W } from '../engine/display';
import { C, rect, text, compact, withAlpha, textWidth, diamond, frame, wrap } from '../engine/gfx';
import { Action, pointer, lastDevice, vibrate } from '../engine/input';
import { sfx, setMusicRoot } from '../engine/audio';
import { ease, Spring, Tweens, clamp } from '../engine/ease';
import { settings, reducedMotion, records, saveRecords } from '../engine/store';
import { Rng } from '../engine/rng';
import { Board, Beat, Snap, Fx, Buffs, noBuffs, SwipeResult } from '../game/board';
import { N, CELL, idx, rowOf, colOf, Gem, isThreat, MARK_INFO, isHelper } from '../game/types';
import { SPELL } from '../game/content';
import { Run, CardInst, NodeKind, DISCARDS_PER_ROUND } from '../game/run';
import { drawGem, gemFlash, gemCenter, gemSprite } from '../ui/sprites';
import { miniCard, cardBack, bigCard, familiarIcon, socket, MINI_W, MINI_H, SCHOOL_COL, BIG_W, BIG_H } from '../ui/cards';
import { drawBackground, tilePattern, drawParticles, drawFloats, burst, sparkLine, floatText, shake, shakeOffset, hitStop, drawFlash, bgPulse, setPlace, clearParticles } from '../ui/fx';
import { Scene, director } from './scene';
import { Button, Menu } from '../ui/widgets';
import type { TutorialScript } from './tutorial';

const GEM_COLORS = [C.red, C.gold, C.jade, C.frost, C.violet];
const DECK_W = 20, DECK_H = 28;
const CHARGE_BED = ['#1F2E4C', '#273C5C', '#3A4552', '#55503E', '#6E5A32'];
const CHARGE_RIM = ['#78AACA', '#C4DDDF', '#ECAF37', '#FFCC38', '#FFF3D4'];
const SLOT_STEP = 42;

interface Sprite { id: number; gem: Gem; x: number; y: number; scale: number; flash: number; squash: number; wiggle: number; alpha: number }
interface Slot { card: CardInst | null; x: Spring; y: Spring; lift: Spring; appear: number }
interface Ghost { card: CardInst; x: number; y: number; t: number; tx: number; ty: number; kind: 'cast' | 'discard' }
interface Layout { top: number; boardX: number; boardY: number; handY: number; bottomY: number; deckX: number; slotX: number[] }

export interface PlayOpts { run: Run | null; kind: NodeKind; tutorial?: TutorialScript }

export class PlayScene extends Scene {
  run: Run | null;
  kind: NodeKind;
  board!: Board;
  sprites = new Map<number, Sprite>();
  shown: Snap = [];
  chargeShown: number[] = new Array(N * N).fill(0);
  chargeFlash: number[] = new Array(N * N).fill(0);
  tw = new Tweens();
  L!: Layout;

  // round state
  score = 0; scoreShown = 0; target = 1000;
  swaps = 20; swapsStart = 20; discards = DISCARDS_PER_ROUND;
  drawPile: CardInst[] = []; discard: CardInst[] = []; burned: CardInst[] = [];
  slots: Slot[] = [];
  handSize = 3;
  armed = -1;
  buffs: Buffs = noBuffs();
  rules: string[] = [];
  swipesTaken = 0;
  bestChain = 0;
  phase: 'intro' | 'idle' | 'resolving' | 'won' | 'lost' = 'intro';
  lastAction: 'swipe' | 'cast' = 'swipe';

  // resolution playback
  beats: Beat[] = [];
  beatT = 0; beatDur = 0; cur: Beat | null = null;
  liveInk = 0; livePower = 1; counterT = 0; pendingScore = 0;
  pendingSwipe: { a: number; b: number } | null = null;

  // input
  drag: { cell: number; sx: number; sy: number; dx: number; dy: number; committed: boolean } | null = null;
  selected = -1;
  cursor = 24;
  cardPress: { slot: number; t: number; x: number; y: number; moved: boolean } | null = null;
  aim: { slot: number; x: number; y: number; cell: number } | null = null;
  inspect: { slot: number; t: number; closing: number } | null = null;
  inspectGem: { cell: number; t: number } | null = null;
  menu = new Menu();
  infoMenu = new Menu();
  inspectMenu = new Menu();
  ghosts: Ghost[] = [];
  idleT = 0;
  hint: [number, number] | null = null;
  banner: { title: string; sub: string; t: number; color: string; life?: number } | null = null;
  castNote: { title: string; sub: string; color: string; t: number } | null = null;
  swapPulse = 0; scorePulse = 0; boardFlash = 0; infoT = 0;
  famHop: Record<string, number> = {};
  tutorial: TutorialScript | null;

  constructor(opts: PlayOpts) {
    super();
    this.run = opts.run;
    this.kind = opts.kind;
    this.tutorial = opts.tutorial ?? null;
  }

  // ------------------------------------------------------------------ setup
  enter() {
    clearParticles();
    const run = this.run;
    if (run && !this.tutorial) {
      this.handSize = run.handSize(this.kind);
      setPlace(run.place); setMusicRoot(run.place.music);
    }
    this.layout();
    if (this.tutorial) {
      this.board = new Board(new Rng(4242), this.tutorial.cfg);
      this.tutorial.attach(this);
    } else if (run) {
      this.board = new Board(new Rng(run.roundSeed()), run.boardCfg(this.kind));
      this.board.generate();
      this.target = run.target(this.kind);
      this.swaps = this.swapsStart = run.swapsFor(this.kind);
      this.rules = run.rules(this.kind);
      const rng = new Rng(run.roundSeed() ^ 0x5eed);
      this.drawPile = rng.shuffle(run.d.deck.map(c => ({ ...c })));
    }
    this.slots = [];
    for (let i = 0; i < this.handSize; i++) this.slots.push({ card: null, x: new Spring(this.L.deckX), y: new Spring(this.L.handY), lift: new Spring(0, 0, 700, 34), appear: 0 });
    this.placeSlots(true);
    this.shown = this.board.snap();
    this.chargeShown = this.board.charge.slice();
    this.spawnSprites(true);
    this.buildMenu();
    const isBoss = this.kind === 'boss' && run;
    this.banner = this.tutorial ? null : {
      title: isBoss ? run!.boss.name : this.kind === 'elite' ? 'ELITE WARD' : `ROUND ${run?.d.round ?? 1}`,
      sub: isBoss ? run!.boss.rule : `break ${compact(this.target)} in ${this.swaps} swaps`,
      t: 0, color: isBoss ? C.red : this.kind === 'elite' ? C.ember : C.gold,
    };
    this.tw.wait(reducedMotion() ? 200 : 650, () => { this.dealUp(this.handSize); if (this.phase === 'intro') this.phase = 'idle'; });
  }

  layout() {
    const extra = Math.max(0, view.H - 320 - view.safe.t - view.safe.b);
    const e = Math.min(extra, 170);
    const rest = extra - e;
    const top = view.safe.t + 4 + Math.round(e * 0.14 + rest / 2);
    const boardY = top + 34 + Math.round(e * 0.24);
    const handY = boardY + 168 + 12 + Math.round(e * 0.24);
    const bottomY = handY + MINI_H + 16 + Math.round(e * 0.14);
    const x0 = view.x0;
    const left = settings.leftHanded;
    const n = this.handSize;
    const span = DECK_W + 12 + n * MINI_W + (n - 1) * (SLOT_STEP - MINI_W);
    const start = x0 + Math.round((COL_W - span) / 2);
    const deckX = left ? start + span - DECK_W : start;
    const firstCard = left ? start : start + DECK_W + 12;
    this.L = { top, boardX: x0 + 6, boardY, handY, bottomY, deckX, slotX: [...Array(n).keys()].map(i => firstCard + i * SLOT_STEP) };
  }

  buildMenu() {
    this.menu.clear();
    const { bottomY } = this.L;
    const x0 = view.x0;
    this.menu.add(new Button(x0 + 156, bottomY - 1, 18, 18, '', () => this.pause(), { icon: (x, y) => { rect(x - 1, y, 2, 7, C.text); rect(x + 3, y, 2, 7, C.text); } }));
    const end = this.menu.add(new Button(x0 + 58, bottomY - 1, 64, 18, 'END ROUND', () => this.lose(), { tone: 'danger' }));
    end.visible = false;
  }

  cellXY(cell: number): [number, number] { return [colOf(cell) * CELL, rowOf(cell) * CELL]; }
  cellAt(x: number, y: number): number {
    const c = Math.floor((x - this.L.boardX) / CELL), r = Math.floor((y - this.L.boardY) / CELL);
    return r >= 0 && r < N && c >= 0 && c < N ? idx(r, c) : -1;
  }

  spawnSprites(intro: boolean) {
    this.sprites.clear();
    this.shown.forEach((g, i) => {
      if (!g) return;
      const [x, y] = this.cellXY(i);
      const sp: Sprite = { id: g.id, gem: { ...g }, x, y: intro ? y - 200 - (N - rowOf(i)) * 10 : y, scale: 1, flash: 0, squash: 0, wiggle: 0, alpha: 1 };
      this.sprites.set(g.id, sp);
      if (intro) {
        const delay = colOf(i) * 35 + (N - 1 - rowOf(i)) * 22 + 120;
        this.tw.add(reducedMotion() ? 1 : 420, k => { sp.y = y - (1 - k) * (220 + (N - rowOf(i)) * 8); }, { delay, ease: ease.fall, done: () => { sp.squash = 1; if (colOf(i) === 3 && rowOf(i) === 0) sfx.tick(); } });
      }
    });
  }

  placeSlots(instant = false) {
    this.slots.forEach((s, i) => {
      s.x.target = this.L.slotX[i]; s.y.target = this.L.handY;
      if (instant) { s.x.snap(s.x.target); s.y.snap(s.y.target); }
    });
  }

  // fill up to `max` empty slots from the deck; cards fly from the deck with a stagger
  dealUp(max = 1, stagger = 70) {
    let k = 0;
    for (const s of this.slots) {
      if (k >= max) break;
      if (s.card) continue;
      if (!this.drawPile.length) { if (!this.discard.length) break; this.drawPile = new Rng((Date.now() ^ this.swipesTaken) & 0xffff).shuffle(this.discard); this.discard = []; }
      const c = this.drawPile.pop()!;
      s.card = c; s.appear = 0;
      s.x.snap(this.L.deckX); s.y.snap(this.L.handY);
      const delay = k++ * stagger;
      this.tw.add(1, () => {}, { delay, done: () => { s.x.target = this.L.slotX[this.slots.indexOf(s)]; s.appear = 1; sfx.draw(); } });
    }
  }

  // ------------------------------------------------------------------ swipes
  validMove(a: number, b: number): boolean {
    const dr = Math.abs(rowOf(b) - rowOf(a)), dc = Math.abs(colOf(b) - colOf(a));
    if (dr + dc === 1) return true;
    if (this.buffs.diag && dr === 1 && dc === 1) return true;
    if (this.buffs.reach && ((dr === 2 && dc === 0) || (dr === 0 && dc === 2))) return true;
    return false;
  }

  trySwipe(a: number, b: number) {
    if (this.phase === 'won' || this.phase === 'lost') return;
    if (this.phase === 'resolving' || this.phase === 'intro') {
      this.pendingSwipe = { a, b };
      floatText(this.L.boardX + colOf(b) * CELL + 12, this.L.boardY + rowOf(b) * CELL + 4, '...', C.mist, { max: 400, rise: 4 });
      return;
    }
    if (this.swaps <= 0) { sfx.error(); floatText(view.x0 + 90, this.L.boardY + 84, 'NO SWAPS LEFT', C.red); return; }
    if (this.tutorial && !this.tutorial.allowSwipe(a, b)) { this.bump(a, b); return; }
    if (!this.validMove(a, b)) { this.bump(a, b); return; }
    const res = this.board.resolveSwipe(a, b, { familiars: this.run?.d.familiars ?? [], rules: this.rules, buffs: this.buffs });
    if (!res.ok) {
      this.bump(a, b);
      if (res.reason === 'knot') floatText(this.L.boardX + colOf(a) * CELL + 12, this.L.boardY + rowOf(a) * CELL, 'KNOTTED', C.red);
      return;
    }
    this.armed = -1;
    // spend the buffs (hush counts down instead)
    const hush = Math.max(0, this.buffs.hush - 1);
    this.buffs = noBuffs(); this.buffs.hush = hush;
    this.swaps--; this.swapPulse = 1;
    this.swipesTaken++;
    this.lastAction = 'swipe';
    if (this.rules.includes('knotwife') && this.swipesTaken % 3 === 0) {
      const extra = this.board.bindRandom(2);
      if (extra) res.beats.push(extra);
    }
    this.play(res);
  }

  // shared: start playing a result's beats
  play(res: SwipeResult) {
    this.idleT = 0; this.hint = null; this.selected = -1;
    this.phase = 'resolving';
    this.liveInk = 0; this.livePower = 1; this.counterT = 0; this.waveNo = 0; this.liveInkFrom = 0;
    this.pendingScore = res.score;
    this.bestChain = Math.max(this.bestChain, res.broken);
    if (this.run) { const st = this.run.d.stats; st.bestSwipe = Math.max(st.bestSwipe, res.score); st.bestChain = Math.max(st.bestChain, res.broken); st.swipes++; }
    if (res.crit) { floatText(view.x0 + 90, this.L.boardY - 8, 'CRIT! x2', C.gold, { max: 1100 }); sfx.crit(); this.hopFamiliar('die'); }
    this.beats = res.beats.slice();
    this.tutorial?.onResolve(this.lastAction);
    this.nextBeat();
  }

  bump(a: number, b: number) {
    sfx.bump();
    const sa = this.spriteAt(a), sb = this.spriteAt(b);
    const [ax, ay] = this.cellXY(a), [bx, by] = this.cellXY(b);
    const dx = Math.sign(bx - ax) * 6, dy = Math.sign(by - ay) * 6;
    for (const [sp, sx, sy, dir] of [[sa, ax, ay, 1], [sb, bx, by, -1]] as const) {
      if (!sp) continue;
      this.tw.add(170, k => { const w = Math.sin(k * Math.PI); sp.x = sx + dx * dir * w; sp.y = sy + dy * dir * w; }, { ease: ease.linear });
    }
    vibrate(15, settings.haptics);
  }

  spriteAt(cell: number): Sprite | undefined { const g = this.shown[cell]; return g ? this.sprites.get(g.id) : undefined; }

  // ------------------------------------------------------------------ cards
  cardOf(slot: number) { return this.slots[slot]?.card ?? null; }
  isInstantSlot(slot: number) { const c = this.cardOf(slot); return !!c && SPELL[c.id].target === 'none'; }

  armSlot(i: number) {
    if (!this.cardOf(i)) return;
    if (this.armed === i) {
      // second tap on an instant card plays it; on a target card it puts it back
      if (this.isInstantSlot(i)) { this.castCard(i, -1); return; }
      this.armed = -1; sfx.tap();
    } else { this.armed = i; this.infoT = 0; sfx.arm(); vibrate(8, settings.haptics); this.buildInfoMenu(); }
    this.tutorial?.onArm(this.armed >= 0 ? this.cardOf(this.armed)!.id : null);
  }

  // play the card in `slot` on `cell` (-1 for instant cards)
  castCard(slot: number, cell: number) {
    const card = this.cardOf(slot);
    if (!card || this.phase === 'won' || this.phase === 'lost') return;
    if (this.phase !== 'idle') { sfx.error(); return; }
    const def = SPELL[card.id];
    if (this.tutorial && !this.tutorial.allowCast(card.id, cell)) { sfx.error(); return; }
    const s = this.slots[slot];
    const sx = this.aim?.slot === slot ? this.aim.x - MINI_W / 2 : s.x.x, sy = this.aim?.slot === slot ? this.aim.y - MINI_H - 40 : s.y.x - s.lift.x;
    const finish = () => {
      s.card = null;
      if (def.burn) this.burned.push(card); else this.discard.push(card);
      this.armed = -1; this.aim = null;
      if (this.run) this.run.d.stats.cards++;
      this.castNote = { title: def.full.toUpperCase() + (card.up ? '+' : ''), sub: def.short, color: SCHOOL_COL[def.school], t: 0 };
      sfx.cast();
    };
    if (def.target === 'none') {
      const b = this.buffs;
      switch (card.id) {
        case 'gild': b.power += 2 + (card.up ? 1 : 0); break;
        case 'stitch': b.diag = true; break;
        case 'reach': b.reach = true; break;
        case 'echo': b.echo = true; break;
        case 'crown': b.crown = true; break;
        case 'hush': b.hush = Math.max(b.hush, 2); break;
        case 'sand': this.swaps += 2; this.swapsStart += 2; this.swapPulse = 1; floatText(view.x0 + 160, this.L.top + 28, '+2 SWAPS', C.gold); break;
      }
      if (card.up && card.id !== 'gild') b.power += 1;
      this.ghosts.push({ card, x: sx, y: sy, t: 0, tx: view.x0 + 90 - MINI_W / 2, ty: this.L.top + 4, kind: 'cast' });
      finish();
      burst(view.x0 + 90, this.L.top + 20, SCHOOL_COL[def.school], 14, 1.2, 'spark');
      this.tutorial?.onCast(card.id);
      return;
    }
    if (cell < 0) return;
    const res = this.board.castSpell(card.id, cell, { familiars: this.run?.d.familiars ?? [], rules: this.rules, bonusPower: card.up ? 1 : 0 });
    if (!res.ok) {
      sfx.error();
      floatText(this.L.boardX + colOf(cell) * CELL + 12, this.L.boardY + rowOf(cell) * CELL, (res.reason ?? 'no effect').toUpperCase(), C.red, { max: 900 });
      return;
    }
    const [gx, gy] = this.cellXY(cell);
    this.ghosts.push({ card, x: sx, y: sy, t: 0, tx: this.L.boardX + gx + 12 - MINI_W / 2, ty: this.L.boardY + gy + 12 - MINI_H / 2, kind: 'cast' });
    finish();
    const [cx, cy] = [this.L.boardX + gx + 12, this.L.boardY + gy + 12];
    burst(cx, cy, SCHOOL_COL[def.school], 12, 1.1, 'spark');
    this.effects.push({ kind: 'ring', t: 0, max: 200, x: cx, y: cy, r: 0, color: SCHOOL_COL[def.school] });
    this.lastAction = 'cast';
    this.tutorial?.onCast(card.id);
    this.play(res);
  }

  openInspect(i: number) {
    if (!this.cardOf(i)) return;
    this.inspect = { slot: i, t: 0, closing: 0 };
    sfx.arm();
    this.inspectMenu.clear();
    const x0 = view.x0;
    const btnY = this.L.boardY + 8 + BIG_H + 10;
    const can = this.discards > 0 && this.phase === 'idle' && !this.tutorial;
    this.inspectMenu.add(new Button(x0 + 16, btnY, 70, 17, `DISCARD ${this.discards}`, () => this.discardSlot(i), { tone: can ? 'danger' : 'ghost' })).enabled = can;
    this.inspectMenu.add(new Button(x0 + 94, btnY, 70, 17, 'CLOSE', () => this.closeInspect(), { tone: 'primary' }));
  }
  closeInspect() { if (this.inspect) this.inspect.closing = 1; }

  discardSlot(i: number) {
    const s = this.slots[i];
    if (!s.card || this.discards <= 0 || this.tutorial) return;
    this.discards--;
    this.ghosts.push({ card: s.card, x: s.x.x, y: s.y.x, t: 0, tx: view.x0 + 100, ty: this.L.bottomY, kind: 'discard' });
    this.discard.push(s.card);
    s.card = null;
    if (this.armed === i) this.armed = -1;
    sfx.draw();
    this.closeInspect();
    this.tw.wait(160, () => this.dealUp(1));
  }

  // buttons in the info panel that replaces the bottom row while a card is selected
  buildInfoMenu() {
    this.infoMenu.clear();
    const x0 = view.x0, y = this.L.bottomY - 4;
    const i = this.armed;
    if (i < 0) return;
    if (this.isInstantSlot(i)) this.infoMenu.add(new Button(x0 + 130, y - 2, 44, 15, 'PLAY', () => this.castCard(i, -1), { tone: 'hot' }));
    const d = this.infoMenu.add(new Button(x0 + 130, y + (this.isInstantSlot(i) ? 16 : -2), 44, 15, `DROP ${this.discards}`, () => this.discardSlot(i), { tone: 'danger' }));
    d.enabled = this.discards > 0 && !this.tutorial;
  }

  // ------------------------------------------------------------------ input
  slotAt(x: number, y: number): number {
    const order = this.slots.map((_, j) => j).reverse();
    if (this.armed >= 0) { order.splice(order.indexOf(this.armed), 1); order.unshift(this.armed); }
    for (const j of order) {
      const s = this.slots[j];
      if (!s.card) continue;
      const sx = s.x.x, sy = s.y.x - s.lift.x;
      if (x >= sx - 3 && x < sx + MINI_W + 3 && y >= sy - 3 && y < sy + MINI_H + 6) return j;
    }
    return -1;
  }

  aimCell(x: number, y: number) { return this.cellAt(x, y - 14); }   // aim a little above the finger

  pointerDown(x: number, y: number) {
    this.idleT = 0;
    if (this.inspect) { if (!this.inspectMenu.down(x, y)) this.closeInspect(); return; }
    if (this.inspectGem) { this.inspectGem = null; return; }
    if (this.armed >= 0 && this.infoMenu.down(x, y)) return;
    if (this.menu.down(x, y)) return;
    if (this.tutorial?.blocking) { this.tutorial.tap(); return; }
    if (x >= this.L.deckX - 3 && x < this.L.deckX + DECK_W + 6 && y >= this.L.handY - 2 && y < this.L.handY + DECK_H + 14) { this.openDeck(); return; }
    const slot = this.slotAt(x, y);
    if (slot >= 0) { this.cardPress = { slot, t: 0, x, y, moved: false }; return; }
    const cell = this.cellAt(x, y);
    if (cell >= 0 && this.phase !== 'won' && this.phase !== 'lost') this.drag = { cell, sx: x, sy: y, dx: 0, dy: 0, committed: false };
  }

  pointerMove(x: number, y: number, down: boolean) {
    if (!down) return;
    if (this.cardPress) {
      const p = this.cardPress;
      if (!p.moved && Math.hypot(x - p.x, y - p.y) > 6) { p.moved = true; this.aim = { slot: p.slot, x, y, cell: -1 }; if (this.armed !== p.slot) { this.armed = p.slot; this.buildInfoMenu(); sfx.arm(); } }
      if (this.aim) { this.aim.x = x; this.aim.y = y; const c = this.aimCell(x, y); if (c !== this.aim.cell) { this.aim.cell = c; if (c >= 0) sfx.hover(); } }
      return;
    }
    const d = this.drag;
    if (!d || d.committed) return;
    d.dx = x - d.sx; d.dy = y - d.sy;
    const ax = Math.abs(d.dx), ay = Math.abs(d.dy);
    const th = CELL * 0.45;
    if (Math.max(ax, ay) > th) {
      let dr = 0, dc = 0;
      if (this.buffs.diag && ax > th * 0.7 && ay > th * 0.7 && Math.min(ax, ay) / Math.max(ax, ay) > 0.55) { dr = Math.sign(d.dy); dc = Math.sign(d.dx); }
      else if (ax > ay * 1.15) dc = Math.sign(d.dx);
      else if (ay > ax * 1.15) dr = Math.sign(d.dy);
      else return;
      let mul = 1;
      if (this.buffs.reach && Math.max(ax, ay) > CELL * 1.45) mul = 2;
      else if (this.buffs.reach && Math.max(ax, ay) < CELL * 0.9) { this.dragTrack(d); return; }
      const r = rowOf(d.cell) + dr * mul, c = colOf(d.cell) + dc * mul;
      d.committed = true;
      if (r < 0 || r >= N || c < 0 || c >= N) { this.springBack(d.cell); return; }
      this.trySwipe(d.cell, idx(r, c));
      if (this.phase !== 'resolving') this.springBack(d.cell);
      return;
    }
    this.dragTrack(d);
  }

  // track phase: the gem follows the finger 1:1, rubber-banding past a cell
  dragTrack(d: NonNullable<PlayScene['drag']>) {
    if (this.phase !== 'idle') return;
    const s = this.spriteAt(d.cell);
    if (!s) return;
    const [x, y] = this.cellXY(d.cell);
    const band = (v: number) => { const a = Math.abs(v); return Math.sign(v) * (a < 10 ? a : 10 + (a - 10) * 0.25); };
    const free = this.buffs.diag;
    s.x = free || Math.abs(d.dx) > Math.abs(d.dy) ? x + band(d.dx) : x;
    s.y = free || Math.abs(d.dy) >= Math.abs(d.dx) ? y + band(d.dy) : y;
  }

  springBack(cell: number) {
    const s = this.spriteAt(cell);
    if (!s) return;
    const [x, y] = this.cellXY(cell);
    const fx = s.x, fy = s.y;
    this.tw.add(160, k => { s.x = fx + (x - fx) * k; s.y = fy + (y - fy) * k; }, { ease: ease.out });
  }

  pointerUp(x: number, y: number) {
    if (this.inspect) { this.inspectMenu.up(x, y); return; }
    if (this.armed >= 0 && this.infoMenu.up(x, y)) return;
    if (this.menu.up(x, y)) return;
    if (this.cardPress) {
      const p = this.cardPress; this.cardPress = null;
      if (this.aim) {
        const a = this.aim;
        // released over the board: cast there; instant cards play when dragged up
        if (this.isInstantSlot(a.slot)) { if (y < this.L.handY - 10) this.castCard(a.slot, -1); else this.aim = null; }
        else if (a.cell >= 0) this.castCard(a.slot, a.cell);
        this.aim = null;
        return;
      }
      if (p.t < 380) this.armSlot(p.slot);
      return;
    }
    const d = this.drag;
    this.drag = null;
    if (!d) return;
    if (!d.committed) {
      this.springBack(d.cell);
      if (Math.hypot(d.dx, d.dy) < 5) {
        // a tap on a gem: cast the selected card here, or select for a tap-tap swap
        if (this.armed >= 0 && !this.isInstantSlot(this.armed)) { this.castCard(this.armed, d.cell); return; }
        if (this.selected >= 0 && this.selected !== d.cell && this.validMove(this.selected, d.cell)) {
          const a = this.selected; this.selected = -1; this.trySwipe(a, d.cell);
        } else if (this.selected === d.cell) { this.selected = -1; this.inspectGem = { cell: d.cell, t: 0 }; }
        else { this.selected = d.cell; sfx.tick(); }
      }
    }
  }

  pointerCancel() { if (this.drag) this.springBack(this.drag.cell); this.drag = null; this.cardPress = null; this.aim = null; this.menu.cancel(); }

  action(a: Action) {
    this.idleT = 0;
    if (this.inspect) {
      if (a === 'b' || a === 'y') { this.closeInspect(); return; }
      this.inspectMenu.action(a); return;
    }
    if (this.inspectGem) { this.inspectGem = null; return; }
    if (this.tutorial?.blocking) { if (a === 'a' || a === 'b') this.tutorial.tap(); return; }
    if (a === 'start' || (a === 'b' && this.selected < 0 && this.armed < 0)) { this.pause(); return; }
    const n = this.slots.length;
    if (a === '1' || a === '2' || a === '3') { const i = +a - 1; if (i < n) this.armSlot(i); return; }
    if (a === 'lb' || a === 'rb') {
      const live = this.slots.map((s, i) => (s.card ? i : -1)).filter(i => i >= 0);
      if (!live.length) return;
      const cur = live.indexOf(this.armed);
      const next = a === 'rb' ? live[(cur + 1) % live.length] : live[(cur - 1 + live.length) % live.length];
      if (this.armed !== next) this.armSlot(next);
      return;
    }
    if (a === 'y' || a === 'x') { if (this.armed >= 0) this.openInspect(this.armed); else this.inspectGem = { cell: this.cursor, t: 0 }; return; }
    if (a === 'b') { if (this.selected >= 0) this.selected = -1; else this.armed = -1; sfx.tap(); return; }
    const dirs: Record<string, [number, number]> = { up: [-1, 0], down: [1, 0], left: [0, -1], right: [0, 1] };
    if (dirs[a]) {
      const [dr, dc] = dirs[a];
      if (this.selected >= 0) {
        const mul = this.buffs.reach ? 2 : 1;
        const r = rowOf(this.selected) + dr * mul, c = colOf(this.selected) + dc * mul;
        if (r >= 0 && r < N && c >= 0 && c < N) { const s = this.selected; this.selected = -1; this.cursor = idx(r, c); this.trySwipe(s, idx(r, c)); }
        return;
      }
      this.cursor = idx(clamp(rowOf(this.cursor) + dr, 0, N - 1), clamp(colOf(this.cursor) + dc, 0, N - 1)); sfx.hover();
      return;
    }
    if (a === 'a') {
      if (this.armed >= 0) { this.castCard(this.armed, this.isInstantSlot(this.armed) ? -1 : this.cursor); return; }
      this.selected = this.selected === this.cursor ? -1 : this.cursor; sfx.tick();
    }
  }

  openDeck() {
    if (!this.run || this.phase === 'won' || this.phase === 'lost') return;
    sfx.tap();
    import('./menus').then(m => director.push(new m.DeckScene(this.run!, undefined, this.drawPile.length)));
  }

  pause() {
    if (this.phase === 'won' || this.phase === 'lost') return;
    import('./menus').then(m => director.push(new m.PauseScene(this)));
  }

  // ------------------------------------------------------------------ beat playback
  waveNo = 0;
  speed() { return settings.speed * (reducedMotion() ? 1.5 : 1) * (1 + 0.28 * Math.min(6, this.waveNo)); }

  nextBeat() {
    const b = this.beats.shift();
    this.cur = b ?? null;
    this.beatT = 0;
    if (!b) { this.finishSwipe(); return; }
    const sp = this.speed();
    switch (b.k) {
      case 'morph': this.playMorph(b); this.beatDur = (b.why === 'reink' ? 140 : 200) / sp; break;
      case 'swap': this.playSwap(b); this.beatDur = 130 / sp; break;
      case 'move': this.playSettle(b.snap, 220); this.beatDur = 230 / sp; break;
      case 'clear': this.waveNo = b.wave; this.beatDur = this.playClear(b) / sp; break;
      case 'fall': this.beatDur = this.playFall(b.snap, b.spawned) / sp; break;
      case 'tick': this.playTick(b); this.beatDur = 360 / sp; break;
      case 'charge': this.playCharge(b); this.beatDur = 300 / sp; break;
      case 'shuffle': floatText(view.x0 + 90, this.L.boardY + 84, 'NO MOVES: SHUFFLE', C.gold, { max: 1000 }); this.playSettle(b.snap, 420); this.beatDur = 440 / sp; break;
    }
  }

  playCharge(b: Extract<Beat, { k: 'charge' }>) {
    const up = b.cells.filter(c => b.charge[c] > this.chargeShown[c]);
    for (const c of b.cells) {
      this.chargeFlash[c] = 1;
      const [x, y] = this.cellXY(c);
      if (b.charge[c] > this.chargeShown[c]) sparkLine(this.L.boardX + x + 4, this.L.boardY + y + 22, this.L.boardX + x + 20, this.L.boardY + y + 22, C.gold, 3);
    }
    this.chargeShown = b.charge.slice();
    if (up.length) {
      const top = Math.max(...up.map(c => b.charge[c]));
      sfx.power(top + 2);
      const [x, y] = this.cellXY(up[0]);
      floatText(this.L.boardX + x + 12, this.L.boardY + y - 2, 'CHARGED', C.gold, { max: 800 });
    } else sfx.threat();
  }

  playMorph(b: Extract<Beat, { k: 'morph' }>) {
    this.shown = b.snap.map(g => (g ? { ...g } : null));
    for (const c of b.cells) {
      const sp = this.spriteAt(c);
      if (!sp) continue;
      sp.gem = { ...this.shown[c]! };
      sp.flash = b.why === 'reink' ? 0.6 : 1;
      const [x, y] = this.cellXY(c);
      if (b.why !== 'reink') burst(this.L.boardX + x + 12, this.L.boardY + y + 12, GEM_COLORS[sp.gem.color], 6, 0.7, 'spark');
      else sparkLine(this.L.boardX + x + 6, this.L.boardY + y + 6, this.L.boardX + x + 18, this.L.boardY + y + 18, C.white, 2);
    }
    if (b.why !== 'reink') sfx.dye();
  }

  playSwap(b: Extract<Beat, { k: 'swap' }>) {
    const before = this.shown;
    this.shown = b.snap.map(g => (g ? { ...g } : null));
    sfx.swap();
    for (const cell of [b.a, b.b]) {
      const g = this.shown[cell];
      if (!g) continue;
      const sp = this.sprites.get(g.id);
      if (!sp) continue;
      sp.gem = { ...g };
      const [tx, ty] = this.cellXY(cell);
      const fx = sp.x, fy = sp.y;
      this.tw.add(125 / this.speed(), k => { sp.x = fx + (tx - fx) * k; sp.y = fy + (ty - fy) * k; }, { ease: ease.inOut });
    }
    void before;
  }

  playSettle(snap: Snap, ms: number) {
    this.shown = snap.map(g => (g ? { ...g } : null));
    this.shown.forEach((g, cell) => {
      if (!g) return;
      let sp = this.sprites.get(g.id);
      const [tx, ty] = this.cellXY(cell);
      if (!sp) { sp = { id: g.id, gem: { ...g }, x: tx, y: ty, scale: 1, flash: 0, squash: 0, wiggle: 0, alpha: 1 }; this.sprites.set(g.id, sp); }
      sp.gem = { ...g };
      const fx = sp.x, fy = sp.y;
      if (fx !== tx || fy !== ty) this.tw.add(ms / this.speed(), k => { sp!.x = fx + (tx - fx) * k; sp!.y = fy + (ty - fy) * k; }, { ease: ease.inOut });
    });
  }

  playClear(b: Extract<Beat, { k: 'clear' }>): number {
    const sp = this.speed();
    const wave = b.wave;
    const step = (wave > 2 ? 45 : 65);
    let maxT = 0;
    const bx = this.L.boardX, by = this.L.boardY;
    const big = b.cleared.length >= 14;
    sfx.match(wave, b.lines.reduce((m, l) => Math.max(m, l.length), 0));
    if (b.lines.length) {
      for (const l of b.lines) {
        const a = l[0], z = l[l.length - 1];
        sparkLine(bx + colOf(a) * CELL + 12, by + rowOf(a) * CELL + 12, bx + colOf(z) * CELL + 12, by + rowOf(z) * CELL + 12, C.white, l.length * 3);
      }
    }
    // effects
    let beams = 0, rings = 0;
    for (const f of b.fx) {
      const t0 = f.depth * step;
      this.tw.add(1, () => {}, { delay: t0 / sp, done: () => this.fireFx(f) });
      if (f.type === 'beam') beams++;
      if (f.type === 'ring') rings++;
      maxT = Math.max(maxT, t0 + 200);
    }
    // gems pop
    for (const c of b.cleared) {
      const s = this.sprites.get(c.gem.id);
      if (!s) continue;
      const t0 = c.matched ? 0 : c.depth * step + 30;
      maxT = Math.max(maxT, t0 + 170);
      this.tw.add(150 / sp, k => { s.flash = 1 - k * 0.5; s.scale = 1 + 0.25 * Math.sin(k * Math.PI) - k * 0.6; }, {
        delay: t0 / sp, ease: ease.out,
        done: () => {
          const cx = bx + colOf(c.cell) * CELL + 12, cy = by + rowOf(c.cell) * CELL + 12;
          burst(cx, cy, GEM_COLORS[c.gem.color], c.matched ? 7 : 5, 1);
          const ch = this.chargeShown[c.cell];
          if (wave === 0 && ch > 0) floatText(cx, cy - 4, `x${ch + 1}`, ch >= 3 ? C.goldLt : C.gold, { max: 650, rise: 8 });
          else if (c.gem.mark === 'leaf') floatText(cx, cy - 4, '2x', C.gold, { max: 600 });
          if (isThreat(c.gem.mark)) burst(cx, cy, C.bar, 4, 1.2);
          this.sprites.delete(c.gem.id);
        },
      });
    }
    // pops (familiars, draws)
    for (const p of b.pops) {
      const cx = bx + colOf(p.cell) * CELL + 12, cy = by + rowOf(p.cell) * CELL;
      floatText(cx, cy, p.text, p.color === 'power' ? C.ember : C.gold, { max: 1000, delay: 120 });
      const fam = p.text.split(' ')[0].toLowerCase();
      this.hopFamiliar(fam);
    }
    if (beams) sfx.beam();
    if (rings || b.fx.some(f => f.type === 'fuse')) { sfx.boom(); shake(rings > 1 ? 3 : 2); }
    if (big) { hitStop(55); bgPulse(bx + 84, by + 84, 1.3); vibrate(20, settings.haptics); }
    if (b.cleared.length >= 25) this.boardFlash = 1;
    // counters (Balatro-style): ink climbs, power ticks
    const prevPower = this.livePower;
    this.tw.add(Math.max(120, maxT * 0.8) / sp, k => { this.liveInk = Math.round(this.liveInkFrom + (b.ink - this.liveInkFrom) * k); }, { ease: ease.out, done: () => { this.liveInkFrom = b.ink; } });
    if (b.power !== prevPower) { this.livePower = b.power; this.counterT = 1; if (b.power > prevPower) sfx.power(Math.min(10, b.power)); }
    // the wave also ups the background
    return Math.max(220, maxT + 60);
  }
  liveInkFrom = 0;

  fireFx(f: Fx) {
    const bx = this.L.boardX, by = this.L.boardY;
    const center = (c: number): [number, number] => [bx + colOf(c) * CELL + 12, by + rowOf(c) * CELL + 12];
    switch (f.type) {
      case 'beam': {
        const [ox, oy] = center(f.origin);
        this.effects.push({ kind: 'beam', t: 0, max: 220, x: ox, y: oy, axis: f.axis, color: GEM_COLORS[f.color], cells: f.cells.map(center) });
        const ends = f.cells.map(center);
        if (ends.length) sparkLine(ends[0][0], ends[0][1], ends[ends.length - 1][0], ends[ends.length - 1][1], GEM_COLORS[f.color], 10);
        break;
      }
      case 'ring': { const [x, y] = center(f.origin); this.effects.push({ kind: 'ring', t: 0, max: 260, x, y, r: f.r, color: GEM_COLORS[f.color] }); burst(x, y, C.ember, 10, 1.6, 'spark'); break; }
      case 'moth': { const [x0, y0] = center(f.from), [x1, y1] = center(f.to); this.effects.push({ kind: 'moth', t: 0, max: 300, x: x0, y: y0, x1, y1, color: C.pink }); sfx.moth(); break; }
      case 'bell': { const [x0, y0] = center(f.from), [x1, y1] = center(f.to); this.effects.push({ kind: 'bolt', t: 0, max: 220, x: x0, y: y0, x1, y1, color: GEM_COLORS[f.color] }); sfx.bell(); break; }
      case 'crack': { const [x, y] = center(f.cell); burst(x, y, C.white, 8, 1.2, 'spark'); this.effects.push({ kind: 'ring', t: 0, max: 160, x, y, r: 0, color: C.white }); break; }
      case 'fuse': { const [x, y] = center(f.origin); this.effects.push({ kind: 'fuse', t: 0, max: 320, x, y, color: C.white }); this.boardFlash = 0.8; hitStop(70); bgPulse(x, y, 1.6); break; }
      case 'strip': { const [x, y] = center(f.cell); burst(x, y, C.pale, 8, 1, 'spark'); floatText(x, y - 6, 'SHELL', C.pale, { max: 600 }); break; }
      case 'dye': for (const c of f.cells) { const [x, y] = center(c); burst(x, y, GEM_COLORS[f.color], 5, 0.6, 'spark'); const s = this.spriteAt(c); if (s) { s.gem.color = f.color; s.flash = 1; } } break;
      case 'quill': { const [x0, y0] = center(f.from), [x1, y1] = center(f.to); sparkLine(x0, y0, x1, y1, C.white, 8); break; }
    }
  }

  effects: { kind: 'beam' | 'ring' | 'moth' | 'bolt' | 'fuse'; t: number; max: number; x: number; y: number; x1?: number; y1?: number; r?: number; axis?: 'h' | 'v'; color: string; cells?: [number, number][] }[] = [];

  playFall(snap: Snap, spawned: number[]): number {
    const sp = this.speed();
    this.shown = snap.map(g => (g ? { ...g } : null));
    const newPerCol = new Array(N).fill(0);
    for (let c = 0; c < N; c++) for (let r = 0; r < N; r++) { const g = this.shown[idx(r, c)]; if (g && spawned.includes(g.id)) newPerCol[c]++; }
    let maxT = 0;
    this.shown.forEach((g, cell) => {
      if (!g) return;
      const [tx, ty] = this.cellXY(cell);
      let s = this.sprites.get(g.id);
      if (!s) {
        const k = newPerCol[colOf(cell)];
        s = { id: g.id, gem: { ...g }, x: tx, y: ty - k * CELL - 6, scale: 1, flash: 0, squash: 0, wiggle: 0, alpha: 1 };
        this.sprites.set(g.id, s);
      }
      s.gem = { ...g };
      const fy = s.y, fx = s.x;
      const dist = (ty - fy) / CELL;
      if (dist <= 0.01 && Math.abs(fx - tx) < 0.5) return;
      const dur = (110 + Math.sqrt(Math.max(0, dist)) * 70) / sp;
      const delay = (colOf(cell) * 8) / sp;
      maxT = Math.max(maxT, dur + delay);
      const sref = s;
      this.tw.add(dur, k => { sref.y = fy + (ty - fy) * k; sref.x = fx + (tx - fx) * k; }, { delay, ease: ease.fall, done: () => { sref.squash = 1; } });
    });
    if (maxT > 0) this.tw.add(1, () => {}, { delay: maxT * 0.6, done: () => sfx.tick() });
    return maxT + 40;
  }

  playTick(b: Extract<Beat, { k: 'tick' }>) {
    this.shown = b.snap.map(g => (g ? { ...g } : null));
    for (const c of b.cells) {
      const s = this.spriteAt(c);
      if (!s) continue;
      s.gem = { ...this.shown[c]! }; s.flash = 1; s.wiggle = 1;
      const [x, y] = this.cellXY(c);
      burst(this.L.boardX + x + 12, this.L.boardY + y + 12, C.red, 4, 0.6, 'spark');
    }
    if (b.msg) { floatText(view.x0 + 90, this.L.boardY + 80, b.msg.toUpperCase(), C.red, { max: 1100 }); sfx.threat(); shake(2); }
  }

  finishSwipe() {
    this.cur = null;
    // resync sprites to the board exactly (safety net)
    this.shown = this.board.snap();
    const live = new Set<number>();
    this.shown.forEach((g, cell) => {
      if (!g) return;
      live.add(g.id);
      const [x, y] = this.cellXY(cell);
      let s = this.sprites.get(g.id);
      if (!s) { s = { id: g.id, gem: { ...g }, x, y, scale: 1, flash: 0, squash: 0, wiggle: 0, alpha: 1 }; this.sprites.set(g.id, s); }
      s.gem = { ...g };
      if (Math.abs(s.x - x) > 0.5 || Math.abs(s.y - y) > 0.5) { const fx = s.x, fy = s.y, ss = s; this.tw.add(120, k => { ss.x = fx + (x - fx) * k; ss.y = fy + (y - fy) * k; }); }
    });
    for (const id of [...this.sprites.keys()]) if (!live.has(id)) this.sprites.delete(id);
    this.chargeShown = this.board.charge.slice();

    const gained = this.pendingScore;
    this.pendingScore = 0;
    if (gained > 0) {
      this.score += gained;
      this.scorePulse = 1;
      sfx.score();
      floatText(view.x0 + 90, this.L.top + 34, `+${compact(gained)}`, gained >= this.target * 0.2 ? C.gold : C.white, { max: 900, rise: 10 });
      const from = this.scoreShown;
      this.tw.add(Math.min(700, 250 + gained / 40), k => { this.scoreShown = Math.round(from + (this.score - from) * k); }, { ease: ease.out });
      if (gained > records.bestSwipe) { records.bestSwipe = gained; saveRecords(); }
    }
    this.tw.add(420, () => {}, { done: () => { if (!this.cur) { this.liveInk = 0; this.livePower = 1; this.liveInkFrom = 0; } } });

    if (this.phase === 'won' || this.phase === 'lost') return;
    // one card per swipe
    if (this.lastAction === 'swipe' && (!this.tutorial || this.tutorial.cur.wait === 'free')) this.dealUp(1);
    this.phase = 'idle';
    if (this.tutorial) { this.tutorial.afterResolve(this.lastAction); return; }
    if (this.score >= this.target) { this.win(); return; }
    if (this.swaps <= 0) {
      if (!this.slots.some(s => s.card && SPELL[s.card.id].target === 'gem')) { this.lose(); return; }
      if (!this.outOfSwapsShown) { this.outOfSwapsShown = true; this.banner = { title: 'OUT OF SWAPS', sub: 'play your last cards, or end', t: 0, color: C.ember, life: 1800 }; }
    }
    if (this.pendingSwipe) {
      const p = this.pendingSwipe; this.pendingSwipe = null;
      if (this.validMove(p.a, p.b)) this.trySwipe(p.a, p.b);
    }
  }
  outOfSwapsShown = false;

  win() {
    if (this.phase === 'won' || this.phase === 'lost') return;
    this.pendingSwipe = null; this.armed = -1; this.aim = null;
    this.phase = 'won';
    sfx.win();
    this.boardFlash = 1;
    bgPulse(this.L.boardX + 84, this.L.boardY + 84, 2.5);
    let k = 0;
    for (const [cell, g] of this.shown.entries()) {
      if (!g) continue;
      const s = this.sprites.get(g.id);
      if (!s) continue;
      const d = Math.abs(rowOf(cell) - 3) + Math.abs(colOf(cell) - 3);
      this.tw.add(1, () => {}, { delay: 500 + d * 55, done: () => { burst(this.L.boardX + s.x + 12, this.L.boardY + s.y + 12, GEM_COLORS[g.color], 4, 1.4); s.alpha = 0; if (k++ % 6 === 0) sfx.match(Math.min(9, d), 3); } });
    }
    this.banner = { title: 'WARD BROKEN', sub: `${compact(this.score)} of ${compact(this.target)}`, t: 0, color: C.gold };
    this.tw.wait(2100, () => this.onRoundEnd(true));
  }

  lose() {
    if (this.phase === 'won' || this.phase === 'lost') return;
    this.pendingSwipe = null; this.armed = -1; this.aim = null;
    this.phase = 'lost';
    sfx.lose();
    shake(3, 300);
    for (const s of this.sprites.values()) {
      const sref = s;
      this.tw.add(700, k => { sref.y += k * 4; sref.alpha = 1 - k; }, { delay: Math.random() * 400, ease: ease.fall });
    }
    this.banner = { title: 'THE WARD HOLDS', sub: `${compact(this.score)} of ${compact(this.target)}`, t: 0, color: C.red };
    this.tw.wait(2200, () => this.onRoundEnd(false));
  }

  onRoundEnd: (won: boolean) => void = () => {};
  hopFamiliar(id: string) { if (this.run?.d.familiars.includes(id)) this.famHop[id] = 1; }

  // ------------------------------------------------------------------ frame
  update(dt: number) {
    this.tw.step(dt);
    this.slots.forEach((s, i) => {
      const hovered = pointer.mouse && !pointer.down && this.phase !== 'won' && this.slotAt(pointer.x, pointer.y) === i;
      s.lift.target = i === this.armed ? 7 : hovered ? 3 : 0;
      s.x.step(dt / 1000); s.y.step(dt / 1000); s.lift.step(dt / 1000);
    });
    for (const s of this.sprites.values()) {
      if (s.flash > 0) s.flash = Math.max(0, s.flash - dt / (this.phase === 'resolving' ? 260 : 160));
      if (s.squash > 0) s.squash = Math.max(0, s.squash - dt / 140);
      if (s.wiggle > 0) s.wiggle = Math.max(0, s.wiggle - dt / 400);
    }
    for (const g of this.ghosts) g.t += dt;
    this.ghosts = this.ghosts.filter(g => g.t < 260);
    for (const e of this.effects) e.t += dt;
    this.effects = this.effects.filter(e => e.t < e.max);
    for (const k of Object.keys(this.famHop)) this.famHop[k] = Math.max(0, this.famHop[k] - dt / 380);
    this.swapPulse = Math.max(0, this.swapPulse - dt / 300);
    this.scorePulse = Math.max(0, this.scorePulse - dt / 400);
    this.boardFlash = Math.max(0, this.boardFlash - dt / 160);
    for (let i = 0; i < N * N; i++) if (this.chargeFlash[i] > 0) this.chargeFlash[i] = Math.max(0, this.chargeFlash[i] - dt / 300);
    this.counterT = Math.max(0, this.counterT - dt / 260);
    this.infoT += dt;
    if (this.castNote) { this.castNote.t += dt; if (this.castNote.t > 1500) this.castNote = null; }
    if (this.cardPress) {
      this.cardPress.t += dt;
      if (!this.cardPress.moved && this.cardPress.t > 380) { const i = this.cardPress.slot; this.cardPress = null; this.openInspect(i); }
    }
    if (this.inspect) {
      this.inspect.t += dt;
      this.inspectMenu.update(dt);
      if (this.inspect.closing) { this.inspect.closing += dt; if (this.inspect.closing > 140) this.inspect = null; }
    }
    if (this.inspectGem) this.inspectGem.t += dt;
    if (this.banner) this.banner.t += dt;
    this.menu.buttons[1].visible = this.swaps <= 0 && this.phase === 'idle' && this.armed < 0 && !this.tutorial;
    this.menu.update(dt);
    this.infoMenu.update(dt);
    if (this.cur) { this.beatT += dt; if (this.beatT >= this.beatDur) this.nextBeat(); }
    if (this.phase === 'idle' && !this.drag && !this.aim) {
      this.idleT += dt;
      if (settings.hints && this.idleT > 8000 && !this.hint && !this.tutorial && this.swaps > 0) this.hint = this.board.findMove();
    }
    this.tutorial?.update(dt);
  }

  draw(dt: number) {
    const [sx, sy] = shakeOffset(dt);
    drawBackground(dt);
    const L = this.L;
    const bx = L.boardX + sx, by = L.boardY + sy;
    rect(bx - 3, by - 3, 174, 174, C.ink);
    rect(bx - 2, by - 2, 172, 1, C.r5); rect(bx - 2, by - 2, 1, 172, C.r4);
    rect(bx - 2, by + 169, 172, 1, C.r2); rect(bx + 169, by - 2, 1, 172, C.r2);
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) this.drawCellBed(idx(r, c), bx + c * CELL, by + r * CELL);
    for (const c of this.tutorial?.highlight ?? []) {
      const k = (Math.sin(this.t / 160) + 1) / 2;
      frame(bx + colOf(c) * CELL, by + rowOf(c) * CELL, CELL, CELL, k > 0.5 ? C.gold : C.goldDk);
    }
    ctx.save();
    ctx.beginPath(); ctx.rect(bx, by - 2, 168, 170); ctx.clip();
    const dragging = this.drag && !this.drag.committed ? this.spriteAt(this.drag.cell) : undefined;
    for (const s of this.sprites.values()) if (s !== dragging) this.drawSprite(s, bx, by);
    if (dragging) this.drawSprite(dragging, bx, by, true);
    ctx.restore();
    if (this.boardFlash > 0 && settings.flashes === 'on' && !reducedMotion()) withAlpha(this.boardFlash * 0.28, () => rect(bx, by, 168, 168, C.white));
    if (this.hint && this.phase === 'idle') { const k = Math.sin(this.t / 90) > 0 ? 1 : 0; for (const c of this.hint) frame(bx + colOf(c) * CELL + k, by + rowOf(c) * CELL, CELL, CELL, C.white); }
    if (this.selected >= 0) this.drawBrackets(bx + colOf(this.selected) * CELL, by + rowOf(this.selected) * CELL, C.gold);
    if ((lastDevice === 'keys' || lastDevice === 'pad') && this.phase !== 'won' && this.phase !== 'lost') this.drawBrackets(bx + colOf(this.cursor) * CELL, by + rowOf(this.cursor) * CELL, C.white);
    this.drawAimPreview(bx, by);

    for (const e of this.effects) this.drawEffect(e, sx, sy);
    drawParticles(dt, sx, sy);
    this.drawHudTop();
    this.drawHand();
    for (const g of this.ghosts) {
      const k = ease.out(Math.min(1, g.t / 240));
      withAlpha(1 - k * 0.9, () => miniCard(g.card, g.x + (g.tx - g.x) * k, g.y + (g.ty - g.y) * k, { armed: g.kind === 'cast' }));
    }
    if (this.armed >= 0 || this.aim) this.drawInfo(); else this.drawBottom();
    if (this.aim) this.drawAimCard();
    drawFloats(dt);
    if (this.castNote) this.drawCastNote();
    if (this.banner) this.drawBanner();
    this.tutorial?.draw();
    if (this.inspectGem) this.drawGemInspect();
    if (this.inspect) this.drawInspect();
    drawFlash(dt);
  }

  // A cell's bed shows its charge: warmer as it climbs, with gold pips along the foot.
  drawCellBed(i: number, x: number, y: number) {
    const r = rowOf(i), c = colOf(i);
    const ch = this.chargeShown[i];
    rect(x, y, CELL, CELL, ch ? CHARGE_BED[ch - 1] : (r + c) % 2 ? '#15162A' : '#181A30');
    if (!ch) return;
    // corner brackets grow and warm with each level of charge
    const col = CHARGE_RIM[ch - 1];
    const L = 2 + ch, pulse = ch >= 3 && Math.sin(this.t / 240 + i * 0.7) > 0.4 ? 1 : 0;
    for (const [px, py, dx, dy] of [[x + 1, y + 1, 1, 1], [x + CELL - 2, y + 1, -1, 1], [x + 1, y + CELL - 2, 1, -1], [x + CELL - 2, y + CELL - 2, -1, -1]]) {
      rect(dx > 0 ? px : px - L - pulse + 1, py, L + pulse, 1, col);
      rect(px, dy > 0 ? py : py - L - pulse + 1, 1, L + pulse, col);
    }
    if (this.chargeFlash[i] > 0) withAlpha(this.chargeFlash[i] * 0.55, () => rect(x, y, CELL, CELL, C.gold));
  }

  // the gems a card will touch, lit in its school colour, while you aim it
  drawAimPreview(bx: number, by: number) {
    const slot = this.aim?.slot ?? this.armed;
    const card = slot >= 0 ? this.cardOf(slot) : null;
    if (!card || SPELL[card.id].target === 'none') return;
    let cell = this.aim ? this.aim.cell : -1;
    if (cell < 0 && (lastDevice === 'keys' || lastDevice === 'pad')) cell = this.cursor;
    if (cell < 0) return;
    const col = SCHOOL_COL[SPELL[card.id].school];
    const bad = this.board.canCast(card.id, cell);
    const blink = Math.sin(this.t / 110) > 0;
    for (const c of this.board.spellCells(card.id, cell)) {
      const x = bx + colOf(c) * CELL, y = by + rowOf(c) * CELL;
      withAlpha(0.22, () => rect(x, y, CELL, CELL, bad ? C.red : col));
      frame(x, y, CELL, CELL, bad ? C.red : blink ? C.white : col);
    }
    this.drawBrackets(bx + colOf(cell) * CELL, by + rowOf(cell) * CELL, bad ? C.red : C.white);
  }

  drawAimCard() {
    const a = this.aim!;
    const card = this.cardOf(a.slot);
    if (!card) return;
    miniCard(card, a.x - MINI_W / 2, a.y - MINI_H - 40, { armed: true });
  }

  drawHudTop() {
    const x0 = view.x0, y = this.L.top;
    const pulse = this.scorePulse > 0.5 ? -1 : 0;
    text(compact(this.scoreShown), x0 + 6, y + 1 + pulse, this.score >= this.target ? C.gold : C.white);
    text(`of ${compact(this.target)}`, x0 + 6, y + 12, C.mist);
    if (this.phase === 'resolving' || this.liveInk > 0) {
      const inkS = compact(this.liveInk), powS = `${this.livePower}`;
      const w = textWidth(inkS) + textWidth(powS) + 14;
      const lx = x0 + 90 - w / 2;
      text(inkS, lx, y + 1, C.frost);
      text('x', lx + textWidth(inkS) + 4, y + 1, C.dim);
      text(powS, lx + textWidth(inkS) + 12, y + 1 - (this.counterT > 0.4 ? 1 : 0), C.ember);
    } else {
      const isBoss = this.kind === 'boss';
      const title = this.tutorial ? 'TUTORIAL' : isBoss ? 'BOSS' : this.kind === 'elite' ? 'ELITE' : `ROUND ${this.run?.d.round ?? 1}`;
      text(title, x0 + 90, y + 1, isBoss ? C.red : this.kind === 'elite' ? C.ember : C.text, 'c');
    }
    // active swipe boosts, under the title
    const chips = this.buffChips();
    if (chips) { const room = 90 - (6 + textWidth(`of ${compact(this.target)}`) + 5); if (textWidth(chips) / 2 < room) text(chips, x0 + 90, y + 12, C.gold, 'c'); }
    const low = this.swaps <= 3;
    text(String(this.swaps), x0 + 174, y + 1 + (this.swapPulse > 0.6 ? -1 : 0), low ? C.red : C.gold, 'r');
    text('swaps', x0 + 174, y + 12, C.mist, 'r');
    rect(x0 + 5, y + 23, 170, 4, C.ink);
    rect(x0 + 6, y + 24, 168, 2, C.r4);
    const p = Math.min(1, this.scoreShown / this.target);
    rect(x0 + 6, y + 24, Math.round(168 * p), 2, p >= 1 ? C.goldLt : C.gold);
    if (this.phase === 'resolving' && this.liveInk > 0) {
      const p2 = Math.min(1, (this.scoreShown + this.liveInk * this.livePower) / this.target);
      if (p2 > p) withAlpha(0.5 + 0.5 * Math.sin(this.t / 60), () => rect(x0 + 6 + Math.round(168 * p), y + 24, Math.round(168 * (p2 - p)), 2, C.white));
    }
  }

  buffChips(): string {
    const b = this.buffs, out: string[] = [];
    if (b.power) out.push(`+${b.power} power`);
    if (b.diag) out.push('diagonal');
    if (b.reach) out.push('reach');
    if (b.echo) out.push('echo');
    if (b.crown) out.push('crown');
    if (b.hush) out.push(`hush ${b.hush}`);
    if (!out.length) return '';
    return out.length > 1 ? `${out[0]} +${out.length - 1}` : out[0];
  }

  drawHand() {
    const L = this.L;
    const left = this.drawPile.length;
    const dx = L.deckX, dy = L.handY;
    const pdy = dy + 2;
    if (left > 0) for (let i = Math.min(3, left) - 1; i >= 0; i--) miniBack(dx + i, pdy + i);
    else { rect(dx, pdy, DECK_W, DECK_H, C.ink); frame(dx + 1, pdy + 1, DECK_W - 2, DECK_H - 2, C.r4); }
    text(String(left), dx + DECK_W / 2 + 1, pdy + DECK_H + 4, left ? C.text : C.dim, 'c');
    this.slots.forEach((s, i) => {
      if (!s.card) { frame(L.slotX[i] + 2, L.handY + 2, MINI_W - 4, MINI_H - 4, C.r3); return; }
      if (this.aim?.slot === i) { withAlpha(0.35, () => miniCard(s.card!, s.x.x, s.y.x)); return; }
      const x = s.x.x, y = s.y.x - s.lift.x;
      if (this.armed === i) { const k = (Math.sin(this.t / 200) + 1) / 2; frame(x - 2, y - 2, MINI_W + 4, MINI_H + 4, k > 0.5 ? C.goldDk : C.bronzeDk); }
      miniCard(s.card, x, y, { armed: i === this.armed });
      if (lastDevice === 'keys' || lastDevice === 'pad') text(lastDevice === 'keys' ? String(i + 1) : i === 0 ? 'LB' : i === this.slots.length - 1 ? 'RB' : '', x + MINI_W / 2, y + MINI_H + 4, C.dim, 'c');
    });
  }

  // bottom row: familiars left, discard pile centre, pause right, all on one centre line
  drawBottom() {
    const x0 = view.x0, y = this.L.bottomY, cy = y + 8;
    const fams = this.run?.d.familiars ?? [];
    for (let i = 0; i < 3; i++) {
      const fx = x0 + 6 + i * 24;
      if (fams[i]) { socket(fx, cy - 11, 22); familiarIcon(fams[i], fx - 1, cy - 12, this.t + i * 300, (this.famHop[fams[i]] ?? 0) * 5); }
      else { frame(fx + 3, cy - 8, 16, 16, C.r4); rect(fx + 10, cy - 1, 2, 2, C.r4); }
    }
    if (!this.menu.buttons[1].visible) {
      const dx = x0 + 94;
      rect(dx, cy - 7, 11, 14, C.ink); rect(dx + 1, cy - 6, 9, 12, C.r6); rect(dx + 2, cy - 5, 7, 10, C.r3);
      text(String(this.discard.length), dx + 15, cy - 3, C.text);
      for (let i = 0; i < DISCARDS_PER_ROUND; i++) diamond(dx + 34 + i * 7, cy, 2, i < this.discards ? C.red : C.r4, C.ink, false);
    }
    this.menu.draw();
  }

  // replaces the bottom row while a card is selected: its name and what it does
  drawInfo() {
    const slot = this.aim?.slot ?? this.armed;
    const card = this.cardOf(slot);
    if (!card) return;
    const def = SPELL[card.id];
    const x0 = view.x0, y = this.L.bottomY - 4;
    const k = ease.out(Math.min(1, this.infoT / 160));
    withAlpha(k, () => {
      const off = Math.round((1 - k) * 4);
      const w = this.aim ? 168 : 120;
      text(def.full.toUpperCase() + (card.up ? '+' : ''), x0 + 6, y + off, SCHOOL_COL[def.school]);
      const hint = def.target === 'none' ? 'tap again to play' : this.aim ? 'release on a gem' : 'drag onto a gem, or tap one';
      const lines = wrap(def.desc + (card.up ? ' +1 Power.' : ''), w);
      lines.slice(0, 4).forEach((l, i) => text(l, x0 + 6, y + 11 + i * 10 + off, C.text));
      text(hint, x0 + 6, y + 11 + Math.min(4, lines.length) * 10 + off, C.dim);
      if (!this.aim) this.infoMenu.draw();
    });
  }

  drawCastNote() {
    const n = this.castNote!;
    const k = Math.min(1, n.t / 140), out = n.t > 1200 ? 1 - (n.t - 1200) / 300 : 1;
    const y = this.L.boardY - 2 - Math.round((1 - ease.out(k)) * 6);
    withAlpha(k * out, () => {
      const w = Math.max(textWidth(n.title), textWidth(n.sub)) + 14;
      rect(view.x0 + 90 - w / 2, y, w, 24, C.ink);
      rect(view.x0 + 90 - w / 2, y, w, 1, n.color); rect(view.x0 + 90 - w / 2, y + 23, w, 1, n.color);
      text(n.title, view.x0 + 90, y + 4, n.color, 'c', false);
      text(n.sub, view.x0 + 90, y + 14, C.text, 'c', false);
    });
  }

  drawSprite(s: Sprite, bx: number, by: number, lifted = false) {
    if (s.alpha <= 0) return;
    let x = bx + s.x, y = by + s.y;
    if (s.wiggle > 0) x += Math.round(Math.sin(s.wiggle * 30) * 1.5);
    if (this.hint && this.hint.some(c => this.shown[c]?.id === s.id)) x += Math.sin(this.t / 70) > 0 ? 1 : 0;
    const scale = s.scale + (lifted ? 0.08 : 0);
    const sq = s.squash > 0 ? Math.round(s.squash * 1.5) : 0;
    withAlpha(s.alpha, () => {
      if (lifted) rect(x + 3, y + 22, 18, 2, C.ink);
      if (sq) {
        const sp = drawGemSquash(s.gem.color, s.gem.mark, s.gem.n, x, y, sq);
        void sp;
      } else drawGem(s.gem.color, s.gem.mark, s.gem.n, x, y - (lifted ? 2 : 0), scale);
      if (s.flash > 0.05) withAlpha(Math.min(1, s.flash), () => {
        const w = Math.round(24 * scale);
        ctx.drawImage(gemFlash(s.gem.color), Math.round(x + 12 - w / 2), Math.round(y + 12 - w / 2), w, w);
      });
    });
  }

  drawBrackets(x: number, y: number, col: string) {
    const k = Math.sin(this.t / 140) > 0 ? 0 : 1;
    x -= k; y -= k; const s = CELL + k * 2;
    for (const [px, py, dx, dy] of [[x, y, 1, 1], [x + s - 1, y, -1, 1], [x, y + s - 1, 1, -1], [x + s - 1, y + s - 1, -1, -1]]) {
      rect(px, py, 1, 1, C.ink);
      rect(Math.min(px, px + dx * 3), py, 4, 1, col); rect(px, Math.min(py, py + dy * 3), 1, 4, col);
    }
  }

  drawEffect(e: PlayScene['effects'][number], sx: number, sy: number) {
    const k = e.t / e.max;
    if (e.kind === 'beam' && e.cells) {
      const thick = k < 0.25 ? 3 : k < 0.6 ? 2 : 1;
      const cells = e.cells;
      const xs = cells.map(c => c[0]).concat(e.x), ys = cells.map(c => c[1]).concat(e.y);
      const x0 = Math.min(...xs) - 12, x1 = Math.max(...xs) + 12, y0 = Math.min(...ys) - 12, y1 = Math.max(...ys) + 12;
      // the beam grows outward from the origin over the first 30%
      const g = ease.out(Math.min(1, k / 0.3));
      if (e.axis === 'h') {
        const l = e.x - (e.x - x0) * g, r = e.x + (x1 - e.x) * g;
        rect(l + sx, e.y - thick + sy, r - l, thick * 2, k < 0.5 ? C.white : e.color);
        if (k < 0.6) rect(l + sx, e.y - thick - 1 + sy, r - l, 1, e.color), rect(l + sx, e.y + thick + sy, r - l, 1, e.color);
      } else {
        const t = e.y - (e.y - y0) * g, b = e.y + (y1 - e.y) * g;
        rect(e.x - thick + sx, t + sy, thick * 2, b - t, k < 0.5 ? C.white : e.color);
        if (k < 0.6) rect(e.x - thick - 1 + sx, t + sy, 1, b - t, e.color), rect(e.x + thick + sx, t + sy, 1, b - t, e.color);
      }
    } else if (e.kind === 'ring') {
      const R = Math.round(6 + ease.out(k) * ((e.r ?? 1) * 24 + 14));
      const col = k < 0.3 ? C.white : e.color;
      for (const w of [0, 2]) {
        const rr = R - w;
        if (rr <= 0) continue;
        frame(e.x - rr + sx, e.y - rr + sy, rr * 2, rr * 2, w ? C.ink : col);
      }
      // stepped corners make it read as a kiln burst, not a soft glow
      rect(e.x - R - 1 + sx, e.y - R - 1 + sy, 3, 3, col); rect(e.x + R - 2 + sx, e.y + R - 2 + sy, 3, 3, col);
    } else if (e.kind === 'moth' || e.kind === 'bolt') {
      const x1 = e.x1!, y1 = e.y1!;
      const p = ease.inOut(Math.min(1, k * 1.2));
      const mx = (e.x + x1) / 2, my = Math.min(e.y, y1) - 20;
      const qx = (1 - p) * (1 - p) * e.x + 2 * (1 - p) * p * mx + p * p * x1;
      const qy = (1 - p) * (1 - p) * e.y + 2 * (1 - p) * p * my + p * p * y1;
      if (e.kind === 'moth') {
        const wing = Math.sin(e.t / 30) > 0 ? 2 : 1;
        rect(qx - 1 + sx, qy - 1 + sy, 3, 3, C.white);
        rect(qx - 2 - wing + sx, qy - 2 + sy, wing + 1, 2, C.pink); rect(qx + 2 + sx, qy - 2 + sy, wing + 1, 2, C.pink);
        if (Math.random() < 0.5) burst(qx, qy, C.pink, 1, 0.3, 'spark');
      } else {
        // zigzag bolt between bells
        let px = e.x, py = e.y;
        const steps = 6;
        for (let i = 1; i <= steps; i++) {
          const t = i / steps;
          const nx = e.x + (x1 - e.x) * t + (i < steps ? (Math.random() - 0.5) * 8 : 0), ny = e.y + (y1 - e.y) * t + (i < steps ? (Math.random() - 0.5) * 8 : 0);
          const ln = Math.max(Math.abs(nx - px), Math.abs(ny - py));
          for (let j = 0; j <= ln; j++) rect(px + (nx - px) * j / Math.max(1, ln) + sx, py + (ny - py) * j / Math.max(1, ln) + sy, 1, 1, k < 0.5 ? C.white : e.color);
          px = nx; py = ny;
        }
      }
    } else if (e.kind === 'fuse') {
      const R = Math.round(ease.out(k) * 40);
      diamondRing(e.x + sx, e.y + sy, R, k < 0.4 ? C.white : C.gold);
      diamondRing(e.x + sx, e.y + sy, Math.max(0, R - 6), C.ember);
    }
  }

  drawBanner() {
    const b = this.banner!;
    const life = this.phase === 'won' || this.phase === 'lost' ? 99999 : b.life ?? 1500;
    if (b.t > life) { this.banner = null; return; }
    const kIn = ease.outBack(Math.min(1, b.t / 260));
    const kOut = b.t > life - 250 ? (life - b.t) / 250 : 1;
    const y = this.L.boardY + 70;
    withAlpha(Math.min(1, b.t / 120) * kOut, () => {
      rect(view.x0, y - 4, COL_W, 34, C.ink);
      rect(view.x0, y - 5, COL_W, 1, b.color); rect(view.x0, y + 30, COL_W, 1, b.color);
      const off = Math.round((1 - kIn) * 20);
      text(b.title, view.x0 + 90 - off, y + 3, b.color, 'c');
      text(b.sub, view.x0 + 90 + off, y + 16, C.text, 'c');
    });
  }

  drawInspect() {
    const ins = this.inspect!;
    const s = this.slots[ins.slot];
    if (!s?.card) { this.inspect = null; return; }
    const kIn = ease.out(Math.min(1, ins.t / 180));
    const kOut = ins.closing ? 1 - ins.closing / 140 : 1;
    const a = kIn * kOut;
    withAlpha(0.72 * a, () => rect(0, 0, view.W, view.H, C.ink));
    const bx = view.x0 + 90 - BIG_W / 2, by = this.L.boardY + 8 + Math.round((1 - kIn) * 10);
    withAlpha(a, () => { bigCard(s.card!, bx, by); this.inspectMenu.draw(); });
  }

  drawGemInspect() {
    const gi = this.inspectGem!;
    const g = this.shown[gi.cell];
    if (!g) { this.inspectGem = null; return; }
    const info = MARK_INFO[g.mark];
    const ch = this.chargeShown[gi.cell];
    const lines = [info.name.toUpperCase(), ...(g.mark === 'none' ? [] : [info.desc]), ...(ch ? [`Charge ${ch}: gems cleared here pay x${ch + 1} Ink.`] : [])];
    const x0 = view.x0;
    const y = this.L.boardY + rowOf(gi.cell) * CELL > this.L.boardY + 90 ? this.L.boardY + 6 : this.L.boardY + 120;
    const wrapLines = lines.slice(1).flatMap(l => wrapText(l, 150));
    const h = 16 + wrapLines.length * 10;
    withAlpha(Math.min(1, gi.t / 120), () => {
      rect(x0 + 8, y, 164, h, C.ink); frame(x0 + 9, y + 1, 162, h - 2, isThreat(g.mark) ? C.red : isHelper(g.mark) ? C.gold : C.r5);
      text(lines[0], x0 + 90, y + 4, isThreat(g.mark) ? C.red : C.gold, 'c', false);
      wrapLines.forEach((l, i) => text(l, x0 + 90, y + 15 + i * 10, C.text, 'c', false));
    });
    this.drawBrackets(this.L.boardX + colOf(gi.cell) * CELL, this.L.boardY + rowOf(gi.cell) * CELL, C.gold);
  }
}


function wrapText(s: string, w: number) { const max = Math.floor((w + 1) / 6); const out: string[] = []; let cur = ''; for (const word of s.split(' ')) { if (!cur) cur = word; else if ((cur + ' ' + word).length <= max) cur += ' ' + word; else { out.push(cur); cur = word; } } if (cur) out.push(cur); return out; }

function diamondRing(cx: number, cy: number, r: number, col: string) {
  if (r <= 0) return;
  ctx.fillStyle = col;
  for (let dy = -r; dy <= r; dy++) { const w = r - Math.abs(dy); ctx.fillRect(Math.round(cx - w), Math.round(cy + dy), 1, 1); ctx.fillRect(Math.round(cx + w), Math.round(cy + dy), 1, 1); }
}

function drawGemSquash(color: number, mark: Gem['mark'], n: number, x: number, y: number, sq: number) {
  // landing squash: wider and shorter for a frame or two, anchored at the bottom
  ctx.drawImage(gemSprite(color, mark, n), Math.round(x - sq), Math.round(y + sq * 2), 24 + sq * 2, 24 - sq * 2);
  void gemCenter;
}

function miniBack(x: number, y: number) {
  rect(x, y, DECK_W, DECK_H, C.ink);
  rect(x + 1, y + 1, DECK_W - 2, DECK_H - 2, C.bronze);
  rect(x + 2, y + 2, DECK_W - 4, DECK_H - 4, C.r3);
  frame(x + 3, y + 3, DECK_W - 6, DECK_H - 6, C.goldDk);
  diamond(x + DECK_W / 2, y + DECK_H / 2, 3, C.gold);
}
