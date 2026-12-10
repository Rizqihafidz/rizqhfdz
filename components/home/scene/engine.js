// Ported from the prototype in _scratch/spellbook-scene. Plain JavaScript on purpose: see wiki/decisions/0017.
// The story. The scroll decides where the figure, the camera and the page are. Sky, runes, magic circle, aura and particles move by themselves, and the project ring belongs to the visitor.
// start() runs the scene on the home page's elements and returns dispose(), which frees everything when the visitor leaves.

/** A job from content/home.ts, in the shape the book's pages are drawn from */
const toJob = (j) => ({ t: j.title, c: j.company, w: j.what, d: j.when, b: j.points, logo: j.logo, a: strokes(j.sketch) });
const strokes = (list) => list.map((s) => `<path pathLength="1" class="${s.fill ? 'w' : ''}" style="--i:${s.i}" d="${s.d}"/>`).join('');

/**
 * @param {{ root: HTMLElement, jobs: any[], projects: { title: string, tools: string, image: string }[], rest: { title: string, tools: string, sketch: any[] }, signal: AbortSignal }} o
 * @returns {Promise<() => void>} dispose
 */
// module level, so it survives client-side returns: only the first start in a page load may reset the story after a reload
let booted = false;
export async function start({ root, jobs, projects, rest, signal }) {
const $ = (id) => document.getElementById(id), reduce = matchMedia('(prefers-reduced-motion: reduce)');
const JOBS = jobs.map(toJob), PROJECTS = [...projects.map((p) => ({ t: p.title, s: p.tools, img: p.image, a: '' })), { t: rest.title, s: rest.tools, a: strokes(rest.sketch) }];
let dead = false, started = false, raf = 0; signal.addEventListener('abort', () => dispose()); const offs = [], on = (t, ev, f, o) => { t.addEventListener(ev, f, o); offs.push(() => t.removeEventListener(ev, f, o)); };
function dispose() {
  if (dead) return; dead = true; cancelAnimationFrame(raf); offs.forEach((f) => f());
  try { scene?.traverse((o) => { o.geometry?.dispose(); for (const m of [].concat(o.material || [])) { for (const v of Object.values(m)) if (v && v.isTexture) v.dispose(); m.dispose(); } }); renderer?.dispose(); renderer?.forceContextLoss(); world?.dispose(); } catch { /* already gone */ }
  if (!started) return; root.classList.remove('js', 'single'); root.style.removeProperty('--c'); const tr = $('track'); if (tr) tr.style.height = '';
  if (process.env.NODE_ENV !== 'production') delete window.__home;
}
// The story. The scroll decides where the figure, the camera and the page are. Sky, runes, magic circle, aura and particles move by themselves, and the project ring belongs to the visitor.
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); }, soft = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * x * (x * (6 * x - 15) + 10); };

// ---------- loading: each finished part moves the ring. The number glides, so it never jumps ----------
// The loader is React's element, so it is hidden (class done + hidden), never removed: React removes it itself when the page goes.
const hideLoader = () => { const l = $('loader'); if (l) { l.classList.add('done'); l.inert = true; l.hidden = true; } };
const STEPS = { code: [22, 'Opening the spellbook'], fonts: [8, ''], figure: [40, 'Forging the sword'], hilt: [12, 'Building the model kit'], kit: [8, 'Raising the islands'], warm: [10, 'Lighting the sky'] }; let have = 0, shown = 0, loading = true;
const loaded = (k) => { if (dead) return; have += STEPS[k][0]; const m = $('lmsg'); if (m && STEPS[k][1]) m.textContent = STEPS[k][1]; $('lbar')?.setAttribute('aria-valuenow', have); }; // the loader may be gone already (the visitor chose the plain page)
(function ring() { if (dead || !loading || !$('loader') || $('loader').hidden) return; shown += (have - shown) * 0.12 + (shown < have + 6 ? 0.02 : 0); shown = Math.min(shown, 99); $('pct').textContent = Math.floor(shown) + '%'; $('loader').style.setProperty('--k', shown / 100); requestAnimationFrame(ring); })();
const reveal = () => { if (dead) return; loading = false; const l = $('loader'); if (!l || l.hidden) return; $('pct').textContent = '100%'; l.style.setProperty('--k', 1); setTimeout(() => { const l = $('loader'); if (l) { l.classList.add('done'); l.inert = true; } setTimeout(hideLoader, 1000); }, 180); }; // inert: no focus while it fades

