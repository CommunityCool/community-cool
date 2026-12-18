const { chromium, devices } = require('playwright');
const out = '/home/user/community-cool/screenshots/';
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage(require('./phone.cjs').phone());
  await require('./phone.cjs').passPrimer(p);
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type()==='error' && errs.push(m.text()));
  await p.goto('http://localhost:5173/'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(800);
  console.log('teen banner:', await p.textContent('.wait-banner p'));
  await p.screenshot({ path: out + 'step8-teen-waiting.png' });
  await p.click('.wait-banner .btn'); await p.waitForTimeout(400);
  console.log('role now:', await p.textContent('.viewing span'));
  await p.screenshot({ path: out + 'step8-approve.png' });
  console.log('approve disabled before box:', await p.$eval('.approve .btn.primary', b => b.disabled));
  await p.click('.consent'); await p.click('.approve .btn.primary'); await p.waitForTimeout(300);
  console.log('approved:', await p.textContent('.ok-pill'));
  // Photo settings are gone (owner, Dec 18 2026): one line instead
  if (await p.$('.photo-set')) { console.log('FAIL: a photo setting is still shown'); }
  console.log('photo rule:', await p.textContent('.kid-card >> nth=0 >> .photo-rule'));
  // Mia chaperone
  console.log('Mia can join now:', await p.$$eval('.chap-row strong', x => x.map(n => n.textContent)));
  await p.click('.chap-row .btn'); await p.waitForTimeout(2600);
  await p.click('.chap-active .demo-btn'); await p.click('.chap-active .demo-btn'); await p.waitForTimeout(5600);
  console.log('Mia active:', await p.textContent('.chap-active p'));
  console.log('Mia pts:', await p.textContent('.kid-card >> nth=1 >> .kid-stats div:nth-child(2) strong'));
  await p.evaluate(() => window.scrollTo(0, 900)); await p.waitForTimeout(200);
  await p.screenshot({ path: out + 'step8-mia.png' });
  // No Photos tab for parents any more (photos live only on the event page)
  if (await p.$('.tab:has-text("Photos")')) console.log('FAIL: parent still has a Photos tab');
  // Events tab, open hoops: parent sees note, no check-in
  await p.click('.tab:has-text("Events")'); await p.waitForTimeout(300);
  // Hoops Night is Grades 6–12, so a chaperone parent (Mia, 4th grade) doesn't see it by default: open it by link
  let ok = !(await p.$('.now-card:has-text("Hoops")')); console.log('hoops hidden from parent by default:', ok);
  await p.evaluate(() => { location.hash = 'event-hoops-night' }); await p.waitForTimeout(500);
  console.log('parent event actions:', await p.textContent('.ep-actions'), '| hidden note:', await p.textContent('.event-page .fine:has-text("hidden")').catch(() => 'none'));
  await p.click('.event-page .back'); await p.waitForTimeout(300);
  await p.click('.now-card:has-text("Family Build")'); await p.waitForTimeout(500);
  console.log('family build actions:', await p.textContent('.ep-actions'));
  await p.screenshot({ path: out + 'step8-parent-event.png' });
  await p.click('.event-page .back');
  // back to teen: banner gone, photo badge on check-in, hidden photo on event page
  await p.click('.viewing'); await p.click('.role:has-text("Teen")'); await p.waitForTimeout(400);
  console.log('teen banner gone:', !(await p.$('.wait-banner')), 'wallet', await p.textContent('.pts-chip'));
  await p.click('.tab:has-text("Check in")'); await p.click('.ci-row:has-text("Hoops") .btn'); await p.waitForTimeout(2800);
  if (await p.$('.ci-primer')) { await p.evaluate(() => document.querySelector('.ci-primer .btn.primary').click()); await p.waitForTimeout(1500); }
  if (await p.$('.photo-badge')) console.log('FAIL: "Photos from behind only" badge still shown');
  await p.screenshot({ path: out + 'step8-teen-badge.png' });
  await p.reload(); await p.waitForTimeout(800);
  console.log('after reload: banner', !!(await p.$('.wait-banner')), 'ok');
  console.log('width', await p.evaluate(() => document.documentElement.scrollWidth), 'errors:', errs);
  await b.close();
})();
