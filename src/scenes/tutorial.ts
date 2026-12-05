// Interactive tutorial: scripted boards that teach one idea at a time, with a coach
// panel, a ghost finger showing the move, and only the taught action allowed. It ends
// with a short real round.
import { view } from '../engine/display';
import { C, rect, text, wrap, withAlpha, frame } from '../engine/gfx';
import { ease } from '../engine/ease';
import { sfx } from '../engine/audio';
import { records, saveRecords } from '../engine/store';
import { Rng } from '../engine/rng';
import { BoardCfg } from '../game/board';
import { idx, Gem, Mark, CELL } from '../game/types';
import { director } from './scene';
import { PlayScene } from './play';
import { toTitle } from './flow';
import { floatText } from '../ui/fx';

type Cell = [number, number];
type Wait =
  | 'tap'
  | { swipe: [Cell, Cell] }
  | { cast: string; at?: Cell }      // play this card (on this cell, if given)
  | 'free';

type Step = { text: string; pos?: 'top' | 'bottom'; board?: Record<string, string>; hand?: string[]; wait: Wait; free?: { target: number; swaps: number; deck: string[] } };

const TOK: Record<string, number> = { r: 0, y: 1, g: 2, j: 2, b: 3, v: 4 };
const MK: Record<string, Mark> = { '.': 'none', h: 'needleH', v: 'needleV', k: 'kiln', m: 'moth', x: 'knot', l: 'leaf' };

const STEPS: Step[] = [
  { text: 'Welcome to Grimoire. Each round, score enough to break the ward before your swaps run out.', wait: 'tap', pos: 'bottom' },
  { text: 'Swipe a gem into its neighbour to line up 3 or more of one colour.', wait: { swipe: [[2, 3], [3, 3]] }, pos: 'bottom',
    board: { '3,1': 'r.', '3,2': 'r.', '2,3': 'r.', '3,3': 'y.', '3,4': 'r.' } },
  { text: 'Cards add the magic. Drag WICK onto the glowing gem to turn it into a row needle.', wait: { cast: 'wick', at: [4, 2] }, pos: 'top', hand: ['wick'],
    board: { '4,2': 'g.', '4,3': 'g.', '3,4': 'g.', '4,4': 'b.', '4,6': 'vx' } },
  { text: 'Now swipe to match the needle. It cuts its whole row, knot and all.', wait: { swipe: [[3, 4], [4, 4]] }, pos: 'top' },
  { text: 'Lines of 4 or more charge the cells they clear. Make a line of 4.', wait: { swipe: [[4, 2], [5, 2]] }, pos: 'top',
    board: { '5,0': 'b.', '5,1': 'b.', '4,2': 'b.', '5,2': 'r.', '5,3': 'b.' } },
  { text: 'Charged cells glow. Gems cleared on them pay x2, x3 and more. Build charge, then cash it in.', wait: 'tap', pos: 'top' },
  { text: 'SIGIL charges cells directly. Drag it onto the glowing gem.', wait: { cast: 'sigil', at: [2, 3] }, pos: 'top', hand: ['sigil'] },
  { text: 'Some cards play instantly and boost your next swipe. Tap GILD, then tap it again.', wait: { cast: 'gild' }, pos: 'top', hand: ['gild'] },
  { text: 'Swipe two marked gems into each other and they fuse into a huge blast.', wait: { swipe: [[3, 2], [3, 3]] }, pos: 'bottom',
    board: { '3,2': 'rk', '3,3': 'bv' } },
  { text: 'Dark-rimmed gems are threats: knots cannot be swiped. Drag SALT onto them to lift them.', wait: { cast: 'salt', at: [2, 3] }, pos: 'top', hand: ['salt'],
    board: { '2,3': 'yx', '2,2': 'rx', '3,3': 'bx' } },
  { text: 'You draw a card after every swipe. Hold a card to read it. Score = Ink (gems, x charge) x Power (line shape).', wait: 'tap', pos: 'top' },
  { text: 'Last lesson: a real ward. Break 1,200 in 12 swaps.', wait: 'free', pos: 'top',
    free: { target: 1200, swaps: 12, deck: ['sigil', 'wick', 'kiln', 'frost', 'sigil', 'cross', 'taper', 'gild'] } },
];

