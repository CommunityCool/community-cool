const { chromium, devices } = require('playwright');
const out = '/home/user/community-cool/screenshots/';
const as = async (p, r) => { await p.click('.viewing'); await p.click(`.role:has-text("${r}")`); await p.waitForTimeout(350); };
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage(require('./phone.cjs').phone());
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type()==='error' && errs.push(m.text()));
  await p.goto('http://localhost:5173/'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(800);
  // host submits volleyball
  await as(p, 'Host'); await p.click('.tab:has-text("Submit")');
  await p.fill('.field input', 'Open Gym: Volleyball'); await p.fill('.field textarea', 'Bump, set, spike. All skill levels welcome.');
  for (let i = 0; i < 3; i++) await p.click(`.photo-set .ps-opt >> nth=${i}`);
  await p.click('.submit .btn.primary'); await p.waitForTimeout(300);
  // approver
  await as(p, 'Approver'); await p.waitForTimeout(300);
  console.log('org:', await p.textContent('.org-card strong'), '| queue:', await p.$$eval('.q-card h2', x => x.map(n => n.textContent)));
  await p.screenshot({ path: out + 'step10-queue.png' });
  await p.click('.q-card:has-text("Volleyball") .btn.primary'); await p.waitForTimeout(300);
  // Chalk Art Day's host (Marcus) belongs to the Children's Museum, so it's in the museum's queue (owner, Dec 17 2026)
  await p.click('.chip:has-text("Children")'); await p.waitForTimeout(200);
  await p.click('.q-card:has-text("Chalk") .btn.ghost'); await p.waitForTimeout(200);
  await p.screenshot({ path: out + 'step10-decline.png' });
  await p.click('.decline .chip:has-text("Needs more details")'); await p.waitForTimeout(300);
  console.log('decided:', await p.$$eval('.kid-list li', x => x.map(n => n.textContent)));
  await p.click('.chip:has-text("Public Library")'); await p.waitForTimeout(200);
  console.log('library queue:', await p.$$eval('.q-card h2', x => x.map(n => n.textContent)));
  await p.screenshot({ path: out + 'step10-library.png' });
  // teen sees approved event
  await as(p, 'Teen'); await p.waitForTimeout(300);
  console.log('teen explore has volleyball:', !!(await p.$('.ev-row:has-text("Open Gym: Volleyball")')));
  // host sees statuses
  await as(p, 'Host'); await p.waitForTimeout(300);
  console.log('host events include volleyball:', await p.$$eval('.host-ev .mini-text strong', x => x.map(n => n.textContent)), '| status', await p.$$eval('.status', x => x.map(n => n.textContent)));
  // Safety
  await as(p, 'Approver'); await p.click('.tab:has-text("Safety")'); await p.waitForTimeout(300);
  console.log('pending removals:', await p.$$eval('.sf-card', x => x.length));
  await p.screenshot({ path: out + 'step10-safety.png' });
  await p.click('.sf-card .btn.primary'); await p.waitForTimeout(200);
  await p.click('.pp-photo .linkish >> nth=0'); await p.click('.dialog .btn.danger'); await p.waitForTimeout(200);
  await p.click('.kid-list >> nth=1 >> li:has-text("Coach Dana") .btn.danger'); await p.click('.dialog .btn.danger'); await p.waitForTimeout(200);
  await p.click('.kid-list >> nth=1 >> li:has-text("Jordan R.") .btn.danger'); await p.click('.dialog .btn.danger'); await p.waitForTimeout(200);
  await p.click('.kid-list li:has-text("Teen Sticker") .btn.danger'); await p.click('.dialog .btn.danger'); await p.waitForTimeout(200);
  console.log('log:', await p.$$eval('.log li', x => x.length), 'entries');
  await p.evaluate(() => window.scrollTo(0, 99999)); await p.waitForTimeout(200);
  await p.screenshot({ path: out + 'step10-log.png' });
  await p.evaluate(() => window.scrollTo(0, 1400)); await p.waitForTimeout(200);
  await p.screenshot({ path: out + 'step10-accounts.png' });
  // effects
  await as(p, 'Teen'); await p.waitForTimeout(300);
  console.log('teen banner:', await p.textContent('.wait-banner.paused p'));
  console.log('hoops hidden (dana paused):', !(await p.$('.now-card:has-text("Hoops")')), '| sticker hidden:', !(await p.$('.now-card:has-text("Sticker")')));
  await p.click('.tab:has-text("Check in")'); await p.waitForTimeout(300);
  const btn = await p.$('.ci-row .btn'); if (btn) { await btn.click(); await p.waitForTimeout(300); console.log('check-in toast:', await p.textContent('.toast').catch(() => 'none')); }
  await p.screenshot({ path: out + 'step10-teen-paused.png' });
  await as(p, 'Host'); console.log('host banner:', await p.textContent('.wait-banner.paused p'), '| live buttons:', await p.$$eval('.host-ev .row', x => x.length));
  await as(p, 'Parent'); console.log('parent sees:', await p.textContent('.kid-card .status').catch(() => 'n/a (not approved yet)'));
  await p.reload(); await p.waitForTimeout(800);
  console.log('after reload suspended:', await p.evaluate(() => JSON.parse(localStorage.getItem('community-cool-demo')).suspended));
  console.log('width', await p.evaluate(() => document.documentElement.scrollWidth), 'errors:', errs);
  await b.close();
})();
