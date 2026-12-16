// Draws the app icon, favicon and link-preview image from one design (see "Brand" in CLAUDE.md).
// Run: node scripts/make-icons.cjs   (writes into public/)
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const pub = path.join(__dirname, '..', 'public');

const PURPLE = '#8b5cff', PINK = '#ff3d8b', LIME = '#c6ff3d', INK = '#0b0b12';
const PIN = 'M50 13C34.5 13 23 24.8 23 40.2C23 58.5 50 86 50 86S77 58.5 77 40.2C77 24.8 65.5 13 50 13Z';
const BOLT = 'M54.5 22.5L38.5 46.5H49L45 64L62.5 37.5H52Z';
// scale: size of the pin inside the tile (1 = the reference geometry, about 73% of the tile height)
const icon = (scale = 1) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${PURPLE}"/><stop offset="1" stop-color="${PINK}"/></linearGradient></defs>
<rect width="100" height="100" fill="url(#g)"/>
<g transform="translate(50 49.5) scale(${scale}) translate(-50 -49.5)">
<path d="${PIN}" fill="${LIME}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
<path d="${BOLT}" fill="${INK}" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/>
</g></svg>`;

const font = fs.readFileSync(require.resolve('@fontsource-variable/archivo/files/archivo-latin-wght-normal.woff2')).toString('base64');
const og = `<html><head><style>
@font-face { font-family: A; src: url(data:font/woff2;base64,${font}) format('woff2'); font-weight: 100 900; }
html, body { margin: 0; width: 1200px; height: 630px; background: ${INK}; font-family: A, sans-serif; }
.wrap { display: flex; align-items: center; gap: 56px; height: 100%; padding: 0 80px; box-sizing: border-box; }
.ic { width: 280px; height: 280px; border-radius: 62px; overflow: hidden; flex: none; }
.ic svg { width: 100%; height: 100%; display: block; }
h1 { margin: 0; font-size: 104px; font-weight: 800; letter-spacing: -0.02em; line-height: 1; color: #fff; font-stretch: 108%; }
h1 span { color: ${LIME}; }
p { margin: 28px 0 0; font-size: 40px; white-space: nowrap; font-weight: 500; color: #a9a9b8; }
</style></head><body><div class="wrap"><div class="ic">${icon()}</div>
<div><h1>Community<br><span>Cool</span></h1><p>Find events. Check in. Earn prizes.</p></div></div></body></html>`;

(async () => {
  // Browser tabs show it at 16-32 px: a slightly bigger pin there keeps the bolt readable.
  fs.writeFileSync(path.join(pub, 'favicon.svg'), icon(1.2).replace(/\n/g, ''));
  const b = await chromium.launch();
  const shot = async (html, w, h, file) => {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    await p.setContent(html.startsWith('<svg') ? `<html><body style="margin:0">${html.replace('<svg ', `<svg width="${w}" height="${h}" `)}</body></html>` : html);
    await p.waitForTimeout(200);
    await p.screenshot({ path: path.join(pub, file), omitBackground: false });
    await p.close();
  };
  await shot(icon(), 180, 180, 'apple-touch-icon.png');
  await shot(icon(), 192, 192, 'icon-192.png');
  await shot(icon(), 512, 512, 'icon-512.png');
  await shot(icon(0.78), 512, 512, 'icon-maskable-512.png'); // pin well inside the middle 80% safe zone
  await shot(og, 1200, 630, 'og-image.png');
  await b.close();
  console.log('icons written to public/');
})();
