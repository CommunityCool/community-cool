// Follows DEMO-SCRIPT.md tap by tap. Pass a URL to test the live site: node tests/e2e/step11.cjs https://...
const { chromium, devices } = require('playwright');
const URL = process.argv[2] || 'http://localhost:5173/';
const out = '/home/user/community-cool/screenshots/';
const as = async (p, r) => { await p.click('.viewing'); await p.click(`.role:has-text("${r}")`); await p.waitForTimeout(350); };
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage(require('./phone.cjs').phone());
  await require('./phone.cjs').passPrimer(p);
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type()==='error' && errs.push(m.text()));
  await p.goto(URL); await p.waitForTimeout(800);
  // Before the meeting: Reset demo
  await p.click('.viewing'); await p.click('button:has-text("Reset demo")'); await p.click('.dialog button.danger, .sheet button.danger'); await p.waitForTimeout(400);
  console.log('after reset role:', (await p.textContent('.viewing span')).trim(), '| banner:', !!(await p.$('.wait-banner')));
  // Core story
  await p.click('.wait-banner .btn'); await p.click('.consent'); await p.click('.approve .btn.primary');
  await p.click('.kid-card >> nth=0 >> .ps-opt:has-text("No photos")');
  await as(p, 'Teen'); await p.click('.tab:has-text("Explore")'); await p.click('.now-card:has-text("Hoops")'); await p.waitForTimeout(400);
  console.log('event stats:', (await p.textContent('.stats')).replace(/\s+/g, ' '));
  await p.click('.event-page .back'); await p.waitForTimeout(300);
  await p.click('.tab:has-text("Check in")'); await p.click('.ci-row:has-text("Hoops") .btn'); await p.waitForTimeout(2800);
  if (await p.$('.ci-primer')) { await p.evaluate(() => document.querySelector('.ci-primer .btn.primary').click()); await p.waitForTimeout(1500); }
  console.log('badge:', await p.textContent('.photo-badge'));
  for (let i = 0; i < 3; i++) { await p.click('.ci-sheet .demo-btn'); await p.waitForTimeout(250); }
  await p.click('.ci-sheet .linkish'); await p.fill('.ci-sheet .code-row input', (await p.textContent('.ci-sheet .peek strong')).trim()); await p.click('.ci-sheet .code-row .btn'); await p.waitForTimeout(400);
  await p.click('.ci-sheet .btn:has-text("Done")'); await p.waitForTimeout(1800);
  console.log('wallet after check-in:', (await p.textContent('.pts-chip')).trim());
  await p.click('.pts-chip'); await p.click('.me-tab:has-text("Settings")'); await p.click('.me .demo-btn:has-text("past week")'); await p.waitForTimeout(2000);
  console.log('level up:', await p.textContent('.lu-card h2').catch(() => 'none')); if (await p.$('.lu-card')) await p.click('.lu-card .btn');
  await p.click('.tab:has-text("Store")'); await p.click('.prize:has-text("Free single scoop")'); await p.click('.prize-sheet .btn.primary'); await p.click('.confirm .btn.primary'); await p.waitForTimeout(2600);
  console.log('coupon QR:', !!(await p.$('.qr-box svg')), '| live clock:', !!(await p.$('.live-clock')));
  await p.click('.ticket-sheet .btn.ghost');
  // District
  await as(p, 'Parent'); await p.click('.chap-row:has-text("Family Build") .btn'); await p.waitForTimeout(2500);
  console.log('Mia pts:', await p.textContent('.kid-card >> nth=1 >> .kid-stats div:nth-child(2) strong'));
  await p.click('.tab:has-text("Photos")'); await p.click('.pp-event >> nth=0 >> .linkish >> nth=0'); await p.click('.rm-sheet .btn.primary');
  await as(p, 'Approver'); await p.click('.chip:has-text("School District")'); await p.click('.q-card:has-text("Volleyball") .btn.primary'); await p.waitForTimeout(300);
  await p.click('.tab:has-text("Safety")'); console.log('safety requests:', await p.$$eval('.sf-card', x => x.length));
  // City
  await as(p, 'Host'); await p.click('.tab:has-text("Submit")'); await p.fill('.field input', 'Open Gym: Volleyball');
  console.log('city submit:', await p.$eval('.field.inline select', s => s.selectedOptions[0].textContent), '|', (await p.textContent('.route')).trim());
  await as(p, 'Teen'); await p.click('.tab:has-text("Map")'); await p.waitForTimeout(2500);
  console.log('map pins:', await p.$$eval('.leaflet-marker-icon', x => x.length));
  await p.screenshot({ path: out + 'step11-map-live.png' });
  await p.click('.map-filters .chip:has-text("Happening now")'); await p.waitForTimeout(800);
  console.log('happening-now pins:', await p.$$eval('.leaflet-marker-icon', x => x.length));
  // Sponsors
  await p.click('.tab:has-text("Store")'); await p.click('.chip:has-text("Local sponsors")');
  console.log('wallet:', (await p.textContent('.store-head strong')).trim(), '| sponsor prizes:', await p.$$eval('.prize', x => x.length));
  await p.click('.prize:has-text("slice")'); await p.click('.prize-sheet .btn.primary'); await p.click('.confirm .btn.primary'); await p.waitForTimeout(2600);
  await p.click('.ticket .demo-btn'); console.log('used:', (await p.textContent('.tk-status')).trim());
  console.log('tiles loaded:', await p.evaluate(() => [...document.images].some(i => i.src.includes('tile.openstreetmap') && i.complete)));
  console.log('errors:', errs);
  await b.close();
})();
