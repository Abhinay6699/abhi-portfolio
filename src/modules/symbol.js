// The hero symbol: an "AS" monogram inside engineer's-frame corner brackets, expressed as points.
// One sampler feeds both renderers: the GPU particle scatter (particles.js) and the static SVG
// fallback used on touch devices, reduced motion, failed/unsupported WebGL and slow machines.

const SVG_NS = 'http://www.w3.org/2000/svg';

// Small seeded RNG so the symbol is identical on every load and in both renderers.
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export async function fontsReadyForSymbol(timeout = 800) {
  if (!document.fonts || !document.fonts.load) return;
  try {
    await Promise.race([
      document.fonts.load('700 200px "Space Grotesk Variable"', 'AS'),
      new Promise((r) => setTimeout(r, timeout)),
    ]);
  } catch (e) { /* fall back to the system font; the symbol still renders */ }
}

/**
 * Returns { positions, rand, type, count } with positions in [-0.5, 0.5] (y up).
 * Order is shuffled, so drawing only the first N points yields a thinner but complete symbol.
 */
export function buildSymbol(count) {
  const S = 512;
  const c = document.createElement('canvas');
  c.width = c.height = S;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.fillStyle = '#fff';
  ctx.font = `700 ${Math.round(S * 0.58)}px "Space Grotesk Variable", "Space Grotesk", system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  const m = ctx.measureText('AS');
  const asc = m.actualBoundingBoxAscent || S * 0.36;
  const desc = m.actualBoundingBoxDescent || 0;
  ctx.fillText('AS', S / 2, S / 2 + (asc - desc) / 2);

  const px = ctx.getImageData(0, 0, S, S).data;
  const on = (x, y) => x >= 0 && y >= 0 && x < S && y < S && px[(y * S + x) * 4 + 3] > 128;
  const fill = [];
  const edge = [];
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      if (!on(x, y)) continue;
      fill.push(x, y);
      if (!on(x - 1, y) || !on(x + 1, y) || !on(x, y - 1) || !on(x, y + 1)) edge.push(x, y);
    }
  }

  const r = rng(20270101);
  const pts = []; // [x, y, rand, type]
  const frameShare = 0.16;
  const nFrame = Math.round(count * frameShare);
  const nLetters = count - nFrame;

  // Letters: a third of the points sit on the contour for crisp edges, the rest stipple the fill.
  if (fill.length) {
    for (let i = 0; i < nLetters; i++) {
      const src = r() < 0.34 && edge.length ? edge : fill;
      const k = Math.floor(r() * (src.length / 2)) * 2;
      const jx = (r() - 0.5) * 1.6;
      const jy = (r() - 0.5) * 1.6;
      pts.push([(src[k] + jx) / S - 0.5, 0.5 - (src[k + 1] + jy) / S, r(), r() < 0.08 ? 1 : 0]);
    }
  }

  // Frame: four corner brackets plus four edge ticks, all in gold.
  const inset = 0.06;
  const arm = 0.17;
  const lo = -0.5 + inset;
  const hi = 0.5 - inset;
  const segs = [];
  [[lo, lo, 1, 1], [hi, lo, -1, 1], [lo, hi, 1, -1], [hi, hi, -1, -1]].forEach(([cx, cy, sx, sy]) => {
    segs.push([cx, cy, cx + sx * arm, cy]);
    segs.push([cx, cy, cx, cy + sy * arm]);
  });
  const tick = 0.025;
  segs.push([-tick, hi, tick, hi], [-tick, lo, tick, lo], [lo, -tick, lo, tick], [hi, -tick, hi, tick]);
  const lens = segs.map(([x1, y1, x2, y2]) => Math.hypot(x2 - x1, y2 - y1));
  const total = lens.reduce((a, b) => a + b, 0);
  for (let i = 0; i < nFrame; i++) {
    let t = r() * total;
    let s = 0;
    while (s < segs.length - 1 && t > lens[s]) { t -= lens[s]; s++; }
    const [x1, y1, x2, y2] = segs[s];
    const u = t / lens[s];
    pts.push([x1 + (x2 - x1) * u + (r() - 0.5) * 0.004, y1 + (y2 - y1) * u + (r() - 0.5) * 0.004, r(), 1]);
  }

  // Shuffle so that any prefix of the list is a thinned version of the whole symbol.
  for (let i = pts.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [pts[i], pts[j]] = [pts[j], pts[i]];
  }

  const n = pts.length;
  const positions = new Float32Array(n * 3);
  const rand = new Float32Array(n);
  const type = new Float32Array(n);
  pts.forEach((p, i) => {
    positions[i * 3] = p[0];
    positions[i * 3 + 1] = p[1];
    rand[i] = p[2];
    type[i] = p[3];
  });
  return { positions, rand, type, count: n };
}

/** Draws the same symbol as a static SVG: two paths of round-capped zero-length segments (dots). */
export function renderStaticSymbol(svg, sym, max = 2200) {
  const n = Math.min(sym.count, max);
  let ivory = '';
  let gold = '';
  for (let i = 0; i < n; i++) {
    const seg = `M${sym.positions[i * 3].toFixed(4)} ${(-sym.positions[i * 3 + 1]).toFixed(4)}h0`;
    if (sym.type[i] > 0.5) gold += seg; else ivory += seg;
  }
  svg.setAttribute('viewBox', '-0.5 -0.5 1 1');
  svg.textContent = '';
  [['ivory', ivory], ['gold', gold]].forEach(([cls, d]) => {
    const p = document.createElementNS(SVG_NS, 'path');
    p.setAttribute('class', `sym-dots sym-${cls}`);
    p.setAttribute('d', d);
    svg.appendChild(p);
  });
}
