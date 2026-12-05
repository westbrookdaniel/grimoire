// Overlays: pause, options, deck viewer / picker, controls, records, confirm.
import { view } from '../engine/display';
import { C, rect, text, withAlpha, frame, compact, wrap } from '../engine/gfx';
import { Action, lastDevice } from '../engine/input';
import { ease } from '../engine/ease';
import { sfx, applyVolumes } from '../engine/audio';
import { settings, saveSettings, records, resetProgress, clearRun } from '../engine/store';
import { resize } from '../engine/display';
import { Run, CardInst } from '../game/run';
import { SPELL } from '../game/content';
import { Scene, director } from './scene';
import { Button, Menu } from '../ui/widgets';
import { handCard, CARD_W, CARD_H } from '../ui/cards';
import { toTitle, startRun } from './flow';
import type { PlayScene } from './play';

abstract class Overlay extends Scene {
  overlay = true;
  menu = new Menu();
  closing = 0;
  close() { if (!this.closing) { this.closing = 1; sfx.tap(); } }
  fade() { const kIn = ease.out(Math.min(1, this.t / 160)); const kOut = this.closing ? Math.max(0, 1 - this.closing / 140) : 1; return kIn * kOut; }
  update(dt: number) {
    this.menu.update(dt);
    if (this.closing) { this.closing += dt; if (this.closing > 140) director.pop(); }
  }
  dim(a: number) { withAlpha(0.82 * a, () => rect(0, 0, view.W, view.H, C.ink)); }
  pointerDown(x: number, y: number) { this.menu.down(x, y); }
  pointerUp(x: number, y: number) { this.menu.up(x, y); }
  action(a: Action) { if (a === 'b' || a === 'start') this.close(); else this.menu.action(a); }
}

// ---------------------------------------------------------------- pause
export class PauseScene extends Overlay {
  constructor(public play: PlayScene | null, public run: Run | null = play?.run ?? null) { super(); }
  enter() {
    const x0 = view.x0, cy = Math.round(view.H / 2) - 60;
    const items: [string, () => void, 'normal' | 'primary' | 'danger'][] = [
      ['RESUME', () => this.close(), 'primary'],
      ['DECK', () => this.run && director.push(new DeckScene(this.run)), 'normal'],
      ['OPTIONS', () => director.push(new OptionsScene()), 'normal'],
      ['CONTROLS', () => director.push(new ControlsScene()), 'normal'],
    ];
    if (this.run) items.push(['ABANDON RUN', () => {
      const go = () => { this.run!.end(); clearRun(); toTitle(); };
      if (settings.confirmAbandon) director.push(new ConfirmScene('Abandon this run?', 'Your rounds survived still count.', go)); else go();
    }, 'danger']);
    items.push(['QUIT TO TITLE', () => toTitle(), 'normal']);
    items.forEach(([l, f, tone], i) => this.menu.add(new Button(x0 + 30, cy + i * 22, 120, 18, l, f, { tone })));
    this.menu.focus = 0;
  }
  draw() {
    const a = this.fade();
    this.dim(a);
    withAlpha(a, () => {
      const x0 = view.x0, cy = Math.round(view.H / 2) - 60;
      text('PAUSED', x0 + 90, cy - 30, C.gold, 'c');
      if (this.play) text('quitting restarts this round', x0 + 90, cy - 18, C.dim, 'c');
      this.menu.draw();
    });
  }
}

// ---------------------------------------------------------------- options
interface Row { label: string; value?: () => string; change?: (d: number) => void; act?: () => void; bar?: () => number }

