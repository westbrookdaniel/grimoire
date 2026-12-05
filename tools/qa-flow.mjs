import { chromium } from 'playwright-core';
const exe = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const browser = await chromium.launch({ executablePath: exe, headless: true });
const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
const errors = [];
page.on('pageerror', e => errors.push('PAGEERROR ' + e.message + '\n' + e.stack));
const g = f => page.evaluate(f);
const W = ms => page.waitForTimeout(ms);
await page.goto('http://localhost:5288/'); await W(1500);
// tutorial all the way through
await g(() => import('/src/scenes/tutorial.ts').then(m => m.startTutorial())); await W(1400);
for (let i = 0; i < 16; i++) {
  const st = await g(() => { const p = window.__g.director.top; const t = p.tutorial; if (!t) return 'none'; t.t = 1000;
    if (p.phase !== 'idle') return 'busy ' + t.step;
    const w = t.cur.wait;
    if (w === 'free') return 'free ' + t.step;
    if (t.blocking) { t.tap(); return 'tap ' + t.step; }
    if (w.swipe) { const [[a, b], [c, d]] = w.swipe; p.trySwipe(a * 7 + b, c * 7 + d); return 'swipe ' + t.step; }
    if (w.cast) { const slot = p.slots.findIndex(s => s.card && s.card.id === w.cast); if (slot < 0) return 'nocard ' + t.step; p.castCard(slot, w.at ? w.at[0] * 7 + w.at[1] : -1); return 'cast ' + t.step; }
    return '? ' + t.step; });
  console.log(st);
  await W(400); await page.screenshot({ path: `tools/shots/5t-${String(i).padStart(2, '0')}.png` });
  if (st.startsWith('free')) break;
  await W(1400);
}
await page.screenshot({ path: 'tools/shots/50-tut-free.png' });
// free round: swipe until win
for (let i = 0; i < 14; i++) { await page.evaluate((i) => { const p = window.__g.director.top; if (!p.board || p.phase !== 'idle') return; const s = p.slots.findIndex(x => x.card); if (s >= 0 && i % 2 === 0) { const c = p.cardOf(s); p.castCard(s, c && window.__g.spellTarget && c ? 24 : 24); return; } const mv = p.board.findMove(); if (mv) p.trySwipe(mv[0], mv[1]); }, i); await W(1500); }
await page.screenshot({ path: 'tools/shots/51-tut-end.png' });
await W(2500);
console.log('after tutorial top:', await g(() => window.__g.director.top.constructor.name), 'done', await g(() => JSON.parse(localStorage.getItem('grimoire.records')||'{}').tutorialDone));
// lose path
await g(() => window.__g.flow.startRun(null)); await W(1000);
await g(() => { const m = window.__g.director.top; m.choose(m.liveNodes()[0]); }); await W(2200);
await g(() => { const p = window.__g.director.top; p.swaps = 1; const mv = p.board.findMove(); p.trySwipe(mv[0], mv[1]); }); await W(5500);
await page.screenshot({ path: 'tools/shots/52-gameover.png' });
console.log('after lose:', await g(() => window.__g.director.top.constructor.name));
// boss round + event
await g(() => { window.__g.flow.startRun(null); }); await W(900);
await g(() => { const run = window.__g.director.top.run; run.d.round = 5; window.__g.flow.goMap(run); }); await W(1200);
await page.screenshot({ path: 'tools/shots/53-boss-map.png' });
await g(() => { const m = window.__g.director.top; m.choose(m.liveNodes()[0]); }); await W(1500);
await page.screenshot({ path: 'tools/shots/54-boss-intro.png' });
await g(() => { const run = window.__g.director.top.run; import('/src/scenes/after.ts').then(m => window.__g.director.set(new m.EventScene(run))); }); await W(1300);
await page.screenshot({ path: 'tools/shots/55-event.png' });
await g(() => window.__g.director.top.menu.buttons[0].onTap()); await W(500);
await page.screenshot({ path: 'tools/shots/56-event-result.png' });
console.log('ERRORS:', errors.length ? errors.join('\n') : 'none');
await browser.close();
