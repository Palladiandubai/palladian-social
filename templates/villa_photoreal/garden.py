"""Photoreal villa front garden (before / irrigation / after). Usage: python3 garden.py shots.json key [scale] [samples]
Layout uses the old three.js coordinates (x right, y up, z toward the street) mapped to Blender (x, -z, y)."""
import sys, json, math, random
sys.path.insert(0, '/home/claude/bl')
from blib import *
import bmesh

S = json.load(open(sys.argv[1]))[sys.argv[2]]; scale = float(sys.argv[3]) if len(sys.argv) > 3 else 1; spp = int(sys.argv[4]) if len(sys.argv) > 4 else 96
sc = reset((int(1080 * scale), int(1350 * scale)), spp)
stage = S.get('stage', 'after'); night = S['light'].get('night', 0)
random.seed(7)
T = lambda x, y, z: (x, -z, y)
def tb(x0, x1, y0, y1, z0, z1, m, name='b', bevel=0): return box(x0, x1, -z1, -z0, y0, y1, m, name, bevel=bevel)
def tc(a, b, r, m, seg=16): return cyl(T(*a), T(*b), r, m, seg)
def tplane(x0, x1, z0, z1, y, m, name='p'): return obj(name, [T(x0, y, z0), T(x1, y, z0), T(x1, y, z1), T(x0, y, z1)], [(0, 1, 2, 3)], m)

# ---------- materials ----------
sand = mat_noisy('sand', (.78, .68, .52), (.86, .77, .62), 1.5, (.85, 1), .25, 25)
render_m = mat_noisy('render', (.93, .9, .85), (.97, .95, .91), 2, (.75, .9), .05, 40)
coping = mat_noisy('coping', (.88, .86, .82), (.93, .91, .88), 4, (.6, .8), .05, 60)
stone = mat_tile('stone', (.80, .72, .60), .9, .3, 'xz', grout=(.6, .55, .48), rough=.75, vein=False, gw=.008)
frame = mat_plain('frame', (.06, .06, .065), .3, .8)
gl = mat_plain('villaglass', (.03, .045, .055), .03, 0, 1.0)
if night:
    gl = mat_emit('villaglass_n', (1, .76, .48), 4.0)
wood = mat_wood('wood', (.45, .28, .15))
pave = mat_tile('pave', (.9, .87, .82), .6, .6, 'xy', grout=(.72, .69, .64), rough=.55, vein=False, gw=.003)
asph = mat_noisy('asph', (.2, .2, .21), (.27, .27, .28), 8, (.8, .95), .3, 200)
mulch = mat_gravel('mulch', (.36, .22, .12), 45)
soil = mat_noisy('soil', (.42, .32, .22), (.52, .4, .28), 3, (.9, 1), .5, 60)
gravel = mat_gravel('gravel', (.86, .83, .77), 90)
arrow_m = mat_plain('arrow', (.15, .74, .2), .5)
bark = mat_noisy('bark', (.33, .27, .22), (.45, .38, .31), 6, (.85, 1), .9, 30, rot=(0, 0, 0))
palmbark = mat_noisy('palmbark', (.42, .33, .24), (.55, .45, .33), 3, (.85, 1), 1.2, 12)
leafG = mat_leaf('ghafleaf', (.42, .5, .33), (.55, .6, .4), .3)
leafP = mat_leaf('palmleaf', (.30, .42, .22), (.42, .5, .3), .25, .5)
leafB = mat_leaf('bougleaf', (.16, .36, .12), (.25, .45, .17), .25)
bract = mat_leaf('bract', (.78, .1, .42), (.9, .2, .55), .35, .5)
agave_m = mat_leaf('agave', (.45, .56, .52), (.55, .64, .6), .1, .35)
grass_m = mat_leaf('grass', (.24, .42, .12), (.42, .55, .2), .3, .5)
drip = mat_plain('drip', (.03, .03, .03), .4)
pvc = mat_plain('pvc', (.85, .86, .86), .35)
valve = mat_plain('valve', (.12, .32, .16), .5)
lamp_m = mat_emit('lamp', (1, .78, .5), 80 if night else 0.0)
bench_m = mat_wood('bench', (.48, .3, .16))
neigh = mat_noisy('neigh', (.86, .82, .76), (.9, .87, .82), 2, (.8, .9), .05, 30)