export class OptionsScene extends Overlay {
  rows: Row[] = [];
  sel = 0;
  scroll = 0;
  enter() {
    const cyc = <T,>(arr: T[], get: () => T, set: (v: T) => void) => (d: number) => { const i = arr.indexOf(get()); set(arr[(i + d + arr.length) % arr.length]); };
    const tog = (k: keyof typeof settings) => () => { (settings as unknown as Record<string, unknown>)[k] = !settings[k]; };
    const onoff = (k: keyof typeof settings) => () => (settings[k] ? 'on' : 'off');
    this.rows = [
      { label: 'Music', bar: () => settings.music, change: d => { settings.music = Math.max(0, Math.min(10, settings.music + d)); applyVolumes(); } },
      { label: 'Sound', bar: () => settings.sfx, change: d => { settings.sfx = Math.max(0, Math.min(10, settings.sfx + d)); applyVolumes(); sfx.match(settings.sfx, 3); } },
      { label: 'Scaling', value: () => (settings.scaling === 'fit' ? 'fit screen' : 'pixel perfect'), change: cyc(['fit', 'pixel'] as const, () => settings.scaling, v => { settings.scaling = v; resize(); }) },
      { label: 'Game speed', value: () => ({ 1: 'normal', 1.5: 'fast', 2: 'faster' } as Record<number, string>)[settings.speed], change: cyc([1, 1.5, 2] as const, () => settings.speed, v => (settings.speed = v)) },
      { label: 'Screen shake', value: () => settings.shake, change: cyc(['full', 'low', 'off'] as const, () => settings.shake, v => (settings.shake = v)) },
      { label: 'Reduce motion', value: () => settings.motion === 'auto' ? 'auto' : settings.motion === 'reduced' ? 'on' : 'off', change: cyc(['auto', 'reduced', 'full'] as const, () => settings.motion, v => (settings.motion = v)) },
      { label: 'Flashes', value: () => settings.flashes === 'on' ? 'normal' : 'reduced', change: cyc(['on', 'reduced'] as const, () => settings.flashes, v => (settings.flashes = v)) },
      { label: 'Moving background', value: onoff('bgMotion'), change: tog('bgMotion') },
      { label: 'Move hints', value: onoff('hints'), change: tog('hints') },
      { label: 'Vibration', value: onoff('haptics'), change: tog('haptics') },
      { label: 'Left-handed', value: onoff('leftHanded'), change: tog('leftHanded') },
      { label: 'Confirm abandon', value: onoff('confirmAbandon'), change: tog('confirmAbandon') },
      { label: 'Show FPS', value: onoff('fps'), change: tog('fps') },
      { label: 'Fullscreen', value: () => (document.fullscreenElement ? 'on' : 'off'), act: () => { if (document.fullscreenElement) document.exitFullscreen?.(); else document.documentElement.requestFullscreen?.().catch(() => {}); } },
      { label: 'Controls', act: () => director.push(new ControlsScene()) },
      { label: 'Replay tutorial', act: () => import('./tutorial').then(m => m.startTutorial()) },
      { label: 'Reset progress', act: () => director.push(new ConfirmScene('Reset all progress?', 'Records, tips and your saved run are erased.', () => { resetProgress(); director.popTo(director.base!); })) },
    ];
    const x0 = view.x0;
    this.menu.add(new Button(x0 + 50, this.bottom(), 80, 18, 'DONE', () => this.close(), { tone: 'primary' }));
  }
  leave() { saveSettings(); }
  rowH = 15;
  listTop() { return view.safe.t + 30; }
  bottom() { return view.H - view.safe.b - 26; }
  visible() { return Math.floor((this.bottom() - this.listTop() - 6) / this.rowH); }
  rowAt(y: number) { const i = Math.floor((y - this.listTop()) / this.rowH) + this.scroll; return i >= 0 && i < this.rows.length ? i : -1; }
  pointerDown(x: number, y: number) { if (this.menu.down(x, y)) return; }
  pointerUp(x: number, y: number) {
    if (this.menu.up(x, y)) return;
    const i = this.rowAt(y);
    if (i < 0 || y > this.bottom() - 4) return;
    this.sel = i;
    const r = this.rows[i];
    if (r.act) { sfx.tap(); r.act(); }
    else if (r.change) { const d = r.bar && x < view.x0 + 120 ? -1 : 1; r.change(d); sfx.tick(); }
    saveSettings();
  }
  action(a: Action) {
    if (a === 'b' || a === 'start') { this.close(); return; }
    if (a === 'up' || a === 'down') { this.sel = (this.sel + (a === 'down' ? 1 : -1) + this.rows.length) % this.rows.length; sfx.hover(); }
    if (a === 'left' || a === 'right') { this.rows[this.sel].change?.(a === 'right' ? 1 : -1); sfx.tick(); saveSettings(); }
    if (a === 'a') { const r = this.rows[this.sel]; if (r.act) r.act(); else r.change?.(1); sfx.tap(); saveSettings(); }
    const vis = this.visible();
    if (this.sel < this.scroll) this.scroll = this.sel;
    if (this.sel >= this.scroll + vis) this.scroll = this.sel - vis + 1;
  }
  draw() {
    const a = this.fade();
    this.dim(a);
    withAlpha(a, () => {
      const x0 = view.x0, top = view.safe.t + 6;
      text('OPTIONS', x0 + 90, top + 4, C.gold, 'c');
      const vis = this.visible();
      for (let k = 0; k < vis && k + this.scroll < this.rows.length; k++) {
        const i = k + this.scroll, r = this.rows[i], y = this.listTop() + k * this.rowH;
        const focused = i === this.sel && (lastDevice === 'keys' || lastDevice === 'pad');
        if (focused) rect(x0 + 4, y - 3, 172, this.rowH - 1, C.r3);
        text(r.label, x0 + 8, y, r.act ? C.mist : C.text);
        if (r.bar) {
          const v = r.bar();
          text('<', x0 + 104, y, C.dim);
          for (let j = 0; j < 10; j++) rect(x0 + 112 + j * 5, y + 1, 4, 5, j < v ? C.gold : C.r4);
          text('>', x0 + 164, y, C.dim);
        } else if (r.value) text(r.value(), x0 + 172, y, C.gold, 'r');
        else text('>', x0 + 172, y, C.dim, 'r');
      }
      if (this.scroll > 0) text('^', x0 + 90, this.listTop() - 10, C.dim, 'c');
      if (this.scroll + vis < this.rows.length) text('v', x0 + 90, this.listTop() + vis * this.rowH - 4, C.dim, 'c');
      this.menu.draw();
    });
  }
}

