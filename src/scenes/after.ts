// Between rounds: the cleared tally, the game-over screen, and mystery events.
import { view } from '../engine/display';
import { C, rect, text, compact, withAlpha, wrap } from '../engine/gfx';
import { Action } from '../engine/input';
import { ease } from '../engine/ease';
import { sfx } from '../engine/audio';
import { records } from '../engine/store';
import { Rng } from '../engine/rng';
import { Run } from '../game/run';
import { SPELLS, FAMILIARS, EventDef, SPELL, FAMILIAR } from '../game/content';
import { drawBackground, drawParticles, drawFloats, burst, floatText, bgPulse } from '../ui/fx';
import { Scene, director } from './scene';
import { Button, Menu, coin } from '../ui/widgets';
import { startRound, startRun, toTitle } from './flow';
import type { PlayScene } from './play';
import { handCard, familiarIcon } from '../ui/cards';

export class ClearedScene extends Scene {
  menu = new Menu();
  rows: { label: string; value: number; shown: boolean }[] = [];
  total = 0; shownTotal = 0;
  constructor(public run: Run, public play: PlayScene) { super(); }
  enter() {
    const r = this.run.reward(this.play.kind, this.play.swaps, this.play.swapsStart, this.play.score, this.play.target);
    this.rows = [
      { label: this.play.kind === 'boss' ? 'boss defeated' : this.play.kind === 'elite' ? 'elite won' : 'round won', value: r.base, shown: false },
      { label: `swaps left ${this.play.swaps}`, value: r.spare, shown: false },
      { label: `overkill ${Math.round((this.play.score / this.play.target) * 100)}%`, value: r.over, shown: false },
    ];
    if (r.crow) this.rows.push({ label: 'ledger crow', value: r.crow, shown: false });
    this.total = r.total;
    this.run.d.gold += r.total;
    this.run.save();
    this.rows.forEach((row, i) => setTimeout(() => {
      row.shown = true;
      if (row.value > 0) { sfx.coin(i); this.shownTotal += row.value; }
      else sfx.tick();
    }, 500 + i * 320));
    const x0 = view.x0;
    const b = this.menu.add(new Button(x0 + 6, view.H - view.safe.b - 30, 168, 20, 'TO THE SHOP  >', () => import('./shop').then(m => director.set(new m.ShopScene(this.run))), { tone: 'primary' }));
    b.appear = 0;
    setTimeout(() => { b.appear = 1; }, 600 + this.rows.length * 320);
    bgPulse(view.W / 2, view.H / 2, 2);
  }
  update(dt: number) { this.menu.update(dt); }
  pointerDown(x: number, y: number) { this.menu.down(x, y); }
  pointerUp(x: number, y: number) { this.menu.up(x, y); }
  action(a: Action) { if (a === 'a') this.menu.buttons[0].onTap(); else this.menu.action(a); }
  draw(dt: number) {
    drawBackground(dt, 1);
    const x0 = view.x0, top = view.safe.t + 4;
    const cy = Math.round(view.H / 2) - 80;
    text(`ROUND ${this.run.d.round}`, x0 + 90, top + 1, C.text, 'c');
    text('cleared', x0 + 90, top + 12, C.mist, 'c');
    const k = ease.outBack(Math.min(1, this.t / 360));
    withAlpha(Math.min(1, this.t / 200), () => {
      text('WARD BROKEN', x0 + 90, cy - Math.round((1 - k) * 12), C.gold, 'c');
      text(compact(this.play.score), x0 + 90, cy + 18, C.white, 'c');
      text(`of ${compact(this.play.target)}`, x0 + 90, cy + 29, C.mist, 'c');
    });
    this.rows.forEach((row, i) => {
      if (!row.shown) return;
      const y = cy + 60 + i * 14;
      text(row.label, x0 + 30, y, C.text);
      text(row.value ? `+${row.value}` : '0', x0 + 150, y, row.value ? C.gold : C.dim, 'r');
    });
    const ty = cy + 60 + this.rows.length * 14 + 6;
    if (this.rows.every(r => r.shown)) {
      rect(x0 + 30, ty - 3, 120, 1, C.r6);
      text('coins', x0 + 30, ty + 2, C.mist);
      coin(x0 + 126, ty + 3); text(`+${this.shownTotal}`, x0 + 150, ty + 2, C.gold, 'r');
      text(`wallet ${this.run.d.gold}`, x0 + 90, ty + 22, C.dim, 'c');
    }
    const best = this.play.bestChain;
    if (best) text(`best chain ${best} gems`, x0 + 90, ty + 42, C.dim, 'c');
    this.menu.draw();
    drawParticles(dt); drawFloats(dt);
  }
}

