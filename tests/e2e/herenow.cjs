// "Here now" counts (owner, Dec 18 2026): the live Cardinals Girls Basketball game shows 27 on Explore and its page,
// checking in adds 1, checking out takes it back, "Check in again" adds just 1. Run: node tests/e2e/herenow.cjs [url]
const { chromium } = require('playwright');
const { phone } = require('./phone.cjs');
const URL = process.argv[2] || 'http://localhost:5173/';
const out = '/home/user/community-cool/screenshots/';
let fails = 0; const ok = (c, m) => { if (!c) fails++; console.log((c ? 'ok   ' : 'FAIL ') + m); };
(async () => {
  const b = await chromium.launch(); const p = await b.newPage(phone(20)); const errs = []; // 8 PM: the game is on
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  const quiet = async () => { for (let t = 0; t < 12000 && await p.$('.burst'); t += 200) await p.waitForTimeout(200); };
  await p.goto(URL); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(1000);
  const metas = await p.$$eval('.now-card, .now-item, [class*="now"]', (els) => els.map((e) => e.textContent));
  ok(!metas.some((t) => /(^|\D)0 here now/.test(t)), 'no "0 here now" on Explore');
  const cards = () => p.$$eval('.now-card', (els) => els.map((e) => [e.querySelector('.now-title').textContent, e.querySelector('.now-meta').textContent]));
  const girls = (await cards()).find(([t]) => /Girls Basketball/i.test(t)) || ['', ''];
  ok(/^27 here now/.test(girls[1]), 'Happening now: ' + girls.join(' — '));
  ok((await cards()).every(([, m]) => !/^0 here now/.test(m)), 'every live card has a count: ' + (await cards()).map(([, m]) => m.split(' ·')[0]).join(', '));
  await p.screenshot({ path: out + 'herenow-explore.png' });
  const here = async () => +(await p.textContent('.stat:has-text("checked in") strong'));
  await p.goto(URL + '#event-girls-bball'); await p.waitForTimeout(800);
  ok(await here() === 27, 'event page: 27 checked in');
  await p.click('.ep-actions .btn.primary'); await p.waitForTimeout(400);
  await p.click('.ci-primer .btn.primary'); await quiet();
  await p.click('.ci-sheet .stay-actions .btn.ghost'); await quiet(); await p.click('.ci-sheet .stay-actions .btn.primary'); await p.waitForTimeout(500);
  // checked in then out; now check in, look, then out again
  ok(await here() === 27, 'after check-out: back to 27');
  await p.click('.ep-actions button:has-text("Check in again")'); await p.waitForTimeout(400);
  if (await p.$('.ci-primer')) await p.click('.ci-primer .btn.primary');
  await p.waitForSelector('.ci-sheet .stay', { timeout: 5000 }); await quiet();
  await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  if (await p.$('.ci-sheet')) { await p.mouse.click(195, 40); await p.waitForTimeout(400); }
  ok(await here() === 28, 'after "Check in again": 28 (only +1)');
  await p.goto(URL); await p.waitForTimeout(800);
  const g2 = (await cards()).find(([t]) => /Girls Basketball/i.test(t)) || ['', ''];
  ok(/^28 here now/.test(g2[1]), 'Explore matches the event page: ' + g2[1]);
  console.log('errors:', errs); await b.close(); process.exit(fails ? 1 : 0);
})();
