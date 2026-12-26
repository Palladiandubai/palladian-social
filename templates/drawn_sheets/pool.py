# Pool post 2D: Architect's sheet theme (light paper, fine linework, section drawings)
import sys, math
sys.path.insert(0, '/home/claude/g2d')
from common import page, header, footer, run

INK = '#1f2a33'; GREY = '#8a9196'; LG = '#c9c4bb'; BLUE = '#0078BF'; GREEN = '#26BC33'; WATER = '#d3ebf5'; WATER2 = '#a8d6ea'
CSS = f"""
body.sheet{{background:#f4f1ec;color:{INK}}}
body.sheet:before{{content:"";position:absolute;inset:0;background-image:radial-gradient(rgba(0,0,0,.035) 1px,transparent 1.2px);background-size:7px 7px;opacity:.6}}
#frame{{position:absolute;left:36px;top:36px;right:36px;bottom:36px;border:1.5px solid rgba(31,42,51,.18)}}
#hdr{{position:absolute;top:64px;left:68px;display:flex;align-items:center;gap:16px}}
.tile{{width:70px;height:70px;background:#fff;border-radius:15px;padding:7px;box-shadow:0 6px 18px rgba(31,42,51,.12),0 0 0 1px rgba(31,42,51,.06)}}.tile img{{width:100%;height:100%;display:block}}
.wm{{font:800 29px/1 Montserrat;color:{INK}}}.wm small{{display:block;font:500 17px Inter;color:#5d666c;margin-top:6px}}
#cnt{{position:absolute;top:84px;right:68px;font:500 25px Inter;color:#5d666c}}#cnt b{{color:{INK};font-weight:800}}
#txt{{position:absolute;left:68px;right:68px;top:186px}}
#kick{{font:600 28px Inter;color:#1d8f2a;margin-bottom:14px;display:flex;align-items:center;gap:14px}}
#kick:before{{content:"";width:38px;height:3px;background:linear-gradient(90deg,{BLUE},{GREEN});border-radius:2px}}
h1{{font:800 76px/1.02 Montserrat;letter-spacing:-1.8px;color:{INK}}}
h1 span{{display:block;font-weight:300;letter-spacing:-1.2px;color:{BLUE}}}
#body{{font:400 29px/1.45 Inter;color:#424b52;margin-top:20px;max-width:900px}}
#dwg{{position:absolute;left:0;top:0;width:1080px;height:1350px}}
#tb{{position:absolute;right:68px;bottom:96px;border:1.5px solid rgba(31,42,51,.55);display:grid;grid-template-columns:auto auto;font:500 17px Inter;color:#3b444b;background:rgba(244,241,236,.85)}}
#tb div{{padding:8px 14px;border-right:1.5px solid rgba(31,42,51,.35)}}#tb div:last-child{{border-right:0}}#tb b{{display:block;font:700 19px Inter;color:{INK}}}
#dots{{position:absolute;left:68px;bottom:62px;display:flex;gap:8px}}#dots i{{width:34px;height:5px;border-radius:4px;background:rgba(31,42,51,.18)}}#dots i.on{{background:{INK}}}
#hand{{position:absolute;right:68px;bottom:52px;font:600 23px Inter;color:#4a535a}}
#swipe{{position:absolute;right:68px;bottom:46px;display:flex;align-items:center;gap:14px;font:700 26px Inter;color:{INK}}}
#swipe i{{display:block;width:70px;height:2px;background:{INK};position:relative}}#swipe i:after{{content:"";position:absolute;right:-2px;top:-7px;width:14px;height:14px;border-right:2.5px solid {INK};border-top:2.5px solid {INK};transform:rotate(45deg)}}
.cta{{display:inline-flex;align-items:center;gap:14px;margin-top:26px;background:{INK};color:#fff;border-radius:100px;padding:18px 32px;font:800 28px Montserrat}}
"""

class View:
    def __init__(s, x0, x1, y1, left=68, top=560, width=944):
        s.x0, s.y1, s.k, s.left, s.top = x0, y1, width / (x1 - x0), left, top
    def __call__(s, x, y): return (s.left + (x - s.x0) * s.k, s.top + (s.y1 - y) * s.k)
    def pts(s, arr): return ' '.join(f'{a:.1f},{b:.1f}' for a, b in (s(x, y) for x, y in arr))
    def rect(s, x0, y0, x1, y1, **a):
        X0, Y0 = s(x0, y1); X1, Y1 = s(x1, y0); return el('rect', x=X0, y=Y0, width=X1 - X0, height=Y1 - Y0, **a)
    def poly(s, arr, **a): return el('polygon', points=s.pts(arr), **a)
    def line(s, arr, **a): return el('polyline', points=s.pts(arr), fill='none', **a)

