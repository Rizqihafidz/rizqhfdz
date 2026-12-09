// Ported from the prototype in _scratch/spellbook-scene. Plain JavaScript on purpose: see wiki/decisions/0017.
// The owner's rigged model. Poses come in as hand, foot and body targets; this file turns them into bone rotations.
// Space: the figure's own, +Z forward, +X the figure's left, feet on y = 0.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const S = 1.02, HIP = 0.805; // model scale; height of the hip joints in the file
const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Q = () => new THREE.Quaternion();
const m4 = new THREE.Matrix4();
export const frame = (y, z) => { const Y = y.clone().normalize(), Z = z.clone().addScaledVector(Y, -z.dot(Y)).normalize(); return Q().setFromRotationMatrix(m4.makeBasis(v3().crossVectors(Y, Z), Y, Z)); };
const euler = (a, k = 1) => Q().setFromEuler(new THREE.Euler(a[0] * k, a[1] * k, a[2] * k));
const about = (axis, a) => Q().setFromAxisAngle(axis, a);

const model = (url) => new GLTFLoader().loadAsync(url);

export async function makeHilt() { // the sword's hilt, also from Meshy
  const tl = new THREE.TextureLoader(), tex = async (u) => { const t = await tl.loadAsync(u); t.flipY = false; t.anisotropy = 8; return t; }, [g, map, normal, metal] = await Promise.all([model('/models/hilt.glb'), tex('/models/hilt-color.webp'), tex('/models/hilt-normal.webp'), tex('/models/hilt-metal.webp')]);
  map.colorSpace = THREE.SRGBColorSpace; let geometry; g.scene.traverse((o) => { if (o.isMesh) geometry = o.geometry; }); return { geometry, map, normal, metal };
}

export async function makeKit() { // the model kit from Meshy, cut into seven parts: head, chest, hips, arms, legs
  const tl = new THREE.TextureLoader(), tex = async (u) => { const t = await tl.loadAsync(u); t.flipY = false; t.anisotropy = 4; return t; }, [g, map, normal, metal] = await Promise.all([model('/models/kit.glb'), tex('/models/kit-color.webp'), tex('/models/kit-normal.webp'), tex('/models/kit-metal.webp')]);
  map.colorSpace = THREE.SRGBColorSpace; const parts = []; g.scene.traverse((o) => { if (o.isMesh) parts.push({ name: o.name, geometry: o.geometry }); }); return { parts, map, normal, metal };
}

// finger shape for the simple poses: one number from open (0) to fist
export const curl = (c) => [0.85 * c, 1.05 * c, 0.8 * c, 0, 0.12 + c * 0.3, 0, 0.75];

