const { chromium, devices } = require('playwright');
const out = '/home/user/community-cool/screenshots/';
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage(require('./phone.cjs').phone());
  await require('./phone.cjs').passPrimer(p);
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type()==='error' && errs.push(m.text()));
  await p.goto('http://localhost:5173/'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(1500);
  await p.screenshot({ path: out + 'step3-explore-new-art.png', fullPage: true });
  // open a future event
  await p.click('.ev-row:has-text("Volleyball")'); await p.waitForTimeout(400);
  const going = () => p.textContent('.stat:has-text("going") strong');
  console.log('url', p.url().split('/').pop(), 'going before', await going());
  await p.click('.ep-actions .btn:has-text("going")'); console.log('going after tap', await going(), await p.textContent('.ep-actions'));
  if (await p.$('.going-sheet')) { console.log('reminder sheet opened'); await p.click('.going-sheet .gs-done'); }
  await p.click('.ep-body > .reactions .react >> nth=0'); await p.click('.ep-body > .reactions .react >> nth=3');
  console.log('reactions', await p.$$eval('.ep-body > .reactions .react', r => r.map(x => x.className + ':' + x.textContent)));
  await p.screenshot({ path: out + 'step3-event-volleyball.png' });
  await p.reload(); await p.waitForTimeout(1000);
  console.log('after reload still open:', !!(await p.$('.event-page')), 'going', await going());
  await p.click('.back'); await p.waitForTimeout(300);
  console.log('after back: page closed', !(await p.$('.event-page')), p.url().split('/').pop());
  // live event + phone back gesture
  await p.click('.now-card >> nth=0'); await p.waitForTimeout(400);
  await p.screenshot({ path: out + 'step3-event-live.png' });
  await p.click('.ep-actions .btn:has-text("Check in")'); await p.waitForTimeout(2500); console.log('check-in sheet:', await p.textContent('.ci-sheet h2')); await p.click('.ci-sheet .btn:has-text("Done")'); await p.waitForTimeout(300);
  await p.evaluate(() => document.querySelector('.ep-h2:last-of-type').scrollIntoView()); await p.waitForTimeout(300);
  await p.screenshot({ path: out + 'step3-host-photos.png' });
  await p.goBack(); await p.waitForTimeout(300);
  console.log('phone back closes page:', !(await p.$('.event-page')));
  console.log('errors:', errs);
  await b.close();
})();
