// The top header is solid on every tab for all five roles: after scrolling, nothing shows through it
// (owner, Dec 2026). Run: node tests/e2e/header.cjs [url]
const { chromium } = require('playwright');
const { phone } = require('./phone.cjs');
const URL = process.argv[2] || 'http://localhost:5173/';
const tabs = {
  Teen: ['Explore', 'Map', 'Check in', 'Store', 'Me'], Parent: ['My kids', 'Events'],
  Host: ['My events', 'Submit', 'Live code'], Approver: ['To approve', 'Safety'], Sponsor: ['Stats', 'My shop'],
};
let fails = 0; const ok = (c, m) => { if (!c) fails++; console.log((c ? 'ok   ' : 'FAIL ') + m); };
(async () => {
  const b = await chromium.launch(); const p = await b.newPage(phone()); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(URL); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(1200);
  const h0 = await p.$eval('.topbar-wrap', h => h.getBoundingClientRect().height);
  for (const [role, list] of Object.entries(tabs)) {
    await p.evaluate(() => scrollTo(0, 0));
    await p.click('.viewing'); await p.click(`.role:has-text("${role}")`); await p.waitForTimeout(300);
    for (const t of list) {
      await p.click(`.tab:has-text("${t}")`); await p.waitForTimeout(350);
      await p.evaluate(() => scrollTo(0, 400)); await p.waitForTimeout(250);
      const r = await p.evaluate(() => {
        const h = document.querySelector('.topbar-wrap'); const box = h.getBoundingClientRect(); const cs = getComputedStyle(h);
        let leaks = 0; // any point inside the header that isn't the header (or a menu on top of it)
        for (let x = 4; x < innerWidth; x += 24) for (let y = 2; y < box.bottom - 1; y += 8) {
          const el = document.elementFromPoint(x, y); if (el && !h.contains(el)) leaks++;
        }
        return { leaks, bg: cs.backgroundColor, height: box.height, scrolled: scrollY };
      });
      ok(r.leaks === 0 && /rgb\(\d+, \d+, \d+\)$/.test(r.bg) && Math.abs(r.height - h0) < 1,
        `${role} → ${t}: header solid (${r.bg}), height ${r.height}, scrolled ${r.scrolled}, leaks ${r.leaks}`);
      if ((role === 'Teen' && t === 'Explore') || (role === 'Host' && t === 'Submit'))
        await p.screenshot({ path: '/home/user/community-cool/screenshots/header-' + role.toLowerCase() + '-' + t.toLowerCase().replace(/ /g, '-') + '.png' });
    }
  }
  console.log('errors:', errs); if (fails) console.log(fails + ' FAIL'); await b.close();
})();
