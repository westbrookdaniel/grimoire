// Buttons and focus navigation. A button is a clear tap target: an outlined plate with a
// pressed state. Arrow keys and the d-pad move focus between buttons by position.
import { C, rect, text, textWidth, withAlpha } from '../engine/gfx';
import { Action, pointer, lastDevice } from '../engine/input';
import { sfx } from '../engine/audio';

export type Tone = 'normal' | 'primary' | 'hot' | 'danger' | 'ghost';

export class Button {
  pressT = 0;      // ms remaining of press feedback
  hover = false;
  enabled = true;
  visible = true;
  appear = 1;      // 0..1 entrance progress (set by scenes)
  constructor(
    public x: number, public y: number, public w: number, public h: number,
    public label: string,
    public onTap: () => void,
    public opts: { tone?: Tone; right?: string; align?: 'c' | 'l'; coin?: boolean; sub?: string; icon?: (x: number, y: number) => void } = {},
  ) {}
  hit(px: number, py: number) { return this.visible && this.enabled && px >= this.x - 2 && px < this.x + this.w + 2 && py >= this.y - 2 && py < this.y + this.h + 2; }
  draw(focused: boolean, ox = 0, oy = 0) {
    if (!this.visible || this.appear <= 0) return;
    const tone = this.enabled ? this.opts.tone ?? 'normal' : 'ghost';
    const down = this.pressT > 0 ? 1 : 0;
    const x = Math.round(this.x + ox), y = Math.round(this.y + oy + down + (1 - this.appear) * 6);
    withAlpha(this.appear, () => {
      const fill = tone === 'hot' ? C.gold : tone === 'primary' ? C.bronzeDk : tone === 'danger' ? C.blood : tone === 'ghost' ? C.r2 : C.r3;
      const rim = tone === 'hot' ? C.goldLt : tone === 'primary' ? C.gold : tone === 'danger' ? C.red : tone === 'ghost' ? C.r4 : C.bronze;
      const top = tone === 'hot' ? C.white : tone === 'primary' ? C.goldDk : tone === 'danger' ? C.red : C.r5;
      if (!down) rect(x, y + 1, this.w, this.h, C.ink);
      rect(x, y, this.w, this.h, C.ink);
      rect(x + 1, y + 1, this.w - 2, this.h - 2, (this.hover || focused) && this.enabled ? C.white : rim);
      rect(x + 2, y + 2, this.w - 4, this.h - 4, fill);
      rect(x + 2, y + 2, this.w - 4, 1, top);
      const ty = y + Math.floor((this.h - 7) / 2);
      const col = tone === 'hot' ? C.ink : !this.enabled ? C.dim : tone === 'primary' ? C.white : C.text;
      let lx = this.opts.align === 'l' ? x + 6 : Math.round(x + this.w / 2 - (textWidth(this.label) + (this.opts.coin ? 7 : 0)) / 2);
      if (this.opts.icon) { this.opts.icon(lx, ty); lx += 10; }
      if (this.opts.coin && this.opts.align !== 'l') { coin(lx, ty + 1); lx += 7; }
      text(this.label, lx, ty, col, 'l', false);
      if (this.opts.right) {
        const rw = text(this.opts.right, x + this.w - 6, ty, tone === 'hot' ? C.ink : this.enabled ? C.gold : C.dim, 'r', false);
        if (this.opts.coin) coin(x + this.w - 6 - rw - 7, ty + 1);
      }
    });
  }
}

export function coin(x: number, y: number) {
  rect(x + 1, y, 3, 1, C.goldDk); rect(x, y + 1, 5, 3, C.gold); rect(x + 1, y + 4, 3, 1, C.goldDk); rect(x + 1, y + 1, 1, 1, C.white);
}

export class Menu {
  buttons: Button[] = [];
  focus = -1;
  private downOn: Button | null = null;
  add(b: Button) { this.buttons.push(b); return b; }
  clear() { this.buttons = []; this.focus = -1; }
  update(dt: number, px = pointer.x, py = pointer.y) {
    for (const b of this.buttons) {
      if (b.pressT > 0) b.pressT -= dt;
      b.hover = pointer.mouse && b.hit(px, py);
    }
  }
  draw(ox = 0, oy = 0) {
    const showFocus = lastDevice === 'keys' || lastDevice === 'pad';
    this.buttons.forEach((b, i) => b.draw(showFocus && i === this.focus, ox, oy));
  }
  down(x: number, y: number): boolean {
    this.downOn = this.buttons.find(b => b.hit(x, y)) ?? null;
    if (this.downOn) { this.downOn.pressT = 120; return true; }
    return false;
  }
  up(x: number, y: number): boolean {
    const b = this.downOn; this.downOn = null;
    if (b && b.hit(x, y)) { sfx.tap(); b.onTap(); return true; }
    return false;
  }
  cancel() { this.downOn = null; }
  action(a: Action): boolean {
    const live = this.buttons.filter(b => b.visible && b.enabled);
    if (!live.length) return false;
    if (a === 'a') {
      const b = this.buttons[this.focus];
      if (b && b.visible && b.enabled) { b.pressT = 120; sfx.tap(); b.onTap(); return true; }
      this.focus = this.buttons.indexOf(live[0]);
      return true;
    }
    const dir = a === 'up' ? [0, -1] : a === 'down' ? [0, 1] : a === 'left' ? [-1, 0] : a === 'right' ? [1, 0] : a === 'tab' ? [0, 1] : null;
    if (!dir) return false;
    const cur = this.buttons[this.focus];
    if (!cur || !cur.visible) { this.focus = this.buttons.indexOf(live[0]); sfx.hover(); return true; }
    const cx = cur.x + cur.w / 2, cy = cur.y + cur.h / 2;
    let best: Button | null = null, bs = Infinity;
    for (const b of live) {
      if (b === cur) continue;
      const bx = b.x + b.w / 2 - cx, by = b.y + b.h / 2 - cy;
      const along = bx * dir[0] + by * dir[1];
      if (along <= 2) continue;
      const across = Math.abs(bx * dir[1] - by * dir[0]);
      const s = along + across * 2.2;
      if (s < bs) { bs = s; best = b; }
    }
    if (!best && a === 'tab') best = live[(live.indexOf(cur) + 1) % live.length];
    if (best) { this.focus = this.buttons.indexOf(best); sfx.hover(); }
    return true;
  }
}

export function section(label: string, x: number, y: number, w: number) {
  const tw = text(label, x, y, C.mist);
  rect(x + tw + 4, y + 3, w - tw - 4, 1, C.r6);
}
