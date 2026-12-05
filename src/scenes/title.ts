// Title: the painted logo drops in and shimmers, over the drifting pattern
// with a few runes tumbling past. Menu buttons stagger in below.
import { view, ctx } from '../engine/display';
import { C, rect, text, withAlpha } from '../engine/gfx';
import { Action } from '../engine/input';
import { ease } from '../engine/ease';
import { sfx, startMusic, setMusicRoot } from '../engine/audio';
import { records, settings } from '../engine/store';
import { todaySeedKey } from '../engine/rng';
import { Run } from '../game/run';
import { PLACES } from '../game/content';
import { drawBackground, setPlace, drawParticles, burst } from '../ui/fx';
import { drawGem, logoImage } from '../ui/sprites';
import { Scene, director } from './scene';
import { Button, Menu } from '../ui/widgets';
import { startRun, continueRun } from './flow';

export class TitleScene extends Scene {
  menu = new Menu();
  floaters: { x: number; y: number; vy: number; color: number; mark: number }[] = [];
  enter() {
    setPlace(PLACES[0]); setMusicRoot(PLACES[0].music); startMusic();
    this.layout();
    for (let i = 0; i < 9; i++) this.floaters.push({ x: Math.random() * view.W, y: Math.random() * view.H, vy: 6 + Math.random() * 10, color: i % 5, mark: i % 3 });
  }
  layout() {
    const x0 = view.x0;
    const ly = this.logoY();
    this.menu.clear();
    const save = Run.load();
    let y = Math.max(ly + 70, Math.round(view.H * 0.48));
    const add = (label: string, f: () => void, tone: 'normal' | 'primary' | 'hot' = 'normal', sub?: string) => { const b = this.menu.add(new Button(x0 + 30, y, 120, 19, label, f, { tone, sub })); b.appear = 0; y += 23; return b; };
    if (save) add(`CONTINUE  R${save.d.round}`, () => continueRun(), 'primary');
    add('NEW RUN', () => startRun(null), save ? 'normal' : 'primary');
    const today = todaySeedKey();
    add('DAILY RUN', () => startRun(today));
    add('TUTORIAL', () => import('./tutorial').then(m => m.startTutorial()), records.tutorialDone ? 'normal' : 'hot');
    add('OPTIONS', () => import('./menus').then(m => director.push(new m.OptionsScene())));
    add('RECORDS', () => import('./menus').then(m => director.push(new m.RecordsScene())));
    this.menu.focus = 0;
  }
  logoY() { return view.safe.t + Math.max(30, Math.round(view.H * 0.16)); }
  update(dt: number) {
    this.menu.update(dt);
    this.menu.buttons.forEach((b, i) => { b.appear = ease.out(Math.min(1, Math.max(0, (this.t - 700 - i * 55) / 260))); });
    for (const f of this.floaters) { f.y += (f.vy * dt) / 1000; if (f.y > view.H + 30) { f.y = -30; f.x = Math.random() * view.W; } }
  }
  pointerDown(x: number, y: number) { this.menu.down(x, y); }
  pointerUp(x: number, y: number) { this.menu.up(x, y); }
  action(a: Action) { this.menu.action(a); }
  draw(dt: number) {
    drawBackground(dt);
    for (const f of this.floaters) withAlpha(0.25, () => drawGem(f.color, f.mark === 0 ? 'none' : f.mark === 1 ? 'needleH' : 'kiln', 0, f.x, f.y));
    // logo drops in and settles
    const logo = logoImage();
    if (logo) {
      const lx = view.x0 + Math.round((180 - logo.img.width) / 2);
      const k = Math.min(1, Math.max(0, (this.t - 150) / 520));
      const ly0 = this.logoY() - 4 - Math.round((1 - ease.outBack(k)) * 26);
      withAlpha(Math.min(1, k * 2), () => ctx.drawImage(logo.img, lx, ly0));
    }
    const x0 = view.x0, ly = this.logoY();
    withAlpha(Math.min(1, Math.max(0, (this.t - 600) / 400)), () => text('a match-3 game', x0 + 90, ly + 38, C.mist, 'c'));
    this.menu.draw();
    const fy = view.H - view.safe.b - 14;
    if (records.bestRounds > 0) text(`best: ${records.bestRounds} rounds`, x0 + 90, fy, C.dim, 'c');
    drawParticles(dt);
    void settings;
  }
}
