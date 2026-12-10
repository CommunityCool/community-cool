// Phase 1 click-through: Discover feed, I'm going → reminder + calendar, weekly streak,
// badges, full points history with "Something's wrong?". Run against `npx vite --port 5173`
// (or pass a URL). Screenshots go to screenshots/phase1-*.png
const { chromium } = require('playwright');
const { phone } = require('./phone.cjs');
const URL = process.argv[2] || 'http://localhost:5173/';
const shot = (p, n) => p.screenshot({ path: `screenshots/phase1-${n}.png` });
const ok = (c, m) => { if (!c) { console.log('FAIL: ' + m); process.exitCode = 1 } else console.log('ok: ' + m) };

(async () => {
  const b = await chromium.launch();
  const c = await b.newContext({ ...phone(), acceptDownloads: true });
  const p = await c.newPage();
  await require('./phone.cjs').passPrimer(p);
  const errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  p.on('console', (m) => m.type() === 'error' && !/tile\.openstreetmap/.test(m.text()) && errors.push(m.text()));
  await p.goto(URL);
  await p.evaluate(() => localStorage.clear());
  await p.reload();
  await p.waitForTimeout(600);

  // Discover
  await p.click('.discover-btn');
  await p.waitForTimeout(500);
  ok((await p.textContent('.disc-count')).startsWith('1 /'), 'Discover opens on the first event');
  await p.evaluate(() => { const f = document.querySelector('.disc-feed'); f.scrollTo(0, f.clientHeight * 5) });
  await p.waitForTimeout(600);
  ok((await p.textContent('.disc-count')).startsWith('6 /'), 'swiping moves to event 6');
  // I'm going from Discover → sheet
  await p.click('.disc-card >> nth=5 >> .rail-btn >> nth=0');
  await p.waitForTimeout(400);
  ok(await p.isVisible('.going-sheet'), 'I’m going opens the reminder + calendar sheet');
  ok(/remind you 1 hour before/.test(await p.textContent('.going-sheet')), 'sheet promises a 1-hour reminder');
  await shot(p, 'going-sheet');
  const [dl] = await Promise.all([p.waitForEvent('download'), p.click('.going-sheet >> text=Phone calendar')]);
  const ics = require('fs').readFileSync(await dl.path(), 'utf8');
  ok(dl.suggestedFilename().endsWith('.ics') && /TRIGGER:-PT1H/.test(ics), 'Phone calendar downloads an .ics with a 1-hour alarm');
  ok((await p.getAttribute('.going-sheet a.btn', 'href')).startsWith('https://calendar.google.com/calendar/render?action=TEMPLATE'), 'Google Calendar link');
  await p.click('text=Demo: show the reminder now');
  await p.waitForTimeout(900);
  ok(await p.isVisible('.notice'), 'sample reminder notification shows');
  await shot(p, 'reminder');
  await p.click('.notice-body');
  await p.waitForTimeout(500);
  ok(await p.isVisible('.event-page'), 'tapping the reminder opens the event');
  ok(await p.isVisible('text=Reminder set · Add to calendar'), 'event page shows reminder/calendar button');
  await p.click('.event-page .back');
  await p.waitForTimeout(300);
  await p.click('.disc-close');

  // Check in at Hoops Night → streak 1 + first badge
  await p.click('.tab >> text=Check in');
  ok(/0-week streak/.test(await p.textContent('.streak-card')), 'streak starts at 0');
  await p.click('.ci-row >> nth=0 >> button:has-text("Check in")');
  await p.waitForTimeout(1200);
  await p.click('.ci-sheet .demo-btn:has-text("skip ahead")'); // points lock in after 10 minutes
  await p.waitForTimeout(300);
  ok(await p.waitForSelector('.badge-pop', { timeout: 8000 }).then(() => true, () => false), 'badge unlocked pop-up after first check-in');
  await shot(p, 'badge-pop');
  await p.keyboard.press('Escape');
  await p.goto(URL); // close any sheet
  await p.waitForTimeout(400);
  await p.click('.tab >> text=Check in');
  ok(/1-week streak/.test(await p.textContent('.streak-card')), 'checking in makes a 1-week streak');

  // Me: past weeks → 3-week streak, badges
  await p.click('.tab >> text=Me');
  await p.click('.me-tab:has-text("Settings")'); 
  await p.click('text=Demo: add a past week');
  await p.click('text=Demo: add a past week');
  await p.waitForTimeout(300);
  await p.waitForSelector('.levelup', { timeout: 4000 }).then(() => p.click('text=Let’s go'), () => {});
  await p.click('.me-tab:has-text("Progress")'); 
  ok(/3-week streak/.test(await p.textContent('.streak-card')), 'two past weeks + this week = 3-week streak');
  await p.click('.me-tab:has-text("Rewards")'); 
  const earned = await p.locator('.badge.earned').count();
  ok(earned >= 3, `badges earned: ${earned}`);
  await p.waitForSelector('.levelup', { timeout: 4000 }).then(() => p.click('text=Let’s go'), () => {});
  await p.waitForTimeout(7000); // let the badge pop-up come and go
  await p.click('.me-tab:has-text("Progress")'); await p.evaluate(() => window.scrollTo(0, 0));
  await shot(p, 'me-streak');
  await p.click('.me-tab:has-text("Rewards")'); 
  await p.evaluate(() => document.querySelector('.badge-grid').previousElementSibling.scrollIntoView()); await p.evaluate(() => window.scrollBy(0, -130));
  await shot(p, 'me-badges');

  // Full history + something's wrong
  await p.click('text=See full history');
  await p.waitForTimeout(300);
  const rows = await p.locator('.hist-list li').count();
  ok(rows >= 15, `history lists every entry (${rows})`);
  ok(/Sheehan Park/.test(await p.textContent('.history')), 'history shows where');
  await shot(p, 'history');
  await p.click('.hist-wrong >> nth=0');
  await p.click('.reason-chips >> text=Points are missing');
  await p.click('.sheet >> text=Send');
  await p.waitForTimeout(200);
  ok(await p.isVisible('.hist-sent'), 'report shows as sent');
  await shot(p, 'history-sent');

  console.log('errors:', errors);
  await b.close();
})();