export class GameOverScene extends Scene {
  menu = new Menu();
  newBest = false;
  constructor(public run: Run, public play: PlayScene) { super(); }
  enter() {
    const survived = this.run.d.round - 1;
    this.newBest = survived >= records.bestRounds && survived > 0;
    const x0 = view.x0, by = view.H - view.safe.b - 30;
    this.menu.add(new Button(x0 + 6, by - 24, 168, 20, this.run.d.daily ? 'TRY ANOTHER RUN' : 'NEW RUN', () => startRun(null), { tone: 'primary' }));
    this.menu.add(new Button(x0 + 6, by, 168, 18, 'TITLE', () => toTitle()));
  }
  update(dt: number) { this.menu.update(dt); }
  pointerDown(x: number, y: number) { this.menu.down(x, y); }
  pointerUp(x: number, y: number) { this.menu.up(x, y); }
  action(a: Action) { this.menu.action(a); }
  draw(dt: number) {
    drawBackground(dt, 1);
    const x0 = view.x0, cy = Math.round(view.H / 2) - 90;
    const survived = this.run.d.round - 1;
    const k = ease.out(Math.min(1, this.t / 500));
    withAlpha(k, () => {
      text('THE WARD HELD', x0 + 90, cy, C.red, 'c');
      text(`${this.play.run?.placeName ?? ''}`.toLowerCase(), x0 + 90, cy + 11, C.dim, 'c');
      text('rounds survived', x0 + 90, cy + 36, C.mist, 'c');
      text(String(survived), x0 + 90, cy + 48, C.white, 'c');
      if (this.newBest && Math.sin(this.t / 160) > -0.3) text('NEW BEST', x0 + 90, cy + 60, C.gold, 'c');
      if (this.run.d.daily) text(`daily ${this.run.d.daily}`, x0 + 90, cy + 72, C.violet, 'c');
      const st = this.run.d.stats;
      const rows: [string, string][] = [['best swipe', compact(st.bestSwipe)], ['best chain', `${st.bestChain} gems`], ['spells cast', String(st.cards)], ['record', `${records.bestRounds} rounds`]];
      rows.forEach(([a, b], i) => { text(a, x0 + 16, cy + 92 + i * 13, C.text); text(b, x0 + 164, cy + 92 + i * 13, C.gold, 'r'); });
    });
    this.menu.draw();
    drawParticles(dt); drawFloats(dt);
  }
}

