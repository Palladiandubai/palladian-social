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

// =================== EXTENSION 2026-12-20: pool section + two kitchens ===================
const T3 = {
  soil: tex(1024, (g, s) => { noise(g, s, '#9b7a55', 34, 220, .09); for (let i = 0; i < 1400; i++) { const c = 90 + rnd() * 90; g.fillStyle = `rgba(${c},${c * .85},${c * .65},.6)`; const r = 1 + rnd() * 4; g.beginPath(); g.arc(rnd() * s, rnd() * s, r, 0, 7); g.fill(); }
    for (let y = 0; y < s; y += 90 + rnd() * 80) { g.fillStyle = `rgba(60,40,20,${.06 + rnd() * .06})`; g.fillRect(0, y, s, 8 + rnd() * 20); } }, 1),
  gravel: tex(512, (g, s) => { noise(g, s, '#8d8a84', 20); for (let i = 0; i < 2600; i++) { const c = 110 + rnd() * 110; g.fillStyle = `rgb(${c},${c},${c * .95})`; g.beginPath(); g.ellipse(rnd() * s, rnd() * s, 2 + rnd() * 5, 2 + rnd() * 4, rnd() * 3, 0, 7); g.fill(); } }, 1),
  conc: tex(1024, (g, s) => noise(g, s, '#b4b2ad', 16, 140, .05), 1),
  mosaic: tex(512, (g, s) => { const n = 16, c = s / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const v = rnd(); g.fillStyle = v < .33 ? '#3fa6c9' : v < .66 ? '#5cbcd8' : '#2f8fb6'; g.fillRect(i * c, j * c, c, c); g.strokeStyle = 'rgba(235,245,250,.8)'; g.lineWidth = 2; g.strokeRect(i * c, j * c, c, c); } }, 3),
  grate: tex(256, (g, s) => { g.fillStyle = '#e8e6e2'; g.fillRect(0, 0, s, s); g.fillStyle = '#5b5f63'; for (let x = 0; x < s; x += 16) g.fillRect(x, 0, 7, s); }, 1),
  wtile: tex(1024, (g, s) => { noise(g, s, '#f2f1ee', 5); g.strokeStyle = 'rgba(150,150,150,.6)'; g.lineWidth = 3; for (let x = 0; x <= s; x += 171) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, s); g.stroke(); } for (let y = 0; y <= s; y += 342) { g.beginPath(); g.moveTo(0, y); g.lineTo(s, y); g.stroke(); } }, 1),
  anti: tex(1024, (g, s) => { noise(g, s, '#8e8b86', 22); g.strokeStyle = 'rgba(60,58,55,.7)'; g.lineWidth = 3; for (let x = 0; x <= s; x += 128) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, s); g.stroke(); g.beginPath(); g.moveTo(0, x); g.lineTo(s, x); g.stroke(); } }, 3),
  quartz: tex(1024, (g, s) => { noise(g, s, '#f4f2ee', 6); for (let i = 0; i < 14; i++) { g.strokeStyle = `rgba(150,140,130,${.1 + rnd() * .2})`; g.lineWidth = 1 + rnd() * 3; g.beginPath(); let x = rnd() * s, y = 0; g.moveTo(x, y); while (y < s) { x += (rnd() - .5) * 70; y += 30; g.lineTo(x, y); } g.stroke(); } }, 1),
  oak: tex(512, (g, s) => { noise(g, s, '#b08860', 10); for (let y = 0; y < s; y += 2) { g.fillStyle = `rgba(80,50,25,${rnd() * .12})`; g.fillRect(0, y, s, 1); } }, 1),
};
const MX = {
  soil: new THREE.MeshStandardMaterial({ map: T3.soil, roughness: 1 }),
  gravel: new THREE.MeshStandardMaterial({ map: T3.gravel, roughness: 1 }),
  conc: new THREE.MeshStandardMaterial({ map: T3.conc, roughness: .9 }),
  blind: new THREE.MeshStandardMaterial({ color: 0x7d7b77, roughness: 1 }),
  wp: new THREE.MeshStandardMaterial({ color: 0x2a5f8a, roughness: .5 }),
  adh: new THREE.MeshStandardMaterial({ color: 0xd9d7d2, roughness: .9 }),
  mosaic: new THREE.MeshStandardMaterial({ map: T3.mosaic, roughness: .2 }),
  water: new THREE.MeshPhysicalMaterial({ color: 0x35c4e6, roughness: .04, transparent: true, opacity: .42, clearcoat: 1, envMapIntensity: 2.2, emissive: 0x0b7fa3, emissiveIntensity: .15, depthWrite: false, side: THREE.DoubleSide }),
  waterTop: new THREE.MeshPhysicalMaterial({ color: 0x3fc8ea, roughness: .02, transparent: true, opacity: .6, clearcoat: 1, envMapIntensity: 2.6, emissive: 0x0b7fa3, emissiveIntensity: .2, depthWrite: false }),
  grate: new THREE.MeshStandardMaterial({ map: T3.grate, roughness: .5, metalness: .2 }),
  pvc: new THREE.MeshStandardMaterial({ color: 0xe9ecee, roughness: .5 }),
  pvcB: new THREE.MeshStandardMaterial({ color: 0x1f6fb0, roughness: .5 }),
  filter: new THREE.MeshStandardMaterial({ color: 0x2b6f9e, roughness: .35, metalness: .2 }),
  motor: new THREE.MeshStandardMaterial({ color: 0x3d4247, roughness: .5, metalness: .5 }),
  light: new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xbff4ff, emissiveIntensity: 0 }),
  wtile: new THREE.MeshStandardMaterial({ map: T3.wtile, roughness: .25 }),
  anti: new THREE.MeshStandardMaterial({ map: T3.anti, roughness: .85 }),
  quartz: new THREE.MeshStandardMaterial({ map: T3.quartz, roughness: .18 }),
  oak: new THREE.MeshStandardMaterial({ map: T3.oak, roughness: .55 }),
  cab: new THREE.MeshStandardMaterial({ color: 0x3f4a44, roughness: .45 }),
  cabL: new THREE.MeshStandardMaterial({ color: 0xe9e4da, roughness: .5 }),
  ss: new THREE.MeshStandardMaterial({ color: 0xc8ccd0, roughness: .25, metalness: .9 }),
  frost: new THREE.MeshPhysicalMaterial({ color: 0xe8eef2, roughness: .6, transparent: true, opacity: .55 }),
  flame: new THREE.MeshStandardMaterial({ color: 0x2a6cff, emissive: 0x3a7dff, emissiveIntensity: 2 }),
};
function ub(w, h, d, m, x, y, z, par) { const b = box(w, h, d, m, x, y, z, par); return b; }
// box from min/max
function bb(x0, x1, y0, y1, z0, z1, m, par) { return ub(x1 - x0, y1 - y0, z1 - z0, m, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, par); }

// ---------------- POOL SECTION ----------------
const CZ = 11.6; const POOL = new THREE.Group(); scene.add(POOL); POOL.visible = false;
const PX0 = 3.5, PX1 = 12.5, PZ0 = 9.8, FL = -1.5; // finished inner faces
const L1 = .04, L2 = .03, L3 = .03, LT = L1 + L2 + L3, CT = .3; // wp, adhesive, tile, concrete
const ci0 = PX0 - LT, ci1 = PX1 + LT, czi = PZ0 - LT, cfl = FL - LT; // concrete inner faces
const co0 = ci0 - CT, co1 = ci1 + CT, czo = czi - CT, cfo = cfl - CT;
const SB = -3.4; // slab bottom
// soil blocks around cavity [co0-.0, co1] x [czo, CZ] x [cfo-.25, 0]
const GX0 = -60, GX1 = 60, GZ0 = -40;
const TANK = { x0: .5, x1: 2.6, z0: 9.6, y0: -2.1 };
const PR_ = { x0: 13.4, x1: 16.4, z0: 8.4, y0: -2.7 };
// left of pool
bb(GX0, TANK.x0, SB, 0, GZ0, CZ, MX.soil, POOL);
bb(TANK.x1, co0, SB, 0, GZ0, CZ, MX.soil, POOL);
bb(TANK.x0, TANK.x1, SB, 0, GZ0, TANK.z0, MX.soil, POOL);
bb(TANK.x0, TANK.x1, SB, TANK.y0, TANK.z0, CZ, MX.soil, POOL);
const TANKFILL = bb(TANK.x0, TANK.x1, TANK.y0, 0, TANK.z0, CZ, MX.soil, POOL);
// middle
bb(co0, co1, SB, 0, GZ0, czo, MX.soil, POOL);
bb(co0, co1, SB, cfo - .25, czo, CZ, MX.soil, POOL);
bb(co0 - .0, co1, cfo - .25, cfo - .08, czo - .0, CZ, MX.gravel, POOL);
bb(co0, co1, cfo - .08, cfo, czo, CZ, MX.blind, POOL);
// right of pool + plant room pit
bb(co1, PR_.x0, SB, 0, GZ0, CZ, MX.soil, POOL);
bb(PR_.x0, PR_.x1, SB, 0, GZ0, PR_.z0, MX.soil, POOL);
bb(PR_.x0, PR_.x1, SB, PR_.y0, PR_.z0, CZ, MX.soil, POOL);
bb(PR_.x1, GX1, SB, 0, GZ0, CZ, MX.soil, POOL);
// concrete shell
bb(co0, co1, cfo, cfl, czo, CZ, MX.conc, POOL); // floor
bb(co0, co1, cfl, -.05, czo, czi, MX.conc, POOL); // back wall
bb(co0, ci0, cfl, -.05, czi, CZ, MX.conc, POOL); bb(ci1, co1, cfl, -.05, czi, CZ, MX.conc, POOL); // end walls
// layers (wp, adhesive, tile) on floor, back wall, end walls
const lay = [[L1, MX.wp], [L2, MX.adh], [L3, MX.mosaic]]; let o = 0;
lay.forEach(([t, m]) => { const a = o, b = o + t;
  bb(ci0 + a, ci1 - a, cfl + a, cfl + b, czi + a, CZ, m, POOL); // floor layer
  bb(ci0 + a, ci1 - a, cfl + b, -.05, czi + a, czi + b, m, POOL); // back wall layer
  bb(ci0 + a, ci0 + b, cfl + b, -.05, czi + b, CZ, m, POOL); bb(ci1 - b, ci1 - a, cfl + b, -.05, czi + b, CZ, m, POOL); o = b; });
