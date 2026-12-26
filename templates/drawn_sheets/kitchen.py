# Kitchen post 2D: Blueprint theme (Prussian blue sheet, white/cyan linework, plans and an elevation)
import sys, math
sys.path.insert(0, '/home/claude/g2d')
from common import page, header, footer, run

W_ = '#ffffff'; CY = '#8fdcff'; GR = '#8ff09a'; LN = 'rgba(255,255,255,.85)'; FAINT = 'rgba(255,255,255,.35)'
CSS = f"""
body.bp{{background:radial-gradient(120% 90% at 30% 20%,#0f4a82 0%,#0b3d6e 45%,#062a4f 100%);color:#fff}}
body.bp:before{{content:"";position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.06) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.06) 1px,transparent 1px),linear-gradient(rgba(255,255,255,.03) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.03) 1px,transparent 1px);background-size:120px 120px,120px 120px,24px 24px,24px 24px}}
#frame{{position:absolute;left:36px;top:36px;right:36px;bottom:36px;border:1.5px solid rgba(255,255,255,.3)}}
#hdr{{position:absolute;top:64px;left:68px;display:flex;align-items:center;gap:16px}}
.tile{{width:70px;height:70px;background:#fff;border-radius:15px;padding:7px;box-shadow:0 8px 24px rgba(0,0,0,.25)}}.tile img{{width:100%;height:100%;display:block}}
.wm{{font:800 29px/1 Montserrat}}.wm small{{display:block;font:500 17px Inter;opacity:.8;margin-top:6px}}
#cnt{{position:absolute;top:84px;right:68px;font:500 25px Inter;opacity:.85}}#cnt b{{font-weight:800}}
#txt{{position:absolute;left:68px;right:68px;top:186px}}
#kick{{font:600 28px Inter;color:{GR};margin-bottom:14px;display:flex;align-items:center;gap:14px}}
#kick:before{{content:"";width:38px;height:3px;background:linear-gradient(90deg,#3aa7ff,{GR});border-radius:2px}}
h1{{font:800 76px/1.02 Montserrat;letter-spacing:-1.8px}}h1 span{{display:block;font-weight:300;letter-spacing:-1.2px;color:{CY}}}
#body{{font:400 29px/1.45 Inter;color:rgba(255,255,255,.88);margin-top:20px;max-width:900px}}
#dwg{{position:absolute;left:0;top:0;width:1080px;height:1350px}}
#tb{{position:absolute;right:68px;bottom:96px;border:1.5px solid rgba(255,255,255,.55);display:grid;grid-template-columns:auto auto;font:500 17px Inter;color:rgba(255,255,255,.8);background:rgba(6,42,79,.7)}}
#tb div{{padding:8px 14px;border-right:1.5px solid rgba(255,255,255,.35)}}#tb div:last-child{{border-right:0}}#tb b{{display:block;font:700 19px Inter;color:#fff}}
#dots{{position:absolute;left:68px;bottom:62px;display:flex;gap:8px}}#dots i{{width:34px;height:5px;border-radius:4px;background:rgba(255,255,255,.3)}}#dots i.on{{background:#fff}}
#hand{{position:absolute;right:68px;bottom:52px;font:600 23px Inter;opacity:.85}}
#swipe{{position:absolute;right:68px;bottom:46px;display:flex;align-items:center;gap:14px;font:700 26px Inter}}
#swipe i{{display:block;width:70px;height:2px;background:#fff;position:relative}}#swipe i:after{{content:"";position:absolute;right:-2px;top:-7px;width:14px;height:14px;border-right:2.5px solid #fff;border-top:2.5px solid #fff;transform:rotate(45deg)}}
.cta{{display:inline-flex;align-items:center;gap:14px;background:#fff;color:#0b3d6e;border-radius:100px;padding:18px 32px;font:800 28px Montserrat}}
"""

class P:  # plan view: x right, z down (back wall at top)
    def __init__(s, x0, x1, z0, left=68, top=600, width=944):
        s.x0, s.z0, s.k, s.left, s.top = x0, z0, width / (x1 - x0), left, top
    def __call__(s, x, z): return (s.left + (x - s.x0) * s.k, s.top + (z - s.z0) * s.k)
    def r(s, x0, z0, x1, z1, **a):
        X0, Y0 = s(x0, z0); X1, Y1 = s(x1, z1)
        return el('rect', x=min(X0, X1), y=min(Y0, Y1), width=abs(X1 - X0), height=abs(Y1 - Y0), **a)
    def l(s, arr, **a): return el('polyline', points=' '.join(f'{a_:.1f},{b_:.1f}' for a_, b_ in (s(*p) for p in arr)), fill='none', **a)
    def c(s, x, z, rad, **a): X, Y = s(x, z); return el('circle', cx=X, cy=Y, r=rad * s.k, **a)

