// Kid & parent batch (owner, Dec 17 2026): prizes for everyone, waitlist, "Still going?", notification prompt,
// reminder buttons, Report a photo, no parent Photos tab, age tags + "Who it's for", directions, swipe-back via history.
const { chromium } = require('playwright');
const { phone, passPrimer } = require('./phone.cjs');
const URL = process.env.URL || 'http://localhost:5173/';
const out = '/home/user/community-cool/screenshots/';
const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage(phone()); await passPrimer(p);
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.goto(URL); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(800);
  const open = async (id) => { await p.goto(URL + '#event-' + id); await p.waitForTimeout(600); };
  const as = async (r) => { await p.click('.viewing'); await p.click(`.role:has-text("${r}")`); await p.waitForTimeout(400); };

  // 1. Prizes for everyone: no "first", no "left"
  await open('game-tourney');
  const extras = await p.textContent('.event-page');
  ok(/Prize for everyone who checks in: arcade token pack/.test(extras), 'prize wording: for everyone who checks in');
  ok(!/first \d+|\d+ (prizes )?left/i.test(await p.textContent('.ep-extras, .event-page .stats').catch(() => '')) && !/First \d+/.test(extras), 'no "first X" / "X left" prize counts');
  await open('hoops-night');
  ok(!/Prize for everyone/.test(await p.textContent('.event-page')), 'Hoops Night (no limit) has no prize');

  // 2. Full event → Join waitlist → spot opens automatically
  await open('game-tourney');
  ok(/Join waitlist/.test(await p.textContent('.ep-actions')), 'full event: "Join waitlist"');
  await p.click('.ep-actions button:has-text("Join waitlist")'); await p.waitForTimeout(300);
  ok(/On the waitlist/.test(await p.textContent('.ep-actions')), 'on the waitlist');
  await p.screenshot({ path: out + 'kp-waitlist.png' });
  await p.click('text=Demo: someone gives their spot back'); await p.waitForTimeout(600);
  ok(/spot opened up/i.test(await p.textContent('.notice-text')), 'notice: a spot opened up');
  ok(/You’re going/.test(await p.textContent('.ep-actions')), 'moved from waitlist to going');
  await p.click('.notice-x').catch(() => {});
  // first time going: the spot also asks about notifications (Polish & My Shop batch); answer later, on "I'm going"
  if (await p.$('.going-sheet')) { await p.click('.gs-done'); await p.waitForTimeout(300); }

  // 3. Still going? preview → Can't make it gives the spot back
  await p.click('text=Demo: preview the “Still going?” check'); await p.waitForTimeout(500);
  ok(await p.isVisible('.still-card'), '"Still going?" card shows');
  await p.click('.notice-x').catch(() => {});
  await p.screenshot({ path: out + 'kp-still-going.png' });
  await p.click('.still-card button:has-text("Can’t make it")'); await p.waitForTimeout(300);
  ok(/gave your spot back/.test(await p.textContent('.ep-actions')) && /Join waitlist/.test(await p.textContent('.ep-actions')), "Can't make it: spot goes to the next kid");

  // 4. Notifications: asked right after the first Going tap (not on first open)
  ok(!(await p.$('.gs-ask')), 'no permission prompt before any Going tap');
  await open('volley-open');
  await p.click('.ep-actions button:has-text("I’m going")'); await p.waitForTimeout(500);
  ok(await p.isVisible('.gs-ask'), 'first Going tap: friendly notification prompt');
  await p.screenshot({ path: out + 'kp-notif-ask.png' });
  await p.click('.gs-ask .btn.ghost'); await p.waitForTimeout(200);
  ok(await p.isVisible('.gs-manual') && !(await p.$('text=Demo: show the reminder')), 'notifications off: "Remind me" buttons, no demo reminder button');
  const choices = await p.$$eval('.gs-manual .btn', l => l.map(x => x.textContent.trim()));
  console.log('reminder choices:', choices);
  ok(choices.some(c => /day of/.test(c)), '"Remind me day of" offered');
  await p.click('.gs-manual .btn >> nth=0'); await p.waitForTimeout(200);
  ok(/Turn on notifications to get reminders for every event automatically/.test(await p.textContent('.gs-tip')), 'tip to turn on notifications');
  await p.screenshot({ path: out + 'kp-remind-manual.png' });
  await p.click('.gs-tip .linkish'); await p.waitForTimeout(900);
  ok(await p.evaluate(() => { const r = document.querySelector('#notif-settings')?.getBoundingClientRect(); return !!r && r.top < innerHeight }), 'tip button opens Me → Notifications');
  await p.click('.nc-main'); await p.waitForTimeout(200);
  await open('volley-open');
  ok(/Reminders on · 1 hour before/.test(await p.textContent('.ep-plan')), 'bell line: "Reminders on · 1 hour before"');
  await p.click('.cal-link'); await p.waitForTimeout(400);
  ok(/evening before and 1 hour before|1 hour before/.test(await p.textContent('.going-sheet')) && !(await p.$('.gs-manual')), 'notifications on: automatic reminders, no buttons');
  await p.click('.gs-done'); await p.waitForTimeout(300);
  // taking back Going clears reminder state
  await p.click('.ep-actions button:has-text("You’re going")'); await p.waitForTimeout(300);
  const st = await p.evaluate(() => JSON.parse(localStorage.getItem('community-cool-demo')));
  ok(!st.going.includes('volley-open') && !st.remindMe['volley-open'] && !st.remindersShown.some(r => String(r).startsWith('volley-open:')), 'taking back Going clears the reminder');

  // 5. Directions · Google Maps · Waze (each a link)
  const href = await p.getAttribute('.facts a:has-text("Directions")', 'href');
  ok(href.startsWith('maps://?daddr='), 'iPhone directions open Apple Maps (maps://): ' + href.slice(0, 40));
  ok((await p.textContent('.dir-line')).trim() === 'Directions · Google Maps · Waze', 'line reads "Directions · Google Maps · Waze"');
  ok(/google\.com\/maps\/dir/.test(await p.getAttribute('.dir-line a >> nth=1', 'href')) && /waze\.com/.test(await p.getAttribute('.dir-line a >> nth=2', 'href')), 'Google Maps and Waze links');

  // 6. Report a photo hides it right away
  await open('hoops-night');
  const photos = await p.$$('.photos .photo');
  if (photos.length) {
    await p.click('.photos .rm-one >> nth=0'); await p.waitForTimeout(300);
    ok(/Hidden while the Community Cool team reviews it/.test(await p.textContent('.photos')), 'reported photo hidden right away');
    await p.screenshot({ path: out + 'kp-report.png' });
  } else console.log('note: no host photos on hoops-night');
  ok(!/No photos please/i.test(await p.textContent('body')), 'no "no photos" anywhere on the event page');

  // 7. Age tags + Who it's for (teen hides K–5 by default)
  await p.goto(URL); await p.waitForTimeout(600);
  await p.click('.tab:has-text("Explore")'); await p.waitForTimeout(300);
  await p.click('.chip.day >> nth=1'); await p.waitForTimeout(300);
  const teenTitles = await p.textContent('.explore');
  ok(!/Story Time/i.test(teenTitles), 'teen feed hides K–5-only events by default');
  ok(await p.$$eval('.ev-age', l => l.length) > 0, 'age tag on event cards');
  await p.screenshot({ path: out + 'kp-teen-feed.png' });
  await p.click('.chip:has-text("Filter")'); await p.waitForTimeout(300);
  ok(await p.$$eval('.who-row .chip', l => l.length) === 4, '"Who it’s for" row: 4 choices');
  await p.screenshot({ path: out + 'kp-filter.png' });
  await p.click('.who-row .chip:has-text("Elementary")'); await p.click('.filter-sheet .btn.ghost'); await p.waitForTimeout(300);
  ok(/Story Time/i.test(await p.textContent('.explore')), 'turning on Elementary shows K–5 events');

  // 8. Parent: no Photos tab; sees elementary by default; join-request lines
  await as('Parent');
  ok(!(await p.$('.tab:has-text("Photos")')), 'parent has no Photos tab');
  ok(/Sent from Jordan’s phone to your number/.test(await p.textContent('body')), 'parent request card: sent from Jordan’s phone');
  await p.click('.tab:has-text("Events")'); await p.waitForTimeout(300);
  await p.click('.chip.day >> nth=1'); await p.waitForTimeout(300);
  ok(/Story Time/i.test(await p.textContent('.explore')), 'chaperone parent sees K–5 events by default');
  await as('Teen');
  ok(/482 913/.test(await p.textContent('.wait-banner')) || !(await p.$('.wait-banner')), 'teen waiting banner mentions the text link + 6-digit code');

  // 9. Points history: back arrow and browser back both close it
  await p.click('.tab:has-text("Me")'); await p.click('.me-tab:has-text("Settings")'); await p.click('.me .demo-btn:has-text("past week")'); await p.waitForTimeout(2000);
  if (await p.$('.lu-card')) await p.click('.lu-card .btn');
  await p.click('.me-tab:has-text("Rewards")'); await p.waitForTimeout(300);
  const hist = await p.$('button:has-text("history")');
  if (hist) {
    await hist.click(); await p.waitForTimeout(400);
    ok(await p.isVisible('.event-page.history'), 'Points history opens');
    await p.goBack(); await p.waitForTimeout(400);
    ok(!(await p.$('.event-page.history')), 'phone back gesture (history back) closes Points history');
  } else ok(false, 'Points history button found');
  console.log('width', await p.evaluate(() => document.documentElement.scrollWidth), 'errors:', errs);
  await b.close();
})();
