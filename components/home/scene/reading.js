// Ported from the prototype in _scratch/spellbook-scene. Plain JavaScript on purpose: see wiki/decisions/0017.
// How two hands open and close the book.
// Everything is in the open book's own space: x = 0 is the spine, +X the right page, +Y up the page, +Z towards the reader.
// A hand is { p: wrist position, q: direction (its Y = fingers, its Z = palm), s: finger shape, a: the part that touches, seen from the wrist }.
// Finger shape: [knuckle, middle joint, tip joint, extra per finger towards the pinky, thumb towards the palm, thumb round an edge, fingers together]
import * as THREE from 'three';
import { frame } from './figure.js';

const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = (x) => Math.min(1, Math.max(0, x));
const ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); }; // also works downwards, with a > b
const soft = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * x * (x * (6 * x - 15) + 10); }; // slow start, slow landing
const lerp = (a, b, w) => a + (b - a) * w;
const hand = (p, f, n, s) => ({ p: v3(...p), q: frame(v3(...f), v3(...n)), s, a: v3(0, 0.07, 0) });
const mix = (a, b, w, bump) => { if (w <= 0) return a; if (w >= 1) return b; const p = a.p.clone().lerp(b.p, w); if (bump) p.addScaledVector(v3(...bump), Math.sin(Math.PI * w)); return { p, q: a.q.clone().slerp(b.q, w), s: a.s.map((v, i) => lerp(v, b.s[i], w)), a: a.a.clone().lerp(b.a, w) }; };
const lift = (h, wrap) => ({ ...h, s: h.s.map((v, i) => i === 5 ? v * wrap : v) });

const RELAX = [0.28, 0.35, 0.2, 0.05, 0.1, 0.1, 0.8], PINCH = [0.75, 0.5, 0.25, 0.1, 0.42, 0.15, 0.85], HOOK = [0.3, 0.32, 0.2, 0.03, 0.22, 0.1, 0.8], FLAT = [0.1, 0.12, 0.08, 0.02, 0.05, 0, 0.6];

// the strap: one piece goes up the side of the closed book, the second lies on the cover. Both turn by the same angle
export const strapTurn = (st) => lerp(-0.22, Math.PI / 2, 1 - st);

