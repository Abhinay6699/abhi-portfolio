// Floating nav, mobile menu, active-section underline, section index, anchor scrolling.
import { ScrollTrigger } from 'gsap/ScrollTrigger';

export function initNavigation({ scroller }) {
  const nav = document.getElementById('nav');
  const toggle = nav.querySelector('.menu-toggle');
  const menu = document.getElementById('menu');
  const links = [...document.querySelectorAll('[data-link]')];
  const siNum = document.querySelector('.si-num');
  const siName = document.querySelector('.si-name');
  const cleanups = [];

  // Compact dark panel after scrolling
  const st = ScrollTrigger.create({ start: 80, end: 'max', onToggle: (s) => nav.classList.toggle('is-scrolled', s.isActive) });

  // Mobile menu
  const setMenu = (open) => {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.hidden = !open;
    nav.classList.toggle('menu-open', open);
    document.documentElement.classList.toggle('menu-lock', open);
    if (open) { scroller.stop(); const first = menu.querySelector('a'); if (first) first.focus(); } else scroller.start();
  };
  toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
  const onKey = (e) => { if (e.key === 'Escape' && !menu.hidden) { setMenu(false); toggle.focus(); } };
  document.addEventListener('keydown', onKey);
  cleanups.push(() => document.removeEventListener('keydown', onKey));

  // Anchor links
  const onClick = (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href');
    const target = id === '#' ? null : document.querySelector(id);
    if (!target) return;
    e.preventDefault();
    if (!menu.hidden) setMenu(false);
    scroller.scrollTo(id === '#hero' ? 0 : target, { offset: id === '#hero' ? 0 : 0 });
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
    history.replaceState(null, '', id);
  };
  document.addEventListener('click', onClick);
  cleanups.push(() => document.removeEventListener('click', onClick));

  // Active section + index
  const sections = [...document.querySelectorAll('[data-section]')];
  sections.forEach((sec, i) => {
    ScrollTrigger.create({
      trigger: sec, start: 'top 50%', end: 'bottom 50%',
      onToggle: (s) => {
        if (!s.isActive) return;
        siNum.textContent = String(Math.max(0, i - 1)).padStart(2, '0'); // matches the section kickers (00 to 05)
        siName.textContent = sec.dataset.section;
        links.forEach((l) => l.classList.toggle('is-active', l.getAttribute('href') === '#' + sec.id));
      },
    });
  });

  return () => { st.kill(); cleanups.forEach((f) => f()); };
}