def el(tag, inner='', **a):
    at = ' '.join(f'{k.replace("_", "-")}="{v:.1f}"' if isinstance(v, float) else f'{k.replace("_", "-")}="{v}"' for k, v in a.items())
    return f'<{tag} {at}>{inner}</{tag}>'

DEFS = f"""<defs>
<pattern id="soil" width="22" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="22" height="22" fill="#e9e1d2"/><line x1="0" y1="0" x2="0" y2="22" stroke="#b9a98d" stroke-width="1.4"/><line x1="11" y1="4" x2="11" y2="12" stroke="#b9a98d" stroke-width="1.2"/></pattern>
<pattern id="conc" width="26" height="26" patternUnits="userSpaceOnUse"><rect width="26" height="26" fill="#dedad3"/><circle cx="5" cy="6" r="1.3" fill="#9aa0a4"/><circle cx="17" cy="15" r="1" fill="#9aa0a4"/><path d="M10 20 l3 -4 l2 4z" fill="none" stroke="#9aa0a4" stroke-width="1"/><circle cx="21" cy="4" r=".9" fill="#9aa0a4"/></pattern>
<pattern id="grav" width="16" height="12" patternUnits="userSpaceOnUse"><rect width="16" height="12" fill="#e4e0d8"/><ellipse cx="4" cy="4" rx="3" ry="2.2" fill="none" stroke="#8f9498" stroke-width="1"/><ellipse cx="12" cy="9" rx="2.6" ry="2" fill="none" stroke="#8f9498" stroke-width="1"/></pattern>
<linearGradient id="wat" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfe9f4"/><stop offset="1" stop-color="#9fd0e6"/></linearGradient>
<linearGradient id="fadeX" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".08" stop-color="#fff"/><stop offset=".92" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
<linearGradient id="fadeY" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".78" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
<mask id="soilmask"><rect width="1080" height="1350" fill="url(#fadeX)"/></mask>
<marker id="arr" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="{GREEN}"/></marker>
<marker id="arrB" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="{BLUE}"/></marker>
</defs>"""

def callout(v, x, y, text, lx, ly, anchor=None):
    X, Y = v(x, y) if v else (x, y)
    anchor = anchor or ('end' if lx < X else 'start')
    sg = -1 if anchor == 'end' else 1
    return (f'<circle cx="{X:.1f}" cy="{Y:.1f}" r="5.5" fill="{INK}"/><circle cx="{X:.1f}" cy="{Y:.1f}" r="11" fill="none" stroke="{INK}" stroke-width="1.2" opacity=".35"/>'
            f'<polyline points="{X:.1f},{Y:.1f} {lx:.1f},{ly:.1f} {lx + sg * 24:.1f},{ly:.1f}" fill="none" stroke="{INK}" stroke-width="1.6"/>'
            f'<text x="{lx + sg * 32:.1f}" y="{ly + 8:.1f}" text-anchor="{anchor}" font-family="Inter" font-weight="600" font-size="25" fill="{INK}">{text}</text>')

# ---------------- pool section geometry (metres) ----------------
PX0, PX1, FL, WL = 3.5, 12.5, -1.5, -0.14
CI0, CI1, CFL = 3.4, 12.6, -1.6
CO0, CO1, CFO = 3.1, 12.9, -1.9
PR = (13.4, 16.4, -2.7)