def el(tag, inner='', **a):
    at = ' '.join(f'{k.replace("_", "-")}="{v:.1f}"' if isinstance(v, float) else f'{k.replace("_", "-")}="{v}"' for k, v in a.items())
    return f'<{tag} {at}>{inner}</{tag}>'

DEFS = f"""<defs>
<pattern id="wallh" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="10" height="10" fill="rgba(255,255,255,.18)"/><line x1="0" y1="0" x2="0" y2="10" stroke="rgba(255,255,255,.7)" stroke-width="1.6"/></pattern>
<pattern id="anti" width="18" height="18" patternUnits="userSpaceOnUse"><rect width="18" height="18" fill="rgba(143,240,154,.10)"/><path d="M0 0H18V18" fill="none" stroke="rgba(143,240,154,.45)" stroke-width="1"/><circle cx="9" cy="9" r="1.2" fill="rgba(143,240,154,.6)"/></pattern>
<pattern id="porc" width="60" height="60" patternUnits="userSpaceOnUse"><path d="M0 0H60V60" fill="none" stroke="rgba(143,220,255,.18)" stroke-width="1"/></pattern>
<pattern id="wt" width="30" height="15" patternUnits="userSpaceOnUse"><rect width="30" height="15" fill="rgba(255,255,255,.06)"/><path d="M0 0H30M0 0V15" stroke="rgba(255,255,255,.45)" stroke-width="1"/></pattern>
<marker id="ar" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="{GR}"/></marker>
<clipPath id="fr"><rect x="37" y="37" width="1006" height="1276"/></clipPath>
</defs>"""

def svg(inner): return f'<svg id="dwg" viewBox="0 0 1080 1350">{DEFS}<g clip-path="url(#fr)">{inner}</g></svg>'

def callout(X, Y, text, lx, ly, anchor='start', col='#fff'):
    sg = -1 if anchor == 'end' else 1
    return (f'<circle cx="{X:.1f}" cy="{Y:.1f}" r="6" fill="{col}"/><circle cx="{X:.1f}" cy="{Y:.1f}" r="12" fill="none" stroke="{col}" stroke-width="1.2" opacity=".5"/>'
            f'<polyline points="{X:.1f},{Y:.1f} {lx:.1f},{ly:.1f} {lx + sg * 24:.1f},{ly:.1f}" fill="none" stroke="{col}" stroke-width="1.6"/>'
            f'<text x="{lx + sg * 32:.1f}" y="{ly + 8:.1f}" text-anchor="{anchor}" font-family="Inter" font-weight="600" font-size="25" fill="#fff">{text}</text>')