// coping
const COP = new THREE.Group(); POOL.add(COP);
bb(co0 - .05, co1 + .05, -.05, .04, czo - .05, PZ0 + .06, M.coping, COP);
bb(co0 - .05, PX0 + .06, -.05, .04, PZ0, CZ, M.coping, POOL); bb(PX1 - .06, co1 + .05, -.05, .04, PZ0, CZ, M.coping, POOL);
// water
const WATER = new THREE.Group(); POOL.add(WATER);
const wbody = bb(PX0 + .005, PX1 - .005, FL + .005, -.14, PZ0 + .005, CZ - .002, MX.water, WATER); wbody.castShadow = false;
const wtop = new THREE.Mesh(new THREE.PlaneGeometry(PX1 - PX0, CZ - PZ0).rotateX(-Math.PI / 2), MX.waterTop); wtop.position.set((PX0 + PX1) / 2, -.14, (PZ0 + CZ) / 2); WATER.add(wtop);
// skimmer (back wall) + main drain + returns + lights
const SKIM = new THREE.Group(); POOL.add(SKIM);
bb(5.0, 5.4, -.34, -.12, PZ0 - .02, PZ0 + .005, MX.motor, SKIM); bb(4.85, 5.55, -.05, .045, PZ0 - .55, PZ0 - .1, MX.pvc, SKIM);
bb(4.9, 5.5, -.6, -.06, PZ0 - .5, PZ0 - .05, MX.pvc, SKIM);
const mdrain = new THREE.Mesh(new THREE.CylinderGeometry(.22, .22, .02, 32), MX.motor); mdrain.position.set(8, FL + .01, 10.7); POOL.add(mdrain);
const rets = []; [[4.2, -.55], [6.6, -.55], [9.4, -.55], [11.8, -.55]].forEach(([x, y]) => { const r = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, .03, 20).rotateX(Math.PI / 2), M.pipe); r.position.set(x, y, PZ0 + .01); POOL.add(r); rets.push(r); });
const plights = []; [6.0, 10.0].forEach(x => { const l = new THREE.Mesh(new THREE.CylinderGeometry(.14, .14, .03, 28).rotateX(Math.PI / 2), MX.light); l.position.set(x, -.8, PZ0 + .015); POOL.add(l); plights.push(l); });
const uwl = [6.0, 10.0].map(x => { const p = new THREE.PointLight(0x7fe6ff, 0, 6, 1.4); p.position.set(x, -.8, PZ0 + .5); POOL.add(p); return p; });
// overflow channel (overflow version)
const OVF = new THREE.Group(); POOL.add(OVF);
bb(PX0, PX1, -.02, .045, PZ0 - .42, PZ0 - .06, MX.grate, OVF);
// pipes in section (sit on the cut plane so they read as cut-through pipes)
function pp(x1, y1, z1, x2, y2, z2, m, r = .055, par = POOL) { const a = new THREE.Vector3(x1, y1, z1), b = new THREE.Vector3(x2, y2, z2), d = b.clone().sub(a); const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d.length() + r * 2, 16), m); c.position.copy(a).add(b).multiplyScalar(.5); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); c.castShadow = true; par.add(c); return c; }
const PZ = CZ - .02; const pfy = cfo - .17;
pp(8, FL, 10.7, 8, pfy, 10.7, MX.pvc); pp(8, pfy, 10.7, 8, pfy, PZ, MX.pvc); // main drain down
pp(8, pfy, PZ, co1 + .2, pfy, PZ, MX.pvc); pp(co1 + .2, pfy, PZ, PR_.x0 + .1, -1.9, PZ, MX.pvc); // to plant room
pp(co1 + .25, -.75, PZ, PR_.x0 + .1, -.75, PZ, MX.pvcB); // return line
const SKP = pp(5.2, -.6, PZ0 - .3, 5.2, -.6, PZ0 - .3 - .01, MX.pvc); // stub
// balance tank (overflow version)
const TK = new THREE.Group(); POOL.add(TK);
bb(TANK.x0, TANK.x1, TANK.y0, TANK.y0 + .2, TANK.z0, CZ, MX.conc, TK); bb(TANK.x0, TANK.x0 + .2, TANK.y0, -.2, TANK.z0, CZ, MX.conc, TK); bb(TANK.x1 - .2, TANK.x1, TANK.y0, -.2, TANK.z0, CZ, MX.conc, TK);
bb(TANK.x0, TANK.x1, TANK.y0, -.2, TANK.z0, TANK.z0 + .2, MX.conc, TK); bb(TANK.x0, TANK.x1, -.2, 0, TANK.z0, CZ, MX.conc, TK);
bb(TANK.x0 + .2, TANK.x1 - .2, TANK.y0 + .2, -1.1, TANK.z0 + .2, CZ - .005, MX.water, TK);
pp(3.0, -.25, PZ0 - .25, 3.0, -.25, PZ0 - .25, MX.pvc, .05, TK);
pp(PX0 + .3, -.12, PZ - .05, TANK.x1 - .1, -.5, PZ - .05, MX.pvc, .05, TK);
pp(TANK.x0 + .6, TANK.y0 + .3, PZ, TANK.x0 + .6, -2.5, PZ, MX.pvc, .05, TK); pp(TANK.x0 + .6, -2.5, PZ, PR_.x0 + .1, -2.5, PZ, MX.pvc, .05, TK);
// plant room (cut open)
const PRM = new THREE.Group(); POOL.add(PRM);
bb(PR_.x0, PR_.x1, PR_.y0, PR_.y0 + .2, PR_.z0, CZ, MX.conc, PRM); bb(PR_.x0, PR_.x0 + .2, PR_.y0, -.2, PR_.z0, CZ, MX.conc, PRM); bb(PR_.x1 - .2, PR_.x1, PR_.y0, -.2, PR_.z0, CZ, MX.conc, PRM);
bb(PR_.x0, PR_.x1, PR_.y0, -.2, PR_.z0, PR_.z0 + .2, MX.conc, PRM); bb(PR_.x0 - .1, PR_.x1 + .1, -.2, .05, PR_.z0 - .1, CZ, MX.conc, PRM);
const pfl = PR_.y0 + .2;
const filt = new THREE.Mesh(new THREE.CylinderGeometry(.38, .38, 1.0, 32), MX.filter); filt.position.set(14.2, pfl + .75, 10.3); filt.castShadow = true; PRM.add(filt);
const dome = new THREE.Mesh(new THREE.SphereGeometry(.38, 32, 16, 0, 7, 0, Math.PI / 2), MX.filter); dome.position.set(14.2, pfl + 1.25, 10.3); PRM.add(dome);
const base = new THREE.Mesh(new THREE.CylinderGeometry(.3, .34, .25, 32), MX.motor); base.position.set(14.2, pfl + .12, 10.3); PRM.add(base);
const valve = new THREE.Mesh(new THREE.CylinderGeometry(.12, .12, .14, 20), MX.motor); valve.position.set(14.2, pfl + 1.66, 10.3); PRM.add(valve);
// pump
const pump = new THREE.Group(); pump.position.set(15.5, pfl, 10.6); PRM.add(pump);
bb(-.45, .45, 0, .1, -.2, .2, MX.motor, pump);
const mot = new THREE.Mesh(new THREE.CylinderGeometry(.17, .17, .45, 28).rotateZ(Math.PI / 2), MX.motor); mot.position.set(.2, .3, 0); pump.add(mot);
const hous = new THREE.Mesh(new THREE.CylinderGeometry(.2, .2, .3, 28).rotateZ(Math.PI / 2), MX.filter); hous.position.set(-.2, .32, 0); pump.add(hous);
const lid = new THREE.Mesh(new THREE.CylinderGeometry(.14, .14, .28, 24), MX.pvc); lid.position.set(-.3, .6, 0); pump.add(lid);
pp(14.2, pfl + 1.66, 10.3, 14.2, pfl + 1.9, 10.3, MX.pvcB, .05, PRM); pp(14.2, pfl + 1.9, 10.3, PR_.x0 + .2, pfl + 1.9, 10.3, MX.pvcB, .05, PRM);
pp(15.2, pfl + .3, 10.6, 14.6, pfl + .3, 10.6, MX.pvc, .05, PRM); pp(PR_.x0 + .2, pfl + .8, PZ, 15.15, pfl + .8, PZ, MX.pvc, .05, PRM);
const prl = new THREE.PointLight(0xfff1dc, 5, 6, 1.5); prl.position.set(14.9, -.6, 10.6); PRM.add(prl);
// chiller / heat pump at grade (right side)
const CH = new THREE.Group(); CH.position.set(15.2, 0, 6.6); POOL.add(CH);
box(1.6, .95, .8, M.ac, 0, .5, 0, CH, .04); const chf = new THREE.Mesh(new THREE.CircleGeometry(.32, 32).rotateX(-Math.PI / 2), M.grille); chf.position.set(-.35, .99, 0); CH.add(chf);
const chf2 = chf.clone(); chf2.position.x = .4; CH.add(chf2); box(1.7, .08, .9, M.frame, 0, .04, 0, CH);
// deck surface + lawn on top (only behind cut)
const decks = new THREE.Group(); POOL.add(decks);
function topP(x0, x1, z0, z1, m, y = .005) { const p = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0).rotateX(-Math.PI / 2), m); p.position.set((x0 + x1) / 2, y, (z0 + z1) / 2); p.receiveShadow = true; decks.add(p); m.map && m.map.repeat && 0; return p; }
const MPave = M.paving.clone(); MPave.map = T.paving.clone(); MPave.map.repeat.set(4, 2); MPave.map.needsUpdate = true;
topP(-16.8, 16.8, -11.8, czo - .05, MPave); topP(-16.8, co0 - .05, czo - .05, CZ, MPave, .006); topP(co1 + .05, 16.8, czo - .05, CZ, MPave, .006);
const MLawn = M.grass.clone(); MLawn.map = T.grass.clone(); MLawn.map.repeat.set(3, 1); MLawn.map.needsUpdate = true;
topP(-16.6, -3.0, 6.4, CZ, MLawn, .012);
const farG = new THREE.Mesh(new THREE.PlaneGeometry(700, 360).rotateX(-Math.PI / 2), M.sand); farG.position.set(0, -.02, CZ - 180); farG.receiveShadow = true; POOL.add(farG);
// boundary side walls cut at CZ
bb(-17.15, -16.85, 0, 2, -12, CZ, M.render, POOL); bb(16.85, 17.15, 0, 2, -12, CZ, M.render, POOL);
// loungers behind pool + planters
for (let i = 0; i < 3; i++) { const l = new THREE.Group(); l.position.set(6.2 + i * 1.6, .02, 7.6); POOL.add(l); box(.7, .12, 1.9, M.fabric, 0, .3, 0, l, .04); const bk = box(.7, .1, .7, M.fabric, 0, .55, -.72, l, .04); bk.rotation.x = -.6; box(.66, .25, 1.8, M.wood, 0, .12, 0, l); }
const umb = new THREE.Group(); umb.position.set(10.9, 0, 7.4); POOL.add(umb); pp(0, 0, 0, 0, 2.4, 0, M.frame, .03, umb);
const can = new THREE.Mesh(new THREE.ConeGeometry(1.4, .45, 8, 1, true), M.sail); can.position.y = 2.45; can.castShadow = true; umb.add(can);
function pshrub(x, z, r) { const s = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 2), M.plant); s.position.set(x, r * .8, z); s.scale.y = .8; s.castShadow = true; POOL.add(s); }
pshrub(12.4, 6.2, .5); pshrub(1.8, 8.2, .55); pshrub(-15.6, 10.5, .7);