// ---------------------------------------------------------------- confirm
export class ConfirmScene extends Overlay {
  constructor(public title: string, public body: string, public yes: () => void) { super(); }
  enter() {
    const x0 = view.x0, cy = Math.round(view.H / 2);
    this.menu.add(new Button(x0 + 16, cy + 20, 70, 18, 'YES', () => { director.pop(); this.yes(); }, { tone: 'danger' }));
    this.menu.add(new Button(x0 + 94, cy + 20, 70, 18, 'NO', () => this.close(), { tone: 'primary' }));
    this.menu.focus = 1;
  }
  draw() {
    const a = this.fade();
    this.dim(a);
    withAlpha(a, () => {
      const x0 = view.x0, cy = Math.round(view.H / 2);
      text(this.title, x0 + 90, cy - 22, C.gold, 'c');
      wrap(this.body, 160).forEach((l, i) => text(l, x0 + 90, cy - 8 + i * 10, C.text, 'c'));
      this.menu.draw();
    });
  }
}

// ---------------------------------------------------------------- controls
export class ControlsScene extends Overlay {
  enter() { this.menu.add(new Button(view.x0 + 50, view.H - view.safe.b - 26, 80, 18, 'BACK', () => this.close(), { tone: 'primary' })); }
  draw() {
    const a = this.fade();
    this.dim(a);
    withAlpha(a, () => {
      const x0 = view.x0; let y = view.safe.t + 10;
      text('CONTROLS', x0 + 90, y, C.gold, 'c'); y += 18;
      const groups: [string, [string, string][]][] = [
        ['TOUCH / MOUSE', [['swap', 'swipe a gem'], ['', 'or tap, then tap'], ['arm card', 'tap it'], ['read card', 'hold it'], ['read gem', 'tap it twice']]],
        ['KEYBOARD', [['move', 'arrows / wasd'], ['pick + swap', 'space, arrow'], ['cards', '1 2 3 / q e'], ['read', 'i'], ['pause', 'esc / p']]],
        ['GAMEPAD', [['move', 'd-pad / stick'], ['pick + swap', 'a, direction'], ['cards', 'lb / rb'], ['read', 'y'], ['pause', 'start']]],
      ];
      for (const [g, rows] of groups) {
        text(g, x0 + 8, y, C.mist); y += 12;
        for (const [k, v] of rows) { text(k, x0 + 12, y, C.text); text(v, x0 + 172, y, C.gold, 'r'); y += 10; }
        y += 6;
      }
      this.menu.draw();
    });
  }
}

