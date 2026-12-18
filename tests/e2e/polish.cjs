// Polish & My Shop batch (owner, Dec 18 2026): banner wording, reminder vs calendar lines, labeled previews,
// Sun Prairie (Central) time, waitlist spot asks about notifications, directions line, swipe-back history,
// grades on list cards, "Going with Mia", no photo settings, submit promise, centered H, sponsor Stats / All time / My shop.
const { chromium } = require('playwright');
const Url = require('url').URL;
const { phone, passPrimer } = require('./phone.cjs');
const URL = process.env.URL || 'http://localhost:5173/';
const out = '/home/user/community-cool/screenshots/';
const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage(phone()); await passPrimer(p);
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.goto(URL); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(800);
  const as = async (r) => { await p.click('.viewing'); await p.click(`.role:has-text("${r}")`); await p.waitForTimeout(400); };
  const depth = () => p.evaluate(() => (history.state && history.state.ccDepth) || 0);
  const open = async (id) => { await p.goto(URL + '#event-' + id); await p.waitForTimeout(600); };

  // 1. Teen banner
  ok(/Waiting for parent approval · In the demo, you can still try everything\./.test(await p.textContent('.wait-banner p')), 'banner: "In the demo, you can still try everything."');
  ok(/482 913/.test(await p.textContent('.wait-banner')), 'banner keeps the text-link / 6-digit code line');

  // 8. Grades on list cards, no category label
  const foots = await p.$$eval('.ev-list .ev-foot', l => l.map(x => x.textContent));
  ok(foots.length > 3 && foots.every(t => /^(Grades (6–12|6–8|9–12|K–5)|All ages)\d+ going/.test(t)), 'card row starts with the spelled-out grades (dots are drawn by CSS): ' + foots[0]);
  ok(await p.$eval('.ev-foot > span + span', s => getComputedStyle(s, '::before').content) === '"·"', 'row items separated by ·');
  ok(!(await p.$('.ev-list .ev-cat')), 'no category label on the list cards');

  // 7. Swipe-back: the owner's steps (open the Cardinals game, ← Home, Discover, swipe right → Home)
  await p.click('.ev-row:has-text("Cardinals Girls")'); await p.waitForTimeout(400);
  ok(await p.isVisible('.event-page') && await depth() === 1, 'event page is one history step');
  await p.click('.event-page .back'); await p.waitForTimeout(400);
  ok(!(await p.$('.event-page')) && await depth() === 0, '← steps back (no extra step left)');
  await p.click('.discover-btn'); await p.waitForTimeout(400);
  ok(await depth() === 1, 'Discover is its own step');
  await p.goBack(); await p.waitForTimeout(500);
  ok(!(await p.$('.discover')) && !(await p.$('.event-page')) && await depth() === 0, 'swipe from Discover returns Home (not the Cardinals game)');
  await p.click('.discover-btn'); await p.waitForTimeout(300);
  await p.click('.disc-close'); await p.waitForTimeout(300);
  ok(!(await p.$('.discover')) && await depth() === 0, 'Discover ← steps back too');
  await p.click('.discover-btn'); await p.waitForTimeout(300);
  await p.locator('.disc-card').first().locator('.rail-btn').nth(2).click(); await p.waitForTimeout(400);
  await p.goBack(); await p.waitForTimeout(400);
  ok(await p.isVisible('.discover') && !(await p.$('.event-page')), 'event opened from Discover: swipe returns to Discover');
  await p.goBack(); await p.waitForTimeout(400);
  ok(!(await p.$('.discover')) && await depth() === 0, '…and once more returns Home');
  // Points history
  await p.click('.pts-chip'); await p.click('.me-tab:has-text("Rewards")').catch(() => {}); await p.waitForTimeout(300);
  const seeAll = await p.$('button:has-text("See full history")');
  if (seeAll) {
    await seeAll.click(); await p.waitForTimeout(300);
    await p.goBack(); await p.waitForTimeout(400);
    ok(!(await p.$('.history')) && await depth() === 0, 'Points history: swipe closes it');
  }
  await p.click('.tab:has-text("Explore")'); await p.waitForTimeout(300);

  // 2. Reminder line vs calendar line
  await open('volley-open');
  await p.click('.ep-actions button:has-text("I’m going")'); await p.waitForTimeout(400);
  await p.click('.gs-ask .btn.ghost'); await p.click('.gs-done'); await p.waitForTimeout(300);
  ok((await p.textContent('.remind-line')).trim() === 'No reminder · Set one', 'bell line: "No reminder · Set one"');
  ok((await p.textContent('.cal-link')).trim() === 'Add to calendar' && !(await p.$('.cal-link svg.lucide-check')), 'calendar line: just "Add to calendar"');
  await p.click('.remind-line .linkish'); await p.waitForTimeout(300);
  await p.click('.gs-manual .btn:has-text("day of")'); await p.click('.gs-done'); await p.waitForTimeout(300);
  ok(/^Reminder: day of$/.test((await p.textContent('.remind-line')).trim()), 'bell line: "Reminder: day of"');
  await p.screenshot({ path: out + 'pl-reminder-lines.png' });
  // Central time: event times and the Google Calendar link
  await p.click('.cal-link'); await p.waitForTimeout(300);
  const g = new Url(await p.getAttribute('.gs-cal a', 'href'));
  ok(g.searchParams.get('ctz') === 'America/Chicago', 'Google Calendar link names America/Chicago');
  await p.click('.gs-done'); await p.waitForTimeout(200);

  // 3. Previews are labeled
  await p.click('.event-page .back'); await p.waitForTimeout(300);
  await p.click('.pts-chip'); await p.click('.me-tab:has-text("Settings")'); await p.waitForTimeout(300);
  await p.click('.nc-main'); await p.waitForTimeout(200);
  await p.click('.nc-list li >> nth=0 >> button:has-text("Demo: show")'); await p.waitForTimeout(400);
  ok(/^Sample · this would arrive (tomorrow |[A-Z][a-z]+day )?at \d{1,2}:\d\d [AP]M$/.test((await p.textContent('.notice-sample')).trim()), 'preview: ' + (await p.textContent('.notice-sample')));
  await p.click('.notice-x');

  // 5. A spot off the waitlist asks about notifications the first time
  await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(700);
  await open('game-tourney');
  await p.click('.ep-actions button:has-text("Join waitlist")'); await p.waitForTimeout(300);
  await p.click('button:has-text("someone gives their spot back")'); await p.waitForTimeout(500);
  ok(await p.isVisible('.going-sheet') && /Want a reminder before events\?/.test(await p.textContent('.going-sheet')), 'waitlist spot: "Want a reminder?" the first time');
  await p.click('.gs-ask .btn.ghost'); await p.click('.gs-done'); await p.waitForTimeout(200);
  await p.click('.event-page .back'); await p.waitForTimeout(300);

  // 9b, 9. Parent: no photo settings, "Going with Mia"
  await as('Parent');
  ok(!(await p.$('.photo-set')) && !/behind/i.test(await p.textContent('.kids')), 'no photo settings, no "from behind" anywhere for parents');
  ok(/Every face is blurred automatically, and anyone can report a photo\./.test(await p.textContent('.kids')), 'new photo line');
  await open('lego-club');
  const before = Number(await p.textContent('.stats .stat strong'));
  await p.click('.ep-actions button:has-text("Going with Mia")'); await p.waitForTimeout(400);
  ok(/You’re going with Mia/.test(await p.textContent('.going-sheet')) && /Want a reminder before events\?/.test(await p.textContent('.going-sheet')), 'Going with Mia: same sheet, asks about notifications');
  await p.click('.gs-ask .btn.primary'); await p.click('.gs-done'); await p.waitForTimeout(300);
  ok(Number(await p.textContent('.stats .stat strong')) === before + 1, 'counts toward "going"');
  ok(/Reminders on · 1 hour before/.test(await p.textContent('.ep-plan')), 'reminders on for the parent');
  await p.screenshot({ path: out + 'pl-going-mia.png' });
  await p.click('.event-page .back'); await p.waitForTimeout(300);
  await p.click('.tab:has-text("My kids")'); await p.waitForTimeout(300);
  ok(/Going with Mia/.test(await p.textContent('.kids')) && /Lego/.test(await p.textContent('.kids')), 'in the parent’s plans');

  // 10, 11. Host: promise wording, centered H, no "from behind" count
  await as('Host');
  await p.click('.tab:has-text("Submit")'); await p.waitForTimeout(300);
  ok(/I’ll follow the photo rules \(faces are blurred automatically, no names\)/.test(await p.textContent('form')), 'submit promise wording');
  await p.click('.tab:has-text("Live code")'); await p.waitForTimeout(300);
  ok(!/behind/i.test(await p.textContent('main')), 'no "asked for photos from behind only" count');
  await p.click('.viewing'); await p.waitForTimeout(200);
  const dots = await p.$$eval('.role-dot', l => l.map(d => { const r = d.getBoundingClientRect(); const t = document.createRange(); t.selectNodeContents(d); const q = t.getBoundingClientRect(); return Math.abs((q.left + q.width / 2) - (r.left + r.width / 2)) + Math.abs((q.top + q.height / 2) - (r.top + r.height / 2)); }));
  ok(dots.every(x => x < 2), 'role letters centered (T, P, H, A, S): ' + dots.map(x => x.toFixed(1)).join(','));
  await p.click('.role:has-text("Sponsor")'); await p.waitForTimeout(400);

  // 12–17. Sponsor
  ok(JSON.stringify(await p.$$eval('.tab', l => l.map(t => t.textContent.trim()))) === '["Stats","My shop"]', 'sponsor tabs: Stats · My shop');
  const st = await p.textContent('.sponsor-view');
  ok(/kids came into your shop/.test(st) && /with a parent/.test(st), '"kids came into your shop · with a parent"');
  ok(/\d+eventssponsored/.test(st.replace(/\s/g, '')) && /\d+ upcoming/.test(st), 'events sponsored and upcoming: exact numbers');
  ok(/Your logo was seen [\d,]+ times by kids and parents\./.test(st), 'logo line');
  ok(/Who you reached/.test(st) && /Elementary \d+%.*Middle \d+%.*High \d+%/.test(st), 'Who you reached: Elementary · Middle · High');
  await p.screenshot({ path: out + 'pl-sponsor-stats.png' });
  await p.click('.sp-all'); await p.waitForTimeout(400);
  ok(await p.isVisible('.sp-alltime') && await depth() === 1, 'All time: its own page');
  ok(JSON.stringify(await p.$$eval('.sp-switch .chip', l => l.map(x => x.textContent))) === '["Kids reached","Came into your shop","Free items given","Visits","Logo seen"]', 'stat switch buttons');
  ok(/so far/.test(await p.textContent('.sp-chart')) && (await p.$$('.sp-pt')).length >= 2, 'line graph, current month marked "so far"');
  await p.click('.sp-switch .chip:has-text("Visits")'); await p.waitForTimeout(200);
  ok(/visits since July 2026/.test(await p.textContent('.sp-total')), 'total for the selected stat: ' + (await p.textContent('.sp-total')));
  await p.screenshot({ path: out + 'pl-sponsor-alltime.png' });
  await p.goBack(); await p.waitForTimeout(400);
  ok(!(await p.$('.sp-alltime')) && await p.isVisible('.sp-grid'), 'swipe back returns to the month screen');
  await p.click('.tab:has-text("My shop")'); await p.waitForTimeout(400);
  const shop = await p.textContent('.my-shop');
  ok(/Kids see this on your prizes, so they know where and when to pick up\./.test(shop) && /123 Main St/.test(shop), 'shop card');
  const rows = await p.$$eval('.shop-list >> nth=0 >> .shop-row small', l => l.map(x => x.textContent));
  ok(rows[0] === 'For events you sponsor · 25 left' && rows[1] === 'In the Store · 300 points · 8 left', 'prize rows: ' + rows.join(' | '));
  ok(/Teen Art Night.*· Mon, Dec 21 · 30 scoops set aside · \d+ going|30 scoops set aside · \d+ going/.test(shop), 'events you’re sponsoring');
  await p.click('.shop-row.add'); await p.fill('.sp-sheet input >> nth=0', 'Free waffle cone'); await p.click('.sp-sheet button:has-text("Save")'); await p.waitForTimeout(200);
  ok(/Free waffle cone/.test(await p.textContent('.my-shop')), 'add a prize');
  await p.click('.shop-card .linkish'); await p.fill('.sp-sheet input >> nth=2', 'Mon–Sun 11 AM–9 PM'); await p.click('.sp-sheet button:has-text("Save")'); await p.waitForTimeout(200);
  await p.screenshot({ path: out + 'pl-sponsor-shop.png', fullPage: true });
  ok(!/Jordan|Mia/.test(await p.textContent('main')), 'no names in the sponsor view');
  // the Store shows the sundae with the shop's hours
  await as('Teen'); await p.click('.tab:has-text("Store")'); await p.click('.prize:has-text("Kids’ sundae")'); await p.waitForTimeout(300);
  ok(/300/.test(await p.textContent('.prize-sheet')) && /Mon–Sun 11 AM–9 PM/.test(await p.textContent('.prize-sheet')), 'Store: Kids’ sundae with the shop’s address and hours');

  const w = await p.evaluate(() => document.documentElement.scrollWidth);
  console.log('width', w, 'errors:', errs);
  await b.close();

  // 4. Sun Prairie time, whatever the phone's zone: a browser in Tokyo still shows Central times
  const b2 = await chromium.launch();
  const q = await b2.newPage({ ...phone(), timezoneId: 'Asia/Tokyo' }); await passPrimer(q);
  const errs2 = []; q.on('pageerror', e => errs2.push(e.message));
  await q.goto(URL); await q.evaluate(() => { localStorage.clear(); localStorage.setItem('cc-tz', 'central') }); await q.reload(); await q.waitForTimeout(800);
  await q.goto(URL + '#event-girls-bball'); await q.waitForTimeout(600);
  ok(/7:15 PM – 9:00 PM/.test(await q.textContent('.ep-when')), 'Tokyo phone: Cardinals game still 7:15 PM (Central): ' + await q.textContent('.ep-when'));
  await q.click('.ep-actions button:has-text("I’m going")'); await q.waitForTimeout(400);
  const g2 = new Url(await q.getAttribute('.gs-cal a', 'href'));
  ok(/T191500\/\d{8}T210000$/.test(g2.searchParams.get('dates')) && g2.searchParams.get('ctz') === 'America/Chicago', 'Google link: 7:15–9:00 PM Central + ctz: ' + g2.searchParams.get('dates'));
  console.log('errors (central):', errs2);
  await b2.close();
})();
