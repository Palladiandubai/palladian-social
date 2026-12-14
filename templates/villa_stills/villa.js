import * as THREE from 'three';
import { RoundedBoxGeometry } from './package/examples/jsm/geometries/RoundedBoxGeometry.js';
import { EffectComposer } from './package/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from './package/examples/jsm/postprocessing/RenderPass.js';
import { GTAOPass } from './package/examples/jsm/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from './package/examples/jsm/postprocessing/UnrealBloomPass.js';
import { BokehPass } from './package/examples/jsm/postprocessing/BokehPass.js';
import { OutputPass } from './package/examples/jsm/postprocessing/OutputPass.js';

const W = window.VW || 1080, H = window.VH || 1350, PR = window.PR || 2;
let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(PR); renderer.setSize(W, H);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, W / H, 0.05, 800);

// ---------- textures ----------
function tex(size, draw, rx = 1, ry = rx, srgb = true) {
  const cv = document.createElement('canvas'); cv.width = cv.height = size; const g = cv.getContext('2d'); draw(g, size);
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function noise(g, s, base, amp, blots = 0, ba = .06) {
  g.fillStyle = base; g.fillRect(0, 0, s, s); const id = g.getImageData(0, 0, s, s), d = id.data;
  for (let i = 0; i < d.length; i += 4) { const n = (rnd() - .5) * amp; d[i] += n; d[i + 1] += n; d[i + 2] += n; } g.putImageData(id, 0, 0);
  for (let k = 0; k < blots; k++) { const x = rnd() * s, y = rnd() * s, r = 20 + rnd() * 90; const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, rnd() < .5 ? `rgba(0,0,0,${ba})` : `rgba(255,255,255,${ba})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
}
const T = {
  render: tex(1024, (g, s) => noise(g, s, '#f1ece3', 9, 120, .035), 2),
  renderOld: tex(1024, (g, s) => { noise(g, s, '#e0d6c4', 14, 160, .07);
    g.strokeStyle = 'rgba(70,60,45,.75)'; g.lineCap = 'round';
    const crack = (x, y, a, len, w) => { g.lineWidth = w; g.beginPath(); g.moveTo(x, y); for (let i = 0; i < len; i++) { a += (rnd() - .5) * .7; x += Math.cos(a) * 9; y += Math.sin(a) * 9; g.lineTo(x, y); if (rnd() < .06 && w > .8) { const sx = x, sy = y; g.stroke(); crack(sx, sy, a + (rnd() - .5) * 1.6, len / 3, w * .6); g.lineWidth = w; g.beginPath(); g.moveTo(x, y); } } g.stroke(); };
    crack(80, 140, .6, 70, 2.6); crack(700, 60, 1.7, 60, 2.2); crack(300, 820, -.4, 55, 2.0); crack(900, 600, 2.4, 45, 1.8);
    for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(120,100,70,${.05 + rnd() * .08})`; g.fillRect(rnd() * s, 0, 2 + rnd() * 5, s); } }, 1),
  stone: tex(1024, (g, s) => { noise(g, s, '#cdbfa6', 18); let y = 0;
    while (y < s) { const h = 40 + rnd() * 60; let x = -rnd() * 80; while (x < s) { const w = 90 + rnd() * 160; const c = 185 + rnd() * 40;
      g.fillStyle = `rgb(${c},${c * .93},${c * .82})`; g.fillRect(x + 3, y + 3, w - 6, h - 6); g.fillStyle = 'rgba(0,0,0,.05)'; for (let k = 0; k < 40; k++) g.fillRect(x + rnd() * w, y + rnd() * h, 3, 2); x += w; } y += h; } }, 1.5),
  wood: tex(512, (g, s) => { noise(g, s, '#8a5a36', 12); for (let x = 0; x < s; x += 3) { g.fillStyle = `rgba(40,20,8,${rnd() * .22})`; g.fillRect(x, 0, 1 + rnd() * 2, s); } }, 1),
  deck: tex(1024, (g, s) => { noise(g, s, '#9a6a44', 14); for (let y = 0; y < s; y += 64) { g.fillStyle = 'rgba(30,15,5,.55)'; g.fillRect(0, y, s, 3); for (let x = 0; x < s; x += 4) { g.fillStyle = `rgba(50,25,10,${rnd() * .12})`; g.fillRect(x, y + 3, 2, 61); } } }, 3),
  paving: tex(1024, (g, s) => { noise(g, s, '#e2dbcf', 10, 60, .04); g.strokeStyle = 'rgba(120,110,95,.5)'; g.lineWidth = 3;
    for (let x = 0; x <= s; x += 256) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, s); g.stroke(); } for (let y = 0; y <= s; y += 128) { g.beginPath(); g.moveTo(0, y); g.lineTo(s, y); g.stroke(); } }, 6),
  grass: tex(1024, (g, s) => { noise(g, s, '#5c8a33', 46); for (let i = 0; i < 9000; i++) { g.fillStyle = rnd() < .5 ? 'rgba(40,80,20,.5)' : 'rgba(140,190,80,.45)'; g.fillRect(rnd() * s, rnd() * s, 1.5, 4); } }, 4),
  membrane: tex(1024, (g, s) => { noise(g, s, '#c9cccf', 12, 80, .05); g.strokeStyle = 'rgba(80,85,90,.45)'; g.lineWidth = 4; for (let x = 0; x <= s; x += 205) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, s); g.stroke(); } }, 2),
  sand: tex(1024, (g, s) => noise(g, s, '#d9c4a0', 28, 160, .05), 30),
  asphalt: tex(1024, (g, s) => noise(g, s, '#4a4c4f', 28, 80, .05), 12),
  grille: tex(256, (g, s) => { g.fillStyle = '#2a2d30'; g.fillRect(0, 0, s, s); g.strokeStyle = '#9aa0a6'; g.lineWidth = 3;
    for (let r = 10; r < s / 2; r += 12) { g.beginPath(); g.arc(s / 2, s / 2, r, 0, 7); g.stroke(); } g.beginPath(); g.moveTo(0, s / 2); g.lineTo(s, s / 2); g.moveTo(s / 2, 0); g.lineTo(s / 2, s); g.stroke(); }, 1),
  louvre: tex(256, (g, s) => { g.fillStyle = '#d9dcdf'; g.fillRect(0, 0, s, s); for (let y = 0; y < s; y += 16) { g.fillStyle = '#8d9297'; g.fillRect(0, y + 10, s, 6); } }, 1),
  fabric: tex(256, (g, s) => noise(g, s, '#efe9df', 10), 2),
};
// ---------- materials ----------
const M = {
  render: new THREE.MeshStandardMaterial({ map: T.render, roughness: .9 }),
  renderOld: new THREE.MeshStandardMaterial({ map: T.renderOld, roughness: .95 }),
  stone: new THREE.MeshStandardMaterial({ map: T.stone, roughness: .85 }),
  wood: new THREE.MeshStandardMaterial({ map: T.wood, roughness: .6 }),
  deck: new THREE.MeshStandardMaterial({ map: T.deck, roughness: .7 }),
  paving: new THREE.MeshStandardMaterial({ map: T.paving, roughness: .8 }),
  grass: new THREE.MeshStandardMaterial({ map: T.grass, roughness: 1 }),
  sand: new THREE.MeshStandardMaterial({ map: T.sand, roughness: 1 }),
  asphalt: new THREE.MeshStandardMaterial({ map: T.asphalt, roughness: .95 }),
  membrane: new THREE.MeshStandardMaterial({ map: T.membrane, roughness: .7 }),
  glass: new THREE.MeshPhysicalMaterial({ color: 0x8fa6b5, roughness: .03, metalness: .1, reflectivity: .9, clearcoat: 1, transparent: true, opacity: .55, emissive: 0xffb86b, emissiveIntensity: 0, envMapIntensity: 2.2 }),
  interior: new THREE.MeshStandardMaterial({ color: 0x3a3430, roughness: .9, emissive: 0xffb36a, emissiveIntensity: 0 }),
  frame: new THREE.MeshStandardMaterial({ color: 0x2c2f33, roughness: .35, metalness: .8 }),
  coping: new THREE.MeshStandardMaterial({ color: 0xe9e3d8, roughness: .7 }),
  water: new THREE.MeshPhysicalMaterial({ color: 0x1aa9cf, roughness: .02, metalness: 0, transmission: 0, clearcoat: 1, envMapIntensity: 2.5, emissive: 0x0a6a8a, emissiveIntensity: .35 }),
  poolTile: new THREE.MeshStandardMaterial({ color: 0x7fd3e6, roughness: .4 }),
  ac: new THREE.MeshStandardMaterial({ color: 0xe8eaec, roughness: .45, metalness: .3 }),
  grille: new THREE.MeshStandardMaterial({ map: T.grille, roughness: .5, metalness: .6 }),
  louvre: new THREE.MeshStandardMaterial({ map: T.louvre, roughness: .5, metalness: .4 }),
  pipe: new THREE.MeshStandardMaterial({ color: 0xbfc3c7, roughness: .3, metalness: .8 }),
  drain: new THREE.MeshStandardMaterial({ color: 0x3b3e42, roughness: .4, metalness: .7 }),
  sealant: new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .2, emissive: 0xffffff, emissiveIntensity: .08 }),
  sealantOld: new THREE.MeshStandardMaterial({ color: 0x5e4f3c, roughness: 1 }),
  fabric: new THREE.MeshStandardMaterial({ map: T.fabric, roughness: .95 }),
  palmTrunk: new THREE.MeshStandardMaterial({ color: 0x8b6b48, roughness: 1 }),
  leaf: new THREE.MeshStandardMaterial({ color: 0x3b7428, roughness: .7, side: THREE.DoubleSide }),
  plant: new THREE.MeshStandardMaterial({ color: 0x4e8a33, roughness: .9 }),
  planter: new THREE.MeshStandardMaterial({ color: 0x5b5e61, roughness: .6 }),
  lamp: new THREE.MeshStandardMaterial({ color: 0xfff3dc, emissive: 0xffc27a, emissiveIntensity: 0 }),
  neighbour: new THREE.MeshStandardMaterial({ color: 0xe8e0d2, roughness: .9 }),
  sail: new THREE.MeshStandardMaterial({ color: 0xf3efe6, roughness: .9, side: THREE.DoubleSide }),
  dark: new THREE.MeshStandardMaterial({ color: 0x222426, roughness: .6 }),
  tank: new THREE.MeshStandardMaterial({ color: 0xf2f2f0, roughness: .5 }),
  tape: new THREE.MeshStandardMaterial({ color: 0x26bc33, roughness: .6 }),
};
function uvScale(geo, w, h, d) { // box UVs in metres
  const p = geo.attributes.position, n = geo.attributes.normal, uv = geo.attributes.uv;
  for (let i = 0; i < uv.count; i++) { const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i));
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    if (ax > .5) uv.setXY(i, z / 3, y / 3); else if (ay > .5) uv.setXY(i, x / 3, z / 3); else uv.setXY(i, x / 3, y / 3); }
  return geo;
}
function box(w, h, d, mat, x, y, z, par = scene, rounded = 0) {
  const geo = rounded ? new RoundedBoxGeometry(w, h, d, 2, rounded) : new THREE.BoxGeometry(w, h, d);
  uvScale(geo, w, h, d); geo.translate(0, 0, 0);
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; par.add(m);
  // world-space uv offset so textures don't repeat identically
  return m;
}
// wall along X (normal +z or -z) with openings [x0,x1,y0,y1] in local coords from wall start
function wallX(x0, x1, z, y0, y1, t, ops, mat, par = scene) {
  const xs = new Set([x0, x1]); ops.forEach(o => { xs.add(x0 + o[0]); xs.add(x0 + o[1]); }); const X = [...xs].sort((a, b) => a - b);
  for (let i = 0; i < X.length - 1; i++) { const a = X[i], b = X[i + 1], mid = (a + b) / 2;
    const o = ops.find(o => mid > x0 + o[0] && mid < x0 + o[1]);
    if (!o) box(b - a, y1 - y0, t, mat, mid, (y0 + y1) / 2, z, par);
    else { if (o[2] > y0) box(b - a, o[2] - y0, t, mat, mid, (y0 + o[2]) / 2, z, par); if (o[3] < y1) box(b - a, y1 - o[3], t, mat, mid, (o[3] + y1) / 2, z, par); } }
}
function wallZ(z0, z1, x, y0, y1, t, ops, mat, par = scene) {
  const g = new THREE.Group(); g.position.set(x, 0, 0); g.rotation.y = -Math.PI / 2; par.add(g);
  wallX(z0, z1, 0, y0, y1, t, ops, mat, g); return g;
}
function glazing(x, y, z, w, h, axis = 'x', par = scene, mullions = 1) {
  const g = new THREE.Group(); g.position.set(x, y, z); if (axis === 'z') g.rotation.y = Math.PI / 2; par.add(g);
  const ft = .06;
  box(w, ft, .1, M.frame, 0, -h / 2 + ft / 2, 0, g); box(w, ft, .1, M.frame, 0, h / 2 - ft / 2, 0, g);
  box(ft, h, .1, M.frame, -w / 2 + ft / 2, 0, 0, g); box(ft, h, .1, M.frame, w / 2 - ft / 2, 0, 0, g);
  for (let k = 1; k <= mullions; k++) box(ft, h, .1, M.frame, -w / 2 + k * w / (mullions + 1), 0, 0, g);
  const gl = new THREE.Mesh(new THREE.PlaneGeometry(w - .1, h - .1), M.glass); gl.position.z = .02; g.add(gl);
  const back = new THREE.Mesh(new THREE.PlaneGeometry(w, h), M.interior); back.position.z = -.6; g.add(back); BACKS.push(back);
  return g;
}

