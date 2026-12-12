// Check in again after checking out (owner, Dec 2026): while the event is live, the event page shows
// "Check in again", which runs the normal check-in (location or host code). Not locked yet → the 10-minute
// timer starts over; locked → the points stay and nothing is given twice. Run: node tests/e2e/checkinagain.cjs [url]
const { chromium } = require('playwright');
const { phone } = require('./phone.cjs');
const URL = process.argv[2] || 'http://localhost:5173/';
const out = '/home/user/community-cool/screenshots/';
let fails = 0; const ok = (c, m) => { if (!c) fails++; console.log((c ? 'ok   ' : 'FAIL ') + m); };
(async () => {
  const b = await chromium.launch(); const p = await b.newPage(phone()); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  const quiet = async () => { for (let t = 0; t < 12000 && await p.$('.burst'); t += 200) await p.waitForTimeout(200); };
  const fresh = async (hash) => { await p.goto(URL); await p.evaluate(() => localStorage.clear()); await p.goto(URL + hash); await p.reload(); await p.waitForTimeout(1000); };
  const wallet = () => p.evaluate(() => JSON.parse(Object.entries(localStorage).find(([k]) => /demo/i.test(k))[1]).walletPoints);
  const btn = (t) => p.$(`.ep-actions button:has-text("${t}")`);
  const checkOut = async () => { await p.click('.ci-sheet .stay-actions .btn.ghost'); await quiet(); await p.click('.ci-sheet .stay-actions .btn.primary'); await p.waitForTimeout(500); };

  // 1) Location check-in, out at once (before 10 min) → Check in again → timer back at 10:00
  await fresh('#event-hoops-night');
  ok(!(await btn('Check in again')), 'no "Check in again" before the first check-in');
  await p.click('.ep-actions .btn.primary'); await p.waitForTimeout(400);
  await p.click('.ci-primer .btn.primary'); await quiet();
  await p.click('.ci-sheet .demo-btn:has-text("skip ahead")'); // +15 min, so the points lock in
  await quiet();
  const lockedWallet = await wallet();
  await checkOut();
  const again = await btn('Check in again');
  ok(!!again, '"Check in again" shows after check-out while live');
  ok(!!(await btn('Checked out · see points')), 'second button says "Checked out · see points"');
  await (await btn('Checked out · see points')).click(); await p.waitForTimeout(400);
  ok(/Check in again while it’s on to keep earning stay bonus\./.test(await p.textContent('.ci-sheet')), 'checked-out summary: keep earning stay bonus');
  await p.click('.ci-sheet .stay-actions .btn.primary'); await p.waitForTimeout(400);
  await p.screenshot({ path: out + 'checkin-again.png' });
  // 2) Locked case: back in by location → points stay, no second check-in points
  await again.click(); await p.waitForTimeout(400);
  ok(!!(await p.$('.ci-locating, .ci-primer')), 'runs the normal check-in (location)');
  await p.waitForSelector('.ci-sheet .stay', { timeout: 5000 }); await quiet();
  ok(await wallet() === lockedWallet, `locked points stay, nothing given twice (${lockedWallet} → ${await wallet()})`);
  ok(!(await p.$('.ci-sheet .lock-card')), 'no 10-minute wait again: points already locked');
  ok(!!(await p.$('.ci-sheet .stay-actions .btn.ghost')), 'Check out is still there');
  await checkOut();
  // and again by host code: still nothing new for the check-in (code not used yet → +25 once)
  await (await btn('Check in again')).click(); await p.waitForTimeout(1200);
  if (await p.$('.ci-primer')) await p.click('.ci-primer .btn.ghost');
  await p.waitForTimeout(300);
  const viaCode = !!(await p.$('.ci-code'));
  if (viaCode) {
    await p.click('.ci-code .linkish'); const c = (await p.textContent('.ci-code .peek strong')).trim();
    await p.fill('.ci-code input', c); await p.click('.ci-code .btn.primary'); await quiet();
  } else await p.waitForSelector('.ci-sheet .stay', { timeout: 5000 });
  await quiet();
  const w2 = await wallet();
  ok(w2 <= lockedWallet + 25, `repeat check-in earns nothing new beyond a first host code (${lockedWallet} → ${w2})`);

  // 3) Not locked: in, out at 0 min, back in → 10:00 to go again
  await fresh('#event-family-build');
  await p.click('.ep-actions .btn.primary'); await p.waitForTimeout(400);
  await p.click('.ci-primer .btn.primary'); await quiet();
  const row = await p.textContent('.ci-sheet .receipt li');
  ok(/^Check-in\+50 · locks in at 10 min$/.test(row.trim()), 'receipt row: ' + row);
  await p.screenshot({ path: out + 'receipt-locks-in.png' });
  ok(await p.$eval('.ci-sheet .receipt', (el) => el.scrollWidth <= el.clientWidth), 'receipt fits the phone width');
  await checkOut();
  ok(await wallet() === 0, 'out before 10 min: no points');
  await (await btn('Check in again')).click();
  await p.waitForSelector('.ci-sheet .lock-card', { timeout: 5000 }); await quiet();
  const left = await p.textContent('.ci-sheet .lock-card .mono');
  ok(/^(10:00|9:5\d)$/.test(left.trim()), 'timer starts over from 0: ' + left);
  await p.click('.ci-sheet .demo-btn:has-text("skip ahead")'); await quiet();
  ok(await wallet() > 0, 'points lock in after the new 10 minutes: ' + await wallet());
  // 4) Summary after check-out: event ended (demo button) → final; stay bonus maxed → max line
  const summary = () => p.textContent('.ci-sheet .stay-meter .muted.small');
  await fresh('#event-hoops-night');
  await p.click('.ep-actions .btn.primary'); await p.waitForTimeout(400);
  await p.click('.ci-primer .btn.primary'); await quiet();
  await p.click('.ci-sheet .demo-btn:has-text("pretend the event just ended")'); await quiet();
  ok((await summary()).trim() === 'Your stay bonus is final.', 'demo "event just ended": ' + await summary());
  await fresh('#event-family-build');
  await p.click('.ep-actions .btn.primary'); await p.waitForTimeout(400);
  await p.click('.ci-primer .btn.primary'); await quiet();
  for (let i = 0; i < 6; i++) { await p.click('.ci-sheet .demo-btn:has-text("skip ahead")'); await p.waitForTimeout(150); }
  await quiet(); await p.click('.ci-sheet .stay-actions .btn.ghost'); await quiet();
  ok((await summary()).trim() === 'Max stay bonus reached. Nice!', 'checked out at +60: ' + await summary());
  console.log('errors:', errs); if (fails) console.log(fails + ' FAIL'); await b.close();
})();