function fail(e) { loading = false; dispose(); hideLoader(); if (root.classList.contains('nogl') && !e) return; root.classList.add('nogl'); root.classList.remove('js'); $('load').textContent = 'The 3D scene could not start in this browser, so here is the plain version.'; throw e || new Error('no 3D'); }
let scene, renderer, world, THREE, makeWorld, makeProps, grp, makeFigure, makeHilt, makeKit, frame, curl, makeReading, strapTurn;
try {
  THREE = await import('three'); ({ makeFigure, makeHilt, makeKit, frame, curl } = await import('./figure.js')); ({ makeReading, strapTurn } = await import('./reading.js'));
  ({ makeWorld } = await import('./world.js')); ({ makeProps, grp } = await import('./props.js')); if (dead) return dispose; loaded('code');
} catch (e) { if (dead) return dispose; fail(e); }
const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), V = (a) => v3(a[0], a[1], a[2]), small = Math.min(innerWidth, innerHeight) < 600;
try { renderer = new THREE.WebGLRenderer({ canvas: $('stage'), antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch (e) { fail(e); }
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
scene = new THREE.Scene(); const cam = new THREE.PerspectiveCamera(28, 1, 0.02, 60), man = grp(scene), hand = { l: grp(man), r: grp(man) };
const fontsReady = Promise.race([Promise.all([document.fonts.load("600 100px 'Grenze Gotisch'"), document.fonts.load("500 60px 'Grenze'"), document.fonts.load("600 60px 'Grenze'"), document.fonts.load("italic 500 60px 'Grenze'")]), new Promise((r) => setTimeout(r, 2500))]).then(() => loaded('fonts'));
const W = 0.24, H = 0.33, T = 0.036, C = 0.01, cW = W + 0.008, cH = H + 0.014, B = { W, H, T, C, cW, cH, strap: { x: cW + 0.001, z: -C / 2, side: T + C * 1.5 + 0.004, top: 0.066 } }; let fig, props;
try {
  let hilt, kitModel; [fig, hilt, kitModel] = await Promise.all([makeFigure(man).then((f) => { loaded('figure'); return f; }), makeHilt().then((h) => { loaded('hilt'); return h; }), makeKit().then((k) => { loaded('kit'); return k; }), fontsReady]); if (dead) return dispose; world = makeWorld({ sky: $('sky'), scene, small });
  props = makeProps({ renderer, man, hand, fig, hilt, kitModel, projects: PROJECTS, jobs: JOBS, pageW: small ? 1024 : 1536, B });
} catch (e) { fail(e); }
const reading = makeReading(fig, B), { book, inner, front, back, strap, tongue, ribbon, leaves, bend } = props;

// ---------- key poses. Vectors are in the figure's own space: +Z forward, +X the figure's left ----------
const PI = Math.PI;
const base = {
  yaw: [0], hip: [0, 0.9, 0], sp: [0, 0, 0], hd: [0, 0, 0], // body
  lh: [0.3, 0.83, 0.06], lf: [-0.1, -1, 0.15], ln: [-1, 0, 0], le: [0.5, 0, -1], rh: [-0.27, 0.86, 0.05], rf: [0, -1, 0.15], rn: [1, 0, 0], re: [-0.5, 0, -1], cu: [0.35, 0.35], gp: [0], // wrists, fingers, palms, elbows, curl, sword grip
  fl: [0.12, 0.07, 0.02], fr: [-0.12, 0.07, 0], kl: [0.15, 0, 1], kr: [-0.15, 0, 1], ty: [0.25, -0.25], tl: null, tr: null, ul: [0, 1, 0], ur: [0, 1, 0], // feet
  bp: [0.262, 0.99, 0.05], by: [0.02, 1, 0.12], bz: [1, 0, 0], bk: [1], // book: place, up, front, how present
  cp: [0, 1.15, 4.7], ct: [0, 0.9, 0], cu2: [0, 1, 0], sh: [0, 0], // camera
  kit: [0], ph: [0], st: [0], lp: [0], ru: [0], mc: [0], mb: [0], sa: [0], sp2: [0, 1.13, 0.33], sr: [0], ar: [0], fly: [0], spk: [0], // props, runes, circle, sword, armour, particles
};
const tucked = { bp: [0.222, 1.02, 0.085], lh: [0.3, 0.885, 0.1], lf: [-0.5, -0.8, 0.15], ln: [-0.85, 0.5, 0], le: [0.75, 0, -1] };
const read = (bp, bz, by) => ({ bp, bz, by, lh: [0.16, 1.2, 0.36], rh: [-0.16, 1.2, 0.36], lf: [0, 0.6, 0.6], rf: [0, 0.6, 0.6], ln: [-1, 0, 0], rn: [1, 0, 0], le: [0.7, -1, 0], re: [-0.7, -1, 0] });
const over = { yaw: [PI], ...read([0, 1.34, 0.43], [0, 0.82, -0.57], [0, 0.57, 0.82]), sp: [0.1, 0, 0], hd: [0.34, 0, 0], cp: [0, 2.72, -0.02], ct: [0, 1.32, -0.38], mc: [1], ru: [0.3], spk: [0.8] };
const away = { bk: [0], bp: [0.35, 1.0, 0.3], mb: [1] };
const grip = { ...away, yaw: [PI * 2], lh: [0.088, 1.185, 0.362], lf: [-1, 0.02, 0.06], ln: [0, 0, -1], le: [1, -0.3, 0.1], rh: [-0.088, 1.098, 0.362], rf: [1, 0.02, 0.06], rn: [0, 0, -1], re: [-1, -0.4, 0.1], gp: [1], hip: [0, 0.885, 0], hd: [0.07, 0, 0], fl: [0.17, 0.07, 0.03], fr: [-0.17, 0.07, 0], ty: [0.45, -0.45], sa: [1], ar: [1], mc: [1], spk: [1] };
const KEYS = [
  // 0 hero
  { ...tucked, rh: [-0.215, 0.965, -0.01], rf: [0.3, -0.5, 0.8], rn: [1, 0.15, -0.25], re: [-1, 0, -0.45], cu: [0.5, 0.5], hip: [0.02, 0.885, 0], sp: [-0.02, 0.06, -0.03], fl: [0.14, 0.07, 0.07], fr: [-0.1, 0.07, -0.03], ty: [0.45, -0.2], yaw: [0.12], cp: [0, 1.2, 5.5], ct: [0, 0.83, 0] },
  // 1 about: cross-legged with a model kit
  { hip: [0, 0.107, -0.05], sp: [0.24, 0, 0], hd: [0.34, 0, 0], lh: [0.085, 0.4, 0.3], rh: [-0.085, 0.4, 0.3], lf: [-0.35, 0.65, 0.55], rf: [0.35, 0.65, 0.55], ln: [-1, -0.1, 0], rn: [1, -0.1, 0], le: [1, -0.6, -0.2], re: [-1, -0.6, -0.2], cu: [0.75, 0.75], fl: [-0.05, 0.068, 0.315], fr: [0.05, 0.068, 0.21], kl: [1, 0.36, 0], kr: [-1, 0.36, 0], tl: [-0.78, -0.01, 0.62], ul: [0.5, 0.45, 0.75], tr: [0.78, -0.01, 0.62], ur: [-0.5, 0.45, 0.75], yaw: [-0.3], bp: [0.56, 0.035, 0.3], by: [0.3, 0, -1], bz: [0, 1, 0], cp: [0.5, 0.95, 3.9], ct: [0.05, 0.46, 0], sh: [0.2, 0.03], kit: [1], fly: [1] },
  // 2 picks up the book, 3 turns away, 4 camera over the head
  { hip: [0, 0.42, -0.12], sp: [0.75, -0.2, 0], hd: [-0.1, 0.3, 0], lh: [0.36, 0.28, 0.33], lf: [0.2, -0.6, 0.6], ln: [-0.8, 0.3, 0.2], rh: [-0.24, 0.45, 0.32], rf: [0.2, -0.6, 0.6], fl: [0.15, 0.07, 0.14], fr: [-0.14, 0.1, -0.2], kl: [0.4, 0.2, 1], kr: [-0.35, 0, 1], bp: [0.38, 0.2, 0.42], by: [0.2, 0.5, -0.8], bz: [0.4, 0.8, 0.3], yaw: [0.5], cp: [0.5, 1.1, 3.8], ct: [0, 0.65, 0], sh: [0.06, 0], fly: [0.7] },
  { yaw: [PI], ...read([0, 1.2, 0.36], [0, 0.6, -0.8], [0, 0.8, 0.6]), hd: [0.42, 0, 0], cp: [0.75, 1.75, 2.2], ct: [0, 1.28, -0.1], mc: [0.5], fly: [0.3], spk: [0.5] },
  over,
  // 5 book open; its camera is set in fit()
  { ...over, bp: [0, 1.34, 0.46], bz: [0, 0.94, -0.34], by: [0, 0.34, 0.94], hd: [0.3, 0, 0], ru: [1] },
  over,
  // 7 skills and education: phone
  { ...tucked, yaw: [PI * 2 - 0.28], hip: [0.02, 0.885, 0], sp: [0.04, 0, -0.03], hd: [0.36, -0.14, 0], rh: [-0.1, 1.13, 0.29], rf: [0.25, 1, 0.1], rn: [0.1, 0.25, -1], re: [-0.8, -1, 0], cu: [0.5, 0.45], fl: [0.14, 0.07, 0.07], fr: [-0.1, 0.07, -0.02], ty: [0.45, -0.1], cp: [0.1, 1.28, 4.2], ct: [0, 0.96, 0], sh: [0.2, 0], ph: [1], fly: [0.6] },
  // 8 services: laptop on a stone seat
  { yaw: [PI * 2], hip: [-0.1, 0.645, 0.04], sp: [0.16, 0, 0], hd: [0.3, 0, 0], lh: [-0.018, 0.725, 0.23], rh: [-0.182, 0.725, 0.23], lf: [-0.12, -0.05, 1], rf: [0.12, -0.05, 1], ln: [0, -1, 0], rn: [0, -1, 0], le: [1, -0.5, -0.3], re: [-1, -0.5, -0.3], cu: [0.4, 0.4], fl: [0.02, 0.07, 0.4], fr: [-0.24, 0.07, 0.46], kl: [0.12, 0.3, 1], kr: [-0.12, 0.3, 1], ty: [0.2, -0.2], bp: [0.2, 0.53, 0.03], by: [0.25, 0, -1], bz: [0, 1, 0], cp: [0.7, 1.2, 4.5], ct: [0, 0.72, 0.1], sh: [0.22, 0.02], st: [1], lp: [1], fly: [0.25] },
  // 9 stands up, light gathers
  { ...away, yaw: [PI * 2], hip: [0, 0.885, 0], sp: [-0.06, 0, 0], hd: [-0.16, 0, 0], lh: [0.2, 1.06, 0.32], lf: [-0.25, 0.25, 0.95], ln: [-0.3, 1, 0], le: [0.8, -1, 0], rh: [-0.2, 1.02, 0.32], rf: [0.25, 0.25, 0.95], rn: [0.3, 1, 0], re: [-0.8, -1, 0], cu: [0.22, 0.22], gp: [0.1], fl: [0.16, 0.07, 0.03], fr: [-0.16, 0.07, 0], ty: [0.4, -0.4], cp: [0.1, 1.15, 3.9], ct: [0, 1.05, 0], mc: [0.55], ar: [0.05], spk: [0.8] },
  // 10 the sword, close up; 11 the same pose from further away, with the projects around
  { ...grip, cp: [0, 1.38, 2.35], ct: [0, 1.39, 0.1] },
  { ...grip, cp: [0, 1.6, 5.65], ct: [0, 1.0, 0], sh: [0, 0.04] },
  // 12 contact: sword planted, hand held out
  { ...away, yaw: [PI * 2 + 0.12], hip: [0, 0.88, 0.03], sp: [0.1, 0.1, 0], hd: [-0.06, -0.1, 0.06], lh: [0.372, 1.157, 0.05], lf: [-0.08, -0.06, 1], ln: [0, -1, 0], le: [0.8, 0, -1], rh: [-0.13, 1.2, 0.5], rf: [0.12, 0.12, 1], rn: [0.35, 1, 0], re: [-0.7, -1, 0], cu: [0.5, 0.12], fl: [0.13, 0.07, 0.12], fr: [-0.12, 0.07, -0.08], cp: [-0.15, 1.3, 4.1], ct: [0, 1.0, 0.1], sh: [0.18, 0], sa: [1], sp2: [0.375, 1.0, 0.125], sr: [PI], fly: [0.15] },
].map((k) => ({ ...base, ...k })).map((k) => ({ ...k, tl: k.tl || [Math.sin(k.ty[0]), 0, Math.cos(k.ty[0])], tr: k.tr || [Math.sin(k.ty[1]), 0, Math.cos(k.ty[1])], hip: [k.hip[0], (k.hip[1] - 0.03) * 0.955, k.hip[2]] }));
const GRIP = [1.02, 1.32, 0.75, 0.03, 0.3, 0.5, 0.95]; // fingers round the sword
const names = Object.keys(base), size = (n) => (base[n] || [0, 0, 0]).length, at0 = {}; names.reduce((j, n) => { at0[n] = j; return j + size(n); }, 0);
const AMOUNTS = ['sr', 'bk', 'sa', 'ar', 'mc', 'ru', 'gp', 'mb', 'fly', 'spk', 'ph', 'lp', 'st', 'kit'];

// ---------- scroll position (in screens) to place in the story ----------
const PATH = [[0, 0], [0.35, 0], [1.2, 1], [1.95, 1], [3.1, 4], [4.9, 5], [8, 5], [9.5, 6], [10.3, 7], [11.3, 7], [12.1, 8], [13.2, 8], [14, 9], [14.7, 10], [15.1, 10], [15.8, 11], [16.15, 11], [16.85, 12], [17.1, 12]];
const END = 17.1, PS = 4.9, PN = JOBS.length, STEP = (8 - PS) / PN, RN = PROJECTS.length;
const SPOT = { hero: 0, about: 1.9, experience: PS + STEP * 0.6, skills: 10.8, services: 12.65, projects: 15.95, contact: END }, REST = [0, 1, 5, 7, 8, 10, 11, 12]; // where the menu's links land. about: after the kit is whole (it snaps together from 1.2 to 1.85)
const slope = PATH.map((q, i) => { if (!i || i === PATH.length - 1) return 0; const a = (q[1] - PATH[i - 1][1]) / (q[0] - PATH[i - 1][0]), b = (PATH[i + 1][1] - q[1]) / (PATH[i + 1][0] - q[0]); return a * b <= 0 ? 0 : 2 * a * b / (a + b); });
const story = (p) => { let i = 0; while (i < PATH.length - 2 && p > PATH[i + 1][0]) i++; const [x0, y0] = PATH[i], [x1, y1] = PATH[i + 1], h = x1 - x0, u = clamp((p - x0) / h), a = slope[i] * h, b = slope[i + 1] * h; return y0 + u * (a + u * (3 * (y1 - y0) - 2 * a - b + u * (a + b - 2 * (y1 - y0)))); };

let single = false, portrait = false, frames = [], cardPx = 600, ringAt = [0.8, 0.12, 1]; const wheel = { x: 0, v: 0, goal: null, wait: 0, stop: false, over: false, grab: null };
// the canvases are 100lvh tall (CSS), so a phone's browser bar sliding in and out does not resize them
const view = { w: innerWidth, h: innerHeight };
function fit() {
  const w = $('stage').clientWidth || innerWidth, h = $('stage').clientHeight || innerHeight; view.w = w; view.h = h; renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.75 : 2)); renderer.setSize(w, h, false); world.resize(w, h, devicePixelRatio);
  cam.aspect = w / h; portrait = w / h < 0.9; single = w / h < 1.05; root.classList.toggle('single', single);
  const tan = Math.tan(cam.fov * PI / 360), dist = Math.max((cH / (1 - (single ? 190 : 140) / h)) / 2 / tan, (single ? W * 1.06 : W * 2.12) / 2 / (tan * cam.aspect));
  frames = KEYS.map((k, i) => {
    const o = structuredClone(k);
    if (i === 5) { const n = v3(0, k.bz[1], -k.bz[2]).normalize(), c = v3(single ? W / 2 : 0, k.bp[1], -k.bp[2]); o.ct = c.toArray(); o.cp = c.addScaledVector(n, dist + T / 2).toArray(); o.cu2 = [0, k.by[1], -k.by[2]]; o.sh = [0, 0]; }
    else if (portrait) { const f = [1.8, 1.45, 1.4, 1.35, 1.6, 1, 1.6, 1.62, 1.55, 1.3, 1.02, 1.32, 1.66][i]; o.cp = o.cp.map((v, j) => k.ct[j] + (v - k.ct[j]) * f); o.sh = [i ? 0 : 0.1, [-0.215, 0.2, 0.1, 0, 0, 0, 0, 0.21, 0.23, 0.05, 0, 0.1, 0.205][i]]; }
    if (i === 11 && !portrait && cam.aspect < 1.45) { o.sh = [0, 0.09]; o.cp = o.cp.map((v, j) => k.ct[j] + (v - k.ct[j]) * 1.16); } // the text goes below the ring
    if (i === 11) { // the ring: as big as fits, with the front card inside the screen
      const D = Math.hypot(o.cp[1] - o.ct[1], o.cp[2] - o.ct[2]), k2 = 2 * tan * cam.aspect * 0.86, s = Math.min(1, k2 * D / (1.36 + k2 * 1.68)); ringAt = [portrait ? 0.72 : 0.79, 0.12, s]; cardPx = (2 * PI * 1.68 * s / RN) / (2 * tan * (D - 1.68 * s)) * h;
    }
    return names.flatMap((n) => o[n]);
  });
}
function sample(t) { // smooth curve through the key poses
  const i = Math.min(frames.length - 2, Math.floor(t)), u = t - i, g = (j) => frames[clamp(j, 0, frames.length - 1)], a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2), cur = {}; let j = 0;
  for (const n of names) cur[n] = Array.from({ length: size(n) }, () => { const m1 = (c[j] - a[j]) / 2, m2 = (d[j] - b[j]) / 2, e = 3 * (c[j] - b[j]) - 2 * m1 - m2, f = 2 * (b[j] - c[j]) + m1 + m2, r = b[j] + u * (m1 + u * (e + u * f)); j++; return r; });
  for (const n of AMOUNTS) { const s = b[at0[n]]; cur[n] = [s + (c[at0[n]] - s) * ss(0, 1, u)]; } // amounts must not overshoot
  return cur;
}