const BACKS = [];
// ---------- sky + env ----------
const skyU = { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3(0, 1, 0) }, sunCol: { value: new THREE.Color() }, glow: { value: 1 } };
const skyMat = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: skyU,
  vertexShader: `varying vec3 vP; void main(){ vP=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform vec3 top,hor,sunDir,sunCol; uniform float glow; varying vec3 vP;
  void main(){ vec3 d=normalize(vP); float h=clamp(d.y,0.,1.); vec3 c=mix(hor,top,pow(h,.5)); float s=max(dot(d,normalize(sunDir)),0.);
  c+=sunCol*(pow(s,800.)*6.+pow(s,24.)*.35*glow+pow(s,4.)*.12*glow); c=mix(c,hor*.92,smoothstep(.02,-.08,d.y)); gl_FragColor=vec4(c,1.); }` });
const sky = new THREE.Mesh(new THREE.SphereGeometry(500, 48, 24), skyMat); scene.add(sky);
const pmrem = new THREE.PMREMGenerator(renderer);
const sun = new THREE.DirectionalLight(0xffffff, 3); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096);
Object.assign(sun.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 1, far: 140 }); sun.shadow.bias = -0.0002; sun.shadow.normalBias = .02; sun.shadow.radius = 4;
scene.add(sun, sun.target);
const hemi = new THREE.HemisphereLight(0xcfe2ff, 0xc8a77c, .3); scene.add(hemi);
scene.fog = new THREE.Fog(0xe8d3b6, 80, 320);

