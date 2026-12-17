const { chromium, devices } = require('playwright');
const out = '/home/user/community-cool/screenshots/';
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage(require('./phone.cjs').phone());
  await require('./phone.cjs').passPrimer(p);
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type()==='error' && errs.push(m.text()));
  await p.goto('http://localhost:5173/'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(800);
  // teen: set "photos from behind only" via parent first, then teen checks in to Hoops
  await p.click('.viewing'); await p.click('.role:has-text("Parent")'); await p.waitForTimeout(300);
  await p.click('.consent'); await p.click('.approve .btn.primary');
  await p.click('.kid-card >> nth=0 >> .ps-opt:has-text("behind")');
  await p.click('.viewing'); await p.click('.role:has-text("Teen")'); await p.waitForTimeout(300);
  await p.click('.tab:has-text("Check in")'); await p.click('.ci-row:has-text("Hoops") .btn'); await p.waitForTimeout(2800);
  await p.click('.ci-sheet .btn:has-text("Done")');
  // host
  await p.click('.viewing'); await p.click('.role:has-text("Host")'); await p.waitForTimeout(400);
  console.log('my events:', await p.$$eval('.host-ev .mini-text strong', x => x.map(n => n.textContent)));
  await p.screenshot({ path: out + 'step9-my-events.png' });
  await p.click('.tab:has-text("Live code")'); await p.waitForTimeout(400);
  const code = (await p.textContent('.the-code')).trim();
  const expected = await p.evaluate(() => {
    let h = 2166136261; for (const ch of `hoops-night:${Math.floor(Date.now()/60000)}`) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
    return String(h % 10000).padStart(4, '0');
  });
  console.log('code', code, 'matches teen formula', code === expected, '| asks:', await p.textContent('.asks-card strong'));
  await p.screenshot({ path: out + 'step9-live-code.png' });
  await p.click('.code-card .btn'); await p.waitForTimeout(300);
  await p.screenshot({ path: out + 'step9-code-big.png' });
  await p.click('.code-big');
  // teen uses this code
  await p.click('.viewing'); await p.click('.role:has-text("Teen")'); await p.waitForTimeout(300);
  await p.click('.tab:has-text("Check in")'); await p.waitForTimeout(300);
  await p.fill('.stay .code-row input', code); await p.click('.stay .code-row .btn'); await p.waitForTimeout(400);
  console.log('teen code accepted, wallet:', await p.textContent('.pts-chip'));
  // host post photo
  await p.click('.viewing'); await p.click('.role:has-text("Host")'); await p.waitForTimeout(300);
  await p.click('.host-ev.live .btn.ghost'); await p.waitForTimeout(300);
  console.log('post disabled before:', await p.$eval('.post-sheet .btn.primary', b => b.disabled));
  await p.click('.roll-pic >> nth=1'); await p.click('.post-sheet .chip >> nth=2');
  for (let i = 0; i < 3; i++) await p.click(`.post-sheet .ps-opt >> nth=${i}`);
  await p.screenshot({ path: out + 'step9-post.png' });
  await p.click('.post-sheet .btn.primary'); await p.waitForTimeout(1800);
  console.log('counts:', await p.textContent('.host-ev.live .host-counts'));
  await p.click('.host-ev.live .host-ev-top'); await p.waitForTimeout(500);
  console.log('first photo on event page:', await p.textContent('.photo figcaption'));
  await p.click('.event-page .back'); await p.waitForTimeout(300);
  // submit
  await p.click('.tab:has-text("Submit")'); await p.waitForTimeout(300);
  await p.click('.submit .btn.primary'); console.log('problems:', await p.$$eval('.problems li', x => x.length));
  await p.fill('.field input', 'Open Gym: Volleyball');
  console.log('suggested activity:', await p.$eval('.field.inline select', s => s.selectedOptions[0].textContent), '| cover:', await p.textContent('.cover-preview'), '| route:', await p.textContent('.route'));
  await p.click('.chip:has-text("Library")'); console.log('library route:', await p.textContent('.route'));
  await p.click('.chip:has-text("Open gym")');
  // no photo upload: the host picks one of the category cover's 3 looks
  console.log('upload input gone:', (await p.$$('.submit input[type=file]')).length === 0, '| looks:', await p.$$eval('.look-opt', x => x.length));
  await p.click('.look-opt >> nth=1'); await p.waitForTimeout(200);
  console.log('picked look:', await p.getAttribute('.look-opt >> nth=1', 'aria-checked'), await p.getAttribute('.cover-preview .cover', 'class'));
  await p.screenshot({ path: out + 'step9-submit-pics.png' });
  await p.fill('.field textarea', 'Bump, set, spike. All skill levels, teams mixed every game.');
  for (let i = 0; i < 3; i++) await p.click(`.submit .ps-opt >> nth=${i}`);
  await p.evaluate(() => window.scrollTo(0, 0)); await p.screenshot({ path: out + 'step9-submit.png' });
  await p.click('.submit .btn.primary'); await p.waitForTimeout(400);
  console.log('sent:', await p.textContent('.sent h1'));
  await p.screenshot({ path: out + 'step9-sent.png' });
  await p.click('.sent .btn.primary'); await p.waitForTimeout(300);
  console.log('status:', await p.textContent('.status'));
  await p.evaluate(() => window.scrollTo(0, 99999)); await p.screenshot({ path: out + 'step9-my-events-after.png' });
  await p.reload(); await p.waitForTimeout(800);
  console.log('after reload status:', await p.textContent('.status'), 'photos kept', await p.evaluate(() => JSON.parse(localStorage.getItem('community-cool-demo')).hostPhotos.length));
  console.log('width', await p.evaluate(() => document.documentElement.scrollWidth), 'errors:', errs);
  await b.close();
})();
