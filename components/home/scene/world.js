// Ported from the prototype in _scratch/spellbook-scene. Plain JavaScript on purpose: see wiki/decisions/0017.
// The world around the figure: sky, floating islands, ground, light and drifting particles.
// The sky and far islands draw on their own canvas, behind the page's big words. Everything else draws in front of them.
import * as THREE from 'three';

const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const hash = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
const noise = (x, y, z) => { const i = [Math.floor(x), Math.floor(y), Math.floor(z)], f = [x - i[0], y - i[1], z - i[2]].map((v) => v * v * (3 - 2 * v)); let r = 0; for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) for (let c = 0; c < 2; c++) r += hash(i[0] + a, i[1] + b, i[2] + c) * (a ? f[0] : 1 - f[0]) * (b ? f[1] : 1 - f[1]) * (c ? f[2] : 1 - f[2]); return r; };

// One row per key pose. Colours: zenith, middle, horizon, cloud. Then cloud amount, stars, aurora, light shaft, sun x, sun y, sun strength, horizon height.
const SKY = [
  ['#4f86cc', '#a9c4e8', '#ffdcbc', '#fffaf2', 0.8, 0, 0, 0, 0.82, 0.44, 0.22, 0.3], // hero: dawn above the clouds
  ['#241f4f', '#7c3f72', '#f08a5c', '#e89a8c', 0.5, 0.35, 0, 0, 0.2, 0.36, 0.8, 0.3], // about: dusk
  ['#171a44', '#43306a', '#a3556f', '#8a5a86', 0.45, 0.6, 0, 0, 0.2, 0.28, 0.4, 0.3],
  ['#0a0d28', '#151d4a', '#3a3a78', '#3a4380', 0.35, 1, 0.1, 0, 0.2, 0.2, 0.1, 0.3],
  ['#050718', '#0b1030', '#18204e', '#1f2a5c', 0.25, 1, 0.1, 0, 0.5, 0.2, 0, 0.3], // the book: deep night
  ['#040614', '#080c26', '#121a40', '#182250', 0.2, 1, 0, 0, 0.5, 0.2, 0, 0.3],
  ['#050a1e', '#0b1638', '#17345a', '#1f3a66', 0.25, 1, 0.4, 0, 0.5, 0.2, 0, 0.3],
  ['#071230', '#0f3350', '#2b7a80', '#3a6f8a', 0.35, 1, 1, 0, 0.8, 0.6, 0.12, 0.32], // skills: aurora
  ['#1c2258', '#4c4a94', '#b08fc0', '#a79ad0', 0.6, 0.4, 0.15, 0, 0.72, 0.42, 0.35, 0.34], // services: before dawn
  ['#141a44', '#2c3a80', '#6f86c8', '#8ea2dc', 0.6, 0.3, 0, 0.45, 0.5, 0.9, 0.3, 0.32],
  ['#0f1538', '#26357c', '#6b8ad8', '#9db4ea', 0.5, 0.15, 0, 1, 0.5, 1, 0.5, 0.3], // sword: a shaft of light
  ['#111a44', '#2a3d86', '#7d9ae0', '#a9bdf0', 0.6, 0.15, 0, 0.8, 0.5, 1, 0.4, 0.32],
  ['#6aa2d8', '#f6cfae', '#ffc27a', '#fff2dc', 0.78, 0, 0, 0, 0.16, 0.36, 0.4, 0.3], // contact: sunrise
];
// Light per key: sky fill, ground fill, fill strength, sun colour, sun strength, sun x y z, rim colour, rim strength
const LIGHT = [
  ['#e6efff', '#b99a86', 2.1, '#ffe7c8', 2.7, 2.4, 4.2, 3, '#ffd0a0', 1.6], ['#c0b0e4', '#8a5a5c', 1.75, '#ffc49a', 2.2, -3, 2.8, 2.8, '#ff9a6a', 2.4],
  ['#8f90d8', '#6a4658', 1.4, '#e89a88', 1.9, -2.4, 3.6, 2.2, '#c08aff', 1.8], ['#7f92e0', '#3b3a66', 1.35, '#b7c6ff', 1.6, -1, 4.6, 1.6, '#8fb0ff', 1.8],
  ['#a6b4f2', '#4a466e', 1.45, '#ffeed6', 1.5, 0.9, 5, 1, '#8fb0ff', 1.6], ['#c6cdf4', '#55506e', 1.45, '#fff0da', 1.5, 0.6, 5, 0.4, '#8fb0ff', 1.2],
  ['#8fa2ee', '#3a3a6a', 1.4, '#cfd8ff', 1.5, 0.9, 5, 1, '#7fe0e0', 1.6], ['#9fd0e8', '#2c5560', 1.7, '#d8f0ff', 1.9, 2.2, 4.4, 3, '#66f0d0', 2.4],
  ['#c3bdf4', '#75608c', 1.8, '#ffdcd0', 2.1, 2.6, 4, 3, '#e0a8ff', 1.9], ['#aab8f8', '#4a548c', 1.6, '#e4ecff', 2.0, 0.8, 5, 2.6, '#8fb4ff', 2.6],
  ['#bcc8ff', '#5a66a8', 1.75, '#f2f6ff', 2.5, 0.6, 4.6, 3.2, '#8fb4ff', 3.4], ['#b4c2ff', '#485694', 1.6, '#f2f6ff', 2.5, 0.8, 5.2, 2.8, '#8fb4ff', 3],
  ['#f2e6dc', '#c08a5a', 2.0, '#ffd69a', 3, -2.6, 3.8, 3, '#ffcf8a', 1.8],
];
const DIM = [1, 0.82, 0.62, 0.34, 0.2, 0.14, 0.2, 0.5, 0.72, 0.5, 0.42, 0.46, 1]; // how much of its daylight colour the grass keeps
const hex = (c) => { const k = new THREE.Color(c); return [k.r, k.g, k.b]; }, raw = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255);
const flat = (rows, conv) => rows.map((r) => r.flatMap((x) => typeof x === 'string' ? conv(x) : x));
const SK = flat(SKY, raw), LI = flat(LIGHT, hex), at = (rows, t) => { const i = Math.min(rows.length - 2, Math.max(0, Math.floor(t))), f = Math.min(1, Math.max(0, t - i)), w = f * f * (3 - 2 * f); return rows[i].map((v, j) => v + (rows[i + 1][j] - v) * w); };

