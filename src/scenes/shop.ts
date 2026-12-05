// The shop: three clear sections, every item has a price button, and tapping an item
// opens its full card or description with a BUY button. Nothing is ambiguous about what
// a tap will do.
import { view } from '../engine/display';
import { C, rect, text, withAlpha, wrap, frame } from '../engine/gfx';
import { Action } from '../engine/input';
import { ease } from '../engine/ease';
import { sfx } from '../engine/audio';
import { Rng } from '../engine/rng';
import { seenTip, markTip } from '../engine/store';
import { Run } from '../game/run';
import { SPELL, FAMILIAR, MAX_FAMILIARS } from '../game/content';
import { drawBackground, drawParticles, drawFloats, burst, floatText } from '../ui/fx';
import { Scene, director } from './scene';
import { Button, Menu, coin, section } from '../ui/widgets';
import { handCard, bigCard, familiarIcon, socket, BIG_W, BIG_H, CARD_W, CARD_H } from '../ui/cards';
import { nextRound } from './flow';

type Inspect = { kind: 'spell'; i: number; t: number } | { kind: 'fam'; id: string; owned: boolean; i: number; t: number };

export class ShopScene extends Scene {
  menu = new Menu();
  pop = new Menu();
  spells: (string | null)[] = [];
  fams: (string | null)[] = [];
  rerolls = 0;
  upgraded = false; removed = false;
  rng: Rng;
  insp: Inspect | null = null;
  pick = -1;              // spell slot primed for one-tap buy
  tip = false;
  top = 0;
  constructor(public run: Run) { super(); this.rng = new Rng(run.roundSeed() ^ 0x5409); }

  enter() {
    this.spells = this.run.shopSpells(this.rng);
    this.fams = this.run.shopFamiliars(this.rng);
    this.tip = !seenTip('shop');
    if (this.tip) markTip('shop');
    this.build();
  }

  y0() { return view.safe.t + 4 + Math.max(0, Math.round((view.H - view.safe.t - view.safe.b - 320) * 0.25)); }

  build() {
    this.menu.clear();
    const x0 = view.x0, y = this.y0();
    const gold = this.run.d.gold;
    const sx = [10, 66, 122];
    this.spells.forEach((id, k) => {
      if (!id) return;
      const price = this.run.priceOf(id);
      const hot = this.pick === k;
      const b = this.menu.add(new Button(x0 + sx[k] + 2, y + 110, 44, 15, hot ? `BUY ${price}` : String(price), () => this.buySpell(k), { tone: hot ? 'hot' : 'normal', coin: !hot }));
      b.enabled = gold >= price;
    });
    const fx = [16, 60];
    this.fams.forEach((id, k) => {
      if (!id) return;
      const price = FAMILIAR[id].price;
      const b = this.menu.add(new Button(x0 + fx[k] - 4, y + 180, 36, 14, String(price), () => this.buyFam(k), { coin: true }));
      b.enabled = gold >= price && this.run.familiarSlotsFree > 0;
    });
    const sy = y + 214;
    const up = this.menu.add(new Button(x0 + 6, sy, 168, 16, 'Upgrade a card', () => this.upgrade(), { align: 'l', right: '6', coin: true }));
    up.enabled = !this.upgraded && gold >= 6 && this.run.d.deck.some(c => !c.up);
    const rm = this.menu.add(new Button(x0 + 6, sy + 19, 168, 16, 'Remove a card', () => this.remove(), { align: 'l', right: String(this.run.d.removeCost), coin: true }));
    rm.enabled = !this.removed && gold >= this.run.d.removeCost && this.run.d.deck.length > 5;
    const rr = this.menu.add(new Button(x0 + 6, sy + 38, 168, 16, 'Reroll the shop', () => this.reroll(), { align: 'l', right: String(this.rerollCost()), coin: true }));
    rr.enabled = gold >= this.rerollCost();
    this.menu.add(new Button(x0 + 6, Math.max(sy + 64, view.H - view.safe.b - 28), 118, 20, 'NEXT ROUND  >', () => nextRound(this.run), { tone: 'primary' }));
    this.menu.add(new Button(x0 + 128, Math.max(sy + 64, view.H - view.safe.b - 28), 46, 20, 'DECK', () => import('./menus').then(m => director.push(new m.DeckScene(this.run)))));
    if (this.menu.focus < 0) this.menu.focus = this.menu.buttons.length - 2;
  }

  rerollCost() { return this.run.d.rerollBase + this.rerolls; }