export class TutorialScript {
  cfg: BoardCfg = { threats: [], threatCount: 0, creep: 0 };
  step = 0;
  play!: PlayScene;
  blocking = false;
  highlight: number[] = [];
  t = 0;
  done = false;
  get stepLabel() { return `${this.step + 1}/${STEPS.length}`; }
  get cur() { return STEPS[this.step]; }

  attach(p: PlayScene) { this.play = p; this.load(0, true); }

  private presetBoard(st: Step) {
    const b = this.play.board;
    b.rng = new Rng(77 + this.step * 13);
    b.cfg = this.cfg;
    b.generate();
    if (!st.board) return;
    const fixed = new Set<number>();
    for (const [k, tok] of Object.entries(st.board)) {
      const [r, c] = k.split(',').map(Number);
      const i = idx(r, c);
      b.g[i] = { id: b.nextId++, color: TOK[tok[0]] ?? 0, mark: MK[tok[1]] ?? 'none', n: 0 } as Gem;
      fixed.add(i);
    }
    for (let guard = 0; guard < 200; guard++) {
      const lines = b.findLines();
      if (!lines.cells.size) break;
      const free = [...lines.cells].filter(i => !fixed.has(i));
      if (!free.length) break;
      b.g[free[0]]!.color = (b.g[free[0]]!.color + 1 + (guard % 3)) % 5;
    }
  }

  load(s: number, first = false) {
    this.step = s;
    this.t = 0;
    const st = STEPS[s];
    const p = this.play;
    if (st.board || first || st.wait === 'free') {
      if (st.wait === 'free') {
        p.board.cfg = { threats: ['knot'], threatCount: 2, creep: 0.2 };
        p.board.rng = new Rng(9001);
        p.board.generate();
      } else this.presetBoard(st);
      p.shown = p.board.snap();
      p.chargeShown = p.board.charge.slice();
      if (!first) p.spawnSprites(true);
    }
    const hand = st.hand ?? (st.free ? st.free.deck : null);
    if (hand) {
      p.armed = -1;
      p.slots.forEach(sl => (sl.card = null));
      p.drawPile = hand.slice().reverse().map((id, i) => ({ uid: 900 + s * 20 + i, id, up: false }));
      p.discard = [];
      if (!first) p.dealUp(3);
    }
    if (st.free) { p.target = st.free.target; p.swaps = p.swapsStart = st.free.swaps; p.score = 0; p.scoreShown = 0; }
    else { p.target = 100; p.swaps = 99; }
    this.blocking = st.wait === 'tap';
    const w = st.wait;
    this.highlight = typeof w === 'object' && 'swipe' in w ? w.swipe.map(([r, c]) => idx(r, c))
      : typeof w === 'object' && 'cast' in w && w.at ? [idx(w.at[0], w.at[1])] : [];
  }

  allowSwipe(a: number, b: number): boolean {
    const w = this.cur.wait;
    if (w === 'free') return true;
    if (typeof w !== 'object' || !('swipe' in w)) { this.nudge(); return false; }
    const [[r1, c1], [r2, c2]] = w.swipe;
    const A = idx(r1, c1), B = idx(r2, c2);
    if ((a === A && b === B) || (a === B && b === A)) return true;
    this.nudge(); return false;
  }
  allowCast(id: string, cell: number): boolean {
    const w = this.cur.wait;
    if (w === 'free') return true;
    if (typeof w !== 'object' || !('cast' in w) || w.cast !== id) { this.nudge(); return false; }
    if (w.at && cell !== idx(w.at[0], w.at[1])) { floatText(view.x0 + 90, this.play.L.boardY - 4, 'THE GLOWING GEM', C.gold); this.nudge(); return false; }
    return true;
  }
  nudge() { this.t = Math.min(this.t, 400); sfx.error(); }

