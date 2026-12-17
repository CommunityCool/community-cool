// Branding pass (owner, Dec 2026): opening pop, header gap, side-panel wordmark, icons, link preview.
// Run: node tests/e2e/brand.cjs [url]
const { chromium } = require('playwright');
const fs = require('fs');
const { phone } = require('./phone.cjs');
const URL = process.argv[2] || 'http://localhost:5173/';
const out = '/home/user/community-cool/screenshots/';
let fails = 0; const ok = (c, m) => { if (!c) fails++; console.log((c ? 'ok   ' : 'FAIL ') + m); };
(async () => {
  const b = await chromium.launch(); const errs = [];
  const watch = (p) => { p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); }); };
  // iPhone 15 Pro size (Dynamic Island): 393 x 852, 59px top inset
  const island = (extra = {}) => ({ ...phone(), viewport: { width: 393, height: 852 }, screen: { width: 393, height: 852 }, ...extra });
  const open = async (ctxOpts, { standalone = false } = {}) => {
    const ctx = await b.newContext(ctxOpts); const p = await ctx.newPage(); watch(p);
    const cdp = await ctx.newCDPSession(p);
    await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: { top: 59, bottom: 34, left: 0, right: 0 } }).catch(() => {});
    await p.addInitScript((sa) => { localStorage.setItem('cc-splash', 'on'); if (sa) Object.defineProperty(navigator, 'standalone', { get: () => true }); }, standalone);
    return [ctx, p];
  };
  // where the icon sits at the very start of the animation (seeks to 0, measures, then lets it play on)
  const center = (p) => p.evaluate(() => { const s = document.querySelector('#splash svg'); if (!s) return null;
    const an = document.getAnimations(); const t = an.map((a) => a.currentTime); an.forEach((a) => { a.pause(); a.currentTime = 0; });
    const r = s.getBoundingClientRect(); an.forEach((a, i) => { a.currentTime = t[i]; a.play(); });
    return { dx: r.left + r.width / 2 - innerWidth / 2, dy: r.top + r.height / 2 - innerHeight / 2, w: r.width }; });

  // 1) Opening pop: centered, grows from the center, gone in under 1 s, app loaded behind it
  for (const [label, standalone] of [['Safari', false], ['Home Screen app', true]]) {
    const [ctx, p] = await open(island(), { standalone });
    const t0 = Date.now(); await p.goto(URL, { waitUntil: 'commit' });
    await p.waitForSelector('#splash:not([hidden])', { timeout: 3000 });
    const c0 = await center(p);
    if (!standalone) await p.screenshot({ path: out + 'brand-splash.png', timeout: 5000 }).catch(() => console.log('(splash screenshot skipped)'));
    ok(c0 && Math.abs(c0.dx) <= 0.5 && Math.abs(c0.dy) <= 0.5 && Math.round(c0.w) === 96, `${label}: icon is 96px and exactly centered (${JSON.stringify(c0)})`);
    const c1 = await p.evaluate(() => { document.getAnimations().forEach((a) => { a.pause(); a.currentTime = 1100; }); const r = document.querySelector('#splash svg').getBoundingClientRect();
      const v = { dx: r.left + r.width / 2 - innerWidth / 2, dy: r.top + r.height / 2 - innerHeight / 2, w: Math.round(r.width) }; document.getAnimations().forEach((a) => a.play()); return v; });
    ok(Math.abs(c1.dx) <= 0.5 && Math.abs(c1.dy) <= 0.5 && c1.w > 96, `${label}: zoom grows from the center (${JSON.stringify(c1)})`);
    await p.waitForSelector('#splash', { state: 'detached', timeout: 2000 });
    const took = Date.now() - t0;
    ok(took < 2100, `${label}: gone in ${took} ms (animation 1300 ms + page start)`);
    ok(!!(await p.$('.topbar .logo')), `${label}: Explore is showing underneath`);
    await p.reload(); await p.waitForTimeout(150);
    ok(!(await p.$('#splash:not([hidden])')), `${label}: not shown again in the same session (reload)`);
    // tabs / roles never reload the page, so no splash: check it stays gone
    await p.click('.tabbar button:nth-child(2)').catch(() => {}); await p.waitForTimeout(200);
    ok(!(await p.$('#splash')), `${label}: no pop when switching tabs`);
    await ctx.close();
  }
  // 2) Timing: hold, dip to 85%, zoom to 15x while fading
  {
    const [ctx, p] = await open(island());
    await p.goto(URL, { waitUntil: 'commit' }); await p.waitForSelector('#splash:not([hidden])');
    const frames = await p.evaluate(() => { const s = document.querySelector('#splash svg'); const a = s.getAnimations()[0]; const o = document.getElementById('splash').getAnimations()[0];
      const at = (t) => { a.pause(); o.pause(); a.currentTime = t; o.currentTime = t; const m = new DOMMatrix(getComputedStyle(s).transform); return [Math.round(m.a * 100) / 100, Math.round(getComputedStyle(document.getElementById('splash')).opacity * 100) / 100]; };
      return { d: a.effect.getTiming().duration, f: [0, 800, 950, 1300].map(at) }; });
    ok(frames.d === 1300 && JSON.stringify(frames.f) === '[[1,1],[1,1],[0.85,1],[15,0]]', 'hold 800 ms → 85% at 950 ms → 15x and faded at 1300 ms: ' + JSON.stringify(frames));
    await ctx.close();
  }
  // 3) Tap to skip
  {
    const [ctx, p] = await open(island());
    await p.goto(URL, { waitUntil: 'commit' }); await p.waitForSelector('#splash:not([hidden])');
    await p.mouse.down(); await p.mouse.up(); const t = Date.now();
    await p.waitForSelector('#splash', { state: 'detached', timeout: 1000 });
    ok(Date.now() - t < 400, 'a tap skips it (' + (Date.now() - t) + ' ms)');
    await ctx.close();
  }
  // 4) Reduce Motion: no pop, a quick fade
  {
    const [ctx, p] = await open(island({ reducedMotion: 'reduce' }));
    await p.goto(URL, { waitUntil: 'commit' }); await p.waitForSelector('#splash:not([hidden])');
    const r = await p.evaluate(() => { const s = document.querySelector('#splash svg'); const a = s.getAnimations()[0]; return { name: a.animationName, d: a.effect.getTiming().duration }; });
    ok(r.name === 'splash-fade' && r.d === 150, 'Reduce Motion: 150 ms fade, no pop: ' + JSON.stringify(r));
    await ctx.close();
  }
  // 5) Computer view: no pop; side panel "Cool" is solid lime
  {
    const [ctx, p] = await open({ viewport: { width: 1280, height: 800 } });
    await p.goto(URL); await p.waitForTimeout(800);
    ok(!(await p.$('#splash')), 'computer view: no opening pop');
    const c = await p.$eval('.dn-title .accent', (el) => { const s = getComputedStyle(el); return [s.color, s.backgroundImage]; });
    ok(c[0] === 'rgb(198, 255, 61)' && c[1] === 'none', 'side panel "Cool" is solid lime: ' + c.join(' / '));
    const h = await p.$eval('.topbar .accent', (el) => getComputedStyle(el).color);
    ok(h === c[0], 'same lime as the header');
    await p.screenshot({ path: out + 'brand-desk.png' });
    await ctx.close();
  }
  // 6) Header: at least 8px between "Cool" and the points pill (375 and 390 wide, 200 and 1,200 points), same height
  for (const [w, pts] of [[375, 1200], [375, 200], [390, 1200], [390, 200]]) {
    const ctx = await b.newContext({ ...phone(), viewport: { width: w, height: 812 } }); const p = await ctx.newPage(); watch(p);
    await p.goto(URL); await p.waitForTimeout(500);
    await p.evaluate((pts) => { const k = Object.keys(localStorage).find((k) => /demo/i.test(k)); const s = JSON.parse(localStorage[k]); s.walletPoints = pts; localStorage[k] = JSON.stringify(s); }, pts);
    await p.reload(); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(400);
    const r = await p.evaluate(() => { const a = document.querySelector('.logo .accent').getBoundingClientRect(); const c = document.querySelector('.pts-chip').getBoundingClientRect();
      return { gap: Math.round((c.left - a.right) * 10) / 10, h: Math.round(document.querySelector('.topbar').getBoundingClientRect().height), text: document.querySelector('.pts-chip').textContent.trim() }; });
    ok(r.gap >= 8 && r.h === 62, `header ${w}px, ${r.text} pts: gap ${r.gap}px, height ${r.h}px`);
    if (w === 375 && pts === 1200) await p.screenshot({ path: out + 'brand-header-375.png', clip: { x: 0, y: 0, width: 375, height: 90 } });
    await ctx.close();
  }
  // 7) Link preview + icons
  {
    const ctx = await b.newContext(); const p = await ctx.newPage(); watch(p);
    await p.goto(URL); 
    const m = await p.evaluate(() => Object.fromEntries([...document.querySelectorAll('meta[property^="og:"], meta[name^="twitter:"], meta[name="description"]')].map((x) => [x.getAttribute('property') || x.name, x.content])));
    ok(m['og:title'] === 'Community Cool' && m['og:description'] === 'Find events. Check in. Earn prizes.' && m['og:url'] === 'https://communitycool.github.io/community-cool/'
      && m['og:image'] === 'https://communitycool.github.io/community-cool/og-image.png' && m['og:type'] === 'website' && m['twitter:card'] === 'summary_large_image' && /Sample data only/.test(m.description), 'link preview tags (and the old description) are there');
    const man = await (await p.request.get(URL + 'manifest.webmanifest')).json();
    ok(man.name === 'Community Cool (demo)' && man.short_name === 'Community Cool' && man.icons.length === 3, 'manifest names kept, points at the icons');
    for (const f of ['apple-touch-icon.png', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'og-image.png']) {
      const buf = fs.readFileSync('/home/user/community-cool/public/' + f);
      const w = buf.readUInt32BE(16), h = buf.readUInt32BE(20), colorType = buf[25]; // PNG header: 2 = RGB, no alpha
      const want = { 'apple-touch-icon.png': [180, 180], 'icon-192.png': [192, 192], 'og-image.png': [1200, 630] }[f] || [512, 512];
      ok(w === want[0] && h === want[1] && colorType === 2, `${f}: ${w}x${h}, no transparency`);
    }
    await ctx.close();
  }
  console.log('errors:', errs); if (fails) console.log(fails + ' FAIL'); await b.close();
})();
