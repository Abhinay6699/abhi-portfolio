# Abhinay Sucharith Nannapaneni — Portfolio

Vite + vanilla JS. GSAP + ScrollTrigger, Three.js (one GPU particle scene, lazy-loaded). Native browser scrolling keeps wheel and touch input responsive.
Typography: editorial system-serif display type + Inter body text. Space Grotesk remains self-hosted for the AS particle monogram.

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # dist/ (deploy to Netlify; netlify.toml included)
npm run preview    # serve dist/ on :4173
```

## Content: `src/config.js`

- `links.email`: empty on purpose. Set it and the Email link plus the inquiry form appear (the form opens a mailto draft; the page never claims a message was sent).
- `projects[].link`: verified repository URL only. Empty string means no "View project" button is rendered.
- `projects[].status.key`: `implemented`, `research` or `development`.
- `experience[]`: shown in About. Confirm the wording before publishing.

## Project gallery

The Selected Work section uses a curved-orbit carousel inspired by the supplied visual reference: flat rectangular project panels follow a shallow circular arc, with the selected project facing forward and neighbouring panels angled slightly toward the centre. It is not a cube. Horizontal trackpad/wheel gestures and pointer dragging rotate the cards; vertical page scrolling remains native and is never intercepted. Previous/next controls, project indicators, and keyboard arrows remain available. Project diagrams are SVG illustrations and are made visible immediately rather than waiting for a scroll-triggered draw animation. Technical breakdowns are expandable within each project. The carousel falls back to a readable stacked list if its script does not initialize. The former Four Disciplines section remains removed.

## Portfolio content

The profile includes education (VVIT, B.Tech AI & ML, expected 2027, CGPA 8.36), technical skills, Codec Technologies AI internship, and five projects. Servly is featured first and described as an in-development local-services marketplace; no production deployment claim is made.

## Visual system

The interface uses a restrained monochrome palette (charcoal, off-white and neutral grey) and the browser-native cursor. No custom cursor tracking or cursor animation runs.

## Hero symbol

`src/modules/symbol.js` samples an "AS" monogram plus corner brackets into points. Two renderers use the same points:

- `particles.js`: GPU particle scatter (Three.js, vertex-shader repulsion, 8k-12k points depending on cores). Loaded only on desktop (>= 900px, fine pointer), motion allowed, and only after the page is interactive. Frame time is measured; if it stays above 24 ms the cloud is thinned once, then the page falls back to the static symbol.
- Static SVG: touch devices, reduced motion, no WebGL, slow machines, JS failure of the GPU chunk.

URL flags for testing: `?fx=static` forces the static symbol, `?fx=full` disables the adaptive fallback and exposes `window.__particles`.

## Fallbacks

- No JavaScript: a `<noscript>` summary (projects, experience, links) is generated from `config.js` at build time (see `vite.config.js`).
- App script fails after load: the failsafe in `index.html` removes the preloader after 4 s; `main.js` adds `.js-failed` so every hidden element is shown.

## QA scripts

`node scripts/qa.mjs [url] [outdir]` (five viewports: console, network, overflow, fonts, screenshots, paint metrics) and `node scripts/qa2.mjs [url]` (particles, preloader, mobile menu, reduced motion, no WebGL, no JS). They need `google-chrome` and `playwright-core`. Software-rendered GL numbers are not representative of real GPUs.

## Deploy tonight

### Recommended: deploy through the existing Netlify site

1. Extract this ZIP.
2. Open the `portfolio-redesign` folder in PowerShell.
3. Run `npm install`, then `npm run build`.
4. Confirm that a `dist` folder is created.
5. Push the updated project files to the GitHub repository connected to your existing Netlify site (`Abhinay6699/abhi-portfolio`). If the site is not connected to GitHub yet, open Netlify → **Add new project** → **Import an existing project** → GitHub and select that repository.
6. In Netlify, verify the build settings: **Build command:** `npm run build`; **Publish directory:** `dist`; **Node version:** `22`.
7. Trigger **Deploy site**. Netlify will build and publish the new version. Keep the existing site/domain so `https://abhinay7.netlify.app` continues to work.

### Quick manual deploy (without GitHub linking)

After `npm run build`, open Netlify and use the site's **Deploys** page to upload the generated `dist` folder as a manual deploy. This publishes the build but does not automatically deploy future GitHub changes.

### Local checks before publishing

Run `npm run build` and `npm run preview`, then inspect the site on desktop and mobile. Test Servly's project card and GitHub link, the carousel's horizontal gesture/drag, normal vertical page scrolling, navigation, and the contact links. Add your email to `src/config.js` only if you want it displayed publicly; it is intentionally blank right now.
