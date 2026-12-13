// Targeted behaviour tests. Usage: node scripts/qa2.mjs [baseUrl]
import { chromium } from 'playwright-core';
import fs from 'node:fs';
const base = process.argv[2] || 'http://127.0.0.1:5173/';
const out = '/tmp/claude-0/qa2'; fs.mkdirSync(out, { recursive: true });
const GL = ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
const launch = (args = GL) => chromium.launch({ executablePath: '/usr/bin/google-chrome', args });
const watch = (page) => { const o = { errs: [], reqs: [] }; page.on('console', (m) => m.type() === 'error' && o.errs.push(m.text())); page.on('pageerror', (e) => o.errs.push('pageerror: ' + e.message)); page.on('request', (r) => o.reqs.push(r.url())); return o; };
const idle = (page) => page.waitForFunction(() => !document.documentElement.classList.contains('is-loading'), null, { timeout: 15000 });
const R = {};

/* A. Desktop: particles, cursor, anchors, skip */
{
  const b = await launch();
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage(); const w = watch(page);
  await page.goto(base + '?fx=full'); await idle(page);
  await page.waitForFunction(() => document.querySelector('.hero-symbol.is-live'), null, { timeout: 15000 }).catch(() => w.errs.push('symbol never went live'));
  await page.waitForTimeout(1200);
  const box = await page.locator('.hero-symbol').boundingBox();
  const clip = { x: box.x, y: box.y, width: box.width, height: box.height };
  await page.mouse.move(120, 700); await page.waitForTimeout(800);
  await page.screenshot({ path: `${out}/p-base.png`, clip });
  const cx = box.x + box.width / 2 - 110, cy = box.y + box.height / 2;      // over the "A"
  await page.mouse.move(cx - 150, cy, { steps: 5 });
  await page.mouse.move(cx, cy, { steps: 14 }); await page.waitForTimeout(900);
  await page.screenshot({ path: `${out}/p-hover.png`, clip });
  await page.mouse.move(120, 700, { steps: 10 }); await page.waitForTimeout(2600);
  await page.screenshot({ path: `${out}/p-after.png`, clip });
  R.particles = { mouseInClip: [Math.round(cx - box.x), Math.round(cy - box.y)], mode: await page.evaluate(() => document.querySelector('.hero-symbol').dataset.mode), drawCount: await page.evaluate(() => window.__particles && window.__particles.count),
    threeChunkRequested: w.reqs.some((u) => /particles/.test(u)) };
  // frame cost with the cursor moving across the symbol (software GL: not representative of a GPU)
  await page.mouse.move(cx - 200, cy);
  R.particles.frameMs = await page.evaluate(async (c) => { const t = []; let last = performance.now(); let n = 0;
    return await new Promise((res) => { const f = (now) => { t.push(now - last); last = now; n++; if (n % 3 === 0) {} if (n < 150) requestAnimationFrame(f); else { t.shift(); t.sort((a, b) => a - b); res({ avg: +(t.reduce((a, b) => a + b, 0) / t.length).toFixed(1), p95: +t[Math.floor(t.length * 0.95)].toFixed(1) }); } }; requestAnimationFrame(f); }); }, 0);
  // cursor
  await page.mouse.move(700, 300); await page.waitForTimeout(250);
  const c1 = await page.evaluate(() => ({ has: document.documentElement.classList.contains('has-cursor'), on: document.querySelector('.cursor').classList.contains('is-on') }));
  await page.hover('.hero .btn-solid'); await page.waitForTimeout(350);
  const c2 = await page.evaluate(() => document.querySelector('.cursor').classList.contains('is-hover'));
  const dotSize = await page.evaluate(() => getComputedStyle(document.querySelector('.cursor-dot')).width);
  R.cursor = { afterMove: c1, hoverButton: c2, dotWidthOnHover: dotSize };
  // anchors + focus
  const anchors = {};
  for (const id of ['work', 'expertise', 'process', 'about', 'contact']) {
    await page.click(`.nav-links a[href="#${id}"], .nav-cta[href="#${id}"]`); await page.waitForTimeout(2600);
    anchors[id] = await page.evaluate((i) => Math.round(document.getElementById(i).getBoundingClientRect().top), id);
  }
  R.anchors = anchors; R.desktopErrs = w.errs;
  await b.close();
}

/* B. Preloader: natural length, skip button */
{
  const b = await launch();
  for (const mode of ['natural', 'skip']) {
    const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } }); const page = await ctx.newPage();
    await page.addInitScript(() => { const t0 = performance.now(); window.__ready = 0; new MutationObserver(() => { if (!window.__ready && !document.documentElement.classList.contains('is-loading') && document.documentElement.classList.contains('js')) window.__ready = performance.now(); }).observe(document, { subtree: true, attributes: true, attributeFilter: ['class'] }); });
    await page.goto(base + '?fx=static', { waitUntil: 'domcontentloaded' });
    if (mode === 'skip') { await page.waitForSelector('.pl-skip', { state: 'visible' }); await page.waitForTimeout(120); await page.click('.pl-skip'); }
    await idle(page); await page.waitForTimeout(300);
    R['preloader_' + mode] = { readyMs: Math.round(await page.evaluate(() => window.__ready)), preloaderDisplay: await page.evaluate(() => getComputedStyle(document.getElementById('preloader')).display), heroTitleVisible: await page.evaluate(() => { const r = document.querySelector('.hero-title').getBoundingClientRect(); return r.width > 0 && getComputedStyle(document.querySelector('.hero-title .line-in')).transform === 'none'; }) };
    await ctx.close();
  }
  await b.close();
}