export class EventScene extends Scene {
  menu = new Menu();
  ev: EventDef;
  result = '';
  done = false;
  gain: { card?: string; fam?: string } = {};
  constructor(public run: Run) { super(); this.ev = run.randomEvent(); }
  enter() { this.build(); }
  build() {
    this.menu.clear();
    const x0 = view.x0;
    let y = Math.round(view.H / 2) + 20;
    if (!this.done) {
      for (const o of this.ev.options) {
        const can = this.canDo(o.effect);
        const b = this.menu.add(new Button(x0 + 10, y, 160, 18, o.label, () => this.apply(o.effect), { tone: 'normal' }));
        b.enabled = can;
        y += 22;
      }
    } else {
      this.menu.add(new Button(x0 + 6, view.H - view.safe.b - 30, 168, 20, 'ONWARD  >', () => startRound(this.run), { tone: 'primary' }));
    }
  }
  canDo(effect: string) {
    if (effect === 'buyFamiliar') return this.run.d.gold >= 5 && this.run.familiarSlotsFree > 0;
    if (effect === 'removeCard') return this.run.d.deck.length > 5;
    if (effect === 'gamble') return this.run.d.gold >= 3;
    return true;
  }
  apply(effect: string) {
    if (this.done || !this.canDo(effect)) { sfx.error(); return; }
    const run = this.run, rng = new Rng(run.roundSeed() ^ 0xe7e7);
    const finish = (msg: string) => { this.result = msg; this.done = true; run.save(); this.build(); };
    switch (effect) {
      case 'upgradeRandom': {
        const c = rng.pick(run.d.deck.filter(x => !x.up) .length ? run.d.deck.filter(x => !x.up) : run.d.deck);
        c.up = true; sfx.win(); this.gain.card = c.id;
        finish(`${SPELL[c.id].full} became ${SPELL[c.id].full}+.`); break;
      }
      case 'coins3': run.d.gold += 3; sfx.coin(0); sfx.coin(1); finish('The scribe tips you 3 coins.'); break;
      case 'coins2': run.d.gold += 2; sfx.coin(0); finish('You take 2 coins from the altar.'); break;
      case 'removeCard':
        import('./menus').then(m => director.push(new m.DeckScene(run, { title: 'REMOVE A CARD', filter: () => true, onPick: c => { run.removeCard(c.uid); sfx.boom(); finish(`${SPELL[c.id].full} crumbles to ash.`); } })));
        break;
      case 'buyFamiliar': {
        const pool = FAMILIARS.filter(f => !run.d.familiars.includes(f.id));
        const f = rng.pick(pool); run.d.gold -= 5; run.d.familiars.push(f.id); this.gain.fam = f.id; sfx.win();
        finish(`A ${f.name.toLowerCase()} joins you. ${f.desc}`); break;
      }
      case 'gamble': {
        const roll = 1 + rng.int(20);
        if (roll >= 11) { run.d.gold += 6; sfx.win(); finish(`You roll ${roll}. The imp pays 6 coins.`); }
        else { run.d.gold -= 3; sfx.lose(); finish(`You roll ${roll}. The imp takes 3 coins.`); }
        burst(view.x0 + 90, view.H / 2, C.gold, 20, 1.5);
        break;
      }
      case 'gainUncommon': {
        const s = rng.pick(SPELLS.filter(x => x.rarity === 'uncommon')); run.addCard(s.id); this.gain.card = s.id; sfx.win();
        finish(`${s.full} joins your grimoire.`); break;
      }
      default: finish('You walk on.');
    }
    floatText(view.x0 + 90, view.H / 2 - 10, '', C.gold);
  }
  update(dt: number) { this.menu.update(dt); }
  pointerDown(x: number, y: number) { this.menu.down(x, y); }
  pointerUp(x: number, y: number) { this.menu.up(x, y); }
  action(a: Action) { this.menu.action(a); }
  draw(dt: number) {
    drawBackground(dt, 1);
    const x0 = view.x0, top = view.safe.t + 4;
    text('MYSTERY', x0 + 6, top + 1, C.violet);
    text(`round ${this.run.d.round}`, x0 + 6, top + 12, C.mist);
    coin(x0 + 150, top + 3); text(String(this.run.d.gold), x0 + 174, top + 1, C.gold, 'r');
    const cy = Math.round(view.H / 2) - 90;
    const k = ease.out(Math.min(1, this.t / 400));
    withAlpha(k, () => {
      text(this.ev.name.toUpperCase(), x0 + 90, cy, C.gold, 'c');
      wrap(this.ev.text, 160).forEach((l, i) => text(l, x0 + 90, cy + 18 + i * 11, C.text, 'c'));
      if (this.result) {
        wrap(this.result, 160).forEach((l, i) => text(l, x0 + 90, cy + 70 + i * 11, C.mist, 'c'));
        if (this.gain.card) handCard({ uid: 0, id: this.gain.card, up: this.run.d.deck.some(c => c.id === this.gain.card && c.up) }, x0 + 66, cy + 100);
        if (this.gain.fam) familiarIcon(this.gain.fam, x0 + 78, cy + 104, this.t);
      }
    });
    this.menu.draw();
    drawParticles(dt); drawFloats(dt);
    void FAMILIAR;
  }
}
