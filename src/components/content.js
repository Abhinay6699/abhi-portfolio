import { config } from '../config.js';
import { projectCard } from './project-card.js';

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

// Renders config-driven content into the static page skeleton.
export function renderContent() {
  const projectsRoot = document.getElementById('projects');
  projectsRoot.innerHTML = `
    <div class="project-carousel" data-carousel aria-roledescription="carousel" aria-label="Selected projects">
      <div class="project-stage" id="project-stage" tabindex="0" aria-label="Circular project gallery. Scroll horizontally or drag to rotate.">
        <div class="project-ring" data-project-ring>
          ${config.projects.map(projectCard).join('')}
        </div>
      </div>
      <div class="carousel-controls">
        <div class="carousel-arrows">
          <button class="carousel-arrow" type="button" data-carousel-prev aria-label="Previous project">←</button>
          <button class="carousel-arrow" type="button" data-carousel-next aria-label="Next project">→</button>
        </div>
        <div class="carousel-progress">
          <span class="carousel-count" data-carousel-count aria-live="polite">01 / ${String(config.projects.length).padStart(2, '0')}</span>
          <div class="carousel-dots" data-carousel-dots aria-label="Choose a project"></div>
        </div>
        <span class="carousel-hint">HORIZONTAL SCROLL OR DRAG TO ROTATE</span>
      </div>
    </div>`;

  document.getElementById('tl-list').innerHTML = config.process
    .map(
      (s) => `
    <li class="tl-item" data-step>
      <span class="tl-n" aria-hidden="true">${esc(s.n)}</span>
      <div><h3>${esc(s.title)}</h3><p>${esc(s.text)}</p></div>
    </li>`
    )
    .join('');

  document.getElementById('xp-list').innerHTML = config.experience
    .map(
      (x) => `
    <article class="xp">
      <div class="xp-meta"><p class="xp-period">${esc(x.period)}</p></div>
      <div>
        <h4>${esc(x.role)}</h4>
        <p class="xp-co">${esc(x.company)}</p>
        <p class="xp-proj">${esc(x.project)}</p>
        <p>${esc(x.summary)}</p>
        <ul class="tags">${x.stack.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
      </div>
    </article>`
    )
    .join('');

  // Links: only configured methods are shown.
  const { github, linkedin, email } = config.links;
  const items = [];
  if (github) items.push(['GitHub', github]);
  if (linkedin) items.push(['LinkedIn', linkedin]);
  if (email) items.push(['Email', `mailto:${email}`]);

  document.getElementById('contact-links').innerHTML = items
    .map(([label, href]) => {
      const ext = href.startsWith('http');
      return `<li><a href="${esc(href)}" ${ext ? 'target="_blank" rel="noopener noreferrer"' : ''}>${label} <span aria-hidden="true">↗</span></a></li>`;
    })
    .join('');

  document.getElementById('foot-links').innerHTML = items
    .filter(([l]) => l !== 'Email')
    .map(([label, href]) => `<li><a href="${esc(href)}" target="_blank" rel="noopener noreferrer">${label.toUpperCase()} ↗</a></li>`)
    .join('');

  // Primary CTA goes to the first verified external profile (LinkedIn preferred, else email, else GitHub).
  const cta = document.getElementById('primary-cta');
  const primary = linkedin || (email ? `mailto:${email}` : github);
  if (primary) {
    cta.href = primary;
    if (!primary.startsWith('http')) cta.removeAttribute('target');
  } else {
    cta.hidden = true;
  }
}
