// Unified input. Touch, mouse and pen arrive as pointer events in logical pixels.
// Keyboard and gamepad map to one set of named actions, so every screen can be played
// with any device.
import { screenCanvas, toLogical } from './display';

export type Action = 'up' | 'down' | 'left' | 'right' | 'a' | 'b' | 'x' | 'y' | 'lb' | 'rb' | 'start' | 'select' | '1' | '2' | '3' | 'tab';

export interface InputSink {
  pointerDown?(x: number, y: number): void;
  pointerMove?(x: number, y: number, down: boolean): void;
  pointerUp?(x: number, y: number): void;
  pointerCancel?(): void;
  action?(a: Action, repeat: boolean): void;
}

export const pointer = { x: -100, y: -100, down: false, mouse: false, lastMoveT: 0 };
export let lastDevice: 'touch' | 'mouse' | 'keys' | 'pad' = 'touch';

let sink: () => InputSink | null = () => null;
let activeId: number | null = null;

export function initInput(getSink: () => InputSink | null, onFirstGesture: () => void) {
  sink = getSink;
  let first = true;
  const unlock = () => { if (first) { first = false; onFirstGesture(); } };

  screenCanvas.addEventListener('pointerdown', e => {
    unlock();
    if (activeId !== null && e.pointerId !== activeId) return;   // ignore other fingers mid-gesture
    activeId = e.pointerId;
    try { screenCanvas.setPointerCapture(e.pointerId); } catch { /* ignore */ }
    lastDevice = e.pointerType === 'mouse' ? 'mouse' : 'touch';
    pointer.mouse = e.pointerType === 'mouse';
    const [x, y] = toLogical(e.clientX, e.clientY);
    pointer.x = x; pointer.y = y; pointer.down = true;
    sink()?.pointerDown?.(x, y);
    e.preventDefault();
  });
  screenCanvas.addEventListener('pointermove', e => {
    if (activeId !== null && e.pointerId !== activeId) return;
    const [x, y] = toLogical(e.clientX, e.clientY);
    pointer.x = x; pointer.y = y; pointer.lastMoveT = performance.now();
    if (e.pointerType === 'mouse') { pointer.mouse = true; if (!pointer.down) lastDevice = 'mouse'; }
    sink()?.pointerMove?.(x, y, pointer.down);
  });
  const end = (e: PointerEvent, cancel: boolean) => {
    if (e.pointerId !== activeId) return;
    activeId = null;
    const [x, y] = toLogical(e.clientX, e.clientY);
    pointer.down = false;
    if (cancel) sink()?.pointerCancel?.(); else sink()?.pointerUp?.(x, y);
    if (e.pointerType !== 'mouse') { pointer.x = -100; pointer.y = -100; }
  };
  screenCanvas.addEventListener('pointerup', e => end(e, false));
  screenCanvas.addEventListener('pointercancel', e => end(e, true));
  screenCanvas.addEventListener('contextmenu', e => e.preventDefault());

  const keyMap: Record<string, Action> = {
    ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
    Space: 'a', Enter: 'a', KeyZ: 'a', Escape: 'b', Backspace: 'b', KeyX: 'b', KeyQ: 'lb', KeyE: 'rb',
    Digit1: '1', Digit2: '2', Digit3: '3', KeyI: 'y', KeyR: 'x', KeyP: 'start', Tab: 'tab',
  };
  window.addEventListener('keydown', e => {
    unlock();
    const a = keyMap[e.code];
    if (!a) return;
    if (a === 'tab') e.preventDefault();
    lastDevice = 'keys';
    sink()?.action?.(a, e.repeat);
    if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault();
  });
}

// ---------------- gamepad ----------------
const padPrev: boolean[] = [];
const padHeld: number[] = [];
const PAD: Record<number, Action> = { 12: 'up', 13: 'down', 14: 'left', 15: 'right', 0: 'a', 1: 'b', 2: 'x', 3: 'y', 4: 'lb', 5: 'rb', 9: 'start', 8: 'select' };

export function pollGamepad(dtMs: number) {
  const pads = navigator.getGamepads?.() ?? [];
  const gp = Array.from(pads).find(p => p && p.connected);
  if (!gp) return;
  const pressed: Record<number, boolean> = {};
  for (const k of Object.keys(PAD)) pressed[+k] = !!gp.buttons[+k]?.pressed;
  // left stick as d-pad
  const ax = gp.axes[0] ?? 0, ay = gp.axes[1] ?? 0;
  if (ax < -0.55) pressed[14] = true; if (ax > 0.55) pressed[15] = true;
  if (ay < -0.55) pressed[12] = true; if (ay > 0.55) pressed[13] = true;
  for (const k of Object.keys(PAD)) {
    const b = +k, now = pressed[b], was = padPrev[b];
    if (now && !was) { lastDevice = 'pad'; sink()?.action?.(PAD[b], false); padHeld[b] = 0; }
    else if (now && was && b >= 12) {      // d-pad auto-repeat
      padHeld[b] = (padHeld[b] ?? 0) + dtMs;
      if (padHeld[b] > 320) { padHeld[b] -= 110; sink()?.action?.(PAD[b], true); }
    }
    padPrev[b] = now;
  }
}

export function vibrate(ms: number, enabled: boolean) {
  if (!enabled) return;
  try { navigator.vibrate?.(ms); } catch { /* unsupported */ }
}
