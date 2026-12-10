const { chromium, devices } = require('playwright');
const out = '/home/user/community-cool/screenshots/';
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage(require('./phone.cjs').phone());
  await require('./phone.cjs').passPrimer(p);
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type()==='error' && errs.push(m.text()));
  await p.goto('http://localhost:5173/'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(800);
  console.log('chip at start:', await p.textContent('.pts-chip'));
  await p.click('.tab:has-text("Me")'); await p.waitForTimeout(400);
  await p.screenshot({ path: out + 'step6-me-new.png' });
  // earn 105 at hoops -> still Rookie; then sticker lab pushes past 150 -> Explorer level up
  await p.click('.tab:has-text("Check in")');
  await p.click('.ci-row:has-text("Hoops") .btn'); await p.waitForTimeout(2800);
  await p.click('.ci-sheet .linkish'); await p.fill('.ci-sheet .code-row input', (await p.textContent('.ci-sheet .peek strong')).trim()); await p.click('.ci-sheet .code-row .btn');
  for (let i = 0; i < 3; i++) { await p.click('.ci-sheet .demo-btn'); await p.waitForTimeout(200); }
  await p.click('.ci-sheet .btn:has-text("Done")'); await p.waitForTimeout(2500);
  console.log('levelup shown at 105?', !!(await p.$('.levelup')));
  await p.click('.ci-row:has-text("Sticker") .btn'); await p.waitForTimeout(1500);
  await p.click('.ci-sheet .demo-btn'); await p.waitForTimeout(2500); // points lock in after 10 minutes
  console.log('levelup shown after Sticker locks in?', !!(await p.$('.levelup')), await p.textContent('.lu-card h2').catch(() => ''));
  await p.screenshot({ path: out + 'step6-levelup.png' });
  await p.click('.lu-card .btn'); await p.click('.ci-sheet .btn:has-text("Done")');
  console.log('chip now:', await p.textContent('.pts-chip'));
  // chip opens Me
  await p.click('.pts-chip'); await p.waitForTimeout(400);
  console.log('chip opens Rewards:', await p.textContent('.wallet-card strong'));
  await p.click('.me-tab:has-text("Progress")'); 
  console.log('me level:', await p.textContent('.lvl-name'), '|', await p.textContent('.me-head p.small'));
  await p.screenshot({ path: out + 'step6-me.png' });
  // demo boost -> Regular
  await p.click('.me-tab:has-text("Settings")'); await p.click('.me .demo-btn:has-text("past week")'); await p.waitForTimeout(1800);
  console.log('after boost levelup:', await p.textContent('.lu-card h2').catch(() => 'none'));
  await p.click('.lu-card .btn');
  // avatar
  await p.click('.me-tab:has-text("Progress")'); await p.click('.ring-wrap'); await p.click('.av-item:has-text("Orbit")'); await p.click('.av-sheet .btn.primary'); await p.waitForTimeout(200);
  await p.reload(); await p.waitForTimeout(800); await p.click('.tab:has-text("Me")'); await p.waitForTimeout(400);
  console.log('after reload:', await p.textContent('.lvl-name'), 'chip', await p.textContent('.pts-chip'), 'avatar kept', await p.getAttribute('.ring-wrap .avatar-svg', 'data-look'));
  await p.evaluate(() => window.scrollTo(0, 700)); await p.waitForTimeout(300);
  await p.screenshot({ path: out + 'step6-me-ladder.png' });
  await p.evaluate(() => window.scrollTo(0, 99999)); await p.waitForTimeout(300);
  await p.screenshot({ path: out + 'step6-me-activity.png' });
  console.log('width', await p.evaluate(() => document.documentElement.scrollWidth), 'errors:', errs);
  await b.close();
})();
