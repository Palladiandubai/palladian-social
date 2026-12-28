"""Shared Blender (Cycles) helpers for Palladian photoreal stills. Blender coords: x right, y away from the front cut (+y = back), z up."""
import bpy, bmesh, math, random, json, sys, time
from mathutils import Vector, Matrix
from bpy_extras.object_utils import world_to_camera_view

def reset(res=(1080, 1350), samples=96):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = samples
    sc.cycles.use_adaptive_sampling = True; sc.cycles.adaptive_threshold = .02
    sc.cycles.use_denoising = True; sc.cycles.denoiser = 'OPENIMAGEDENOISE'
    sc.cycles.max_bounces = 8; sc.cycles.diffuse_bounces = 3; sc.cycles.glossy_bounces = 3; sc.cycles.transmission_bounces = 8; sc.cycles.transparent_max_bounces = 16
    sc.render.resolution_x, sc.render.resolution_y = res; sc.render.resolution_percentage = 100
    sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'
    sc.render.image_settings.file_format = 'PNG'
    return sc

# ---------------- materials ----------------
def lin(c): return tuple(((x + .055) / 1.055) ** 2.4 if x > .04045 else x / 12.92 for x in c)
def _m(name):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; p = nt.nodes['Principled BSDF']; return m, nt, p
def N(nt, t, **kw):
    n = nt.nodes.new(t)
    for k, v in kw.items(): setattr(n, k, v)
    return n
def L(nt, a, b): nt.links.new(a, b)
def coords(nt, scale=1.0, rot=(0, 0, 0)):
    tc = N(nt, 'ShaderNodeTexCoord'); mp = N(nt, 'ShaderNodeMapping'); L(nt, tc.outputs['Object'], mp.inputs['Vector'])
    mp.inputs['Scale'].default_value = (scale, scale, scale); mp.inputs['Rotation'].default_value = rot; return mp.outputs['Vector']
def bump(nt, p, h, strength=.2, dist=.01):
    b = N(nt, 'ShaderNodeBump'); b.inputs['Strength'].default_value = strength; b.inputs['Distance'].default_value = dist; L(nt, h, b.inputs['Height']); L(nt, b.outputs['Normal'], p.inputs['Normal']); return b
def ramp(nt, fac, cols):
    r = N(nt, 'ShaderNodeValToRGB'); e = r.color_ramp
    e.elements[0].position, e.elements[0].color = cols[0][0], (*lin(cols[0][1]), 1); e.elements[1].position, e.elements[1].color = cols[-1][0], (*lin(cols[-1][1]), 1)
    for pos, c in cols[1:-1]: el = e.elements.new(pos); el.color = (*lin(c), 1)
    L(nt, fac, r.inputs['Fac']); return r.outputs['Color']
def noise(nt, v, scale=5, detail=8, rough=.6):
    n = N(nt, 'ShaderNodeTexNoise'); n.inputs['Scale'].default_value = scale; n.inputs['Detail'].default_value = detail; n.inputs['Roughness'].default_value = rough; L(nt, v, n.inputs['Vector']); return n

def mat_plain(name, col, rough=.5, metal=0, coat=0, spec=.5):
    m, nt, p = _m(name); p.inputs['Base Color'].default_value = (*lin(col), 1); p.inputs['Roughness'].default_value = rough; p.inputs['Metallic'].default_value = metal
    p.inputs['Coat Weight'].default_value = coat; return m
def mat_noisy(name, c1, c2, scale=6, rough=(.6, .9), bstr=.15, bscale=40, rot=(0, 0, 0)):
    m, nt, p = _m(name); v = coords(nt, 1, rot); n = noise(nt, v, scale, 10, .65)
    col = ramp(nt, n.outputs['Fac'], [(.3, c1), (.7, c2)]); L(nt, col, p.inputs['Base Color'])
    rr = N(nt, 'ShaderNodeMapRange'); rr.inputs['To Min'].default_value, rr.inputs['To Max'].default_value = rough; L(nt, n.outputs['Fac'], rr.inputs['Value']); L(nt, rr.outputs['Result'], p.inputs['Roughness'])
    n2 = noise(nt, v, bscale, 6, .7); bump(nt, p, n2.outputs['Fac'], bstr, .005); return m
