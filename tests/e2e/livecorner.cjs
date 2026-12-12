// The LIVE badge's corner stays clear of words on every cover (owner, Dec 2026). Every event × every
// "Pick a look" option is drawn at Happening now card size with the real LIVE badge on top; no text may sit
// under the badge or its padding. Run: node tests/e2e/livecorner.cjs [url] [--shot file.png]
const { chromium } = require('playwright');
const { phone } = require('./phone.cjs');
const URL = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : 'http://localhost:5173/';
const shot = process.argv.includes('--shot') ? process.argv[process.argv.indexOf('--shot') + 1] : null;
let fails = 0; const ok = (c, m) => { if (!c) fails++; console.log((c ? 'ok   ' : 'FAIL ') + m); };
(async () => {
  const b = await chromium.launch(); const p = await b.newPage(phone()); const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.goto(URL); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(1500);
  const res = await p.evaluate(async () => {
    const card = document.querySelector('.now-card .now-img'); const w = card.getBoundingClientRect().width;
    const tag = card.querySelector('.live-tag');
    const box = document.createElement('div');
    box.style.cssText = 'position:fixed;inset:0;z-index:9999;background:#000;overflow:auto;display:grid;grid-template-columns:repeat(3,' + w + 'px);gap:6px;padding:6px';
    document.body.appendChild(box);
    const seen = new Set(); const out = [];
    document.querySelectorAll('.ev-thumb .cover, .now-card .cover').forEach((c) => {
      const style = [...c.classList].find((x) => x.startsWith('cv-'));
      const key = c.parentElement.closest('[class]').textContent.slice(0, 0) + c.innerHTML.length + style + c.textContent;
      if (seen.has(key)) return; seen.add(key);
      for (const v of [0, 1, 2]) {
        const holder = document.createElement('div'); holder.className = 'now-img'; holder.style.width = w + 'px'; holder.style.height = card.getBoundingClientRect().height + 'px';
        const cl = c.cloneNode(true); cl.classList.remove('v0', 'v1', 'v2'); cl.classList.add('v' + v);
        holder.appendChild(cl); holder.appendChild(tag.cloneNode(true)); box.appendChild(holder);
        out.push({ holder, name: style + ' v' + v + ' ' + c.textContent.slice(0, 24) });
      }
    });
    await new Promise((r) => setTimeout(r, 300));
    const PAD = 4;
    return out.map(({ holder, name }) => {
      const t = holder.querySelector('.live-tag').getBoundingClientRect();
      const zone = { l: t.left - PAD, r: t.right + PAD, t: t.top - PAD, b: t.bottom + PAD };
      const hits = [];
      const walker = document.createTreeWalker(holder.querySelector('.cover'), NodeFilter.SHOW_TEXT);
      for (let n = walker.nextNode(); n; n = walker.nextNode()) {
        if (!n.textContent.trim()) continue;
        const el = n.parentElement; if (el.closest('.cv-mini, .cv-badge-wrap')) continue;
        const cs = getComputedStyle(el); if (cs.display === 'none' || cs.visibility === 'hidden') continue;
        const r = document.createRange(); r.selectNodeContents(n);
        const fs = parseFloat(cs.fontSize);
        // the letters themselves (about cap height around the line's middle), not the empty line-box space
        for (const q of r.getClientRects()) { const mid = (q.top + q.bottom) / 2, top = mid - 0.4 * fs, bot = mid + 0.4 * fs;
          if (q.width > 0 && q.left < zone.r && q.right > zone.l && top < zone.b && bot > zone.t) hits.push(n.textContent.trim().slice(0, 30)); }
      }
      return { name, hits: [...new Set(hits)] };
    });
  });
  if (shot) await p.screenshot({ path: shot, fullPage: false });
  for (const r of res) ok(r.hits.length === 0, r.name + (r.hits.length ? '  ← under LIVE: ' + r.hits.join(' / ') : ''));
  console.log(res.length, 'covers checked'); console.log('errors:', errs); if (fails) console.log(fails + ' FAIL'); await b.close();
})();
