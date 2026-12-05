import { chromium } from 'playwright-core';
const exe = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const browser = await chromium.launch({ executablePath: exe, headless: true });
const W = +(process.env.W ?? 390), H = +(process.env.H ?? 844);
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 2, hasTouch: true });
const errors = [];
page.on('pageerror', e => errors.push('PAGEERROR ' + e.message + '\n' + e.stack));
page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
await page.goto('http://localhost:5288/');
await page.waitForTimeout(1500);
await page.evaluate(() => window.__g.flow.startRun(null));
await page.waitForTimeout(1000);
await page.evaluate(() => { const m = window.__g.director.top; m.choose(m.liveNodes()[0]); });
await page.waitForTimeout(2400);
const css = async (lx, ly) => page.evaluate(([x, y]) => [x * window.__g.view.scale, y * window.__g.view.scale], [lx, ly]);
for (let i = 0; i < 5; i++) {
  const info = await page.evaluate(() => { const p = window.__g.director.top; const mv = p.board.findMove(); return { mv, bx: p.L.boardX, by: p.L.boardY, swaps: p.swaps, phase: p.phase }; });
  if (!info.mv) break;
  const [a, b] = info.mv;
  const [ax, ay] = await css(info.bx + (a % 7) * 24 + 12, info.by + Math.floor(a / 7) * 24 + 12);
  const [bx, by] = await css(info.bx + (b % 7) * 24 + 12, info.by + Math.floor(b / 7) * 24 + 12);
  await page.mouse.move(ax, ay); await page.mouse.down();
  for (let k = 1; k <= 6; k++) { await page.mouse.move(ax + (bx - ax) * k / 6, ay + (by - ay) * k / 6); await page.waitForTimeout(16); }
  await page.mouse.up();
  await page.waitForTimeout(150);
  const after = await page.evaluate(() => { const p = window.__g.director.top; return { swaps: p.swaps, phase: p.phase }; });
  console.log('swipe', i, info.swaps, '->', after.swaps, after.phase);
  await page.waitForTimeout(1500);
}
// tap a card (arm), then long-press another (inspect)
const slot = await page.evaluate(() => { const p = window.__g.director.top; const s = p.slots[1]; return [s.x.x + 24, s.y.x + 30]; });
const [sx, sy] = await css(slot[0], slot[1]);
await page.mouse.click(sx, sy);
await page.waitForTimeout(300);
console.log('armed', await page.evaluate(() => window.__g.director.top.armed));
await page.screenshot({ path: 'tools/shots/40-armed.png' });
await page.mouse.move(sx, sy); await page.mouse.down(); await page.waitForTimeout(600); await page.mouse.up();
await page.waitForTimeout(300);
console.log('inspect', await page.evaluate(() => !!window.__g.director.top.inspect));
await page.screenshot({ path: 'tools/shots/41-inspect-hold.png' });
// keyboard: escape closes, then arrows + space swap
await page.keyboard.press('Escape'); await page.waitForTimeout(250);
await page.keyboard.press('ArrowRight'); await page.keyboard.press('Space'); await page.keyboard.press('ArrowDown');
await page.waitForTimeout(400);
await page.screenshot({ path: 'tools/shots/42-keys.png' });
// pause via escape
await page.waitForTimeout(1500);
await page.keyboard.press('Escape'); await page.waitForTimeout(400);
await page.screenshot({ path: 'tools/shots/43-pause.png' });
console.log('ERRORS:', errors.length ? errors.join('\n') : 'none');
await browser.close();
