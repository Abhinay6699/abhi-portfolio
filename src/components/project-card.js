import { projectVisual } from './visuals.js';

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

// Builds one project card. A VIEW PROJECT link is rendered only when a verified URL is configured.
export function projectCard(p, index) {
  const link = p.link
    ? `<a class="view magnetic" href="${esc(p.link)}" target="_blank" rel="noopener noreferrer">View project <span aria-hidden="true">↗</span><span class="sr">: ${esc(p.name)} repository on GitHub (opens in a new tab)</span></a>`
    : '';
  const stages = p.stages ? `<p class="stages">${esc(p.stages)}</p>` : '';
  return `
  <article class="project" data-project data-index="${index}" aria-label="${esc(p.name)}" tabindex="-1">
    <div class="p-visual" data-tilt>
      <div class="p-visual-in" data-state="${esc(p.status.key)}">
        ${projectVisual(p.visual).replace('class="viz"', 'class="viz is-drawn"')}
      </div>
    </div>
    <div class="p-body">
      <div class="p-head">
        <span class="p-n">${esc(p.n)}${p.featured ? ' · FEATURED' : ''}</span>
        <span class="status status-${esc(p.status.key)}"><i class="dot dot-${esc(p.status.key)}"></i>${esc(p.status.label)}</span>
      </div>
      <p class="p-name">${esc(p.name)}</p>
      <h3 class="p-title">${esc(p.title)}</h3>
      <p class="p-text">${esc(p.text)}</p>
      <details class="p-details">
        <summary>Technical breakdown <span aria-hidden="true">＋</span></summary>
        <ul class="p-facts">${p.facts.map((f) => `<li>${esc(f)}</li>`).join('')}</ul>
        ${stages}
      </details>
      <ul class="tags" aria-label="Technologies">${p.tech.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
      ${link}
    </div>
  </article>`;
}
