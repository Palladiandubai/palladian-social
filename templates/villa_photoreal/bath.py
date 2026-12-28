"""Photoreal bathroom wet-area cutaway. Usage: python3 bath.py shots.json key [scale] [samples]
Geometry is written in the old three.js coordinates (x right, y up, z toward the front cut) and mapped to Blender (x, -z, y)."""
import sys, json, math
sys.path.insert(0, '/home/claude/bl')
from blib import *

S = json.load(open(sys.argv[1]))[sys.argv[2]]; scale = float(sys.argv[3]) if len(sys.argv) > 3 else 1; spp = int(sys.argv[4]) if len(sys.argv) > 4 else 128
sc = reset((int(1080 * scale), int(1350 * scale)), spp)
stage = S.get('stage', 'hero')
T = lambda x, y, z: (x, -z, y)
def tb(x0, x1, y0, y1, z0, z1, m, name='b', bevel=0): return box(x0, x1, -z1, -z0, y0, y1, m, name, bevel=bevel)
def tl(x0, x1, z0, z1, fb, ft, m, n=40, name='l'): return hlayer(x0, x1, -z1, -z0, lambda x, y: fb(x, -y), lambda x, y: ft(x, -y), m, n, name)
def tc(a, b, r, m, seg=24): return cyl(T(*a), T(*b), r, m, seg)

BX, BZ, BH = 3.2, 2.6, 2.9; DR = (0.8, 0.8)
def hS(x, z): c = max(abs(x - DR[0]), abs(z - DR[1])); return .025 + .045 * min(1, c / .8)
Lm = lambda x, z: hS(x, z) + .012; La = lambda x, z: hS(x, z) + .022; Lt = lambda x, z: hS(x, z) + .036; F0 = lambda x, z: 0

# materials
soil = mat_noisy('soil', (.36, .29, .22), (.48, .39, .29), 3, (.85, 1), .4, 30)
grav = mat_gravel('gravel', (.58, .56, .52), 70)
poly = mat_plain('poly', (.02, .02, .025), .25)
conc = mat_noisy('conc', (.48, .47, .45), (.62, .61, .58), 4, (.7, .9), .25, 90)
screed = mat_noisy('screed', (.55, .52, .47), (.68, .65, .6), 8, (.85, 1), .35, 120)
blockx = mat_block('blockx', 'xz'); blocky = mat_block('blocky', 'yz')
plaster = mat_noisy('plaster', (.78, .76, .72), (.86, .84, .8), 3, (.85, .95), .08, 60)
render_ext = mat_noisy('render', (.86, .83, .78), (.92, .9, .86), 3, (.8, .95), .1, 50)
memb = mat_membrane('memb'); tape = mat_noisy('tape', (.9, .91, .92), (.97, .97, .97), 20, (.7, .8), .3, 300)
adh = mat_noisy('adh', (.7, .7, .68), (.8, .79, .77), 10, (.9, 1), .5, 150)
ftile = mat_tile('ftile', (.66, .64, .6), .6, .6, 'xy', grout=(.35, .34, .32), rough=.18)
wtx = mat_tile('wtx', (.86, .82, .76), .6, 1.2, 'xz', grout=(.7, .68, .64), rough=.1); wty = mat_tile('wty', (.86, .82, .76), .6, 1.2, 'yz', grout=(.7, .68, .64), rough=.1)
rebar = mat_plain('rebar', (.25, .13, .07), .55, .6)
steel = mat_plain('steel', (.8, .8, .8), .18, 1); black = mat_plain('black', (.015, .015, .015), .35, .2)
pvc = mat_plain('ppr', (.1, .45, .15), .4)
glass = mat_glass('glass'); water = mat_water('water')
oak = mat_wood('oak', (.5, .32, .17)); quartz = mat_noisy('quartz', (.9, .89, .87), (.97, .96, .95), 2, (.08, .15), .02, 40)
ceramic = mat_plain('ceramic', (.93, .93, .92), .05, 0, .6); mirror = mat_plain('mirror', (.95, .95, .95), .01, 1)
led = mat_emit('led', (1, .82, .6), 25); towel = mat_noisy('towel', (.78, .74, .68), (.85, .82, .77), 40, (.95, 1), .5, 400)
studio = mat_noisy('studio', (.62, .6, .57), (.66, .64, .61), 2, (.8, .9), .02, 20)

