import { defineConfig } from 'vite';

// Builds a <noscript> version of the page content from src/config.js, so the portfolio stays
// readable (projects, experience, links) when JavaScript is disabled or fails to load.
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

function noscriptContent() {
  return {
    name: 'noscript-content',
    async transformIndexHtml(html) {
      const { config } = await import('./src/config.js');
      const projects = config.projects
        .map((p) => `<li><h3>${esc(p.name)} <small>(${esc(p.status.label)})</small></h3><p>${esc(p.text)}</p>${p.link ? `<p><a href="${esc(p.link)}" rel="noopener noreferrer">${esc(p.name)} on GitHub</a></p>` : ''}</li>`)
        .join('');
      const xp = config.experience
        .map((x) => `<li><h3>${esc(x.role)}, ${esc(x.company)}</h3><p>${esc(x.period)}. ${esc(x.project)}.</p></li>`)
        .join('');
      const links = [['GitHub', config.links.github], ['LinkedIn', config.links.linkedin]]
        .filter(([, u]) => u)
        .map(([l, u]) => `<li><a href="${esc(u)}" rel="noopener noreferrer">${l}</a></li>`)
        .join('');
      const block = `<noscript><section class="noscript-content" aria-label="Portfolio summary"><h2>Selected work</h2><ul>${projects}</ul><h2>Experience</h2><ul>${xp}</ul><h2>Links</h2><ul>${links}</ul></section></noscript>`;
      return html.replace('<!--NOSCRIPT-->', block);
    },
  };
}

export default defineConfig({
  plugins: [noscriptContent()],
  build: { chunkSizeWarningLimit: 700 },
});
