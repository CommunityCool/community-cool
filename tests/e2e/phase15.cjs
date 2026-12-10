// Phase 1.5 click-through: location primer, host-code backup, follow-through bonus, first-X prize,
// auto check-out + parent "left at" alert, spots left / Full, face-blur step, one-tap photo removal.
// Run: node tests/e2e/phase15.cjs [url]
const { chromium } = require('playwright');
const { phone } = require('./phone.cjs');
const URL = process.argv[2] || 'http://localhost:5173/';
const out = '/home/user/community-cool/screenshots/';
(async () => {
  const b = await chromium.launch(); const p = await b.newPage(phone()); const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  const as = async (r) => { await p.click('.viewing'); await p.click(`.role:has-text("${r}")`); await p.waitForTimeout(400); };
  await p.goto(URL); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(1200);

  // spots left / Full in the list and on the event page
  console.log('list spots:', await p.$$eval('.ev-spots', x => x.map(s => s.textContent)));
  await p.click('.ev-row:has-text("Video Game")'); await p.waitForTimeout(500);
  console.log('full event button:', await p.textContent('.ep-actions .btn.big'), '| disabled:', await p.$eval('.ep-actions .btn.big', b => b.disabled));
  console.log('extras:', await p.textContent('.ev-extras'));
  await p.goBack(); await p.waitForTimeout(400);

  // I'm going → follow-through wording
  await p.click('.ev-row:has-text("Hoops")'); await p.waitForTimeout(500);
  console.log('hoops extras:', await p.textContent('.ev-extras'));
  await p.click('.ep-actions .btn.big:has-text("I’m going")'); await p.waitForTimeout(500);
  console.log('going sheet:', (await p.textContent('.gs-follow')).trim());
  await p.click('.going-sheet .gs-done'); await p.waitForTimeout(300);

  // Check in → friendly location screen first
  await p.click('.ep-actions .btn.primary'); await p.waitForTimeout(500);
  console.log('primer:', await p.textContent('.ci-primer h2'));
  await p.screenshot({ path: out + 'p15-location-primer.png' });
  await p.click('.ci-primer .btn.primary'); await p.waitForTimeout(1600);
  console.log('receipt:', (await p.$$eval('.receipt li', l => l.map(x => x.textContent))).join(' | '));
  console.log('prize:', await p.textContent('.reward-card'));
  console.log('auto note:', await p.textContent('.auto-note'));
  await p.screenshot({ path: out + 'p15-checked-in.png' });
  await p.click('.stay-actions .btn.primary'); await p.waitForTimeout(300);
  const before = await p.textContent('.stat strong');

  // parent turns on "left at" alerts (and approves Jordan)
  await p.goBack(); await p.waitForTimeout(300);
  await as('Parent');
  await p.click('.consent'); await p.click('.approve .btn.primary'); await p.waitForTimeout(400);
  await p.click('.left-alerts input'); await p.waitForTimeout(200);
  console.log('alerts on:', await p.$eval('.left-alerts input', i => i.checked));

  // teen walks away from Hoops → auto check-out + parent alert + here-now count drops
  await as('Teen');
  await p.click('.tab:has-text("Check in")'); await p.waitForTimeout(400);
  await p.click('.btn.demo-btn:has-text("walk away")'); await p.waitForTimeout(600);
  console.log('notice:', await p.textContent('.notice-text'));
  await p.screenshot({ path: out + 'p15-left-alert.png' });
  await p.goto(URL + '#event-hoops-night'); await p.waitForTimeout(600);
  console.log('here now (hoops) checked in → after leaving:', before, '→', await p.textContent('.stat strong'));
  await p.click('.ep-actions .btn.going-on'); await p.waitForTimeout(400);
  console.log('after walk away:', await p.textContent('.auto-note'));
  await p.click('.stay-actions .btn.primary'); await p.goBack(); await p.waitForTimeout(300);

  // second live event: location skipped → host code backup
  await p.evaluate(() => { const k = 'community-cool-demo'; const s = JSON.parse(localStorage.getItem(k)); s.locationPrimed = false; localStorage.setItem(k, JSON.stringify(s)) });
  await p.goto(URL + '#event-sticker-lab'); await p.reload(); await p.waitForTimeout(1000);
  await p.click('.ep-actions .btn.primary'); await p.waitForTimeout(400);
  await p.click('.ci-primer .btn.ghost');
  await p.waitForTimeout(300);
  console.log('code screen:', await p.textContent('.ci-code h2'));
  await p.click('.ci-code .linkish'); const code = (await p.textContent('.ci-code .peek strong')).trim();
  await p.fill('.ci-code input', code); await p.click('.ci-code .btn.primary'); await p.waitForTimeout(800);
  await p.screenshot({ path: out + 'p15-code-checkin.png' });
  console.log('code check-in receipt:', (await p.$$eval('.receipt li', l => l.map(x => x.textContent))).join(' | '));
  console.log('sticker prizes:', await p.textContent('.stay').then(t => /given out/.test(t)));
  await p.click('.stay-actions .btn.ghost'); await p.waitForTimeout(500);
  console.log('manual check-out alert:', await p.textContent('.notice-text').catch(() => 'none'));
  await p.click('.stay-actions .btn.primary');

  // parent sees the alerts list
  await p.goBack(); await p.waitForTimeout(300); await as('Parent');
  console.log('parent alert list:', await p.$$eval('.left-alerts li', l => l.map(x => x.textContent)));
  await p.evaluate(() => document.querySelector('.left-alerts').scrollIntoView()); await p.waitForTimeout(200);
  await p.screenshot({ path: out + 'p15-parent-alerts.png' });

  // parent: one-tap photo removal
  await p.click('.tab:has-text("Photos")'); await p.waitForTimeout(400);
  await p.click('.pp-photo .linkish >> nth=0'); await p.waitForTimeout(300);
  console.log('hidden right away:', await p.$$eval('.pp-photo.hidden', x => x.length), '| sheet:', await p.textContent('.rm-sheet h2'));
  await p.screenshot({ path: out + 'p15-one-tap-remove.png' });
  await p.click('.rm-sheet .btn.ghost');

  // host: blur step
  await as('Host');
  await p.click('.host-ev.live .btn.ghost'); await p.waitForTimeout(300);
  await p.click('.roll-pic >> nth=1');
  for (let i = 0; i < 3; i++) await p.click(`.post-sheet .ps-opt >> nth=${i}`);
  await p.click('.post-sheet .btn.primary'); await p.waitForTimeout(300);
  console.log('blur step:', await p.textContent('.blurring'));
  await p.screenshot({ path: out + 'p15-blurring.png' });
  await p.waitForTimeout(1600);
  console.log('Me prizes (teen):'); await as('Teen'); await p.click('.tab:has-text("Me")'); await p.waitForTimeout(300);
  console.log(await p.$$eval('.activity li', l => l.map(x => x.textContent).filter(t => /sports drink/.test(t))));
  // Event end → automatic check-out (fast-forward the page's clock past the end)
  const q = await b.newPage(phone()); q.on('pageerror', e => errs.push(e.message));
  await q.clock.install();
  await q.goto(URL); await q.evaluate(() => localStorage.clear()); await q.reload(); await q.waitForTimeout(1000);
  await q.click('.viewing'); await q.click('.role:has-text("Parent")'); await q.waitForTimeout(300);
  await q.click('.consent'); await q.click('.approve .btn.primary'); await q.waitForTimeout(300);
  await q.click('.left-alerts input');
  await q.click('.viewing'); await q.click('.role:has-text("Teen")'); await q.waitForTimeout(300);
  await q.goto(URL + '#event-hoops-night'); await q.waitForTimeout(500);
  await q.click('.ep-actions .btn.primary'); await q.waitForTimeout(300);
  await q.click('.ci-primer .btn.primary'); await q.clock.runFor(2000); await q.waitForTimeout(300);
  await q.click('.stay-actions .btn.primary');
  await q.clock.runFor(110 * 60000); await q.waitForTimeout(500); // past the end (Hoops ends 100 min after load)
  const saved = await q.evaluate(() => JSON.parse(localStorage.getItem('community-cool-demo')));
  const st = saved.checkins['hoops-night'];
  console.log('ended by:', st.endReason, '| parent alerts:', saved.parentAlerts.map(a => a.reason + ' ' + a.eventId));
  console.log('errors:', errs); await b.close();
})();
