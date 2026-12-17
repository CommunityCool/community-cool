// Phase 1.5 click-through: location primer, host-code backup, follow-through bonus, first-X prize,
// 10-minute lock-in, auto check-out (event end / tap) + parent check-out alert, spots left / Full, face-blur step, one-tap photo removal.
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
  console.log('extras:', await p.textContent('.ev-extras', { timeout: 2000 }).catch(() => 'none'));
  await p.goBack(); await p.waitForTimeout(400);

  // I'm going → follow-through wording (one normal line) + 🤩 reaction
  await p.click('.now-card:has-text("Hoops")'); await p.waitForTimeout(500);
  console.log('hoops extras (no limit, so no prize):', await p.textContent('.ev-extras', { timeout: 1000 }).catch(() => 'none'));
  console.log('reactions:', await p.$$eval('.ep-reacts button, .reactions button', x => x.map(b => b.textContent.trim()).slice(0, 4)));
  await p.click('.ep-actions .btn.big:has-text("I’m going")'); await p.waitForTimeout(500);
  console.log('going sheet:', (await p.textContent('.gs-follow')).trim());
  console.log('follow line height px:', await p.$eval('.gs-follow', el => Math.round(el.getBoundingClientRect().height)), '| display:', await p.$eval('.gs-follow', el => getComputedStyle(el).display));
  await p.screenshot({ path: out + 'p15-going-sheet.png' });
  await p.click('.going-sheet .gs-done'); await p.waitForTimeout(300);

  // Check in → friendly location screen first → 10-minute countdown, nothing paid yet
  await p.click('.ep-actions .btn.primary'); await p.waitForTimeout(500);
  console.log('primer:', await p.textContent('.ci-primer h2'));
  await p.screenshot({ path: out + 'p15-location-primer.png' });
  await p.click('.ci-primer .btn.primary'); await p.waitForTimeout(1600);
  console.log('lock card:', await p.textContent('.lock-card'));
  console.log('receipt (waiting):', (await p.$$eval('.receipt li', l => l.map(x => x.textContent))).join(' | '));
  console.log('wallet before 10 min:', await p.textContent('.pts-chip'));
  await p.screenshot({ path: out + 'p15-lock-countdown.png' });
  await p.click('.ci-sheet .demo-btn:has-text("skip ahead")'); await p.waitForTimeout(2500);
  console.log('lock card after skip:', !!(await p.$('.lock-card')));
  console.log('receipt (locked):', (await p.$$eval('.receipt li', l => l.map(x => x.textContent))).join(' | '));
  console.log('no first-X prize card (prizes are for everyone now):', !(await p.$('.reward-card')));
  console.log('auto note:', await p.textContent('.auto-note'));
  await p.screenshot({ path: out + 'p15-checked-in.png' });
  if (await p.$('.levelup')) await p.click('.lu-card .btn');
  await p.click('.stay-actions .btn.primary'); await p.waitForTimeout(300);
  const before = await p.textContent('.stat strong');

  // parent turns on check-out alerts (and approves Jordan)
  await p.goBack(); await p.waitForTimeout(300);
  await as('Parent');
  await p.click('.consent'); await p.click('.approve .btn.primary'); await p.waitForTimeout(400);
  console.log('alert setting:', await p.textContent('.left-alerts label'));
  await p.click('.left-alerts input'); await p.waitForTimeout(200);
  console.log('alerts on:', await p.$eval('.left-alerts input', i => i.checked));

  // teen taps Check out → parent alert + here-now count drops
  await as('Teen');
  await p.goto(URL + '#event-hoops-night'); await p.waitForTimeout(600);
  await p.click('.ep-actions .btn.going-on'); await p.waitForTimeout(400);
  await p.click('.stay-actions .btn.ghost:has-text("Check out")'); await p.waitForTimeout(600);
  console.log('notice:', await p.textContent('.notice-text'));
  await p.screenshot({ path: out + 'p15-left-alert.png' });
  console.log('after check-out:', await p.textContent('.auto-note'));
  await p.click('.stay-actions .btn.primary'); await p.waitForTimeout(300);
  console.log('here now (hoops) checked in → after check-out:', before, '→', await p.textContent('.stat strong'));
  await p.goBack(); await p.waitForTimeout(300);

  // second live event: location skipped → host code backup; then a drive-by (out after 2 min) = no points
  await p.evaluate(() => { const k = 'community-cool-demo'; const s = JSON.parse(localStorage.getItem(k)); s.locationPrimed = false; localStorage.setItem(k, JSON.stringify(s)) });
  await p.goto(URL + '#event-sticker-lab'); await p.reload(); await p.waitForTimeout(1000);
  const walletBefore = await p.textContent('.pts-chip');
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
  console.log('drive-by note:', await p.textContent('.cap-note').catch(() => 'none'));
  await p.screenshot({ path: out + 'p15-drive-by.png' });
  console.log('wallet before → after drive-by:', walletBefore, '→', await p.textContent('.pts-chip'));
  await p.click('.stay-actions .btn.primary');

  // parent sees the alerts list
  await p.goBack(); await p.waitForTimeout(300); await as('Parent');
  console.log('parent alert list:', await p.$$eval('.left-alerts li', l => l.map(x => x.textContent)));
  await p.evaluate(() => document.querySelector('.left-alerts').scrollIntoView()); await p.waitForTimeout(200);
  await p.screenshot({ path: out + 'p15-parent-alerts.png' });

  // parent: one-tap Report on the event page (no Photos tab any more)
  await p.evaluate(() => { location.hash = 'event-hoops-night' }); await p.waitForTimeout(500);
  await p.click('.photos .rm-one >> nth=0'); await p.waitForTimeout(300);
  console.log('hidden right away:', await p.$$eval('.hidden-photo', x => x.length));
  await p.screenshot({ path: out + 'p15-one-tap-remove.png' });
  await p.click('.event-page .back'); await p.waitForTimeout(300);

  // host: blur step
  await as('Host');
  await p.click('.host-ev.live .btn.ghost'); await p.waitForTimeout(300);
  await p.click('.roll-pic >> nth=1');
  for (let i = 0; i < 3; i++) await p.click(`.post-sheet .ps-opt >> nth=${i}`);
  await p.click('.post-sheet .btn.primary'); await p.waitForTimeout(300);
  console.log('blur step:', await p.textContent('.blurring'));
  await p.screenshot({ path: out + 'p15-blurring.png' });
  await p.waitForTimeout(1600);
  console.log('Me prizes (teen):'); await as('Teen'); await p.click('.tab:has-text("Me")'); await p.click('.me-tab:has-text("Rewards")'); await p.waitForTimeout(300);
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
  await q.clock.runFor(9 * 60000); await q.waitForTimeout(300);
  const at9 = await q.evaluate(() => JSON.parse(localStorage.getItem('community-cool-demo')));
  await q.clock.runFor(90000); await q.waitForTimeout(300);
  const at10 = await q.evaluate(() => JSON.parse(localStorage.getItem('community-cool-demo')));
  console.log('real clock: wallet at 9 min', at9.walletPoints, '| at 10.5 min', at10.walletPoints, '| prize', (at10.eventRewards || []).map(r => '#' + r.place + ' ' + r.code));
  await q.clock.runFor(110 * 60000); await q.waitForTimeout(500); // past the end (Hoops ends 100 min after load)
  const saved = await q.evaluate(() => JSON.parse(localStorage.getItem('community-cool-demo')));
  const st = saved.checkins['hoops-night'];
  console.log('ended by:', st.endReason, '| parent alerts:', saved.parentAlerts.map(a => a.reason + ' ' + a.eventId));
  await q.goto(URL + '#event-hoops-night'); await q.waitForTimeout(400);
  console.log('ended note:', await q.$eval('.ep-actions', el => el.textContent));
  console.log('errors:', errs); await b.close();
})();