def section(v, overflow=False, flows=False, rebar=False, above=True, soil_y=-3.0, xr=(-0.6, 17.4)):
    s = []
    # soil
    s.append(f'<g mask="url(#soilmask)">' + v.rect(xr[0], soil_y, xr[1], 0, fill='url(#soil)') + '</g>')
    X0, Y0 = v(xr[0], soil_y); X1, _ = v(xr[1], soil_y)
    s.append(f'<rect x="{X0:.1f}" y="{Y0 - 40:.1f}" width="{X1 - X0:.1f}" height="44" fill="url(#fadeB)"/>')
    # gravel + blinding
    s.append(v.rect(CO0 - .15, CFO - .25, CO1 + .15, CFO - .08, fill='url(#grav)', stroke=GREY, stroke_width=1))
    s.append(v.rect(CO0 - .1, CFO - .08, CO1 + .1, CFO, fill='#cfcac2', stroke=GREY, stroke_width=1))
    # cavity paper
    s.append(v.rect(CO0, CFO, CO1, 0, fill='#f4f1ec'))
    # water
    wl = -.0 if overflow else WL
    s.append(v.rect(PX0, FL, PX1, wl, fill='url(#wat)'))
    for i in range(3):
        yy = wl - .12 - i * .1; s.append(v.line([(PX0 + 1.2 + i * 2.1, yy), (PX0 + 2.0 + i * 2.1, yy)], stroke='#7fbfdc', stroke_width=2))
    # concrete shell
    shell = [(CO0, 0), (CO0, CFO), (CO1, CFO), (CO1, 0), (CI1, 0), (CI1, CFL), (CI0, CFL), (CI0, 0)]
    if overflow: shell = [(CO0, 0), (CO0, CFO), (CO1, CFO), (CO1, -.32), (CI1, -.32), (CI1, CFL), (CI0, CFL), (CI0, 0)]
    s.append(v.poly(shell, fill='url(#conc)', stroke=INK, stroke_width=2.4))
    if rebar:
        s.append(v.line([(CO0 + .07, -.1), (CO0 + .07, CFO + .07), (CO1 - .07, CFO + .07), (CO1 - .07, -.1)], stroke='#6b4f3a', stroke_width=1.6, stroke_dasharray='9 5'))
        s.append(v.line([(CI0 - .07, -.1), (CI0 - .07, CFL - .07), (CI1 + .07, CFL - .07), (CI1 + .07, -.1)], stroke='#6b4f3a', stroke_width=1.6, stroke_dasharray='9 5'))
        for x in [3.6 + i * .5 for i in range(19)]:
            for y in (CFO + .07, CFL - .07):
                X, Y = v(x, y); s.append(f'<circle cx="{X:.1f}" cy="{Y:.1f}" r="2.6" fill="#6b4f3a"/>')
    # waterproofing + tiles
    top = -.3 if overflow else -.04
    s.append(v.line([(CI0 + .02, top), (CI0 + .02, CFL + .02), (CI1 - .02, CFL + .02), (CI1 - .02, top)], stroke=BLUE, stroke_width=4))
    s.append(v.line([(PX0 - .01, top), (PX0 - .01, FL - .01), (PX1 + .01, FL - .01), (PX1 + .01, top)], stroke='#2f8fb6', stroke_width=3, stroke_dasharray='7 3'))
    # coping / overflow channel
    if overflow:
        s.append(v.rect(CI1, -.32, CO1 + .25, -.06, fill='#f4f1ec', stroke=INK, stroke_width=1.6))
        s.append(v.rect(CI1 - .02, -.02, CO1 + .25, .03, fill='#fff', stroke=INK, stroke_width=1.6, stroke_dasharray='5 3'))
        s.append(v.rect(CO0 - .1, 0, CI0 + .15, .06, fill='#efe9df', stroke=INK, stroke_width=1.6))
    else:
        for a, b in ((CO0 - .1, CI0 + .12), (CI1 - .12, CO1 + .1)):
            s.append(v.rect(a, 0, b, .07, fill='#efe9df', stroke=INK, stroke_width=1.6))
        # skimmer on left end wall
        s.append(v.rect(CO0 - .55, -.5, CI0, -.04, fill='#f4f1ec', stroke=INK, stroke_width=1.8))
        s.append(v.rect(CO0 - .5, -.04, CO0 + .1, .04, fill='#fff', stroke=INK, stroke_width=1.4))
        s.append(v.rect(CI0 - .01, -.3, CI0 + .03, -.1, fill=INK))
    # main drain + returns
    s.append(v.rect(7.8, CFL - .04, 8.2, FL, fill=INK))
    for x in (CI0, CI1):
        X, Y = v(x + (.05 if x == CI0 else -.05), -.65); s.append(f'<circle cx="{X:.1f}" cy="{Y:.1f}" r="5" fill="#fff" stroke="{INK}" stroke-width="2"/>')
    # pipes
    suc = '#56656e'; py = CFO - .45
    s.append(v.line([(8, CFL - .04), (8, py), (PR[0] + .2, py), (PR[0] + .2, -2.15)], stroke=suc, stroke_width=4))
    if not overflow: s.append(v.line([(CO0 - .3, -.5), (CO0 - .3, py + .05), (8, py + .05)], stroke=suc, stroke_width=4, stroke_dasharray='1 0'))
    s.append(v.line([(PR[0] + .2, -.9), (CO1 + .05, -.9), (CO1 + .05, -.65), (CI1, -.65)], stroke=BLUE, stroke_width=4))
    s.append(v.line([(CO0 - .45, -.9), (CO0, -.9), (CO0, -.65), (CI0, -.65)], stroke=BLUE, stroke_width=0))
    if overflow:  # balance tank on the right, under the channel
        s.append(v.line([(CO1 + .1, -.32), (CO1 + .1, -.55)], stroke=suc, stroke_width=4))
    # plant room
    x0, x1, yb = PR
    s.append(v.poly([(x0, 0), (x0, yb), (x1, yb), (x1, 0), (x1 - .2, 0), (x1 - .2, yb + .2), (x0 + .2, yb + .2), (x0 + .2, 0)], fill='url(#conc)', stroke=INK, stroke_width=2.4))
    s.append(v.rect(x0 + .2, yb + .2, x1 - .2, -.2, fill='#fbfaf7'))
    s.append(v.rect(x0 - .05, -.2, x1 + .05, .02, fill='url(#conc)', stroke=INK, stroke_width=2))
    s.append(v.rect(x0 + .35, -.2, x0 + 1.35, .05, fill='#fff', stroke=INK, stroke_width=1.6))  # hatch
    # filter
    fx0, fx1 = 13.85, 14.65; fy0 = yb + .2
    X0, Y0 = v(fx0, -1.05); X1, Y1 = v(fx1, fy0 + .15)
    s.append(f'<rect x="{X0:.1f}" y="{Y0:.1f}" width="{X1 - X0:.1f}" height="{Y1 - Y0:.1f}" rx="{(X1 - X0) / 2.2:.1f}" fill="#e8f1f7" stroke="{INK}" stroke-width="2"/>')
    s.append(v.rect(14.05, fy0, 14.45, fy0 + .15, fill=INK))
    s.append(v.line([(fx0 + .08, -1.6), (fx1 - .08, -1.6)], stroke=GREY, stroke_width=1.4, stroke_dasharray='4 4'))
    s.append(v.rect(14.15, -1.05, 14.35, -.85, fill='#fff', stroke=INK, stroke_width=1.6))
    # pump
    s.append(v.rect(15.0, fy0, 16.0, fy0 + .08, fill=INK))
    X, Y = v(15.3, fy0 + .32); r = .25 * v.k
    s.append(f'<circle cx="{X:.1f}" cy="{Y:.1f}" r="{r:.1f}" fill="#e8f1f7" stroke="{INK}" stroke-width="2"/>')
    s.append(v.rect(15.5, fy0 + .12, 16.0, fy0 + .52, fill='#d8dcdf', stroke=INK, stroke_width=2))
    for i in range(4): s.append(v.line([(15.6 + i * .1, fy0 + .16), (15.6 + i * .1, fy0 + .48)], stroke=GREY, stroke_width=1.2))
    # plant pipework
    s.append(v.line([(PR[0] + .2, -2.15), (15.05, -2.15)], stroke=suc, stroke_width=4))
    s.append(v.line([(15.3, fy0 + .57), (15.3, -.7), (14.25, -.7), (14.25, -.85)], stroke=suc, stroke_width=4))
    s.append(v.line([(14.25, -1.05), (14.25, -1.0)], stroke=BLUE, stroke_width=4))
    s.append(v.line([(14.65, -1.3), (14.85, -1.3), (14.85, -.9), (PR[0] + .2, -.9)], stroke=BLUE, stroke_width=4))
    # ground + deck line
    for a, b in ((xr[0], CO0 - .1), (CO1 + (.25 if overflow else .1), x0 - .05), (x1 + .05, xr[1])):
        s.append(v.line([(a, 0), (b, 0)], stroke=INK, stroke_width=3))
    if above and xr[0] < 5:
        # loungers, umbrella, palm, chiller (light line art)
        for i in range(2):
            bx = 5.2 + i * 1.6
            s.append(v.line([(bx, .32), (bx + 1.3, .32), (bx + 1.3, .05), ], stroke=INK, stroke_width=1.8))
            s.append(v.line([(bx, .05), (bx, .32), (bx - .35, .8)], stroke=INK, stroke_width=1.8))
        s.append(v.line([(9.8, 0), (9.8, 2.3)], stroke=INK, stroke_width=1.8))
        s.append(v.poly([(8.6, 2.05), (9.8, 2.5), (11.0, 2.05)], fill='#ebe5da', stroke=INK, stroke_width=1.8))
        # palm
        pts = [(1.2 + .05 * math.sin(t / 3), t * .45) for t in range(0, 12)]
        s.append(v.line(pts, stroke=INK, stroke_width=3))
        tx, ty = pts[-1]
        for a in range(0, 360, 40):
            r = math.radians(a); fr = [(tx + math.cos(r) * k * .9, ty + math.sin(r) * k * .6 - k * k * .25) for k in (0, .5, 1, 1.4)]
            s.append(v.line(fr, stroke='#3c7a3c', stroke_width=2.4))
    if above:
        # chiller
        s.append(v.rect(15.0, 0, 16.3, .85, fill='#fff', stroke=INK, stroke_width=1.8))
        for i in range(5): s.append(v.line([(15.15, .15 + i * .14), (16.15, .15 + i * .14)], stroke=GREY, stroke_width=1.2))
    if flows:
        A = dict(stroke=GREEN, stroke_width=4, marker_end='url(#arr)')
        s.append(v.line([(8, -1.42), (8, -.95)], stroke=GREEN, stroke_width=0))
        s.append(v.line([(9.0, py + .18), (11.0, py + .18)], **A))
        s.append(v.line([(13.3, py + .3), (13.3, -2.25)], **A))
        s.append(v.line([(4.2, py + .18), (6.2, py + .18)], **A))
        s.append(v.line([(CO0 - .15, -.6), (CO0 - .15, -1.4)], **A))
        B = dict(stroke=BLUE, stroke_width=4, marker_end='url(#arrB)')
        s.append(v.line([(13.2, -.75), (13.0, -.75)], **B))
        s.append(v.line([(12.2, -.62), (11.2, -.62)], **B))
    return ''.join(s)