def plan(v, zones=True, link=False, service=False, detail=1.0):
    s = []
    SW = dict(stroke=LN, stroke_width=2)
    if zones:
        s.append(v.r(-6.85, -4.85, 2.6, 1.6, fill='rgba(143,220,255,.10)'))
        s.append(v.r(2.76, -4.85, 6.85, .95, fill='url(#anti)'))
    s.append(v.r(-6.85, -4.85, 2.6, 4.85, fill='url(#porc)'))
    # exterior walls with openings (hatched)
    def wallx(z0, z1, x0, x1, ops):
        xs = [x0] + [p for o in ops for p in o] + [x1]
        for i in range(0, len(xs), 2): s.append(v.r(xs[i], z0, xs[i + 1], z1, fill='url(#wallh)', **SW))
    def wallz(x0, x1, z0, z1, ops):
        zs = [z0] + [p for o in ops for p in o] + [z1]
        for i in range(0, len(zs), 2): s.append(v.r(x0, zs[i], x1, zs[i + 1], fill='url(#wallh)', **SW))
    front_ops = [(-5.8, -.6), (1.0, 2.6), (3.4, 6.2)]
    wallx(4.85, 5.15, -7.15, 7.15, front_ops)
    wallx(-5.15, -4.85, -7.15, 7.15, [(-5.0, -2.5), (2.0, 5.0)])
    wallz(-7.15, -6.85, -4.85, 4.85, [(-2.5, 2.5)])
    rops = [(-2.2, -.3), (.1, .85)] if service else [(-2.2, -.3)]
    wallz(6.85, 7.15, -4.85, 4.85, rops)
    # windows (glazing lines)
    for a, b in [(-5.8, -.6), (3.4, 6.2)]: s.append(v.l([(a, 5.0), (b, 5.0)], stroke=CY, stroke_width=2.5))
    for a, b in [(-5.0, -2.5), (2.0, 5.0)]: s.append(v.l([(a, -5.0), (b, -5.0)], stroke=CY, stroke_width=2.5))
    s.append(v.l([(-7.0, -2.5), (-7.0, 2.5)], stroke=CY, stroke_width=2.5)); s.append(v.l([(7.0, -2.2), (7.0, -.3)], stroke=CY, stroke_width=2.5))
    # front door swing
    s.append(v.l([(1.0, 4.85), (1.0, 3.25)], stroke=LN, stroke_width=2))
    X0, Y0 = v(1.0, 3.25); X1, Y1 = v(2.6, 4.85); r = 1.6 * v.k
    s.append(f'<path d="M{X0:.1f} {Y0:.1f} A{r:.1f} {r:.1f} 0 0 1 {X1:.1f} {Y1:.1f}" fill="none" stroke="{FAINT}" stroke-width="1.5" stroke-dasharray="6 5"/>')
    if service:
        s.append(v.l([(6.85, .85), (6.1, .85)], stroke=GR, stroke_width=2.5))
        X0, Y0 = v(6.1, .85); X1, Y1 = v(6.85, .1); r = .75 * v.k
        s.append(f'<path d="M{X0:.1f} {Y0:.1f} A{r:.1f} {r:.1f} 0 0 1 {X1:.1f} {Y1:.1f}" fill="none" stroke="{GR}" stroke-width="1.6" stroke-dasharray="6 5"/>')
    # partitions
    s.append(v.r(2.6, -4.85, 2.76, -1.3, fill='url(#wallh)', **SW)); s.append(v.r(2.6, -.2, 2.76, 1.11, fill='url(#wallh)', **SW))
    s.append(v.r(2.76, .95, 6.85, 1.11, fill='url(#wallh)', **SW))
    # sliding door between kitchens
    s.append(v.r(2.62, -1.25, 2.68, -.25, fill=GR if link else CY, stroke='none'))
    s.append(v.l([(2.72, -.6), (2.72, .3)], stroke=GR if link else CY, stroke_width=2.5, stroke_dasharray='5 3'))
    # show kitchen: back run + tall units + wall units dashed
    s.append(v.r(-2.3, -4.85, 1.0, -4.25, fill='rgba(255,255,255,.08)', **SW))
    s.append(v.r(1.0, -4.85, 2.45, -4.25, fill='rgba(255,255,255,.2)', **SW))
    for x in (1.48, 1.96): s.append(v.l([(x, -4.85), (x, -4.25)], stroke=LN, stroke_width=1.4))
    s.append(v.l([(1.0, -4.85), (2.45, -4.25)], stroke=FAINT, stroke_width=1.2)); s.append(v.l([(2.45, -4.85), (1.0, -4.25)], stroke=FAINT, stroke_width=1.2))
    s.append(v.r(-2.3, -4.85, 1.0, -4.5, fill='none', stroke=FAINT, stroke_width=1.4, stroke_dasharray='8 6'))
    s.append(v.r(-1.6, -4.75, -.7, -4.35, fill='none', **SW)); s.append(v.c(-1.15, -4.55, .12, fill='none', **SW))  # sink
    # island + hob + stools
    s.append(v.r(-2.0, -2.4, 1.6, -1.15, fill='rgba(255,255,255,.14)', stroke='#fff', stroke_width=2.5))
    s.append(v.r(-.6, -2.25, .2, -1.75, fill='none', **SW))
    for cx, cz in [(-.4, -2.1), (0.0, -2.1), (-.4, -1.9), (0.0, -1.9)]: s.append(v.c(cx + .0, cz, .09, fill='none', stroke=LN, stroke_width=1.4))
    for i in range(3): s.append(v.c(-1.2 + i * 1.0, -.75, .2, fill='none', **SW))
    # pendants (dashed circles)
    for i in range(3): s.append(v.c(-1.2 + i * 1.0, -1.8, .15, fill='none', stroke=FAINT, stroke_width=1.2, stroke_dasharray='4 4'))
    # dining
    s.append(v.r(-5.4, .4, -3.0, 1.5, fill='rgba(255,255,255,.08)', **SW))
    for k in range(6):
        x = -5.0 + (k % 3) * .8; z = -.05 if k < 3 else 1.95
        s.append(v.r(x - .22, z - .22, x + .22, z + .22, fill='none', stroke=LN, stroke_width=1.6))
    # sofa (living, front-left)
    s.append(v.r(-6.6, 2.6, -6.0, 4.6, fill='rgba(255,255,255,.08)', **SW)); s.append(v.r(-5.2, 3.0, -4.2, 4.2, fill='none', stroke=FAINT, stroke_width=1.4))
    # closed kitchen
    s.append(v.r(2.8, -4.85, 6.85, -4.25, fill='rgba(255,255,255,.08)', **SW))
    s.append(v.r(3.6, -4.75, 4.4, -4.35, fill='none', **SW)); s.append(v.c(4.0, -4.55, .12, fill='none', **SW))
    s.append(v.r(6.15, -3.9, 6.85, -2.7, fill='rgba(255,255,255,.12)', **SW))
    for cz in (-3.6, -3.0):
        for cx in (6.33, 6.65): s.append(v.c(cx, cz, .11, fill='none', stroke=LN, stroke_width=1.6))
    s.append(v.r(5.95, -4.05, 6.85, -2.55, fill='none', stroke=GR, stroke_width=1.8, stroke_dasharray='8 6'))  # hood outline
    s.append(v.r(4.0, -2.6, 5.6, -1.8, fill='none', **SW))  # prep table
    s.append(v.r(4.1, .3, 5.0, .95, fill='rgba(255,255,255,.2)', **SW)); s.append(v.r(5.0, .3, 5.95, .95, fill='rgba(255,255,255,.2)', **SW))
    s.append(v.l([(5.0, .3), (5.95, .95)], stroke=FAINT, stroke_width=1.2))
    return ''.join(s)

