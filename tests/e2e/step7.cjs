const { chromium, devices } = require('playwright');
const out = '/home/user/community-cool/screenshots/';
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage(require('./phone.cjs').phone());
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type()==='error' && errs.push(m.text()));
  await p.goto('http://localhost:5173/'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(800);
  await p.click('.tab:has-text("Store")'); await p.waitForTimeout(400);
  console.log('prizes shown:', await p.$$eval('.prize', x => x.length), '| need-more labels:', await p.$$eval('.prize em', x => x.length));
  await p.screenshot({ path: out + 'step7-store-empty.png' });
  // earn points via demo boost on Me
  await p.click('.tab:has-text("Me")'); await p.click('.me-tab:has-text("Settings")'); for (let i = 0; i < 2; i++) { await p.click('.me .demo-btn:has-text("past week")'); await p.waitForTimeout(1800);
  if (await p.$('.lu-card')) await p.click('.lu-card .btn'); }
  await p.click('.me-tab:has-text("Progress")'); const lvlBefore = await p.textContent('.lvl-name');
  await p.click('.tab:has-text("Store")'); await p.waitForTimeout(400);
  console.log('wallet:', await p.textContent('.store-head strong'));
  await p.screenshot({ path: out + 'step7-store.png' });
  // sponsors filter
  await p.click('.chip:has-text("Local sponsors")'); console.log('sponsor prizes:', await p.$$eval('.prize', x => x.length));
  await p.click('.chip:has-text("All")');
  // sold out
  await p.click('.prize:has-text("T-shirt")'); console.log('sold-out btn:', await p.textContent('.prize-sheet .btn.primary'), 'disabled', await p.$eval('.prize-sheet .btn.primary', b => b.disabled));
  await p.click('.overlay.sheet-wrap', { position: { x: 20, y: 20 } });
  // pickup prize
  await p.click('.prize:has-text("Sticker")'); await p.waitForTimeout(300);
  await p.screenshot({ path: out + 'step7-prize.png' });
  await p.click('.prize-sheet .btn.primary'); await p.waitForTimeout(200);
  await p.screenshot({ path: out + 'step7-confirm.png' });
  await p.click('.confirm .btn.primary'); await p.waitForTimeout(600);
  await p.screenshot({ path: out + 'step7-redeemed.png' });
  await p.waitForTimeout(2000);
  await p.screenshot({ path: out + 'step7-pickup.png' });
  console.log('pickup code:', await p.textContent('.tk-code'));
  await p.click('.ticket .demo-btn'); console.log('status after staff:', await p.textContent('.tk-status'));
  await p.click('.ticket-sheet .btn.ghost');
  // coupon
  await p.click('.seg button:has-text("Prizes")');
  await p.click('.prize:has-text("Scoop")'); await p.click('.prize-sheet .btn.primary'); await p.click('.confirm .btn.primary'); await p.waitForTimeout(2600);
  console.log('qr svg present:', !!(await p.$('.qr-box svg')), 'code', await p.textContent('.tk-code'));
  await p.screenshot({ path: out + 'step7-coupon.png' });
  await p.click('.ticket-sheet .btn.ghost');
  // limit 1: game tickets twice
  await p.click('.seg button:has-text("Prizes")');
  await p.click('.prize:has-text("Home game")'); await p.click('.prize-sheet .btn.primary'); await p.click('.confirm .btn.primary'); await p.waitForTimeout(2600);
  await p.click('.ticket-sheet .btn.ghost'); await p.click('.seg button:has-text("Prizes")');
  console.log('game label after 1:', await p.textContent('.prize:has-text("Home game") em').catch(() => 'none'));
  const wallet = await p.textContent('.store-head strong');
  await p.reload(); await p.waitForTimeout(800); await p.click('.tab:has-text("Store")');
  console.log('after reload wallet:', await p.textContent('.store-head strong'), '(was', wallet + ')');
  await p.click('.seg button:has-text("My prizes")'); await p.waitForTimeout(300);
  console.log('my prizes:', await p.$$eval('.mine .mini-card', x => x.length), 'tab label', await p.textContent('.seg button:last-child'));
  await p.screenshot({ path: out + 'step7-mine.png' });
  await p.click('.tab:has-text("Me")'); console.log('level before', lvlBefore, 'after', await p.textContent('.lvl-name'));
  console.log('width', await p.evaluate(() => document.documentElement.scrollWidth), 'errors:', errs);
  await b.close();
})();