def mat_tile(name, col, tw, th, plane='xy', grout=(.55, .53, .5), rough=.12, vein=True, gw=.004):
    """tw/th tile size in metres; plane: which two world axes the tile grid runs on."""
    m, nt, p = _m(name); tc = N(nt, 'ShaderNodeTexCoord'); sep = N(nt, 'ShaderNodeSeparateXYZ'); L(nt, tc.outputs['Object'], sep.inputs[0])
    a, b = {'xy': ('X', 'Y'), 'xz': ('X', 'Z'), 'yz': ('Y', 'Z')}[plane]; cmb = N(nt, 'ShaderNodeCombineXYZ'); L(nt, sep.outputs[a], cmb.inputs['X']); L(nt, sep.outputs[b], cmb.inputs['Y'])
    br = N(nt, 'ShaderNodeTexBrick'); br.offset = 0; br.squash_frequency = 1
    br.inputs['Scale'].default_value = 1.0; br.inputs['Brick Width'].default_value = tw; br.inputs['Row Height'].default_value = th; br.inputs['Mortar Size'].default_value = gw; br.inputs['Mortar Smooth'].default_value = .2
    br.inputs['Color1'].default_value = (*lin(col), 1); br.inputs['Color2'].default_value = (*lin([c * .96 for c in col]), 1); br.inputs['Mortar'].default_value = (*lin(grout), 1); L(nt, cmb.outputs[0], br.inputs['Vector'])
    out = br.outputs['Color']
    if vein:
        n = noise(nt, tc.outputs['Object'], 2.2, 12, .7); w = N(nt, 'ShaderNodeTexWave'); w.inputs['Scale'].default_value = 1.5; w.inputs['Distortion'].default_value = 14; w.inputs['Detail'].default_value = 8; L(nt, tc.outputs['Object'], w.inputs['Vector'])
        vr = ramp(nt, n.outputs['Fac'], [(.35, (.93, .92, .9)), (.65, (1, 1, 1))])
        mx = N(nt, 'ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs['Factor'].default_value = .5; L(nt, out, mx.inputs[6]); L(nt, vr, mx.inputs[7]); out = mx.outputs[2]
    L(nt, out, p.inputs['Base Color'])
    rr = N(nt, 'ShaderNodeMapRange'); rr.inputs['To Min'].default_value = rough; rr.inputs['To Max'].default_value = .8; L(nt, br.outputs['Fac'], rr.inputs['Value']); L(nt, rr.outputs['Result'], p.inputs['Roughness'])
    inv = N(nt, 'ShaderNodeMath', operation='SUBTRACT'); inv.inputs[0].default_value = 1; L(nt, br.outputs['Fac'], inv.inputs[1]); bump(nt, p, inv.outputs[0], .5, .002)
    return m
def mat_block(name, plane):
    return mat_tile(name, (.62, .6, .56), .4, .2, plane, grout=(.45, .43, .4), rough=.9, vein=False, gw=.012)
def mat_membrane(name, col=(.05, .27, .62)):
    m, nt, p = _m(name); v = coords(nt); w = N(nt, 'ShaderNodeTexWave'); w.inputs['Scale'].default_value = 9; w.inputs['Distortion'].default_value = 6; w.inputs['Detail'].default_value = 6; L(nt, v, w.inputs['Vector'])
    n = noise(nt, v, 3, 6, .6); c = ramp(nt, n.outputs['Fac'], [(.3, col), (.7, tuple(x * 1.25 for x in col))]); L(nt, c, p.inputs['Base Color'])
    p.inputs['Roughness'].default_value = .32; p.inputs['Coat Weight'].default_value = .25; bump(nt, p, w.outputs['Fac'], .12, .003); return m
def mat_gravel(name, base=(.55, .53, .5), scale=60):
    m, nt, p = _m(name); v = coords(nt); vo = N(nt, 'ShaderNodeTexVoronoi'); vo.inputs['Scale'].default_value = scale; L(nt, v, vo.inputs['Vector'])
    c = ramp(nt, vo.outputs['Color'], [(0, tuple(x * .55 for x in base)), (.5, base), (1, tuple(min(1, x * 1.35) for x in base))]); L(nt, c, p.inputs['Base Color'])
    p.inputs['Roughness'].default_value = .85; inv = N(nt, 'ShaderNodeMath', operation='POWER'); L(nt, vo.outputs['Distance'], inv.inputs[0]); inv.inputs[1].default_value = .5
    bump(nt, p, inv.outputs[0], .9, .02); return m
def mat_wood(name, col=(.42, .26, .14), plane_rot=(0, math.pi / 2, 0)):
    m, nt, p = _m(name); v = coords(nt, 1, plane_rot); w = N(nt, 'ShaderNodeTexWave'); w.inputs['Scale'].default_value = 3; w.inputs['Distortion'].default_value = 8; w.inputs['Detail'].default_value = 4; w.wave_profile = 'SAW'; L(nt, v, w.inputs['Vector'])
    c = ramp(nt, w.outputs['Fac'], [(0, col), (1, tuple(x * .7 for x in col))]); L(nt, c, p.inputs['Base Color']); p.inputs['Roughness'].default_value = .45; p.inputs['Coat Weight'].default_value = .2; bump(nt, p, w.outputs['Fac'], .05, .002); return m
def mat_glass(name, tint=(.92, .97, .97), rough=0):
    m, nt, p = _m(name); p.inputs['Base Color'].default_value = (*tint, 1); p.inputs['Transmission Weight'].default_value = 1; p.inputs['Roughness'].default_value = rough; p.inputs['IOR'].default_value = 1.5; return m
def mat_water(name):
    m, nt, p = _m(name); p.inputs['Base Color'].default_value = (.45, .85, .95, 1); p.inputs['Transmission Weight'].default_value = .92; p.inputs['Roughness'].default_value = .03; p.inputs['IOR'].default_value = 1.33; p.inputs['Coat Weight'].default_value = .5
    v = coords(nt); n = noise(nt, v, 4, 4, .5); bump(nt, p, n.outputs['Fac'], .35, .02); return m
def mat_emit(name, col=(1, .85, .65), strength=8):
    m, nt, p = _m(name); p.inputs['Emission Color'].default_value = (*col, 1); p.inputs['Emission Strength'].default_value = strength; p.inputs['Base Color'].default_value = (1, 1, 1, 1); return m
def mat_leaf(name, col, col2, trans=.25, rough=.45):
    m, nt, p = _m(name); oi = N(nt, 'ShaderNodeObjectInfo'); c = ramp(nt, oi.outputs['Random'], [(0, col), (1, col2)]); L(nt, c, p.inputs['Base Color'])
    p.inputs['Roughness'].default_value = rough; p.inputs['Subsurface Weight'].default_value = 0; p.inputs['Transmission Weight'].default_value = 0
    # translucency via mix with translucent BSDF
    tr = N(nt, 'ShaderNodeBsdfTranslucent'); L(nt, c, tr.inputs['Color']); mx = N(nt, 'ShaderNodeMixShader'); mx.inputs['Fac'].default_value = trans
    out = nt.nodes['Material Output']; L(nt, p.outputs[0], mx.inputs[1]); L(nt, tr.outputs[0], mx.inputs[2]); L(nt, mx.outputs[0], out.inputs['Surface'])
    m.use_backface_culling = False; return m

# ---------------- geometry ----------------
def obj(name, verts, faces, mat, smooth=False, col=None):
    me = bpy.data.meshes.new(name); me.from_pydata(verts, [], faces); me.update()
    if smooth: me.shade_smooth()
    o = bpy.data.objects.new(name, me); (col or bpy.context.scene.collection).objects.link(o)
    if mat: me.materials.append(mat)
    return o
def box(x0, x1, y0, y1, z0, z1, mat, name='box', col=None, bevel=0):
    v = [(x0, y0, z0), (x1, y0, z0), (x1, y1, z0), (x0, y1, z0), (x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)]
    f = [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
    o = obj(name, v, f, mat, col=col)
    if bevel: md = o.modifiers.new('b', 'BEVEL'); md.width = bevel; md.segments = 3; md.limit_method = 'ANGLE'
    return o
def hlayer(x0, x1, y0, y1, fb, ft, mat, n=40, name='layer', col=None):
    """closed slab with bottom fb(x,y) and top ft(x,y)"""
    nx = n; ny = max(2, round(n * (y1 - y0) / (x1 - x0))); V = []; F = []
    X = lambda i: x0 + (x1 - x0) * i / nx; Y = lambda j: y0 + (y1 - y0) * j / ny
    idx = lambda top, i, j: (0 if top else (nx + 1) * (ny + 1)) + i * (ny + 1) + j
    for top in (1, 0):
        for i in range(nx + 1):
            for j in range(ny + 1): x, y = X(i), Y(j); V.append((x, y, ft(x, y) if top else fb(x, y)))
    for i in range(nx):
        for j in range(ny):
            a, b, c, d = idx(1, i, j), idx(1, i + 1, j), idx(1, i + 1, j + 1), idx(1, i, j + 1); F.append((a, b, c, d))
            a, b, c, d = idx(0, i, j), idx(0, i + 1, j), idx(0, i + 1, j + 1), idx(0, i, j + 1); F.append((d, c, b, a))
    for i in range(nx): F.append((idx(0, i, 0), idx(0, i + 1, 0), idx(1, i + 1, 0), idx(1, i, 0))); F.append((idx(1, i, ny), idx(1, i + 1, ny), idx(0, i + 1, ny), idx(0, i, ny)))
    for j in range(ny): F.append((idx(1, 0, j), idx(1, 0, j + 1), idx(0, 0, j + 1), idx(0, 0, j))); F.append((idx(0, nx, j), idx(0, nx, j + 1), idx(1, nx, j + 1), idx(1, nx, j)))
    return obj(name, V, F, mat, col=col)
def cyl(p0, p1, r, mat, seg=24, name='cyl', col=None):
    p0, p1 = Vector(p0), Vector(p1); d = p1 - p0; bpy.ops.mesh.primitive_cylinder_add(vertices=seg, radius=r, depth=d.length, location=(p0 + p1) / 2)
    o = bpy.context.active_object; o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = Vector((0, 0, 1)).rotation_difference(d.normalized()); o.name = name
    if mat: o.data.materials.append(mat)
    if col: [c.objects.unlink(o) for c in o.users_collection]; col.objects.link(o)
    bpy.ops.object.shade_smooth(); return o

# ---------------- camera / light ----------------
def camera(pos, tgt, fov_v=40, dof=None):
    sc = bpy.context.scene; cd = bpy.data.cameras.new('cam'); co = bpy.data.objects.new('cam', cd); sc.collection.objects.link(co); sc.camera = co
    cd.sensor_fit = 'VERTICAL'; cd.angle_y = math.radians(fov_v); cd.clip_start = .02; cd.clip_end = 600
    co.location = pos; d = Vector(tgt) - Vector(pos); co.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
    if dof: cd.dof.use_dof = True; cd.dof.focus_distance = dof[0]; cd.dof.aperture_fstop = dof[1]
    return co
def sky_sun(elev_deg, azim_deg, strength=1.0, sun_strength=1.0, air=1.0, dust=1.0, exposure=0.0):
    sc = bpy.context.scene; w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; nt = w.node_tree
    s = nt.nodes.new('ShaderNodeTexSky'); s.sky_type = 'MULTIPLE_SCATTERING'
    s.sun_elevation = math.radians(elev_deg); s.sun_rotation = math.radians(azim_deg); s.air_density = air; s.aerosol_density = dust; s.sun_intensity = sun_strength; s.sun_disc = True
    bg = nt.nodes['Background']; bg.inputs['Strength'].default_value = strength; nt.links.new(s.outputs[0], bg.inputs[0])
    sc.view_settings.exposure = exposure
    return s
def area(loc, size, power, col=(1, .9, .8), rot=(0, 0, 0), shape='RECTANGLE', sy=None):
    ld = bpy.data.lights.new('a', 'AREA'); ld.energy = power; ld.color = col; ld.shape = shape; ld.size = size
    if sy: ld.size_y = sy
    o = bpy.data.objects.new('a', ld); bpy.context.scene.collection.objects.link(o); o.location = loc; o.rotation_euler = rot; return o
def point(loc, power, col=(1, .8, .6), r=.05):
    ld = bpy.data.lights.new('p', 'POINT'); ld.energy = power; ld.color = col; ld.shadow_soft_size = r; o = bpy.data.objects.new('p', ld); bpy.context.scene.collection.objects.link(o); o.location = loc; return o
def spot(loc, tgt, power, angle=40, col=(1, .82, .6)):
    ld = bpy.data.lights.new('s', 'SPOT'); ld.energy = power; ld.color = col; ld.spot_size = math.radians(angle); ld.spot_blend = .6; ld.shadow_soft_size = .05
    o = bpy.data.objects.new('s', ld); bpy.context.scene.collection.objects.link(o); o.location = loc; o.rotation_euler = (Vector(tgt) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); return o
def project(pts):
    bpy.context.view_layer.update(); sc = bpy.context.scene; cam = sc.camera; W, H = sc.render.resolution_x, sc.render.resolution_y; out = []
    for p in pts: c = world_to_camera_view(sc, cam, Vector(p)); out.append([round(c.x * W, 1), round((1 - c.y) * H, 1)])
    return out
def render(path):
    sc = bpy.context.scene; sc.render.filepath = path; t = time.time(); bpy.ops.render.render(write_still=True); print('RENDERED', path, round(time.time() - t), 's')