# ground block, slab, walls
tb(-.22, BX, -1.3, -.56, -.22, BZ, soil); tb(-.22, BX, -.56, -.235, -.22, BZ, grav); tb(-.22, BX, -.235, -.22, -.22, BZ, poly); tb(-.22, BX, -.22, 0, -.22, BZ, conc)
for x in [i * .2 + .1 for i in range(16)]:
    for y in (-.05, -.17): tc((x, y, -.2), (x, y, BZ + .001), .007, rebar, 8)
for z in [i * .2 + .1 for i in range(13)]:
    for y in (-.06, -.16): tc((-.2, y, z), (BX + .001, y, z), .007, rebar, 8)
fl = obj('studio', [(-60, -60, -1.3), (60, -60, -1.3), (60, 60, -1.3), (-60, 60, -1.3)], [(0, 1, 2, 3)], studio)
tb(-.22, BX, 0, BH, -.22, -.02, blockx); tb(-.22, -.02, 0, BH, -.02, BZ, blocky)
tb(-.02, BX, 0, BH, -.02, 0, plaster); tb(-.02, 0, 0, BH, 0, BZ, plaster)
tb(-.25, BX, 0, BH, -.25, -.22, render_ext); tb(-.25, -.22, 0, BH, -.22, BZ, render_ext)
# cap the cut wall tops
tb(-.25, BX, BH, BH + .01, -.25, 0, conc); tb(-.25, 0, BH, BH + .01, 0, BZ, conc)

full = stage == 'done'; hero = stage == 'hero'
tl(0, BX, 0, BZ, F0, hS, screed, 48)
tc((DR[0], -.18, DR[1]), (DR[0], hS(*DR) - .004, DR[1]), .065, steel, 32)
if stage == 'falls':
    tc((DR[0], hS(*DR) - .004, DR[1]), (DR[0], hS(*DR) + .006, DR[1]), .09, steel, 48); tc((DR[0], hS(*DR) + .006, DR[1]), (DR[0], hS(*DR) + .0065, DR[1]), .06, black, 48)
    # arrows: thin green chevrons painted on the screed
    arrow_m = mat_plain('arrow', (.08, .55, .12), .4)
    def arrow(x, z, ang):
        import mathutils
        pts = [(-.035, -.16), (.035, -.16), (.035, .02), (.08, .02), (0, .12), (-.08, .02), (-.035, .02)]
        ca, sa = math.cos(ang), math.sin(ang); V = []
        for px, pz in pts:
            rx, rz = px * ca - pz * sa, px * sa + pz * ca; xx, zz = x + rx, z + rz; V.append(T(xx, hS(xx, zz) + .003, zz))
        obj('arrow', V, [tuple(range(len(V)))], arrow_m)
    for dx, dz in [(0, .45), (0, -.45), (.45, 0), (-.45, 0), (.4, .4), (-.4, .4), (.4, -.4), (-.4, -.4)]:
        ang = math.atan2(-dx, -dz)  # point toward drain
        arrow(DR[0] + dx, DR[1] + dz, ang)
    for x, z in [(1.7, 1.9), (2.5, 1.2), (2.4, .45), (1.0, 2.0)]: arrow(x, z, math.atan2(-(DR[0] - x), -(DR[1] - z)) + math.pi)
