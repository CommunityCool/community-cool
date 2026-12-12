// Points popup: wording + timing (owner, Dec 2026). No "saved" anywhere; before 10 min "+25 added · locks in at 10 min",
// at 10 min "Points locked in! +N" (the real total), a host code after 10 min "+25 locked in" (one popup).
// Both check-in paths: location ("Pretend I'm there") and host code only. Run: node tests/e2e/popup.cjs [url]
const { chromium } = require('playwright');
const { phone } = require('./phone.cjs');
const URL = process.argv[2] || 'http://localhost:5173/';
const out = '/home/user/community-cool/screenshots/';
let fails = 0; const ok = (c, m) => { if (!c) fails++; console.log((c ? 'ok   ' : 'FAIL ') + m); };
(async () => {
  const b = await chromium.launch(); const p = await b.newPage(phone()); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  let pops = [];
  await p.exposeFunction('__pop', (t) => pops.push(t));
  await p.addInitScript(() => new MutationObserver(() => {
    const c = document.querySelector('.burst-core'); if (c && !c.dataset.seen) { c.dataset.seen = '1'; window.__pop(c.innerText.replace(/\s+/g, ' ').trim()); }
  }).observe(document, { subtree: true, childList: true }));
  // wait until a popup matching re shows (popups take turns, so it can be a few seconds)
  const waitPop = async (re, ms = 9000) => { for (let t = 0; t < ms; t += 100) { const f = pops.find((x) => re.test(x)); if (f) return f; await p.waitForTimeout(100); } return ''; };
  const quiet = async () => { for (let t = 0; t < 12000 && await p.$('.burst'); t += 200) await p.waitForTimeout(200); };
  const fresh = async (hash) => { await p.goto(URL); await p.evaluate(() => localStorage.clear()); await p.goto(URL + hash); await p.reload(); await p.waitForTimeout(1000); pops = []; };
  const peekCode = async () => { await p.click('.code-box .linkish'); return (await p.textContent('.code-box .peek strong')).trim(); };
  const skip = () => p.click('.ci-sheet .demo-btn:has-text("skip ahead")');

  // 1) Host code only (location off): code at check-in waits, then locks at 10 min with the check-in points
  await fresh('#event-sticker-lab');
  await p.click('.ep-actions .btn.primary'); await p.waitForTimeout(400);
  await p.click('.ci-primer .btn.ghost'); await p.waitForTimeout(300);
  await p.click('.ci-code .linkish'); const c1 = (await p.textContent('.ci-code .peek strong')).trim();
  await p.fill('.ci-code input', c1); await p.click('.ci-code .btn.primary'); await quiet();
  await skip();
  ok(/^\+75 Points locked in!$/.test(await waitPop(/locked in!/)), 'host-code-only: locks at 10 min: ' + pops.join(' | '));

  // 2) Location path: code before 10 min → "added · locks in at 10 min"; then the real total locks in
  await fresh('#event-hoops-night');
  await p.click('.ep-actions .btn.primary'); await p.waitForTimeout(400);
  await p.click('.ci-primer .btn.primary'); await quiet();
  await p.fill('.code-box input', await peekCode()); await p.click('.code-box .btn.primary');
  const added = await waitPop(/added/);
  await p.waitForTimeout(400); await p.screenshot({ path: out + 'popup-added.png' });
  ok(/^\+25 added · locks in at 10 min$/.test(added), 'code before 10 min: ' + added);
  const box = await p.$eval('.burst-core', (el) => ({ bg: getComputedStyle(el).backgroundColor, num: parseFloat(getComputedStyle(el.querySelector('strong')).fontSize) }));
  ok(box.num <= 58 && /rgb\(\d+, \d+, \d+\)$/.test(box.bg), `popup is smaller (number ${box.num}px, was 84px) on a solid card (${box.bg})`);
  ok(await p.$eval('.burst', (el) => getComputedStyle(el).backgroundColor !== 'rgba(0, 0, 0, 0)'), 'light dim behind the popup');
  await quiet(); await skip();
  const lockPop = await waitPop(/locked in!/);
  await p.waitForTimeout(300); await p.screenshot({ path: out + 'popup-locked.png' });
  ok(/^\+75 Points locked in!$/.test(lockPop), 'lock-in shows the real total: ' + lockPop);
  ok(/Stay bonus/.test(await waitPop(/Stay bonus/)), 'the stay bonus popup follows (they take turns)');
  ok(!pops.some((t) => /saved/i.test(t)) && !/saved/i.test(await p.textContent('.ci-sheet')), 'nothing says "saved"');

  // 3) Location path, no code: locks by itself at 10 min; a code after that counts right away, one popup
  await fresh('#event-family-build');
  await p.click('.ep-actions .btn.primary'); await p.waitForTimeout(400);
  await p.click('.ci-primer .btn.primary'); await quiet();
  await skip();
  ok(/Points locked in!/.test(await waitPop(/locked in!/)), 'locks at 10 min with no host code: ' + pops.join(' | '));
  await quiet(); const n = pops.length;
  await p.fill('.code-box input', await peekCode()); await p.click('.code-box .btn.primary');
  await waitPop(/^\+25 locked in$/); await p.waitForTimeout(2500);
  ok(pops.length === n + 1 && pops[n] === '+25 locked in', 'code after 10 min: a single "+25 locked in": ' + pops.slice(n).join(' | '));
  console.log('errors:', errs); if (fails) console.log(fails + ' FAIL'); await b.close();
})();