// ---------------- KITCHENS ----------------
const KIT = new THREE.Group(); scene.add(KIT); KIT.visible = false;
const KC = new THREE.Group(); KIT.add(KC); // ceilings
const fy = .36;
// floors
const kf1 = new THREE.Mesh(new THREE.PlaneGeometry(9.5, 9.7).rotateX(-Math.PI / 2), MI.tile); kf1.position.set(-2.1, fy, 0); kf1.receiveShadow = true; KIT.add(kf1);
const kf2 = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 5.8).rotateX(-Math.PI / 2), MX.anti); kf2.position.set(4.75, fy + .002, -1.95); kf2.receiveShadow = true; KIT.add(kf2);
const kf3 = new THREE.Mesh(new THREE.PlaneGeometry(4.3, 3.9).rotateX(-Math.PI / 2), MI.tile); kf3.position.set(4.75, fy, 2.95); kf3.receiveShadow = true; KIT.add(kf3);
// partition walls (closed kitchen x 2.75..6.85, z -4.85..0.95), door opening z -1.3..-0.2
const PWT = .16, PH = 3.32;
bb(2.6, 2.6 + PWT, fy, PH, -4.85, -1.3, M.render, KIT); bb(2.6, 2.6 + PWT, fy, PH, -.2, 1.0, M.render, KIT); bb(2.6, 2.6 + PWT, 2.5, PH, -1.3, -.2, M.render, KIT);
bb(2.6, 6.85, fy, PH, .95, 1.11, M.render, KIT);
// sliding frosted door, half open
bb(2.64, 2.70, fy, 2.5, -.75, .25, MX.frost, KIT); bb(2.63, 2.71, 2.46, 2.52, -1.3, .3, M.frame, KIT);
// closed kitchen wall tiles (full height) on back wall, side wall, partition inside
const wt = (w, h, x, y, z, ry) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), MX.wtile); p.position.set(x, y, z); p.rotation.y = ry; p.receiveShadow = true; KIT.add(p); MX.wtile.map.repeat.set(1, 1); return p; };
// back wall z=-4.85 between x 2.76..6.85 : around window (x 2..5 opening at y 1.2..2.6). tile low + above
wt(4.09, .84, 4.8, fy + .42, -4.84, 0); wt(4.09, .7, 4.8, 2.95, -4.84, 0); wt(1.85, 1.4, 5.92, 1.9, -4.84, 0);
// side wall x=6.85 (window z -2.2..0, y 1.0..2.8)
wt(2.63, 2.96, 6.84, fy + 1.48, -3.53, -Math.PI / 2); wt(2.2, .64, 6.84, fy + .32, -1.1, -Math.PI / 2); wt(2.2, .5, 6.84, 3.06, -1.1, -Math.PI / 2); wt(.95, 2.96, 6.84, fy + 1.48, .47, -Math.PI / 2);
// closed kitchen: steel worktop along back wall with sink, range + hood on side wall
bb(2.8, 6.8, fy, fy + .82, -4.85, -4.25, MX.cabL, KIT); bb(2.78, 6.85, fy + .82, fy + .86, -4.87, -4.2, MX.ss, KIT);
bb(3.6, 4.4, fy + .7, fy + .865, -4.75, -4.35, MX.motor, KIT); pp(4.0, fy + .86, -4.78, 4.0, fy + 1.2, -4.78, MX.ss, .02, KIT);
// range cooker on side wall
bb(6.15, 6.85, fy, fy + .86, -3.9, -2.7, MX.ss, KIT); bb(6.15, 6.85, fy + .86, fy + .9, -3.9, -2.7, MX.motor, KIT);
for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { const f = new THREE.Mesh(new THREE.TorusGeometry(.09, .012, 8, 24).rotateX(Math.PI / 2), MX.flame); f.position.set(6.33 + i * .32, fy + .92, -3.6 + j * .55); KIT.add(f); }
// big hood + duct
const hood = new THREE.Group(); KIT.add(hood);
bb(5.95, 6.85, 2.1, 2.2, -4.0, -2.6, MX.ss, hood);
const hg = new THREE.Mesh(new THREE.CylinderGeometry(.35, .75, .55, 4, 1, true), MX.ss); hg.rotation.y = Math.PI / 4; hg.scale.set(1, 1, 1.3); hg.position.set(6.4, 2.48, -3.3); hood.add(hg);
bb(6.15, 6.65, 2.7, PH, -3.55, -3.05, MX.ss, hood);
// tall store + fridge
bb(4.1, 5.0, fy, 2.6, .3, .95, MX.cabL, KIT); bb(5.0, 5.95, fy, 2.6, .28, .95, MX.ss, KIT);
// steel prep table
bb(4.0, 5.6, fy + .86, fy + .9, -2.6, -1.8, MX.ss, KIT); [[4.05, -2.55], [5.55, -2.55], [4.05, -1.85], [5.55, -1.85]].forEach(([x, z]) => bb(x - .02, x + .02, fy, fy + .86, z - .02, z + .02, MX.ss, KIT));
bb(4.0, 5.6, fy + .25, fy + .28, -2.6, -1.8, MX.ss, KIT);
// pots
[[4.5, -2.2, .16], [5.1, -2.15, .12]].forEach(([x, z, r]) => { const p = new THREE.Mesh(new THREE.CylinderGeometry(r, r, .2, 24), MX.ss); p.position.set(x, fy + 1.0, z); p.castShadow = true; KIT.add(p); });
const ckLight = new THREE.PointLight(0xf3f7ff, 9, 9, 1.4); ckLight.position.set(4.8, 3.0, -2.2); KIT.add(ckLight);
bb(3.8, 5.8, PH - .06, PH - .02, -2.5, -2.3, MX.light, KC); bb(3.8, 5.8, PH - .06, PH - .02, -4.0, -3.8, MX.light, KC);
// ---- show kitchen ----
// back run along z=-4.85, x -2.3..2.45 ; tall units at x 1.0..2.45
bb(-2.3, 1.0, fy, fy + .84, -4.85, -4.25, MX.cab, KIT); bb(-2.32, 1.02, fy + .84, fy + .88, -4.87, -4.2, MX.quartz, KIT);
bb(-2.3, 1.0, fy + .88, 2.1, -4.84, -4.8, MX.quartz, KIT); // backsplash slab
bb(1.0, 2.45, fy, 3.1, -4.85, -4.25, MX.cab, KIT);
bb(1.18, 1.82, 1.35, 2.05, -4.26, -4.23, MI.black, KIT); // built-in oven
for (let i = 0; i < 5; i++) bb(-2.28 + i * .66, -2.28 + i * .66 + .005, fy + .05, fy + .8, -4.249, -4.245, MI.black, KIT);
bb(-2.3, 1.0, 2.15, 3.1, -4.85, -4.5, MX.cab, KIT); // wall units
bb(-2.3, 1.0, 2.1, 2.15, -4.8, -4.5, MX.light, KIT); // under-cabinet light strip
// island with waterfall
bb(-1.9, 1.5, fy, fy + .86, -2.35, -1.35, MX.cab, KIT); bb(-2.0, 1.6, fy + .86, fy + .92, -2.4, -1.15, MX.quartz, KIT);
bb(-2.0, -1.94, fy, fy + .86, -2.4, -1.15, MX.quartz, KIT); bb(1.54, 1.6, fy, fy + .86, -2.4, -1.15, MX.quartz, KIT);
// hob (induction) on island
bb(-.6, .2, fy + .92, fy + .925, -2.25, -1.75, MI.black, KIT);
// stools
for (let i = 0; i < 3; i++) { const x = -1.2 + i * 1.0; const st = new THREE.Mesh(new THREE.CylinderGeometry(.2, .2, .08, 24), MX.oak); st.position.set(x, fy + .72, -.75); st.castShadow = true; KIT.add(st); pp(x, fy, -.75, x, fy + .7, -.75, MI.brass, .02, KIT); }
// pendants
for (let i = 0; i < 3; i++) { const x = -1.2 + i * 1.0; const p = new THREE.Mesh(new THREE.SphereGeometry(.15, 24, 16), MI.cove); p.position.set(x, 2.35, -1.8); KIT.add(p); pp(x, 2.4, -1.8, x, PH, -1.8, MI.black, .006, KIT); }
// dining table + chairs near front glazing
bb(-5.4, -3.0, 1.12, 1.18, .4, 1.5, MX.oak, KIT); bb(-5.2, -5.1, fy, 1.12, .9, 1.0, MI.black, KIT); bb(-3.3, -3.2, fy, 1.12, .9, 1.0, MI.black, KIT);
for (let k = 0; k < 6; k++) { const x = -5.0 + (k % 3) * .8, z = k < 3 ? -.05 : 1.95; bb(x - .22, x + .22, fy + .42, fy + .48, z - .22, z + .22, MI.sofa, KIT); bb(x - .22, x + .22, fy + .48, fy + .95, k < 3 ? z - .24 : z + .18, k < 3 ? z - .18 : z + .24, MI.sofa, KIT); bb(x - .02, x + .02, fy, fy + .42, z - .02, z + .02, MI.black, KIT); }
const kplant = new THREE.Mesh(new THREE.IcosahedronGeometry(.5, 2), M.plant); kplant.position.set(-6.2, 1.15, -4.1); KIT.add(kplant); bb(-6.5, -5.9, fy, 1.0, -4.4, -3.8, M.planter, KIT);
// show kitchen ceiling + downlights
bb(-6.85, 2.6, PH - .02, PH + .04, -4.85, 4.85, MI.gyp, KC); bb(2.6, 6.85, PH - .02, PH + .04, -4.85, 4.85, MI.gyp, KC);
for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const c = new THREE.Mesh(new THREE.CircleGeometry(.06, 16).rotateX(Math.PI / 2), MI.dl); c.position.set(-5.4 + i * 2.2, PH - .025, -3.4 + j * 2.6); KC.add(c); }
const skl = new THREE.PointLight(0xffd9a8, 7, 12, 1.5); skl.position.set(-1.5, 2.9, -2.4); KIT.add(skl);
const skl2 = new THREE.PointLight(0xffd9a8, 4, 10, 1.5); skl2.position.set(-4.2, 2.9, 1.0); KIT.add(skl2);

