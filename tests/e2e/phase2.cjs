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

  // Explore (simplify pass): the approval banner can be closed; season + challenge share one row after Today's events
  await p.screenshot({ path: out + 'p2-explore.png' });
  await p.click('.wait-banner .banner-x'); await p.waitForTimeout(200);
  ok(!(await p.$('.wait-banner')), 'approval banner dismissed');
  await p.reload(); await p.waitForTimeout(600);
  ok(!(await p.$('.wait-banner')), 'banner stays hidden after reload');
  const order = await p.evaluate(() => { const all = [...document.querySelectorAll('.day-group, .explore-extras')]; return all.map(x => x.className) });
  ok(order[0] === 'day-group' && order[1] === 'explore-extras', 'season + challenge row comes after the first day of events: ' + order.slice(0, 3).join(', '));
  ok(/This season: \d+/.test(await p.textContent('.season-mini')), 'season tile: ' + (await p.textContent('.season-mini')).replace(/\s+/g, ' '));
  console.log('challenge tile:', (await p.textContent('.challenge-mini')).replace(/\s+/g, ' '));
  await p.locator('.explore-extras').scrollIntoViewIfNeeded(); await p.evaluate(() => window.scrollBy(0, -300));
  await p.screenshot({ path: out + 'p2-explore-row.png' });

  // Compact pass: no page headline, live events only in the carousel, one row with Filter + days
  ok(await p.$eval('.explore h1', el => el.getBoundingClientRect().height <= 1), 'no big headline on Explore (kept for screen readers only)');
  const liveT = await p.$$eval('.now-card .now-title', l => l.map(x => x.textContent));
  const listT = await p.$$eval('.ev-row strong', l => l.map(x => x.textContent));
  ok(liveT.length > 0 && liveT.every(t => !listT.includes(t)), 'live events are not repeated in the day list');
  ok(await p.$$eval('.chips', l => l.length) === 1 && !!(await p.$('.chips.days .filter-chip')), 'one filter row: Filter button + days');
  await p.click('.filter-chip'); await p.click('.filter-sheet .chip:has-text("Library")'); await p.waitForTimeout(200);
  ok(/Library/.test(await p.textContent('.filter-chip')), 'Filter button shows the chosen category');
  await p.click('.filter-chip'); await p.click('.filter-sheet .chip:has-text("Everything")'); await p.waitForTimeout(200);

  await p.click('.challenge-mini'); await p.waitForTimeout(400);
  const rows = await p.$$eval('.ch-row', l => l.map(r => r.innerText.replace(/\n/g, ' ')));
  console.log('challenge table:\n  ' + rows.join('\n  '));
  // Leagues: Jordan sees the Middle School league by default; the toggle shows High School
  ok(rows.length === 3 && rows.every(r => /Prairie View|Central Heights|Patrick Marsh/.test(r)), 'Middle School league by default: 3 middle schools');
  ok(await p.getAttribute('.ch-league button:has-text("Middle")', 'aria-checked') === 'true', 'toggle starts on Middle');
  const shares = await p.$$eval('.ch-pct', l => l.map(x => parseInt(x.textContent)));
  ok(shares.every((s, i) => i === 0 || s <= shares[i - 1]), 'sorted by share');
  const tile = (await p.textContent('.challenge-mini')).replace(/\s+/g, ' ');
  const myRank = rows.findIndex(r => /your school/.test(r)) + 1;
  ok(tile.includes('Prairie View · ' + ['', '1st', '2nd', '3rd'][myRank]), 'Explore tile uses the middle school rank: ' + tile);
  const lastMid = await p.textContent('.ch-note >> nth=0');
  ok(/Prairie View|Central Heights|Patrick Marsh/.test(lastMid), 'last week line names a middle school: ' + lastMid.trim());
  await p.screenshot({ path: out + 'p2-challenge.png' });
  await p.click('.ch-league button:has-text("High")'); await p.waitForTimeout(200);
  const high = await p.$$eval('.ch-row', l => l.map(r => r.innerText.replace(/\n/g, ' ')));
  console.log('high school league:\n  ' + high.join('\n  '));
  ok(high.length === 2 && high.every(r => /East High|West High/.test(r)) && !high.some(r => /your school/.test(r)), 'High toggle: East and West only');
  ok(/East High|West High/.test(await p.textContent('.ch-note >> nth=0')), 'last week line follows the league shown');
  ok(!(await p.isVisible('.ch-you')), 'no "count for your school" line in another league');
  await p.screenshot({ path: out + 'p2-challenge-high.png' });
  await p.click('.ch-sheet .btn.primary'); await p.waitForTimeout(200);

  await p.click('.bored-btn'); await p.waitForTimeout(400);
  console.log('bored:', await p.textContent('.bored-sheet h2'), '|', await p.$$eval('.bored-list li', l => l.map(x => x.innerText.split('\n').slice(0, 2).join(' / ') + ' · ' + x.innerText.split('\n').pop())));
  await p.screenshot({ path: out + 'p2-bored.png' });
  await p.click('.bored-sheet .btn.ghost');

  // Me: earn a level, then the avatar picker
  await p.click('.tab:has-text("Me")'); await p.waitForTimeout(400);
  ok((await p.$$eval('.me-tab', l => l.map(x => x.textContent))).join() === 'Progress,Rewards,Settings', 'Me has 3 tabs');
  await p.click('.me-tab:has-text("Settings")');
  for (let i = 0; i < 2; i++) { await p.click('.me .demo-btn:has-text("past week")'); await p.waitForTimeout(1900); if (await p.$('.levelup')) { console.log('level-up:', (await p.textContent('.lu-unlocks').catch(() => '')).trim()); await p.screenshot({ path: out + 'p2-levelup.png' }); await p.click('.lu-card .btn'); } }
  await p.click('.me-tab:has-text("Progress")'); await p.waitForTimeout(200);
  const head = await p.$eval('.me-head', el => { const a = el.querySelector('.ring-wrap').getBoundingClientRect(), n = el.querySelector('h1').getBoundingClientRect(); return { size: a.width, side: n.left > a.right - 1 } });
  ok(head.size <= 80 && head.side, 'Me header: small avatar with name + level beside it (' + head.size + 'px)');
  ok(await p.$$eval('.ladder li', l => l.length) === 2, 'level ladder shows current + next');
  await p.click('.see-levels'); ok(await p.$$eval('.ladder li', l => l.length) === 8, 'See all levels expands to 8'); await p.click('.see-levels');
  const progText = await p.textContent('.me');
  ok((progText.match(/lifetime/gi) || []).length === 1 && /Lifetime: [\d,]+ pts/.test(await p.textContent('.me-head')), 'lifetime appears only in the level card');
  ok(!/season pts|wallet/i.test(progText), 'no second kind of points on Progress');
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
  const prog = (await p.textContent('.sc-progress')).replace(/\s+/g, ' ');
  ok(/This season: [\d,]+ \S/.test(await p.$eval('.sc-progress', el => el.innerText.replace(/\n/g, ' '))) && !!(await p.$('.sc-progress [role=progressbar]')), 'season progress line has spacing: ' + await p.$eval('.sc-progress', el => el.innerText.replace(/\n/g, ' | ')));
  const bar = await p.$eval('.sc-progress .bar', el => el.getBoundingClientRect().height);
  ok(bar >= 6, 'season progress bar is visible (' + bar + 'px tall)');
  // School name under the teen's name; tap opens the School Challenge table
  await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(150);
  ok((await p.textContent('.me-head .me-school')).trim() === 'Prairie View Middle School', 'Me shows the school name');
  await p.screenshot({ path: out + 'p2-me-school.png', fullPage: false });
  await p.click('.me-head .me-school'); await p.waitForTimeout(300);
  ok(await p.isVisible('.ch-sheet') && /your school/.test(await p.textContent('.ch-sheet')), 'tapping the school opens the School Challenge');
  await p.click('.overlay.sheet-wrap', { position: { x: 20, y: 40 } }); await p.waitForTimeout(250);
  ok(!(await p.isVisible('.ch-sheet')), 'challenge sheet closes');
  // Compact: only the next reward shows; "See all 6" expands the track
  const steps = await p.$$eval('.sc-track li', l => l.map(x => x.querySelector('strong').textContent));
  // (collapsed = the next reward plus any reward ready to pick up; how many are ready depends on the date)
  const collapsed = steps.length;
  ok(collapsed < 6 && !!(await p.$('.sc-track li.next')), 'reward track collapsed to the next reward (+ ready pickups): ' + steps.join(', '));
  await p.screenshot({ path: out + 'p2-season.png', fullPage: false });
  await p.click('.see-steps'); await p.waitForTimeout(150);
  ok(await p.$$eval('.sc-track li', l => l.length) === 6 && /Show less/.test(await p.textContent('.see-steps')), '"See all 6" shows the whole track');
  await p.screenshot({ path: out + 'p2-season-all.png', fullPage: false });
  await p.click('.see-steps'); await p.waitForTimeout(150);
  ok(await p.$$eval('.sc-track li', l => l.length) === collapsed, '"Show less" collapses it again');
  await p.click('.sc-recap .btn'); await p.waitForTimeout(500);
  console.log('recap:', (await p.textContent('.recap')).replace(/\s+/g, ' '));
  await p.locator('.recap').screenshot({ path: out + 'p2-recap-card.png' });
  await p.screenshot({ path: out + 'p2-recap.png' });
  await p.click('.rc-close');

  // Rewards tab: one points number, prizes, badges incl. winter badges
  await p.click('.me-tab:has-text("Rewards")'); await p.waitForTimeout(200);
  console.log('rewards points:', (await p.textContent('.wallet-card')).replace(/\s+/g, ' '));
  ok(/Your points/.test(await p.textContent('.wallet-card')) && !/wallet|lifetime/i.test(await p.textContent('.me')), 'Rewards shows just "points"');
  console.log('winter badges:', await p.$$eval('.sc-badge.earned strong', l => l.map(x => x.textContent)));
  ok(await p.$$eval('.badge', l => l.length) === 6 && await p.$$eval('.sc-badge', l => l.length) === 5, 'regular + winter badges on Rewards');
  await p.screenshot({ path: out + 'p2-rewards.png' });
  // points chip opens Rewards; season tile opens Progress at the season card
  await p.click('.tab:has-text("Explore")'); await p.waitForTimeout(300);
  await p.click('.season-mini'); await p.waitForTimeout(900);
  ok(await p.getAttribute('.me-tab.on', 'aria-selected') === 'true' && (await p.textContent('.me-tab.on')) === 'Progress', 'season tile opens Me → Progress');
  ok(await p.evaluate(() => { const r = document.querySelector('.me .season-card').getBoundingClientRect(); return r.top >= 0 && r.top < innerHeight / 2 }), 'and scrolls to the season card');
  await p.click('.pts-chip'); await p.waitForTimeout(300);
  ok((await p.textContent('.me-tab.on')) === 'Rewards', 'points chip opens Me → Rewards');
  await p.click('.me-tab:has-text("Settings")'); await p.waitForTimeout(200);

  // Notifications (owner, Dec 2026): one switch + three kinds, previews as phone-style banners
  await p.evaluate(() => document.querySelector('#notif-settings').scrollIntoView()); await p.waitForTimeout(200);
  ok(await p.$$eval('.nc-list li', l => l.length) === 3, 'exactly three kinds of notifications');
  ok(!/Popular|Streak|Weekly/i.test(await p.textContent('.nc-list')), 'old nudge kinds are gone');
  await p.click('.nc-main'); await p.waitForTimeout(200);
  console.log('notif status:', await p.textContent('.nc-status'));
  await p.screenshot({ path: out + 'p2-nudges-teen.png' });
  for (const k of ['Reminders', 'Still going', 'New events']) {
    await p.click(`.nc-list li:has-text("${k}") .btn`); await p.waitForTimeout(450);
    console.log(k + ' preview:', await p.textContent('.notice-text strong')); await p.click('.notice-x'); await p.waitForTimeout(150);
  }

  // Parent turns off "New events"
  await as('Parent');
  await p.click('.consent'); await p.click('.approve .btn.primary'); await p.waitForTimeout(400);
  await p.evaluate(() => document.querySelector('.nudge-settings').scrollIntoView()); await p.waitForTimeout(200);
  await p.click('.nudge-settings label:has-text("New events") input'); await p.waitForTimeout(200);
  await p.screenshot({ path: out + 'p2-nudges-parent.png' });
  await as('Teen'); await p.click('.tab:has-text("Me")'); await p.click('.me-tab:has-text("Settings")'); await p.waitForTimeout(300);
  ok(/Turned off by your parent/.test(await p.textContent('.nc-list li:has-text("New events")')), 'teen sees "new events" turned off by parent');

  // Automatic nudges with a fake clock: after school on a Thursday → one nudge; during school → none
  const autoNudge = async (utcIso, label) => {
    const c = await b.newContext({ ...devices['iPhone 13'], timezoneId: 'America/Chicago' });
    const q = await c.newPage(); q.on('pageerror', e => errs.push(e.message));
    await q.clock.install({ time: new Date(utcIso) });
    await q.goto(URL); await q.evaluate(() => { localStorage.clear(); localStorage.setItem('cc-auto-nudges', 'on') }); await q.reload(); await q.waitForTimeout(500);
    // been to open gym before + notifications on → a "new one posted" can come
    await q.evaluate(() => { const k = 'community-cool-demo'; const s = JSON.parse(localStorage.getItem(k)); s.notif.on = true; s.notifAsked = true; s.ledger.push({ eventId: 'seed', at: Date.now() - 864e5 * 3, kind: 'demo', asked: 0, got: 0, past: true, category: 'open-gym' }); localStorage.setItem(k, JSON.stringify(s)) });
    await q.reload();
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
  ok(after.sent === 1 && after.after === 1, 'after school: exactly 1 “new one posted”, no second one (weekly cap)');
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
  // Stale check-in fix: check in, close the app, reopen 3 hours later. Sample event times move with the clock,
  // but the check-in must end at the end time saved when it started (no extra stay bonus, no "Stayed till the end").
  {
    const c = await b.newContext(phone()); const q = await c.newPage(); q.on('pageerror', e => errs.push(e.message));
    const T0 = Date.now();
    await q.clock.install({ time: T0 });
    await q.goto(URL); await q.evaluate(() => localStorage.clear()); await q.reload(); await q.waitForTimeout(800);
    await q.goto(URL + '#event-hoops-night'); await q.waitForTimeout(500);
    await q.click('.ep-actions .btn.primary'); await q.waitForTimeout(300);
    await q.click('.ci-primer .btn.primary'); await q.clock.runFor(2000); await q.waitForTimeout(300);
    const s0 = await q.evaluate(() => JSON.parse(localStorage.getItem('community-cool-demo')));
    const ci0 = s0.checkins['hoops-night'];
    ok(typeof ci0.endsAt === 'number' && ci0.endsAt > ci0.at, 'check-in saves its real end time: ends in ' + Math.round((ci0.endsAt - ci0.at) / 60000) + ' min');
    await q.close();
    const q2 = await c.newPage(); q2.on('pageerror', e => errs.push(e.message));
    await q2.clock.install({ time: T0 + 3 * 3600e3 });
    await q2.goto(URL);
    await q2.waitForSelector('.burst .word', { timeout: 3000 });
    const pop = await q2.$eval('.burst-core', el => el.innerText.replace(/\n/g, ' | '));
    await q2.screenshot({ path: out + 'p2-away.png' });
    ok(/^While you were away \| \+\d+ from Open Gym: Hoops Night$/.test(pop), 'reopen popup names the event: ' + pop);
    await q2.waitForTimeout(800);
    const s1 = await q2.evaluate(() => JSON.parse(localStorage.getItem('community-cool-demo')));
    const ci1 = s1.checkins['hoops-night'];
    const maxStay = Math.min(60, Math.floor((ci0.endsAt - ci0.at) / (15 * 60000)) * 10);
    const stay = s1.ledger.filter(l => l.eventId === 'hoops-night' && l.kind === 'stay').reduce((n, l) => n + l.got, 0);
    console.log('reopened 3 h later:', JSON.stringify({ ended: ci1.endReason, endedAt: ci1.endedAt, endsAt: ci1.endsAt, stay, maxStay }));
    ok(!!ci1.endReason && ci1.endedAt <= ci0.endsAt, 'closed on reopening, at the saved end time');
    ok(stay <= maxStay, `stay bonus ${stay} ≤ ${maxStay} (what the real event length allows)`);
    await c.close();
  }

  console.log('errors:', errs); await b.close();
})();
