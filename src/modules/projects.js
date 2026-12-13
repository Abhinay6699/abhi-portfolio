// Lightweight curved-orbit project carousel. Native vertical page scrolling is untouched.
export function initProjectCarousel() {
  const root = document.querySelector('[data-carousel]');
  if (!root) return () => {};

  const stage = root.querySelector('.project-stage');
  const cards = [...root.querySelectorAll('[data-project]')];
  const prev = root.querySelector('[data-carousel-prev]');
  const next = root.querySelector('[data-carousel-next]');
  const count = root.querySelector('[data-carousel-count]');
  const dotsRoot = root.querySelector('[data-carousel-dots]');
  if (!stage || !cards.length) return () => {};

  let active = 0;
  let pointerStart = null;
  let wheelLockedUntil = 0;
  let stageWidth = stage.clientWidth;

  const dots = cards.map((card, i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'carousel-dot';
    button.setAttribute('aria-label', `Show project ${i + 1}: ${card.querySelector('.p-name')?.textContent || 'Project'}`);
    button.addEventListener('click', () => show(i));
    dotsRoot?.append(button);
    return button;
  });

  function relativeIndex(i) {
    let relative = (i - active + cards.length) % cards.length;
    if (relative > cards.length / 2) relative -= cards.length;
    // For an even number of cards, send the opposite card around the back-left of the orbit.
    if (cards.length % 2 === 0 && relative === cards.length / 2) relative = -relative;
    return relative;
  }

  function layout() {
    stageWidth = stage.clientWidth || window.innerWidth;
    const compact = window.matchMedia('(max-width: 700px)').matches;
    const spread = Math.min(stageWidth * (compact ? 0.48 : 0.43), compact ? 330 : 590);
    const step = compact ? 35 : 32;
    const depth = compact ? 190 : 270;

    cards.forEach((card, i) => {
      const rel = relativeIndex(i);
      const angle = rel * step;
      const radians = angle * Math.PI / 180;
      const x = Math.sin(radians) * spread;
      const z = (Math.cos(radians) - 1) * depth;
      const yaw = -angle * 0.58;
      const scale = Math.max(compact ? 0.76 : 0.72, 1 - Math.abs(rel) * (compact ? 0.105 : 0.12));
      const opacity = Math.abs(rel) > 1 ? 0.48 : 1;
      card.style.transform = `translate(-50%, -50%) translate3d(${x}px, 0, ${z}px) rotateY(${yaw}deg) scale(${scale})`;
      card.style.zIndex = String(20 - Math.abs(rel) * 2);
      card.style.opacity = String(opacity);
      card.classList.toggle('is-current', rel === 0);
      card.setAttribute('aria-hidden', Math.abs(rel) > 1 ? 'true' : 'false');
      card.inert = Math.abs(rel) > 1;
      card.tabIndex = rel === 0 ? 0 : -1;
    });

    dots.forEach((dot, i) => {
      dot.classList.toggle('is-active', i === active);
      dot.setAttribute('aria-current', i === active ? 'true' : 'false');
    });
    if (count) count.textContent = `${String(active + 1).padStart(2, '0')} / ${String(cards.length).padStart(2, '0')}`;
    if (prev) prev.disabled = cards.length < 2;
    if (next) next.disabled = cards.length < 2;
  }

  function show(index) {
    active = (index + cards.length) % cards.length;
    layout();
  }

  // Only horizontal intent rotates the gallery; vertical wheel gestures remain page scrolling.
  function onWheel(event) {
    const horizontal = event.shiftKey && Math.abs(event.deltaX) < 1 ? event.deltaY : event.deltaX;
    const horizontalIntent = event.shiftKey || Math.abs(event.deltaX) > Math.abs(event.deltaY) * 1.15;
    if (!horizontalIntent || Math.abs(horizontal) < 18) return;
    const now = performance.now();
    if (now < wheelLockedUntil) return;
    wheelLockedUntil = now + 300;
    show(active + (horizontal > 0 ? 1 : -1));
  }

  stage.addEventListener('wheel', onWheel, { passive: true });
  stage.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowRight') { event.preventDefault(); show(active + 1); }
    if (event.key === 'ArrowLeft') { event.preventDefault(); show(active - 1); }
    if (event.key === 'Home') { event.preventDefault(); show(0); }
    if (event.key === 'End') { event.preventDefault(); show(cards.length - 1); }
  });
  stage.addEventListener('pointerdown', (event) => {
    if (event.target.closest('a, button, summary')) return;
    pointerStart = event.clientX;
  });
  stage.addEventListener('pointerup', (event) => {
    if (pointerStart === null) return;
    const delta = event.clientX - pointerStart;
    if (Math.abs(delta) > 34) show(active + (delta < 0 ? 1 : -1));
    pointerStart = null;
  });
  stage.addEventListener('pointercancel', () => { pointerStart = null; });
  stage.addEventListener('click', (event) => {
    const card = event.target.closest('[data-project]');
    if (card && card.dataset.index !== undefined && Number(card.dataset.index) !== active) show(Number(card.dataset.index));
  });
  prev?.addEventListener('click', () => show(active - 1));
  next?.addEventListener('click', () => show(active + 1));

  const observer = new ResizeObserver(layout);
  observer.observe(stage);
  layout();
  root.classList.add('is-ready');
  return () => {
    observer.disconnect();
    stage.removeEventListener('wheel', onWheel);
  };
}