scene.updateMatrixWorld(true);
// upper-floor hide list for dollhouse
const UPPER = []; { const bx = new THREE.Box3(); V.traverse(o => { if (o.isMesh) { bx.setFromObject(o); if (bx.min.y > GF - .06) UPPER.push(o); } }); }
// front-of-cut hide list for pool section
const FRONT = []; { const bx = new THREE.Box3(); scene.children.forEach(o => { if (o === sky || o === POOL || o === KIT || o === V || o.isLight || o === sun.target) return; bx.setFromObject(o); if (bx.isEmpty()) return; if (bx.max.z > CZ + .05 || o === ground || o === plotPave || o === lawn) FRONT.push(o); }); }
// =================== EXTENSION 2026-12-27: bathroom wet-area cutaway + garden makeover ===================
// Spliced into villa3.js after the FRONT/UPPER lists (see build_villa3.py). Modes: "bath" (stage: hero|falls|membrane|flood|done) and "garden" (stage: before|after|irrig).
const T5 = {
  ftile: tex(1024, (g, s) => { noise(g, s, '#b9b3aa', 9, 70, .035); for (let i = 0; i < 30; i++) { g.strokeStyle = `rgba(120,112,100,${.06 + rnd() * .08})`; g.lineWidth = 1 + rnd() * 2; g.beginPath(); let x = rnd() * s, y = rnd() * s; g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (rnd() - .5) * 80; y += (rnd() - .5) * 80; g.lineTo(x, y); } g.stroke(); }
    g.strokeStyle = 'rgba(70,66,60,.75)'; g.lineWidth = 4; for (let x = 0; x <= s; x += 512) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, s); g.stroke(); g.beginPath(); g.moveTo(0, x); g.lineTo(s, x); g.stroke(); } }, 1),
  wtile: tex(1024, (g, s) => { noise(g, s, '#e9e3d9', 7, 90, .03); for (let i = 0; i < 22; i++) { g.strokeStyle = `rgba(170,150,120,${.08 + rnd() * .1})`; g.lineWidth = 1 + rnd() * 3; g.beginPath(); let x = rnd() * s, y = 0; g.moveTo(x, y); while (y < s) { x += (rnd() - .5) * 50; y += 40; g.lineTo(x, y); } g.stroke(); }
    g.strokeStyle = 'rgba(140,130,115,.7)'; g.lineWidth = 4; g.beginPath(); g.moveTo(s / 2, 0); g.lineTo(s / 2, s); g.moveTo(0, 0); g.lineTo(s, 0); g.moveTo(0, s / 2); g.lineTo(s, s / 2); g.stroke(); }, 1),
  block: tex(512, (g, s) => { noise(g, s, '#b9b5ad', 26, 40, .06); g.fillStyle = 'rgba(120,115,105,.9)'; for (let y = 0; y < s; y += 128) g.fillRect(0, y, s, 7); for (let y = 0; y < s; y += 128) for (let x = (y / 128) % 2 ? 0 : 128; x < s; x += 256) g.fillRect(x, y, 7, 128); }, 1),
  memb: tex(512, (g, s) => { noise(g, s, '#2d7fc0', 10, 50, .05); for (let i = 0; i < 300; i++) { g.strokeStyle = `rgba(255,255,255,${rnd() * .05})`; g.lineWidth = 2; g.beginPath(); const x = rnd() * s, y = rnd() * s; g.arc(x, y, 8 + rnd() * 20, 0, 1 + rnd() * 2); g.stroke(); } }, 1),
  pave: tex(1024, (g, s) => { noise(g, s, '#ebe5da', 8, 60, .03); g.strokeStyle = 'rgba(150,140,125,.6)'; g.lineWidth = 4; for (let x = 0; x <= s; x += 512) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, s); g.stroke(); g.beginPath(); g.moveTo(0, x); g.lineTo(s, x); g.stroke(); } }, 1),
  mulch: tex(1024, (g, s) => { noise(g, s, '#5a3d27', 26, 120, .08); for (let i = 0; i < 5000; i++) { const c = 60 + rnd() * 80; g.fillStyle = `rgba(${c * 1.3},${c * .9},${c * .55},.8)`; g.save(); g.translate(rnd() * s, rnd() * s); g.rotate(rnd() * 3); g.fillRect(0, 0, 4 + rnd() * 12, 2 + rnd() * 3); g.restore(); } }, 1),
  sandG: tex(1024, (g, s) => { noise(g, s, '#d8c29c', 26, 160, .06); for (let i = 0; i < 3000; i++) { const c = 150 + rnd() * 80; g.fillStyle = `rgba(${c},${c * .88},${c * .68},.5)`; g.fillRect(rnd() * s, rnd() * s, 2, 2); } }, 1),
  gravelL: tex(512, (g, s) => { noise(g, s, '#cfc6b6', 16); for (let i = 0; i < 3200; i++) { const c = 170 + rnd() * 70; g.fillStyle = `rgb(${c},${c * .96},${c * .9})`; g.beginPath(); g.ellipse(rnd() * s, rnd() * s, 2 + rnd() * 4, 2 + rnd() * 3, rnd() * 3, 0, 7); g.fill(); } }, 1),
};
const MB = {
  ftile: new THREE.MeshStandardMaterial({ map: T5.ftile, roughness: .32, side: THREE.DoubleSide }),
  wtile: new THREE.MeshStandardMaterial({ map: T5.wtile, roughness: .22, side: THREE.DoubleSide }),
  block: new THREE.MeshStandardMaterial({ map: T5.block, roughness: .95 }),
  plaster: new THREE.MeshStandardMaterial({ color: 0xd6d0c6, roughness: .95, side: THREE.DoubleSide }),
  screed: new THREE.MeshStandardMaterial({ map: T2.screed, color: 0xd8d2c8, roughness: .95, side: THREE.DoubleSide }),
  memb: new THREE.MeshStandardMaterial({ map: T5.memb, roughness: .38, side: THREE.DoubleSide }),
  adh: new THREE.MeshStandardMaterial({ color: 0xcfccc6, roughness: .9, side: THREE.DoubleSide }),
  tape: new THREE.MeshStandardMaterial({ color: 0xf1f4f6, roughness: .8 }),
  conc: MX.conc, soil: MX.soil, gravel: MX.gravel,
  poly: new THREE.MeshStandardMaterial({ color: 0x2a2c2f, roughness: .4 }),
  rebar: new THREE.MeshStandardMaterial({ color: 0x5a3b2a, roughness: .6, metalness: .5 }),
  arrow: new THREE.MeshStandardMaterial({ color: 0x26bc33, emissive: 0x26bc33, emissiveIntensity: .55, roughness: .5 }),
  water: new THREE.MeshPhysicalMaterial({ color: 0x7fd8f0, roughness: .03, transparent: true, opacity: .45, clearcoat: 1, envMapIntensity: 2.2, emissive: 0x0b7fa3, emissiveIntensity: .08, depthWrite: false }),
  glass: new THREE.MeshPhysicalMaterial({ color: 0xdfeef2, roughness: .02, transparent: true, opacity: .18, clearcoat: 1, envMapIntensity: 1.5, depthWrite: false, side: THREE.DoubleSide }),
  white: new THREE.MeshStandardMaterial({ color: 0xf7f7f5, roughness: .15 }),
  mirror: new THREE.MeshStandardMaterial({ color: 0xaab4ba, roughness: .02, metalness: 1 }),
  glow: new THREE.MeshStandardMaterial({ color: 0xfff1da, emissive: 0xffd9a8, emissiveIntensity: 2.4 }),
  studio: new THREE.MeshStandardMaterial({ color: 0xd8d1c6, roughness: .95 }),
  // garden
  pave: new THREE.MeshStandardMaterial({ map: T5.pave, roughness: .75, side: THREE.DoubleSide }),
  mulch: new THREE.MeshStandardMaterial({ map: T5.mulch, roughness: 1 }),
  sandG: new THREE.MeshStandardMaterial({ map: T5.sandG, roughness: 1 }),
  gravelL: new THREE.MeshStandardMaterial({ map: T5.gravelL, roughness: 1 }),
  ghaf: new THREE.MeshStandardMaterial({ color: 0x7d9a5a, roughness: .9 }),
  ghafD: new THREE.MeshStandardMaterial({ color: 0x5f7d45, roughness: .9 }),
  bark: new THREE.MeshStandardMaterial({ color: 0x6b5a4a, roughness: 1 }),
  bougG: new THREE.MeshStandardMaterial({ color: 0x3f7a2e, roughness: .85 }),
  boug: new THREE.MeshStandardMaterial({ color: 0xd8337f, roughness: .75, emissive: 0x5a0c2c, emissiveIntensity: .15 }),
  agave: new THREE.MeshStandardMaterial({ color: 0x7a9a86, roughness: .6 }),
  drip: new THREE.MeshStandardMaterial({ color: 0x1b1c1e, roughness: .5 }),
  sleeve: new THREE.MeshStandardMaterial({ color: 0xe3e6e8, roughness: .5 }),
  valve: new THREE.MeshStandardMaterial({ color: 0x2f6b3a, roughness: .6 }),
  trench: new THREE.MeshStandardMaterial({ map: T3.soil, color: 0xcfb08a, roughness: 1 }),
  bench: new THREE.MeshStandardMaterial({ map: T.wood.clone(), roughness: .6 }),
  bollard: new THREE.MeshStandardMaterial({ color: 0x2c2f33, roughness: .4, metalness: .6 }),
};
// ---------- layer mesh: x0..x1, z0..z1, bottom fb(x,z), top ft(x,z); uv in metres / us ----------
function layer(x0, x1, z0, z1, fb, ft, mat, par, us = 1.2, n = 48) {
  const pos = [], uv = [], idx = []; const nx = n, nz = Math.max(2, Math.round(n * (z1 - z0) / (x1 - x0)));
  const X = i => x0 + (x1 - x0) * i / nx, Z = j => z0 + (z1 - z0) * j / nz;
  const grid = (f, flip) => { const b = pos.length / 3; for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) { const x = X(i), z = Z(j); pos.push(x, f(x, z), z); uv.push(x / us, z / us); }
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const a = b + i * (nz + 1) + j, bq = a + 1, c = a + nz + 1, d = c + 1; if (!flip) idx.push(a, bq, c, bq, d, c); else idx.push(a, c, bq, bq, c, d); } };
  grid(ft, false); grid(fb, true);
  const side = (pts) => { const b = pos.length / 3; pts.forEach(([x, z, u]) => { pos.push(x, fb(x, z), z); uv.push(u / us, fb(x, z) / us); pos.push(x, ft(x, z), z); uv.push(u / us, ft(x, z) / us); });
    for (let k = 0; k < pts.length - 1; k++) { const a = b + k * 2; idx.push(a, a + 2, a + 1, a + 2, a + 3, a + 1); } };
  const ax = [], az = [], bx = [], bz = []; for (let i = 0; i <= nx; i++) { ax.push([X(i), z0, X(i)]); bx.push([X(i), z1, X(i)]); } for (let j = 0; j <= nz; j++) { az.push([x0, Z(j), Z(j)]); bz.push([x1, Z(j), Z(j)]); }
  side(ax); side(bx); side(az); side(bz);
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, mat); m.castShadow = true; m.receiveShadow = true; par.add(m); return m;
}
// box with metre UVs (us metres per repeat)
function mb(x0, x1, y0, y1, z0, z1, m, par, us = 1.2) { const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0); const p = g.attributes.position, nn = g.attributes.normal, uv = g.attributes.uv; const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, cz = (z0 + z1) / 2;
  for (let i = 0; i < uv.count; i++) { const x = p.getX(i) + cx, y = p.getY(i) + cy, z = p.getZ(i) + cz; if (Math.abs(nn.getX(i)) > .5) uv.setXY(i, z / us, y / us); else if (Math.abs(nn.getY(i)) > .5) uv.setXY(i, x / us, z / us); else uv.setXY(i, x / us, y / us); }
  const o = new THREE.Mesh(g, m); o.position.set(cx, cy, cz); o.castShadow = true; o.receiveShadow = true; par.add(o); return o; }
