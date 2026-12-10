// Checks for the three fixes the owner asked for (Dec 2026):
// 1) "Viewing as" opens on top of the map, 2) checking in adds 1 to "checked in",
// 3) sample events stay within 8 AM–9 PM (tried at 3 PM, 8:40 PM, 11 PM and 6 AM).
const { chromium } = require('playwright');
const { phone } = require('./phone.cjs');
const out = '/home/user/community-cool/screenshots/';
const URL = process.argv[2] || 'http://localhost:5173/';
(async () => {
  const b = await chromium.launch();
  const errs = [];
  // 1 + 2 at 3 PM
  {
    const p = await b.newPage(phone(15)); p.on('pageerror', e => errs.push(e.message));
    await require('./phone.cjs').passPrimer(p);
    await p.goto(URL); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(700);
    await p.click('.tab:has-text("Map")'); await p.waitForTimeout(1500);
    await p.click('.viewing'); await p.waitForTimeout(400);
    const top = await p.evaluate(() => { const r = document.querySelector('.sheet .role').getBoundingClientRect(); const el = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return !!el.closest('.sheet'); });
    console.log('1) menu on top of map:', top);
    await p.screenshot({ path: out + 'fix-menu-over-map.png' });
    await p.click('.role:has-text("Parent")'); await p.waitForTimeout(300);
    console.log('   switched to:', (await p.textContent('.viewing span')).trim());
    await p.click('.viewing'); await p.click('.role:has-text("Teen")'); await p.waitForTimeout(300);
    // pin sheet still opens over map and event page shows on top
    await p.click('.tab:has-text("Explore")'); await p.click('.now-card:has-text("Hoops")'); await p.waitForTimeout(400);
    const before = Number(await p.textContent('.stats .stat:first-child strong'));
    await p.click('.ep-actions .btn.primary'); await p.waitForTimeout(2600);
    await p.click('.ci-sheet .btn:has-text("Done")'); await p.waitForTimeout(400);
    const after = Number(await p.textContent('.stats .stat:first-child strong'));
    console.log('2) checked in count:', before, '→', after);
    await p.screenshot({ path: out + 'fix-checked-in-count.png' });
    await p.click('.event-page .back'); await p.waitForTimeout(300);
    console.log('   explore card:', await p.textContent('.now-card:has-text("Hoops") .ev-foot').catch(async () => (await p.textContent('.now-card:has-text("Hoops")')).match(/\d+ here now · \d+ going/)?.[0]));
    await p.close();
  }
  // 3 at several hours
  for (const h of [15, 20.67, 23, 6]) {
    const hour = Math.floor(h);
    const p = await b.newPage(phone(hour)); p.on('pageerror', e => errs.push(e.message));
    await p.goto(URL); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(600);
    const info = await p.evaluate(() => new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }));
    const live = await p.$$eval('.now-card', x => x.length);
    await p.click('.tab:has-text("Check in")'); await p.waitForTimeout(300);
    const msg = live ? '' : (await p.$$eval('p', x => x.map(n => n.textContent))).find(t => t.startsWith('Nothing is happening')) || '';
    // every event time shown in Explore within 8 AM–9 PM
    await p.click('.tab:has-text("Explore")'); await p.waitForTimeout(300);
    const times = await p.$$eval('.ev-row', cs => cs.map(c => c.textContent));
    const mins = (t) => { const m = t.match(/(\d+):(\d\d) (AM|PM)/); return ((+m[1] % 12) + (m[3] === 'PM' ? 12 : 0)) * 60 + +m[2]; };
    const bad = times.map(t => t.match(/\d+:\d\d [AP]M – \d+:\d\d [AP]M/)?.[0]).filter(Boolean).filter(r => { const [a, z] = r.split(' – '); return mins(a) < 480 || mins(z) > 1260 || mins(z) <= mins(a); });
    console.log(`3) local ${info}: happening now ${live}${msg ? ' | ' + msg.trim() : ''} | out-of-hours times: ${bad.length}`);
    if (hour === 23) await p.screenshot({ path: out + 'fix-late-night.png' });
    await p.close();
  }
  console.log('errors:', errs);
  await b.close();
})();