export function makeReading(fig, { W, T, C, cW, strap: STRAP }) {
  // s = 1 left hand, -1 right hand. The hand lies behind the book, fingers across the back, thumb over the edge at x = e
  const hold = (s, e, thick) => hand([e + s * 0.002, -0.148, -C - 0.02], [s * 0.34, 0.92, 0], [0, 0, 1], [0.04, 0.08, 0.08, 0.02, 0, thick > 0.04 ? 0.95 : 1.08, 0.55]);
  const aside = (s, e) => hand([e - s * 0.08, -0.165, 0.02], [s * 0.1, 0.97, -0.05], [s, 0, 0.25], RELAX); // beside the book, palm facing it
  const onTip = (s, finger, at, f, n, shape) => { const q = frame(v3(...f), v3(...n)), a = fig.tip(s, finger, shape); return { p: v3(...at).sub(a.clone().applyQuaternion(q)), q, s: shape, a }; }; // put a fingertip on a point
  const closedR = hold(-1, cW, 0.056), openR = hold(-1, cW, 0.028), closedL = hold(1, -C, 0.056), openL = hold(1, -cW, 0.028);

  function strap(st) { // thumb and index finger hold the strap near its button
    const a = strapTurn(st), at = [STRAP.x + STRAP.side * Math.cos(a) + 0.06 * Math.cos(2 * a), 0.01, STRAP.z + STRAP.side * Math.sin(a) + 0.06 * Math.sin(2 * a) + 0.004];
    return onTip(-1, 'Index', at, [lerp(-0.6, -0.35, st), lerp(0.72, 0.92, st), lerp(-0.4, -0.12, st)], [lerp(-0.45, -0.97, st), lerp(-0.1, -0.3, st), lerp(-0.88, -0.1, st)], PINCH);
  }
  function lid(o, x, y, z) { const th = Math.PI * (1 - o), c = Math.cos(th), s = Math.sin(th); return [x * c + z * s, y, -x * s + z * c + T * (1 - o)]; } // a point fixed to the front cover
  const turn = (o, x, y, z) => { const th = Math.PI * (1 - o), c = Math.cos(th), s = Math.sin(th); return [x * c + z * s, y, -x * s + z * c]; }; // a direction fixed to the front cover
  const out = (o) => { const th = Math.PI * (1 - o); return [-Math.sin(th), 0, -Math.cos(th)]; }; // the way the outside of the front cover faces

  function pull(o) { // right hand lifts the cover by its edge and swings it up
    const slide = ss(0.12, 0.6, o), at = lid(o, -lerp(cW + 0.009, W - 0.035, slide), -0.045 - 0.02 * slide, lerp(0.012, T / 2 + 0.01, slide));
    const f = turn(o, lerp(0.85, -0.5, ss(0, 0.9, o)), lerp(0.5, 0.88, ss(0, 0.5, o)), -0.06);
    return onTip(-1, 'Middle', at, f, out(o), HOOK.map((v, i) => lerp(v, FLAT[i], ss(0.45, 0.95, o))));
  }
  function carry(o) { // left hand brings the left half over, palm on the outside of the cover
    const w = 1 - o, slide = ss(0.15, 0.95, w), [x, y, z] = lid(o, lerp(-cW - 0.004, -0.015, slide), lerp(-0.148, -0.115, slide), -C - 0.026), n = out(o), a = openL;
    return { p: v3(x, y, z), q: frame(v3(...turn(o, lerp(0.34, -0.62, w), lerp(0.92, 0.8, w), -0.03)), v3(-n[0], 0, -n[2])), s: a.s.map((v, i) => lerp(v, FLAT[i], ss(0.1, 0.5, w))), a: v3(0, 0.07, 0) };
  }

  // u: 0 = closed in the hands, 1 = open and close to the reader. up: how far the thumbs are lifted to let a page turn
  return function read(u, closing, up = 0) {
    u = clamp(u); let L, R, o, st, cam, leaves;
    if (!closing) {
      st = soft(0.14, 0.27, u); o = soft(0.33, 0.71, u); cam = ss(0.44, 1, u);
      R = mix(closedR, aside(-1, cW), ss(0, 0.07, u)); R = mix(R, strap(st), ss(0.04, 0.14, u), [0.02, 0, 0.02]); R = mix(R, pull(Math.min(o, 0.56)), ss(0.26, 0.37, u), [0.015, 0, 0]);
      R = mix(R, aside(-1, cW), ss(0.53, 0.69, u), [0.03, 0, 0.05]); R = mix(R, openR, ss(0.68, 0.82, u)); // past the top, the left hand has the cover and the right hand goes back to its side
      L = lift(closedL, 1 - ss(0.27, 0.34, u)); L = mix(L, lift(carry(Math.max(o, 0.6)), ss(0.7, 0.8, u)), ss(0.36, 0.53, u), [-0.045, 0, -0.02]); // waits beside the spine until the cover comes over
      L = mix(L, openL, ss(0.72, 0.8, u));
      leaves = [0, 1, 2].map((i) => (0.62 - i * 0.16) * Math.sin(Math.PI * soft(0.44 + i * 0.035, 0.86 + i * 0.03, u))); // a few pages rise with the cover and fall back
    } else {
      const v = 1 - u; st = 1 - soft(0.66, 0.8, v); o = 1 - soft(0.1, 0.46, v); cam = ss(0.45, 1, u);
      L = mix(openL, carry(o), v > 0 ? 1 : 0); L = mix(L, aside(1, -C), ss(0.54, 0.66, v), [-0.02, 0, 0.02]); L = mix(L, closedL, ss(0.64, 0.76, v));
      R = lift(openR, 1 - ss(0.12, 0.24, v)); R = mix(R, aside(-1, cW), ss(0.46, 0.55, v)); R = mix(R, strap(st), ss(0.53, 0.65, v), [0.01, 0, 0]); R = mix(R, aside(-1, cW), ss(0.83, 0.91, v), [0.01, 0, 0.02]); R = mix(R, closedR, ss(0.89, 0.99, v));
      leaves = [0, 1, 2].map((i) => Math.max(0, Math.PI * o - (0.34 + i * 0.2) * Math.sin(Math.PI * o) - 0.5 * ss(0.5, 0.2, o))); // loose pages fall just ahead of the cover
    }
    for (const i of [1, 0]) if (leaves[i + 1] > 0.012 && !closing) leaves[i] = Math.max(leaves[i], leaves[i + 1] + 0.02);
    if (up) { L = lift(L, 1 - up * 0.75); R = lift(R, 1 - up * 0.75); }
    return { o, st, cam, leaves, stiff: closing, L, R };
  };
}
