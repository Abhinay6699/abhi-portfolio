// GPU particle scatter. The symbol is a static point cloud; all motion (idle drift, cursor
// repulsion, return to rest) is computed in the vertex shader from three uniforms, so the CPU
// does O(1) work per frame regardless of particle count. Rendering is driven by gsap.ticker (the
// loop already used by Lenis/ScrollTrigger), so there is no second requestAnimationFrame loop.
import {
  WebGLRenderer, Scene, OrthographicCamera, BufferGeometry, BufferAttribute, ShaderMaterial, Points,
} from 'three';
import gsap from 'gsap';

const VERT = /* glsl */ `
uniform vec2  uMouse;   // cursor in px, relative to the symbol centre, y up
uniform float uForce;   // 0..1, eased on the CPU: 0 = at rest
uniform float uRadius;  // repulsion radius in px
uniform float uTime;
uniform float uSize;    // base point size in device px
uniform float uScale;   // symbol edge length in CSS px
attribute float aRand;
attribute float aType;
varying float vType;
varying float vAlpha;
void main() {
  vec2 p = position.xy * uScale;
  float t = uTime * 0.45 + aRand * 6.2831853;
  p += vec2(sin(t), cos(t * 1.31)) * 1.1;                  // idle drift

  vec2 d = p - uMouse;
  float dist = length(d);
  float f = 1.0 - smoothstep(0.0, uRadius, dist);          // 1 at the cursor, 0 at the edge
  f = f * f * (3.0 - 2.0 * f);
  vec2 dir = dist > 0.001 ? d / dist : vec2(1.0, 0.0);
  float k = f * uForce;
  p += dir * k * (26.0 + 62.0 * aRand);                     // repulsion, varied per particle
  p += vec2(-dir.y, dir.x) * k * (aRand - 0.5) * 18.0;      // slight swirl so it reads as physical

  vType = aType;
  vAlpha = 1.0 - k * 0.4;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 0.0, 1.0);
  gl_PointSize = uSize * (0.7 + aRand * 0.75) * (1.0 + k * 0.35);
}`;

const FRAG = /* glsl */ `
varying float vType;
varying float vAlpha;
void main() {
  vec2 c = gl_PointCoord - 0.5;
  float r2 = dot(c, c);
  if (r2 > 0.25) discard;
  float a = (1.0 - smoothstep(0.14, 0.25, r2)) * vAlpha;
  vec3 ivory = vec3(0.949, 0.937, 0.910);
  vec3 gold  = vec3(0.776, 0.651, 0.420);
  gl_FragColor = vec4(mix(ivory, gold, vType), a * 0.92);
}`;

