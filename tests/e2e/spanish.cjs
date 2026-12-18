// Español pass (owner, Dec 18 2026): every view at phone size in Spanish. For each screen it checks
//  - no English left (common English words, after taking out real names, event titles and brand names),
//  - nothing overflows the phone width or gets cut off, and no button/chip/tab wraps to more lines than in English,
// and it saves a screenshot (screenshots/es-*.png). Also: the Language setting, the phone-language start, the
// "Ver original" line, "aquí ahora", "Menos de 5" and the "¡Bienvenido de vuelta!" badge.
// Run: node tests/e2e/spanish.cjs [url]
const { chromium } = require('playwright');
const fs = require('fs');
const { phone } = require('./phone.cjs');
const URL = process.argv[2] || 'http://localhost:5173/';
const out = '/home/user/community-cool/screenshots/';
let fails = 0; const ok = (c, m) => { if (!c) fails++; console.log((c ? 'ok   ' : 'FAIL ') + m); };

// Names that stay as they are in Spanish (real places, schools, orgs, people, brands, event titles).
const src = (f) => fs.readFileSync('/home/user/community-cool/src/' + f, 'utf8');
const quoted = (s, key) => [...s.matchAll(new RegExp(key + String.raw`:\s*(['"])((?:\\.|(?!\1).)*)\1`, 'g'))].map((m) => m[2].replace(/\\'/g, "'"));
const names = [
  ...quoted(src('data/events.ts'), 'title'), ...quoted(src('data/places.ts'), 'name'), ...quoted(src('data/places.ts'), 'address'),
  ...quoted(src('data/hosts.ts'), 'name'), ...quoted(src('community/sun-prairie.ts'), 'name'), ...quoted(src('community/sun-prairie.ts'), 'short'),
  ...quoted(src('data/samplePending.ts'), 'title'),
  'Community Cool', 'Prairie Scoops', 'Google Maps', 'Waze', 'Sun Prairie', 'Coach Dana', 'Jordan', 'Mia', 'Cardinals', 'Wolves', 'SPASD',
  'Main St', 'Main Street', 'East High', 'West High', 'Open Gym', 'JV', '5K', 'OK', 'Demo', 'LEGO',
].filter((n) => n && n.length > 2).sort((a, b) => b.length - a.length);
const EN = /\b(the|you|your|you’re|you're|and|with|for|to|of|this|that|tap|see|get|points|going|here|now|check|checked|event|events|today|tonight|tomorrow|kids|parent|parents|approve|approved|prize|prizes|free|show|shows|left|more|next|only|new|back|close|save|edit|cancel|spots?|waiting|reminder|reminders|level|badge|badges|week|weeks|month|all|every|hours?|minutes?|done|yes|not|from|by|sample|live|join|turn|on|off)\b/i;

async function scan(p) {
  return p.evaluate(({ names, EN }) => {
    const re = new RegExp(EN.slice(1, EN.lastIndexOf('/')), 'i');
    const vis = (el) => { const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none'; };
    const english = new Set();
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n; (n = w.nextNode());) {
      const el = n.parentElement; if (!el || !vis(el) || el.closest('[lang="en"], script, style, .lang-pick')) continue;
      let s = n.textContent.replace(/\s+/g, ' ').trim(); if (!s) continue;
      for (const nm of names) s = s.split(nm).join(' ');
      s = s.replace(/check-in|check-out/gi, ' ');
      if (re.test(s)) english.add(n.textContent.replace(/\s+/g, ' ').trim().slice(0, 90));
    }
    for (const el of document.querySelectorAll('[aria-label], [alt], [placeholder]')) {
      if (!vis(el) || el.closest('[lang="en"]')) continue;
      for (const a of ['aria-label', 'alt', 'placeholder']) {
        let s = el.getAttribute(a); if (!s) continue; const raw = s;
        for (const nm of names) s = s.split(nm).join(' ');
        if (re.test(s.replace(/check-in|check-out/gi, ' '))) english.add(`[${a}] ${raw.slice(0, 80)}`);
      }
    }
    // overflow: wider than the phone, or text cut off inside a clipped box
    const wide = document.documentElement.scrollWidth > innerWidth + 1;
    const cut = [];
    for (const el of document.querySelectorAll('body *')) {
      if (!vis(el) || !el.textContent.trim() || el.children.length > 3 || el.closest('.sr-only')) continue;
      const cs = getComputedStyle(el);
      const clips = cs.overflowX === 'hidden' || cs.overflowX === 'clip' || cs.textOverflow === 'ellipsis';
      const boxy = /block|flex|grid/.test(cs.display) && el.clientWidth > 0 && cs.overflowX === 'visible';
      if (boxy && el.scrollWidth > el.clientWidth + 2 && !el.closest('.cover, .ev-cover, .now-img, .event-cover, svg, .leaflet-container, .now-rail, .chips, .sr-only'))
        cut.push('spills out of ' + el.className + ': ' + el.textContent.trim().slice(0, 50));
      if (clips && el.scrollWidth > el.clientWidth + 1 && !el.closest('.cover, .ev-cover, .now-img, .event-cover, svg, .leaflet-container')) cut.push(el.className + ': ' + el.textContent.trim().slice(0, 50));
    }
    return { english: [...english], wide, cut };
  }, { names, EN: String(EN) });
}
// Heights of buttons, chips and tabs, to compare English vs Spanish (a taller one wrapped onto more lines).
const sizes = (p) => p.evaluate(() => [...document.querySelectorAll('.tab, .chip, button:not([class*="prize"]), .btn, .ev-foot, .now-meta, .pts-chip, .viewing, .me-tab')]
  .map((el) => { const r = el.getBoundingClientRect(); return r.width ? [Math.round(r.height), el.textContent.trim().slice(0, 40)] : null; }));

(async () => {
  const b = await chromium.launch(); const errs = [];
  const page = async (lang, extra = {}) => {
    const p = await b.newPage({ ...phone(), ...extra });
    p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
    await p.goto(URL); await p.evaluate((l) => { localStorage.clear(); if (l) localStorage.setItem('cc-lang', l); }, lang); await p.reload(); await p.waitForTimeout(900);
    return p;
  };

  // 1) First open follows the phone's language; the setting saves and applies without a reload
  const pes = await page(null, { locale: 'es-MX' });
  ok(await pes.evaluate(() => document.documentElement.lang) === 'es', 'phone in Spanish → starts in Español');
  await pes.close();
  const pen = await page(null, { locale: 'en-US' });
  ok(await pen.evaluate(() => document.documentElement.lang) === 'en', 'phone in English → starts in English');
  await pen.click('.tab:nth-child(5)'); await pen.click('.me-tab:nth-child(3)'); await pen.waitForTimeout(200);
  const marker = await pen.evaluate(() => (window.__noReload = 1));
  await pen.click('.lang-pick button:has-text("Español")'); await pen.waitForTimeout(300);
  ok(await pen.evaluate(() => window.__noReload === 1 && localStorage.getItem('cc-lang') === 'es'), 'Me → Language → Español: saved on the device, no reload');
  ok(/Vista previa en español: aún no revisada por un hablante nativo\./.test(await pen.textContent('.lang-pick')), 'Spanish-only note under the setting');
  ok(!/Explore|Store/.test(await pen.textContent('.tabbar')), 'tabs switched to Spanish right away: ' + (await pen.textContent('.tabbar')));
  await pen.click('.lang-pick button:has-text("English")'); await pen.waitForTimeout(200);
  ok(!(await pen.$('.lang-note')), 'English: no note'); await pen.close();

  // 2) Every screen, English then Spanish
  const roles = { teen: 5, parent: 2, host: 3, approver: 2, sponsor: 2 };
  const screens = [];
  Object.entries(roles).forEach(([role, n], ri) => {
    for (let t = 1; t <= n; t++) screens.push({ name: `${role}-tab${t}`, go: async (p) => { await p.click('.viewing'); await p.click(`.role:nth-child(${ri + 1})`); await p.waitForTimeout(300); await p.click(`.tab:nth-child(${t})`); await p.waitForTimeout(500); } });
  });
  for (const m of [2, 3]) screens.push({ name: `teen-me${m}`, go: async (p) => { await p.click('.tab:nth-child(5)'); await p.click(`.me-tab:nth-child(${m})`); await p.waitForTimeout(400); } });
  screens.push({ name: 'event-live', go: async (p) => { await p.goto(URL + '#event-hoops-night'); await p.waitForTimeout(800); } });
  screens.push({ name: 'event-later', go: async (p) => { await p.goto(URL + '#event-art-night'); await p.waitForTimeout(800); } });
  screens.push({ name: 'event-parent', go: async (p) => { await p.click('.viewing'); await p.click('.role:nth-child(2)'); await p.goto(URL + '#event-story-craft'); await p.waitForTimeout(800); } });
  screens.push({ name: 'discover', go: async (p) => { await p.click('.discover-btn'); await p.waitForTimeout(700); } });
  screens.push({ name: 'bored', go: async (p) => { await p.click('.bored-btn'); await p.waitForTimeout(600); } });
  screens.push({ name: 'checkin', go: async (p) => { await p.goto(URL + '#event-hoops-night'); await p.waitForTimeout(700); await p.click('.ep-actions .btn.primary'); await p.waitForTimeout(400); if (await p.$('.ci-primer')) { await p.screenshot({ path: out + 'es-primer.png' }); await p.click('.ci-primer .btn.primary'); } await p.waitForSelector('.ci-sheet .stay', { timeout: 6000 }); await p.waitForTimeout(2600); } });
  screens.push({ name: 'going', go: async (p) => { await p.goto(URL + '#event-art-night'); await p.waitForTimeout(700); await p.click('.ep-actions .btn.primary'); await p.waitForTimeout(600); } });
  screens.push({ name: 'sponsor-alltime', go: async (p) => { await p.click('.viewing'); await p.click('.role:nth-child(5)'); await p.waitForTimeout(300); await p.click('.sp-all'); await p.waitForTimeout(500); } });
  screens.push({ name: 'roles', go: async (p) => { await p.click('.viewing'); await p.waitForTimeout(400); } });

  for (const s of screens) {
    let en = null;
    let enCut = new Set();
    try { const p = await page('en'); await s.go(p); en = await sizes(p); enCut = new Set((await scan(p)).cut.map((c) => c.split(':')[0])); await p.close(); } catch (e) { console.log('     (english run of ' + s.name + ' skipped: ' + e.message.split('\n')[0] + ')'); }
    const p = await page('es');
    try { await s.go(p); } catch (e) { ok(false, s.name + ': could not open (' + e.message.split('\n')[0] + ')'); await p.close(); continue; }
    const r = await scan(p); const es = await sizes(p);
    await p.screenshot({ path: out + 'es-' + s.name + '.png', fullPage: s.name.startsWith('event') || /tab1$|me\d/.test(s.name) });
    ok(r.english.length === 0, `${s.name}: no English left` + (r.english.length ? '\n       ' + r.english.join('\n       ') : ''));
    r.cut = r.cut.filter((c) => !enCut.has(c.split(':')[0])); // only what Spanish made worse
    ok(!r.wide && r.cut.length === 0, `${s.name}: nothing overflows or gets cut off` + (r.wide ? ' (page wider than phone)' : '') + (r.cut.length ? '\n       ' + r.cut.join('\n       ') : ''));
    if (en && en.length === es.length) {
      const wrapped = es.map((x, i) => (x && en[i] && x[0] > en[i][0] + 3 ? `${en[i][1]} → ${x[1]} (${en[i][0]}→${x[0]}px)` : null)).filter(Boolean);
      ok(wrapped.length === 0, `${s.name}: no button/chip/tab wraps more than in English` + (wrapped.length ? '\n       ' + wrapped.join('\n       ') : ''));
    }
    await p.close();
  }

  // 3) Spanish specifics
  const p = await page('es', { timezoneId: require('./phone.cjs').zoneForLocalHour(20) });
  await p.goto(URL + '#event-girls-bball'); await p.waitForTimeout(800);
  const body = await p.textContent('.ep-body');
  ok(/aquí ahora/.test(await p.textContent('.stats')), 'event page while live: "aquí ahora"');
  ok(/Traducido automáticamente · Ver original/.test(body) && /Ven a animar a los Cardinals/.test(body), 'Spanish description + "Traducido automáticamente · Ver original"');
  await p.click('.ep-tr button'); await p.waitForTimeout(200);
  ok(/Come cheer on the Cardinals/.test(await p.textContent('.ep-blurb')), '"Ver original" shows the English');
  ok(/(lunes|martes|miércoles|jueves|viernes|sábado|domingo) \d+ de [a-z]+/.test(body) && /p\.\s?m\./.test(body), 'dates and times in Spanish ("jueves 17 de diciembre", "p. m.")');
  // Welcome back badge in Spanish (demo helper, then a check-in)
  await p.goto(URL); await p.waitForTimeout(600);
  await p.click('.tab:nth-child(5)'); await p.click('.me-tab:nth-child(3)'); await p.waitForTimeout(300);
  await p.click('.demo-btn:has-text("3 semanas")'); await p.waitForTimeout(200);
  await p.goto(URL + '#event-girls-bball'); await p.waitForTimeout(700);
  await p.click('.ep-actions .btn.primary'); await p.waitForTimeout(400);
  if (await p.$('.ci-primer')) await p.click('.ci-primer .btn.primary');
  await p.waitForSelector('.ci-sheet .stay', { timeout: 6000 });
  ok(/¡Bienvenido de vuelta! Qué gusto verte\./.test(await p.textContent('.ci-sheet')), 'check-in: "¡Bienvenido de vuelta! Qué gusto verte."');
  ok(!/semana/.test(await p.textContent('.welcome-back')), 'never mentions the missed weeks');
  await p.screenshot({ path: out + 'es-welcome-back.png' });
  await p.click('.ci-sheet .demo-btn:has-text("adelantar")'); // points lock in → the badge is earned
  await p.waitForSelector('.badge-pop:has-text("Bienvenido")', { timeout: 15000 }).catch(() => {});
  ok(/¡Bienvenido de vuelta!/.test((await p.$('.badge-pop')) ? await p.textContent('.badge-pop') : ''), 'badge pop: "¡Bienvenido de vuelta!"');
  await p.close();

  console.log('errors:', errs); if (fails) console.log(fails + ' FAIL'); await b.close(); process.exit(fails ? 1 : 0);
})();