// ---------- site ----------
const ground = new THREE.Mesh(new THREE.PlaneGeometry(700, 700).rotateX(-Math.PI / 2), M.sand); ground.receiveShadow = true; ground.position.y = -.02; scene.add(ground);
const plotPave = new THREE.Mesh(new THREE.PlaneGeometry(34, 30).rotateX(-Math.PI / 2), M.paving); plotPave.position.set(0, 0, 3); plotPave.receiveShadow = true; scene.add(plotPave);
const road = new THREE.Mesh(new THREE.PlaneGeometry(400, 10).rotateX(-Math.PI / 2), M.asphalt); road.position.set(0, .01, 25); road.receiveShadow = true; scene.add(road);
const lawn = new THREE.Mesh(new THREE.PlaneGeometry(11, 9).rotateX(-Math.PI / 2), M.grass); lawn.position.set(-10, .03, 12); lawn.receiveShadow = true; scene.add(lawn);
// boundary wall
[[0, -12, 34, .3], [-17, 3, .3, 30], [17, 3, .3, 30]].forEach(([x, z, w, d]) => box(w, 2, d, M.render, x, 1, z));
box(12, 2, .3, M.render, -11, 1, 18); box(12, 2, .3, M.render, 11, 1, 18);
box(12, .08, .4, M.coping, -11, 2.04, 18); box(12, .08, .4, M.coping, 11, 2.04, 18);

