// The board engine. Pure logic, no drawing. Two kinds of action go in:
//  - a swipe (plain match-3, optionally boosted by "next swipe" buffs), and
//  - a cast (a card played onto a gem: dye it, mark it, shatter it...).
// An ordered list of "beats" comes out (swap, morph, clear wave, fall, tick...). Each
// beat carries a board snapshot so the view can animate between them and always lands
// exactly where the rules say.
//
// The board starts plain. Special marks only come from cards (and threats from the
// encounter), so the player decides when the board gets wild.
import { Rng } from '../engine/rng';
import { SPELL } from './content';
import {
  N, Gem, Mark, idx, rowOf, colOf, inside, isBlaster, isHelper, isThreat, EMBER, FROST, JADE,
} from './types';

export type Snap = (Gem | null)[];

export type Fx =
  | { type: 'beam'; origin: number; cells: number[]; axis: 'h' | 'v'; depth: number; color: number }
  | { type: 'ring'; origin: number; r: number; depth: number; color: number }
  | { type: 'moth'; from: number; to: number; depth: number; color: number }
  | { type: 'bell'; from: number; to: number; depth: number; color: number }
  | { type: 'crack'; cell: number; depth: number }
  | { type: 'fuse'; origin: number; depth: number }
  | { type: 'strip'; cell: number; depth: number }
  | { type: 'dye'; from: number; cells: number[]; depth: number; color: number }
  | { type: 'quill'; from: number; to: number; depth: number };

export interface ClearCell { cell: number; gem: Gem; depth: number; matched: boolean }
export interface Pop { cell: number; text: string; color: 'ink' | 'power' | 'gold' }

export type Beat =
  | { k: 'swap'; a: number; b: number; snap: Snap }
  | { k: 'morph'; cells: number[]; snap: Snap; why: string }
  | { k: 'clear'; wave: number; cleared: ClearCell[]; fx: Fx[]; lines: number[][]; ink: number; power: number; snap: Snap; pops: Pop[] }
  | { k: 'fall'; snap: Snap; spawned: number[] }
  | { k: 'move'; snap: Snap }
  | { k: 'tick'; cells: number[]; snap: Snap; msg: string }
  | { k: 'shuffle'; snap: Snap }
  | { k: 'charge'; cells: number[]; charge: number[] };

// Effects from instant cards that wait for the next swipe.
export interface Buffs { power: number; crown: boolean; echo: boolean; diag: boolean; reach: boolean; hush: number }
export const noBuffs = (): Buffs => ({ power: 0, crown: false, echo: false, diag: false, reach: false, hush: 0 });

export interface ScoreCtx {
  familiars: string[];
  rules: string[];        // boss rule ids
  buffs?: Buffs;          // swipe only
  bonusPower?: number;    // e.g. upgraded card
  noTick?: boolean;
}

export interface SwipeResult {
  ok: boolean;
  reason?: string;
  beats: Beat[];
  ink: number;
  power: number;
  score: number;
  waves: number;
  broken: number;
  pearlDraw: boolean;
  crit: boolean;
  longest: number;
  swapsBonus: number;
  usedBuffs: boolean;
}

export interface BoardCfg {
  threats: Mark[];
  threatCount: number;      // threats placed at the start of a round
  creep: number;            // chance per swipe that a new threat appears (while below count)
}

export const INK_PER_GEM = 10;
export const CASCADE_INK = 5;      // falling chains: a small flat bonus
export const MAX_CHARGE = 5;
const MAX_WAVES = 14;
const THREAT_W: Partial<Record<Mark, number>> = { knot: 10, briar: 6, snuff: 4, press: 3 };

export class Board {
  g: Snap = new Array(N * N).fill(null);
  // Charge lives on the board's cells, not the gems. Lines of 4+ (and L/T shapes)
  // charge the cells they clear; gems cleared on charged cells pay more Ink.
  charge: number[] = new Array(N * N).fill(0);
  nextId = 1;
  constructor(public rng: Rng, public cfg: BoardCfg) {}

  snap(): Snap { return this.g.map(x => (x ? { ...x } : null)); }
  load(s: Snap) { this.g = s.map(x => (x ? { ...x } : null)); this.nextId = Math.max(1, ...s.map(x => (x ? x.id + 1 : 1))); }
  at(r: number, c: number) { return inside(r, c) ? this.g[idx(r, c)] : null; }

