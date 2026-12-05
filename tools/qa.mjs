// QA driver: plays through screens with debug hooks, screenshots each, reports errors.
import { chromium } from 'playwright-core';
const URL = process.env.URL ?? 'http://localhost:5288/';
const W = +(process.env.W ?? 390), H = +(process.env.H ?? 844);
const out = process.env.OUT ?? 'tools/shots';
const exe = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const browser = await chromium.launch({ executablePath: exe, headless: true });
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 2 });
const errors = [];
page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errors.push(m.text()); });
page.on('pageerror', e => errors.push('PAGEERROR ' + e.message + '\n' + e.stack));
const shot = async name => { await page.screenshot({ path: `${out}/${name}.png` }); console.log('shot', name); };
const wait = ms => page.waitForTimeout(ms);
await page.goto(URL);
await wait(2200);
await shot('01-title');
const steps = (process.env.STEPS ?? 'run').split(',');
if (steps.includes('run')) {
  await page.evaluate(() => window.__g.flow.startRun(null));
  await wait(1200); await shot('02-map');
  await page.evaluate(() => { const m = window.__g.director.top; m.choose(m.liveNodes()[0]); });
  await wait(1600); await shot('03-play-intro');
  await wait(800); await shot('04-play');
  // play a few swipes via the engine's move finder
  for (let i = 0; i < 6; i++) {
    await page.evaluate((i) => {
      const p = window.__g.director.top;
      if (i === 1) p.armSlot(0);
      const mv = p.board.findMove(); if (mv) p.trySwipe(mv[0], mv[1]);
    }, i);
    await wait(i === 1 ? 350 : 1400);
    if (i === 1) await shot('05-resolving');
  }
  await wait(1200); await shot('06-after-swipes');
  await page.evaluate(() => { const p = window.__g.director.top; p.openInspect(0); });
  await wait(400); await shot('07-inspect');
  await page.waitForFunction(() => window.__g.director.top.phase === 'idle' || window.__g.director.top.phase === 'won', null, { timeout: 15000 });
  await page.evaluate(() => { const p = window.__g.director.top; p.closeInspect(); p.score = Math.max(p.score, p.target); p.scoreShown = p.score; p.win(); });
  await wait(2600); await shot('08-cleared');
  await wait(1500); await shot('08b-cleared');
  await page.waitForFunction(() => window.__g.director.top.constructor.name === 'ClearedScene', null, { timeout: 15000 });
  await page.evaluate(() => window.__g.director.top.menu.buttons[0].onTap());
  await page.waitForFunction(() => window.__g.director.top.constructor.name === 'ShopScene', null, { timeout: 15000 });
  await wait(900); await shot('09-shop');
  await page.evaluate(() => window.__g.director.top.openSpell(0));
  await wait(400); await shot('10-shop-inspect');
  await page.evaluate(() => { const s = window.__g.director.top; s.insp = null; s.upgrade(); });
  await wait(600); await shot('11-deck-pick');
  await page.evaluate(() => window.__g.director.pop());
  await page.evaluate(() => window.__g.flow.nextRound(window.__g.director.top.run));
  await wait(1300); await shot('12-map2');
}
if (steps.includes('tutorial')) {
  await page.evaluate(() => import('/src/scenes/tutorial.ts').then(m => m.startTutorial()));
  await wait(1500); await shot('20-tut1');
  for (let s = 0; s < 8; s++) {
    await page.evaluate(() => { const p = window.__g.director.top; const t = p.tutorial; const st = t.step; t.t = 1000;
      if (t.blocking) { t.tap(); return; }
      const hl = t.highlight; if (hl.length === 2) { p.trySwipe(hl[0], hl[1]); return; }
      if (p.slots.some(s => s.card && s.card.id === 'frost') && p.armed < 0) { p.armSlot(p.slots.findIndex(s => s.card && s.card.id === 'frost')); }
    });
    await wait(1700); await shot(`2${s + 1}-tut`);
  }
}
if (steps.includes('options')) {
  await page.evaluate(() => import('/src/scenes/menus.ts').then(m => window.__g.director.push(new m.OptionsScene())));
  await wait(500); await shot('30-options');
}
console.log('ERRORS:', errors.length ? errors.join('\n') : 'none');
await browser.close();