// ---------- villa ----------
const V = new THREE.Group(); scene.add(V);
const GF = 3.6, FF = 7.2, T_ = .3;
// ground floor slab/plinth
box(15.2, .35, 11.2, M.coping, 0, .17, 0, V);
// ground floor walls: x -7..7, z -5..5 ; front at z=5
wallX(-7, 7, 5, .35, GF, T_, [[1.2, 6.4, .45, 3.2], [8.0, 9.6, .45, 3.0], [10.4, 13.2, 1.0, 3.0]], M.render, V);
wallX(-7, 7, -5, .35, GF, T_, [[2, 4.5, 1.2, 2.6], [9, 12, 1.2, 2.6]], M.render, V);
wallZ(-5, 5, -7, .35, GF, T_, [[2.5, 7.5, .45, 3.0]], M.render, V);
const sideWall = wallZ(-5, 5, 7, .35, GF, T_, [[3, 5.2, 1.0, 2.8]], M.render, V);
// stone feature column at front-right
box(2.2, GF - .35, .38, M.stone, 6.0, (GF + .35) / 2, 5.05, V);
// first floor slab + cantilever
box(15.6, .35, 11.8, M.coping, -.2, GF + .17, .2, V);
// first floor walls (setback: x -6..5, z -4.5..4.5)
wallX(-6, 5, 4.5, GF + .35, FF, T_, [[.8, 7.6, GF + .55, FF - .5]], M.render, V);
wallX(-6, 5, -4.5, GF + .35, FF, T_, [[2, 5, GF + 1.2, FF - .8]], M.render, V);
wallZ(-4.5, 4.5, -6, GF + .35, FF, T_, [[2.5, 6.5, GF + 1.0, FF - .8]], M.render, V);
wallZ(-4.5, 4.5, 5, GF + .35, FF, T_, [[2.5, 4.5, GF + 1.0, FF - .8]], M.render, V);
// wood slat screen on first floor front right
for (let i = 0; i < 16; i++) box(.06, FF - GF - .5, .12, M.wood, 2.65 + i * .15, (GF + .35 + FF) / 2, 4.85, V);
// roof slab + parapets
box(11.6, .3, 9.6, M.coping, -.5, FF + .15, 0, V);
const PAR = 1.0;
[[-.5, 4.65, 11.6, .2], [-.5, -4.65, 11.6, .2]].forEach(([x, z, w, d]) => { box(w, PAR, d, M.render, x, FF + .3 + PAR / 2, z, V); box(w + .1, .06, d + .12, M.coping, x, FF + .3 + PAR + .03, z, V); });
[[-6.2, 0, .2, 9.5], [5.2, 0, .2, 9.5]].forEach(([x, z, w, d]) => { box(w, PAR, d, M.render, x, FF + .3 + PAR / 2, z, V); box(w + .12, .06, d + .1, M.coping, x, FF + .3 + PAR + .03, z, V); });
// GF roof terrace parapet (front, over cantilever) glass balustrade
const bal = new THREE.Mesh(new THREE.PlaneGeometry(14.8, 1.0), M.glass); bal.position.set(-.2, GF + .85, 6.08); V.add(bal);
box(14.8, .05, .06, M.frame, -.2, GF + 1.36, 6.08, V);
// roof membrane
const memb = new THREE.Mesh(new THREE.PlaneGeometry(11.2, 9.1).rotateX(-Math.PI / 2), M.membrane); memb.position.set(-.5, FF + .305, 0); memb.receiveShadow = true; V.add(memb);
// upstands (membrane turned up parapet)
[[-.5, 4.52, 11.2, .02], [-.5, -4.52, 11.2, .02]].forEach(([x, z, w, d]) => box(w, .3, .03, M.membrane, x, FF + .45, z, V));
// roof drains
const drains = []; [[-5.6, -4.0], [4.6, -4.0], [-5.6, 4.0], [4.6, 4.0]].forEach(([x, z]) => { const d = new THREE.Mesh(new THREE.CylinderGeometry(.14, .16, .05, 24), M.drain); d.position.set(x, FF + .33, z); d.castShadow = true; V.add(d); drains.push(d); });
// AC condensers on roof
const acs = []; for (let i = 0; i < 3; i++) { const g = new THREE.Group(); g.position.set(-4 + i * 1.6, FF + .3, -2.6); V.add(g);
  box(1.1, .95, .45, M.ac, 0, .55, 0, g, .03); const f = new THREE.Mesh(new THREE.CircleGeometry(.34, 32), M.grille); f.position.set(0, .58, .231); g.add(f);
  box(1.1, .05, .5, M.frame, 0, .05, 0, g); acs.push(g); }
box(4.8, .06, .06, M.pipe, -2.4, FF + .45, -2.2, V); box(.06, .06, 2.0, M.pipe, -6.0 + .4, FF + .45, -1.2, V);
// water tank
const tank = new THREE.Mesh(new THREE.CylinderGeometry(.6, .6, 1.2, 32), M.tank); tank.position.set(3.4, FF + .9, -1.0); tank.castShadow = true; V.add(tank);
// stair head room
box(2.6, 2.6, 2.4, M.render, 2.6, FF + .3 + 1.3, 2.4, V); box(2.7, .08, 2.5, M.coping, 2.6, FF + 2.95, 2.4, V);
// canopy over entrance
box(4.2, .25, 2.2, M.coping, 4.2, GF - .1 + 0.0, 6.1, V);

// glazing
const winGF1 = glazing(-2.2, 1.8, 5.16, 5.2, 2.75, 'x', V, 3);
const door = new THREE.Group(); door.position.set(1.8, 1.7, 5.18); V.add(door); box(1.6, 2.55, .08, M.wood, 0, 0, 0, door); box(.04, 1.2, .06, M.frame, .6, 0, .06, door);
glazing(4.8, 2.0, 5.16, 2.8, 2.0, 'x', V, 1);
glazing(-2.2, (GF + .55 + FF - .5) / 2, 4.66, 6.8, FF - .5 - GF - .55, 'x', V, 4);
glazing(-3.75, 1.9, -5.16, 2.5, 1.4, 'x', V, 1); glazing(3.5, 1.9, -5.16, 3, 1.4, 'x', V, 1);
glazing(-7.16, 1.72, 0, 5, 2.55, 'z', V, 2);
const sideWin = glazing(7.16, 1.9, -1.1, 2.2, 1.8, 'z', V, 1);
glazing(-6.16, GF + 1.9, 0, 4, 2.2, 'z', V, 2); glazing(5.16, GF + 1.9, -1, 2, 2.2, 'z', V, 1);
glazing(-1.5, GF + 2.0, -4.66, 3, 2.0, 'x', V, 1);
// sealant beads around ground floor side window (for close-up)
const sealG = new THREE.Group(); V.add(sealG);
function bead(x1, y1, z1, x2, y2, z2, mat) { const a = new THREE.Vector3(x1, y1, z1), b = new THREE.Vector3(x2, y2, z2), d = b.clone().sub(a);
  const m = new THREE.Mesh(new THREE.CapsuleGeometry(.035, d.length(), 4, 10), mat); m.position.copy(a).add(b).multiplyScalar(.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); sealG.add(m); return m; }
