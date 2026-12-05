// Headless balance sim for the "plain board, cards add effects" model.
//   npx tsx tools/sim.ts [trials] [greedy|casual]
// greedy: before each swipe, tries casting each card on a sample of gems and keeps the
//         cast whose (cast score + best following swipe) is highest, then swipes greedily.
// casual: random legal swipes; plays a random card on a random gem half the time.
import { Rng } from '../src/engine/rng';
import { Board, noBuffs, Buffs } from '../src/game/board';
import { N, idx } from '../src/game/types';
import { Run } from '../src/game/run';
import { SPELL } from '../src/game/content';

const TRIALS = Number(process.argv[2] ?? 8);
const MODE = process.argv[3] ?? 'greedy';

function save(b: Board) { return { s: b.snap(), st: b.rng.state, nid: b.nextId }; }
function restore(b: Board, x: ReturnType<typeof save>) { b.load(x.s); b.rng.state = x.st; b.nextId = x.nid; }

function bestSwipe(b: Board, buffs: Buffs): { a: number; t: number; score: number } | null {
  let best: { a: number; t: number; score: number } | null = null;
  const sv = save(b);
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) for (const [dr, dc] of [[0, 1], [1, 0]]) {
    const r2 = r + dr, c2 = c + dc;
    if (r2 >= N || c2 >= N) continue;
    const res = b.resolveSwipe(idx(r, c), idx(r2, c2), { familiars: [], rules: [], buffs, noTick: true });
    if (res.ok && (!best || res.score > best.score)) best = { a: idx(r, c), t: idx(r2, c2), score: res.score };
    restore(b, sv);
  }
  return best;
}

const ROUNDS = [1, 3, 5, 8, 10, 15, 20];
for (const round of ROUNDS) {
  const run = Run.fresh(null);
  run.d.round = round;
  const totals: number[] = [];
  let casts = 0, swipes = 0;
  for (let t = 0; t < TRIALS; t++) {
    const rng = new Rng(1000 + t * 7 + round * 131);
    const b = new Board(rng, run.boardCfg('fight'));
    b.generate();
    let deck = rng.shuffle(run.d.deck.map(c => c.id));
    let disc: string[] = [];
    const hand: string[] = [];
    const draw = () => { if (!deck.length) { deck = rng.shuffle(disc); disc = []; } const c = deck.pop(); if (c) hand.push(c); };
    for (let i = 0; i < 3; i++) draw();
    let total = 0;
    let buffs = noBuffs();
    for (let s = 0; s < 20; s++) {
      // play cards (up to the whole hand) before swiping
      for (let guard = 0; guard < 3 && hand.length; guard++) {
        if (MODE === 'casual') {
          if (!rng.chance(0.5)) break;
          const card = hand.splice(rng.int(hand.length), 1)[0];
          disc.push(card);
          if (SPELL[card].target === 'none') { if (card === 'gild') buffs.power += 2; continue; }
          const res = b.castSpell(card, rng.int(N * N), { familiars: [], rules: [] });
          total += res.score; casts++;
          continue;
        }
        const base = bestSwipe(b, buffs)?.score ?? 0;
        let pick: { i: number; cell: number; gain: number } | null = null;
        hand.forEach((card, i) => {
          if (SPELL[card].target === 'none') { if (card === 'gild') { const g = base * 2 / Math.max(1, 1); if (!pick || g > pick.gain) pick = { i, cell: -1, gain: base * 0.6 }; } return; }
          const cells = rng.shuffle([...Array(N * N).keys()]).slice(0, 10);
          for (const cell of cells) {
            const sv = save(b);
            const res = b.castSpell(card, cell, { familiars: [], rules: [] });
            if (res.ok) { const after = bestSwipe(b, buffs)?.score ?? 0; const gain = res.score + after - base; if (!pick || gain > pick.gain) pick = { i, cell, gain }; }
            restore(b, sv);
          }
        });
        const p = pick as { i: number; cell: number; gain: number } | null;
        if (!p || p.gain <= 0) break;
        const card = hand.splice(p.i, 1)[0];
        disc.push(card);
        if (p.cell < 0) { buffs.power += 2; continue; }
        total += b.castSpell(card, p.cell, { familiars: [], rules: [] }).score; casts++;
      }
      let mv: { a: number; t: number } | null;
      if (MODE === 'casual') {
        const ms: [number, number][] = [];
        for (let i = 0; i < 49; i++) for (const j of [i + 1, i + 7]) if (j < 49 && (j !== i + 1 || i % 7 !== 6) && b.legalSwap(i, j)) ms.push([i, j]);
        mv = ms.length ? (([a, t2]) => ({ a, t: t2 }))(rng.pick(ms)) : null;
      } else mv = bestSwipe(b, buffs);
      if (!mv) break;
      total += b.resolveSwipe(mv.a, mv.t, { familiars: [], rules: [], buffs }).score;
      buffs = noBuffs();
      swipes++;
      draw();
    }
    totals.push(total);
  }
  totals.sort((a, b) => a - b);
  console.log(`round ${String(round).padStart(2)}  target ${String(run.target('fight')).padStart(7)}  ${MODE} median ${totals[Math.floor(totals.length / 2)]}  min ${totals[0]}  max ${totals[totals.length - 1]}  casts/round ${(casts / TRIALS).toFixed(1)}`);
}