const FRAG = `precision highp float;varying vec2 v;uniform vec3 top,mid,low,cl;uniform float amt,star,aur,shaft,sx,sy,si,hor,time,shift,asp;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,r=0.;for(int i=0;i<OCT;i++){r+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return r;}
// a shooting star now and then: a short bright line that runs and fades
float meteor(vec2 q,float k){float T=4.6+k*2.7,c=time/T+k*.37,i=floor(c),f=fract(c)*T;if(f>1.1)return 0.;vec2 a=vec2((h(vec2(i,k+1.))-.5)*asp*1.1,.62+.34*h(vec2(i,k+5.))),d=normalize(vec2(h(vec2(i,k+9.))>.5?1.:-1.,-.42));a+=d*f*.62;vec2 r=q-a;float l=dot(r,-d),w=abs(dot(r,vec2(d.y,-d.x)));return smoothstep(.0035,0.,w)*smoothstep(0.,.004,l)*smoothstep(.2,0.,l)*smoothstep(0.,.15,f)*smoothstep(1.1,.6,f);}
void main(){vec2 q=vec2((v.x-.5)*asp,v.y);float y=q.y-hor;vec2 sun=vec2((sx-.5)*asp,sy);float sd=length(q-sun);
 vec3 c=mix(low,mid,smoothstep(0.,.3,y));c=mix(c,top,smoothstep(.22,.8,y));
 if(star>0.01&&y>0.){float ra=time*.0045;vec2 rq=q-vec2(0.,1.5);rq=mat2(cos(ra),sin(ra),-sin(ra),cos(ra))*rq;vec2 g=rq*70.;vec2 id=floor(g);float r=h(id);vec2 o=vec2(h(id+7.),h(id+3.))*.7+.15;float d=length(fract(g)-o);float s=step(.86,r)*smoothstep(.1+.07*h(id+9.),0.,d)*(.55+.45*sin(time*(1.2+h(id+5.)*2.6)+h(id+2.)*40.));c+=s*star*smoothstep(0.,.25,y)*vec3(.95,.97,1.);c+=star*smoothstep(.05,.3,y)*(meteor(q,0.)+meteor(q,1.))*vec3(.9,.95,1.);}
 if(aur>0.01){for(int i=0;i<2;i++){float k=float(i);float w=fbm(vec2(q.x*1.3+k*4.+time*.05,time*.04+k));float base=.22+.2*k+.32*(w-.5);float d=y-base;float cur=smoothstep(0.,.03,d)*exp(-max(d,0.)*(5.-k));float ray=.45+.75*n(vec2(q.x*16.+w*9.+time*.22,time*.3+k*8.));c+=aur*cur*ray*mix(vec3(.1,.85,.62),vec3(.35,.35,.95),clamp(d*3.,0.,1.))*.62;}}
 c+=si*low*(exp(-sd*5.)*.75+exp(-sd*1.7)*.28);
 float a=abs(y);vec2 P=vec2(q.x,1.)/(a+.11);P*=y>0.?.62:.8;P+=vec2(time*.055+shift*.1,time*.016+shift*.16+(y>0.?0.:9.));
 float w=fbm(P*.7+3.-vec2(time*.03,time*.012));float f=fbm(P*1.15+w*.9);vec2 L=normalize(sun-q+vec2(.001,.3));float f2=fbm((P+L*.22*(y>0.?1.:-1.))*1.15+w*.9);
 float lit=clamp(.5+(f-f2)*2.8,0.,1.);float edge=y>0.?1.-amt*.72:.22;float cov=smoothstep(edge-.08,edge+.26,f);
 vec3 shade=mix(mid,top,.45)*.9+cl*.12;vec3 cc=mix(shade,cl+low*si*.16,lit);float haze=exp(-a*9.);cc=mix(cc,low,haze*.85);
 c=mix(y>0.?c:mix(low,mid,.45),cc,cov*(y>0.?smoothstep(.0,.16,y)*.94:.96));
 c=mix(c,low,max(haze*(y>0.?.35:.6),exp(-a*34.)));
 if(shaft>0.01){float b=exp(-pow(abs(q.x)/(.16+.3*(1.-v.y)),2.));c+=shaft*b*(.2+.5*v.y)*vec3(.72,.82,1.);
  vec2 e=q-vec2(0.,.42);float an=atan(e.x,e.y),rd=length(e);float s1=n(vec2(an*26.+rd*3.,rd*3.4-time*.75));float s2=n(vec2(an*54.-rd*2.,rd*5.-time*1.2+9.));float st=smoothstep(.8,.97,s1)+.7*smoothstep(.84,.98,s2);c+=shaft*st*smoothstep(.22,.65,rd)*mix(vec3(.2,.42,1.),vec3(.8,.9,1.),s2)*.5;}
 c+=(h(v*913.+fract(time))-.5)/190.;gl_FragColor=vec4(c,1.);}`;