# ---------- ground, road, walls ----------
obj('ground', [(-300, -300, -.02), (300, -300, -.02), (300, 300, -.02), (-300, 300, -.02)], [(0, 1, 2, 3)], sand)
tplane(-200, 200, 20.5, 30, .005, asph); tplane(-200, 200, 18.15, 20.5, .01, coping)
tplane(-17, 17, -12, 5.3, .01, pave)
for x0, x1, z0, z1 in [(-17.15, 17.15, -12.15, -11.85), (-17.15, -16.85, -12, 18.15), (16.85, 17.15, -12, 18.15), (-17.15, -5, 17.85, 18.15), (5, 17.15, 17.85, 18.15)]:
    tb(x0, x1, 0, 2.0, z0, z1, render_m); tb(x0 - .05, x1 + .05, 2.0, 2.07, z0 - .05, z1 + .05, coping)
for x in (-5, 5): tb(x - .3 if x < 0 else x, x if x < 0 else x + .3, 0, 2.3, 17.75, 18.25, stone)

# ---------- villa ----------
tb(-7.6, 7.6, 0, .35, -5.6, 5.6, coping)
tb(-7, 7, .35, 3.6, -5, 5, render_m)
def glz(x0, x1, y0, y1, z, mull=1, axis='x'):
    tb(x0, x1, y0, y1, z, z + .04, gl) if axis == 'x' else None
    t = .06
    tb(x0 - t, x1 + t, y0 - t, y0, z, z + .06, frame); tb(x0 - t, x1 + t, y1, y1 + t, z, z + .06, frame); tb(x0 - t, x0, y0, y1, z, z + .06, frame); tb(x1, x1 + t, y0, y1, z, z + .06, frame)
    for k in range(1, mull + 1):
        xm = x0 + (x1 - x0) * k / (mull + 1); tb(xm - .025, xm + .025, y0, y1, z, z + .06, frame)
glz(-4.8, .4, .45, 3.2, 5.0, 3); glz(3.4, 6.2, 1.0, 3.0, 5.0, 1)
tb(1.0, 2.6, .35, 2.9, 5.0, 5.08, wood); tb(2.45, 2.48, 1.2, 2.3, 5.08, 5.12, frame)
tb(4.9, 7.1, .35, 3.6, 5.0, 5.12, stone)
tb(-7.8, 7.4, 3.6, 3.95, -5.4, 6.1, coping)
tb(-6, 5, 3.95, 7.2, -4.5, 4.5, render_m)
glz(-5.6, 1.2, 4.15, 6.7, 4.5, 4)
for i in range(16): tb(2.6 + i * .15, 2.66 + i * .15, 4.05, 7.1, 4.55, 4.67, wood)
tb(-7.6, 7.2, 3.95, 5.0, 6.02, 6.04, mat_glass('bal', (.85, .92, .92))); tb(-7.6, 7.2, 5.0, 5.05, 6.0, 6.07, frame)
tb(-6.2, 5.2, 7.2, 8.2, -4.7, 4.7, render_m); tb(-6.25, 5.25, 8.2, 8.27, -4.75, 4.75, coping)
tb(2.1, 6.3, 3.3, 3.55, 5.0, 7.2, coping)
tb(-1.0, 4.6, .35, .5, 5.0, 5.6, coping)  # entrance step
# neighbours
for nx, nz, w, d in [(-34, -2, 14, 12), (34, -1, 13, 12), (0, -34, 15, 12), (-30, 44, 14, 11), (4, 46, 15, 11), (34, 44, 13, 11)]:
    tb(nx - w / 2, nx + w / 2, 0, 3.6, nz - d / 2, nz + d / 2, neigh); tb(nx - w * .4, nx + w * .3, 3.6, 7, nz - d * .4, nz + d * .4, neigh)

# ---------- garden surfaces ----------
Y = .03
def particles(emitter, inst, count, size=1, rnd=.3, from_='FACE', rot=True, seed=1, normal=False, zrot_only=False):
    ps = emitter.modifiers.new('ps', 'PARTICLE_SYSTEM'); st = ps.particle_system.settings; ps.particle_system.seed = seed
    st.count = count; st.frame_start = 1; st.frame_end = 1; st.lifetime = 5000; st.emit_from = from_; st.physics_type = 'NO'; st.use_emit_random = True; st.use_even_distribution = True
    st.render_type = 'OBJECT'; st.instance_object = inst; st.particle_size = size; st.size_random = rnd
    st.use_rotations = rot; st.rotation_mode = 'NOR' if normal else 'GLOB_Z'; st.phase_factor_random = 2.0; st.rotation_factor_random = 0 if zrot_only else 1.0
    emitter.show_instancer_for_render = False; emitter.show_instancer_for_viewport = False; return ps
