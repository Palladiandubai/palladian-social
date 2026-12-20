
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
const BASEPAL = { render: M.render.color.getHex(), stoneVis: true };
window.SHOT = function (s) {
  const m = s.mode || 'ext';
  setMode(m === 'pool' || m === 'kit' ? 'ext' : m);
  const pool = m === 'pool', kit = m === 'kit';
  POOL.visible = pool; G.visible = !pool; FRONT.forEach(o => o.visible = !pool);
  KIT.visible = kit; KC.visible = kit && !s.cut; UPPER.forEach(o => o.visible = !(kit && s.cut));
  if (kit) { BACKS.forEach(b => b.visible = false); M.glass.opacity = .12; }
  const ov = !!s.overflow; OVF.visible = ov; SKIM.visible = !ov; COP.visible = !ov; TK.visible = ov; TANKFILL.visible = !ov; wbody.scale.y = 1;
  WATER.position.y = ov ? .12 : 0;
  M.render.color.set(s.tint || 0xffffff);
  setLight(LIGHTS[s.light]);
  const n = LIGHTS[s.light].night || 0; MX.light.emissiveIntensity = n * 3 + (kit ? 1.5 : 0); uwl.forEach(l => l.intensity = n * 9); MX.water.emissiveIntensity = .15 + n * .6; MX.waterTop.emissiveIntensity = .2 + n * .5;
  camera.fov = s.fov || 40; camera.position.set(...s.pos); camera.lookAt(...s.tgt); camera.updateProjectionMatrix();
  bokeh.enabled = !!s.dof; if (s.dof) { bokeh.uniforms.focus.value = s.dof[0]; bokeh.uniforms.aperture.value = s.dof[1]; bokeh.uniforms.maxblur.value = s.dof[2] || .008; }
  composer.render();
  return (s.pts || []).map(p => { const v = new THREE.Vector3(...p).project(camera); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; });
};
window.VILLA_READY = true;