function pose(p, now) {
  const sec = reduce.matches ? 0 : now / 1000;
  const t = story(p), u = 1 - Math.abs(t - 5);
  // which spread is showing, and the page turning between two
  const q = clamp((p - PS) / STEP, 0, PN - 0.0001), pi = Math.floor(q), pf = q - pi, flip = pi < PN - 1 ? clamp((pf - 0.74) / 0.26) : 0, up = ss(0, 0.14, flip) * (1 - ss(0.84, 1, flip));
  const rd = reading(u, t > 5, up), { o, st } = rd, th = PI * (1 - o), k = sample(t); let cam5 = 0;
  // the hero's idle: breathing, a slow weight shift and a look round. It fades out before the walk starts, and stays still with reduced motion (sec is 0).
  // The one place the pose depends on time as well as the scroll position (home-page-plan, Limits). The feet stay planted; hips, hands and book move together
  const idle = sec ? 1 - ss(0, 0.3, p) : 0;
  if (idle > 0) {
    const br = Math.sin(sec * 1.45), sw = Math.sin(sec * 0.55), look = 0.16 * Math.sin(sec * 0.37) + 0.06 * Math.sin(sec * 0.91 + 1.3);
    const dx = 0.01 * sw * idle, dy = (0.0025 * br - 0.003 * Math.abs(sw)) * idle;
    for (const n of ['hip', 'lh', 'rh', 'bp']) k[n] = [k[n][0] + dx, k[n][1] + dy, k[n][2]];
    k.sp = [k.sp[0] - 0.015 * br * idle, k.sp[1] + 0.03 * sw * idle, k.sp[2] - 0.02 * sw * idle];
    k.hd = [k.hd[0] + 0.03 * Math.sin(sec * 0.6 + 2) * idle, k.hd[1] + look * idle, k.hd[2] + 0.02 * sw * idle];
  }
  if (u > 0) { cam5 = rd.cam; const c = sample(t <= 5 ? 4 + rd.cam : 6 - rd.cam); for (const n of ['cp', 'ct', 'cu2', 'sh']) k[n] = c[n]; k.ru = [0.3 + 0.7 * rd.cam]; } // the camera waits for the hands
  const step = (a, b) => { const x = clamp((t - a) / (b - a)); return Math.sin(PI * x) ** 2; }; man.rotation.y = k.yaw[0]; man.position.z = 0.62 * (step(7.05, 8) + step(8, 8.95)); // steps clear of the stones
  book.quaternion.copy(frame(V(k.by), V(k.bz))); book.position.set(...k.bp); inner.position.set(-W / 2 * (1 - o), 0, -T / 2 * (1 - o)); front.rotation.y = th; front.position.z = T * (1 - o);
  back.rotation.y = PI / 2 * (1 - o); back.position.set(-0.0032 * (1 - o), 0, (T / 2) * (1 - o) - (C + 0.002) * o);
  strap.rotation.y = tongue.rotation.y = -strapTurn(st); ribbon.visible = o < 0.2;
  rd.leaves.forEach((a, i) => bend(leaves[i], u > 0 && u < 1 ? a : 0, rd.stiff ? 0.2 : 0.7)); const fa = u > 0.99 ? PI * ss(0, 1, flip) : 0; bend(leaves[3], fa, 1.1); props.print(u < 1 ? (t > 5 ? 'close' : 'open') : 'read', pi, fa);
  props.update({ ...k, kb: [ss(1.2, 1.85, p)] }, sec, o, ss(2.6, 3.4, t) * (1 - ss(6.2, 6.9, t))); book.updateMatrix(); inner.updateMatrix();
  // hands: pose targets, blended to the book's own hand sequence while reading
  const wb = ss(2.45, 3, t) * (1 - ss(6, 6.6, t)), lh = V(k.lh), rh = V(k.rh), lf = V(k.lf), rf = V(k.rf), ln = V(k.ln), rn = V(k.rn), shape = (c) => curl(c).map((v, i) => v + (GRIP[i] - v) * k.gp[0]); let gl = shape(k.cu[0]), gr = shape(k.cu[1]), ll, lr;
  if (wb > 0) {
    const turn = (h, y, z) => v3(0, y, z).applyQuaternion(h.q).applyQuaternion(book.quaternion);
    const to = (h, a, f, n, g) => { a.lerp(h.p.clone().applyMatrix4(inner.matrix).applyMatrix4(book.matrix), wb); f.normalize().lerp(turn(h, 1, 0), wb); n.normalize().lerp(turn(h, 0, 1), wb); return g.map((v, i) => v + (h.s[i] - v) * wb); };
    gl = to(rd.L, lh, lf, ln, gl); gr = to(rd.R, rh, rf, rn, gr); ll = { a: rd.L.a, w: wb }; lr = { a: rd.R.a, w: wb };
  }
  const type = ss(0.3, 0.8, k.lp[0]); if (type > 0) { // fingertips rest on the keys; single fingers lift and tap, only while the visitor scrolls
    const keys = props.laptop.position.y + 0.0145, rest = (s, g, f, n) => { const q = frame(f, n); return keys - Math.min(...['Index', 'Middle', 'Ring', 'Pinky'].map((x) => fig.tip(s, x, g).applyQuaternion(q).y)); }, tap = (g, h) => [...g, ...[0, 1, 2, 3].map((i) => -0.3 * type * Math.max(0, Math.sin(p * 60 + i * 2.1 + h)) ** 2)];
    lh.y = Math.max(lh.y, rest(1, gl, lf, ln) * type + lh.y * (1 - type)); rh.y = Math.max(rh.y, rest(-1, gr, rf, rn) * type + rh.y * (1 - type)); gl = tap(gl, 0); gr = tap(gr, 1.3); }
  const fl = V(k.fl), fr = V(k.fr); fl.y = Math.max(0.065, fl.y); fr.y = Math.max(0.065, fr.y);
  fig.pose({ hip: V(k.hip), sp: k.sp, hd: k.hd, lh, lf, ln, le: V(k.le), rh, rf, rn, re: V(k.re), gl, gr, ll, lr, fl, fr, tl: V(k.tl), tr: V(k.tr), ul: V(k.ul), ur: V(k.ur), kl: V(k.kl), kr: V(k.kr) });
  hand.l.position.copy(lh); hand.r.position.copy(rh); hand.l.quaternion.copy(frame(lf, ln)); hand.r.quaternion.copy(frame(rf, rn));
  props.kit.position.copy(lh).add(rh).multiplyScalar(0.5).add(v3(0, 0.115, 0.05)); props.kit.rotation.y = 0.45 + (p - 1.8) * 1.5; // it turns while it is built, and shows its front once it is whole
  props.spin(ss(10.3, 11, t) * (1 - ss(11.05, 11.6, t)), wheel.x, ...ringAt);
  // camera, with a slight drift that follows the scroll
  const sway = 0.075 * Math.sin(p * 1.05) * (1 - ss(2.2, 3.4, t) * (1 - ss(6.3, 7, t))) * (1 - ss(13.8, 14.6, p)); cam.position.copy(V(k.cp).sub(V(k.ct)).applyAxisAngle(v3(0, 1, 0), sway).add(V(k.ct))); cam.up.set(...k.cu2); cam.lookAt(...k.ct);
  const { w, h } = view; cam.setViewOffset(w, h, -k.sh[0] * w, k.sh[1] * h, w, h); cam.updateMatrixWorld();
  fig.headVisible(!(cam5 > 0.62)); world.sun.shadow.intensity = 1 - ss(0.5, 0.85, cam5);
  world.update(t, p, sec, { fly: k.fly[0], spark: k.spk[0] * (1 - 0.7 * cam5), blue: k.mb[0], near: ss(0.2, 0.6, cam5) });
  return { t, u, pi, pf, flip, cam5 };
}

