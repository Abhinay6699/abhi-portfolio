// Native browser scrolling + GSAP ScrollTrigger animations. Triggers are reverted and rebuilt
// cleanly when viewport or motion preferences change.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { splitWords } from './typography.js';

gsap.registerPlugin(ScrollTrigger);

export function initScroll() {
  history.scrollRestoration = 'manual';
  const reducedNow = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Keep native browser scrolling. It is more responsive than routing every wheel
  // event through a JavaScript smooth-scroll loop, especially on lower-powered devices.

  const mm = gsap.matchMedia();

  mm.add(
    {
      full: '(prefers-reduced-motion: no-preference)',
      reduce: '(prefers-reduced-motion: reduce)',
    },
    (ctx) => {
      const { full } = ctx.conditions;
      const q = (s) => gsap.utils.toArray(s);

      // Scroll progress bar
      const bar = document.querySelector('.progress span');
      ScrollTrigger.create({
        start: 0, end: 'max',
        onUpdate: (self) => { if (bar) bar.style.transform = `scaleX(${self.progress})`; },
      });

      /* ---- Reduced motion: no pins, no reveals, everything visible in normal flow ---- */
      if (!full) {
        q('[data-panel], .viz').forEach((el) => el.classList.add('is-drawn'));
        q('.tl-item').forEach((el) => el.classList.add('is-active'));
        return;
      }

      /* ---- Hero recedes as the introduction arrives ---- */
      gsap.to('.hero-inner', {
        scale: 0.94, opacity: 0, y: -70, ease: 'none', transformOrigin: '50% 60%',
        scrollTrigger: { trigger: '#intro', start: 'top bottom', end: 'top 25%', scrub: true },
      });

      /* ---- Word-by-word introduction ---- */
      q('.reveal-words').forEach((el) => {
        if (!el.querySelector('.w')) splitWords(el);
        gsap.fromTo(el.querySelectorAll('.w'), { opacity: 0.16 }, {
          opacity: 1, ease: 'none', stagger: 0.06,
          scrollTrigger: { trigger: el, start: 'top 82%', end: 'bottom 48%', scrub: true },
        });
      });
      gsap.from('.col', {
        y: 40, opacity: 0, duration: 0.9, stagger: 0.14, ease: 'power3.out',
        scrollTrigger: { trigger: '.cols', start: 'top 88%', once: true },
      });
      gsap.from('.clock', { opacity: 0, y: 20, duration: 0.8, scrollTrigger: { trigger: '.clock', start: 'top 95%', once: true } });

      /* ---- Display headings: masked line reveals ---- */
      q('.display').forEach((h) => {
        gsap.from(h.querySelectorAll('.mask > span'), {
          yPercent: 110, duration: 1.1, stagger: 0.12, ease: 'power4.out',
          scrollTrigger: { trigger: h, start: 'top 88%', once: true },
        });
      });
      q('.kicker, .sub, .legend').forEach((el) =>
        gsap.from(el, { opacity: 0, y: 18, duration: 0.8, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 92%', once: true } })
      );


      /* ---- Process timeline: gold line draws, marker travels ---- */
      const tl = document.getElementById('timeline');
      const line = tl.querySelector('.tl-line');
      const marker = tl.querySelector('.tl-marker');
      gsap.set(line, { scaleY: 0 });
      ScrollTrigger.create({
        trigger: '#tl-list', start: 'top 70%', end: 'bottom 60%', scrub: true,
        onUpdate: (self) => {
          gsap.set(line, { scaleY: self.progress });
          marker.style.top = self.progress * 100 + '%';
        },
      });
      q('.tl-item').forEach((it) =>
        ScrollTrigger.create({ trigger: it, start: 'top 68%', onEnter: () => it.classList.add('is-active'), onLeaveBack: () => it.classList.remove('is-active') })
      );

      /* ---- About + experience + contact ---- */
      gsap.from('.id-card, .about-copy p, .xp', {
        opacity: 0, y: 36, duration: 0.9, stagger: 0.1, ease: 'power3.out',
        scrollTrigger: { trigger: '.about-grid', start: 'top 85%', once: true },
      });
      gsap.from('.contact .ctas, .contact-links li', {
        opacity: 0, y: 24, duration: 0.8, stagger: 0.08,
        scrollTrigger: { trigger: '.contact .sub', start: 'top 90%', once: true },
      });
    }
  );

  return {
    scrollTo(target, opts = {}) {
      const el = typeof target === 'string' ? document.querySelector(target) : target;
      if (!el) return;
      const top = el.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({ top, behavior: reducedNow ? 'auto' : (opts.behavior || 'smooth') });
    },
    stop() {},
    start() {},
    destroy() { mm.revert(); },
  };
}