def band(inner, y0=540, y1=1095, x0=37, x1=1043):
    return f'<clipPath id="bd{y1}"><rect x="{x0}" y="{y0}" width="{x1 - x0}" height="{y1 - y0}"/></clipPath><g clip-path="url(#bd{y1})">{inner}</g>'

def zlabel(v, x, z, t, col):
    X, Y = v(x, z)
    return f'<text x="{X:.1f}" y="{Y:.1f}" text-anchor="middle" font-family="Montserrat" font-weight="800" font-size="30" fill="{col}">{t}</text>'

def tblock(a, b): return f'<div id="tb"><div><b>{a}</b>{b}</div><div><b>Palladian</b>Not to scale</div></div>'
def text(kick, h1, light, body=''):
    return f'<div id="txt"><div id="kick">{kick}</div><h1>{h1}<span>{light}</span></h1>' + (f'<div id="body">{body}</div>' if body else '') + '</div>'

pages = []; T = 5
# 1 cover
v = P(-7.4, 7.4, -5.4, left=140, top=580, width=800)
inner = plan(v) + zlabel(v, -4.6, -2.9, 'Kitchen 1', CY) + zlabel(v, 4.8, -.55, 'Kitchen 2', GR)
pages.append(('kitchen2d_01', page('<div id="frame"></div>' + svg(inner) + header(1, T) +
    text('Quick quiz', 'Why do so many villas', 'have two kitchens?', 'Guess before you swipe. The answer is in the plan.') +
    tblock('Ground floor plan', 'Villa kitchens') + footer(1, T, swipe=True), CSS, 'bp')))
# 2 show kitchen (zoomed plan)
v = P(-3.1, 3.1, -5.2, left=190, top=560, width=700)
inner = band(plan(v, zones=False))
def keyed(v, items, y0=1160):
    out = ''
    for i, ((x, z), t) in enumerate(items):
        X, Y = v(x, z)
        out += f'<circle cx="{X:.1f}" cy="{Y:.1f}" r="20" fill="{GR}"/><text x="{X:.1f}" y="{Y + 8:.1f}" text-anchor="middle" font-family="Montserrat" font-weight="800" font-size="22" fill="#062a4f">{i + 1}</text>'
        lx, ly = (68 if i % 2 == 0 else 560), (y0 if i < 2 else y0 + 70)
        out += f'<circle cx="{lx + 18}" cy="{ly}" r="18" fill="none" stroke="{GR}" stroke-width="2"/><text x="{lx + 18}" y="{ly + 7}" text-anchor="middle" font-family="Montserrat" font-weight="800" font-size="20" fill="{GR}">{i + 1}</text><text x="{lx + 50}" y="{ly + 8}" font-family="Inter" font-weight="600" font-size="24" fill="#fff">{t}</text>'
    return out
