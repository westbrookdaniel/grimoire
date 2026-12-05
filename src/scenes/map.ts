// The route through the current place: five steps from arrival to the boss, with a
// fork at each middle step. Tap a lit room to go.
import { view } from '../engine/display';
import { C, rect, text, withAlpha, compact } from '../engine/gfx';
import { Action } from '../engine/input';
import { ease } from '../engine/ease';
import { sfx } from '../engine/audio';
import { Run, NodeKind } from '../game/run';
import { drawBackground, drawParticles, drawFloats, burst } from '../ui/fx';
import { Scene, director } from './scene';
import { coin, Button, Menu } from '../ui/widgets';
import { startRound } from './flow';
import { familiarIcon, socket } from '../ui/cards';
import { seenTip, markTip } from '../engine/store';

const KIND_COL: Record<NodeKind, string> = { fight: C.mist, elite: C.ember, mystery: C.violet, boss: C.red };
const KIND_LABEL: Record<NodeKind, string> = { fight: 'fight', elite: 'elite', mystery: 'mystery', boss: 'boss' };

export class MapScene extends Scene {
  menu = new Menu();
  nodes: { step: number; opt: number; x: number; y: number; kind: NodeKind }[] = [];
  focus = 0;
  chosenAnim = -1; chosenT = 0;
  tip = false;
  constructor(public run: Run) { super(); }

  enter() {
    this.layout();
    this.tip = !seenTip('map');
    if (this.tip) markTip('map');
  }

  layout() {
    this.nodes = [];
    const x0 = view.x0;
    const top = view.safe.t + 64, bottom = view.H - view.safe.b - 76;
    const span = Math.min(260, bottom - top);
    const cy = (top + bottom) / 2;
    this.run.d.map.forEach((s, step) => {
      const y = Math.round(cy + span / 2 - (step / 4) * span);
      s.options.forEach((kind, opt) => {
        const x = s.options.length === 1 ? x0 + 90 : x0 + (opt === 0 ? 52 : 128);
        this.nodes.push({ step, opt, x, y, kind });
      });
    });
    const live = this.liveNodes();
    this.focus = live.length ? this.nodes.indexOf(live[0]) : 0;
    this.menu.clear();
    this.menu.add(new Button(x0 + 6, view.H - view.safe.b - 26, 56, 18, 'DECK', () => import('./menus').then(m => director.push(new m.DeckScene(this.run)))));
    this.menu.add(new Button(x0 + 118, view.H - view.safe.b - 26, 56, 18, 'MENU', () => import('./menus').then(m => director.push(new m.PauseScene(null, this.run)))));
  }

  liveNodes() { return this.nodes.filter(n => n.step === this.run.step); }

  choose(n: { step: number; opt: number; kind: NodeKind; x: number; y: number }) {
    if (this.chosenAnim >= 0 || n.step !== this.run.step) return;
    this.run.d.map[n.step].chosen = n.opt;
    this.chosenAnim = this.nodes.indexOf(n); this.chosenT = 0;
    sfx.arm();
    burst(n.x, n.y, KIND_COL[n.kind], 14, 1.2, 'spark');
    this.run.save();
    setTimeout(() => {
      if (n.kind === 'mystery') import('./after').then(m => director.set(new m.EventScene(this.run)));
      else startRound(this.run);
    }, 420);
  }

  update(dt: number) { this.menu.update(dt); this.chosenT += dt; }

  pointerDown(x: number, y: number) { this.menu.down(x, y); }
  pointerUp(x: number, y: number) {
    if (this.menu.up(x, y)) return;
    for (const n of this.liveNodes()) if (Math.abs(x - n.x) < 22 && Math.abs(y - n.y) < 16) { this.choose(n); return; }
  }
  action(a: Action) {
    const live = this.liveNodes();
    if (a === 'left' || a === 'right') { const i = live.indexOf(this.nodes[this.focus]); const j = Math.max(0, Math.min(live.length - 1, i + (a === 'right' ? 1 : -1))); this.focus = this.nodes.indexOf(live[j]); sfx.hover(); }
    else if (a === 'a') { const n = this.nodes[this.focus]; if (n && n.step === this.run.step) this.choose(n); }
    else if (a === 'start' || a === 'b') this.menu.buttons[1].onTap();
    else if (a === 'y' || a === 'x') this.menu.buttons[0].onTap();
  }