def svg(inner):
    fadeB = '<linearGradient id="fadeB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f1ec" stop-opacity="0"/><stop offset="1" stop-color="#f4f1ec"/></linearGradient>'
    return f'<svg id="dwg" viewBox="0 0 1080 1350">{DEFS.replace("</defs>", fadeB + '<clipPath id="fr"><rect x="37" y="37" width="1006" height="1276"/></clipPath></defs>')}<g clip-path="url(#fr)">{inner}</g></svg>'

def tblock(a, b):
    return f'<div id="tb"><div><b>{a}</b>{b}</div><div><b>Palladian</b>Not to scale</div></div>'

def text(kick, h1, light, body):
    return f'<div id="txt"><div id="kick">{kick}</div><h1>{h1}<span>{light}</span></h1><div id="body">{body}</div></div>'

def lab(v, items):
    return ''.join(callout(v, *it) for it in items)

def edge_detail(left, top, ovf):
    W, H = 440, 430; s = [f'<clipPath id="ed{left}"><rect x="{left}" y="{top}" width="{W}" height="{H}"/></clipPath><g clip-path="url(#ed{left})">']
    s.append(f'<rect x="{left}" y="{top}" width="{W}" height="{H}" fill="#f8f6f1"/>')
    g = top + 150  # deck level px
    # soil right
    s.append(f'<rect x="{left + 250}" y="{g}" width="{W}" height="{H}" fill="url(#soil)"/>')
    # wall
    wx = left + 190
    if ovf:
        s.append(f'<rect x="{left}" y="{g + 4}" width="{wx - left}" height="{H}" fill="url(#wat)"/>')
        s.append(f'<path d="M{wx} {g + 60} V{top + H} H{wx + 60} V{g + 90} H{wx + 140} V{g + 4} H{wx + 60} V{g + 60} Z" fill="url(#conc)" stroke="{INK}" stroke-width="2.4"/>')
        # channel
        s.append(f'<rect x="{wx}" y="{g + 4}" width="60" height="56" fill="url(#wat)" stroke="{INK}" stroke-width="1.6"/>')
        s.append(f'<rect x="{wx - 4}" y="{g - 6}" width="68" height="10" fill="#fff" stroke="{INK}" stroke-width="1.6"/>')
        for i in range(6): s.append(f'<line x1="{wx + 4 + i * 10}" y1="{g - 6}" x2="{wx + 4 + i * 10}" y2="{g + 4}" stroke="{INK}" stroke-width="1.4"/>')
        s.append(f'<rect x="{wx + 140}" y="{g - 10}" width="{W}" height="14" fill="#efe9df" stroke="{INK}" stroke-width="1.6"/>')
        s.append(f'<polyline points="{wx + 30},{g + 60} {wx + 30},{g + 90}" stroke="#56656e" stroke-width="5" fill="none"/>')
        s.append(f'<polyline points="{wx + 30},{g + 90} {wx + 30},{top + H}" stroke="#56656e" stroke-width="5" fill="none" stroke-dasharray="1 0"/>')
        s.append(f'<polyline points="{wx - 30},{g + 30} {wx + 20},{g + 30}" stroke="{GREEN}" stroke-width="4" fill="none" marker-end="url(#arr)"/>')
        s.append(f'<polyline points="{wx + 30},{g + 120} {wx + 30},{g + 200}" stroke="{GREEN}" stroke-width="4" fill="none" marker-end="url(#arr)" opacity="0"/>')
        s.append(f'<path d="M{wx} {g + 4} V{top + H}" stroke="{BLUE}" stroke-width="4"/>')
    else:
        s.append(f'<rect x="{left}" y="{g + 34}" width="{wx - left}" height="{H}" fill="url(#wat)"/>')
        for i in range(3): s.append(f'<line x1="{left + 30 + i * 50}" y1="{g + 50 + i * 26}" x2="{left + 60 + i * 50}" y2="{g + 50 + i * 26}" stroke="#7fbfdc" stroke-width="2.5"/>')
        s.append(f'<rect x="{wx}" y="{g}" width="60" height="{H}" fill="url(#conc)" stroke="{INK}" stroke-width="2.4"/>')
        # skimmer box
        s.append(f'<rect x="{wx + 60}" y="{g + 4}" width="80" height="90" fill="#fbfaf7" stroke="{INK}" stroke-width="2"/>')
        s.append(f'<rect x="{wx}" y="{g + 26}" width="60" height="26" fill="#fbfaf7" stroke="{INK}" stroke-width="1.6"/>')
        s.append(f'<rect x="{wx + 56}" y="{g - 10}" width="90" height="12" fill="#fff" stroke="{INK}" stroke-width="1.6"/>')
        s.append(f'<rect x="{wx - 20}" y="{g - 12}" width="78" height="14" fill="#efe9df" stroke="{INK}" stroke-width="1.6"/>')
        s.append(f'<rect x="{wx + 146}" y="{g - 10}" width="{W}" height="14" fill="#efe9df" stroke="{INK}" stroke-width="1.6"/>')
        s.append(f'<polyline points="{wx + 100},{g + 94} {wx + 100},{top + H}" stroke="#56656e" stroke-width="5" fill="none"/>')
        s.append(f'<polyline points="{wx - 40},{g + 38} {wx + 85},{g + 38}" stroke="{GREEN}" stroke-width="4" fill="none" marker-end="url(#arr)"/>')
        s.append(f'<path d="M{wx} {g + 52} V{top + H}" stroke="{BLUE}" stroke-width="4"/><path d="M{wx} {g} V{g + 26}" stroke="{BLUE}" stroke-width="4"/>')
        # water level symbol
        s.append(f'<path d="M{left + 60} {g + 20} l10 12 l10 -12 z" fill="none" stroke="{INK}" stroke-width="1.6"/><line x1="{left + 40}" y1="{g + 34}" x2="{left + 110}" y2="{g + 34}" stroke="{INK}" stroke-width="1.6"/>')
    s.append('</g>')
    s.append(f'<rect x="{left}" y="{top}" width="{W}" height="{H}" fill="none" stroke="{INK}" stroke-width="1.6"/>')
    return ''.join(s)