// side window at x=7.16 face, z from -2.2..0, y 1.0..2.8
const sx = 7.22; [[1.0,1.35],[1.42,1.9],[2.0,2.45],[2.52,2.8]].forEach(([a,b])=>bead(sx,a,-2.2,sx,b,-2.2,M.sealantOld)); [[-2.2,-1.75],[-1.62,-1.0],[-0.88,-0.4],[-0.3,0]].forEach(([a,b])=>bead(sx,2.8,a,sx,2.8,b,M.sealantOld)); bead(sx, 1.0, 0, sx, 2.8, 0, M.sealant); bead(sx, 1.0, -2.2, sx, 1.0, 0, M.sealant);
// old render patch on the side wall (right part) for the render-crack shot
const oldPatch = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 3.1), M.renderOld); oldPatch.position.set(7.158, 1.95, 3.4); oldPatch.rotation.y = Math.PI / 2; oldPatch.receiveShadow = true; V.add(oldPatch);
// tape line between old and new (masking tape look)


// ---------- garden: pool, deck, pergola, loungers, palms ----------
const G = new THREE.Group(); scene.add(G);
box(10.4, .12, 5.2, M.deck, 8.0, .06, 11.6, G); // deck around pool
box(8.4, .14, 3.4, M.poolTile, 8.0, .02, 11.6, G);
const water = new THREE.Mesh(new THREE.PlaneGeometry(8.0, 3.0).rotateX(-Math.PI / 2), M.water); water.position.set(8.0, .1, 11.6); G.add(water);
box(8.6, .08, .25, M.coping, 8.0, .14, 9.8, G); box(8.6, .08, .25, M.coping, 8.0, .14, 13.4, G);
// pergola over lounge on left
const per = new THREE.Group(); per.position.set(-10, 0, 7.5); G.add(per);
[[-2.6, -1.8], [2.6, -1.8], [-2.6, 1.8], [2.6, 1.8]].forEach(([x, z]) => box(.18, 2.8, .18, M.wood, x, 1.4, z, per, .02));
box(5.6, .22, .16, M.wood, 0, 2.85, -1.8, per); box(5.6, .22, .16, M.wood, 0, 2.85, 1.8, per);
for (let i = 0; i < 14; i++) box(.07, .16, 4.0, M.wood, -2.6 + i * .4, 3.02, 0, per);
box(5.0, .1, 3.6, M.deck, 0, .05, 0, per);
// outdoor sofa
box(3.0, .4, .9, M.fabric, 0, .32, -1.1, per, .08); box(3.0, .55, .22, M.fabric, 0, .62, -1.5, per, .08); box(1.2, .35, .7, M.wood, 0, .2, .2, per, .03);
// loungers by pool
for (let i = 0; i < 3; i++) { const l = new THREE.Group(); l.position.set(5.2 + i * 2.2, .12, 14.4); G.add(l); box(.75, .12, 1.9, M.fabric, 0, .3, 0, l, .04); const back = box(.75, .1, .7, M.fabric, 0, .55, -.75, l, .04); back.rotation.x = -.6; box(.7, .25, 1.8, M.wood, 0, .12, 0, l); }
// planters + plants
function shrub(x, z, r = .6) { const s = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 2), M.plant); s.position.set(x, r * .8, z); s.scale.y = .8; s.castShadow = true; scene.add(s);
  const p = s.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const k = 1 + (rnd() - .5) * .25; p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * k); } s.geometry.computeVertexNormals(); }
[[-6.5, 6.6], [-4.8, 6.4], [-14, 10], [-13.5, 15], [14.5, 9.5], [-7.5, 16]].forEach(([x, z]) => shrub(x, z, .5 + rnd() * .4));
function palm(x, z, h) { const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g); const segs = 10; let py = 0, px = 0, lean = (rnd() - .5) * .25;
  for (let i = 0; i < segs; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(.16 - i * .006, .19 - i * .006, h / segs, 10), M.palmTrunk); c.position.set(px, py + h / segs / 2, 0); c.rotation.z = lean; c.castShadow = true; g.add(c); py += h / segs; px -= Math.sin(lean) * h / segs; }
  for (let k = 0; k < 14; k++) { const geo = new THREE.PlaneGeometry(.7, 3.4, 2, 10); const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { const yy = p.getY(i) + 1.7; const xx = p.getX(i); p.setZ(i, -.13 * yy * yy + Math.abs(xx) * .5); p.setX(i, xx * (1 - yy / 3.6) * (1 + .25 * Math.sin(yy * 9))); }
    geo.translate(0, 1.7, 0); geo.computeVertexNormals(); const f = new THREE.Mesh(geo, M.leaf); f.position.set(px, py, 0); f.rotation.set(-.9 - rnd() * .6, k / 14 * Math.PI * 2 + rnd() * .2, 0, 'YXZ'); f.castShadow = true; g.add(f); } }
