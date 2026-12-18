// Host, approver & sponsor batch (owner, Dec 17 2026): sponsor role + Prairie Scoops view, submit-form prize option,
// K–5, "Other", activity + place search, new places, approval by the host's organization, editing / withdrawing /
// canceling, change heads-ups with undo, reported photos for approvers, covers without random numbers.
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
  const as = async (r) => { await p.click('.viewing'); await p.click(`.role:has-text("${r}")`); await p.waitForTimeout(400); };
  const body = () => p.textContent('body');

  // Covers: no random "No. 37" numbers
  ok(!/No\. \d+|WORKSHOP — \d+/.test(await p.evaluate(() => document.body.innerText)), 'covers have no decorative numbers');

  // Teen: go to Futsal (Dana's event) so edits reach the teen
  await p.goto(URL + '#event-futsal'); await p.waitForTimeout(500);
  await p.click('.ep-actions button:has-text("I’m going")'); await p.waitForTimeout(400);
  if (await p.$('.gs-ask')) await p.click('.gs-ask .btn.ghost');
  await p.click('.gs-done'); await p.waitForTimeout(300);
  await p.click('.event-page .back'); await p.waitForTimeout(300);

  // 14. Sponsor in Viewing as
  await p.click('.viewing'); await p.waitForTimeout(200);
  ok(await p.$$eval('.role', l => l.length) === 5 && !!(await p.$('.role:has-text("Sponsor")')), '"Viewing as" has Sponsor');
  await p.click('.role:has-text("Sponsor")'); await p.waitForTimeout(500);
  // 15. Sponsor view
  const sp = await p.textContent('.sponsor-view');
  ok(/Prairie Scoops/.test(sp) && /kids reached/.test(sp) && /came into your shop/.test(sp) && /with a parent/.test(sp), 'sponsor: kids reached, came into shop, with a parent');
  ok(/free items given/.test(sp) && /per event/.test(sp) && /events sponsored/.test(sp) && /upcoming/.test(sp), 'sponsor: free items (per event), events sponsored (+ upcoming)');
  ok(/Your logo was seen [\d,]+ times by kids and parents\./.test(sp) && /Who you reached/.test(sp) && /Elementary \d+%/.test(sp) && /Middle \d+%/.test(sp) && /High \d+%/.test(sp), 'sponsor: logo seen + who you reached (elementary/middle/high)');
  ok(/scoops left/.test(sp) && /lasts about|lasts under|lasts a while/.test(sp), 'sponsor: stock left with "lasts about"');
  ok(/No kid names or photos · counts of 1–4 kids show as “Fewer than 5”/.test(sp) && !/Totals only/.test(sp), 'sponsor: small-count note');
  await p.screenshot({ path: out + 'hs-sponsor.png' });
  const before = await p.textContent('.sp-stat:has-text("came into") strong');
  await p.click('.sp-month button[aria-label="Earlier month"]'); await p.waitForTimeout(200);
  ok(!/so far/.test(await p.textContent('.sp-month')), 'month picker: earlier month');
  await p.click('.sp-month button[aria-label="Later month"]'); await p.waitForTimeout(200);
  ok(!(await p.$('.sponsor-view button:has-text("Scan")')) && !(await p.$('button:has-text("Add prize stock")')), 'Stats: scan and add stock moved off');
  await p.click('.tab:has-text("My shop")'); await p.waitForTimeout(300);
  await p.click('button:has-text("Scan a prize code")'); await p.waitForTimeout(300);
  await p.screenshot({ path: out + 'hs-scan.png' });
  await p.click('button:has-text("Demo: scan a sample code")'); await p.waitForTimeout(300);
  ok(/Valid · Free single scoop/.test(await p.textContent('.sp-sheet')), 'scan: valid code (simulated)');
  await p.click('.sp-sheet button:has-text("Done")'); await p.waitForTimeout(200);
  await p.click('.tab:has-text("Stats")'); await p.waitForTimeout(300);
  const after = await p.textContent('.sp-stat:has-text("came into") strong');
  ok(before !== after || before === 'Fewer than 5', `scanned code counts as a shop visit (${before} → ${after})`);
  const stockBefore = await p.textContent('.sp-stock strong');
  await p.click('.tab:has-text("My shop")'); await p.waitForTimeout(300);
  await p.click('.shop-row:has-text("Free single scoop") .linkish'); await p.click('.sp-sheet button:has-text("+25")'); await p.click('.sp-sheet button:has-text("Save")'); await p.waitForTimeout(200);
  await p.click('.tab:has-text("Stats")'); await p.waitForTimeout(300);
  ok(Number(await p.textContent('.sp-stock strong')) === Number(stockBefore) + 25, 'add prize stock (Edit on the prize)');

  // 16–19. Host submit form
  await as('Host'); await p.click('.tab:has-text("Submit")'); await p.waitForTimeout(300);
  ok(/Grades K–5/.test(await p.$eval('select >> nth=2', s => s.innerHTML).catch(() => '')) || /Grades K–5/.test(await p.textContent('form')), 'age dropdown has Grades K–5');
  const acts = await p.$$eval('.act-pick .chip', l => l.map(x => x.textContent.trim().replace(' ✓', '')));
  ok(JSON.stringify(acts) === JSON.stringify(['Basketball', 'Volleyball', 'Futsal', 'Pickleball', 'Other']), 'open gym activities: ' + acts.join(', '));
  ok(/Goes to Parks & Rec/.test(await p.textContent('.route')), 'approval goes to the host’s organization (Parks & Rec)');
  await p.click('.chip:has-text("Library")'); await p.waitForTimeout(150);
  ok(/Goes to Parks & Rec/.test(await p.textContent('.route')), '…whatever the kind of event');
  await p.click('.chip:has-text("Other") >> nth=0'); await p.waitForTimeout(150);
  ok(await p.isVisible('input[aria-label="Kind of event"]'), '"Other" kind: host types a short name');
  await p.fill('input[aria-label="Kind of event"]', 'Chess');
  ok(/plain cover/.test(await p.textContent('form')), 'Other kind gets the plain cover');
  await p.click('.chip:has-text("Open gym")');
  await p.fill('.field input >> nth=0', 'Open Gym: Pickleball Night');
  await p.click('.act-pick .chip:has-text("Pickleball")');
  // place search + new place
  await p.fill('input[aria-label="Search places"]', 'west');
  ok((await p.$$eval('.place-opt', l => l.map(x => x.textContent))).some(t => /West High/.test(t)), 'place search finds West High');
  await p.click('button:has-text("Add a new place")');
  await p.fill('input[aria-label="New place name"]', 'Sample Rec Center');
  await p.fill('input[aria-label="New place address"]', '100 Sample St');
  // prize
  await p.click('.prize-field .ps-opt'); await p.waitForTimeout(150);
  await p.fill('.prize-field input >> nth=1', 'free sports drink'); await p.fill('.prize-field input >> nth=2', '20');
  ok(/Prizes need a set spot limit/.test(await p.textContent('.prize-field')), 'no limit: explains prizes need a set limit');
  await p.fill('input[aria-label="Spot limit"]', '30'); await p.waitForTimeout(100);
  ok(/30 spots means 30 prizes/.test(await p.textContent('.prize-field')), 'count must cover the full limit');
  await p.fill('.prize-field input >> nth=2', '30'); await p.selectOption('.prize-field select', 'Prairie Scoops'); await p.waitForTimeout(100);
  ok(/Shows as: Prize for everyone who checks in: free sports drink \(from Prairie Scoops\)/.test(await p.textContent('.prize-field')), 'prize shows for everyone, with the sponsor');
  ok(!/first \d+/i.test(await p.textContent('form')), 'no "first X" anywhere on the form');
  await p.screenshot({ path: out + 'hs-prize.png', fullPage: false });
  await p.fill('textarea', 'Paddles and balls provided. All levels welcome.');
  for (let i = 0; i < 3; i++) await p.click(`.photo-set .ps-opt >> nth=${i}`);
  await p.click('button[type=submit]'); await p.waitForTimeout(400);
  ok(/Sent to Parks & Rec/.test(await body()), 'submitted to Parks & Rec');
  await p.click('button:has-text("See My events")'); await p.waitForTimeout(300);

  // 21. pending: tap to edit, then save; approver sees latest
  await p.click('.host-ev-top:has-text("Pickleball")'); await p.waitForTimeout(400);
  ok(await p.isVisible('.edit-page'), 'tapping a pending event opens it for editing');
  await p.fill('.edit-page .field input >> nth=0', 'Open Gym: Pickleball Party');
  await p.click('.edit-page button[type=submit]'); await p.waitForTimeout(300);
  ok(/Pickleball Party/.test(await p.textContent('main')), 'pending edit saved');

  // approved, before start: edit time → teen + parent notified, approver heads-up
  await p.click('.host-ev:has-text("Futsal") .host-edit'); await p.waitForTimeout(300);
  await p.selectOption('.edit-sheet select >> nth=1', '18:30'); await p.waitForTimeout(100);
  const endSel = await p.$eval('.edit-sheet select >> nth=2', s => s.value);
  if (endSel <= '18:30') await p.selectOption('.edit-sheet select >> nth=2', '20:30');
  await p.click('.edit-sheet button:has-text("Save")'); await p.waitForTimeout(300);
  ok(/Time changed: now 6:30 PM/.test(await p.textContent('.toast')), 'host: time change saved + people notified');
  await p.screenshot({ path: out + 'hs-edit-saved.png' });
  // cancel Wetmore Park Kickball
  await p.click('.host-ev:has-text("Kickball") .host-edit'); await p.waitForTimeout(300);
  await p.click('.edit-sheet button:has-text("Cancel this event")');
  await p.click('.edit-sheet .chip:has-text("Weather")'); await p.click('.edit-sheet .btn.primary:has-text("Cancel event")'); await p.waitForTimeout(300);
  ok(/Canceled · Weather/.test(await p.textContent('.host-ev:has-text("Kickball")')), 'host: event marked Canceled');

  // Approver (Parks & Rec): latest version, new place flag, heads-up with undo
  await as('Approver'); await p.click('.chip:has-text("Parks & Rec")'); await p.waitForTimeout(300);
  const card = await p.textContent('.q-card:has-text("Pickleball")');
  ok(/Pickleball Party/.test(card) && /updated by host/.test(card), 'approver sees the latest version');
  ok(/New place/.test(card) && /Sample Rec Center/.test(card), 'new place flagged');
  await p.click('.q-card:has-text("Pickleball") button:has-text("Add to approved places")'); await p.waitForTimeout(200);
  ok(!(await p.$('.q-card:has-text("Pickleball") .q-flag')), 'approver added the place to the approved list');
  ok(/Time changed: now 6:30 PM/.test(await p.textContent('.change-list')), 'approver gets a heads-up about the change');
  await p.screenshot({ path: out + 'hs-approver.png' });
  // reported photos: Library sees the sample report
  await p.click('.chip:has-text("Public Library")'); await p.waitForTimeout(300);
  ok(/Reported photos/.test(await body()), 'Library approver sees reported photos from its hosts');
  await p.click('.q-report button:has-text("Remove")'); await p.waitForTimeout(200);
  ok(!(await p.$('.q-report')), 'approver handled it (remove)');
  await p.click('.tab:has-text("Safety")'); await p.waitForTimeout(300);
  ok(/Reported photos for the Community Cool team \(1\)/.test(await body()), 'Community Cool team gets the org-posted report (backstop)');

  // Teen gets the notifications; canceled event shows "Canceled"
  await as('Teen'); await p.waitForTimeout(1200);
  const n1 = await p.textContent('.notice').catch(() => '');
  ok(/Time changed: now 6:30 PM/.test(n1), 'teen notified: ' + n1.replace(/\s+/g, ' ').slice(0, 80));
  await p.goto(URL + '#event-kickball'); await p.waitForTimeout(600);
  ok(/Canceled — sorry!/.test(await p.textContent('.event-page')), 'event page shows Canceled');
  await p.click('.event-page .back');
  await as('Parent'); await p.waitForTimeout(1200);
  ok(/Jordan’s event/.test(await p.textContent('.notice').catch(() => '')), 'parent notified too');
  console.log('width', await p.evaluate(() => document.documentElement.scrollWidth), 'errors:', errs);
  await b.close();
})();
