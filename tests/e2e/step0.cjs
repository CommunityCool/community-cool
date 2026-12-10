const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ ...devices['iPhone 13'] });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:5173/'); await p.waitForTimeout(1500);
  await p.click('text=+ 50 test points'); await p.click('text=+ 50 test points');
  await p.reload(); await p.waitForTimeout(1000);
  console.log('after reload:', await p.textContent('.big'));
  await p.screenshot({ path: '/home/user/community-cool/screenshots/step0-points.png' });
  await p.click('button:has-text("Reset demo")');
  await p.screenshot({ path: '/home/user/community-cool/screenshots/step0-reset-dialog.png' });
  await p.click('.dialog button.danger');
  console.log('after reset:', await p.textContent('.big'));
  console.log('errors:', errs);
  await b.close();
})();
