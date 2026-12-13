// Splits text into word spans for scroll-linked reveals. The full sentence stays available
// to assistive tech through aria-label; the visual spans are hidden from the accessibility tree.
export function splitWords(el) {
  const text = el.textContent.trim().replace(/\s+/g, ' ');
  el.setAttribute('aria-label', text);
  el.innerHTML = text
    .split(' ')
    .map((w) => `<span class="w" aria-hidden="true">${w.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c])}</span>`)
    .join(' ');
  return [...el.querySelectorAll('.w')];
}