else:
    mx1 = BX if not hero else 2.95; mz1 = BZ if not hero else 2.3
    tl(0, mx1, 0, mz1, hS, Lm, memb, 48)
    tb(0, 1.6, 0, 2.2, 0, .008, memb); tb(1.6, mx1, 0, .3, 0, .008, memb); tb(0, .008, 0, 2.2, 0, 1.6, memb); tb(0, .008, 0, .3, 1.6, mz1, memb)
    if stage in ('membrane', 'flood', 'hero'):
        tb(.008, mx1 - .02, 0, .15, .008, .013, tape); tb(.008, .013, 0, .15, .013, mz1 - .02, tape)
        tl(.012, mx1 - .02, .012, .15, Lm, lambda x, z: Lm(x, z) + .002, tape, 30); tl(.012, .15, .15, mz1 - .02, Lm, lambda x, z: Lm(x, z) + .002, tape, 30)
    tc((DR[0], Lm(*DR) + .002, DR[1]), (DR[0], Lm(*DR) + .012, DR[1]), .15, steel, 48)
    for y in (1.05, 2.05):
        tc((.8, y, -.05), (.8, y, .07), .022, pvc, 16); tc((.8, y, .008), (.8, y, .014), .07, tape, 32)
    if stage == 'flood':
        dam = mat_noisy('dam', (.6, .58, .55), (.7, .68, .64), 10, (.9, 1), .4, 100)
        tb(0, BX, .06, .13, BZ - .09, BZ - .02, dam); tb(BX - .09, BX - .02, .06, .13, 0, BZ - .02, dam)
        tc((DR[0], Lm(*DR) + .012, DR[1]), (DR[0], Lm(*DR) + .04, DR[1]), .06, mat_plain('plug', (.8, .1, .08), .5), 24)
        tb(.01, BX - .09, .04, .108, .01, BZ - .09, water)
    if hero or full:
        ax1, az1, tx1, tz1 = (BX, BZ, BX, BZ) if full else (2.75, 2.1, 2.55, 1.9)
        tl(0, ax1, 0, az1, Lm, La, adh, 48); tl(0, tx1, 0, tz1, La, Lt, ftile, 48)
        tb(0, ax1, 0, 2.4, .008, .016, adh); tb(.008, .016, 0, 2.4, .016, az1, adh)
        tb(0, tx1, 0, 2.4, .016, .03, wtx); tb(.016, .03, 0, 2.4, .03, tz1, wty)
        g = tb(DR[0] - .075, DR[0] + .075, Lt(*DR) - .004, Lt(*DR) + .001, DR[1] - .075, DR[1] + .075, steel)
        # fixtures
        tb(1.6, 1.61, Lt(1.6, .5), 2.05, .03, 1.3, glass); tb(1.596, 1.614, 2.03, 2.05, .03, 1.3, black); tb(1.596, 1.614, Lt(1.6, .5), Lt(1.6, .5) + .03, .03, 1.3, black)
        tc((.8, 2.05, .03), (.8, 2.05, .42), .012, black); tc((.8, 2.035, .42), (.8, 2.05, .42), .14, black, 48)
        tb(.72, .88, .97, 1.13, .03, .045, black, bevel=.005); tc((.8, 1.05, .045), (.8, 1.05, .09), .02, black)
        vx, vw = (2.15, .9) if full else (1.85, .62)
        tb(vx, vx + vw, .48, .9, .03, .53, oak, bevel=.006); tb(vx - .01, vx + vw + .01, .9, .93, .03, .55, quartz, bevel=.004)
        tb(vx + vw / 2 - .21, vx + vw / 2 + .21, .93, 1.06, .13, .47, ceramic, bevel=.04)
        tc((vx + vw / 2, 1.2, .03), (vx + vw / 2, 1.2, .2), .011, black)
        tb(vx + .04, vx + vw - .04, 1.32, 2.15, .03, .045, mirror); tb(vx + .06, vx + vw - .06, 1.30, 2.13, .03, .033, led)
        if full: tb(2.4, 2.9, .93, 1.0, .1, .4, towel, bevel=.02); tb(2.42, 2.88, 1.0, 1.06, .12, .38, towel, bevel=.02)

# light
L_ = S['light']; sky_sun(L_['elev'], L_['azim'], L_.get('sky', 1.0), L_.get('sun', 1.0), exposure=L_.get('exp', 0))
if S.get('fill', 0): area(T(1.6, 4.0, 2.5), 3, S['fill'], (1, .95, .9), rot=(math.radians(35), 0, 0))
camera(T(*S['pos']), T(*S['tgt']), S.get('fov', 40), S.get('dof'))
pts = project([T(*p) for p in S.get('pts', [])]); print('PTS', json.dumps(pts))
json.dump(pts, open(f"/home/claude/bl/out/{sys.argv[2]}.pts.json", 'w'))
render(f"/home/claude/bl/out/{sys.argv[2]}.png")