palm(-14, 13.5, 6.5); palm(-12.5, 16.5, 5.6); palm(14.8, 15.5, 6.8); palm(14, -9, 6.2); palm(-14.5, -9.5, 5.8); palm(12.8, 16.8, 5.2);
// garden lights
const lamps = []; [[-12, 12], [-8, 12], [3.4, 15.6], [12.6, 15.6], [-1.2, 7.2], [1.2, 7.2]].forEach(([x, z]) => { const s = new THREE.Mesh(new THREE.CylinderGeometry(.07, .09, .45, 12), M.lamp); s.position.set(x, .25, z); scene.add(s); lamps.push(s); });
const warm = []; [[-2.2, 1.8, 4.2], [-2.2, 5.6, 3.6], [-7, 1.8, 0], [4.8, 2, 4.2]].forEach(([x, y, z]) => { const l = new THREE.PointLight(0xffb366, 0, 12, 1.6); l.position.set(x, y, z); scene.add(l); warm.push(l); });
const poolLight = new THREE.PointLight(0x5fd6ff, 0, 7, 1.5); poolLight.position.set(8, .05, 11.6); scene.add(poolLight);
// neighbours
function nb(x, z, w, d, ry = 0) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
  box(w, 3.6, d, M.neighbour, 0, 1.8, 0, g); box(w * .75, 3.4, d * .85, M.neighbour, -w * .1, 5.3, 0, g); box(w + .2, .25, d + .2, M.coping, 0, 3.7, 0, g); box(w * .75 + .2, .6, d * .85 + .2, M.coping, -w * .1, 7.1, 0, g);
  for (let i = 0; i < 3; i++) { const gl = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 2.0), M.glass); gl.position.set(-w / 2 + 2.2 + i * 3.2, 1.9, d / 2 + .02); g.add(gl); } }
nb(-30, -2, 14, 12); nb(30, -1, 13, 12); nb(0, -32, 15, 12); nb(-28, 44, 14, 11, Math.PI); nb(4, 46, 15, 11, Math.PI); nb(34, 44, 13, 11, Math.PI);

// ---------- post ----------
const composer = new EffectComposer(renderer); composer.setPixelRatio(PR); composer.setSize(W, H);
const rp = new RenderPass(scene, camera); composer.addPass(rp);
const ao = new GTAOPass(scene, camera, W * PR, H * PR); ao.output = GTAOPass.OUTPUT.Default; ao.blendIntensity = .9;
ao.updateGtaoMaterial({ radius: .6, distanceExponent: 1.5, thickness: 1.5, scale: 1.0, samples: 16 }); ao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 8, rings: 2, samples: 16 }); composer.addPass(ao);
const bokeh = new BokehPass(scene, camera, { focus: 10, aperture: .0002, maxblur: .006 }); composer.addPass(bokeh);
const bloom = new UnrealBloomPass(new THREE.Vector2(W * PR, H * PR), .25, .5, .92); composer.addPass(bloom);
composer.addPass(new OutputPass());


