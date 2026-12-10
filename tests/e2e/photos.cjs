// Photos + credits + small tiles (owner asked, Dec 2026). Run: node tests/e2e/photos.cjs [url]
const { chromium } = require('playwright');
const { phone } = require('./phone.cjs');
const URL = process.argv[2] || 'http://localhost:5173/';
(async () => {
  const b = await chromium.launch(); const p = await b.newPage(phone()); const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.goto(URL); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(1500);
  await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 500) { scrollTo(0, y); await new Promise(r => setTimeout(r, 60)); } });
  const imgs = await p.$$eval('.ev-thumb img', is => is.map(i => i.naturalWidth > 0));
  console.log('photo thumbs:', imgs.length, 'all loaded:', imgs.every(Boolean));
  const words = await p.$$eval('.ev-thumb .cv-mini', ms => ms.filter(m => getComputedStyle(m).display !== 'none').map(m => m.textContent.trim()));
  console.log('tile words:', words.join(', '), '| single letters:', words.filter(w => w.length < 3).length);
  const drop = await p.$$eval('.ev-thumb .cv-dropin .di-strip', s => s.map(x => x.textContent));
  console.log('drop-in sports:', drop.join(', '));
  await p.evaluate(() => scrollTo(0, 0)); await p.click('.now-card >> nth=0'); await p.waitForTimeout(500);
  console.log('credit line:', (await p.textContent('.photo-credit')).trim());
  await p.click('.photo-credit .linkish'); await p.waitForTimeout(400);
  console.log('credits listed:', await p.$$eval('.cr-list li', l => l.length));
  console.log('errors:', errs); await b.close();
})();