// ---------- islands ----------
function islandGeo(R, depth, o = {}) {
  const A = o.seg || 84, pos = [], col = [], idx = [], rows = [], grass = hex(o.grass || '#5f8a4a'), dry = hex(o.dry || '#8c9a58'), rock = hex('#7d7268'), dark = hex('#433c45'), s = o.seed || 0;
  const rim = (a) => R * (0.86 + 0.3 * noise(Math.cos(a) * 1.7 + s, Math.sin(a) * 1.7, s) );
  for (let k = 0; k <= 12; k++) { const u = k / 12; rows.push((a) => { const r = rim(a) * u, x = Math.cos(a) * r, z = Math.sin(a) * r, bump = Math.max(0, u - 0.5) * 0.12 * R * (noise(x * 4 / R + s, 3, z * 4 / R) - 0.45) - Math.max(0, u - 0.88) * 0.35 * R, m = noise(x * 5 / R, s, z * 5 / R), g = grass.map((c, i) => (c + (dry[i] - c) * m) * (0.78 + 0.4 * noise(x * 17 / R, 1, z * 17 / R))); return [x, bump, z, g]; }); }
  for (let k = 1; k <= 15; k++) { const u = k / 15; rows.push((a) => { const sh = Math.pow(1 - u, 0.72), n1 = noise(Math.cos(a) * 3 + s, u * 4, Math.sin(a) * 3), n2 = noise(Math.cos(a) * 9, u * 9 + s, Math.sin(a) * 9), r = rim(a) * (sh * (0.78 + 0.34 * n1) + 0.07 * (n2 - 0.5) * (1 - u)), y = -0.04 * R - depth * u * (0.82 + 0.36 * n1), c = rock.map((v, i) => (v + (dark[i] - v) * (u * 0.8 + 0.25 * n2)) * (0.7 + 0.6 * n2)); return [Math.cos(a) * r, y, Math.sin(a) * r, u < 0.1 ? c.map((v, i) => (v + grass[i]) / 2) : c]; }); }
  rows.forEach((f, k) => { for (let i = 0; i <= A; i++) { const [x, y, z, c] = f((i % A) / A * Math.PI * 2); pos.push(x, y, z); col.push(...c); if (k && i) { const a = (k - 1) * (A + 1) + i - 1, b = a + 1, d = a + A + 1, e = d + 1; idx.push(a, b, d, b, e, d); } } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
const stoneM = () => new THREE.MeshStandardMaterial({ color: '#a79f96', roughness: 0.95 });
function ruin(kind, m) { // broken columns and an arch
  const g = new THREE.Group(), add = (geo, x, y, z, rx = 0, rz = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.set(rx, 0, rz); g.add(o); return o; };
  const col = (x, h, z = 0) => { add(new THREE.CylinderGeometry(0.085, 0.1, h, 10), x, h / 2, z); add(new THREE.BoxGeometry(0.27, 0.07, 0.27), x, 0.035, z); if (h > 0.8) add(new THREE.BoxGeometry(0.26, 0.07, 0.26), x, h + 0.03, z); };
  if (kind === 0) { col(-0.42, 1); col(0.42, 1); add(new THREE.TorusGeometry(0.42, 0.085, 8, 22, Math.PI), 0, 1.06, 0); col(1, 0.5, 0.1); }
  else if (kind === 1) { col(-0.5, 1.05); col(0, 0.72); col(0.5, 0.36); add(new THREE.CylinderGeometry(0.085, 0.085, 0.6, 10), 0.9, 0.09, 0.3, 0.3, 1.5); }
  else { add(new THREE.BoxGeometry(0.7, 1.15, 0.7), 0, 0.57, 0); add(new THREE.ConeGeometry(0.62, 0.75, 4), 0, 1.52, 0).rotation.y = Math.PI / 4; add(new THREE.BoxGeometry(0.22, 0.4, 0.04), 0, 0.2, 0.35); }
  return g;
}

export function makeWorld({ sky: skyCanvas, scene, small }) {
  const R = new THREE.WebGLRenderer({ canvas: skyCanvas, antialias: true, powerPreference: 'high-performance' }), far = new THREE.Scene(); R.autoClear = false;
  const U = Object.fromEntries('top mid low cl'.split(' ').map((k) => [k, { value: v3() }])); for (const k of 'amt star aur shaft sx sy si hor time shift asp'.split(' ')) U[k] = { value: 0 };
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: U, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,1.,1.);}', fragmentShader: FRAG.replace('OCT', small ? '4' : '5'), depthTest: false, depthWrite: false, toneMapped: false })); quad.frustumCulled = false;
  const back = new THREE.Scene(); back.add(quad); const ortho = new THREE.Camera();

  const rig = (s) => { const h = new THREE.HemisphereLight(), sun = new THREE.DirectionalLight(), rim = new THREE.DirectionalLight(); rim.position.set(-3, 2.5, -2.5); s.add(h, sun, rim); return { h, sun, rim }; };
  const near = rig(scene), away = rig(far), { sun } = near; sun.castShadow = true; sun.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048); Object.assign(sun.shadow.camera, { left: -1.6, right: 1.6, top: 2.1, bottom: -1.4, near: 1, far: 11 }); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.014; sun.shadow.radius = 5;

  const ground = new THREE.Mesh(islandGeo(1.75, 1.7, { seed: 4, seg: 128, grass: '#56804a', dry: '#8f9a5a' }), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 })); ground.receiveShadow = true; ground.position.y = -0.002; scene.add(ground);
  // wind: waves of it run over the island. It bends whatever it touches more at the top
  const windy = (m, bend) => { m.onBeforeCompile = (s) => { s.uniforms.time = U.time; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float time;').replace('#include <project_vertex>', `vec4 wp=instanceMatrix*vec4(transformed,1.);float wk=${bend};float gu=.55+.45*sin(time*.55+wp.x*.9-wp.z*.5);float wv=sin(time*2.1-wp.x*3.4-wp.z*1.6)+.35*sin(time*4.3+wp.x*9.+wp.z*13.);wp.x+=wk*(.5+wv*.75)*gu;wp.z+=wk*.45*wv*gu;wp.y-=wk*.3*abs(wv)*gu;vec4 mvPosition=modelViewMatrix*wp;gl_Position=projectionMatrix*mvPosition;`); }; return m; };
  { // grass, thicker towards the rim and thin where the figure stands
    const g = new THREE.ConeGeometry(0.006, 0.07, 3); g.translate(0, 0.03, 0); const n = small ? 1500 : 3800, im = new THREE.InstancedMesh(g, windy(new THREE.MeshStandardMaterial({ roughness: 1 }), '.042*pow(max(0.,position.y)/.065,1.6)*length(instanceMatrix[1].xyz)'), n), o = new THREE.Object3D(), c = new THREE.Color();
    for (let i = 0; i < n; i++) { const a = rnd() * 6.283, r = 0.5 + Math.sqrt(rnd()) * 0.92; o.position.set(Math.cos(a) * r, -0.012 * Math.max(0, r - 1), Math.sin(a) * r); o.rotation.set((rnd() - 0.5) * 0.7, rnd() * 6, (rnd() - 0.5) * 0.7); o.scale.setScalar((0.5 + rnd() * 1.05) * (r < 0.75 ? 0.55 : 1)); o.updateMatrix(); im.setMatrixAt(i, o.matrix); im.setColorAt(i, c.set('#6f9a4e').lerp(new THREE.Color('#b3b566'), rnd()).multiplyScalar(0.75 + rnd() * 0.4)); } im.receiveShadow = true; scene.add(im); ground.userData.grass = im.material;
    const fl = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.011, 0), windy(new THREE.MeshStandardMaterial({ roughness: 0.8, emissive: '#fff', emissiveIntensity: 0.08 }), '.026'), 70); for (let i = 0; i < 70; i++) { const a = rnd() * 6.283, r = 0.75 + rnd() * 0.65; o.position.set(Math.cos(a) * r, 0.045 + rnd() * 0.02, Math.sin(a) * r); o.scale.setScalar(0.6 + rnd() * 0.7); o.updateMatrix(); fl.setMatrixAt(i, o.matrix); fl.setColorAt(i, c.set(['#fff3d6', '#ffd77a', '#c9b6ff'][i % 3])); } scene.add(fl); }
  const vm = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }), sm = stoneM();
  // far islands: x, y, z, size, ruin
  const isles = [[-6.6, 2.3, -17, 1.15, 0], [8.2, 1.1, -21, 1.5, 2], [4.6, 4.2, -26, 1.1, 1], [-13, 0.2, -26, 1.7, 1], [-3.4, -0.6, -30, 1.3, 2], [15, 4.4, -32, 1.6, 0]].map(([x, y, z, s, k], i) => { const g = new THREE.Group(), m = new THREE.Mesh(islandGeo(1.3, 1.5, { seed: i * 3 + 9, seg: 48 }), vm), r = ruin(k, sm); r.scale.setScalar(0.8); r.rotation.y = i * 1.3 - 0.4; r.position.y = 0.02; g.add(m, r); const peb = Array.from({ length: 6 }, (_, j) => { const b = new THREE.Mesh(new THREE.DodecahedronGeometry(0.05 + 0.09 * hash(i, j, 1), 0), sm); b.userData = { a: j * 1.05 + i, r: 1.65 + 0.7 * hash(i, j, 2), y: -0.9 + 1.5 * hash(i, j, 3), v: 0.1 + 0.12 * hash(i, j, 4) }; g.add(b); return b; }); g.position.set(x, y, z); Object.assign(g.userData, { x, y, peb }); g.scale.setScalar(s * 0.8); far.add(g); return g; });
  far.fog = new THREE.Fog('#ffffff', 10, 44);

  // drifting points: fireflies and sparks
  const points = (n, spread, vert) => { const p = [], r = []; for (let i = 0; i < n; i++) { p.push((rnd() - 0.5) * spread[0], rnd() * spread[1], (rnd() - 0.5) * spread[2]); r.push(rnd(), rnd(), rnd()); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('r', new THREE.Float32BufferAttribute(r, 3));
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { time: U.time, amt: { value: 0 }, px: { value: 1 }, c: { value: new THREE.Color('#ffd98a') } }, vertexShader: vert, fragmentShader: 'uniform vec3 c;varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(c*(1.+smoothstep(.12,0.,d)*1.5),a*(smoothstep(.5,0.,d)*.45+smoothstep(.14,.05,d)));}' }); const o = new THREE.Points(g, m); o.frustumCulled = false; scene.add(o); return m; };
  const fly = points(small ? 36 : 64, [3.2, 1.5, 2.6], 'attribute vec3 r;uniform float time,amt,px;varying float a;void main(){vec3 p=position;float s=time*(.12+r.x*.18);p+=vec3(sin(s*2.+r.y*40.),sin(s*1.6+r.z*40.)*.5,cos(s*1.7+r.x*40.))*.22;a=amt*(.25+.75*pow(.5+.5*sin(time*(.5+r.y)+r.z*30.),2.));vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=px*(9.+9.*r.x)*3./-m.z;}');
  const spark = points(small ? 70 : 140, [2.6, 1, 2.2], 'attribute vec3 r;uniform float time,amt,px;varying float a;void main(){vec3 p=position;float l=fract(r.x+time*(.035+.05*r.y));p.y=l*2.9;float k=l*3.+r.z*6.283;p.xz+=vec2(cos(k),sin(k))*.12;a=amt*smoothstep(0.,.12,l)*smoothstep(1.,.6,l)*(.4+.6*r.y);vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=px*(4.+8.*r.z)*3./-m.z;}');

  // petals and bits of grass that the wind carries past
  const petal = points(small ? 26 : 54, [1, 1, 1], 'attribute vec3 r;uniform float time,amt,px;varying float a;void main(){float l=fract(r.x+time*(.045+.05*r.y));vec3 p=vec3(mix(-3.6,3.6,l),.1+r.z*2.1+.22*sin(time*(.7+r.y)+r.x*40.)-l*.35,(position.z)*3.2+.25*sin(time*.9+r.z*30.));a=amt*smoothstep(0.,.1,l)*smoothstep(1.,.9,l)*(.45+.55*abs(sin(time*(1.5+2.*r.y)+r.z*20.)));vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=px*(7.+7.*r.y)*3./-m.z;}');
  petal.blending = THREE.NormalBlending; petal.fragmentShader = 'uniform vec3 c;varying float a;void main(){vec2 q=gl_PointCoord-.5;q=mat2(.8,.6,-.6,.8)*q;float d=length(q*vec2(1.,2.1));gl_FragColor=vec4(c,a*smoothstep(.46,.34,d));}'; petal.uniforms.c.value.set('#fff0dc');

  const set = (L, a, k = 1) => { L.h.color.setRGB(a[0], a[1], a[2]); L.h.groundColor.setRGB(a[3], a[4], a[5]); L.h.intensity = a[6] * k; L.sun.color.setRGB(a[7], a[8], a[9]); L.sun.intensity = a[10] * k; L.sun.position.set(a[11], a[12], a[13]); L.rim.color.setRGB(a[14], a[15], a[16]); L.rim.intensity = a[17]; };
  return { ground, sun, fly, spark,
    resize(w, h, dpr) { R.setPixelRatio(Math.min(dpr, 0.8)); R.setSize(w, h, false); U.asp.value = w / h; fly.uniforms.px.value = spark.uniforms.px.value = petal.uniforms.px.value = h / 800 * Math.min(devicePixelRatio, 2); },
    // t = place in the story, p = scroll position, s = seconds: clouds, stars, light, islands and particles never stop
    update(t, p, s, amounts) { const k = at(SK, t), l = at(LI, t); ['top', 'mid', 'low', 'cl'].forEach((n, i) => U[n].value.set(k[i * 3], k[i * 3 + 1], k[i * 3 + 2])); 'amt star aur shaft sx sy si hor'.split(' ').forEach((n, i) => { U[n].value = k[12 + i]; }); U.time.value = s; U.shift.value = p * 0.9;
      set(near, l); set(away, l, 0.9); const di = Math.min(11, Math.floor(t)), dm = DIM[di] + (DIM[di + 1] - DIM[di]) * (t - di); ground.material.color.setScalar(dm); ground.userData.grass.color.setScalar(dm); far.fog.color.setRGB(...k.slice(6, 9).map((v, i) => (v * 0.6 + k[3 + i] * 0.4)), THREE.SRGBColorSpace); fly.uniforms.amt.value = amounts.fly; spark.uniforms.amt.value = amounts.spark; spark.uniforms.c.value.set('#ffd98a').lerp(new THREE.Color('#9fc4ff'), amounts.blue);
      petal.uniforms.amt.value = dm * (1 - amounts.near) * 0.9; isles.forEach((g, i) => { const { x, y, peb } = g.userData; g.rotation.y = s * 0.05 * (i % 2 ? 1 : -1); g.rotation.z = 0.035 * Math.sin(s * 0.37 + i); g.position.set(x + 0.55 * Math.sin(s * 0.13 + i * 1.7), y + 0.3 * Math.sin(s * 0.5 + i * 2), g.position.z); for (const b of peb) { const u = b.userData, a = u.a + s * u.v; b.position.set(Math.cos(a) * u.r, u.y + 0.1 * Math.sin(s * 0.8 + u.a * 3), Math.sin(a) * u.r); b.rotation.set(s * 0.3 + u.a, s * 0.2, 0); } }); },
    draw(cam, showFar) { R.clear(); R.render(back, ortho); if (showFar) { R.clearDepth(); R.render(far, cam); } },
    info: R.info,
    dispose() { R.dispose(); R.forceContextLoss(); },
  };
}