  buySpell(k: number) {
    const id = this.spells[k];
    if (!id) return;
    if (this.pick !== k) { this.pick = k; sfx.arm(); this.build(); return; }
    const price = this.run.priceOf(id);
    if (this.run.d.gold < price) { sfx.error(); return; }
    this.run.d.gold -= price;
    this.run.addCard(id);
    this.spells[k] = null; this.pick = -1; this.insp = null;
    const x = view.x0 + [34, 90, 146][k], y = this.y0() + 70;
    burst(x, y, C.gold, 18, 1.3, 'spark'); sfx.coin(0); sfx.draw();
    floatText(x, y - 20, 'ADDED TO DECK', C.gold);
    this.run.save(); this.build();
  }
  buyFam(k: number) {
    const id = this.fams[k];
    if (!id) return;
    const price = FAMILIAR[id].price;
    if (this.run.d.gold < price || this.run.d.familiars.length >= MAX_FAMILIARS) { sfx.error(); return; }
    this.run.d.gold -= price; this.run.d.familiars.push(id); this.fams[k] = null; this.insp = null;
    burst(view.x0 + [30, 74][k], this.y0() + 150, FAMILIAR[id].color, 18, 1.2); sfx.win();
    this.run.save(); this.build();
  }
  sellFam(id: string) {
    const refund = Math.floor(FAMILIAR[id].price / 2);
    this.run.d.familiars = this.run.d.familiars.filter(f => f !== id);
    this.run.d.gold += refund; this.insp = null; sfx.coin(0);
    floatText(view.x0 + 140, this.y0() + 150, `+${refund}`, C.gold);
    this.run.save(); this.build();
  }
  upgrade() {
    import('./menus').then(m => director.push(new m.DeckScene(this.run, {
      title: 'UPGRADE A CARD', filter: c => !c.up,
      onPick: c => { c.up = true; this.run.d.gold -= 6; this.upgraded = true; sfx.win(); this.run.save(); this.build(); },
    })));
  }
  remove() {
    import('./menus').then(m => director.push(new m.DeckScene(this.run, {
      title: 'REMOVE A CARD', filter: () => true,
      onPick: c => { this.run.removeCard(c.uid); this.run.d.gold -= this.run.d.removeCost; this.run.d.removeCost = Math.min(11, this.run.d.removeCost + 2); this.removed = true; sfx.boom(); this.run.save(); this.build(); },
    })));
  }
  reroll() {
    const cost = this.rerollCost();
    if (this.run.d.gold < cost) return;
    this.run.d.gold -= cost; this.rerolls++;
    this.spells = this.run.shopSpells(this.rng);
    this.fams = this.run.shopFamiliars(this.rng);
    this.pick = -1; sfx.whoosh(); this.t = 0;
    this.run.save(); this.build();
  }

  openSpell(i: number) {
    this.insp = { kind: 'spell', i, t: 0 };
    this.pop.clear();
    const x0 = view.x0, by = this.y0() + 40 + BIG_H + 8;
    const id = this.spells[i]!; const price = this.run.priceOf(id);
    const b = this.pop.add(new Button(x0 + 16, by, 72, 18, `BUY ${price}`, () => { this.pick = i; this.buySpell(i); }, { tone: 'hot' }));
    b.enabled = this.run.d.gold >= price;
    this.pop.add(new Button(x0 + 92, by, 72, 18, 'CLOSE', () => { this.insp = null; }));
    this.pop.focus = 0;
    sfx.arm();
  }
  openFam(id: string, owned: boolean, i: number) {
    this.insp = { kind: 'fam', id, owned, i, t: 0 };
    this.pop.clear();
    const x0 = view.x0, by = this.y0() + 150;
    if (owned) this.pop.add(new Button(x0 + 16, by, 72, 18, `SELL ${Math.floor(FAMILIAR[id].price / 2)}`, () => this.sellFam(id), { tone: 'danger' }));
    else { const b = this.pop.add(new Button(x0 + 16, by, 72, 18, `BUY ${FAMILIAR[id].price}`, () => this.buyFam(i), { tone: 'hot' })); b.enabled = this.run.d.gold >= FAMILIAR[id].price && this.run.familiarSlotsFree > 0; }
    this.pop.add(new Button(x0 + 92, by, 72, 18, 'CLOSE', () => { this.insp = null; }));
    this.pop.focus = 0;
    sfx.arm();
  }

  update(dt: number) { this.menu.update(dt); this.pop.update(dt); if (this.insp) this.insp.t += dt; }