def hidden(o): o.hide_render = True; o.hide_viewport = False; o.location = (0, 0, -50); return o

def pebble_obj():
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=.012); o = bpy.context.active_object; o.scale = (1, .8, .55); o.data.materials.append(gravel); bpy.ops.object.shade_smooth(); o.location = (0, 0, -50); return o
def chip_obj():
    bpy.ops.mesh.primitive_cube_add(size=.018); o = bpy.context.active_object; o.scale = (1.4, .7, .2); o.data.materials.append(mat_plain('chip', (.42, .28, .17), .8)); o.location = (0, 0, -50); return o

if stage == 'before':
    def arrow(x, z, ang, s=5.0):
        pts = [(-.035, -.16), (.035, -.16), (.035, .02), (.08, .02), (0, .12), (-.08, .02), (-.035, .02)]; ca, sa = math.cos(ang), math.sin(ang)
        V = [T(x + (px * ca - pz * sa) * s, .02, z + (px * sa + pz * ca) * s) for px, pz in pts]; obj('arrow', V, [tuple(range(7))], arrow_m)
    for x in (-14, -9.5, -5, 6, 10.5, 15): arrow(x, 7.6, 0)
    for x in (-12, -7, 8, 13): arrow(x, 12.0, 0)
    # survey pegs and string line
    peg = mat_wood('peg', (.6, .45, .3))
    for x in (-16.3, -1.2, 1.2, 16.3): tb(x - .03, x + .03, 0, .5, 9.98, 10.04, peg)
    tc((-16.3, .42, 10.01), (-1.2, .42, 10.01), .002, mat_plain('string', (.9, .1, .1), .6)); tc((1.2, .42, 10.01), (16.3, .42, 10.01), .002, mat_plain('string2', (.9, .1, .1), .6))