/* C. Mobile: menu, no GPU chunk, cursor hidden */
{
  const b = await launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const page = await ctx.newPage(); const w = watch(page);
  await page.goto(base + '?fx=full'); await idle(page); await page.waitForTimeout(2500);
  await page.tap('.menu-toggle'); await page.waitForTimeout(400);
  const open = await page.evaluate(() => ({ expanded: document.querySelector('.menu-toggle').getAttribute('aria-expanded'), hidden: document.getElementById('menu').hidden, focus: document.activeElement.textContent.trim() }));
  await page.screenshot({ path: `${out}/mobile-menu.png` });
  await page.keyboard.press('Escape'); await page.waitForTimeout(300);
  const closed = await page.evaluate(() => ({ hidden: document.getElementById('menu').hidden, focusIsToggle: document.activeElement.classList.contains('menu-toggle') }));
  await page.tap('.menu-toggle'); await page.tap('#menu a[href="#work"]'); await page.waitForTimeout(2600);
  const nav = await page.evaluate(() => ({ workTop: Math.round(document.getElementById('work').getBoundingClientRect().top), menuHidden: document.getElementById('menu').hidden, locked: document.documentElement.classList.contains('menu-lock') }));
  R.mobile = { open, closed, nav, symbolMode: await page.evaluate(() => document.querySelector('.hero-symbol').dataset.mode), threeChunkRequested: w.reqs.some((u) => /particles|three/.test(u)), cursorDisplay: await page.evaluate(() => getComputedStyle(document.querySelector('.cursor')).display), errs: w.errs };
  await b.close();
}

/* D. Reduced motion */
{
  const b = await launch();
  for (const [n, vp] of [['desktop', { width: 1440, height: 900 }], ['mobile', { width: 390, height: 844 }]]) {
    const ctx = await b.newContext({ viewport: vp, reducedMotion: 'reduce' }); const page = await ctx.newPage(); const w = watch(page);
    await page.goto(base + '?fx=full'); await page.waitForTimeout(2500);
    R['reduced_' + n] = await page.evaluate(() => ({ loading: document.documentElement.classList.contains('is-loading'), preloader: getComputedStyle(document.getElementById('preloader')).display, pinSpacers: document.querySelectorAll('.pin-spacer').length, lenis: document.documentElement.classList.contains('lenis'), mode: document.querySelector('.hero-symbol').dataset.mode, vizDrawn: [...document.querySelectorAll('.viz .d')].every((e) => parseFloat(getComputedStyle(e).strokeDashoffset) < 0.01), ringsDrawn: [...document.querySelectorAll('.sc-frame .ring')].every((e) => parseFloat(getComputedStyle(e).strokeDashoffset) < 0.01), scW: document.documentElement.scrollWidth - innerWidth, cursorStarted: document.documentElement.classList.contains('has-cursor') }));
    R['reduced_' + n].threeChunkRequested = w.reqs.some((u) => /particles/.test(u)); R['reduced_' + n].errs = w.errs;
    if (n === 'desktop') await page.screenshot({ path: `${out}/reduced-desktop.png` });
    await ctx.close();
  }
  await b.close();
}

/* E. WebGL unavailable (desktop, forced full) */
{
  const b = await launch(['--no-sandbox', '--disable-3d-apis', '--disable-gpu', '--disable-webgl', '--disable-webgl2']);
  const page = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage(); const w = watch(page);
  await page.goto(base + '?fx=full'); await idle(page); await page.waitForTimeout(3500);
  R.noWebGL = await page.evaluate(() => ({ mode: document.querySelector('.hero-symbol').dataset.mode, live: document.querySelector('.hero-symbol').classList.contains('is-live'), staticOpacity: getComputedStyle(document.getElementById('symbol-static')).opacity }));
  R.noWebGL.errs = w.errs; await page.screenshot({ path: `${out}/nowebgl-hero.png` }); await b.close();
}

/* F. JavaScript disabled, and app script blocked */
{
  const b = await launch();
  let ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, javaScriptEnabled: false });
  let page = await ctx.newPage(); await page.goto(base);
  R.noJS = await page.evaluate ? null : null;
  R.noJS = { text: (await page.locator('.noscript-content').innerText().catch(() => 'MISSING')).slice(0, 400), ragLink: await page.locator('.noscript-content a[href*="RAG-pipeline"]').count(), heroVisible: await page.locator('.hero-title').isVisible() };
  await page.screenshot({ path: `${out}/nojs.png` }); await ctx.close();
  ctx = await b.newContext({ viewport: { width: 1440, height: 900 } }); page = await ctx.newPage();
  await page.route(/\/src\/main\.js|\/assets\/index-.*\.js/, (r) => r.abort());
  await page.goto(base); await page.waitForTimeout(4600);
  R.appScriptBlocked = await page.evaluate(() => ({ loading: document.documentElement.classList.contains('is-loading'), preloader: getComputedStyle(document.getElementById('preloader')).display, heroVisible: document.querySelector('.hero-title').getBoundingClientRect().width > 0 }));
  await page.screenshot({ path: `${out}/script-blocked.png` }); await b.close();
}

/* G. Adaptive fallback: default mode (no ?fx), software-rendered GL */
{
  const b = await launch();
  const page = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage(); const w = []; page.on('console', (m) => w.push(m.type() + ': ' + m.text()));
  await page.goto(base); await idle(page); await page.waitForTimeout(9000);
  R.adaptive = { mode: await page.evaluate(() => document.querySelector('.hero-symbol').dataset.mode), logs: w.filter((x) => /Particle|error/i.test(x)) };
  await b.close();
}
console.log(JSON.stringify(R, null, 1));