// ---------- interior (ground floor) ----------
const T2 = {
  tile: tex(1024, (g, s) => { noise(g, s, '#d9d6d0', 8, 40, .03); g.strokeStyle = 'rgba(140,135,128,.55)'; g.lineWidth = 2;
    for (let x = 0; x <= s; x += 512) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, s); g.stroke(); } for (let y = 0; y <= s; y += 256) { g.beginPath(); g.moveTo(0, y); g.lineTo(s, y); g.stroke(); }
    for (let i = 0; i < 40; i++) { g.strokeStyle = `rgba(160,155,148,${.1 + rnd() * .15})`; g.lineWidth = 1 + rnd() * 2; g.beginPath(); let x = rnd() * s, y = rnd() * s; g.moveTo(x, y); for (let k = 0; k < 8; k++) { x += (rnd() - .3) * 60; y += (rnd() - .5) * 40; g.lineTo(x, y); } g.stroke(); } }, 5),
  screed: tex(1024, (g, s) => noise(g, s, '#a9a59e', 20, 200, .08), 4),
  rug: tex(512, (g, s) => { noise(g, s, '#cbbba3', 16); g.strokeStyle = 'rgba(90,75,55,.35)'; g.lineWidth = 6; g.strokeRect(24, 24, s - 48, s - 48); }, 1),
};
const MI = {
  tile: new THREE.MeshStandardMaterial({ map: T2.tile, roughness: .25, metalness: 0 }),
  screed: new THREE.MeshStandardMaterial({ map: T2.screed, roughness: .95 }),
  gyp: new THREE.MeshStandardMaterial({ color: 0xf6f4f0, roughness: .95 }),
  cove: new THREE.MeshStandardMaterial({ color: 0xfff1da, emissive: 0xffd7a0, emissiveIntensity: 2.2 }),
  dl: new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff0d8, emissiveIntensity: 3 }),
  sofa: new THREE.MeshStandardMaterial({ color: 0xbdb3a4, roughness: .95 }),
  rug: new THREE.MeshStandardMaterial({ map: T2.rug, roughness: 1 }),
  marble: new THREE.MeshStandardMaterial({ color: 0xece9e4, roughness: .15 }),
  black: new THREE.MeshStandardMaterial({ color: 0x1c1d1f, roughness: .4, metalness: .3 }),
  brass: new THREE.MeshStandardMaterial({ color: 0xc9a86a, roughness: .3, metalness: .9 }),
  steel: new THREE.MeshStandardMaterial({ color: 0x2f3438, roughness: .5, metalness: .7 }),
  prop: new THREE.MeshStandardMaterial({ color: 0xd88a2b, roughness: .5, metalness: .6 }),
  sheet: new THREE.MeshStandardMaterial({ color: 0xe8e4dc, roughness: 1, side: THREE.DoubleSide }),
  block: new THREE.MeshStandardMaterial({ color: 0xbdb9b2, roughness: .95 }),
  pipeG: new THREE.MeshStandardMaterial({ color: 0x2f8f3a, roughness: .5 }),
  pipeB: new THREE.MeshStandardMaterial({ color: 0x1f6fb0, roughness: .5 }),
  bag: new THREE.MeshStandardMaterial({ color: 0xd9cfbd, roughness: 1 }),
  annex: new THREE.MeshPhysicalMaterial({ color: 0x26bc33, transparent: true, opacity: .32, roughness: .2, emissive: 0x26bc33, emissiveIntensity: .35, depthWrite: false }),
};
const FIT = new THREE.Group(), RENO = new THREE.Group(), ANNEX = new THREE.Group(); scene.add(FIT, RENO, ANNEX);
function ib(w, h, d, m, x, y, z, par, r = 0) { return box(w, h, d, m, x, y, z, par, r); }
// shared: floor
const tfloor = new THREE.Mesh(new THREE.PlaneGeometry(13.6, 9.6).rotateX(-Math.PI / 2), MI.tile); tfloor.position.set(0, .36, 0); tfloor.receiveShadow = true; FIT.add(tfloor);
// fit-out ceiling: dropped panel with cove
ib(13.6, .06, 9.6, MI.gyp, 0, 3.32, 0, FIT); ib(9.4, .18, 6.0, MI.gyp, -.6, 3.18, -.6, FIT);
[[-.6, -3.65, 9.6, .04], [-5.35, -.6, .04, 6.2]].forEach(([x, z, w, d]) => ib(w, .03, d, MI.cove, x, 3.25, z, FIT));
for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { const c = new THREE.Mesh(new THREE.CircleGeometry(.06, 16).rotateX(Math.PI / 2), MI.dl); c.position.set(-4.6 + i * 2.6, 3.085, -2.4 + j * 3.6); FIT.add(c); }
// joinery feature wall (back wall z=-4.85)
for (let i = 0; i < 46; i++) ib(.05, 2.9, .06, M.wood, -5.6 + i * .12, 1.82, -4.78, FIT);
ib(2.6, 1.5, .08, MI.black, -2.8, 1.75, -4.7, FIT); // TV
ib(4.2, .45, .5, M.wood, -2.8, .6, -4.55, FIT); // console
// sofa, rug, table, plant, pendant + dining
const rug = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 3.0).rotateX(-Math.PI / 2), MI.rug); rug.position.set(-2.8, .37, -1.5); rug.receiveShadow = true; FIT.add(rug);
ib(3.4, .42, 1.0, MI.sofa, -2.8, .6, .2, FIT, .1); ib(3.4, .6, .25, MI.sofa, -2.8, .95, .62, FIT, .1); ib(.3, .55, 1.0, MI.sofa, -4.35, .75, .2, FIT, .1); ib(.3, .55, 1.0, MI.sofa, -1.25, .75, .2, FIT, .1);
ib(1.4, .06, .8, MI.marble, -2.8, .78, -1.6, FIT, .02); ib(.06, .4, .06, MI.brass, -2.2, .56, -1.6, FIT); ib(.06, .4, .06, MI.brass, -3.4, .56, -1.6, FIT);
ib(2.4, .06, 1.1, M.wood, 3.4, 1.12, -2.2, FIT, .02); ib(.1, .74, .1, MI.black, 2.4, .73, -2.2, FIT); ib(.1, .74, .1, MI.black, 4.4, .73, -2.2, FIT);
for (let k = 0; k < 4; k++) ib(.45, .45, .45, MI.sofa, 2.6 + (k % 2) * 1.6, .62, -2.2 + (k < 2 ? -.85 : .85), FIT, .06);
for (let k = 0; k < 3; k++) { const p = new THREE.Mesh(new THREE.SphereGeometry(.17, 24, 16), MI.cove); p.position.set(2.8 + k * .6, 2.3, -2.2); FIT.add(p); ib(.01, .8, .01, MI.black, 2.8 + k * .6, 2.75, -2.2, FIT); }
const plant = new THREE.Mesh(new THREE.IcosahedronGeometry(.55, 2), M.plant); plant.position.set(-6.0, 1.2, -3.8); FIT.add(plant); ib(.6, .7, .6, M.planter, -6.0, .7, -3.8, FIT, .05);
const fitLight = new THREE.PointLight(0xffd6a0, 6, 12, 1.5); fitLight.position.set(-1, 2.9, -1); FIT.add(fitLight);
// ---------- renovation ----------
const sf = new THREE.Mesh(new THREE.PlaneGeometry(13.6, 9.6).rotateX(-Math.PI / 2), MI.screed); sf.position.set(0, .36, 0); sf.receiveShadow = true; RENO.add(sf);
// partition wall x=0 from z=-4.85..4.0 with 3.2 m opening z -2.6..0.6
ib(.2, 2.95, 2.2, M.render, .6, 1.84, -3.75, RENO); ib(.2, 2.95, 3.2, M.render, .6, 1.84, 2.25, RENO); ib(.2, .55, 3.4, M.render, .6, 3.0, -1.0, RENO);
// exposed blockwork at opening edges
for (let y = 0; y < 12; y++) { ib(.22, .19, .38, MI.block, .6, .46 + y * .2, -2.48, RENO); ib(.22, .19, .38, MI.block, .6, .46 + y * .2, .48, RENO); }
// steel beam (I-section) across opening
ib(.22, .03, 3.8, MI.steel, .6, 2.74, -1.0, RENO); ib(.22, .03, 3.8, MI.steel, .6, 2.46, -1.0, RENO); ib(.03, .26, 3.8, MI.steel, .6, 2.6, -1.0, RENO);
// props
[-2.1, -1.0, .1].forEach(z => { ib(.08, 2.06, .08, MI.prop, 1.3, 1.4, z, RENO); ib(.08, 2.06, .08, MI.prop, -.1, 1.4, z, RENO); ib(1.5, .12, .14, MI.prop, .6, 2.42, z, RENO); ib(.3, .04, .3, MI.prop, 1.3, .38, z, RENO); ib(.3, .04, .3, MI.prop, -.1, .38, z, RENO); });