const infos = [...$('plist').children], copies = [...root.querySelectorAll('.copy[data-a]')].map((e) => ({ e, a: +e.dataset.a, b: +e.dataset.b, mid: e.classList.contains('side') }));
// text out of the story is transparent and lets clicks through, but stays in the page for screen readers and the Tab key (see the focusin handler)
const see = (e, k) => { e.style.opacity = k; e.classList.toggle('shown', k > 0.01); };
const PART = [['hero', -1], ['about', 0.8], ['experience', 2.6], ['skills', 9.7], ['services', 11.7], ['projects', 13.9], ['contact', 16.5]]; let part, rise = 0; const foot = root.querySelector('footer'); // rise = how far the footer has come up. where each section begins, for the menu
function text(p, s) {
  for (const { e, a, b, mid } of copies) { const i = ss(a - 0.22, a, p), x = ss(b, b + 0.2, p), y = (1 - i) * 34 - x * 34; see(e, i * (1 - x) * (e.id === 'contact' ? 1 - ss(0.03, 0.4, rise / foot.offsetHeight) : 1)); e.style.transform = mid && innerWidth > 760 && !portrait ? `translateY(calc(-50% + ${y}px))` : y && e.id !== 'projects' ? `translateY(${y}px)` : ''; }
  details(s);
  const here = PART.findLast(([, a]) => p >= a)[0]; if (here !== part) { part = here; root.querySelectorAll('.menu .big a').forEach((a) => a.hash.slice(1) === here ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); }
  root.style.setProperty('--c', s.t < 0.55 || s.t > 11.55 ? '#1b2044' : '#fff4de');
}