// ---------------------------------------------------------------- deck viewer / picker
export class DeckScene extends Overlay {
  scroll = 0; scrollTarget = 0;
  drag: { y: number; s: number; moved: boolean } | null = null;
  cards: CardInst[] = [];
  focusCard = 0;
  constructor(public run: Run, public pick?: { title: string; filter: (c: CardInst) => boolean; onPick: (c: CardInst) => void }, public pileLeft?: number) { super(); }
  enter() {
    this.cards = this.run.d.deck.slice().sort((a, b) => SPELL[a.id].rarity.localeCompare(SPELL[b.id].rarity) || a.id.localeCompare(b.id));
    this.menu.add(new Button(view.x0 + 50, view.H - view.safe.b - 26, 80, 18, this.pick ? 'CANCEL' : 'CLOSE', () => this.close(), { tone: 'primary' }));
  }
  gridTop() { return view.safe.t + 34; }
  pos(i: number): [number, number] { return [view.x0 + 8 + (i % 3) * 56, this.gridTop() + Math.floor(i / 3) * 70 - Math.round(this.scroll)]; }
  maxScroll() { return Math.max(0, Math.ceil(this.cards.length / 3) * 70 - (view.H - view.safe.b - 34 - this.gridTop())); }
  pointerDown(x: number, y: number) { if (this.menu.down(x, y)) return; this.drag = { y, s: this.scrollTarget, moved: false }; }
  pointerMove(_x: number, y: number, down: boolean) {
    if (!down || !this.drag) return;
    if (Math.abs(y - this.drag.y) > 4) this.drag.moved = true;
    this.scrollTarget = Math.max(0, Math.min(this.maxScroll(), this.drag.s - (y - this.drag.y)));
    this.scroll = this.scrollTarget;
  }
  pointerUp(x: number, y: number) {
    const d = this.drag; this.drag = null;
    if (this.menu.up(x, y)) return;
    if (d?.moved || !this.pick) return;
    this.cards.forEach((c, i) => {
      const [cx, cy] = this.pos(i);
      if (x >= cx && x < cx + CARD_W && y >= cy && y < cy + CARD_H && this.pick!.filter(c)) { this.choose(c); }
    });
  }
  choose(c: CardInst) { const p = this.pick!; director.pop(); p.onPick(c); }
  action(a: Action) {
    if (a === 'b' || a === 'start') { this.close(); return; }
    const n = this.cards.length;
    if (a === 'left') this.focusCard = Math.max(0, this.focusCard - 1);
    if (a === 'right') this.focusCard = Math.min(n - 1, this.focusCard + 1);
    if (a === 'up') this.focusCard = Math.max(0, this.focusCard - 3);
    if (a === 'down') this.focusCard = Math.min(n - 1, this.focusCard + 3);
    if (a === 'a' && this.pick && this.pick.filter(this.cards[this.focusCard])) { this.choose(this.cards[this.focusCard]); return; }
    const row = Math.floor(this.focusCard / 3) * 70;
    this.scrollTarget = Math.max(0, Math.min(this.maxScroll(), row - 60));
    sfx.hover();
  }
  update(dt: number) { super.update(dt); this.scroll += (this.scrollTarget - this.scroll) * Math.min(1, dt / 80); }
  draw() {
    const a = this.fade();
    this.dim(a);
    withAlpha(a, () => {
      const x0 = view.x0, top = view.safe.t + 6;
      text(this.pick?.title ?? `YOUR GRIMOIRE`, x0 + 90, top + 2, C.gold, 'c');
      text(this.pick ? 'tap a card' : this.pileLeft !== undefined ? `${this.run.d.deck.length} cards, ${this.pileLeft} left to draw` : `${this.run.d.deck.length} cards`, x0 + 90, top + 13, C.mist, 'c');
      const clipTop = this.gridTop() - 4, clipBottom = view.H - view.safe.b - 32;
      const c2 = (document.createElement('canvas'), null);
      void c2;
      this.cards.forEach((c, i) => {
        const [cx, cy] = this.pos(i);
        if (cy + CARD_H < clipTop || cy > clipBottom) return;
        const ok = !this.pick || this.pick.filter(c);
        handCard(c, cx, cy, { dim: !ok, armed: (lastDevice === 'keys' || lastDevice === 'pad') && i === this.focusCard });
        if (cy + CARD_H + 8 < clipBottom) text(SPELL[c.id].rarity === 'starter' ? '' : SPELL[c.id].rarity, cx + 24, cy + CARD_H + 2, C.dim, 'c');
      });
      // fade edges
      rect(0, clipBottom, view.W, view.H - clipBottom, C.ink);
      this.menu.draw();
      if (!this.pick && this.cards.length > 0) {
        const fi = this.focusCard;
        if (lastDevice === 'keys' || lastDevice === 'pad') wrap(SPELL[this.cards[fi].id].desc, 160).slice(0, 1).forEach(l => text(l, x0 + 90, clipBottom + 2, C.text, 'c'));
      }
    });
    void frame;
  }
}

// ---------------------------------------------------------------- records
export class RecordsScene extends Overlay {
  enter() { this.menu.add(new Button(view.x0 + 50, view.H - view.safe.b - 26, 80, 18, 'BACK', () => this.close(), { tone: 'primary' })); }
  draw() {
    const a = this.fade();
    this.dim(a);
    withAlpha(a, () => {
      const x0 = view.x0; let y = view.safe.t + 30;
      text('RECORDS', x0 + 90, y, C.gold, 'c'); y += 22;
      const rows: [string, string][] = [
        ['most rounds', String(records.bestRounds)], ['best swipe', compact(records.bestSwipe)], ['biggest chain', `${records.bestChain} gems`], ['runs played', String(records.runs)],
      ];
      for (const [k, v] of rows) { text(k, x0 + 20, y, C.text); text(v, x0 + 160, y, C.gold, 'r'); y += 13; }
      y += 10;
      text('DAILY RUNS', x0 + 20, y, C.mist); y += 13;
      const days = Object.entries(records.daily).sort((p, q) => q[0].localeCompare(p[0])).slice(0, 7);
      if (!days.length) text('none yet', x0 + 20, y, C.dim);
      for (const [d, v] of days) { text(d, x0 + 20, y, C.text); text(`${v} rounds`, x0 + 160, y, C.gold, 'r'); y += 11; }
      this.menu.draw();
    });
  }
}
void startRun;