inner += keyed(v, [((1.25, -1.45), 'Quartz island'), ((-.2, -2.0), 'Induction hob'), ((1.72, -4.55), 'Tall units hide appliances'), ((-1.2, -.75), 'Breakfast stools')])
pages.append(('kitchen2d_02', page('<div id="frame"></div>' + svg(inner) + header(2, T) +
    text('Kitchen 1', 'The show', 'kitchen', 'Open to the living and dining area. Coffee, breakfast, light prep and serving guests. Built to look good every day.') +
    footer(2, T), CSS, 'bp')))
# 3 closed kitchen elevation (right wall seen from inside)
def elev():
    L0, TOP, K = 290, 560, 124  # px, px, px per m ; z from -4.85 (left) to .95 (right); y from 0 (floor) to 3.0 (ceiling)
    E = lambda z, y: (L0 + (z + 4.85) * K, TOP + (3.45 - y) * K)
    def R(z0, y0, z1, y1, **a):
        X0, Y0 = E(z0, y1); X1, Y1 = E(z1, y0); return el('rect', x=X0, y=Y0, width=X1 - X0, height=Y1 - Y0, **a)
    s = []
    s.append(R(-4.85, 0, .95, 3.0, fill='url(#wt)', stroke='#fff', stroke_width=2.4))  # tiled wall
    s.append(R(-4.95, 3.0, 1.05, 3.45, fill='url(#wallh)', stroke='#fff', stroke_width=2))  # slab above
    s.append(R(-4.95, -.3, 1.05, 0, fill='url(#anti)', stroke='#fff', stroke_width=2))  # floor
    s.append(R(-2.2, 1.0, -.3, 2.8, fill='rgba(143,220,255,.18)', stroke=CY, stroke_width=2.4))  # window
    X, Y = E(-1.25, 1.0); X2, Y2 = E(-1.25, 2.8); s.append(f'<line x1="{X}" y1="{Y}" x2="{X2}" y2="{Y2}" stroke="{CY}" stroke-width="1.6"/>')
    s.append(R(-4.85, 0, -4.25, .9, fill='rgba(255,255,255,.12)', stroke='#fff', stroke_width=2))  # back run end
    s.append(R(-3.9, 0, -2.7, .9, fill='rgba(255,255,255,.16)', stroke='#fff', stroke_width=2.4))  # range
    s.append(R(-3.75, .12, -2.85, .62, fill='none', stroke='#fff', stroke_width=1.6)); s.append(R(-3.65, .68, -2.95, .72, fill='#fff'))
    for i in range(4):
        X, Y = E(-3.7 + i * .3, .96); s.append(f'<path d="M{X - 12} {Y} q12 -14 24 0" fill="none" stroke="{GR}" stroke-width="2"/>')
    # hood + duct
    X0, Y0 = E(-4.05, 2.1); X1, _ = E(-2.55, 2.1); XA, YA = E(-3.55, 2.6); XB, _ = E(-3.05, 2.6)
    s.append(f'<path d="M{X0} {Y0} L{XA} {YA} L{XB} {YA} L{X1} {Y0} Z" fill="rgba(255,255,255,.14)" stroke="#fff" stroke-width="2.4"/>')
    s.append(R(-4.05, 2.0, -2.55, 2.1, fill='rgba(255,255,255,.2)', stroke='#fff', stroke_width=2))
    s.append(R(-3.5, 2.6, -3.1, 3.2, fill='rgba(255,255,255,.1)', stroke=GR, stroke_width=2.4, stroke_dasharray='8 5'))
    XC, YC = E(-3.3, 3.2); XD, YD = E(.6, 3.2)
    s.append(f'<polyline points="{XC},{YC} {XD},{YD}" fill="none" stroke="{GR}" stroke-width="5" stroke-dasharray="14 8" marker-end="url(#ar)"/>')
    XE, YE = E(1.05, 3.2); s.append(f'<text x="{XE - 30}" y="{YE + 34}" text-anchor="end" font-family="Inter" font-weight="600" font-size="22" fill="{GR}">To outside</text>')
    for i in range(3): s.append(f'<path d="M{XE - 20 + i * 8} {YE - 14} l10 0" stroke="#fff"/>')
    # dimension: full height tiles
    XL, YT = E(1.25, 3.0); _, YB = E(1.25, 0)
    s.append(f'<line x1="{XL}" y1="{YT}" x2="{XL}" y2="{YB}" stroke="{FAINT}" stroke-width="1.4"/><line x1="{XL - 8}" y1="{YT}" x2="{XL + 8}" y2="{YT}" stroke="#fff"/><line x1="{XL - 8}" y1="{YB}" x2="{XL + 8}" y2="{YB}" stroke="#fff"/>')
    pts = [(E(-3.75, 2.3), 'Ducted hood', 275, 760, 'end'), (E(-.1, 1.6), 'Full-height wall tiles', 1010, 1150, 'end'),
           (E(-.8, -.15), 'Anti-slip floor tiles', 1010, 1225, 'end'), (E(-3.8, .45), 'Range cooker', 275, 1000, 'end')]
    for (X, Y), t, lx, ly, an in pts: s.append(callout(X, Y, t, lx, ly, an))
    return ''.join(s)