def layers():
    cx, cy, R = 610, 900, 290
    s = [f'<clipPath id="cc"><circle cx="{cx}" cy="{cy}" r="{R}"/></clipPath><g clip-path="url(#cc)">']
    s.append(f'<rect x="{cx - R}" y="{cy - R}" width="{2 * R}" height="{2 * R}" fill="#f8f6f1"/>')
    xw, yf = cx - 150, cy + 140
    s.append(f'<rect x="{cx - R}" y="{cy - R}" width="{xw - (cx - R)}" height="{2 * R}" fill="url(#conc)"/>')
    s.append(f'<rect x="{cx - R}" y="{yf}" width="{2 * R}" height="{R}" fill="url(#conc)"/>')
    bands = [(22, BLUE), (16, '#d9d6cf'), (20, '#6fb9d8')]
    o = 0
    for w, c in bands:
        s.append(f'<rect x="{xw + o}" y="{cy - R}" width="{w}" height="{yf - o - (cy - R)}" fill="{c}"/>')
        s.append(f'<rect x="{xw + o}" y="{yf - o - w}" width="{cx + R - xw - o}" height="{w}" fill="{c}"/>')
        o += w
    for i in range(30):
        y = cy - R + i * 26; s.append(f'<line x1="{xw + 38}" y1="{y}" x2="{xw + 58}" y2="{y}" stroke="#fff" stroke-width="2"/>')
        x = xw + 58 + i * 26; s.append(f'<line x1="{x}" y1="{yf - 58}" x2="{x}" y2="{yf - 38}" stroke="#fff" stroke-width="2"/>')
    s.append(f'<rect x="{xw + o}" y="{cy - R}" width="{2 * R}" height="{yf - o - (cy - R)}" fill="url(#wat)"/>')
    for i in range(4): s.append(f'<line x1="{xw + 120 + i * 70}" y1="{cy - 140 + i * 50}" x2="{xw + 170 + i * 70}" y2="{cy - 140 + i * 50}" stroke="#7fbfdc" stroke-width="2.5"/>')
    s.append(f'<path d="M{xw} {cy - R} V{yf} H{cx + R}" fill="none" stroke="{INK}" stroke-width="2.4"/>')
    s.append('</g>')
    s.append(f'<circle cx="{cx}" cy="{cy}" r="{R}" fill="none" stroke="{INK}" stroke-width="2.4"/>')
    s.append(f'<circle cx="{cx}" cy="{cy}" r="{R + 12}" fill="none" stroke="{INK}" stroke-width="1" opacity=".35"/>')
    s.append(callout(None, xw + 11, cy - 200, 'Waterproofing', 300, cy - 230, 'end'))
    s.append(callout(None, xw + 30, cy - 90, 'Tile adhesive', 300, cy - 110, 'end'))
    s.append(callout(None, xw - 70, cy + 40, 'Concrete', 300, cy + 40, 'end'))
    s.append(callout(None, xw + 200, yf - 48, 'Mosaic tiles', 300, cy + 250, 'end'))
    s.append(f'<text x="{cx + R - 10}" y="{cy - R + 6}" text-anchor="end" font-family="Inter" font-weight="700" font-size="22" fill="{INK}">Detail 1</text>')
    return ''.join(s)