  onArm(_id: string | null) {}
  onResolve(_kind: 'swipe' | 'cast') { this.highlight = []; }
  onCast(id: string) {
    const w = this.cur.wait;
    // instant cards resolve immediately (no board beats), so advance here
    if (typeof w === 'object' && 'cast' in w && w.cast === id && !w.at) { this.highlight = []; setTimeout(() => this.advance(), 600); }
  }
  afterResolve(_kind: 'swipe' | 'cast') {
    const st = this.cur;
    const p = this.play;
    if (st.wait === 'free') {
      if (p.score >= p.target) { this.finish(); return; }
      if (p.swaps <= 0 && !p.slots.some(s => s.card)) { floatText(view.x0 + 90, p.L.boardY + 80, 'SO CLOSE. AGAIN!', C.gold, { max: 1400 }); this.load(this.step); }
      return;
    }
    setTimeout(() => this.advance(), 350);
  }
  tap() { if (this.blocking && this.t > 300) { sfx.tap(); this.advance(); } }
  advance() { if (this.step + 1 < STEPS.length) this.load(this.step + 1); }
  finish() {
    if (this.done) return;
    this.done = true;
    records.tutorialDone = true; saveRecords();
    this.play.onRoundEnd = () => toTitle();
    this.play.win();
  }

  update(dt: number) { this.t += dt; }

  draw() {
    if (this.done) return;
    const st = this.cur;
    const p = this.play;
    const x0 = view.x0;
    const lines = wrap(st.text, 160);
    const h = 10 + lines.length * 10 + (this.blocking ? 12 : 0);
    const y = st.pos === 'top' ? p.L.top + 30 : Math.min(view.H - view.safe.b - h - 4, p.L.handY - 4);
    const k = ease.out(Math.min(1, this.t / 260));
    withAlpha(k, () => {
      rect(x0 + 4, y, 172, h, C.ink);
      frame(x0 + 5, y + 1, 170, h - 2, C.gold);
      rect(x0 + 5, y + 1, 170, 1, C.goldLt);
      lines.forEach((l, i) => text(l, x0 + 90, y + 5 + i * 10, C.text, 'c', false));
      if (this.blocking && Math.sin(this.t / 220) > -0.4) text('tap to continue', x0 + 90, y + h - 11, C.gold, 'c', false);
    });
    const w = st.wait;
    if (p.phase !== 'idle' || this.t < 600) return;
    const finger = (fx: number, fy: number, press: boolean, a = 1) => withAlpha(a, () => {
      rect(fx - 3, fy - 3, 7, 9, C.ink); rect(fx - 2, fy - 2, 5, 7, press ? C.gold : C.white); rect(fx - 2, fy + 4, 5, 3, C.parch);
    });
    if (typeof w === 'object' && 'swipe' in w) {
      const [[r1, c1], [r2, c2]] = w.swipe;
      const cyc = ((this.t - 600) % 1500) / 1500;
      const m = cyc < 0.2 ? 0 : cyc < 0.65 ? ease.inOut((cyc - 0.2) / 0.45) : 1;
      finger(p.L.boardX + (c1 + (c2 - c1) * m) * CELL + 14, p.L.boardY + (r1 + (r2 - r1) * m) * CELL + 16, cyc > 0.12 && cyc < 0.7, cyc > 0.85 ? (1 - cyc) / 0.15 : 1);
    } else if (typeof w === 'object' && 'cast' in w) {
      const slot = p.slots.findIndex(s => s.card?.id === w.cast);
      if (slot < 0) return;
      const sx = p.slots[slot].x.x + 19, sy = p.L.handY + 20;
      if (w.at) {
        // drag from the card up to the target gem
        const tx = p.L.boardX + w.at[1] * CELL + 14, ty = p.L.boardY + w.at[0] * CELL + 16;
        const cyc = ((this.t - 600) % 1800) / 1800;
        const m = cyc < 0.15 ? 0 : cyc < 0.7 ? ease.inOut((cyc - 0.15) / 0.55) : 1;
        finger(sx + (tx - sx) * m, sy + (ty - sy) * m, cyc > 0.1 && cyc < 0.75, cyc > 0.85 ? (1 - cyc) / 0.15 : 1);
      } else {
        const bob = Math.round(Math.sin(this.t / 180) * 2);
        finger(sx, sy + bob, Math.sin(this.t / 180) > 0.6);
      }
    }
  }
}

export function startTutorial() {
  director.popTo(director.base!);
  const play = new PlayScene({ run: null, kind: 'fight', tutorial: new TutorialScript() });
  play.onRoundEnd = () => toTitle();
  director.set(play);
}