pages.append(('kitchen2d_03', page('<div id="frame"></div>' + svg(elev()) + header(3, T) +
    text('Kitchen 2', 'The closed', 'kitchen', 'Behind a door: frying, grilling and big family meals. Smoke, heat and smells stay out of the living space.') +
    footer(3, T), CSS, 'bp')))
# 4 planning the link
v = P(-1.0, 7.6, -5.3, left=190, top=560, width=690)
inner = band(plan(v, zones=True, link=True, service=True), y1=1100)
X, Y = v(6.4, -3.3); X2, Y2 = v(7.5, -3.3)
inner += f'<polyline points="{X},{Y} {X2 + 40},{Y2}" stroke="{GR}" stroke-width="4" stroke-dasharray="12 7" fill="none" marker-end="url(#ar)"/>'
items = [((2.68, -.75), 'Door between the two kitchens'), ((4.0, -4.55), 'Drainage and gas planned early'), ((7.25, -3.3), 'Extract route to outside'), ((6.5, .48), 'Side door for deliveries and bins')]
for i, ((x, z), t) in enumerate(items):
    X, Y = v(x, z)
    inner += f'<circle cx="{X:.1f}" cy="{Y:.1f}" r="20" fill="{GR}"/><text x="{X:.1f}" y="{Y + 8:.1f}" text-anchor="middle" font-family="Montserrat" font-weight="800" font-size="22" fill="#062a4f">{i + 1}</text>'
    lx, ly = (68 if i % 2 == 0 else 560), (1160 if i < 2 else 1230)
    inner += f'<circle cx="{lx + 18}" cy="{ly}" r="18" fill="none" stroke="{GR}" stroke-width="2"/><text x="{lx + 18}" y="{ly + 7}" text-anchor="middle" font-family="Montserrat" font-weight="800" font-size="20" fill="{GR}">{i + 1}</text><text x="{lx + 50}" y="{ly + 8}" font-family="Inter" font-weight="600" font-size="24" fill="#fff">{t}</text>'
pages.append(('kitchen2d_04', page('<div id="frame"></div>' + svg(inner) + header(4, T) +
    text('Planning both', 'Get the link', 'right', 'Put the closed kitchen right next to the show kitchen, with a door between them. Plan drainage, gas, power and the extract route at design stage.') +
    footer(4, T), CSS, 'bp')))
# 5 answer + prompt
v = P(-7.4, 7.4, -5.4, left=180, top=640, width=720)
inner = plan(v) + zlabel(v, -4.6, -2.9, 'To show', CY) + zlabel(v, 4.8, -.55, 'To cook', GR)
pages.append(('kitchen2d_05', page('<div id="frame"></div>' + svg(inner) + header(5, T) +
    text('Did you guess right?', 'One kitchen to show,', 'one to cook') +
    '<div style="position:absolute;left:68px;top:420px;font:400 29px/1.45 Inter;color:rgba(255,255,255,.88)">Tell us what you guessed in the comments.</div>' +
    '<div style="position:absolute;left:68px;top:500px" class="cta">Follow @palladianuae</div>' + footer(5, T), CSS, 'bp')))
run(pages, '/home/claude/g2d/out')
