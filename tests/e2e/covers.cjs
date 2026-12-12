// Designed covers, no stock photos (owner asked, Dec 2026). Run: node tests/e2e/covers.cjs [url]
// Every thumbnail, Happening now card, Discover card and event cover is drawn (no <img>); each small
// tile shows its category icon + a real word; no Photo credits anywhere; hosts pick a look, not a photo.
const { chromium } = require('playwright');
const { phone } = require('./phone.cjs');
const URL = process.argv[2] || 'http://localhost:5173/';
let fails = 0; const ok = (c, m) => { if (!c) fails++; console.log((c ? 'ok   ' : 'FAIL ') + m); };
(async () => {
  const b = await chromium.launch(); const p = await b.newPage(phone()); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(URL); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(1500);
  await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 500) { scrollTo(0, y); await new Promise(r => setTimeout(r, 60)); } });
  ok((await p.$$('.cover img, .ev-thumb img, .now-card img')).length === 0, 'no photos in thumbnails or Happening now');
  const tiles = await p.$$eval('.ev-thumb .cv-mini', ms => ms.filter(m => getComputedStyle(m).display !== 'none').map(m => ({ word: m.textContent.trim(), icon: !!m.querySelector('svg') })));
  console.log('tile words:', tiles.map(t => t.word).join(', '));
  ok(tiles.length > 10 && tiles.every(t => t.word.replace(/[^A-Za-z]/g, '').length >= 3), 'every tile has a word, never a single letter');
  ok(tiles.every(t => t.icon), 'every tile shows its category icon');
  // event page: drawn cover + category badge, no credit line
  await p.evaluate(() => scrollTo(0, 0)); await p.click('.now-card >> nth=0'); await p.waitForTimeout(500);
  ok((await p.$$('.photo-credit, .cv-photo')).length === 0, 'no photo credit line on the event page');
  ok((await p.$$('.cv-badge-wrap .cv-badge svg')).length > 0, 'big cover shows the category icon');
  await p.screenshot({ path: __dirname + '/screenshots/covers-event.png' });
  await p.keyboard.press('Escape'); await p.goto(URL); await p.waitForTimeout(800);
  // Discover cards
  await p.click('.discover-btn'); await p.waitForTimeout(500);
  ok((await p.$$('.cover img')).length === 0, 'Discover cards are drawn covers');
  await p.screenshot({ path: __dirname + '/screenshots/covers-discover.png' });
  await p.goto(URL); await p.waitForTimeout(800);
  // no Photo credits screen anywhere
  await p.click('.tab:has-text("Me")'); await p.waitForTimeout(300);
  const body = await p.evaluate(() => document.body.innerText);
  ok(!/photo credits/i.test(body), 'no Photo credits link on Me');
  console.log('errors:', errs); if (fails) console.log(fails + ' FAIL'); await b.close();
})();