pages = []
T = 6
# 1 cover
v = View(0.2, 17.0, 3.2, top=760)
inner = section(v, soil_y=-4.6, xr=(-0.4, 17.6))
for x in (0.6, 16.6):
    X, Y = v(x, 1.9); s1 = f'<circle cx="{X}" cy="{Y}" r="22" fill="#fff" stroke="{INK}" stroke-width="2"/><text x="{X}" y="{Y + 8}" text-anchor="middle" font-family="Montserrat" font-weight="800" font-size="22" fill="{INK}">A</text>'
    inner += s1
pages.append(('pool2d_01', page('<div id="frame"></div>' + svg(inner) + header(1, T) +
    text('A villa pool, cut open', "What's hiding", 'under your pool?', 'Most of what makes a pool work sits under the water and the deck. Swipe through the section.').replace('<h1>', '<h1 style="font-size:96px">') +
    tblock('Section A–A', 'Villa pool') + footer(1, T, swipe=True), CSS, 'sheet')))
# 2 structure
v = View(1.0, 8.6, 0.6, top=600)
inner = section(v, rebar=True, above=False, xr=(0.6, 9.4), soil_y=-3.2)
inner += lab(v, [(CO0 + .15, -1.0, 'Concrete shell', 90, 1110, 'start'), (4.8, CFL - .07, 'Steel reinforcement', 400, 1110, 'start'),
                 (6.4, CFO - .04, 'Blinding concrete', 760, 1110, 'start'), (5.4, CFO - .17, 'Compacted base', 560, 1200, 'start')])
