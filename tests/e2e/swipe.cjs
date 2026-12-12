// Swipe down to close bottom sheets (owner, Dec 2026), with real touch events like an iPhone.
// Run: node tests/e2e/swipe.cjs [url]
const { chromium } = require('playwright');
const { phone, passPrimer } = require('./phone.cjs');
const URL = process.argv[2] || 'http://localhost:5173/';
let fails = 0; const ok = (c, m) => { if (!c) fails++; console.log((c ? 'ok   ' : 'FAIL ') + m); };
(async () => {
  const b = await chromium.launch(); const p = await b.newPage(phone()); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  passPrimer(p);
  const cdp = await p.context().newCDPSession(p);
  const touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  // drag from (x, y) down by dy over `ms` milliseconds
  async function drag(x, y, dy, ms = 300, steps = 12) {
    await touch('touchStart', x, y);
    for (let i = 1; i <= steps; i++) { await touch('touchMove', x, y + (dy * i) / steps); await p.waitForTimeout(ms / steps); }
    await touch('touchEnd'); await p.waitForTimeout(450);
  }
  const top = async (sel) => { const r = await p.$eval(sel, (el) => { const b = el.getBoundingClientRect(); return [b.left + b.width / 2, b.top]; }); return r; };
  const handle = async (sel) => { const [x, y] = await top(sel); return [x, y + 12]; };
  const open = (sel) => p.$(sel).then(Boolean);
  await p.goto(URL); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(1200);

  // Viewing as: a short slow drag snaps back; a long drag closes
  await p.click('.viewing'); await p.waitForTimeout(400);
  let [x, y] = await handle('.overlay .sheet');
  await drag(x, y, 40, 400);
  ok(await open('.overlay .sheet') && (await p.$eval('.overlay .sheet', (el) => el.style.transform)) === '', 'short drag snaps back (sheet stays open)');
  const h = await p.$eval('.overlay .sheet', (el) => el.offsetHeight);
  [x, y] = await handle('.overlay .sheet'); await drag(x, y, h * 0.45, 300);
  ok(!(await open('.overlay .sheet')), 'Viewing as: dragging the handle down past 1/3 closes it');

  // a quick flick closes even when short
  await p.click('.viewing'); await p.waitForTimeout(400);
  [x, y] = await handle('.overlay .sheet');
  // touches sent at the phone's real rate (one every 16 ms): 5 moves = an 80px flick in about 80 ms
  await p.evaluate(async ([x, y]) => {
    const el = document.elementFromPoint(x, y);
    const t = (yy) => new Touch({ identifier: 1, target: el, clientX: x, clientY: yy });
    el.dispatchEvent(new TouchEvent('touchstart', { bubbles: true, cancelable: true, touches: [t(y)] }));
    for (let i = 1; i <= 5; i++) { await new Promise((r) => setTimeout(r, 16)); el.dispatchEvent(new TouchEvent('touchmove', { bubbles: true, cancelable: true, touches: [t(y + i * 16)] })); }
    el.dispatchEvent(new TouchEvent('touchend', { bubbles: true, cancelable: true, touches: [] }));
  }, [x, y]); await p.waitForTimeout(500);
  ok(!(await open('.overlay .sheet')), 'a quick flick closes it');

  // tap outside still closes
  await p.click('.viewing'); await p.waitForTimeout(400);
  await p.mouse.click(195, 30); await p.waitForTimeout(400);
  ok(!(await open('.overlay .sheet')), 'tap outside still closes');

  // School Challenge: scrolled content scrolls instead of closing; at the top it closes
  await p.click('.challenge-mini'); await p.waitForTimeout(500);
  await p.setViewportSize({ width: 390, height: 560 }); await p.waitForTimeout(300); // short screen so the sheet scrolls
  const scrolls = await p.$eval('.ch-sheet', (el) => el.scrollHeight > el.clientHeight);
  await p.$eval('.ch-sheet', (el) => { el.scrollTop = 120; });
  const mid = await p.$eval('.ch-list', (el) => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
  await drag(mid[0], mid[1], 150, 300);
  ok(scrolls && await open('.ch-sheet'), 'drag in scrolled content does not close the sheet');
  await p.$eval('.ch-sheet', (el) => { el.scrollTop = 0; }); await p.waitForTimeout(100);
  const mid2 = await p.$eval('.ch-list', (el) => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + 20]; });
  await drag(mid2[0], mid2[1], 260, 300);
  ok(!(await open('.ch-sheet')), 'content already at its top: dragging down closes it');
  await p.setViewportSize({ width: 390, height: 664 }); await p.waitForTimeout(300);

  // Check-in sheet
  await p.goto(URL + '#event-hoops-night'); await p.reload(); await p.waitForTimeout(1000);
  await p.click('.ep-actions .btn.primary'); await p.waitForTimeout(2500);
  [x, y] = await handle('.ci-sheet'); const hc = await p.$eval('.ci-sheet', (el) => el.offsetHeight);
  await drag(x, y, hc * 0.4, 300);
  ok(!(await open('.ci-sheet')), 'check-in sheet: swipe down closes');

  // Map place card (no dim area)
  await p.goto(URL); await p.waitForTimeout(800);
  await p.click('.tab:has-text("Map")'); await p.waitForTimeout(1500);
  await p.click('.leaflet-marker-icon >> nth=0'); await p.waitForTimeout(500);
  if (await open('.place-sheet')) {
    [x, y] = await handle('.place-sheet'); const hp = await p.$eval('.place-sheet', (el) => el.offsetHeight);
    await drag(x, y, hp * 0.6, 300);
    ok(!(await open('.place-sheet')), 'Map place card: swipe down closes');
  } else ok(false, 'map place card opened');
  console.log('errors:', errs); if (fails) console.log(fails + ' FAIL'); await b.close();
})();
