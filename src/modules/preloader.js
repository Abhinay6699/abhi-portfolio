// A short title card. The page is released (scroll unlocked, overlay gone) after about one second;
// the hero text finishes animating in afterwards, without blocking anything. Skip button, click or
// any key releases it immediately.
import gsap from 'gsap';

const HERO_PARTS = ['.hero-title .line-in', '.hero-reveal', '.eyebrow', '.scroll-hint', '.nav'];

export function runPreloader({ reduced }) {
  const root = document.documentElement;
  const pre = document.getElementById('preloader');
  const skipBtn = pre.querySelector('.pl-skip');

  return new Promise((resolve) => {
    let tl = null;
    let released = false;

    const release = () => {
      if (released) return;
      released = true;
      root.classList.remove('is-loading');
      pre.style.display = 'none';
      pre.removeEventListener('click', skip);
      window.removeEventListener('keydown', skip);
      resolve();
    };
    const settle = () => { release(); gsap.set(HERO_PARTS, { clearProps: 'transform,opacity' }); };
    function skip() { if (tl) tl.progress(1); settle(); }

    if (reduced) { settle(); return; }

    const heroLines = document.querySelectorAll('.hero-title .line-in');
    const heroBits = document.querySelectorAll('.hero-reveal, .eyebrow, .scroll-hint');
    gsap.set(heroLines, { yPercent: 110 });
    gsap.set(heroBits, { opacity: 0, y: 16 });
    gsap.set('.nav', { opacity: 0, y: -10 });
    gsap.set('.pl-line', { scaleX: 0 });
    gsap.set('.pl-label span', { opacity: 0, y: 8 });

    tl = gsap.timeline({ onComplete: settle });
    tl.to('.pl-label span', { opacity: 1, y: 0, duration: 0.3, stagger: 0.05, ease: 'power2.out' }, 0)
      .to('.pl-line', { scaleX: 1, duration: 0.45, ease: 'power3.inOut' }, 0.05)
      .to(pre, { yPercent: -100, duration: 0.45, ease: 'power3.inOut' }, 0.5)
      .to('.nav', { opacity: 1, y: 0, duration: 0.45, ease: 'power3.out' }, 0.7)
      .to(heroLines, { yPercent: 0, duration: 0.7, stagger: 0.07, ease: 'power4.out' }, 0.62)
      .to(heroBits, { opacity: 1, y: 0, duration: 0.55, stagger: 0.04, ease: 'power3.out' }, 0.8)
      .add(release, 0.95); // overlay is gone and scrolling is unlocked here; the rest is cosmetic

    pre.addEventListener('click', skip);
    window.addEventListener('keydown', skip);
    skipBtn.focus({ preventScroll: true });
  });
}