export function createParticles(canvas, container, sym, opts = {}) {
  const { startCount = 12000, minCount = 8000, dprMax = 2, force = false, onDegrade = () => {} } = opts;

  // Probe support first so an unsupported browser falls back quietly (Three.js would log errors).
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    if (!gl) return null;
    const lose = gl.getExtension('WEBGL_lose_context');
    if (lose) lose.loseContext();
  } catch (e) {
    return null;
  }

  let renderer;
  try {
    renderer = new WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: 'default' });
  } catch (e) {
    return null;
  }
  if (!renderer.getContext()) return null;

  const dpr = Math.min(window.devicePixelRatio || 1, dprMax);
  renderer.setPixelRatio(dpr);
  renderer.setClearColor(0x000000, 0);

  const scene = new Scene();
  const camera = new OrthographicCamera(-1, 1, 1, -1, -10, 10);

  const geo = new BufferGeometry();
  geo.setAttribute('position', new BufferAttribute(sym.positions, 3));
  geo.setAttribute('aRand', new BufferAttribute(sym.rand, 1));
  geo.setAttribute('aType', new BufferAttribute(sym.type, 1));
  let drawCount = Math.min(startCount, sym.count);
  geo.setDrawRange(0, drawCount);

  const uniforms = {
    uMouse: { value: { x: 1e5, y: 1e5 } },
    uForce: { value: 0 },
    uRadius: { value: 120 },
    uTime: { value: 0 },
    uSize: { value: 1.7 * dpr },
    uScale: { value: 400 },
  };
  const mat = new ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms, transparent: true, depthTest: false, depthWrite: false });
  const points = new Points(geo, mat);
  points.frustumCulled = false;
  scene.add(points);

  // ---- state --------------------------------------------------------------------------------
  let w = 0, h = 0;
  let pointerX = -1e4, pointerY = -1e4, pointerIn = false, lastMove = 0;
  let mx = 1e5, my = 1e5, targetForce = 0, time = 0;
  let visible = true, running = false, frameNo = 0, destroyed = false;
  // adaptive quality: measure real frame cost, then thin the cloud once, then give up
  const samples = [];
  let stage = 0; // 0 = measuring at startCount, 1 = measuring at minCount, 2 = settled

  function resize() {
    const r = container.getBoundingClientRect();
    const nw = Math.max(1, Math.round(r.width));
    const nh = Math.max(1, Math.round(r.height));
    if (nw === w && nh === h) return;
    w = nw; h = nh;
    renderer.setSize(w, h, false);
    camera.left = -w / 2; camera.right = w / 2; camera.top = h / 2; camera.bottom = -h / 2;
    camera.updateProjectionMatrix();
    const s = Math.min(w * 0.9, h * 0.78);
    uniforms.uScale.value = s;
    uniforms.uRadius.value = Math.max(70, s * 0.26);
    uniforms.uSize.value = Math.max(1.3, s / 280) * dpr;
  }

  const onMove = (e) => {
    pointerX = e.clientX; pointerY = e.clientY; pointerIn = true; lastMove = performance.now();
  };
  const onLeave = () => { pointerIn = false; };
  window.addEventListener('pointermove', onMove, { passive: true });
  document.documentElement.addEventListener('pointerleave', onLeave);

  const ro = new ResizeObserver(resize);
  ro.observe(container);
  resize();

  function frame(_t, deltaMs) {
    if (destroyed || !visible || document.hidden) return;
    frameNo++;
    const dt = Math.min(deltaMs / 1000, 0.05);
    const resting = targetForce < 0.01 && uniforms.uForce.value < 0.01;
    if (resting && (frameNo & 1)) return; // idle drift only needs ~30 fps

    time += dt;
    const r = canvas.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    const inside = pointerIn && pointerX > r.left - 40 && pointerX < r.right + 40 && pointerY > r.top - 40 && pointerY < r.bottom + 40;
    targetForce = inside && performance.now() - lastMove < 2500 ? 1 : 0;
    const tx = pointerX - cx;
    const ty = cy - pointerY;
    const ease = 1 - Math.exp(-dt * 9);
    if (uniforms.uForce.value < 0.01 && targetForce > 0) { mx = tx; my = ty; } // snap in from outside
    mx += (tx - mx) * ease;
    my += (ty - my) * ease;
    uniforms.uForce.value += (targetForce - uniforms.uForce.value) * (1 - Math.exp(-dt * (targetForce ? 7 : 3.2)));
    uniforms.uMouse.value.x = mx;
    uniforms.uMouse.value.y = my;
    uniforms.uTime.value = time;
    renderer.render(scene, camera);

    if (!force && stage < 2 && frameNo > 40) {
      samples.push(deltaMs);
      if (samples.length >= 90) {
        const avg = samples.reduce((a, b) => a + b, 0) / samples.length;
        samples.length = 0;
        if (avg > 24) {
          if (stage === 0 && drawCount > minCount) {
            drawCount = Math.min(minCount, sym.count);
            geo.setDrawRange(0, drawCount);
            stage = 1;
          } else {
            stage = 2;
            api.destroy();
            onDegrade('frame time ' + avg.toFixed(1) + ' ms');
          }
        } else {
          stage = 2;
        }
      }
    }
  }

  // Only tick while the symbol is on screen and the tab is visible.
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0 });
  io.observe(container);
  const onVis = () => { if (!document.hidden) frameNo = 0; };
  document.addEventListener('visibilitychange', onVis);

  const api = {
    get count() { return drawCount; },
    get stage() { return stage; },
    start() {
      if (running || destroyed) return;
      running = true;
      gsap.ticker.add(frame);
    },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      gsap.ticker.remove(frame);
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      document.removeEventListener('visibilitychange', onVis);
      ro.disconnect();
      io.disconnect();
      geo.dispose();
      mat.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
  return api;
}