// ---------- the project ring: drag it, use the buttons, or let it turn ----------
// wheel.x = which card faces the visitor, in cards; it never jumps back to 0
const front0 = () => ((Math.round(wheel.x) % RN) + RN) % RN, toCard = (i) => i + RN * Math.round((wheel.x - i) / RN), drag = $('drag');
function details(s) { const on = s.t > 10.8 && s.t < 11.3, f = Math.abs(wheel.x - Math.round(wheel.x)); infos.forEach((e, i) => see(e, on && i === front0() ? 1 - ss(0.34, 0.5, f) : 0)); drag.hidden = !on; if (!on) wheel.grab = null; }
function roll(dt, now) {
  if (wheel.grab) return;
  if (wheel.goal !== null) { wheel.x += (wheel.goal - wheel.x) * (1 - Math.exp(-dt / 0.17)); if (Math.abs(wheel.goal - wheel.x) < 0.001) { wheel.x = wheel.goal; wheel.goal = null; wheel.v = 0; wheel.wait = now + 6000; } return; }
  // never stops by itself, but passes slower while a card faces the visitor
  const own = wheel.stop || wheel.over || reduce.matches || now < wheel.wait ? 0 : 0.16 * (1 - 0.65 * Math.cos(2 * PI * wheel.x)); wheel.v += (own - wheel.v) * (1 - Math.exp(-dt / 0.65)); wheel.x += wheel.v * dt;
}
on(drag, 'pointerdown', (e) => { if (e.button) return; drag.setPointerCapture(e.pointerId); wheel.grab = { x: e.clientX, t: e.timeStamp, far: 0 }; wheel.goal = null; wheel.v = 0; });
// which card is under the pointer, or -1
const pick = (e) => { const r = new THREE.Raycaster(); r.setFromCamera(new THREE.Vector2(e.clientX / view.w * 2 - 1, 1 - e.clientY / view.h * 2), cam); const h = r.intersectObjects(props.cards.map((c) => c.o))[0]; return h ? props.cards.findIndex((c) => c.o === h.object.parent) : -1; };
on(drag, 'pointermove', (e) => { if (!wheel.grab && e.pointerType === 'mouse') drag.style.cursor = pick(e) >= 0 ? 'pointer' : ''; });
on(drag, 'pointermove', (e) => { const g = wheel.grab; if (!g) return; const d = (e.clientX - g.x) / cardPx, dt = Math.max(4, e.timeStamp - g.t) / 1000; g.far += Math.abs(e.clientX - g.x); wheel.x -= d; wheel.v += (clamp(-d / dt, -5, 5) - wheel.v) * 0.35; g.x = e.clientX; g.t = e.timeStamp; });
const drop = (e) => { const g = wheel.grab; if (!g) return; wheel.grab = null; if (e.timeStamp - g.t > 90) wheel.v = 0;
  // a click (not a drag) on the card that faces the visitor opens it through its own link in #plist (a project page, or All projects for the last card); on any other card it turns that card to the front
  if (e.type === 'pointerup' && g.far < 6) { const i = pick(e); if (i < 0) return; if (i === front0() && Math.abs(wheel.x - Math.round(wheel.x)) < 0.3) infos[i]?.querySelector('a')?.click(); else wheel.goal = toCard(i); } };