pages.append(('pool2d_02', page('<div id="frame"></div>' + svg(inner) + header(2, T) +
    text('1. The structure', 'A reinforced', 'concrete shell', 'Floor and walls work as one reinforced concrete box, cast on blinding over a compacted base. The shell holds the water. Everything else is a finish.') +
    footer(2, T), CSS, 'sheet')))
# 3 layers
pages.append(('pool2d_03', page('<div id="frame"></div>' + svg(layers()) + header(3, T) +
    text('2. The layers', 'Waterproofing goes', 'on before the tiles', "Tiles and grout don't stop water. A waterproofing layer seals the concrete first, then the adhesive, then the mosaic.") +
    footer(3, T), CSS, 'sheet')))
# 4 water loop
v = View(1.8, 16.9, 0.7, top=690)
inner = section(v, flows=True, above=False, xr=(1.4, 17.4), soil_y=-3.4)
inner += lab(v, [(CO0 - .25, -.3, 'Skimmer', 100, 1120, 'start'), (8, FL, 'Main drain', 400, 1120, 'start'), (CI1 - .05, -.65, 'Return jet', 620, 1120, 'start'), (14.25, -1.6, 'Filter', 860, 1120, 'start')])
pages.append(('pool2d_04', page('<div id="frame"></div>' + svg(inner) + header(4, T) +
    text('3. The water loop', 'Out, filtered,', 'and back in', 'The skimmer pulls water off the surface and the main drain draws from the floor. After the filter, return jets push clean water back in.') +
    f'<div style="position:absolute;left:68px;top:620px;display:flex;gap:28px;font:600 22px Inter;color:#424b52"><span style="display:flex;align-items:center;gap:10px"><i style="width:34px;height:4px;background:{GREEN}"></i>To the filter</span><span style="display:flex;align-items:center;gap:10px"><i style="width:34px;height:4px;background:{BLUE}"></i>Clean water back</span></div>' +
    footer(4, T), CSS, 'sheet')))
