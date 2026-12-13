// Headless QA across five viewports. Usage: node scripts/qa.mjs [url] [outdir]
import { chromium } from 'playwright-core';
import fs from 'node:fs';

const base = process.argv[2] || 'http://127.0.0.1:5173/';
const out = process.argv[3] || '/tmp/claude-0/qa';
fs.mkdirSync(out, { recursive: true });
const VPS = [
  ['1440x900', { width: 1440, height: 900 }, false],
  ['1366x768', { width: 1366, height: 768 }, false],
  ['768x1024', { width: 768, height: 1024 }, true],
  ['390x844', { width: 390, height: 844 }, true],
  ['360x800', { width: 360, height: 800 }, true],
];
const browser = await chromium.launch({
  executablePath: '/usr/bin/google-chrome',
  args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});
const INIT = () => {
  window.__m = { cls: 0, lcp: 0, fcp: 0, longTasks: 0, longMs: 0, ready: 0 };
  try {
    new PerformanceObserver((l) => l.getEntries().forEach((e) => { if (!e.hadRecentInput) window.__m.cls += e.value; })).observe({ type: 'layout-shift', buffered: true });
    new PerformanceObserver((l) => l.getEntries().forEach((e) => { window.__m.lcp = e.startTime; })).observe({ type: 'largest-contentful-paint', buffered: true });
    new PerformanceObserver((l) => l.getEntries().forEach((e) => { if (e.name === 'first-contentful-paint') window.__m.fcp = e.startTime; })).observe({ type: 'paint', buffered: true });
    new PerformanceObserver((l) => l.getEntries().forEach((e) => { window.__m.longTasks++; window.__m.longMs += e.duration; })).observe({ type: 'longtask', buffered: true });
  } catch (e) {}
  new MutationObserver(() => { if (!window.__m.ready && !document.documentElement.classList.contains('is-loading') && document.documentElement.classList.contains('js')) window.__m.ready = performance.now(); }).observe(document, { subtree: true, attributes: true, attributeFilter: ['class'] });
};

const results = {};
for (const [name, vp, touch] of VPS) {
  const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 1, hasTouch: touch, isMobile: touch && vp.width < 700 });
  const page = await ctx.newPage();
  await page.addInitScript(INIT);
  const errors = [], failed = [], infos = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); if (m.type() === 'info') infos.push(m.text()); });
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  page.on('requestfailed', (r) => failed.push(r.url()));
  page.on('response', (r) => { if (r.status() >= 400) failed.push(r.status() + ' ' + r.url()); });
  await page.goto(base, { waitUntil: 'load' });
  await page.waitForFunction(() => !document.documentElement.classList.contains('is-loading'), null, { timeout: 15000 }).catch(() => errors.push('preloader never finished'));
  await page.waitForTimeout(2500);
  await page.screenshot({ path: `${out}/${name}-hero.png` });

  const info = await page.evaluate(() => {
    const fams = new Set();
    document.querySelectorAll('body *').forEach((e) => { if (e.closest('svg')) return; if (e.textContent.trim() && e.children.length === 0) fams.add(getComputedStyle(e).fontFamily.split(',')[0].replace(/["']/g, '')); });
    const clipped = [...document.querySelectorAll('h1,h2,h3,.p-title')].filter((e) => e.scrollWidth > e.clientWidth + 1).map((e) => e.textContent.trim().slice(0, 30));
    const tiny = [...document.querySelectorAll('body *')].filter((e) => e.children.length === 0 && e.textContent.trim() && !e.closest('svg') && parseFloat(getComputedStyle(e).fontSize) < 11).map((e) => e.textContent.trim().slice(0, 20));
    return {
      scrollW: document.documentElement.scrollWidth, innerW: innerWidth, docH: document.documentElement.scrollHeight,
      fontFamilies: [...fams], symbolMode: document.querySelector('.hero-symbol')?.dataset.mode, clipped, tiny: tiny.slice(0, 5),
      metrics: window.__m,
      projects: [...document.querySelectorAll('.project')].map((p) => [p.querySelector('.p-name').textContent, p.querySelector('.status').textContent.trim(), p.querySelector('.view')?.href || null]),
      contactLinks: [...document.querySelectorAll('#contact-links a')].map((a) => a.href),
      forbidden: /procurement|antigravity|arvyax|llama/i.test(document.body.innerText),
      htmlLang: document.documentElement.lang,
    };
  });

  const ids = ['intro', 'engineering', 'expertise', 'work', 'process', 'about', 'contact'];
  const overflow = [];
  for (const id of ids) {
    await page.evaluate((i) => { const el = document.getElementById(i); window.scrollTo(0, el.getBoundingClientRect().top + scrollY); }, id);
    await page.waitForTimeout(id === 'engineering' ? 500 : 1800);
    if (id === 'engineering' && vp.width >= 900) {
      for (const f of [0.5, 1.2, 2.2]) { await page.evaluate((fr) => window.scrollBy(0, innerHeight * fr), f); await page.waitForTimeout(500); await page.screenshot({ path: `${out}/${name}-engineering-${f}.png` }); }
      await page.evaluate(() => window.scrollBy(0, -innerHeight * 3.9)); await page.waitForTimeout(300);
    }
    await page.screenshot({ path: `${out}/${name}-${id}.png` });
    const o = await page.evaluate(() => [...document.querySelectorAll('body *')].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.right > innerWidth + 2 && getComputedStyle(e).position !== 'fixed' && !e.closest('.cursor,.hero-symbol'); }).slice(0, 4).map((e) => e.tagName + '.' + e.className));
    if (o.length) overflow.push({ id, o });
  }
  for (let i = 0; i < 4; i++) {
    await page.evaluate((k) => { const el = document.querySelectorAll('.project')[k]; const r = el.getBoundingClientRect(); window.scrollTo(0, r.top + scrollY - Math.max(80, (innerHeight - r.height) / 2)); }, i);
    await page.waitForTimeout(2000);
    await page.screenshot({ path: `${out}/${name}-project-${i + 1}.png` });
  }
  await page.evaluate(() => { const el = document.getElementById('xp-list'); window.scrollTo(0, el.getBoundingClientRect().top + scrollY - 200); });
  await page.waitForTimeout(1200);
  await page.screenshot({ path: `${out}/${name}-experience.png` });
  results[name] = { info, overflow, errors, failed, infos };
  await ctx.close();
}
console.log(JSON.stringify(results, null, 1));
await browser.close();