  draw(dt: number) {
    drawBackground(dt, 1);
    const run = this.run, x0 = view.x0, top = view.safe.t + 4;
    text(run.placeName.toUpperCase(), x0 + 6, top + 1, C.white);
    text(`rounds ${run.placeIndex * 5 + 1}-${run.placeIndex * 5 + 5}`, x0 + 6, top + 12, C.mist);
    coin(x0 + 150, top + 3); text(String(run.d.gold), x0 + 174, top + 1, C.gold, 'r');

    // dotted routes
    const byStep = (s: number) => this.nodes.filter(n => n.step === s);
    for (let s = 0; s < 4; s++) for (const a of byStep(s)) for (const b of byStep(s + 1)) {
      const taken = run.d.map[s].chosen === a.opt && s < run.step;
      const n = Math.max(Math.abs(b.x - a.x), Math.abs(b.y - a.y));
      for (let i = 9; i < n - 9; i += 3) rect(Math.round(a.x + (b.x - a.x) * i / n), Math.round(a.y + (b.y - a.y) * i / n), 1, 1, taken ? C.gold : C.r6);
    }
    for (const n of this.nodes) {
      const done = n.step < run.step, here = n.step === run.step;
      const chosenDone = done && run.d.map[n.step].chosen === n.opt;
      const col = KIND_COL[n.kind];
      const s = n.kind === 'boss' ? 8 : 6;
      const pulse = here ? Math.round((Math.sin(this.t / 220) + 1) * 0.8) : 0;
      const pop = this.chosenAnim === this.nodes.indexOf(n) ? Math.round(ease.outBack(Math.min(1, this.chosenT / 260)) * 3) : 0;
      const r = s + pop;
      rect(n.x - r - 1, n.y - r - 1, r * 2 + 3, r * 2 + 3, C.ink);
      rect(n.x - r, n.y - r, r * 2 + 1, r * 2 + 1, here ? col : chosenDone ? C.goldDk : C.r3);
      rect(n.x - 1, n.y - 1, 3, 3, here ? C.ink : done ? C.r4 : col);
      if (here) {
        const o = r + 3 + pulse;
        for (const [px, py, dx, dy] of [[n.x - o, n.y - o, 1, 1], [n.x + o, n.y - o, -1, 1], [n.x - o, n.y + o, 1, -1], [n.x + o, n.y + o, -1, -1]]) {
          rect(Math.min(px, px + dx * 2), py, 3, 1, C.white); rect(px, Math.min(py, py + dy * 2), 1, 3, C.white);
        }
      }
      if (this.focus === this.nodes.indexOf(n) && here) rect(n.x - 2, n.y + r + 6, 5, 1, C.white);
      // labels
      const ly = n.y + r + 3;
      if (n.kind === 'boss') {
        text(run.boss.name.toUpperCase(), n.x, ly + 1, C.red, 'c');
        text(run.boss.rule.toLowerCase().replace(/\.$/, ''), n.x, ly + 11, C.mist, 'c');

      } else if (here || n.step === 0) {
        text(KIND_LABEL[n.kind], n.x, ly + 1, here ? C.text : C.dim, 'c');

      } else if (!done) text(KIND_LABEL[n.kind], n.x, ly + 1, C.r6, 'c');
    }
    if (this.tip) withAlpha(Math.min(1, this.t / 500), () => text('tap a lit room to enter it', x0 + 90, view.H - view.safe.b - 44, C.mist, 'c'));
    text(`round ${run.d.round}`, x0 + 90, view.H - view.safe.b - 21, C.dim, 'c');
    this.menu.draw();
    drawParticles(dt);
    drawFloats(dt);
  }
}
