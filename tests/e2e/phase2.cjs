// Phase 2 click-through: season pill, I'm bored, School Challenge, unlockable avatars, season card +
// reward track + recap, nudges (teen card, parent switches, automatic delivery with quiet hours).
// Run: node tests/e2e/phase2.cjs [url]
const { chromium, devices } = require('playwright');
const { phone, passPrimer } = require('./phone.cjs');
const URL = process.argv[2] || 'http://localhost:5173/';
const out = '/home/user/community-cool/screenshots/';
const ok = (c, m) => console.log((c ? 'ok: ' : 'FAIL: ') + m);
(async () => {
  const b = await chromium.launch(); const errs = [];
  const p = await b.newPage({ ...phone(), deviceScaleFactor: 2 });
  p.on('pageerror', e => errs.push(e.message)); await passPrimer(p);
  const as = async (r) => { await p.click('.viewing'); await p.click(`.role:has-text("${r}")`); await p.waitForTimeout(400); };
  await p.goto(URL); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(1200);

  // Explore: season pill, Discover + I'm bored, School Challenge card
  ok(/Winter Season/.test(await p.textContent('.season-pill')), 'season pill on Explore: ' + (await p.textContent('.season-pill')).trim());
  console.log('challenge card:', (await p.textContent('.challenge-card')).replace(/\s+/g, ' '));
  await p.screenshot({ path: out + 'p2-explore.png' });

  await p.click('.challenge-card'); await p.waitForTimeout(400);
  const rows = await p.$$eval('.ch-row', l => l.map(r => r.innerText.replace(/\n/g, ' ')));
  console.log('challenge table:\n  ' + rows.join('\n  '));
  ok(rows.length === 5, '5 schools in the table');
  const shares = await p.$$eval('.ch-pct', l => l.map(x => parseInt(x.textContent)));
  ok(shares.every((s, i) => i === 0 || s <= shares[i - 1]), 'sorted by share');
  await p.screenshot({ path: out + 'p2-challenge.png' });
  await p.click('.ch-sheet .btn.primary'); await p.waitForTimeout(200);

  await p.click('.bored-btn'); await p.waitForTimeout(400);
  console.log('bored:', await p.textContent('.bored-sheet h2'), '|', await p.$$eval('.bored-list li', l => l.map(x => x.innerText.split('\n').slice(0, 2).join(' / ') + ' · ' + x.innerText.split('\n').pop())));
  await p.screenshot({ path: out + 'p2-bored.png' });
  await p.click('.bored-sheet .btn.ghost');

  // Me: earn a level, then the avatar picker
  await p.click('.tab:has-text("Me")'); await p.waitForTimeout(400);
  for (let i = 0; i < 2; i++) { await p.click('.me .demo-btn:has-text("past week")'); await p.waitForTimeout(1900); if (await p.$('.levelup')) { console.log('level-up:', (await p.textContent('.lu-unlocks').catch(() => '')).trim()); await p.screenshot({ path: out + 'p2-levelup.png' }); await p.click('.lu-card .btn'); } }
  await p.click('.ring-wrap'); await p.waitForTimeout(400);
  await p.click('.av-item:has-text("Prism")'); await p.waitForTimeout(150);
  console.log('locked hint:', await p.textContent('.av-hint'));
  await p.click('.av-item:has-text("Pixel")'); await p.waitForTimeout(150);
  await p.click('.av-tabs button:has-text("Frame")'); await p.waitForTimeout(150);
  await p.click('.av-item:has-text("Frost")'); await p.waitForTimeout(150);
  await p.click('.av-tabs button:has-text("Color")'); await p.waitForTimeout(150);
  await p.click('.av-item:has-text("Aurora")'); await p.waitForTimeout(150);
  console.log('locked colors:', await p.$$eval('.av-item.locked', l => l.length), 'of', await p.$$eval('.av-item', l => l.length));
  await p.screenshot({ path: out + 'p2-avatar-picker.png' });
  await p.click('.av-sheet .btn.primary'); await p.waitForTimeout(200);
  ok((await p.getAttribute('.ring-wrap .avatar-svg', 'data-look')) === 'pixel/aurora/frost', 'avatar saved: ' + await p.getAttribute('.ring-wrap .avatar-svg', 'data-look'));

  // Season card + reward track + recap
  await p.evaluate(() => document.querySelector('.season-card').scrollIntoView()); await p.waitForTimeout(200);
  console.log('season:', (await p.textContent('.sc-head')).replace(/\s+/g, ' '), '| next:', (await p.textContent('.sc-next').catch(() => '')).trim());
  console.log('winter badges:', await p.$$eval('.sc-badge.earned strong', l => l.map(x => x.textContent)));
  await p.screenshot({ path: out + 'p2-season.png', fullPage: false });
  await p.click('.sc-recap .btn'); await p.waitForTimeout(500);
  console.log('recap:', (await p.textContent('.recap')).replace(/\s+/g, ' '));
  await p.locator('.recap').screenshot({ path: out + 'p2-recap-card.png' });
  await p.screenshot({ path: out + 'p2-recap.png' });
  await p.click('.rc-close');

  // Nudges: teen card + demo preview
  await p.evaluate(() => document.querySelector('.nudge-card').scrollIntoView()); await p.waitForTimeout(200);
  console.log('nudge status:', await p.textContent('.nc-status'));
  await p.screenshot({ path: out + 'p2-nudges-teen.png' });
  await p.click('.nc-list li:has-text("Popular") .btn'); await p.waitForTimeout(500);
  console.log('preview notice:', await p.textContent('.notice-text strong'));
  await p.screenshot({ path: out + 'p2-nudge-popular.png' });
  await p.click('.notice-x');
  await p.click('.nc-list li:has-text("Weekly") .btn'); await p.waitForTimeout(400);
  console.log('roundup notice:', await p.textContent('.notice-text strong')); await p.click('.notice-x');
  await p.click('.nc-list li:has-text("Streak") .btn'); await p.waitForTimeout(400);
  console.log('streak notice:', await p.textContent('.notice-text strong')); await p.click('.notice-x');

  // Parent turns off "Popular events"
  await as('Parent');
  await p.click('.consent'); await p.click('.approve .btn.primary'); await p.waitForTimeout(400);
  await p.evaluate(() => document.querySelector('.nudge-settings').scrollIntoView()); await p.waitForTimeout(200);
  await p.click('.nudge-settings label:has-text("Popular events") input'); await p.waitForTimeout(200);
  await p.screenshot({ path: out + 'p2-nudges-parent.png' });
  await as('Teen'); await p.click('.tab:has-text("Me")'); await p.waitForTimeout(300);
  ok(/Turned off by your parent/.test(await p.textContent('.nc-list li:has-text("Popular")')), 'teen sees popular nudges turned off');

  // Automatic nudges with a fake clock: after school on a Thursday → one nudge; during school → none
  const autoNudge = async (utcIso, label) => {
    const c = await b.newContext({ ...devices['iPhone 13'], timezoneId: 'America/Chicago' });
    const q = await c.newPage(); q.on('pageerror', e => errs.push(e.message));
    await q.clock.install({ time: new Date(utcIso) });
    await q.goto(URL); await q.evaluate(() => { localStorage.clear(); localStorage.setItem('cc-auto-nudges', 'on') }); await q.reload();
    await q.clock.runFor(62000); await q.waitForTimeout(400);
    const n = await q.$('.notice') ? await q.textContent('.notice-text strong') : 'none';
    const sent = await q.evaluate(() => JSON.parse(localStorage.getItem('community-cool-demo')).nudgesSent.length);
    await q.clock.runFor(10 * 60000); await q.waitForTimeout(300);
    const after = await q.evaluate(() => JSON.parse(localStorage.getItem('community-cool-demo')).nudgesSent.length);
    console.log(`auto nudge ${label}:`, n, '| sent', sent, '→ after 10 more min', after);
    await c.close();
    return { n, sent, after };
  };
  const after = await autoNudge('2026-12-10T22:05:00Z', 'Thu 4:05 PM');
  ok(after.sent === 1 && after.after === 1, 'after school: exactly 1 nudge, no second one that day');
  const school = await autoNudge('2026-12-10T16:00:00Z', 'Thu 10:00 AM');
  ok(school.sent === 0, 'school hours: no nudge');
  const night = await autoNudge('2026-12-11T03:30:00Z', 'Thu 9:30 PM');
  ok(night.sent === 0, 'after 9 PM: no nudge');

  // "I'm bored" when nothing is on in the next 2 hours (late evening: next 3 events)
  const late = await b.newPage(phone(22)); await passPrimer(late);
  await late.goto(URL); await late.evaluate(() => localStorage.clear()); await late.reload(); await late.waitForTimeout(800);
  await late.click('.bored-btn'); await late.waitForTimeout(300);
  console.log('bored at 10 PM:', await late.textContent('.bored-sheet h2'), '| items', await late.$$eval('.bored-list li', l => l.length));
  await late.screenshot({ path: out + 'p2-bored-later.png' });
  console.log('errors:', errs); await b.close();
})();
