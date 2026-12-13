// Original SVG project illustrations.
// Elements with class "d" are stroked lines that draw in when the panel enters the viewport.

const wrap = (inner, label) =>
  `<svg class="viz" viewBox="0 0 400 260" role="img" aria-label="${label}" focusable="false">${inner}</svg>`.replace(
    /class="d( [a-z]+)?"/g,
    (m) => `${m} pathLength="1"`
  );

const T = (x, y, s, anchor = 'start', cls = 't') =>
  `<text class="${cls}" x="${x}" y="${y}" text-anchor="${anchor}">${s}</text>`;

/* ---------- Project diagrams ---------- */
const projects = {
  servly: () =>
    wrap(
      `<rect class="d" x="22" y="28" width="154" height="194" rx="4"/><rect class="d g" x="38" y="48" width="122" height="34" rx="3"/>${T(99, 70, 'SERVLY', 'middle')}
       <circle class="d" cx="62" cy="112" r="15"/><circle class="d" cx="99" cy="112" r="15"/><circle class="d" cx="136" cy="112" r="15"/>
       ${T(62, 116, 'R', 'middle')}${T(99, 116, 'E', 'middle')}${T(136, 116, 'H', 'middle')}
       <path class="d f" d="M45 146h108M45 160h84M45 174h96"/>
       <path class="d" d="M176 124h42M210 116l8 8-8 8"/>
       <rect class="d g" x="222" y="38" width="156" height="74" rx="3"/>${T(300, 64, 'CUSTOMER', 'middle')}${T(300, 84, 'SERVICE REQUEST', 'middle', 't mut')}
       <rect class="d" x="222" y="148" width="156" height="74" rx="3"/>${T(300, 174, 'HELPER PORTAL', 'middle')}${T(300, 194, 'LIVE STATUS', 'middle', 't mut')}
       <path class="d f" d="M300 112v36M218 124h-20v61h24"/><circle class="dot-g" cx="300" cy="130" r="4"/>
       ${T(300, 246, 'DISCOVERY · DISPATCH · ETA', 'middle', 't mut')}`,
      'Servly local services marketplace connecting customers and service professionals with real-time coordination'
    ),
  // solid lines = implemented, dashed = planned, faint dotted = pending
  watermark: () =>
    wrap(
      `<rect class="d" x="24" y="32" width="112" height="150" rx="3"/>
       <path class="d f" d="M38 54h60M38 70h84M38 86h50M38 102h78M38 118h62M38 134h84M38 150h44"/>
       <rect class="mark" x="38" y="66" width="22" height="8"/><rect class="mark" x="76" y="82" width="18" height="8"/><rect class="mark" x="48" y="114" width="26" height="8"/><rect class="mark" x="90" y="130" width="22" height="8"/>
       ${T(24, 202, 'WATERMARKED TEXT', 'start', 't mut')}
       <path class="d" d="M136 107h42"/><path class="d" d="M170 101l8 6-8 6"/>
       <rect class="d dash" x="178" y="32" width="112" height="150" rx="3"/>
       <path class="d f" d="M192 54h54M192 70h72M192 86h40M192 102h70M192 118h48M192 134h74M192 150h36" />
       <path class="d dash g" d="M198 70l20-10M200 118l30-10"/>
       ${T(178, 202, 'MANIPULATED (PLANNED)', 'start', 't mut')}
       <path class="d dash" d="M290 107h22"/>
       <rect class="d" x="312" y="32" width="76" height="40" rx="2"/>${T(350, 56, 'DETECT', 'middle')}
       <rect class="d dash" x="312" y="84" width="76" height="40" rx="2"/>${T(350, 108, 'ROBUST', 'middle')}
       <rect class="d dash" x="312" y="136" width="76" height="40" rx="2"/>${T(350, 160, 'QUALITY', 'middle')}
       <path class="d dash f" d="M290 107V52h22M290 107V156h22"/>
       ${T(24, 240, 'SOLID: IMPLEMENTED   DASHED: PLANNED', 'start', 't mut')}`,
      'Watermarked document, planned text manipulation, and three evaluation pathways'
    ),
  jobs: () =>
    wrap(
      `<rect class="d" x="14" y="26" width="372" height="62" rx="3"/>${T(24, 20, 'AGENT 1 · SCRAPE + SCORE', 'start', 't mut')}
       <rect class="d" x="14" y="112" width="372" height="62" rx="3"/>${T(24, 106, 'AGENT 2 · TAILOR RESUME', 'start', 't mut')}
       <rect class="d" x="14" y="198" width="372" height="48" rx="3"/>${T(24, 192, 'AGENT 3 · EMAIL DIGEST', 'start', 't mut')}
       <circle class="d" cx="52" cy="57" r="13"/><circle class="d" cx="132" cy="57" r="13"/><circle class="d g" cx="212" cy="57" r="13"/>
       <path class="d" d="M65 57h54M145 57h54"/>
       ${T(52, 61, '1', 'middle')}${T(132, 61, '2', 'middle')}${T(212, 61, '3', 'middle')}
       ${T(52, 82, 'COLLECT', 'middle', 't mut')}${T(132, 82, 'DEDUPE', 'middle', 't mut')}${T(212, 82, 'SCORE', 'middle', 't mut')}
       <ellipse class="d g" cx="330" cy="46" rx="34" ry="9"/><path class="d g" d="M296 46v24c0 5 15 9 34 9s34-4 34-9V46"/>${T(330, 66, 'STATE', 'middle', 't mut')}
       <path class="d f" d="M225 57h70"/>
       <rect class="d" x="36" y="132" width="70" height="26" rx="2"/><rect class="d" x="126" y="132" width="70" height="26" rx="2"/><rect class="d" x="216" y="132" width="70" height="26" rx="2"/>
       ${T(71, 149, 'KEYWORDS', 'middle')}${T(161, 149, 'RESUME', 'middle')}${T(251, 149, 'ATS CHECK', 'middle')}
       <path class="d" d="M106 145h20M196 145h20"/><path class="d f" d="M330 79v53"/>
       <rect class="d" x="36" y="214" width="120" height="20" rx="2"/>${T(96, 228, 'TOP 5 DIGEST', 'middle')}
       <rect class="d g" x="176" y="214" width="96" height="20" rx="2"/>${T(224, 228, 'APPROVE', 'middle')}
       <path class="d" d="M156 224h20"/><path class="d f" d="M330 158v28"/>`,
      'Three connected workflows: scrape and score, tailor resume, email digest'
    ),
  rag: () =>
    wrap(
      `<rect class="d" x="100" y="10" width="200" height="30" rx="2"/>${T(200, 30, 'SUPPLIED DOCUMENTS', 'middle')}
       <path class="d" d="M200 40V52H105V66M200 40V52H300V66"/>
       <rect class="d g" x="20" y="66" width="170" height="30" rx="2"/>${T(105, 86, 'FAISS · EMBEDDINGS', 'middle')}
       <rect class="d g" x="220" y="66" width="160" height="30" rx="2"/>${T(300, 86, 'BM25 · KEYWORDS', 'middle')}
       <path class="d" d="M105 96V110H200V122M300 96V110H200V122"/>
       <rect class="d" x="110" y="122" width="180" height="30" rx="2"/>${T(200, 142, 'RECIPROCAL RANK FUSION', 'middle')}
       <path class="d" d="M200 152V166"/>
       <rect class="d" x="110" y="166" width="180" height="30" rx="2"/>${T(200, 186, 'RETRIEVED CONTEXT', 'middle')}
       <path class="d" d="M200 196V210"/>
       <rect class="d g" x="110" y="210" width="180" height="30" rx="2"/>${T(200, 230, 'GROQ LLM · ANSWER', 'middle')}
       ${T(200, 256, 'SERVED THROUGH A FLASK API', 'middle', 't mut')}`,
      'Documents split into embedding search and keyword search, fused, then passed to an LLM that answers from the retrieved context'
    ),
  emerald: () =>
    wrap(
      `${[0, 1, 2, 3, 4, 5]
        .map((i) => `<rect class="d${i === 2 ? ' g' : ''}" x="${24 + i * 24}" y="196" width="18" height="28" rx="2"/>`)
        .join('')}${T(24, 246, 'TOKENS', 'start', 't mut')}
       <path class="d f" d="M33 196V170M57 196V170M81 196V170M105 196V170M129 196V170M153 196V170"/>
       <rect class="d" x="20" y="144" width="150" height="26" rx="2"/>${T(95, 162, 'EMBEDDINGS', 'middle')}
       <rect class="d" x="200" y="22" width="180" height="188" rx="3"/>${T(290, 14, 'TRANSFORMER BLOCK × 6', 'middle', 't mut')}
       <rect class="d" x="216" y="36" width="148" height="28" rx="2"/>${T(290, 55, 'LAYER NORM', 'middle')}
       ${[0, 1, 2, 3, 4].map((r) => [0, 1, 2, 3, 4].map((c) => `<rect class="${c <= r ? 'cellOn' : 'cellOff'}" x="${255 + c * 14}" y="${76 + r * 14}" width="12" height="12"/>`).join('')).join('')}
       ${T(290, 164, 'MASKED ATTENTION', 'middle', 't mut')}
       <rect class="d g" x="216" y="172" width="148" height="28" rx="2"/>${T(290, 191, 'MLP', 'middle')}
       <path class="d" d="M170 157h30"/><path class="d" d="M290 64v10"/>
       <path class="d f" d="M290 210v14"/>
       <rect class="d" x="200" y="224" width="180" height="24" rx="2"/>${T(290, 240, 'LOGITS · NEXT TOKEN', 'middle')}`,
      'Tokens passing through embedding and a stack of attention blocks to next-token logits'
    ),
};

export const projectVisual = (key) => (projects[key] ? projects[key]() : '');