  // ------------------------------------------------------------------ generation
  makeGem(color?: number): Gem {
    return { id: this.nextId++, color: color ?? this.rng.int(5), mark: 'none', n: 0 };
  }
  private threatMark(): Mark { return this.rng.weighted(this.cfg.threats, m => THREAT_W[m] ?? 1); }
  private setMark(g: Gem, m: Mark) { g.mark = m; g.n = m === 'snuff' ? 3 : m === 'press' ? 2 : 0; }
  threatCount() { return this.g.filter(x => x && isThreat(x.mark)).length; }

  generate(keepCharge = false) {
    if (!keepCharge) this.charge = new Array(N * N).fill(0);
    for (let tries = 0; tries < 60; tries++) {
      this.g = new Array(N * N).fill(null);
      for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
        let color = this.rng.int(5);
        for (let k = 0; k < 6; k++) {
          const l1 = this.at(r, c - 1), l2 = this.at(r, c - 2), u1 = this.at(r - 1, c), u2 = this.at(r - 2, c);
          const bad = (l1 && l2 && l1.color === color && l2.color === color) || (u1 && u2 && u1.color === color && u2.color === color);
          if (!bad) break;
          color = (color + 1) % 5;
        }
        this.g[idx(r, c)] = this.makeGem(color);
      }
      if (this.cfg.threats.length) {
        const cells = this.rng.shuffle([...Array(N * N).keys()]).slice(0, this.cfg.threatCount);
        for (const i of cells) this.setMark(this.g[i]!, this.threatMark());
      }
      if (this.findLines().cells.size === 0 && this.hasMove()) return;
    }
  }

  // ------------------------------------------------------------------ matching
  // Lines of 3+ in a colour; wild gems count as any colour.
  findLines(): { cells: Set<number>; lines: number[][]; longest: number; longestColor: number } {
    const cells = new Set<number>();
    const lines: number[][] = [];
    let longest = 0, longestColor = -1;
    const scan = (get: (i: number, j: number) => number) => {
      for (let i = 0; i < N; i++) {
        for (let color = 0; color < 5; color++) {
          let run: number[] = [];
          const flush = () => {
            if (run.length >= 3 && run.some(ci => this.g[ci]!.mark !== 'wild')) {
              lines.push(run.slice());
              for (const ci of run) cells.add(ci);
              if (run.length > longest) { longest = run.length; longestColor = color; }
            }
            run = [];
          };
          for (let j = 0; j < N; j++) {
            const ci = get(i, j), gm = this.g[ci];
            if (gm && (gm.color === color || gm.mark === 'wild')) run.push(ci); else flush();
          }
          flush();
        }
      }
    };
    scan((r, c) => idx(r, c));
    scan((c, r) => idx(r, c));
    const seen = new Set<string>();
    const uniq = lines.filter(l => { const k = l.join(','); if (seen.has(k)) return false; seen.add(k); return true; });
    return { cells, lines: uniq, longest, longestColor };
  }

  canEndpoint(i: number) { const x = this.g[i]; return !!x && x.mark !== 'knot'; }

  swapMakesLine(a: number, b: number): boolean {
    const t = this.g[a]; this.g[a] = this.g[b]; this.g[b] = t;
    const ok = this.findLines().cells.size > 0;
    this.g[b] = this.g[a]; this.g[a] = t;
    return ok;
  }

  isPair(a: number, b: number) {
    const x = this.g[a], y = this.g[b];
    return !!x && !!y && isHelper(x.mark) && isHelper(y.mark);
  }

  legalSwap(a: number, b: number): boolean {
    if (!this.canEndpoint(a) || !this.canEndpoint(b)) return false;
    return this.isPair(a, b) || this.swapMakesLine(a, b);
  }

  findMove(): [number, number] | null {
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      const a = idx(r, c);
      if (c + 1 < N && this.legalSwap(a, idx(r, c + 1))) return [a, idx(r, c + 1)];
      if (r + 1 < N && this.legalSwap(a, idx(r + 1, c))) return [a, idx(r + 1, c)];
    }
    return null;
  }
  hasMove() { return this.findMove() !== null; }

  private blank(): SwipeResult {
    return { ok: false, beats: [], ink: 0, power: 1, score: 0, waves: 0, broken: 0, pearlDraw: false, crit: false, longest: 0, swapsBonus: 0, usedBuffs: false };
  }

  // ------------------------------------------------------------------ swipe
  resolveSwipe(from: number, to: number, sc: ScoreCtx): SwipeResult {
    const res = this.blank();
    const b = sc.buffs ?? noBuffs();
    const A = this.g[from], B = this.g[to];
    if (!A || !B) { res.reason = 'empty'; return res; }
    if (A.mark === 'knot' || B.mark === 'knot') { res.reason = 'knot'; return res; }
    const dr = Math.abs(rowOf(to) - rowOf(from)), dc = Math.abs(colOf(to) - colOf(from));
    const shapeOk = dr + dc === 1 || (b.diag && dr === 1 && dc === 1) || (b.reach && ((dr === 2 && dc === 0) || (dr === 0 && dc === 2)));
    if (!shapeOk) { res.reason = 'shape'; return res; }
    if (!this.isPair(from, to) && !this.swapMakesLine(from, to)) { res.reason = 'nomatch'; return res; }
    res.ok = true;
    res.usedBuffs = true;
    this.g[from] = B; this.g[to] = A;
    res.beats.push({ k: 'swap', a: from, b: to, snap: this.snap() });
    const pair = this.isPair(from, to);
    this.resolve(res, { landing: to, other: from, direct: [], pair, buffs: b }, sc);
    if (sc.rules.includes('warden') && this.charge.some(c => c > 0)) {
      const cells = [...Array(N * N).keys()].filter(i => this.charge[i] > 0);
      for (const i of cells) this.charge[i]--;
      res.beats.push({ k: 'charge', cells, charge: this.charge.slice() });
    }
    if (!sc.noTick && b.hush <= 0) this.tickThreats(res, new Set(sc.rules));
    this.creep(res);
    if (!this.hasMove()) { this.reshuffle(); res.beats.push({ k: 'shuffle', snap: this.snap() }); }
    return res;
  }

  // ------------------------------------------------------------------ cards
  // Which cells a card touches if dropped on `cell` (for the aim preview).
  spellCells(id: string, cell: number): number[] {
    const r = rowOf(cell), c = colOf(cell);
    const at = (rr: number, cc: number) => (inside(rr, cc) ? [idx(rr, cc)] : []);
    const plus = [...at(r, c), ...at(r - 1, c), ...at(r + 1, c), ...at(r, c - 1), ...at(r, c + 1)];
    const row = [...Array(N).keys()].map(k => idx(r, k));
    const col = [...Array(N).keys()].map(k => idx(k, c));
    switch (id) {
      case 'frost': case 'cinder': return plus;
      case 'moss': return [...at(r, c), ...at(r - 1, c), ...at(r - 2, c)];
      case 'hue': return [...at(r, c), ...at(r + 1, c), ...at(r + 2, c)];
      case 'hem': return [...at(r, c - 1), ...at(r, c), ...at(r, c + 1)];
      case 'broom': return [...at(r, c - 1), ...at(r, c), ...at(r, c + 1)];
      case 'twins': return [...at(r, c), ...at(r, c + 1)];
      case 'leaf': return [...at(r, c), ...at(r, c - 1), ...at(r, c + 1)];
      case 'salt': { const out: number[] = []; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) out.push(...at(r + i, c + j)); return out; }
      case 'brine': return col;
      case 'comet': return row.filter(i => colOf(i) >= c);
      case 'choir': case 'margin': return row;
      case 'tithe': { const g = this.g[cell]; return g ? [...Array(N * N).keys()].filter(i => this.g[i]?.color === g.color) : []; }
      case 'orrery': { const r0 = Math.min(r, N - 2), c0 = Math.min(c, N - 2); return [idx(r0, c0), idx(r0, c0 + 1), idx(r0 + 1, c0), idx(r0 + 1, c0 + 1)]; }
      case 'rubbing': case 'cross': case 'sigil': return plus;
      case 'ley': return row;
      case 'focus': case 'well': { const out: number[] = []; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) out.push(...at(r + i, c + j)); return out; }
      case 'ring': case 'nova': case 'halo': { const out: number[] = []; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) if (i || j) out.push(...at(r + i, c + j)); return case_halo(id, out, cell); }
      case 'swarm': return [...at(r, c - 1), ...at(r, c), ...at(r, c + 1)];
      case 'chime': { const g = this.g[cell]; if (!g) return []; return [cell, ...this.nearest(cell, i => i !== cell && this.g[i]!.color === g.color && !isThreat(this.g[i]!.mark), 2)]; }
      case 'storm': return [cell, ...this.nearest(cell, i => i !== cell && !isThreat(this.g[i]!.mark), 5)];
      case 'equinox': { const g = this.g[cell]; return g ? [...Array(N * N).keys()].filter(i => this.g[i]?.color === g.color && !isThreat(this.g[i]!.mark)) : []; }
      default: return at(r, c);
    }
  }

  nearest(from: number, ok: (i: number) => boolean, n: number): number[] {
    const d = (i: number) => Math.abs(rowOf(i) - rowOf(from)) + Math.abs(colOf(i) - colOf(from));
    return [...Array(N * N).keys()].filter(i => this.g[i] && ok(i)).sort((a, b) => d(a) - d(b) || a - b).slice(0, n);
  }

  // Can this card be dropped here? (reason shown to the player if not)
  canCast(id: string, cell: number): string | null {
    const g = this.g[cell];
    if (!g) return 'empty';
    if (id === 'rubbing' && (g.mark === 'none' || isThreat(g.mark))) return 'needs a marked gem';
    if (id === 'focus' && !this.spellCells(id, cell).some(i => this.charge[i] > 0 && this.charge[i] < MAX_CHARGE)) return 'no charge there';
    if ((id === 'salt' || id === 'brine') && !this.spellCells(id, cell).some(i => this.g[i] && isThreat(this.g[i]!.mark))) return 'no threats there';
    return null;
  }

  castSpell(id: string, cell: number, sc: ScoreCtx): SwipeResult {
    const res = this.blank();
    const why = this.canCast(id, cell);
    if (why) { res.reason = why; return res; }
    res.ok = true;
    const cells = this.spellCells(id, cell);
    const T = this.g[cell]!;
    const morph: number[] = [];
    const direct: number[] = [];
    const dye = (cs: number[], col: number) => { for (const i of cs) { const x = this.g[i]; if (x && x.mark !== 'knot') { x.color = col; morph.push(i); } } };
    const mark = (cs: number[], m: Mark) => { for (const i of cs) { const x = this.g[i]; if (x && !isThreat(x.mark)) { this.setMark(x, m); morph.push(i); } } };
    switch (id) {
      case 'frost': dye(cells, FROST); break;
      case 'cinder': dye(cells, EMBER); break;
      case 'moss': dye(cells, JADE); break;
      case 'hue': dye(cells, T.color); break;
      case 'hem': dye(cells, FROST); break;
      case 'wick': mark([cell], 'needleH'); break;
      case 'taper': mark([cell], 'needleV'); break;
      case 'kiln': mark([cell], 'kiln'); break;
      case 'lure': mark([cell], 'moth'); break;
      case 'bell': mark([cell], 'bell'); break;
      case 'leaf': mark(cells, 'leaf'); break;
      case 'twins': mark(cells, 'needleH'); break;
      case 'rubbing': mark(cells.filter(i => i !== cell), T.mark); break;
      case 'sigil': case 'ley': case 'focus': case 'well': {
        const add = (i: number, n: number) => { const b0 = this.charge[i]; this.charge[i] = Math.min(MAX_CHARGE, b0 + n); return this.charge[i] > b0; };
        const changed: number[] = [];
        for (const i of cells) {
          const n = id === 'focus' ? this.charge[i] : id === 'well' ? (i === cell ? 3 : 1) : 1;
          if (n > 0 && add(i, n)) changed.push(i);
        }
        if (!changed.length) { res.ok = false; res.reason = 'already charged'; return res; }
        res.beats.push({ k: 'charge', cells: changed, charge: this.charge.slice() });
        return res;
      }
      case 'ring': dye(cells, T.color); break;
      case 'swarm': mark(cells, 'moth'); break;
      case 'cross': for (const i of cells) { const x = this.g[i]; if (!x || isThreat(x.mark)) continue; this.setMark(x, i === cell ? 'kiln' : rowOf(i) === rowOf(cell) ? 'needleH' : 'needleV'); morph.push(i); } break;
      case 'chime': mark(cells, 'bell'); break;
      case 'halo': mark(cells.filter(i => i !== cell), 'leaf'); mark([cell], 'kiln'); break;
      case 'nova': direct.push(...cells.filter(i => i !== cell)); break;
      case 'storm': { const kinds: Mark[] = ['needleH', 'needleV', 'kiln', 'moth']; for (const i of cells) { const x = this.g[i]; if (x && !isThreat(x.mark)) { this.setMark(x, this.rng.pick(kinds)); morph.push(i); } } break; }
      case 'equinox': for (const i of cells) { const x = this.g[i]; if (x) { this.setMark(x, (rowOf(i) + colOf(i)) % 2 ? 'needleV' : 'needleH'); morph.push(i); } } break;
      case 'salt': case 'brine': for (const i of cells) { const x = this.g[i]; if (x && isThreat(x.mark)) { this.setMark(x, 'none'); morph.push(i); } } break;
      case 'choir': for (const i of cells) { const x = this.g[i]; if (x && x.color === FROST) { x.color = EMBER; morph.push(i); } } break;
      case 'knuckle': case 'broom': case 'comet': case 'tithe': direct.push(...cells); break;
      case 'margin': {
        const r = rowOf(cell); const row = [...Array(N)].map((_, c) => this.g[idx(r, c)]);
        for (let c = 0; c < N; c++) this.g[idx(r, (c + 1) % N)] = row[c];
        res.beats.push({ k: 'move', snap: this.snap() });
        break;
      }
      case 'orrery': {
        const [a, b, d, c] = cells; // tl, tr, bl, br -> rotate clockwise
        const t = this.g[d]; this.g[d] = this.g[c]; this.g[c] = this.g[b]; this.g[b] = this.g[a]; this.g[a] = t;
        res.beats.push({ k: 'move', snap: this.snap() });
        break;
      }
    }
    if (morph.length) res.beats.push({ k: 'morph', cells: morph, snap: this.snap(), why: id });
    // a cast can complete lines or shatter gems; resolve the board either way
    this.resolve(res, { landing: cell, other: cell, direct, pair: false, buffs: noBuffs() }, sc);
    if (!this.hasMove()) { this.reshuffle(); res.beats.push({ k: 'shuffle', snap: this.snap() }); }
    return res;
  }

  // ------------------------------------------------------------------ resolution
  private resolve(res: SwipeResult, a: { landing: number; other: number; direct: number[]; pair: boolean; buffs: Buffs }, sc: ScoreCtx) {
    const fams = new Set(sc.familiars), rules = new Set(sc.rules);
    const opening = this.findLines();
    res.longest = opening.longest;
    // Power comes from the shape you made: 3 -> 1, 4 -> 2, 5+ -> 3, and +1 for an L/T.
    let power = opening.longest >= 5 ? 3 : opening.longest === 4 ? 2 : 1;
    const pops: Pop[] = [];
    const lineCount = new Map<number, number>();
    for (const l of opening.lines) for (const ci of l) lineCount.set(ci, (lineCount.get(ci) ?? 0) + 1);
    const crossing = [...lineCount.values()].some(v => v > 1);
    if (crossing) { power += 1; pops.push({ cell: a.landing, text: 'CROSS +1', color: 'power' }); }
    if (fams.has('hare') && opening.longestColor === FROST) { power += 1; pops.push({ cell: a.landing, text: 'HARE +1', color: 'power' }); }
    power += a.buffs.power + (sc.bonusPower ?? 0);
    let mult = 1;
    if (fams.has('toad') && opening.longest >= 5) mult *= 2;
    if (fams.has('die') && this.rng.chance(1 / 6)) { mult *= 2; res.crit = true; }

    let echoLeft = a.buffs.echo;
    let firedAny = false;
    let pearlUsed = false;
    let ink = 0, wave = 0;

    for (; wave < MAX_WAVES; wave++) {
      const lines = wave === 0 ? opening : this.findLines();
      const fusion = wave === 0 && a.pair;
      if (lines.cells.size === 0 && !(wave === 0 && (a.direct.length || fusion))) break;
      const hits = new Map<number, { depth: number; matched: boolean }>();
      const fx: Fx[] = [];
      const fired = new Set<number>();
      const queue: { cell: number; depth: number }[] = [];
      const stripped = new Set<number>();
      const addHit = (ci: number, depth: number, matched = false) => {
        const gm = this.g[ci];
        if (!gm) return;
        if (gm.mark === 'briar' && !matched) {
          if (!stripped.has(ci) && !hits.has(ci)) { stripped.add(ci); fx.push({ type: 'strip', cell: ci, depth }); }
          return;
        }
        const prev = hits.get(ci);
        if (prev) { if (depth < prev.depth) prev.depth = depth; if (matched) prev.matched = true; return; }
        hits.set(ci, { depth, matched });
        if (isHelper(gm.mark) && !fired.has(ci)) queue.push({ cell: ci, depth });
      };
      for (const ci of lines.cells) addHit(ci, 0, true);
      if (wave === 0) for (const ci of a.direct) { addHit(ci, 0); fx.push({ type: 'crack', cell: ci, depth: 0 }); }

      if (fusion) {
        const ga = this.g[a.landing]!, gb = this.g[a.other]!;
        fired.add(a.landing); fired.add(a.other);
        hits.set(a.landing, { depth: 0, matched: false }); hits.set(a.other, { depth: 0, matched: false });
        fx.push({ type: 'fuse', origin: a.landing, depth: 0 });
        power += 1; firedAny = true;
        pops.push({ cell: a.landing, text: 'FUSE +1', color: 'power' });
        this.fuse(ga, gb, a.landing, a.other, fx, addHit, fams);
      }

      while (queue.length) {
        queue.sort((p, q) => p.depth - q.depth);
        const { cell, depth } = queue.shift()!;
        if (fired.has(cell)) continue;
        fired.add(cell);
        const gm = this.g[cell];
        if (!gm) continue;
        if (isBlaster(gm.mark)) firedAny = true;
        const d1 = depth + 1;
        const ray = (dr2: number, dc2: number, axis: 'h' | 'v') => {
          const cells: number[] = [];
          for (const s of [-1, 1]) {
            let r = rowOf(cell) + dr2 * s, c = colOf(cell) + dc2 * s, dist = 1;
            while (inside(r, c)) {
              const ci = idx(r, c);
              cells.push(ci);
              const isBriar = this.g[ci]?.mark === 'briar';
              addHit(ci, d1 + Math.floor(dist / 3));
              if (isBriar) break;
              r += dr2 * s; c += dc2 * s; dist++;
            }
          }
          fx.push({ type: 'beam', origin: cell, cells, axis, depth, color: gm.color });
        };
        switch (gm.mark) {
          case 'needleH': ray(0, 1, 'h'); if (echoLeft) { echoLeft = false; ray(1, 0, 'v'); } break;
          case 'needleV': ray(1, 0, 'v'); if (echoLeft) { echoLeft = false; ray(0, 1, 'h'); } break;
          case 'kiln':
            for (let r = -1; r <= 1; r++) for (let c = -1; c <= 1; c++) if (inside(rowOf(cell) + r, colOf(cell) + c)) addHit(idx(rowOf(cell) + r, colOf(cell) + c), d1);
            fx.push({ type: 'ring', origin: cell, r: 1, depth, color: gm.color });
            break;
          case 'moth': {
            const targets = this.mothTargets(cell, hits, fams.has('mothq') ? 2 : 1);
            for (const t of targets) { fx.push({ type: 'moth', from: cell, to: t, depth, color: gm.color }); addHit(t, d1 + 1); }
            break;
          }
          case 'bell': {
            let best = -1, bd = 99;
            for (let i = 0; i < N * N; i++) {
              const o = this.g[i];
              if (i === cell || !o || o.color !== gm.color || !isHelper(o.mark) || fired.has(i) || hits.has(i)) continue;
              const d = Math.abs(rowOf(i) - rowOf(cell)) + Math.abs(colOf(i) - colOf(cell));
              if (d < bd) { bd = d; best = i; }
            }
            if (best >= 0) { fx.push({ type: 'bell', from: cell, to: best, depth, color: gm.color }); addHit(best, d1); }
            break;
          }
        }
      }
      for (const ci of stripped) if (!hits.has(ci)) { const o = this.g[ci]; if (o) o.mark = 'none'; }

      let waveInk = 0;
      const cleared: ClearCell[] = [];
      for (const [ci, h] of hits) {
        const gm = this.g[ci];
        if (!gm) continue;
        cleared.push({ cell: ci, gem: { ...gm }, depth: h.depth, matched: h.matched });
        let v = wave === 0 || fams.has('wisp') ? INK_PER_GEM * (1 + this.charge[ci]) : CASCADE_INK;
        if (rules.has('maw') && gm.color === EMBER) v = 0;
        if (gm.mark === 'leaf') v *= fams.has('beetle') ? 3 : 2;
        if (gm.mark === 'pearl') { if (!pearlUsed) { pearlUsed = true; res.pearlDraw = true; pops.push({ cell: ci, text: 'DRAW', color: 'gold' }); } else v *= 2; }
        if (fams.has('imp') && gm.color === EMBER) v += 5;
        if (fams.has('eel') && fired.has(ci) && isHelper(gm.mark)) v += 8;
        waveInk += v;
      }
      ink += waveInk;
      res.broken += cleared.length;
      for (const ci of hits.keys()) this.g[ci] = null;
      if (a.buffs.crown && wave === 0 && firedAny) { mult *= 3; pops.push({ cell: a.landing, text: 'CROWN x3', color: 'power' }); }
      res.beats.push({ k: 'clear', wave, cleared, fx, lines: lines.lines, ink, power: power * mult, snap: this.snap(), pops: pops.splice(0) });
      if (wave === 0) {
        const gain = new Map<number, number>();
        for (const l of lines.lines) {
          const g = l.length >= 5 ? 2 : l.length === 4 ? 1 : 0;
          for (const ci of l) if (g) gain.set(ci, Math.max(gain.get(ci) ?? 0, g));
        }
        for (const [ci, n] of lineCount) if (n > 1) for (const l of lines.lines) if (l.includes(ci)) for (const cj of l) gain.set(cj, Math.max(gain.get(cj) ?? 0, 1) + (cj === ci ? 1 : 0));
        if (fams.has('owl')) for (const ci of [...gain.keys()]) gain.set(ci, gain.get(ci)! + 1);
        const cells: number[] = [];
        for (const [ci, gn] of gain) { const before = this.charge[ci]; this.charge[ci] = Math.min(MAX_CHARGE, before + gn); if (this.charge[ci] > before) cells.push(ci); }
        if (cells.length) res.beats.push({ k: 'charge', cells, charge: this.charge.slice() });
      }

      const spawned: number[] = [];
      for (let c = 0; c < N; c++) {
        let write = N - 1;
        for (let r = N - 1; r >= 0; r--) {
          const x = this.g[idx(r, c)];
          if (x) { this.g[idx(r, c)] = null; this.g[idx(write, c)] = x; write--; }
        }
        for (let r = write; r >= 0; r--) { const ng = this.makeGem(); this.g[idx(r, c)] = ng; spawned.push(ng.id); }
      }
      res.beats.push({ k: 'fall', snap: this.snap(), spawned });
    }
    res.waves = wave;
    res.ink = ink;
    res.power = power * mult;
    res.score = ink * res.power;
  }

  private fuse(ga: Gem, gb: Gem, at: number, other: number, fx: Fx[], addHit: (ci: number, d: number) => void, fams: Set<string>) {
    const r0 = rowOf(at), c0 = colOf(at);
    const line = (r: number, c: number, axis: 'h' | 'v', depth: number) => {
      const cells: number[] = [];
      for (let k = 0; k < N; k++) { const ci = axis === 'h' ? idx(r, k) : idx(k, c); cells.push(ci); addHit(ci, depth + Math.floor(Math.abs(axis === 'h' ? k - c : k - r) / 3)); }
      fx.push({ type: 'beam', origin: idx(r, c), cells, axis, depth, color: ga.color });
    };
    const block = (r: number, c: number, rad: number, depth: number) => {
      for (let dr = -rad; dr <= rad; dr++) for (let dc = -rad; dc <= rad; dc++) if (inside(r + dr, c + dc)) addHit(idx(r + dr, c + dc), depth + Math.max(Math.abs(dr), Math.abs(dc)));
      fx.push({ type: 'ring', origin: idx(r, c), r: rad, depth, color: ga.color });
    };
    const isNeedle = (m: Mark) => m === 'needleH' || m === 'needleV';
    const ma = ga.mark, mb = gb.mark;
    if (!(isBlaster(ma) && isBlaster(mb))) {
      for (const [gm, ci] of [[ga, at], [gb, other]] as const) {
        if (gm.mark === 'needleH') line(rowOf(ci), colOf(ci), 'h', 1);
        else if (gm.mark === 'needleV') line(rowOf(ci), colOf(ci), 'v', 1);
        else if (gm.mark === 'kiln') block(rowOf(ci), colOf(ci), 1, 1);
        else if (gm.mark === 'moth') { for (const x of this.mothTargets(ci, new Map(), fams.has('mothq') ? 2 : 1)) { fx.push({ type: 'moth', from: ci, to: x, depth: 1, color: gm.color }); addHit(x, 2); } }
        else if (gm.mark === 'bell') block(rowOf(ci), colOf(ci), 1, 1);
      }
      return;
    }
    if (isNeedle(ma) && isNeedle(mb)) { line(r0, c0, 'h', 1); line(r0, c0, 'v', 1); return; }
    if ((isNeedle(ma) && mb === 'kiln') || (ma === 'kiln' && isNeedle(mb))) {
      const axis = (isNeedle(ma) ? ma : mb) === 'needleH' ? 'h' : 'v';
      for (const d of [-1, 0, 1]) { const r = axis === 'h' ? r0 + d : r0, c = axis === 'h' ? c0 : c0 + d; if (inside(r, c)) line(r, c, axis, 1); }
      return;
    }
    if (ma === 'kiln' && mb === 'kiln') { block(r0, c0, 2, 1); return; }
    if (ma === 'moth' && mb === 'moth') {
      for (const t of this.mothTargets(at, new Map(), 2)) { fx.push({ type: 'moth', from: at, to: t, depth: 1, color: ga.color }); block(rowOf(t), colOf(t), 1, 2); }
      return;
    }
    const partner = ma === 'moth' ? mb : ma;
    const [t] = this.mothTargets(at, new Map(), 1);
    const target = t ?? at;
    fx.push({ type: 'moth', from: at, to: target, depth: 1, color: ga.color });
    if (partner === 'kiln') block(rowOf(target), colOf(target), 1, 2);
    else line(rowOf(target), colOf(target), partner === 'needleH' ? 'h' : 'v', 2);
  }

  mothTargets(from: number, hits: Map<number, unknown>, count: number): number[] {
    const out: number[] = [];
    const dist = (i: number) => Math.abs(rowOf(i) - rowOf(from)) + Math.abs(colOf(i) - colOf(from));
    const pickFrom = (pred: (g: Gem) => boolean) => {
      const cands: number[] = [];
      for (let i = 0; i < N * N; i++) { const o = this.g[i]; if (o && i !== from && !hits.has(i) && !out.includes(i) && pred(o)) cands.push(i); }
      cands.sort((p, q) => dist(p) - dist(q) || p - q);
      return cands;
    };
    for (const i of pickFrom(g => isThreat(g.mark))) { if (out.length >= count) break; out.push(i); }
    if (out.length < count) for (const i of pickFrom(g => isBlaster(g.mark))) { if (out.length >= count) break; out.push(i); }
    if (out.length < count) for (const i of pickFrom(() => true)) { if (out.length >= count) break; out.push(i); }
    return out;
  }

  private tickThreats(res: SwipeResult, rules: Set<string>) {
    const changed: number[] = [];
    let msg = '';
    for (let i = 0; i < N * N; i++) {
      const o = this.g[i];
      if (!o) continue;
      if (o.mark === 'snuff') {
        o.n--; changed.push(i);
        if (o.n <= 0) {
          let best = -1, bd = 99;
          for (let j = 0; j < N * N; j++) {
            const t = this.g[j];
            if (!t || !isHelper(t.mark)) continue;
            const d = Math.abs(rowOf(i) - rowOf(j)) + Math.abs(colOf(i) - colOf(j));
            if (d < bd) { bd = d; best = j; }
          }
          if (best >= 0) { this.g[best]!.mark = 'none'; changed.push(best); msg = 'A snuffbell erased a mark'; }
          else { // nothing to erase: it binds itself into a knot instead
            msg = 'A snuffbell rang';
          }
          o.mark = best >= 0 ? 'none' : 'knot'; o.n = 0;
        }
      } else if (o.mark === 'press') {
        o.n--; changed.push(i);
        if (o.n <= 0) {
          o.n = 2;
          if (this.g.filter(x => x?.mark === 'knot').length < 5) {
            for (const [dr, dc] of [[-1, 0], [0, 1], [1, 0], [0, -1]]) {
              const t = this.at(rowOf(i) + dr, colOf(i) + dc);
              if (t && t.mark === 'none') { t.mark = 'knot'; changed.push(idx(rowOf(i) + dr, colOf(i) + dc)); msg = 'The press bound a gem'; break; }
            }
          }
        }
      }
    }
    if (changed.length) res.beats.push({ k: 'tick', cells: changed, snap: this.snap(), msg });
    void rules;
  }

  // the encounter slowly pushes threats back onto the board
  private creep(res: SwipeResult) {
    if (!this.cfg.threats.length || this.threatCount() >= this.cfg.threatCount || !this.rng.chance(this.cfg.creep)) return;
    const plains = [...Array(N * N).keys()].filter(i => this.g[i]?.mark === 'none');
    if (!plains.length) return;
    const i = this.rng.pick(plains);
    this.setMark(this.g[i]!, this.threatMark());
    res.beats.push({ k: 'tick', cells: [i], snap: this.snap(), msg: '' });
  }

  bindRandom(n: number): Beat | null {
    const plains = [];
    for (let i = 0; i < N * N; i++) if (this.g[i]?.mark === 'none') plains.push(i);
    this.rng.shuffle(plains);
    const cells = plains.slice(0, n);
    for (const i of cells) this.g[i]!.mark = 'knot';
    return cells.length ? { k: 'tick', cells, snap: this.snap(), msg: 'Knots creep in' } : null;
  }

  // A board must always be playable: shuffle, and if threats still block every move,
  // lift them one by one until a move exists.
  reshuffle() {
    const gems = this.g.filter(Boolean) as Gem[];
    for (let t = 0; t < 50; t++) {
      this.rng.shuffle(gems);
      for (let i = 0; i < N * N; i++) this.g[i] = gems[i];
      if (this.findLines().cells.size === 0 && this.hasMove()) return;
    }
    const threats = this.rng.shuffle([...Array(N * N).keys()].filter(i => this.g[i] && isThreat(this.g[i]!.mark)));
    for (const i of threats) {
      this.setMark(this.g[i]!, 'none');
      if (this.hasMove() && this.findLines().cells.size === 0) return;
    }
    const n = this.cfg.threatCount;
    this.cfg.threatCount = Math.min(n, 4);
    this.generate(true);
    this.cfg.threatCount = n;
  }
}

function case_halo(id: string, ring: number[], cell: number) { return id === 'halo' ? [...ring, cell] : ring; }

export function isInstant(id: string) { return SPELL[id].target === 'none'; }