// dust sheet, bags, pipes in chase, ladder
const sheet = new THREE.Mesh(new THREE.PlaneGeometry(4, 3, 20, 15), MI.sheet); { const p = sheet.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 3) * .04 + Math.cos(p.getY(i) * 4) * .03); sheet.geometry.computeVertexNormals(); }
sheet.rotation.x = -Math.PI / 2; sheet.position.set(-3.5, .4, -2.5); sheet.receiveShadow = true; RENO.add(sheet);
for (let k = 0; k < 5; k++) ib(.5, .14, .38, MI.bag, 3.6 + (k % 3) * .52, .44 + Math.floor(k / 3) * .14, -3.9, RENO, .05);
function pipe(x1, y1, z1, x2, y2, z2, m, r = .03) { const a = new THREE.Vector3(x1, y1, z1), b = new THREE.Vector3(x2, y2, z2), d = b.clone().sub(a); const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d.length(), 12), m); c.position.copy(a).add(b).multiplyScalar(.5); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); c.castShadow = true; RENO.add(c); }
pipe(-5.0, .5, -4.75, -5.0, 2.9, -4.75, MI.pipeB); pipe(-5.0, 2.9, -4.75, -1.0, 2.9, -4.75, MI.pipeB); pipe(-4.6, .45, -4.72, -4.6, 2.6, -4.72, MI.pipeG, .05); pipe(-4.6, .45, -4.72, -.5, .45, -4.72, MI.pipeG, .05);
ib(.5, 2.9, .08, M.render, -4.8, 1.85, -4.7, RENO); // chase cut highlight placeholder (hidden behind pipes)
const ladder = new THREE.Group(); ladder.position.set(-1.6, .36, -1.8); ladder.rotation.y = .5; RENO.add(ladder);
[[-.25, 0], [.25, 0]].forEach(([x]) => { const r = ib(.05, 2.2, .05, M.ac, x, 1.05, 0, ladder); r.rotation.x = .18; }); for (let k = 0; k < 6; k++) ib(.5, .03, .06, M.ac, 0, .3 + k * .33, -.05 - k * .055, ladder);
const renoLight = new THREE.PointLight(0xfff3e0, 12, 14, 1.4); renoLight.position.set(2.5, 2.8, 1.5); const rl2 = new THREE.PointLight(0xfff3e0, 8, 12, 1.4); rl2.position.set(-3, 2.8, -2.5); RENO.add(rl2); RENO.add(renoLight);
// ---------- extension annex ----------
const ax = new THREE.Mesh(new THREE.BoxGeometry(4.6, 3.3, 7), MI.annex); ax.position.set(9.6, 1.65 + .05, -1.2); ANNEX.add(ax);
const edges = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(4.6, 3.3, 7)), new THREE.LineBasicMaterial({ color: 0x8ff09a })); edges.position.copy(ax.position); ANNEX.add(edges);
const fl = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 7).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x26bc33, transparent: true, opacity: .25, depthWrite: false })); fl.position.set(9.6, .06, -1.2); ANNEX.add(fl);
function setMode(mode) {
  const inside = mode === 'fit' || mode === 'reno';
  FIT.visible = mode === 'fit'; RENO.visible = mode === 'reno'; ANNEX.visible = mode === 'annex';
  BACKS.forEach(b => b.visible = !inside);
  if (inside) { M.glass.opacity = .12; } else { M.glass.opacity = .55; }
}

function setLight(o) {
  const el = o.el, az = o.az; const d = new THREE.Vector3(Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az));
  sun.position.copy(d).multiplyScalar(70); sun.target.position.set(0, 0, 0); sun.color.set(o.sunCol); sun.intensity = o.sunI;
  hemi.intensity = o.hemi; skyU.top.value.set(o.top); skyU.hor.value.set(o.hor); skyU.sunDir.value.copy(d); skyU.sunCol.value.set(o.sunCol); skyU.glow.value = o.glow ?? 1;
  scene.fog.color.set(o.hor); renderer.toneMappingExposure = o.exp;
  // env from sky
  const es = new THREE.Scene(); es.add(new THREE.Mesh(sky.geometry, skyMat)); const gp = new THREE.Mesh(new THREE.PlaneGeometry(900, 900).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: o.groundCol || 0xb59c78 })); gp.position.y = -1; es.add(gp);
  scene.environment = pmrem.fromScene(es, .02).texture; scene.environmentIntensity = o.env;
  const n = o.night || 0; M.glass.emissiveIntensity = n * .9; M.interior.emissiveIntensity = n * 2.2; M.lamp.emissiveIntensity = n * 4; warm.forEach(l => l.intensity = n * 14); poolLight.intensity = n * 10; M.water.emissiveIntensity = .35 + n * .8;
}
const LIGHTS = {
  golden: { el: .32, az: -.75, sunCol: '#ffd9a8', sunI: 4.2, hemi: .25, top: '#4b7fc0', hor: '#f3d6b0', exp: .95, env: .8 },
  midday: { el: .95, az: -.5, sunCol: '#fff6e8', sunI: 4.0, hemi: .35, top: '#3f7cc9', hor: '#e9e2d4', exp: .9, env: .9 },
  sunset: { el: .1, az: -1.0, sunCol: '#ffae6b', sunI: 3.4, hemi: .2, top: '#4a5f9a', hor: '#f6b98a', exp: 1.0, env: .7, glow: 1.5 },
  dusk: { el: .03, az: -1.25, sunCol: '#ff9a63', sunI: 1.4, hemi: .12, top: '#2b3a6b', hor: '#e79a7a', exp: 1.15, env: .45, night: 1, glow: 1.2 },
};
window.SHOT = function (s) {
  setMode(s.mode || 'ext'); setLight(LIGHTS[s.light]); camera.fov = s.fov || 40; camera.position.set(...s.pos); camera.lookAt(...s.tgt); camera.updateProjectionMatrix();
  bokeh.enabled = !!s.dof; if (s.dof) { bokeh.uniforms.focus.value = s.dof[0]; bokeh.uniforms.aperture.value = s.dof[1]; bokeh.uniforms.maxblur.value = s.dof[2] || .008; }
  composer.render();
  // project callout points
  const out = (s.pts || []).map(p => { const v = new THREE.Vector3(...p).project(camera); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; });
  return out;
};
window.VILLA_READY = true;
