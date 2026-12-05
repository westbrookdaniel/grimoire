import { resize, present, ctx, view } from './engine/display';
import { loadFont, text, C, rect } from './engine/gfx';
import { initInput, pollGamepad } from './engine/input';
import { unlockAudio, startMusic, suspendAudio } from './engine/audio';
import { settings } from './engine/store';
import { loadSprites } from './ui/sprites';
import { consumeHitStop } from './ui/fx';
import { director } from './scenes/scene';
import { TitleScene } from './scenes/title';
import { PlayScene } from './scenes/play';

async function boot() {
  resize();
  ctx.fillStyle = C.ink; ctx.fillRect(0, 0, view.W, view.H); present();
  await loadFont('/assets/monogram.ttf');
  await loadSprites();
  initInput(() => director.sink, () => { unlockAudio(); startMusic(); });
  director.set(new TitleScene());
  // load every screen up front so transitions never wait on code
  Promise.all([import('./scenes/map'), import('./scenes/shop'), import('./scenes/after'), import('./scenes/menus'), import('./scenes/tutorial')]).catch(() => {});

  let last = performance.now();
  let fpsT = 0, frames = 0, fps = 60;
  const loop = (now: number) => {
    const raw = Math.min(50, now - last);
    last = now;
    pollGamepad(raw);
    const dt = consumeHitStop(raw);
    ctx.imageSmoothingEnabled = false;
    director.frame(dt);
    if (settings.fps) {
      frames++; fpsT += raw;
      if (fpsT > 500) { fps = Math.round((frames * 1000) / fpsT); frames = 0; fpsT = 0; }
      rect(view.W - 26, view.H - 12, 26, 12, C.ink);
      text(String(fps), view.W - 3, view.H - 9, C.jade, 'r', false);
    }
    present();
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);

  let resizeT = 0;
  const onResize = () => {
    clearTimeout(resizeT);
    resizeT = window.setTimeout(() => {
      resize();
      // re-layout scenes that depend on screen size
      for (const s of director.stack) {
        const anyS = s as unknown as { layout?: () => void; buildMenu?: () => void; placeSlots?: (i?: boolean) => void };
        anyS.layout?.(); anyS.buildMenu?.(); anyS.placeSlots?.(true);
      }
    }, 60);
  };
  window.addEventListener('resize', onResize);
  window.visualViewport?.addEventListener('resize', onResize);
  document.addEventListener('visibilitychange', () => {
    suspendAudio(document.hidden);
    const top = director.top;
    if (document.hidden && top instanceof PlayScene && top.phase !== 'won' && top.phase !== 'lost') top.pause();
  });
}

boot();

// dev-only hooks for automated QA
if (import.meta.env.DEV) {
  import('./scenes/flow').then(flow => { (window as unknown as Record<string, unknown>).__g = { director, flow, view }; });
}
