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