export async function makeFigure(parent) {
  const tl = new THREE.TextureLoader(), tex = async (u, color) => { const t = await tl.loadAsync(u); t.flipY = false; t.anisotropy = 8; if (color) t.colorSpace = THREE.SRGBColorSpace; return t; };
  const [gltf, map, normalMap, roughnessMap] = await Promise.all([model('/models/me.glb'), tex('/models/me-color.webp', true), tex('/models/me-normal.webp'), tex('/models/me-rough.webp')]);
  const root = gltf.scene, B = {}; let mesh;
  root.traverse((o) => { if (o.isSkinnedMesh) mesh = o; if (o.isBone) B[o.name.replace('mixamorig', '')] = o; });
  mesh.material = new THREE.MeshStandardMaterial({ map, normalMap, roughnessMap, metalness: 0, normalScale: new THREE.Vector2(1, -1) });
  mesh.material.color.setRGB(1.42, 1.36, 1.3); // the stage light is warm and fairly dim; lift the photo-like texture to match the props
  mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false;

  // The auto-rig lets the shin pull on the hem of the shorts, which flares the cuff when the knee bends. Give that pull back to the thigh.
  { const g = mesh.geometry, p = g.attributes.position, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, id = (n) => mesh.skeleton.bones.findIndex((b) => b.name === 'mixamorig' + n);
    for (const N of ['Left', 'Right']) { const thigh = id(N + 'UpLeg'), shin = id(N + 'Leg');
      for (let i = 0; i < p.count; i++) { const x = Math.min(1, Math.max(0, (p.getY(i) - 0.485) / 0.035)); if (!x) continue; let a = -1, b = -1; for (let c = 0; c < 4; c++) { if (!sw.getComponent(i, c)) continue; if (si.getComponent(i, c) === shin) a = c; if (si.getComponent(i, c) === thigh) b = c; }
        if (a < 0) continue; const w = sw.getComponent(i, a); if (b < 0) { if (x === 1) si.setComponent(i, a, thigh); continue; } sw.setComponent(i, a, w * (1 - x)); sw.setComponent(i, b, Math.min(1, sw.getComponent(i, b) + w * x)); } } }

  // rest pose, in figure space before scaling
  root.updateMatrixWorld(true);
  const R = {}; for (const [n, b] of Object.entries(B)) R[n] = { b, p: b.getWorldPosition(v3()), q: b.getWorldQuaternion(Q()), l: b.quaternion.clone(), up: b.parent.isBone ? b.parent.name.replace('mixamorig', '') : null };
  const restInv = Object.fromEntries(Object.entries(B).map(([n, b]) => [n, b.matrixWorld.clone().invert()]));
  const now = {}; // bone -> { p, q } in figure space for this frame
  const put = (n, q) => { const r = R[n], u = now[r.up]; const p = u ? r.b.position.clone().multiplyScalar(S).applyQuaternion(u.q).add(u.p) : r.b.position.clone().multiplyScalar(S); r.b.quaternion.copy(u ? u.q.clone().invert().multiply(q) : q); return (now[n] = { p, q: q.clone() }); };
  const turn = (n, d) => put(n, d.clone().multiply(R[n].q)); // d = rotation away from the rest pose
  const posOf = (n) => R[n].b.position.clone().multiplyScalar(S).applyQuaternion(now[R[n].up].q).add(now[R[n].up].p);

  const side = (s) => {
    const N = s > 0 ? 'Left' : 'Right', p = (n) => R[N + n].p, d = (a, b) => p(b).clone().sub(p(a)).normalize();
    const along = p('Hand').clone().sub(p('Arm')), e = p('ForeArm').clone().sub(p('Arm')), elbow = e.addScaledVector(along, -e.dot(along) / along.lengthSq()).normalize();
    const palm = p('HandIndex1').clone().sub(p('Hand')).cross(p('HandPinky1').clone().sub(p('Hand'))).normalize(); if (palm.z > 0) palm.negate();
    const len = (a, b) => p(a).distanceTo(p(b)) * S, fd = d('Hand', 'HandMiddle1'), knee = v3(s * 0.12, 0, 1), toe = v3(s * 0.27, 0, 1).normalize();
    const inv = (y, z) => frame(y, z).invert();
    // finger hinges, stored in each bone's parent space
    const mid = d('HandMiddle1', 'HandMiddle3'), fingers = [];
    for (const f of ['Index', 'Middle', 'Ring', 'Pinky']) {
      const a = d(`Hand${f}1`, `Hand${f}3`), flat = a.clone().addScaledVector(palm, -a.dot(palm)).normalize(), m = mid.clone().addScaledVector(palm, -mid.dot(palm)).normalize();
      const spread = Math.atan2(flat.clone().cross(m).dot(palm), flat.dot(m)), hinge = a.clone().cross(palm).normalize();
      for (const k of [1, 2, 3]) { const r = R[`${N}Hand${f}${k}`], i = R[r.up].q.clone().invert(); fingers.push({ r, k, f, i: ['Index', 'Middle', 'Ring', 'Pinky'].indexOf(f), H: hinge, P: palm, p: p(`Hand${f}${k}`), next: p(`Hand${f}${k + 1}`), spread, hinge: hinge.clone().applyQuaternion(i), palm: palm.clone().applyQuaternion(i) }); }
    }
    const thumb = [1, 2, 3].map((k) => { const r = R[`${N}HandThumb${k}`], a = d('HandThumb1', 'HandThumb3'), to = p('HandMiddle2').clone().addScaledVector(palm, 0.05).sub(p('HandThumb1')).normalize(); const i = R[r.up].q.clone().invert(), out = p('HandIndex1').clone().sub(p('HandPinky1')).normalize(); return { r, share: [0, 1, 0.55, 0.45][k], ax: a.cross(to).normalize().applyQuaternion(i), wrap: out.cross(palm).normalize().applyQuaternion(i) }; });
    return { N, s, wrist: p('Hand'), ua: len('Arm', 'ForeArm'), fa: len('ForeArm', 'Hand'), ul: len('UpLeg', 'Leg'), ll: len('Leg', 'Foot'), iu: inv(d('Arm', 'ForeArm'), elbow), il: inv(d('ForeArm', 'Hand'), elbow), ih: inv(fd, palm), tu: inv(d('UpLeg', 'Leg'), knee), tl: inv(d('Leg', 'Foot'), knee), toe: Math.atan2(toe.x, toe.z), fingers, thumb };
  };
  const L = side(1), Rt = side(-1);

  function solve(a, target, pole, l1, l2) { // two-bone solve; pulls the target inside reach if needed
    const d = target.clone().sub(a); let n = d.length(); const mx = (l1 + l2) * 0.998; if (n > mx) { target.copy(a).addScaledVector(d, mx / n); n = mx; } d.normalize();
    const x = (l1 * l1 - l2 * l2 + n * n) / (2 * n), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)), p = pole.clone().addScaledVector(d, -pole.dot(d)).normalize();
    const k = a.clone().addScaledVector(d, x).addScaledVector(p, h); const u = k.clone().sub(a).normalize(), f = target.clone().sub(k).normalize(), hinge = d.cross(p);
    return [u, f, hinge.clone().cross(u), hinge.clone().cross(f)]; // each half of the limb, and which way its outer side of the joint faces
  }
  // A real wrist bends sideways about 30 degrees and up or down about 65. If a pose asks for more, turn the hand and move the wrist, but keep the touching point (anchor) where it is.
  const SIDE = 0.52, FLEX = 1.1, bend = { Left: [0, 0], Right: [0, 0] };
  function natural(o, shoulder, target, F, N, pole, anchor, w) {
    const f0 = F.clone().normalize(), n0 = N.clone().addScaledVector(f0, -N.dot(f0)).normalize(), at = anchor.clone().applyQuaternion(frame(f0, n0)).add(target), f = f0.clone(), n = n0.clone(), p = target.clone();
    for (let i = 0; i < 6; i++) {
      const d = solve(shoulder, p.clone(), pole, o.ua, o.fa)[1]; n.copy(n0); f.copy(f0);
      let fp = d.clone().addScaledVector(n, -d.dot(n)), up = Math.atan2(d.dot(n), fp.length()); const over = up - Math.min(FLEX, Math.max(-FLEX, up));
      if (over) { const ax = fp.clone().normalize().cross(n); n.applyAxisAngle(ax, over); f.applyAxisAngle(ax, over); fp = d.clone().addScaledVector(n, -d.dot(n)); }
      fp.normalize(); const dev = Math.atan2(fp.clone().cross(f).dot(n), fp.dot(f)), c = Math.min(SIDE, Math.max(-SIDE, dev)); bend[o.N] = [dev, up]; f.copy(fp).applyAxisAngle(n, c);
      p.copy(at).sub(anchor.clone().applyQuaternion(frame(f, n)));
    }
    target.lerp(p, w); F.copy(f0.lerp(f, w)); N.copy(n0.lerp(n, w));
  }
  function arm(o, chest, target, fingersTo, palmTo, pole, g, lim) { // g = finger shape, see reading.js. lim = { a: anchor, w: how strongly the wrist limits apply }
    const n = (x) => o.N + x; turn(n('Shoulder'), chest);
    // the shoulder blade follows the hand a little, so the sleeve does not pinch when reaching
    const a0 = posOf(n('Arm')), reach = target.clone().sub(a0).normalize(), rest = v3(o.s * 0.45, -0.9, 0).applyQuaternion(chest).normalize(), swing = Q().setFromUnitVectors(rest, reach); turn(n('Shoulder'), Q().slerp(swing, 0.13).multiply(chest));
    if (lim && lim.w > 0) natural(o, posOf(n('Arm')), target, fingersTo, palmTo, pole, lim.a, lim.w);
    const [u, f, pu, pf] = solve(posOf(n('Arm')), target, pole, o.ua, o.fa);
    put(n('Arm'), frame(u, pu).multiply(o.iu).multiply(R[n('Arm')].q));
    const low = frame(f, pf).multiply(o.il), hand = frame(fingersTo, palmTo).multiply(o.ih), rel = hand.clone().multiply(low.clone().invert());
    // share the wrist's twist with the forearm; -60 to 300 degrees is the way a real forearm turns
    let tw = 2 * Math.atan2(v3(rel.x, rel.y, rel.z).dot(f), rel.w) * -o.s; tw = ((tw + Math.PI * 7 / 3) % (Math.PI * 2)) - Math.PI / 3;
    put(n('ForeArm'), about(f, tw * 0.5 * -o.s).multiply(low).multiply(R[n('ForeArm')].q));
    put(n('Hand'), hand.multiply(R[n('Hand')].q));
    for (const x of o.fingers) { const q = about(x.hinge, g[x.k - 1] + (x.k === 1 ? g[3] * x.i + (g[7 + x.i] || 0) : 0)); // g[7] to g[10]: extra for one finger, for typing
      if (x.k === 1) q.multiply(about(x.palm, x.spread * g[6])); x.r.b.quaternion.copy(q.multiply(x.r.l)); }
    for (const x of o.thumb) x.r.b.quaternion.copy(about(x.wrap, g[5] * x.share).multiply(about(x.ax, g[4])).multiply(x.r.l));
  }
  function leg(o, foot, toe, top, pole) { // toe = where the toes point, top = where the laces face
    const n = (x) => o.N + x, sole = frame(top, toe), target = v3(0, 0.053, -0.035).applyQuaternion(sole).add(foot);
    const [u, f, pu, pf] = solve(posOf(n('UpLeg')), target, pole, o.ul, o.ll);
    put(n('UpLeg'), frame(u, pu).multiply(o.tu).multiply(R[n('UpLeg')].q)); put(n('Leg'), frame(f, pf).multiply(o.tl).multiply(R[n('Leg')].q));
    put(n('Foot'), sole.multiply(about(v3(0, 1, 0), -o.toe)).multiply(R[n('Foot')].q));
  }

  // ---------- glasses, modelled in the file's own units and hung on the head ----------
  const specs = new THREE.Group(); {
    const wire = new THREE.MeshStandardMaterial({ color: '#15110f', roughness: 0.35, metalness: 0.3 }), glass = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.05, transparent: true, opacity: 0.1, depthWrite: false });
    const tube = (pts, r, closed = false) => { const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, closed, 'centripetal'), closed ? 72 : 28, r, 8, closed), wire); m.castShadow = false; return m; };
    const rim = [[-27, 7], [-21, 19], [-4, 22.5], [16, 21.5], [27, 13], [28.5, -2], [20, -18], [4, -24], [-13, -21.5], [-24, -8]];
    for (const s of [-1, 1]) {
      const g = new THREE.Group(); g.position.set(s * 0.0365 + 0.001, 1.541, 0.1155); g.rotation.set(-0.06, s * 0.14, 0); g.scale.setScalar(0.95);
      g.add(tube(rim.map(([x, y]) => v3(s * x / 1000, y / 1000, 0)), 0.00125, true));
      const c = new THREE.CatmullRomCurve3(rim.map(([x, y]) => v3(s * x / 1000, y / 1000, 0)), true, 'centripetal').getPoints(60).map((p) => new THREE.Vector2(p.x, p.y)); const l = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(c)), glass); glass.side = THREE.DoubleSide; g.add(l); specs.add(g);
      specs.add(tube([v3(s * 0.0625, 1.5535, 0.112), v3(s * 0.073, 1.554, 0.106), v3(s * 0.0805, 1.5545, 0.085), v3(s * 0.087, 1.554, 0.04), v3(s * 0.0915, 1.552, 0.0), v3(s * 0.0915, 1.541, -0.022)], 0.00125));
    }
    specs.add(tube([v3(-0.0105, 1.549, 0.1192), v3(-0.004, 1.5525, 0.1225), v3(0.006, 1.5525, 0.1225), v3(0.0125, 1.549, 0.1192)], 0.00125));
  }
  specs.applyMatrix4(B.Head.matrixWorld.clone().invert()); B.Head.add(specs);
  root.scale.setScalar(S); parent.add(root);

  return {
    root, specs, now, B, bend, rest: (n) => R[n].p.clone(), restInv: (n) => restInv[n].clone(), // rest pose in the file's own units, for hanging things on bones
    tip(s, finger, g) { // where a fingertip is, from the wrist, in the hand's own directions (Y = fingers, Z = palm)
      const o = s > 0 ? L : Rt, c = o.fingers.filter((x) => x.f === finger), q = Q(), at = c[0].p.clone().sub(o.wrist);
      for (const x of c) { q.multiply(about(x.H, g[x.k - 1] + (x.k === 1 ? g[3] * x.i + (g[7 + x.i] || 0) : 0))); if (x.k === 1) q.multiply(about(x.P, x.spread * g[6])); at.add(x.next.clone().sub(x.p).multiplyScalar(x.k === 3 ? 1.35 : 1).applyQuaternion(q)); }
      return at.multiplyScalar(S).applyQuaternion(o.ih);
    },
    headVisible(on) { B.Head.scale.setScalar(on ? 1 : 0.001); specs.visible = on; },
    pose(k) { // k.hip is the height of the hips; everything else is a target in figure space
      B.Hips.position.copy(R.Hips.p).add(v3(k.hip.x / S, k.hip.y / S - HIP, k.hip.z / S));
      put('Hips', euler(k.pel || [0, 0, 0]).multiply(R.Hips.q));
      turn('Spine', euler(k.sp, 0.4)); turn('Spine1', euler(k.sp, 0.75)); const chest = euler(k.sp); turn('Spine2', chest);
      turn('Neck', chest.clone().multiply(euler(k.hd, 0.45))); turn('Head', chest.clone().multiply(euler(k.hd)));
      arm(L, chest, k.lh, k.lf, k.ln, k.le, k.gl, k.ll); arm(Rt, chest, k.rh, k.rf, k.rn, k.re, k.gr, k.lr);
      leg(L, k.fl, k.tl, k.ul, k.kl); leg(Rt, k.fr, k.tr, k.ur, k.kr);
    },
  };
}
