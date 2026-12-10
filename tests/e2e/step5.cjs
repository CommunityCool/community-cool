const { chromium, devices } = require('playwright');
const out = '/home/user/community-cool/screenshots/';
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext(require('./phone.cjs').phone());
  const p = await ctx.newPage();
  await require('./phone.cjs').passPrimer(p);
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type()==='error' && errs.push(m.text()));
  await p.goto('http://localhost:5173/'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(800);
  await p.click('.tab:has-text("Check in")'); await p.waitForTimeout(400);
  await p.screenshot({ path: out + 'step5-checkin-tab.png' });
  const today = () => p.textContent('.today-top strong');
  // 1. check in at Hoops Night (pretend)
  await p.click('.ci-row:has-text("Hoops") .btn'); await p.waitForTimeout(300);
  await p.screenshot({ path: out + 'step5-checking.png' });
  await p.waitForTimeout(1000);
  await p.screenshot({ path: out + 'step5-plus50.png' });
  await p.waitForTimeout(1800);
  // 2. host code via peek
  await p.click('.ci-sheet .linkish'); const code = (await p.textContent('.ci-sheet .peek strong')).trim();
  await p.fill('.ci-sheet .code-row input', '1234' === code ? '4321' : '1234'); await p.click('.ci-sheet .code-row .btn');
  console.log('wrong code msg:', await p.textContent('.ci-sheet .err'));
  await p.fill('.ci-sheet .code-row input', code); await p.click('.ci-sheet .code-row .btn'); await p.waitForTimeout(500);
  // 3. skip ahead 3x
  for (let i = 0; i < 3; i++) { await p.click('.ci-sheet .demo-btn'); await p.waitForTimeout(250); }
  await p.waitForTimeout(2000);
  await p.screenshot({ path: out + 'step5-active-stay.png' });
  console.log('receipt:', await p.$$eval('.ci-sheet .receipt li', l => l.map(x => x.innerText.replace('\n', ' '))));
  await p.click('.ci-sheet .btn:has-text("Done")'); await p.waitForTimeout(300);
  console.log('today after hoops:', await today());
  // 4. second event, run into the daily max
  await p.click('.ci-row:has-text("Sticker") .btn'); await p.waitForTimeout(3000);
  if (await p.$('.levelup')) { console.log('level-up appeared:', await p.textContent('.lu-card h2')); await p.click('.lu-card .btn'); }
  for (let i = 0; i < 6; i++) {
    if (await p.$('.levelup')) { await p.waitForTimeout(400); console.log('level-up appeared:', await p.textContent('.lu-card h2')); await p.click('.lu-card .btn'); }
    if (await p.$('.ci-sheet .demo-btn')) { await p.click('.ci-sheet .demo-btn'); await p.waitForTimeout(1800); }
  }
  if (await p.$('.levelup')) await p.click('.lu-card .btn')
  await p.waitForTimeout(2000);
  console.log('cap note:', await p.textContent('.ci-sheet .cap-note').catch(() => 'none'));
  await p.screenshot({ path: out + 'step5-daily-max.png' });
  await p.click('.ci-sheet .btn:has-text("Done")'); await p.waitForTimeout(300);
  console.log('today after sticker:', await today(), 'done chips:', await p.$$eval('.done-chip', x => x.length));
  await p.reload(); await p.waitForTimeout(800); await p.click('.tab:has-text("Check in")'); await p.waitForTimeout(300);
  console.log('after reload today:', await today());
  // 5. event page shows checked-in state
  await p.click('.ci-row:has-text("Hoops") .ci-info'); await p.waitForTimeout(400);
  console.log('event page button:', await p.textContent('.ep-actions .btn'));
  console.log('errors:', errs);
  // 6. Real GPS: far away, then at East High
  for (const [label, geo] of [['far (Madison)', { latitude: 43.0731, longitude: -89.4012 }], ['at East High', { latitude: 43.1723, longitude: -89.2121 }]]) {
    const c2 = await b.newContext({ ...require('./phone.cjs').phone(), geolocation: geo, permissions: ['geolocation'] });
    const q = await c2.newPage(); q.on('pageerror', e => errs.push(e.message));
    await require('./phone.cjs').passPrimer(q);
    await q.goto('http://localhost:5173/'); await q.evaluate(() => localStorage.clear()); await q.reload(); await q.waitForTimeout(600);
    await q.click('.tab:has-text("Check in")'); await q.click('.seg button:has-text("Real GPS")');
    await q.click('.ci-row:has-text("Hoops") .btn'); await q.waitForTimeout(400);
    await q.evaluate(() => document.querySelector('.ci-primer .btn.primary')?.click()); await q.waitForTimeout(2500);
    const txt = await q.$eval('.ci-sheet', s => s.innerText.split('\n').slice(0, 3).join(' | '));
    console.log('GPS', label, '->', txt);
    if (label.startsWith('far')) await q.screenshot({ path: out + 'step5-gps-too-far.png' });
    await c2.close();
  }
  console.log('errors:', errs);
  await b.close();
})();
