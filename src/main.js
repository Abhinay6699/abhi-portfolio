import '@fontsource-variable/space-grotesk';
import '@fontsource-variable/inter';
import './styles/base.css';
import './styles/layout.css';
import './styles/animations.css';
import './styles/responsive.css';

import { renderContent } from './components/content.js';
import { initScroll } from './modules/scroll.js';
import { initNavigation } from './modules/navigation.js';
import { initClock } from './modules/effects.js';
import { initProjectCarousel } from './modules/projects.js';
import { initContact } from './modules/contact.js';
import { runPreloader } from './modules/preloader.js';
import { buildSymbol, renderStaticSymbol, fontsReadyForSymbol } from './modules/symbol.js';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

// ?fx=full skips the adaptive fallback (used for testing on software-rendered machines);
// ?fx=static forces the static symbol.
const FX = new URLSearchParams(location.search).get('fx');

/**
 * Hero symbol. The static SVG is drawn first so the hero is complete immediately and on every
 * device. The GPU particle scatter (Three.js, a separate lazy chunk) is only fetched on desktop
 * with a fine pointer and motion allowed, and only after the page is already usable.
 */
async function initSymbol() {
  const wrap = document.querySelector('.hero-symbol');
  const svg = document.getElementById('symbol-static');
  const canvas = document.getElementById('symbol-canvas');
  if (!wrap || !svg || !canvas) return null;

  await fontsReadyForSymbol(700);
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const desktop = window.matchMedia('(min-width: 900px) and (hover: hover) and (pointer: fine)').matches;
  const cores = navigator.hardwareConcurrency || 8;
  const lowPower = (navigator.deviceMemory || 8) <= 2;
  const wantGPU = FX !== 'static' && desktop && !reduced && !lowPower;

  const startCount = cores <= 4 ? 8000 : 12000;
  const sym = buildSymbol(wantGPU ? 15000 : 2200);
  renderStaticSymbol(svg, sym, 2200);
  wrap.dataset.mode = 'static';
  if (!wantGPU) return null;

  // Wait for an idle moment: the page is interactive before Three.js is even requested.
  await new Promise((res) => (window.requestIdleCallback ? requestIdleCallback(res, { timeout: 1500 }) : setTimeout(res, 300)));
  try {
    const { createParticles } = await import('./modules/particles.js');
    const p = createParticles(canvas, wrap, sym, {
      startCount,
      minCount: 8000,
      dprMax: 2,
      force: FX === 'full',
      onDegrade: (why) => {
        wrap.classList.remove('is-live');
        wrap.dataset.mode = 'static';
        console.info('Particle scatter disabled, showing static symbol (' + why + ')');
      },
    });
    if (!p) return null; // WebGL unavailable: the static symbol stays
    p.start();
    if (FX) window.__particles = p; // test hook, only exposed when ?fx= is present
    wrap.classList.add('is-live');
    wrap.dataset.mode = 'gpu';
    return p;
  } catch (e) {
    console.warn('Particle scatter unavailable, using static symbol', e);
    return null;
  }
}

async function boot() {
  const root = document.documentElement;
  root.classList.remove('no-js');
  history.scrollRestoration = 'manual';
  window.scrollTo(0, 0);
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  try {
    renderContent();

    const scroller = initScroll();
    const cleanups = [initNavigation({ scroller }), initClock(), initProjectCarousel(), initContact()];

    // The title card is short, skippable, and does not wait on fonts or WebGL.
    await runPreloader({ reduced });
    ScrollTrigger.refresh();

    // Decorative, non-blocking.
    let particles = null;
    initSymbol().then((p) => { particles = p; ScrollTrigger.refresh(); });

    window.addEventListener('pagehide', () => {
      cleanups.forEach((f) => f && f());
      scroller.destroy();
      particles && particles.destroy();
    });
  } catch (err) {
    console.error('Portfolio failed to initialise; showing the static page.', err);
    root.classList.add('js-failed');
    root.classList.remove('is-loading');
    const pre = document.getElementById('preloader');
    if (pre) pre.style.display = 'none';
  }
}

boot();
