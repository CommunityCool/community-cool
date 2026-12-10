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
  // photo setting for Jordan -> no photos
  await p.click('.kid-card >> nth=0 >> .ps-opt:has-text("No photos")');
  // Mia chaperone
  console.log('Mia can join now:', await p.$$eval('.chap-row strong', x => x.map(n => n.textContent)));
  await p.click('.chap-row .btn'); await p.waitForTimeout(2600);
  await p.click('.chap-active .demo-btn'); await p.click('.chap-active .demo-btn'); await p.waitForTimeout(5600);
  console.log('Mia active:', await p.textContent('.chap-active p'));
  console.log('Mia pts:', await p.textContent('.kid-card >> nth=1 >> .kid-stats div:nth-child(2) strong'));
  await p.evaluate(() => window.scrollTo(0, 900)); await p.waitForTimeout(200);
  await p.screenshot({ path: out + 'step8-mia.png' });
  // Photos tab: request removal
  await p.click('.tab:has-text("Photos")'); await p.waitForTimeout(300);
  await p.screenshot({ path: out + 'step8-photos.png' });
  await p.click('.pp-event >> nth=0 >> .linkish >> nth=0'); await p.waitForTimeout(300);
  await p.click('.ps-opt:has-text("recognized")');
  await p.screenshot({ path: out + 'step8-remove.png' });
  await p.click('.rm-sheet .btn.primary'); await p.waitForTimeout(300);
  console.log('hidden tiles:', await p.$$eval('.pp-photo.hidden', x => x.length), 'toast', await p.textContent('.toast'));
  // Events tab, open hoops: parent sees note, no check-in
  await p.click('.tab:has-text("Events")'); await p.waitForTimeout(300);
  await p.click('.now-card:has-text("Hoops")'); await p.waitForTimeout(500);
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
  console.log('teen photo badge:', await p.textContent('.photo-badge'));
  await p.screenshot({ path: out + 'step8-teen-badge.png' });
  await p.reload(); await p.waitForTimeout(800);
  console.log('after reload: banner', !!(await p.$('.wait-banner')), 'removals', await p.evaluate(() => JSON.parse(localStorage.getItem('community-cool-demo')).removals.length));
  console.log('width', await p.evaluate(() => document.documentElement.scrollWidth), 'errors:', errs);
  await b.close();
})();