  pointerDown(x: number, y: number) {
    if (this.insp) { if (!this.pop.down(x, y)) this.insp = null; return; }
    this.menu.down(x, y);
  }
  pointerUp(x: number, y: number) {
    if (this.insp) { this.pop.up(x, y); return; }
    if (this.menu.up(x, y)) return;
    const x0 = view.x0, y0 = this.y0();
    // tap a card -> inspect it
    [10, 66, 122].forEach((sx, k) => { if (this.spells[k] && x >= x0 + sx && x < x0 + sx + CARD_W && y >= y0 + 36 && y < y0 + 36 + CARD_H + 4) this.openSpell(k); });
    [16, 60].forEach((fx, k) => { const id = this.fams[k]; if (id && x >= x0 + fx - 2 && x < x0 + fx + 28 && y >= y0 + 146 && y < y0 + 176) this.openFam(id, false, k); });
    this.run.d.familiars.forEach((id, k) => { const fx = 100 + k * 26; if (x >= x0 + fx && x < x0 + fx + 26 && y >= y0 + 146 && y < y0 + 176) this.openFam(id, true, k); });
  }
  action(a: Action) {
    if (this.insp) { if (a === 'b') this.insp = null; else this.pop.action(a); return; }
    if (a === 'b') return;
    if (a === 'y' || a === 'x') {
      const b = this.menu.buttons[this.menu.focus];
      const k = b ? this.menu.buttons.indexOf(b) : -1;
      const liveSpells = this.spells.map((s, i) => (s ? i : -1)).filter(i => i >= 0);
      if (k >= 0 && k < liveSpells.length) this.openSpell(liveSpells[k]);
      return;
    }
    this.menu.action(a);
  }

  draw(dt: number) {
    drawBackground(dt, 1);
    const x0 = view.x0, y = this.y0(), run = this.run;
    text('SHOP', x0 + 6, y + 1, C.white);
    text(this.tip ? 'tap an item to read it' : `after round ${run.d.round}`, x0 + 6, y + 12, this.tip ? C.gold : C.mist);
    coin(x0 + 150, y + 3); text(String(run.d.gold), x0 + 174, y + 1, C.gold, 'r');
    rect(x0 + 5, y + 23, 170, 1, C.r6);

    section('SPELLS', x0 + 6, y + 28, 168);
    const sx = [10, 66, 122];
    this.spells.forEach((id, k) => {
      const appear = ease.out(Math.min(1, Math.max(0, (this.t - k * 60) / 260)));
      const cx = x0 + sx[k], cy = y + 38 + Math.round((1 - appear) * 10) - (this.pick === k ? 4 : 0);
      if (!id) { rect(cx, y + 38, CARD_W, CARD_H, C.ink); frame(cx + 1, y + 39, CARD_W - 2, CARD_H - 2, C.r4); text('sold', cx + 24, y + 64, C.dim, 'c'); return; }
      withAlpha(appear, () => handCard({ uid: 0, id, up: false }, cx, cy, { armed: this.pick === k }));
      const r = SPELL[id].rarity;
      text(r, cx + 24, y + 38 + CARD_H + 1, r === 'rare' ? C.gold : r === 'uncommon' ? C.jade : C.dim, 'c');
    });

    section('FAMILIARS', x0 + 6, y + 134, 82);
    text('yours', x0 + 100, y + 134, C.dim);
    [16, 60].forEach((fx, k) => {
      const id = this.fams[k];
      socket(x0 + fx, y + 147, 28);
      if (id) familiarIcon(id, x0 + fx + 2, y + 149, this.t + k * 400);
      else text('-', x0 + fx + 14, y + 157, C.dim, 'c');
    });
    for (let k = 0; k < MAX_FAMILIARS; k++) {
      socket(x0 + 100 + k * 26, y + 149, 24);
      const id = run.d.familiars[k];
      if (id) familiarIcon(id, x0 + 100 + k * 26, y + 149, this.t + k * 250);
    }
    section('SERVICES', x0 + 6, y + 202, 168);
    this.menu.draw();

    // inspect overlay
    if (this.insp) {
      const k = ease.out(Math.min(1, this.insp.t / 180));
      withAlpha(0.75 * k, () => rect(0, 0, view.W, view.H, C.ink));
      withAlpha(k, () => {
        if (this.insp!.kind === 'spell') {
          const id = this.spells[this.insp!.i];
          if (id) bigCard({ uid: 0, id, up: false }, x0 + 90 - BIG_W / 2, y + 40 + Math.round((1 - k) * 8));
        } else {
          const f = FAMILIAR[this.insp!.id];
          const py = y + 80;
          socket(x0 + 78, py, 26); familiarIcon(f.id, x0 + 79, py + 1, this.t);
          text(f.name.toUpperCase(), x0 + 90, py + 32, C.gold, 'c');
          wrap(f.desc, 150).forEach((l, i) => text(l, x0 + 90, py + 44 + i * 10, C.text, 'c'));
        }
        this.pop.draw();
      });
    }
    drawParticles(dt); drawFloats(dt);
  }
}