function tube(a, b, m, r, par) { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A); const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d.length(), 14), m); c.position.copy(A).add(B).multiplyScalar(.5); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); c.castShadow = true; par.add(c); return c; }

// ================= BATHROOM =================
const BATH = new THREE.Group(); scene.add(BATH); BATH.visible = false;
const BX = 3.2, BZ = 2.6, BH = 2.9, DR = [0.8, 0.8];
const hS = (x, z) => { const c = Math.max(Math.abs(x - DR[0]), Math.abs(z - DR[1])); return .025 + .045 * Math.min(1, c / .8); };
const Lm = (x, z) => hS(x, z) + .012, La = (x, z) => hS(x, z) + .022, Lt = (x, z) => hS(x, z) + .036, F0 = () => 0;
// static: ground block, slab, walls
const BS = new THREE.Group(); BATH.add(BS);
mb(-.22, BX, -1.3, -.56, -.22, BZ, MB.soil, BS, 2); mb(-.22, BX, -.56, -.235, -.22, BZ, MB.gravel, BS, 1); mb(-.22, BX, -.235, -.22, -.22, BZ, MB.poly, BS);
mb(-.22, BX, -.22, 0, -.22, BZ, MB.conc, BS, 2);
for (let x = .0; x < BX - .05; x += .2) for (const y of [-.05, -.17]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(.009, .009, .01, 10).rotateX(Math.PI / 2), MB.rebar); r.position.set(x + .1, y, BZ + .004); BS.add(r); }
for (let z = .0; z < BZ - .05; z += .2) for (const y of [-.06, -.16]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(.009, .009, .01, 10).rotateZ(Math.PI / 2), MB.rebar); r.position.set(BX + .004, y, z + .1); BS.add(r); }
const studio = new THREE.Mesh(new THREE.PlaneGeometry(400, 400).rotateX(-Math.PI / 2), MB.studio); studio.position.y = -1.3; studio.receiveShadow = true; BS.add(studio);
// walls: block core + plaster (outside render)
mb(-.22, BX, 0, BH, -.22, -.02, MB.block, BS, .8); mb(-.22, -.02, 0, BH, -.02, BZ, MB.block, BS, .8);
mb(-.02, BX, 0, BH, -.02, 0, MB.plaster, BS); mb(-.02, 0, 0, BH, 0, BZ, MB.plaster, BS);
mb(-.24, BX, 0, BH, -.24, -.22, M.render, BS, 3); mb(-.24, -.22, 0, BH, -.22, BZ, M.render, BS, 3);
// dynamic layers
const BL = new THREE.Group(); BATH.add(BL);
const bathLights = [new THREE.PointLight(0xffe2bf, 0, 7, 1.5), new THREE.PointLight(0xfff0dc, 0, 6, 1.5)]; bathLights[0].position.set(1.7, 2.5, 1.5); bathLights[1].position.set(.8, 2.3, .8); bathLights.forEach(l => BATH.add(l));
function clearG(g) { while (g.children.length) { const c = g.children.pop(); c.geometry && c.geometry.dispose(); } }
function arrowAt(x, z, ang, par) { const g = new THREE.Group(); const sh = new THREE.Shape(); sh.moveTo(-.035, -.16); sh.lineTo(.035, -.16); sh.lineTo(.035, .02); sh.lineTo(.08, .02); sh.lineTo(0, .12); sh.lineTo(-.08, .02); sh.lineTo(-.035, .02); sh.closePath();
  const geo = new THREE.ExtrudeGeometry(sh, { depth: .008, bevelEnabled: false }); geo.rotateX(-Math.PI / 2); const m = new THREE.Mesh(geo, MB.arrow); m.rotation.y = ang; g.add(m); g.position.set(x, hS(x, z) + .004, z); par.add(g); }
