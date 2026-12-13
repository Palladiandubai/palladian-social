import * as THREE from 'three';
import { RoomEnvironment } from './package/examples/jsm/environments/RoomEnvironment.js';

const CFG = window.CFG; // {ST, SD, HOOK, CTA, DUR}
const ST = CFG.ST, SD = CFG.SD, HOOK = CFG.HOOK, CTA = CFG.CTA;
const W = 1080, H = 1920, RS = CFG.RS || 0.6667;

const C = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const seg = (t, a, d) => C((t - a) / d);
const eo = x => 1 - Math.pow(1 - x, 3);
const eio = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const lerp = (a, b, x) => a + (b - a) * x;
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// ---------- renderer ----------
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.setSize(Math.round(W * RS), Math.round(H * RS), false);
canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environmentIntensity = 0.7;
const camera = new THREE.PerspectiveCamera(54, W / H, 0.3, 600);

// ---------- procedural textures ----------
function tex(size, draw, rep = 1) {
  const cv = document.createElement('canvas'); cv.width = cv.height = size;
  const g = cv.getContext('2d'); draw(g, size);
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rep, rep); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function noiseFill(g, s, base, amp, blot = 0) {
  g.fillStyle = base; g.fillRect(0, 0, s, s);
  const id = g.getImageData(0, 0, s, s), d = id.data;
  for (let i = 0; i < d.length; i += 4) { const n = (rnd() - .5) * amp; d[i] += n; d[i + 1] += n; d[i + 2] += n; }
  g.putImageData(id, 0, 0);
  for (let k = 0; k < blot; k++) { g.fillStyle = `rgba(${rnd() < .5 ? 0 : 255},${rnd() < .5 ? 0 : 255},${rnd() < .5 ? 0 : 255},0)`;
    const x = rnd() * s, y = rnd() * s, r = 10 + rnd() * 60; const gr = g.createRadialGradient(x, y, 0, x, y, r);
    const dark = rnd() < .5; gr.addColorStop(0, dark ? 'rgba(0,0,0,.07)' : 'rgba(255,255,255,.07)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
}
const T_sand = tex(512, (g, s) => { noiseFill(g, s, '#d8c19b', 34, 120);
  for (let i = 0; i < 600; i++) { g.fillStyle = `rgba(120,95,60,${.08 + rnd() * .1})`; g.fillRect(rnd() * s, rnd() * s, 2, 2); } }, 14);
const T_sandDark = tex(512, (g, s) => noiseFill(g, s, '#b99c70', 40, 120), 4);
const T_conc = tex(512, (g, s) => { noiseFill(g, s, '#b4b1ab', 22, 160);
  for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(60,60,60,${rnd() * .25})`; g.beginPath(); g.arc(rnd() * s, rnd() * s, rnd() * 1.6, 0, 7); g.fill(); } }, 2);
const T_ply = tex(256, (g, s) => { noiseFill(g, s, '#c08a52', 18);
  for (let y = 0; y < s; y += 3) { g.fillStyle = `rgba(110,60,20,${rnd() * .18})`; g.fillRect(0, y, s, 1 + rnd() * 2); } }, 1);
const T_render = tex(512, (g, s) => noiseFill(g, s, '#efeae2', 10, 80), 3);
const T_asph = tex(512, (g, s) => noiseFill(g, s, '#45474a', 30, 60), 10);
const T_grass = tex(256, (g, s) => { noiseFill(g, s, '#5d8c35', 40);
  for (let i = 0; i < 2000; i++) { g.fillStyle = `rgba(${rnd() < .5 ? '40,80,20' : '120,170,70'},.5)`; g.fillRect(rnd() * s, rnd() * s, 1, 3); } }, 6);
const T_paving = tex(512, (g, s) => { noiseFill(g, s, '#d9d3c8', 12);
  g.strokeStyle = 'rgba(120,110,95,.45)'; g.lineWidth = 2;
  for (let x = 0; x <= s; x += 128) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, s); g.stroke(); }
  for (let y = 0; y <= s; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(s, y); g.stroke(); } }, 6);
const T_wood = tex(256, (g, s) => { noiseFill(g, s, '#8a5a34', 14);
  for (let x = 0; x < s; x += 4) { g.fillStyle = `rgba(50,25,10,${rnd() * .25})`; g.fillRect(x, 0, 1 + rnd() * 2, s); } }, 1);
let logoImg = new Image(); logoImg.src = 'logo.png';
function hoardTex() {
  return tex(1024, (g, s) => {
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, s, s);
    g.fillStyle = '#0078bf'; g.fillRect(0, s * .86, s, s * .14);
    g.fillStyle = '#26bc33'; g.fillRect(0, s * .80, s, s * .06);
    g.fillStyle = '#606567'; g.fillRect(0, 0, s, s * .05);
    if (logoImg.complete) g.drawImage(logoImg, s * .08, s * .22, s * .3, s * .3);
    g.fillStyle = '#1b2630'; g.font = `800 ${s * .085}px Montserrat, sans-serif`; g.fillText('Palladian', s * .43, s * .36);
    g.font = `500 ${s * .05}px Inter, sans-serif`; g.fillStyle = '#4a5560'; g.fillText('Contracting L.L.C.', s * .43, s * .45);
    g.font = `600 ${s * .045}px Inter, sans-serif`; g.fillStyle = '#ffffff'; g.fillText('palladianuae.com', s * .08, s * .945);
  }, 1);
}

// ---------- materials ----------
const M = {
  sand: new THREE.MeshStandardMaterial({ map: T_sand, roughness: 1 }),
  cut: new THREE.MeshStandardMaterial({ map: T_sandDark, roughness: 1 }),
  conc: new THREE.MeshStandardMaterial({ map: T_conc, roughness: .9 }),
  concWet: new THREE.MeshStandardMaterial({ map: T_conc, roughness: .35, color: 0x9a978f }),
  ply: new THREE.MeshStandardMaterial({ map: T_ply, roughness: .8 }),
  rebar: new THREE.MeshStandardMaterial({ color: 0x6e4330, roughness: .55, metalness: .6 }),
  steel: new THREE.MeshStandardMaterial({ color: 0xa8adb2, roughness: .35, metalness: .85 }),
  render: new THREE.MeshStandardMaterial({ map: T_render, roughness: .92 }),
  block: new THREE.MeshStandardMaterial({ color: 0xc9c6bf, roughness: .95 }),
  glass: new THREE.MeshStandardMaterial({ color: 0x7f97a8, roughness: .05, metalness: .9, emissive: 0xffb466, emissiveIntensity: 0, envMapIntensity: 1.6 }),
  frame: new THREE.MeshStandardMaterial({ color: 0x2b2e31, roughness: .4, metalness: .7 }),
  yellow: new THREE.MeshStandardMaterial({ color: 0xf2b705, roughness: .45, metalness: .3 }),
  dark: new THREE.MeshStandardMaterial({ color: 0x232527, roughness: .7, metalness: .3 }),
  cabGlass: new THREE.MeshStandardMaterial({ color: 0x5f7584, roughness: .08, metalness: .85, envMapIntensity: 1.5 }),
  asph: new THREE.MeshStandardMaterial({ map: T_asph, roughness: .95 }),
  grass: new THREE.MeshStandardMaterial({ map: T_grass, roughness: 1 }),
  paving: new THREE.MeshStandardMaterial({ map: T_paving, roughness: .85 }),
  wood: new THREE.MeshStandardMaterial({ map: T_wood, roughness: .7 }),
  water: new THREE.MeshStandardMaterial({ color: 0x2fb4d6, roughness: .05, metalness: .2, emissive: 0x0a5a78, emissiveIntensity: .25 }),
  palmTrunk: new THREE.MeshStandardMaterial({ color: 0x8b6a45, roughness: 1 }),
  palmLeaf: new THREE.MeshStandardMaterial({ color: 0x3f7a2a, roughness: .8, side: THREE.DoubleSide }),
  white: new THREE.MeshStandardMaterial({ color: 0xf4f2ee, roughness: .8 }),
  neighbour: new THREE.MeshStandardMaterial({ color: 0xe9e2d6, roughness: .9 }),
  hoard: null,
  orange: new THREE.MeshStandardMaterial({ color: 0xe8732c, roughness: .6 }),
  lamp: new THREE.MeshStandardMaterial({ color: 0xfff1d6, emissive: 0xffc88a, emissiveIntensity: 0 }),
};
[M.conc, M.render, M.ply, M.block].forEach(m => { m.transparent = false; });

function box(w, h, d, mat, x = 0, y = 0, z = 0, par = scene, cast = true) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z);
  m.castShadow = cast; m.receiveShadow = true; par.add(m); return m;
}

// ---------- sky, lights ----------
const skyU = { top: { value: new THREE.Color(0x3d7cc4) }, hor: { value: new THREE.Color(0xf1dcc0) }, sunDir: { value: new THREE.Vector3() }, sunCol: { value: new THREE.Color(0xfff1d0) } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(400, 32, 16), new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, uniforms: skyU,
  vertexShader: `varying vec3 vP; void main(){ vP=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform vec3 top,hor,sunDir,sunCol; varying vec3 vP;
   void main(){ float h=clamp(vP.y,0.,1.); vec3 c=mix(hor,top,pow(h,0.55)); float s=max(dot(normalize(vP),normalize(sunDir)),0.);
   c+=sunCol*(pow(s,350.)*2.0+pow(s,10.)*0.25); gl_FragColor=vec4(c,1.); }`
}));
scene.add(sky);
scene.fog = new THREE.Fog(0xe9d8bf, 90, 260);
{ skyU.sunDir.value.set(-.5,.75,.45); const es = new THREE.Scene(); es.add(new THREE.Mesh(sky.geometry, sky.material)); const gp = new THREE.Mesh(new THREE.PlaneGeometry(800,800).rotateX(-Math.PI/2), new THREE.MeshBasicMaterial({color:0xb8a07c})); gp.position.y=-2; es.add(gp); scene.environment = pmrem.fromScene(es, 0.02).texture; }
const hemi = new THREE.HemisphereLight(0xcfe3ff, 0xc9a879, 0.45); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff2dc, 3.6); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); const sc = sun.shadow.camera; sc.left = -26; sc.right = 26; sc.top = 26; sc.bottom = -26; sc.near = 1; sc.far = 120;
sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03; scene.add(sun); scene.add(sun.target);

// ---------- ground with pit ----------
const PX = 7.2, PZ = 6.2, PD = 1.6;
const G = new THREE.Group(); scene.add(G);
function gplane(x0, x1, z0, z1, mat, y = 0) {
  const w = x1 - x0, d = z1 - z0; const g = new THREE.PlaneGeometry(w, d); g.rotateX(-Math.PI / 2);
  const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / 20, uv.getY(i) * d / 20);
  const m = new THREE.Mesh(g, mat); m.position.set((x0 + x1) / 2, y, (z0 + z1) / 2); m.receiveShadow = true; G.add(m); return m;
}
const BIG = 160;
gplane(-BIG, BIG, -BIG, -PZ, M.sand); gplane(-BIG, BIG, PZ, BIG, M.sand);
gplane(-BIG, -PX, -PZ, PZ, M.sand); gplane(PX, BIG, -PZ, PZ, M.sand);
M.sand.map.repeat.set(1, 1); M.sand.map.wrapS = M.sand.map.wrapT = THREE.RepeatWrapping;
// pit walls
box(2 * PX, PD, 0.05, M.cut, 0, -PD / 2, -PZ, G, false); box(2 * PX, PD, 0.05, M.cut, 0, -PD / 2, PZ, G, false);
box(0.05, PD, 2 * PZ, M.cut, -PX, -PD / 2, 0, G, false); box(0.05, PD, 2 * PZ, M.cut, PX, -PD / 2, 0, G, false);
// soil fill (top moves)
const fill = box(2 * PX - .02, 4, 2 * PZ - .02, M.sand, 0, -2, 0, G, false);
const fillTop = y => { fill.position.y = y - 2; };
// road + neighbours
const road = new THREE.Mesh(new THREE.PlaneGeometry(BIG * 2, 9).rotateX(-Math.PI / 2), M.asph); road.position.set(0, 0.02, 21); road.receiveShadow = true; scene.add(road);
box(BIG * 2, .15, .3, M.white, 0, .07, 16.4, scene, false); box(BIG * 2, .15, .3, M.white, 0, .07, 25.6, scene, false);
function neighbour(x, z, w, d, ry = 0) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
  box(w, 3.4, d, M.neighbour, 0, 1.7, 0, g); box(w * .7, 3.2, d * .85, M.neighbour, -w * .12, 5, 0, g);
  box(w + .2, .25, d + .2, M.white, 0, 3.45, 0, g); box(w * .7 + .2, .5, d * .85 + .2, M.white, -w * .12, 6.7, 0, g);
  for (let i = 0; i < 3; i++) { box(1.6, 1.8, .05, M.glass, -w / 2 + 2 + i * 3, 1.8, d / 2 + .03, g, false); box(1.4, 1.6, .05, M.glass, -w / 2 + 2.5 + i * 2.6, 5, d * .425 + .03, g, false); }
  box(w + 4, 1.8, .25, M.neighbour, 0, .9, d / 2 + 4, g);
  return g;
}
neighbour(-27, -2, 13, 11); neighbour(28, -1, 12, 11); neighbour(-26, 44, 13, 10, Math.PI); neighbour(4, 46, 14, 10, Math.PI); neighbour(33, 44, 12, 10, Math.PI); neighbour(2, -30, 14, 11);

// ---------- palms ----------
function palm(x, z, h = 6, par = scene) {
  const g = new THREE.Group(); g.position.set(x, 0, z); par.add(g);
  const segs = 8; let py = 0, px = 0; const lean = (rnd() - .5) * .3;
  for (let i = 0; i < segs; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(.17 - i * .008, .2 - i * .008, h / segs, 8), M.palmTrunk);
    c.position.set(px, py + h / segs / 2, 0); c.rotation.z = lean; c.castShadow = true; g.add(c); py += h / segs; px -= Math.sin(lean) * h / segs; }
  for (let k = 0; k < 11; k++) {
    const geo = new THREE.PlaneGeometry(.55, 3.2, 1, 8); const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { const yy = p.getY(i) + 1.6; p.setZ(i, -0.12 * yy * yy); p.setX(i, p.getX(i) * (1 - yy / 3.4)); }
    geo.translate(0, 1.6, 0); geo.computeVertexNormals();
    const f = new THREE.Mesh(geo, M.palmLeaf); f.position.set(px, py, 0);
    f.rotation.set(-1.0 - rnd() * .5, k / 11 * Math.PI * 2, 0, 'YXZ'); f.castShadow = true; g.add(f);
  }
  return g;
}
[[-20, 27.5], [-28, 27.5], [24, 27.5], [32, 27.5], [-34, 12], [36, 10]].forEach(([x, z]) => palm(x, z, 5.5 + rnd() * 2));

// ---------- villa structure layout ----------
const CXs = [-6, 0, 6], CZs = [-5, 0, 5];
const COLS = []; CXs.forEach(x => CZs.forEach(z => COLS.push([x, z])));
const F1 = 3.5, F2 = 7.0, SLAB = .25;

// footings + rebar
const footings = COLS.map(([x, z]) => box(1.7, .6, 1.7, M.conc, x, -PD + .3, z));
const beams = [];
CXs.forEach(x => beams.push(box(.4, .5, 10, M.conc, x, -1.0, 0)));
CZs.forEach(z => beams.push(box(12, .5, .4, M.conc, 0, -1.0, z)));
function instBars(list, rad, mat) { // list of [x1,y1,z1,x2,y2,z2]
  const geo = new THREE.CylinderGeometry(rad, rad, 1, 5); const im = new THREE.InstancedMesh(geo, mat, list.length);
  const o = new THREE.Object3D(), a = new THREE.Vector3(), b = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  list.forEach((l, i) => { a.set(l[0], l[1], l[2]); b.set(l[3], l[4], l[5]); const d = b.clone().sub(a); const len = d.length();
    o.position.copy(a).add(b).multiplyScalar(.5); o.quaternion.setFromUnitVectors(up, d.normalize()); o.scale.set(1, len, 1); o.updateMatrix(); im.setMatrixAt(i, o.matrix); });
  im.castShadow = true; scene.add(im); im.userData.full = list.length; return im;
}
const fBars = []; COLS.forEach(([x, z]) => { for (let i = 0; i < 7; i++) { const o = -.7 + i * .233;
  fBars.push([x - .75, -PD + .08, z + o, x + .75, -PD + .08, z + o]); fBars.push([x + o, -PD + .12, z - .75, x + o, -PD + .12, z + .75]); }
  [[-.12, -.12], [.12, -.12], [-.12, .12], [.12, .12]].forEach(([dx, dz]) => fBars.push([x + dx, -PD + .1, z + dz, x + dx, 0.9, z + dz])); });
CXs.forEach(x => [-0.15, .15].forEach(d => [-1.2, -.8].forEach(y => fBars.push([x + d, y, -5, x + d, y, 5]))));
CZs.forEach(z => [-0.15, .15].forEach(d => [-1.2, -.8].forEach(y => fBars.push([-6, y, z + d, 6, y, z + d]))));
const footBars = instBars(fBars, .016, M.rebar);

// columns per floor: rebar cage, formwork, concrete
function colSet(y0, y1) {
  const h = y1 - y0, bars = [];
  COLS.forEach(([x, z]) => { [[-.11, -.11], [.11, -.11], [-.11, .11], [.11, .11]].forEach(([dx, dz]) => bars.push([x + dx, y0, z + dz, x + dx, y1 + .6, z + dz]));
    for (let k = 0; k <= h / .3; k++) { const y = y0 + .1 + k * .3; bars.push([x - .12, y, z - .12, x + .12, y, z - .12]); bars.push([x - .12, y, z + .12, x + .12, y, z + .12]); bars.push([x - .12, y, z - .12, x - .12, y, z + .12]); bars.push([x + .12, y, z - .12, x + .12, y, z + .12]); } });
  return { bars: instBars(bars, .012, M.rebar), form: COLS.map(([x, z]) => box(.5, h, .5, M.ply, x, y0 + h / 2, z)), conc: COLS.map(([x, z]) => box(.32, h, .32, M.conc, x, y0 + h / 2, z)), y0, h };
}
const colsA = colSet(0, F1), colsB = colSet(F1 + SLAB, F2);
// slabs with props + deck
function slabSet(y) {
  const props = []; for (let x = -5.5; x <= 5.6; x += 1.2) for (let z = -4.6; z <= 4.7; z += 1.2) props.push([x, y - F1 + (y > 4 ? F1 + SLAB : 0) * 0 + (y > 4 ? SLAB + F1 - F1 : 0), z, x, y - .05, z]);
  const base = y > 4 ? F1 + SLAB : 0.25; props.forEach(p => p[1] = base);
  return { props: instBars(props, .03, M.steel), deck: box(12.8, .06, 10.8, M.ply, 0, y - .03, 0), conc: box(12.8, SLAB, 10.8, M.concWet, 0, y + SLAB / 2, 0) };
}
const gslab = box(12.8, .25, 10.8, M.conc, 0, .125, 0);
const slab1 = slabSet(F1), slab2 = slabSet(F2);

// blockwork (instanced)
const WALL = []; // perimeter segments: [x0,z0,x1,z1]
WALL.push([-6.2, -5.2, 6.2, -5.2], [6.2, -5.2, 6.2, 5.2], [6.2, 5.2, -6.2, 5.2], [-6.2, 5.2, -6.2, -5.2]);
const OPEN = [ // [wallIdx, u0, u1, y0, y1] openings along wall length
  [2, 1.2, 5.2, .5, 3.1], [2, 6.8, 8.4, .25, 3.0], [2, 9.4, 11.2, .9, 3.1], [2, 1.2, 11.2, 4.4, 6.6],
  [0, 2, 4, 1.2, 2.6], [0, 8, 10, 1.2, 2.6], [0, 3, 9, 4.8, 6.3],
  [1, 2, 8, .6, 3.0], [1, 2.5, 7.5, 4.6, 6.6], [3, 3, 7, 1, 2.8], [3, 3, 7, 4.8, 6.4]];
const BL = [];
for (let fl = 0; fl < 2; fl++) {
  const yb = fl ? F1 + SLAB : .25, yt = fl ? F2 : F1; const nC = Math.floor((yt - yb) / .2);
  for (let c = 0; c < nC; c++) { const y = yb + c * .2 + .1;
    WALL.forEach(([x0, z0, x1, z1], wi) => { const L = Math.hypot(x1 - x0, z1 - z0);
      for (let u = (c % 2) * .2; u < L - .05; u += .4) { const uc = Math.min(u + .2, L - .2);
        if (OPEN.some(o => o[0] === wi && uc > o[1] && uc < o[2] && y > o[3] && y < o[4])) continue;
        const fx = x0 + (x1 - x0) * uc / L, fz = z0 + (z1 - z0) * uc / L; BL.push([fx, y, fz, wi % 2 ? Math.PI / 2 : 0, fl, c]); } }); }
}
const blockIM = new THREE.InstancedMesh(new THREE.BoxGeometry(.39, .19, .2), M.block, BL.length);
{ const o = new THREE.Object3D(), col = new THREE.Color();
  BL.forEach(([x, y, z, ry], i) => { o.position.set(x, y, z); o.rotation.set(0, ry, 0); o.updateMatrix(); blockIM.setMatrixAt(i, o.matrix); const v = .9 + rnd() * .12; col.setRGB(v, v * .99, v * .96); blockIM.setColorAt(i, col); }); }
blockIM.castShadow = true; blockIM.receiveShadow = true; blockIM.count = 0; scene.add(blockIM);

// render shell (walls with openings as panels), parapet, windows
const shell = new THREE.Group(); scene.add(shell);
function wallPanels(wi, yb, yt) {
  const [x0, z0, x1, z1] = WALL[wi]; const L = Math.hypot(x1 - x0, z1 - z0), ang = Math.atan2(z1 - z0, x1 - x0);
  const g = new THREE.Group(); g.position.set(x0, 0, z0); g.rotation.y = -ang; shell.add(g);
  const out = wi === 0 ? -1 : wi === 2 ? -1 : -1; // outward normal is -z in local for CW perimeter
  const m = new THREE.Mesh(new THREE.BoxGeometry(L + .1, yt - yb, .06), M.render); m.position.set(L / 2, (yb + yt) / 2, out * .13); m.castShadow = true; m.receiveShadow = true; g.add(m);
  return g;
}
const shellWalls = []; for (let wi = 0; wi < 4; wi++) { shellWalls.push(wallPanels(wi, .25, F1 + SLAB)); shellWalls.push(wallPanels(wi, F1 + SLAB, F2 + SLAB + 1.0)); }
const windows = new THREE.Group(); scene.add(windows); const WIN = [];
OPEN.forEach(([wi, u0, u1, y0, y1]) => {
  const [x0, z0, x1, z1] = WALL[wi]; const L = Math.hypot(x1 - x0, z1 - z0), ang = Math.atan2(z1 - z0, x1 - x0);
  const g = new THREE.Group(); g.position.set(x0, 0, z0); g.rotation.y = -ang; windows.add(g);
  const w = u1 - u0, h = y1 - y0, isDoor = wi === 2 && u0 > 6 && u0 < 7;
  const gl = new THREE.Mesh(new THREE.BoxGeometry(w, h, .04), isDoor ? M.wood : M.glass); gl.position.set((u0 + u1) / 2, (y0 + y1) / 2, -.18); g.add(gl);
  const fr = new THREE.Mesh(new THREE.BoxGeometry(w + .12, h + .12, .05), M.frame); fr.position.set((u0 + u1) / 2, (y0 + y1) / 2, -.16); g.add(fr);
  if (!isDoor && w > 2.5) for (let k = 1; k < Math.round(w / 1.6); k++) { const mu = new THREE.Mesh(new THREE.BoxGeometry(.05, h, .07), M.frame); mu.position.set(u0 + k * w / Math.round(w / 1.6), (y0 + y1) / 2, -.2); g.add(mu); }
  WIN.push(g);
});
// cut window holes in render: simple approach — dark reveals behind glass handled by glass panel in front
// canopy + feature
const canopy = box(5.4, .3, 2.6, M.white, 3.0, F2 + SLAB + .15, 6.4); const feature = box(2.2, 3.3, .25, M.wood, -4.4, 1.9, 5.45);
const roofTop = box(12.9, .12, 10.9, M.white, 0, F2 + SLAB + .06, 0, scene, false);
// boundary wall, pool, paving, landscape
const finale = new THREE.Group(); scene.add(finale);
const bw = []; [[0, -11.5, 30, .25], [0, 15.5, 30, .25], [-15, 2, .25, 27], [15, 2, .25, 27]].forEach(([x, z, w, d]) => {
  if (z > 15) { bw.push(box(10.5, 1.9, d, M.render, -9.75, .95, z, finale)); bw.push(box(10.5, 1.9, d, M.render, 9.75, .95, z, finale)); }
  else bw.push(box(w, 1.9, d, M.render, x, .95, z, finale)); });
const paving = new THREE.Mesh(new THREE.PlaneGeometry(29.6, 26.6).rotateX(-Math.PI / 2), M.paving); paving.position.set(0, .03, 2); paving.receiveShadow = true; finale.add(paving);
const lawn = new THREE.Mesh(new THREE.PlaneGeometry(9, 8).rotateX(-Math.PI / 2), M.grass); lawn.position.set(-9.5, .05, 9.5); lawn.receiveShadow = true; finale.add(lawn);
const poolEdge = box(8.4, .12, 4.4, M.white, 8.6, .06, 9.8, finale, false); const pool = box(7.8, .05, 3.8, M.water, 8.6, .1, 9.8, finale, false);
const finalePalms = [palm(-12.5, 12.5, 6.2, finale), palm(-6.8, 13.2, 5.4, finale), palm(13, -9, 6.5, finale), palm(-13, -9, 5.8, finale)];
const uplights = []; [[-12.5, 12.5], [-6.8, 13.2], [3, 7.9], [-2, 7.9]].forEach(([x, z]) => { const s = new THREE.Mesh(new THREE.SphereGeometry(.12, 8, 8), M.lamp); s.position.set(x, .15, z); finale.add(s); uplights.push(s); });
const warm = new THREE.PointLight(0xffb366, 0, 16, 1.6); warm.position.set(0, 2.2, 6.5); scene.add(warm);
const warm2 = new THREE.PointLight(0xffb366, 0, 14, 1.6); warm2.position.set(0, 5.6, 6.3); scene.add(warm2);

// ---------- site: hoarding, cabin, crane, excavator, spoil ----------
const site = new THREE.Group(); scene.add(site);
M.hoard = new THREE.MeshStandardMaterial({ map: hoardTex(), roughness: .7 });
for (let i = 0; i < 12; i++) { const x = -15 + i * 2.5 + 1.25; if (Math.abs(x) < 3) continue; box(2.45, 2.4, .08, M.hoard, x, 1.2, 15.5, site); }
for (let i = 0; i < 11; i++) { box(2.45, 2.4, .08, M.white, -15 + i * 2.5 + 1.25, 1.2, -11.5, site); }
for (let i = 0; i < 11; i++) { const z = -11.5 + i * 2.5 + 1.25; box(.08, 2.4, 2.45, M.white, -15, 1.2, z, site); box(.08, 2.4, 2.45, M.white, 15, 1.2, z, site); }
const cabin = new THREE.Group(); cabin.position.set(11.5, 0, -8.6); cabin.rotation.y = Math.PI; site.add(cabin);
box(6, 2.6, 2.4, M.white, 0, 1.4, 0, cabin); box(1.4, .9, .05, M.cabGlass, -1.5, 1.7, 1.22, cabin, false); box(1.4, .9, .05, M.cabGlass, 1.2, 1.7, 1.22, cabin, false); box(6.1, .1, 2.5, M.dark, 0, 2.75, 0, cabin);
// tower crane
const crane = new THREE.Group(); crane.position.set(0, 0, -14.5); site.add(crane);
const craneY = new THREE.MeshStandardMaterial({ color: 0xf2c21a, roughness: .5, metalness: .4 });
{ const lat = []; const hM = 24, s = .9;
  [[-s, -s], [s, -s], [s, s], [-s, s]].forEach(([x, z]) => lat.push([x, 0, z, x, hM, z]));
  for (let y = 0; y < hM; y += 1.8) { const corners = [[-s, -s], [s, -s], [s, s], [-s, s], [-s, -s]];
    for (let k = 0; k < 4; k++) { const [a1, b1] = corners[k], [a2, b2] = corners[k + 1]; lat.push([a1, y, b1, a2, y + 1.8, b2]); lat.push([a1, y, b1, a2, y, b2]); } }
  const g = new THREE.CylinderGeometry(.05, .05, 1, 4), im = new THREE.InstancedMesh(g, craneY, lat.length); const o = new THREE.Object3D(), up = new THREE.Vector3(0, 1, 0), a = new THREE.Vector3(), b = new THREE.Vector3();
  lat.forEach((l, i) => { a.set(l[0], l[1], l[2]); b.set(l[3], l[4], l[5]); const d = b.clone().sub(a), L = d.length(); o.position.copy(a).add(b).multiplyScalar(.5); o.quaternion.setFromUnitVectors(up, d.normalize()); o.scale.set(1, L, 1); o.updateMatrix(); im.setMatrixAt(i, o.matrix); });
  im.castShadow = true; crane.add(im); box(2.6, .6, 2.6, M.conc, 0, .3, 0, crane); }
const jib = new THREE.Group(); jib.position.y = 24; crane.add(jib);
box(1.6, 1.6, 1.6, craneY, 0, .8, 0, jib); box(1.1, 1.0, 1.0, M.cabGlass, .2, .5, 1.3, jib);
box(26, .9, .9, craneY, 11, 1.2, 0, jib); box(9, .7, .7, craneY, -5.5, 1.2, 0, jib); box(2.4, 1.6, 1.4, M.conc, -8.5, .5, 0, jib);
const trolley = new THREE.Group(); jib.add(trolley); trolley.position.set(14, .7, 0);
const cable = box(.03, 1, .03, M.dark, 0, 0, 0, trolley, false); const hookLoad = new THREE.Group(); trolley.add(hookLoad);
box(1.6, .5, 1.0, M.ply, 0, 0, 0, hookLoad); box(1.5, .3, .9, M.block, 0, .4, 0, hookLoad);
// excavator
const exc = new THREE.Group(); scene.add(exc);
box(3.8, .7, .6, M.dark, 0, .35, -.95, exc); box(3.8, .7, .6, M.dark, 0, .35, .95, exc);
const upper = new THREE.Group(); upper.position.y = .8; exc.add(upper);
box(2.6, 1.1, 2.2, M.yellow, .3, .55, 0, upper); box(1.1, 1.4, .95, M.yellow, -.5, 1.6, .6, upper); box(1.0, 1.0, .96, M.cabGlass, -.55, 1.7, .62, upper, false);
box(.9, .9, 2.0, M.dark, 1.5, .75, 0, upper);
const boom = new THREE.Group(); boom.position.set(-1.0, 1.0, -.3); upper.add(boom);
box(3.4, .4, .38, M.yellow, -1.7, 0, 0, boom);
const arm = new THREE.Group(); arm.position.set(-3.4, 0, 0); boom.add(arm); box(2.6, .3, .3, M.yellow, -1.3, 0, 0, arm);
const bucket = new THREE.Group(); bucket.position.set(-2.6, 0, 0); arm.add(bucket); box(.6, .7, .8, M.dark, -.2, -.3, 0, bucket);
const bucketDirt = box(.5, .25, .7, M.cut, -.2, -.05, 0, bucket, false);
const spoil = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), M.sand); spoil.position.set(9.6, 0, -4.6); spoil.receiveShadow = true; spoil.castShadow = true; scene.add(spoil);
// dust sprites
const dustTex = tex(64, (g, s) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(210,190,150,.55)'); gr.addColorStop(1, 'rgba(210,190,150,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });
const dust = []; for (let i = 0; i < 26; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: dustTex, transparent: true, depthWrite: false, opacity: 0 })); scene.add(sp); dust.push({ sp, ph: rnd(), ox: (rnd() - .5) * 3, oz: (rnd() - .5) * 3 }); }

// ---------- camera path ----------
const KP = [[0, 30, 34, 38, 0, 0, 2], [HOOK, 17, 13, 25, 3, -1, 0], [ST[0] + 1.7, 5, 12, 25, 2, -1, 0], [ST[1] + .4, -19, 12, 20, 0, -1, 0], [ST[2], -22, 9, 8, 0, 1, 0], [ST[3], -14, 13, -24, 0, 2, 0],
  [ST[4], 12, 16, -26, 0, 3.5, 0], [ST[5], 27, 10, -6, 0, 3, 0], [ST[6], 24, 9, 18, 0, 3.5, 0], [ST[7], 13, 5, 32, 0, 3.5, 2], [CTA, 7, 3.4, 32, 0, 3.4, 2], [CFG.DUR, 2, 2.9, 27.5, 0, 3.7, 2]];
const posC = new THREE.CatmullRomCurve3(KP.map(k => new THREE.Vector3(k[1], k[2], k[3])), false, 'centripetal');
const tgtC = new THREE.CatmullRomCurve3(KP.map(k => new THREE.Vector3(k[4], k[5], k[6])), false, 'centripetal');
function camAt(t) { let i = 0; while (i < KP.length - 2 && t > KP[i + 1][0]) i++;
  const a = KP[i][0], b = KP[i + 1][0], f = C((t - a) / (b - a)); const ff = i === 0 ? f : f; const u = (i + ff) / (KP.length - 1);
  camera.position.copy(posC.getPoint(u)); camera.lookAt(tgtC.getPoint(u)); }

// ---------- visibility helpers ----------
function show(obj, v) { obj.visible = v; }
function setBars(im, f) { im.count = Math.floor(im.userData.full * C(f)); im.visible = im.count > 0; }

// ---------- per-frame ----------
window.R = function (t) {
  const s = i => ST[i];
  // lighting / dusk
  const dusk = eio(seg(t, CTA - .6, 3.2));
  const sunEl = lerp(0.85, 0.12, dusk), sunAz = lerp(-0.6, -1.15, dusk);
  const sd = new THREE.Vector3(Math.cos(sunEl) * Math.sin(sunAz), Math.sin(sunEl), Math.cos(sunEl) * Math.cos(sunAz));
  sun.position.copy(sd).multiplyScalar(60); sun.target.position.set(0, 0, 0);
  sun.color.setRGB(1, lerp(.95, .62, dusk), lerp(.86, .38, dusk)); sun.intensity = lerp(3.6, 1.6, dusk);
  hemi.intensity = lerp(.45, .25, dusk); scene.environmentIntensity = lerp(.7, .3, dusk);
  skyU.top.value.setRGB(lerp(.24, .16, dusk), lerp(.49, .2, dusk), lerp(.77, .42, dusk));
  skyU.hor.value.setRGB(lerp(.95, .98, dusk), lerp(.86, .62, dusk), lerp(.75, .42, dusk)); skyU.sunDir.value.copy(sd);
  skyU.sunCol.value.setRGB(1, lerp(.95, .7, dusk), lerp(.85, .45, dusk));
  scene.fog.color.setRGB(lerp(.91, .86, dusk), lerp(.85, .62, dusk), lerp(.75, .5, dusk));
  renderer.toneMappingExposure = lerp(.95, 1.0, dusk);
  M.glass.emissiveIntensity = lerp(0, 1.4, eio(seg(t, CTA + .4, 1.6))); M.lamp.emissiveIntensity = lerp(0, 3, eio(seg(t, CTA + .8, 1.2)));
  warm.intensity = lerp(0, 9, eio(seg(t, CTA + .4, 1.6))); warm2.intensity = warm.intensity * .8;

  // excavation
  const ex = seg(t, s(0) + .1, SD - .2), bf = seg(t, s(2) + .1, 1.2);
  fillTop(t < s(2) + .1 ? -PD * eio(ex) : lerp(-PD, -0.25, eio(bf)));
  const pileS = lerp(.15, 1, eio(ex)) * (1 - .55 * eio(bf)); spoil.scale.set(3.2 * pileS, 1.9 * pileS, 2.8 * pileS); spoil.visible = t < s(5);
  // excavator: arrives in hook, digs, leaves after foundations
  const arrive = eo(seg(t, 0.4, 2.6)), leave = eio(seg(t, s(1) + 1.6, 1.6));
  exc.position.set(lerp(24, 9.2, arrive) + leave * 16, 0, lerp(-3, 1.2, arrive)); exc.rotation.y = 0; exc.visible = t < s(2) + 1;
  const dig = (t - s(0) + 10) * 1.6; const cyc = (Math.sin(dig) + 1) / 2, swing = C((Math.sin(dig * .5) + .2) * 1.2);
  const digging = t > s(0) - .3 && t < s(1) + 1.6 ? 1 : 0;
  upper.rotation.y = digging * lerp(0, -1.35, eio(swing));
  boom.rotation.z = digging ? lerp(-.55, -.15, cyc) : -.3; arm.rotation.z = digging ? lerp(.9, .25, cyc) : 1.1; bucket.rotation.z = digging ? lerp(.9, -.2, cyc) : .6;
  bucketDirt.visible = digging && swing < .6;
  dust.forEach((d, i) => { const life = ((t * .35 + d.ph) % 1); const on = (t > s(0) && t < s(1) + 1.2) ? 1 : 0;
    d.sp.position.set(exc.position.x - 4 + d.ox + life * 1.5, .3 + life * 2.5, exc.position.z + d.oz); d.sp.scale.setScalar(1.5 + life * 3); d.sp.material.opacity = on * .45 * Math.sin(Math.PI * life); });
  // foundations
  const fb = seg(t, s(1) + .1, 1.4), fc = seg(t, s(1) + 1.3, 1.7);
  setBars(footBars, eio(fb)); footBars.visible = footBars.visible && t < s(2) + 1.3;
  footings.forEach((f, i) => { const q = eio(C((fc * 1.4) - i * .04)); f.scale.y = Math.max(.001, q); f.position.y = -PD + .3 * q; f.visible = q > 0; });
  beams.forEach((b, i) => { const q = eio(C(fc * 1.3 - .3 - i * .03)); b.scale.y = Math.max(.001, q); b.visible = q > 0; });
  gslab.scale.x = Math.max(.001, eio(seg(t, s(2) + .4, .9))); gslab.visible = t > s(2) + .4;
  // columns
  function cols(cs, a) { const rb = seg(t, a, .9), fw = seg(t, a + .8, .7), cc = seg(t, a + 1.7, .8);
    setBars(cs.bars, eio(rb)); if (t > a + 2.6) cs.bars.visible = false;
    cs.form.forEach((f, i) => { const q = eio(C(fw * 1.3 - i * .03)); f.scale.y = Math.max(.001, q); f.position.y = cs.y0 + cs.h * q / 2; f.visible = q > 0 && cc < 1; });
    cs.conc.forEach(c => c.visible = cc > .5); }
  cols(colsA, s(2) + .8); cols(colsB, s(4) + .15);
  // slabs
  function slab(sl, a) { const pr = seg(t, a, .7), dk = seg(t, a + .5, .6), pc = seg(t, a + 1.1, 1.6);
    setBars(sl.props, eio(pr)); sl.deck.visible = dk > 0; sl.deck.scale.x = Math.max(.001, eio(dk));
    sl.conc.visible = pc > 0; sl.conc.scale.x = Math.max(.001, eio(pc)); sl.conc.position.x = -6.4 * (1 - eio(pc));
    sl.conc.material = pc < 1 || t < a + 3.4 ? M.concWet : M.conc;
    const strip = t > s(5) + .6; sl.props.visible = sl.props.visible && !strip; sl.deck.visible = sl.deck.visible && !strip; }
  slab(slab1, s(3) + .1); slab(slab2, s(4) + 1.4);
  // blockwork
  const bq = seg(t, s(5) + .15, SD + .2); blockIM.count = Math.floor(BL.length * bq); blockIM.visible = t < s(6) + 2.2;
  // scaffold + render
  scaffold.visible = t > s(6) + .05 && t < s(7) + 1.4; scaffold.scale.y = eio(seg(t, s(6) + .05, .7));
  const rd = seg(t, s(6) + .9, 1.6); shell.visible = rd > 0; shellWalls.forEach((w, i) => { const q = eio(C(rd * 1.6 - i * .08)); w.scale.y = Math.max(.001, q); });
  roofTop.visible = rd > .8; canopy.visible = t > s(7) + .3; canopy.scale.x = Math.max(.001, eio(seg(t, s(7) + .3, .8)));
  feature.visible = t > s(7) + .2;
  // windows
  WIN.forEach((w, i) => { const q = eio(seg(t, s(7) + .2 + i * .1, .5)); w.visible = q > 0; w.scale.set(1, Math.max(.001, q), 1); });
  // site clear + finale
  const clr = seg(t, s(7) + 1.0, 1.0); site.visible = clr < 1;
  site.children.forEach(c => { if (c !== crane && c !== cabin) c.position.y = (c.userData.y0 ??= c.position.y) - 2.6 * eio(clr); });
  crane.position.y = -26 * eio(clr); cabin.position.y = -3 * eio(clr);
  jib.rotation.y = -1.57 + Math.sin(t * .18) * 0.9; trolley.position.x = 10 + Math.sin(t * .4) * 5; const hl = 8 + Math.sin(t * .5) * 4; cable.scale.y = hl; cable.position.y = -hl / 2; hookLoad.position.y = -hl - .3;
  const fq = eio(seg(t, s(7) + 1.3, 1.2)); finale.visible = fq > 0;
  bw.forEach(b => { b.scale.y = Math.max(.001, fq); b.position.y = .95 * fq; }); paving.material.opacity = 1;
  finalePalms.forEach((p, i) => p.scale.setScalar(Math.max(.001, eo(C(fq * 1.4 - i * .1)))));
  pool.visible = poolEdge.visible = fq > .3;
  camAt(t);
  renderer.render(scene, camera);
  return true;
};
// scaffold
const scaffold = new THREE.Group(); scene.add(scaffold);
{ const tubes = [];
  const runs = [[-7.2, -6.2, 7.2, -6.2], [7.2, -6.2, 7.2, 6.2], [7.2, 6.2, -7.2, 6.2], [-7.2, 6.2, -7.2, -6.2]];
  const runsIn = [[-6.6, -5.6, 6.6, -5.6], [6.6, -5.6, 6.6, 5.6], [6.6, 5.6, -6.6, 5.6], [-6.6, 5.6, -6.6, -5.6]];
  [runs, runsIn].forEach(rr => rr.forEach(([x0, z0, x1, z1]) => { const L = Math.hypot(x1 - x0, z1 - z0); const n = Math.round(L / 2);
    for (let k = 0; k <= n; k++) { const x = x0 + (x1 - x0) * k / n, z = z0 + (z1 - z0) * k / n; tubes.push([x, 0, z, x, 8.4, z]); }
    for (let y = .2; y < 8.5; y += 2) tubes.push([x0, y, z0, x1, y, z1]);
    for (let k = 0; k < n; k++) { const xa = x0 + (x1 - x0) * k / n, za = z0 + (z1 - z0) * k / n, xb = x0 + (x1 - x0) * (k + 1) / n, zb = z0 + (z1 - z0) * (k + 1) / n; if (k % 2 === 0) tubes.push([xa, .2, za, xb, 8.2, zb]); } }));
  const geo = new THREE.CylinderGeometry(.025, .025, 1, 5); const im = new THREE.InstancedMesh(geo, M.steel, tubes.length); const o = new THREE.Object3D(), up = new THREE.Vector3(0, 1, 0), a = new THREE.Vector3(), b = new THREE.Vector3();
  tubes.forEach((l, i) => { a.set(l[0], l[1], l[2]); b.set(l[3], l[4], l[5]); const d = b.clone().sub(a), L = d.length(); o.position.copy(a).add(b).multiplyScalar(.5); o.quaternion.setFromUnitVectors(up, d.normalize()); o.scale.set(1, L, 1); o.updateMatrix(); im.setMatrixAt(i, o.matrix); });
  im.castShadow = true; scaffold.add(im);
  for (let y = 2.2; y < 8.5; y += 2) [[0, -5.9, 14.4, .6], [0, 5.9, 14.4, .6], [-6.9, 0, .6, 12.4], [6.9, 0, .6, 12.4]].forEach(([x, z, w, d]) => box(w, .05, d, M.ply, x, y, z, scaffold));
}
window.READY = new Promise(r => { if (logoImg.complete) r(); else logoImg.onload = () => { M.hoard.map = hoardTex(); M.hoard.needsUpdate = true; r(); }; });