else:
    irr = stage == 'irrig'
    # path + terrace
    tb(-7.0, 7.0, 0, Y + .05, 5.3, 7.4, pave)
    if irr:
        tb(-1.0, 4.6, 0, Y + .05, 7.4, 11.95, pave); tb(-1.0, 4.6, 0, Y + .05, 12.65, 17.85, pave); tplane(-1.0, 4.6, 11.95, 12.65, .012, soil)
        tc((-1.6, .055, 12.15), (5.2, .055, 12.15), .05, pvc, 24); tc((-1.6, .055, 12.45), (5.2, .055, 12.45), .05, pvc, 24)
    else:
        tb(-1.0, 4.6, 0, Y + .05, 7.4, 17.85, pave)
    # lawn (hair grass)
    lawn = tplane(-14.6, -2.2, 8.6, 15.6, Y, mat_plain('lawnsoil', (.2, .26, .1), .9), 'lawn')
    bpy.context.view_layer.objects.active = lawn
    ps = lawn.modifiers.new('grass', 'PARTICLE_SYSTEM'); st = ps.particle_system.settings; st.type = 'HAIR'; st.count = 40000 if scale >= 1 else 12000; st.hair_length = .07
    st.child_type = 'INTERPOLATED'; st.rendered_child_count = 14; st.child_length = 1; st.child_length_threshold = .3; st.clump_factor = .2; st.roughness_2 = .3; st.roughness_endpoint = .02
    st.root_radius = 1; st.tip_radius = 0; st.radius_scale = .0025; st.use_advanced_hair = True; st.normal_factor = .07; st.factor_random = .04; 
    lawn.data.materials.append(grass_m); st.material_slot = 'grass'
    # beds
    beds = [(-16.85, -1.0, 15.6, 17.85), (-16.85, -14.6, 7.4, 15.6), (-14.6, -1.0, 7.4, 8.6), (-2.2, -1.0, 8.6, 15.6), (-16.85, -7.0, 5.3, 7.4)]
    chip = chip_obj()
    for i, (x0, x1, z0, z1) in enumerate(beds):
        b = tplane(x0, x1, z0, z1, Y + .01, soil if irr and i < 4 else mulch, 'bed')
        if not (irr and i < 4): particles(b, chip, int((x1 - x0) * (z1 - z0) * 260 * scale), 1, .5, seed=i + 3)
    if not irr:
        import bmesh as _b
        bpy.ops.mesh.primitive_circle_add(vertices=48, radius=1.7, fill_type='NGON', location=T(-9.2, Y + .015, 12.0)); c = bpy.context.active_object; c.data.materials.append(mulch); particles(c, chip, int(800 * scale), 1, .5, seed=9)
    # gravel garden
    peb = pebble_obj()
    for i, (x0, x1, z0, z1) in enumerate([(4.6, 16.85, 7.4, 17.85), (7.0, 16.85, 5.3, 7.4)]):
        g = tplane(x0, x1, z0, z1, Y + .005, gravel, 'grav'); particles(g, peb, int((x1 - x0) * (z1 - z0) * 700 * scale), 1, .6, seed=20 + i)
    # stepping stones, seating pad, bench
    for k in range(6): x = -2.6 - k * 1.05; z = 10.4 + math.sin(k * .9) * .2; tb(x, x + .7, 0, Y + .06, z, z + .7, pave)
    tb(9.2, 13.6, 0, Y + .05, 7.8, 10.4, pave); tb(9.8, 12.8, .35, .43, 9.5, 10.0, bench_m, bevel=.01); tb(9.9, 10.1, 0, .35, 9.55, 9.95, frame); tb(12.5, 12.7, 0, .35, 9.55, 9.95, frame)
    tb(-2.05, -1.25, 0, Y + .16, 13.2, 13.75, valve, bevel=.01); tb(-16.85, -16.75, 1.1, 1.45, 6.6, 6.95, mat_plain('ctrl', (.25, .27, .29), .4))
    if irr:
        for a, b in [((-16.5, 7.6), (-16.5, 17.5)), ((-16.5, 17.5), (-1.3, 17.5)), ((-1.6, 8.0), (-1.6, 17.5)), ((-16.5, 8.0), (-1.6, 8.0)), ((-1.6, 13.45), (-1.25, 13.45))]:
            tc((a[0], Y + .03, a[1]), (b[0], Y + .03, b[1]), .009, drip, 10)
        for x, z in [(-16.5, 9.0), (-16.5, 12.0), (-16.5, 15.0), (-13.5, 17.5), (-10.0, 17.5), (-6.5, 17.5), (-3.2, 17.5), (-1.6, 9.5), (-1.6, 15.0), (-13.0, 8.0), (-5, 8.0), (-9, 8.0)]:
            tc((x, Y + .02, z), (x, Y + .06, z), .016, drip, 10)

    # ---------- plants ----------
    def leaf_card(name, mat, L=.08, W=.03, n=1, spread=0.0):
        V = []; F = []
        for k in range(n):
            a = (k - (n - 1) / 2) * spread; ca, sa = math.cos(a), math.sin(a)
            pts = [(0, 0, 0), (W / 2, L * .35, .004), (0, L, .01), (-W / 2, L * .35, .004)]
            b = len(V); V += [(px * ca - py * sa, px * sa + py * ca, pz) for px, py, pz in pts]; F.append((b, b + 1, b + 2, b + 3))
        o = obj(name, V, F, mat); o.location = (0, 0, -50); return o
    def twig(name, mat, n=9, L=.22, l=.045, w=.012):
        V = []; F = []
        for k in range(n):
            t = k / (n - 1) * L
            for s in (-1, 1):
                b = len(V); V += [(0, t, 0), (s * l * .5, t + .006, .002), (s * l, t + .002, .0), (s * l * .5, t - .004, .002)]; F.append((b, b + 1, b + 2, b + 3))
        o = obj(name, V, F, mat); o.location = (0, 0, -50); return o
    ghaf_twig = twig('ghaftwig', leafG)
    def ghaf(x, z, s=1.0):
        base = Vector(T(x, 0, z)); bpy_bark = bark
        cyl(base, base + Vector((0.15, -0.1, 2.0 * s)), .2 * s, bark, 16)
        tops = []
        for dx, dy, dz, r in [(-1.4, .3, 1.3, .11), (1.1, .6, 1.5, .1), (.2, -1.2, 1.4, .1), (.4, 1.2, 1.2, .09)]:
            p0 = base + Vector((0.15, -0.1, 2.0 * s)); p1 = p0 + Vector((dx, dy, dz)) * s; cyl(p0, p1, r * s, bark, 12); tops.append(p1)
            for k in range(3):
                q = p1 + Vector((random.uniform(-.9, .9), random.uniform(-.9, .9), random.uniform(.2, .7))) * s; cyl(p1, q, r * .45 * s, bark, 8)
        bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=12, radius=1, location=base + Vector((0, 0, 3.7 * s)))
        em = bpy.context.active_object; em.scale = (3.0 * s, 3.0 * s, 1.05 * s); bpy.ops.object.transform_apply(scale=True)
        particles(em, ghaf_twig, int(16000 * min(1, scale + .2)), 1.7 * s, .4, from_='VOLUME', seed=int(x * 10) % 97)
    def palm(x, z, h):
        base = Vector(T(x, 0, z)); lean = Vector((random.uniform(-.25, .25), random.uniform(-.25, .25), 1)).normalized(); top = base + lean * h
        bpy.ops.mesh.primitive_cone_add(vertices=24, radius1=.3, radius2=.22, depth=h, location=(base + top) / 2); tr = bpy.context.active_object
        tr.rotation_mode = 'QUATERNION'; tr.rotation_quaternion = Vector((0, 0, 1)).rotation_difference(lean); tr.data.materials.append(palmbark); bpy.ops.object.shade_smooth()
        V = []; F = []
        for k in range(26):
            az = k / 26 * 2 * math.pi + random.uniform(-.1, .1); el = math.radians(random.uniform(-35, 45) if k % 3 else random.uniform(25, 60)); Lr = random.uniform(2.6, 3.4)
            hd = Vector((math.cos(az), math.sin(az), 0)); side = Vector((-math.sin(az), math.cos(az), 0))
            def P(t): return top + hd * (t * Lr * math.cos(el)) + Vector((0, 0, t * Lr * math.sin(el) - .9 * t * t * Lr * .5))
            for i in range(4, 40):
                t = i / 40; p = P(t); tng = (P(min(1, t + .02)) - P(max(0, t - .02))).normalized(); l = .55 * math.sin(math.pi * min(1, t * 1.1)) + .12
                for sgn in (-1, 1):
                    d = (side * sgn * .8 + Vector((0, 0, .45)) + tng * .35).normalized(); tip = p + d * l; w = tng * .02
                    b = len(V); V += [tuple(p - w), tuple(p + w), tuple(tip)]; F.append((b, b + 1, b + 2))
            # rachis
            for i in range(0, 40):
                a, b2 = P(i / 40), P((i + 1) / 40); n = side * .012; bb = len(V); V += [tuple(a - n), tuple(a + n), tuple(b2 + n), tuple(b2 - n)]; F.append((bb, bb + 1, bb + 2, bb + 3))
        obj('fronds', V, F, leafP)
        bpy.ops.mesh.primitive_uv_sphere_add(radius=.32, location=top); bpy.context.active_object.data.materials.append(palmbark)
    def shrub_emitter(x, z, r, h, seed):
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3, radius=1, location=T(x, h * .55, z)); e = bpy.context.active_object; e.scale = (r, r * .7, h * .55)
        bpy.ops.object.transform_apply(scale=True)
        tx = bpy.data.textures.new('d%d' % seed, 'CLOUDS'); tx.noise_scale = .6; md = e.modifiers.new('d', 'DISPLACE'); md.texture = tx; md.strength = .35 * r; md.mid_level = .5
        bpy.ops.object.modifier_apply(modifier='d'); return e
    bleaf = leaf_card('bleaf', leafB, .07, .04, 3, .5); bbr = leaf_card('bbract', bract, .05, .045, 3, 2.1)
    def boug(x, z, s, seed):
        e = shrub_emitter(x, z, .8 * s, 1.8 * s, seed); e.data.materials.append(leafB)
        particles(e, bleaf, int(4200 * s * min(1, scale + .3)), 1.4, .4, normal=True, seed=seed)
        e2 = shrub_emitter(x, z, .82 * s, 1.85 * s, seed + 50); particles(e2, bbr, int(650 * s * min(1, scale + .3)), 1.3, .5, normal=True, seed=seed + 1)
        e.hide_render = False
        m = e.data.materials[0] = mat_plain('bougdark', (.08, .17, .06), .8)
    def agave(x, z, s):
        V = []; F = []; c = Vector(T(x, Y, z))
        for i in range(22):
            az = i / 22 * 2 * math.pi + random.uniform(-.15, .15) + (i % 2) * .14; tilt = math.radians(random.uniform(25, 70)); L = random.uniform(.45, .75) * s
            d = Vector((math.cos(az) * math.sin(tilt), math.sin(az) * math.sin(tilt), math.cos(tilt))); sd = Vector((-math.sin(az), math.cos(az), 0))
            pts = []
            for k in range(6):
                t = k / 5; p = c + d * (t * L) - Vector((0, 0, t * t * L * .25)); w = .07 * s * (1 - t) + .004
                pts.append((p - sd * w, p + sd * w, p + Vector((0, 0, .02 * (1 - t)))))
            for k in range(5):
                a0, a1, a2 = pts[k]; b0, b1, b2 = pts[k + 1]; base = len(V); V += [tuple(a0), tuple(a2), tuple(b2), tuple(b0), tuple(a2), tuple(a1), tuple(b1), tuple(b2)]
                F += [(base, base + 1, base + 2, base + 3), (base + 4, base + 5, base + 6, base + 7)]
        o = obj('agave', V, F, agave_m); md = o.modifiers.new('sol', 'SOLIDIFY'); md.thickness = .01
    ghaf(-9.2, 12.0, 1.0)
    for i, (x, z) in enumerate([(-16.2, 9.0), (-16.2, 12.0), (-16.2, 15.0), (-13.5, 17.2), (-10.0, 17.2), (-6.5, 17.2), (-3.2, 17.2)]): boug(x, z, .95, 100 + i * 7)
    for x, z, h in [(8.0, 12.2, 6.8), (11.4, 15.6, 7.6), (14.8, 11.8, 6.4)]: palm(x, z, h)
    for x, z, s in [(6.0, 9.0, 1), (6.6, 14.8, .8), (13.6, 13.9, .9), (15.6, 16.6, .7), (9.6, 16.6, .85), (15.6, 8.4, .8), (5.6, 16.9, .7)]: agave(x, z, s)
    for x, z in [(-1.6, 8.0), (-1.6, 15.0), (-13.0, 8.0), (-5, 8.0)]:
        e = shrub_emitter(x, z, .45, .7, int(abs(x * 13 + z))); e.data.materials.append(mat_plain('bdk', (.07, .15, .05), .8)); particles(e, bleaf, int(700 * min(1, scale + .3)), 1.1, .4, normal=True, seed=int(abs(x * 7 + z)))
    # lights
    for x, z in [(-1.25, 9.0), (-1.25, 11.5), (-1.25, 14.0), (-1.25, 16.5), (4.85, 9.0), (4.85, 11.5), (4.85, 14.0), (4.85, 16.5)]:
        tb(x - .07, x + .07, 0, .58, z - .07, z + .07, frame); tb(x - .072, x + .072, .48, .54, z - .072, z + .072, lamp_m)
        if night: point(T(x, .45, z), 45, (1, .75, .45), .03)
    for x, z in [(8.0, 12.2), (11.4, 15.6), (14.8, 11.8), (-9.2, 12.0)]:
        tc((x + .6, 0, z + .6), (x + .6, .06, z + .6), .08, frame)
        if night: spot(T(x + .6, .1, z + .6), T(x, 4.5, z), 2500, 30)
    if night:
        for x, z in [(-2.2, 4.6), (4.8, 4.6), (-2.2, 4.0)]: point(T(x, 2.0, z), 300, (1, .72, .45), .5)

# ---------- light & camera ----------
L_ = S['light']; sky_sun(L_['elev'], L_['azim'], L_.get('sky', .06), L_.get('sun', 1.0), exposure=L_.get('exp', 0))
camera(T(*S['pos']), T(*S['tgt']), S.get('fov', 40), S.get('dof'))
pts = project([T(*p) for p in S.get('pts', [])]); print('PTS', json.dumps(pts))
json.dump(pts, open(f"/home/claude/bl/out/{sys.argv[2]}.pts.json", 'w'))
render(f"/home/claude/bl/out/{sys.argv[2]}.png")