function buildBath(stage) {
  clearG(BL);
  const full = stage === 'done', hero = stage === 'hero';
  const showM = stage !== 'falls', showT = hero || full;
  // floor
  layer(0, BX, 0, BZ, F0, hS, MB.screed, BL, 1.5);
  // drain body
  const db = new THREE.Mesh(new THREE.CylinderGeometry(.065, .065, .2, 24), MX.ss); db.position.set(DR[0], -.075, DR[1]); BL.add(db);
  if (!showM) { const rim = new THREE.Mesh(new THREE.CylinderGeometry(.075, .075, .02, 24), MX.ss); rim.position.set(DR[0], hS(...DR) - .005, DR[1]); BL.add(rim);
    [[0, .45, Math.PI], [0, -.45, 0], [.45, 0, -Math.PI / 2], [-.45, 0, Math.PI / 2], [.42, .42, -3 * Math.PI / 4], [-.42, .42, 3 * Math.PI / 4], [.42, -.42, -Math.PI / 4], [-.42, -.42, Math.PI / 4]].forEach(([dx, dz, a]) => arrowAt(DR[0] + dx, DR[1] + dz, a, BL));
    [[1.6, 1.9], [2.4, 1.2], [2.3, .5]].forEach(([x, z]) => arrowAt(x, z, Math.atan2(-(DR[0] - x), -(DR[1] - z)) + Math.PI, BL));
    return; }
  const mx1 = full || stage !== 'hero' ? BX : 2.95, mz1 = full || stage !== 'hero' ? BZ : 2.3;
  layer(0, mx1, 0, mz1, hS, Lm, MB.memb, BL, 1.2);
  // wall membrane: shower zone full height, upstand elsewhere
  mb(0, 1.6, 0, 2.2, 0, .008, MB.memb, BL); mb(1.6, mx1, 0, .3, 0, .008, MB.memb, BL);
  mb(0, .008, 0, 2.2, 0, 1.6, MB.memb, BL); mb(0, .008, 0, .3, 1.6, mz1, MB.memb, BL);
  // corner reinforcing tape
  if (!showT || hero) { mb(.008, mx1 - .02, .0, .11, .008, .014, MB.tape, BL); mb(.008, .014, 0, .11, .008, mz1 - .02, MB.tape, BL);
    [[.008, .1, .008, .1]].forEach(() => {}); mb(.008, mx1 - .02, 0, 1, 0, 0, MB.tape, BL).visible = false; }
  // floor tape strips (on the floor along the corners)
  if (!showT || hero) { layer(.014, mx1 - .02, .014, .11, Lm, (x, z) => Lm(x, z) + .003, MB.tape, BL, 1); layer(.014, .11, .11, mz1 - .02, Lm, (x, z) => Lm(x, z) + .003, MB.tape, BL, 1); }
  // drain flange
  const fl = new THREE.Mesh(new THREE.CylinderGeometry(.15, .15, .01, 32), M.pipe); fl.position.set(DR[0], Lm(...DR) + .009, DR[1]); BL.add(fl);
  // mixer pipe + collar
  tube([.8, 1.05, -.05], [.8, 1.05, .07], MI.pipeG, .022, BL); const col = new THREE.Mesh(new THREE.CylinderGeometry(.07, .07, .006, 28).rotateX(Math.PI / 2), MB.tape); col.position.set(.8, 1.05, .011); BL.add(col);
  tube([.8, 2.05, -.05], [.8, 2.05, .07], MI.pipeG, .018, BL); const col2 = col.clone(); col2.position.y = 2.05; BL.add(col2);
  if (stage === 'flood') { // temporary dam + water
    mb(0, BX, .07, .13, BZ - .09, BZ - .02, MB.adh, BL); mb(BX - .09, BX - .02, .07, .13, 0, BZ - .02, MB.adh, BL);
    mb(.01, BX - .09, .05, .108, .01, BZ - .09, MB.water, BL).castShadow = false; }
  if (!showT) return;
  const ax1 = full ? BX : 2.75, az1 = full ? BZ : 2.1, tx1 = full ? BX : 2.55, tz1 = full ? BZ : 1.9;
  layer(0, ax1, 0, az1, Lm, La, MB.adh, BL, 1.2); layer(0, tx1, 0, tz1, La, Lt, MB.ftile, BL, 1.2);
  // wall adhesive + tiles (to 2.4 m)
  mb(0, ax1, .0, 2.4, .008, .016, MB.adh, BL); mb(.008, .016, 0, 2.4, .016, az1, MB.adh, BL);
  mb(0, tx1, .0, 2.4, .016, .03, MB.wtile, BL, 1.2); mb(.016, .03, 0, 2.4, .03, tz1, MB.wtile, BL, 1.2);
  // grate
  const gr = new THREE.Mesh(new THREE.BoxGeometry(.15, .006, .15), MX.grate); gr.position.set(DR[0], Lt(...DR) + .001, DR[1]); BL.add(gr);
  // fixtures: glass screen, shower head, mixer, vanity, mirror
  mb(1.6, 1.612, Lt(1.6, .5), 2.05, .03, 1.3, MB.glass, BL).castShadow = false; mb(1.598, 1.614, 2.03, 2.05, .03, 1.3, MI.black, BL);
  tube([.8, 2.05, .03], [.8, 2.05, .42], MI.black, .012, BL); const sh = new THREE.Mesh(new THREE.CylinderGeometry(.13, .13, .015, 32), MI.black); sh.position.set(.8, 2.04, .42); BL.add(sh);
  mb(.74, .86, .98, 1.12, .03, .07, MI.black, BL); tube([.8, 1.05, .07], [.8, 1.05, .13], MI.black, .012, BL);
  const vx = full ? 2.15 : 1.85, vw = full ? .9 : .62;
  mb(vx, vx + vw, .48, .9, .03, .53, MX.oak, BL); mb(vx - .01, vx + vw + .01, .9, .93, .03, .55, MX.quartz, BL);
  const basin = new THREE.Mesh(new RoundedBoxGeometry(.42, .13, .34, 3, .04), MB.white); basin.position.set(vx + vw / 2, 1.0, .3); basin.castShadow = true; BL.add(basin);
  tube([vx + vw / 2, 1.2, .04], [vx + vw / 2, 1.2, .18], MI.black, .01, BL);
  mb(vx + .04, vx + vw - .04, 1.3, 2.15, .03, .045, MB.mirror, BL); mb(vx + .02, vx + vw - .02, 1.27, 1.3, .03, .06, MB.glow, BL);
  // niche shelf items
  if (full) { const tw = new RoundedBoxGeometry(.5, .05, .3, 2, .02); [0, 1].forEach(k => { const t = new THREE.Mesh(tw, MI.sofa); t.position.set(2.6, .96 + k * .05, .3); BL.add(t); });
    const pl = new THREE.Mesh(new THREE.IcosahedronGeometry(.16, 2), M.plant); pl.position.set(2.95, 1.12, .25); BL.add(pl); }
}