# 5 plant room
v = View(11.0, 17.4, 1.2, top=600, width=944)
inner = section(v, above=True, xr=(10.6, 17.8), soil_y=-3.0)
inner += lab(v, [(14.25, -1.6, 'Sand filter', 330, 1240, 'end'), (15.3, PR[2] + .52, 'Pump', 700, 1240, 'start'), (15.65, .85, 'Pool chiller', 700, 640, 'end'), (13.85, .05, 'Access hatch', 380, 640, 'end')])
pages.append(('pool2d_05', page('<div id="frame"></div>' + svg(inner) + header(5, T) +
    text('4. The plant room', "The pool's", 'engine room', 'A pump pushes the water through a filter and back to the pool. Many UAE pools also add a chiller for summer. Plan space and access for servicing.') +
    footer(5, T), CSS, 'sheet')))
# 6 skimmer vs overflow
inner = edge_detail(68, 640, False) + edge_detail(572, 640, True)
inner += f'<text x="68" y="616" font-family="Montserrat" font-weight="800" font-size="34" fill="{INK}">Skimmer</text><text x="572" y="616" font-family="Montserrat" font-weight="800" font-size="34" fill="{INK}">Overflow</text>'
inner += f'<text x="68" y="1110" font-family="Inter" font-weight="500" font-size="24" fill="#424b52">Water sits just below the edge</text><text x="572" y="1110" font-family="Inter" font-weight="500" font-size="24" fill="#424b52">Water level with the edge</text>'
pages.append(('pool2d_06', page('<div id="frame"></div>' + svg(inner) + header(6, T) +
    '<div id="txt"><div id="kick">Skimmer or overflow?</div><h1>Which edge<span>would you pick?</span></h1></div>' +
    f'<div style="position:absolute;left:68px;right:68px;top:1145px;font:400 26px/1.4 Inter;color:#424b52">Skimmer: simpler and lower cost. Overflow: a seamless look, spilling into a channel and a balance tank, with more to maintain.</div>'
    + f'<div style="position:absolute;left:68px;top:448px" class="cta">Comment skimmer or overflow</div>' + footer(6, T), CSS, 'sheet')))
run(pages, '/home/claude/g2d/out')