on(drag, 'pointerup', drop); on(drag, 'pointercancel', drop);
for (const [id, d] of [['prev', -1], ['next', 1]]) on($(id), 'click', () => { wheel.goal = Math.round(wheel.goal ?? wheel.x) + d; });
on($('stop'), 'click', () => { wheel.stop = !wheel.stop; $('stop').textContent = wheel.stop ? 'Spin' : 'Stop'; });
// the Tab key moves the story to what it focuses: a project's link turns the ring to that card, any other story text brings its section
on(root, 'focusin', (e) => {
  const el = e.target; if (!(el instanceof Element)) return;
  const card = el.closest('#plist article'), ringPart = card || el.closest('#bar');
  if (ringPart) { const t = story(p); if (t < 10.8 || t > 11.3) go(SPOT.projects); const i = infos.indexOf(card); if (i >= 0 && i !== front0()) wheel.goal = toCard(i); return; }
  const c = el.closest('.copy[data-a]'); if (!c || +c.style.opacity > 0.5) return;
  const id = c.closest('section[id]')?.id; go(id && id in SPOT ? SPOT[id] : (+c.dataset.a + Math.min(+c.dataset.b, END)) / 2);
});
for (const [ev, v] of [['pointerenter', true], ['pointerleave', false], ['focusin', true], ['focusout', false]]) on($('plist'), ev, () => { wheel.over = v; });