// ================= GARDEN =================
const GARD = new THREE.Group(); scene.add(GARD); GARD.visible = false;
const GA = new THREE.Group(), GB = new THREE.Group(), GI = new THREE.Group(), GN = new THREE.Group(); GARD.add(GA, GB, GI, GN); // after, before, irrigation-reveal, after-but-not-irrig
// base plants and lamps from the original scene (hidden in garden mode)
const BASEPL = []; scene.children.forEach(o => { if (o.position.z > 5 && o.position.z < 18 && Math.abs(o.position.x) < 17.5 && (o.isGroup && o !== V && o !== G && o !== POOL && o !== KIT && o !== FIT && o !== RENO && o !== ANNEX && o !== BATH && o !== GARD || (o.isMesh && (o.material === M.plant || o.material === M.lamp)))) BASEPL.push(o); });
const gy = .03;
function plane(x0, x1, z0, z1, m, y, par, us = 1.2) { const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0).rotateX(-Math.PI / 2); const uv = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, (p.getX(i) + (x0 + x1) / 2) / us, (p.getZ(i) + (z0 + z1) / 2) / us);
  const o = new THREE.Mesh(g, m); o.position.set((x0 + x1) / 2, y, (z0 + z1) / 2); o.receiveShadow = true; par.add(o); return o; }
// before: bare sand + level arrows
plane(-16.85, 16.85, 5.3, 17.85, MB.sandG, gy, GB, 6);
function garrow(x, z, ang, par, s = 3) { const sh = new THREE.Shape(); sh.moveTo(-.035, -.16); sh.lineTo(.035, -.16); sh.lineTo(.035, .02); sh.lineTo(.08, .02); sh.lineTo(0, .12); sh.lineTo(-.08, .02); sh.lineTo(-.035, .02); sh.closePath();
  const geo = new THREE.ExtrudeGeometry(sh, { depth: .01, bevelEnabled: false }); geo.rotateX(-Math.PI / 2); geo.scale(s, 1, s); const m = new THREE.Mesh(geo, MB.arrow); m.rotation.y = ang; m.position.set(x, gy + .02, z); par.add(m); return m; }
[-14, -9.5, -5, 6, 10.5, 15].forEach(x => garrow(x, 7.6, Math.PI, GB, 9)); [-12, -7, 8, 13].forEach(x => garrow(x, 12.2, Math.PI, GB, 9));
// after: hard landscape
const pathP = [plane(-1.0, 4.6, 7.4, 12.0, MB.pave, gy + .04, GN), plane(-1.0, 4.6, 12.6, 17.85, MB.pave, gy + .04, GN), plane(-1.0, 4.6, 12.0, 12.6, MB.pave, gy + .04, GN)];
plane(-7.0, 7.0, 5.3, 7.4, MB.pave, gy + .04, GA);
// paving edge thickness
mb(-1.0, 4.6, gy - .02, gy + .04, 7.38, 7.42, MB.pave, GA);
// lawn + beds + gravel
plane(-14.6, -2.2, 8.6, 15.6, M.grass, gy + .01, GA, 3);
plane(-16.85, -1.0, 15.6, 17.85, MB.mulch, gy + .015, GN, 1.5); plane(-16.85, -14.6, 7.4, 15.6, MB.mulch, gy + .015, GN, 1.5); plane(-14.6, -1.0, 7.4, 8.6, MB.mulch, gy + .015, GN, 1.5); plane(-2.2, -1.0, 8.6, 15.6, MB.mulch, gy + .015, GN, 1.5);
// same beds revealed as soil in irrigation view
plane(-16.85, -1.0, 15.6, 17.85, MB.trench, gy + .015, GI, 2); plane(-16.85, -14.6, 7.4, 15.6, MB.trench, gy + .015, GI, 2); plane(-14.6, -1.0, 7.4, 8.6, MB.trench, gy + .015, GI, 2); plane(-2.2, -1.0, 8.6, 15.6, MB.trench, gy + .015, GI, 2);
plane(4.6, 16.85, 7.4, 17.85, MB.gravelL, gy + .012, GA, 1.5); plane(7.0, 16.85, 5.3, 7.4, MB.gravelL, gy + .012, GA, 1.5); plane(-16.85, -7.0, 5.3, 7.4, MB.mulch, gy + .015, GA, 1.5);
// ghaf mulch circle
const gc = new THREE.Mesh(new THREE.CircleGeometry(1.7, 48).rotateX(-Math.PI / 2), MB.mulch); gc.position.set(-9.2, gy + .02, 12.0); gc.receiveShadow = true; GA.add(gc);
// stepping stones across lawn
for (let k = 0; k < 6; k++) mb(-2.2 - .2 - k * 1.05, -2.2 - .2 - k * 1.05 + .7, gy, gy + .05, 10.4 + Math.sin(k * .9) * .2, 11.1 + Math.sin(k * .9) * .2, MB.pave, GA);
// seating pad + bench on the right
plane(9.2, 13.6, 7.8, 10.4, MB.pave, gy + .04, GA); mb(9.8, 12.8, gy, gy + .42, 9.5, 10.0, MB.bench, GA, .8); mb(9.9, 10.1, gy, gy + .4, 9.55, 9.95, MI.black, GA); mb(12.5, 12.7, gy, gy + .4, 9.55, 9.95, MI.black, GA);
// trench + sleeves (irrigation view)
plane(-1.0, 4.6, 11.95, 12.65, MB.trench, .012, GI, 1.2); mb(-1.0, 4.6, 0, .1, 7.4, 11.95, MB.pave, GI); mb(-1.0, 4.6, 0, .1, 12.65, 17.85, MB.pave, GI);
tube([-1.6, .05, 12.15], [5.2, .05, 12.15], MB.sleeve, .05, GI); tube([-1.6, .05, 12.45], [5.2, .05, 12.45], MB.sleeve, .05, GI);
// cut trench walls rendered by a darker box behind; simple: side boxes

// valve box + controller
mb(-2.05, -1.25, gy, gy + .14, 13.2, 13.75, MB.valve, GARD); mb(-16.85, -16.75, 1.1, 1.45, 6.6, 6.95, MX.motor, GARD);
// plants
function ghaf(x, z, s, par) { const g = new THREE.Group(); g.position.set(x, 0, z); par.add(g);
  const tr = [[0, 0, .0, -.3, 2.2, .1, .2], [-.3, 2.2, .1, -1.0, 3.2, .4, .12], [-.3, 2.2, .1, .6, 3.4, -.2, .12], [-.3, 2.2, .1, -.1, 3.6, .8, .1]];
  tr.forEach(([a, b, c, d, e, f, r]) => tube([a * s, b * s, c * s], [d * s, e * s, f * s], MB.bark, r * s, g));
  for (let i = 0; i < 220; i++) { const a = rnd() * Math.PI * 2, rr = Math.sqrt(rnd()) * 2.9 * s; const y = (3.5 + rnd() * .9 - rr * rr * .09) * s; const b = new THREE.Mesh(new THREE.IcosahedronGeometry((.22 + rnd() * .26) * s, 1), rnd() < .5 ? MB.ghaf : MB.ghafD); b.position.set(Math.cos(a) * rr, y, Math.sin(a) * rr); b.scale.y = .55; b.castShadow = true; g.add(b); }
  return g; }
function boug(x, z, s, par) { const g = new THREE.Group(); g.position.set(x, 0, z); par.add(g);
  for (let i = 0; i < 7; i++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry((.45 + rnd() * .3) * s, 2), MB.bougG); b.position.set((rnd() - .5) * 1.4 * s, (.5 + rnd() * 1.2) * s, (rnd() - .5) * .5 * s); b.castShadow = true; g.add(b);
    for (let k = 0; k < 30; k++) { const f = new THREE.Mesh(new THREE.IcosahedronGeometry(.075 * s, 1), MB.boug); const v = new THREE.Vector3(rnd() - .5, rnd() - .3, rnd() - .5).normalize().multiplyScalar(b.geometry.parameters.radius * .95); f.position.copy(b.position).add(v); g.add(f); } }
  return g; }
