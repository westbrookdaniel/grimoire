// Run state: deck, gold, familiars, the map of the current place, targets and rewards.
// Saved between rounds; a closed app resumes at the start of the round it left.
import { Rng, hashString } from '../engine/rng';
import { saveRun, clearRun, loadRun, records, saveRecords } from '../engine/store';
import { SPELLS, SPELL, STARTER_DECK, PRICE, FAMILIARS, MAX_FAMILIARS, BOSSES, PLACES, EVENTS, Rarity } from './content';
import { BoardCfg } from './board';
import { Mark } from './types';

export interface CardInst { uid: number; id: string; up: boolean }
export type NodeKind = 'fight' | 'elite' | 'mystery' | 'boss';
export interface MapStep { options: NodeKind[]; chosen: number }

export interface RunData {
  version: 1;
  seed: number;
  daily: string | null;
  rng: number;
  round: number;              // 1-based round being played / next
  gold: number;
  deck: CardInst[];
  familiars: string[];
  removeCost: number;
  rerollBase: number;
  map: MapStep[];             // 5 steps for the current place
  bossOrder: string[];
  nextUid: number;
  stats: { bestSwipe: number; bestChain: number; swipes: number; cards: number };
  pendingEvent: string | null;
}

export const SWAPS_PER_ROUND = 20;
export const DISCARDS_PER_ROUND = 2;

export class Run {
  d: RunData;
  rng: Rng;
  constructor(d: RunData) { this.d = d; this.rng = new Rng(d.rng); }

  static fresh(daily: string | null): Run {
    const seed = daily ? hashString('grimoire-daily-' + daily) : (Math.random() * 2 ** 32) >>> 0;
    const rng = new Rng(seed);
    const d: RunData = {
      version: 1, seed, daily, rng: rng.state, round: 1, gold: 0,
      deck: STARTER_DECK.map((id, i) => ({ uid: i + 1, id, up: false })),
      familiars: [], removeCost: 5, rerollBase: 2, map: [], bossOrder: rng.shuffle(BOSSES.map(b => b.id)),
      nextUid: STARTER_DECK.length + 1, stats: { bestSwipe: 0, bestChain: 0, swipes: 0, cards: 0 }, pendingEvent: null,
    };
    const run = new Run(d);
    run.rng = rng;
    run.genMap();
    return run;
  }
  static load(): Run | null {
    const d = loadRun<RunData>();
    if (!d || d.version !== 1) return null;
    // cards can be retired between versions: drop any the game no longer knows
    d.deck = d.deck.filter(c => SPELL[c.id]);
    if (d.deck.length < 4) d.deck.push(...STARTER_DECK.slice(0, 4 - d.deck.length).map((id, i) => ({ uid: d.nextUid + i, id, up: false })));
    return new Run(d);
  }
  save() { this.d.rng = this.rng.state; saveRun(this.d); }
  end() {
    clearRun();
    records.runs++;
    const survived = this.d.round - 1;
    if (survived > records.bestRounds) records.bestRounds = survived;
    if (this.d.daily) records.daily[this.d.daily] = Math.max(records.daily[this.d.daily] ?? 0, survived);
    records.bestSwipe = Math.max(records.bestSwipe, this.d.stats.bestSwipe);
    records.bestChain = Math.max(records.bestChain, this.d.stats.bestChain);
    saveRecords();
  }

  // ---- places and the map
  get placeIndex() { return Math.floor((this.d.round - 1) / 5); }
  get place() { return PLACES[this.placeIndex % PLACES.length]; }
  get placeName() { const n = Math.floor(this.placeIndex / PLACES.length); return this.place.name + (n ? ' ' + 'I'.repeat(n + 1) : ''); }
  get step() { return (this.d.round - 1) % 5; }
  get boss() { return BOSSES.find(b => b.id === this.d.bossOrder[this.placeIndex % this.d.bossOrder.length])!; }

  genMap() {
    const pool: NodeKind[] = ['fight', 'elite', 'mystery'];
    const steps: MapStep[] = [{ options: ['fight'], chosen: 0 }];
    for (let i = 1; i < 4; i++) {
      const a = this.rng.pick(pool);
      let b = this.rng.pick(pool);
      while (b === a) b = this.rng.pick(pool);
      steps.push({ options: [a, b], chosen: -1 });
    }
    steps.push({ options: ['boss'], chosen: 0 });
    this.d.map = steps;
  }