// ---------- scrolling ----------
let p = 0, last = performance.now(), drawn = -1, lastDraw = 0, force = true, held = null, skip = 0;
// one screen of story = one svh (the track is (END + 1) * 100svh), not innerHeight: on phones innerHeight changes as the browser bar slides, and the story would jump
const track = $('track'), span = () => Math.max(1, track.offsetHeight * END / (END + 1)), want = () => clamp(scrollY / span()) * END, toY = (q) => q / END * span();
function go(q) { // near: just scroll. Far: a quick cut to dark, so the whole story does not rush past
  if (Math.abs(q - p) < 2.2) { scrollTo({ top: toY(q), behavior: 'instant' }); return; }
  $('fade').classList.add('on'); setTimeout(() => { if (dead) return; scrollTo({ top: toY(q), behavior: 'instant' }); p = want(); force = true; requestAnimationFrame(() => requestAnimationFrame(() => $('fade')?.classList.remove('on'))); }, 230);
}
root.querySelectorAll('a[href^="#"]').forEach((a) => on(a, 'click', (e) => { const k = a.hash.slice(1); if (k in SPOT) { e.preventDefault(); go(SPOT[k]); } }));
function tick(now) {
  if (!track.isConnected) { dispose(); return; } // the page left before React's cleanup ran (a route change or a dev reload)
  const dt = Math.min(0.05, (now - last) / 1000), w = held ?? want(); last = now;
  if (reduce.matches) { const t = story(w), r = REST.reduce((m, x) => Math.abs(x - t) < Math.abs(m - t) ? x : m); p = t === r ? w : PATH.filter((q) => q[1] === r).reduce((m, q) => Math.abs(q[0] - w) < Math.abs(m - w) ? q[0] : m, 99); } // only the resting poses
  else { p += (w - p) * (1 - Math.exp(-dt / 0.11)); if (Math.abs(w - p) < 0.0006) p = w; } // a short glide, then exactly the scroll position
  const up = Math.max(0, scrollY - span()); if (Math.abs(up - rise) > 0.5) { rise = up; force = true; }
  const still = p === drawn, t = story(p), ring = t > 10.3 && t < 11.6; if (ring) roll(dt, now);
  if (!document.hidden && (!still || force || ring || now - lastDraw > 14)) { const s = pose(p, now); if (!still || force) text(p, s); else if (ring) details(s); if (force || s.u < 0.2 || ++skip % 2 === 0) world.draw(cam, s.cam5 < 0.5); renderer.render(scene, cam); drawn = p; lastDraw = now; force = false; }
  if (!dead) raf = requestAnimationFrame(tick);
}
started = true; root.classList.add('js'); track.style.height = `${(END + 1) * 100}svh`; fit(); let ww = innerWidth, wh = $('stage').clientHeight; on(window, 'resize', () => { const h = $('stage').clientHeight; if (innerWidth === ww && h === wh) return; const q = p; fit(); force = true; scrollTo({ top: toY(q), behavior: 'instant' }); ww = innerWidth; wh = h; }); // a real resize (not the browser bar): refit and stay at the same place in the story
// draw each scene once so nothing stalls later. It is the slowest part of starting (about 0.9 s on a fast desktop), so the shaders compile in the background where the browser can,
// and the browser gets a frame between the drawings: the loader's ring keeps turning instead of freezing
const breathe = () => new Promise((r) => { const t = setTimeout(r, 60); requestAnimationFrame(() => { clearTimeout(t); setTimeout(r, 0); }); }); // a frame, or 60 ms in a hidden tab
pose(0, 0); try { await renderer.compileAsync(scene, cam); } catch { /* compiled on first draw instead */ } if (dead) return dispose;
for (const q of [0, 4.3, 5.5, 12.6, 14.4, 15.9]) { pose(q, 0); world.draw(cam, true); renderer.render(scene, cam); await breathe(); if (dead) return dispose; } leaves.forEach((l) => bend(l, 1.5, 1)); renderer.render(scene, cam); // draw each scene once so nothing stalls later
// a reload starts at the hero, even if the browser kept the scroll position or the address has a #section; the back button and links to a section keep theirs
const first = !booted; booted = true;
const nav = performance.getEntriesByType('navigation')[0], reloadedHere = first && nav?.type === 'reload' && new URL(nav.name).pathname === location.pathname; // the reload was of this page, not of a project page the visitor came from
if (reloadedHere) { if (location.hash) history.replaceState(null, '', location.pathname + location.search); scrollTo({ top: 0, behavior: 'instant' }); } // null: Next.js keeps its own state and its copy of the address
else if (location.hash.slice(1) in SPOT) scrollTo({ top: toY(SPOT[location.hash.slice(1)]), behavior: 'instant' });
loaded('warm'); p = want(); if (root.classList.contains('nogl')) { root.classList.remove('js'); hideLoader(); dispose(); return () => {}; }
if (process.env.NODE_ENV !== 'production') window.__home = { get p() { return p; }, get t() { return story(p); }, set(q) { held = q; p = q ?? p; force = true; }, story, wheel, THREE, fig, cam, scene, renderer, pose, world, props, man };
raf = requestAnimationFrame(tick); requestAnimationFrame(() => requestAnimationFrame(reveal)); // show the scene once its first frame is drawn
return dispose;
}