function agave(x, z, s, par) { const g = new THREE.Group(); g.position.set(x, gy, z); par.add(g); for (let i = 0; i < 14; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(.06 * s, .7 * s, 6), MB.agave); const a = i / 14 * Math.PI * 2 + rnd() * .3, t = .5 + rnd() * .6; c.position.set(Math.cos(a) * .18 * s, .3 * s, Math.sin(a) * .18 * s); c.rotation.set(Math.sin(a) * t, 0, -Math.cos(a) * t); c.castShadow = true; g.add(c); } return g; }
function gpalm(x, z, h, par) { const g = new THREE.Group(); g.position.set(x, 0, z); par.add(g); const segs = 12; let py = 0, px = 0; const lean = (rnd() - .5) * .2;
  for (let i = 0; i < segs; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(.2 - i * .005, .23 - i * .005, h / segs, 10), M.palmTrunk); c.position.set(px, py + h / segs / 2, 0); c.rotation.z = lean; c.castShadow = true; g.add(c); py += h / segs; px -= Math.sin(lean) * h / segs; }
  for (let k = 0; k < 18; k++) { const geo = new THREE.PlaneGeometry(.75, 3.6, 2, 10); const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const yy = p.getY(i) + 1.8; const xx = p.getX(i); p.setZ(i, -.12 * yy * yy + Math.abs(xx) * .5); p.setX(i, xx * (1 - yy / 3.8) * (1 + .25 * Math.sin(yy * 9))); }
    geo.translate(0, 1.8, 0); geo.computeVertexNormals(); const f = new THREE.Mesh(geo, M.leaf); f.position.set(px, py, 0); f.rotation.set(-.8 - rnd() * .7, k / 18 * Math.PI * 2 + rnd() * .2, 0, 'YXZ'); f.castShadow = true; g.add(f); }
  return g; }
ghaf(-9.2, 12.0, 1.0, GARD);
[[-16.2, 9.0], [-16.2, 12.0], [-16.2, 15.0], [-13.5, 17.2], [-10.0, 17.2], [-6.5, 17.2], [-3.2, 17.2]].forEach(([x, z]) => { const b = boug(x, z, .9, GARD); if (x < -16) b.rotation.y = Math.PI / 2; });
[[8.0, 12.2, 6.8], [11.4, 15.6, 7.6], [14.8, 11.8, 6.4]].forEach(([x, z, h]) => gpalm(x, z, h, GARD));
[[6.0, 9.0, 1], [6.6, 14.8, .8], [13.6, 13.9, .9], [15.6, 16.6, .7], [9.6, 16.6, .85], [15.6, 8.4, .8], [5.6, 16.9, .7]].forEach(([x, z, s]) => agave(x, z, s, GARD));
[[-1.6, 8.0], [-1.6, 15.0], [-13.0, 8.0], [-5, 8.0]].forEach(([x, z]) => { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(.4, 2), MB.bougG); b.position.set(x, .32, z); b.scale.y = .75; b.castShadow = true; GARD.add(b); });
// drip lines (irrigation view): run along the beds with emitters at plants
const DRIP = [[[-16.5, 7.6], [-16.5, 17.5]], [[-16.5, 17.5], [-1.3, 17.5]], [[-1.6, 8.0], [-1.6, 17.5]], [[-16.5, 8.0], [-1.6, 8.0]]];
DRIP.forEach(([a, b]) => tube([a[0], gy + .04, a[1]], [b[0], gy + .04, b[1]], MB.drip, .024, GI));
[[-16.2, 9.0], [-16.2, 12.0], [-16.2, 15.0], [-13.5, 17.2], [-10.0, 17.2], [-6.5, 17.2], [-3.2, 17.2], [-1.6, 8.0], [-1.6, 15.0], [-13.0, 8.0], [-5, 8.0]].forEach(([x, z]) => { const e = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, .03, 10), MB.drip); e.position.set(x < -16 ? -16.5 : x, gy + .05, z > 17 ? 17.5 : z); GI.add(e); });
tube([-1.65, gy + .035, 13.45], [-1.6, gy + .035, 13.45], MB.drip, .014, GI);
// garden lights: bollards along the path, uplights at palms and ghaf
const GL = [];
[[-1.25, 9.0], [-1.25, 11.5], [-1.25, 14.0], [-1.25, 16.5], [4.85, 9.0], [4.85, 11.5], [4.85, 14.0], [4.85, 16.5]].forEach(([x, z]) => { mb(x - .07, x + .07, gy, gy + .55, z - .07, z + .07, MB.bollard, GARD); const t = new THREE.Mesh(new THREE.BoxGeometry(.15, .06, .15), M.lamp); t.position.set(x, gy + .5, z); GARD.add(t); const l = new THREE.PointLight(0xffc27a, 0, 3.2, 1.6); l.position.set(x, gy + .45, z); GARD.add(l); GL.push([l, 2.2]); });
[[8.0, 12.2], [11.4, 15.6], [14.8, 11.8], [-9.2, 12.0]].forEach(([x, z]) => { const d = new THREE.Mesh(new THREE.CylinderGeometry(.09, .09, .05, 16), M.lamp); d.position.set(x + .5, gy + .03, z + .5); GARD.add(d); const l = new THREE.SpotLight(0xffd29a, 0, 12, .55, .6, 1.4); l.position.set(x + .5, gy + .1, z + .5); l.target.position.set(x, 4.5, z); GARD.add(l, l.target); GL.push([l, 40]); });

LIGHTS.morning = { el: .5, az: .85, sunCol: '#fff0d8', sunI: 3.8, hemi: .32, top: '#4a86cf', hor: '#e8e0cf', exp: .92, env: .85 };
LIGHTS.dusk2 = { el: .04, az: -1.25, sunCol: '#ff9a63', sunI: 1.6, hemi: .22, top: '#2e3f74', hor: '#e9a17f', exp: 1.5, env: .55, night: 1, glow: 1.2 };
LIGHTS.lateaft = { el: .22, az: .6, sunCol: '#ffcf96', sunI: 4.0, hemi: .24, top: '#4c7cbc', hor: '#f0d2aa', exp: .98, env: .75 };

scene.updateMatrixWorld(true);
window.SHOT = function (s) {
  const m = s.mode || 'ext';
  scene.children.forEach(o => { if (o !== POOL && o !== KIT && o !== BATH && o !== GARD) o.visible = true; });
  setMode(m === 'pool' || m === 'kit' || m === 'bath' || m === 'garden' ? 'ext' : m);
  const pool = m === 'pool', kit = m === 'kit', bath = m === 'bath', gard = m === 'garden';
  POOL.visible = pool; FRONT.forEach(o => o.visible = !pool); G.visible = !pool && !gard;
  KIT.visible = kit; KC.visible = kit && !s.cut; UPPER.forEach(o => o.visible = !(kit && s.cut));
  if (kit) { BACKS.forEach(b => b.visible = false); M.glass.opacity = .12; }
  const ov = !!s.overflow; OVF.visible = ov; SKIM.visible = !ov; COP.visible = !ov; TK.visible = ov; TANKFILL.visible = !ov; wbody.scale.y = 1;
  WATER.position.y = ov ? .12 : 0;
  GARD.visible = gard; BASEPL.forEach(o => o.visible = !gard); lawn.visible = !gard;
  if (gard) { const st = s.stage || 'after'; GA.visible = st !== 'before'; GN.visible = st === 'after'; GI.visible = st === 'irrig'; GB.visible = st === 'before';
    GARD.children.forEach(c => { if (c !== GA && c !== GB && c !== GI && c !== GN) c.visible = st !== 'before'; }); }
  BATH.visible = bath;
  if (bath) { scene.children.forEach(o => { if (o !== sky && o !== BATH && !o.isLight && o !== sun.target) o.visible = false; }); buildBath(s.stage || 'hero'); }
  M.render.color.set(s.tint || 0xffffff);
  setLight(LIGHTS[s.light]);
  const n = LIGHTS[s.light].night || 0; MX.light.emissiveIntensity = n * 3 + (kit ? 1.5 : 0); uwl.forEach(l => l.intensity = n * 9); MX.water.emissiveIntensity = .15 + n * .6; MX.waterTop.emissiveIntensity = .2 + n * .5;
  GL.forEach(([l, i]) => l.intensity = gard ? n * i : 0); if (gard) { poolLight.intensity = 0; uwl.forEach(l => l.intensity = 0); } bathLights[0].intensity = bath ? (s.bl ?? 3) : 0; bathLights[1].intensity = bath ? (s.bl2 ?? 1.5) : 0; MB.glow.emissiveIntensity = bath && s.stage === 'done' ? 2.4 : 1.2;
  if (s.sun) { const o = Object.assign({}, LIGHTS[s.light], s.sun); setLight(o); }
  camera.fov = s.fov || 40; camera.position.set(...s.pos); camera.lookAt(...s.tgt); camera.updateProjectionMatrix();
  bokeh.enabled = !!s.dof; if (s.dof) { bokeh.uniforms.focus.value = s.dof[0]; bokeh.uniforms.aperture.value = s.dof[1]; bokeh.uniforms.maxblur.value = s.dof[2] || .008; }
  composer.render();
  return (s.pts || []).map(p => { const v = new THREE.Vector3(...p).project(camera); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; });
};
window.VILLA_READY = true;
