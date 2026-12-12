// iPhone notch / Dynamic Island (owner, Dec 2026): the event page's top row (← back, LIVE, category) sits below the
// status bar. Emulates a 59px top inset (iPhone 15/16 Pro Dynamic Island, in Safari and added to the Home Screen
// alike: both read env(safe-area-inset-top)), then a phone with no notch (inset 0: nothing moves).
// Run: node tests/e2e/safearea.cjs [url] [--shot]
const { chromium } = require('playwright');
const { phone } = require('./phone.cjs');
const URL = (process.argv[2] && !process.argv[2].startsWith('--')) ? process.argv[2] : 'http://localhost:5173/';
const out = '/home/user/community-cool/screenshots/';
let fails = 0; const ok = (c, m) => { if (!c) fails++; console.log((c ? 'ok   ' : 'FAIL ') + m); };
(async () => {
  const b = await chromium.launch(); const errs = [];
  const run = async (inset, label, standalone) => {
    const p = await b.newPage(phone());
    p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    const cdp = await p.context().newCDPSession(p);
    await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: { top: inset, bottom: inset ? 34 : 0, left: 0, right: 0 } });
    if (standalone) await p.addInitScript(() => Object.defineProperty(navigator, 'standalone', { get: () => true }));
    await p.goto(URL); await p.evaluate(() => localStorage.clear()); await p.goto(URL + '#event-hoops-night'); await p.reload(); await p.waitForTimeout(1200);
    const env = await p.evaluate(() => { const d = document.createElement('div'); d.style.paddingTop = 'env(safe-area-inset-top)'; document.body.append(d); const v = parseFloat(getComputedStyle(d).paddingTop); d.remove(); return v; });
    ok(env === inset, `${label}: env(safe-area-inset-top) = ${env}px`);
    const top = await p.evaluate(() => ['.ep-hero .back', '.ep-hero .pill.live', '.ep-hero .pill:not(.live)'].map((s) => Math.round(document.querySelector(s).getBoundingClientRect().top)));
    const min = inset + 8;
    ok(top.every((t) => t >= min) && top[0] <= inset + 14, `${label}: back / LIVE / category start below the status bar (${top.join(', ')} px, inset ${inset})`);
    // pull down and let go: it settles back to the same spot (nothing hidden under the bar)
    await p.mouse.move(195, 300); await p.evaluate(() => document.querySelector('.event-page').scrollTo(0, 0)); await p.waitForTimeout(300);
    const after = await p.evaluate(() => Math.round(document.querySelector('.ep-hero .back').getBoundingClientRect().top));
    ok(after === top[0], `${label}: back arrow stays below the bar at rest (${after}px)`);
    // the other top rows already use max(12px, env(...)): the app header
    await p.goto(URL); await p.waitForTimeout(600);
    const hdr = await p.evaluate(() => Math.round(document.querySelector('.topbar > *').getBoundingClientRect().top));
    ok(hdr >= inset, `${label}: app header row below the status bar (${hdr}px)`);
    await p.goto(URL + '#event-hoops-night'); await p.waitForTimeout(600);
    if (process.argv.includes('--shot')) await p.screenshot({ path: out + `safearea-${inset}${standalone ? '-home' : ''}.png` });
    await p.close();
    return top;
  };
  await run(59, 'Dynamic Island, Safari', false);
  await run(47, 'notch, Home Screen app', true);
  const flat = await run(0, 'no notch', false);
  ok(flat[0] === 12, 'no notch: no extra padding (back arrow at 12px as before)');
  console.log('errors:', errs); if (fails) console.log(fails + ' FAIL'); await b.close();
})();