  get nodeKind(): NodeKind {
    const s = this.d.map[this.step];
    return s.options[Math.max(0, s.chosen)];
  }

  // ---- difficulty
  target(kind: NodeKind = this.nodeKind): number {
    const r = this.d.round;
    // tuned with tools/sim.ts (charge model, 20 swaps): random play scores ~2.7k a
    // round, a greedy bot with the starter deck ~21k. Round 1 is gentle; the starter
    // deck alone stalls around round 15, so deck building has to carry you past that.
    const g = r <= 30 ? Math.pow(1.15, r - 1) : Math.pow(1.15, 29) * Math.pow(1.2, r - 30);
    const base = 2500 * g;
    const mult = kind === 'elite' ? 1.25 : kind === 'boss' ? 1.3 : 1;
    return Math.round((base * mult) / 50) * 50;
  }

  boardCfg(kind: NodeKind = this.nodeKind): BoardCfg {
    // The board starts plain: special marks come only from cards. Threats are the
    // encounter's pressure, a few at first and more as the run goes on.
    const r = this.d.round;
    const threats: Mark[] = ['knot'];
    if (r >= 3) threats.push('briar');
    if (r >= 5) threats.push('snuff');
    if (r >= 8) threats.push('press');
    let count = r === 1 ? 0 : Math.min(9, 1 + Math.floor(r * 0.6));
    if (kind === 'elite') count += 2;
    if (kind === 'boss' && this.boss.id === 'thornking') count *= 2;
    return { threats, threatCount: Math.min(14, count), creep: r === 1 ? 0 : 0.3 };
  }

  rules(kind: NodeKind = this.nodeKind): string[] { return kind === 'boss' ? [this.boss.id] : []; }
  swapsFor(kind: NodeKind = this.nodeKind) {
    let s = SWAPS_PER_ROUND;
    if (kind === 'boss' && this.boss.id === 'cantor') s = 14;
    if (this.d.familiars.includes('cat')) s += 3;
    return s;
  }
  handSize(kind: NodeKind = this.nodeKind) { return kind === 'boss' && this.boss.id === 'abbot' ? 2 : 3; }
  roundSeed() { return hashString(`${this.d.seed}:${this.d.round}`); }

  // ---- rewards
  // Coins: a base per room, 1 per 3 swaps left (max 5), and an overkill bonus of 1 per
  // 25% you went past the target (max 5).
  reward(kind: NodeKind, swapsLeft: number, startSwaps: number, score: number, target: number) {
    const base = kind === 'boss' ? 10 : kind === 'elite' ? 8 : 5;
    const spare = Math.min(5, Math.floor(Math.min(swapsLeft, startSwaps) / 3));
    const over = Math.min(5, Math.max(0, Math.floor((score / Math.max(1, target) - 1) / 0.25)));
    const crow = this.d.familiars.includes('crow') ? Math.floor(swapsLeft / 4) : 0;
    return { base, spare, over, crow, total: base + spare + over + crow };
  }

  // ---- deck
  addCard(id: string, up = false) { this.d.deck.push({ uid: this.d.nextUid++, id, up }); }
  removeCard(uid: number) { this.d.deck = this.d.deck.filter(c => c.uid !== uid); }

  // ---- shop stock
  shopSpells(rng: Rng, n = 3): string[] {
    const pool = SPELLS.filter(s => s.rarity !== 'starter');
    const w: Record<Rarity, number> = { starter: 0, common: 60, uncommon: 30 + this.d.round, rare: 6 + this.d.round * 0.8 };
    const out: string[] = [];
    out.push(rng.pick(pool.filter(s => s.rarity === 'common')).id);
    while (out.length < n) {
      const s = rng.weighted(pool, x => (out.includes(x.id) ? 0 : w[x.rarity]));
      out.push(s.id);
    }
    return rng.shuffle(out);
  }
  shopFamiliars(rng: Rng, n = 2): string[] {
    const pool = FAMILIARS.filter(f => !this.d.familiars.includes(f.id));
    return rng.shuffle(pool.slice()).slice(0, n).map(f => f.id);
  }
  priceOf(id: string) { return PRICE[SPELL[id].rarity]; }
  get familiarSlotsFree() { return MAX_FAMILIARS - this.d.familiars.length; }

  randomEvent() { return this.rng.pick(EVENTS); }
}
