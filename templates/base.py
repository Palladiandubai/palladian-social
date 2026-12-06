"""Shared brand building blocks (glassmorphism, logo tile, orbs, ribbons, grid, grain).
Derived from templates/carousel_build.py. Import from weekly build scripts."""
import base64, os
HERE = os.path.dirname(os.path.abspath(__file__))
LOGO = "data:image/png;base64," + base64.b64encode(open(os.path.join(HERE, "..", "brand", "logo.png"), "rb").read()).decode()
B = "#0078bf"; G = "#26bc33"; GR = "#606567"
CHROME = "/usr/bin/google-chrome"

ICONS = {
 "ruler": '<path d="M4 20 20 4M7 17l2 2M10 14l2 2M13 11l2 2M16 8l2 2"/><rect x="2" y="2" width="20" height="20" rx="3"/>',
 "clock": '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 "tag": '<path d="M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9-9-9z"/><circle cx="8" cy="8" r="1.6"/>',
 "doc": '<path d="M6 2h9l5 5v15H6z"/><path d="M14 2v6h6M9 13h8M9 17h6"/>',
 "home": '<path d="M3 11 12 3l9 8"/><path d="M5 10v11h14V10"/><path d="M3 21h18M10 21v-6h4v6"/>',
 "check": '<path d="M4 12l5 5L20 6"/>',
 "x": '<path d="M6 6l12 12M18 6 6 18"/>',
 "save": '<path d="M6 3h12v18l-6-4-6 4z"/>',
 "share": '<path d="M4 12v8h16v-8M12 3v12M7 8l5-5 5 5"/>',
 "chat": '<path d="M4 5h16v11H9l-5 4z"/>',
 "pin": '<path d="M12 21s-7-6.2-7-12a7 7 0 0 1 14 0c0 5.8-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/>',
 "pencil": '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M14 6l4 4"/>',
 "stamp": '<path d="M9 3h6v6l-1 3h-4l-1-3z"/><path d="M4 15h16v4H4zM6 21h12"/>',
 "crane": '<path d="M6 21V4h1l13 3H6M6 7l4-3M10 4v3M17 7v5"/><rect x="15" y="12" width="4" height="3"/><path d="M3 21h8"/>',
 "key": '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l3 3M15 8l2 2"/>',
 "users": '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14a5 5 0 0 1 5.5 6"/>',
 "shield": '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
 "wallet": '<rect x="3" y="6" width="18" height="14" rx="2"/><path d="M3 10h18M16 15h2"/><path d="M6 6l9-3 1 3"/>',
 "swap": '<path d="M4 8h13l-3-3M20 16H7l3 3"/>',
 "image": '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 17l-5-5-9 8"/>',
}
def ic(n, sz=56, sw=1.8):
    return f'<svg width="{sz}" height="{sz}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="{sw}" stroke-linecap="round" stroke-linejoin="round">{ICONS[n]}</svg>'

def base_css(w, h):
    return f"""
*{{margin:0;padding:0;box-sizing:border-box}}
body{{width:{w}px;height:{h}px;overflow:hidden;font-family:'Inter',sans-serif;color:#fff}}
.s{{width:{w}px;height:{h}px;position:relative;overflow:hidden;
 background:radial-gradient(120% 90% at 0% 0%,#0b3a66 0%,#071b33 45%,#050f1f 100%)}}
.orb{{position:absolute;border-radius:50%;filter:blur(90px);opacity:.75}}
.ob{{background:{B}}} .og{{background:{G}}}
.ribbon{{position:absolute;width:190px;height:{h+1400}px;transform:rotate(-27deg);opacity:.20;filter:blur(1px)}}
.rb{{background:linear-gradient(180deg,transparent,{B} 30%,{B} 70%,transparent)}}
.rg{{background:linear-gradient(180deg,transparent,{G} 30%,{G} 70%,transparent)}}
.grid{{position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.045) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.045) 1px,transparent 1px);background-size:60px 60px;
 -webkit-mask-image:radial-gradient(80% 70% at 50% 40%,#000 30%,transparent 100%)}}
.grain{{position:absolute;inset:0;opacity:.10;mix-blend-mode:overlay;pointer-events:none;background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3'/></filter><rect width='300' height='300' filter='url(%23n)'/></svg>")}}
.glass{{background:linear-gradient(135deg,rgba(255,255,255,.16),rgba(255,255,255,.04));
 backdrop-filter:blur(28px) saturate(160%);-webkit-backdrop-filter:blur(28px) saturate(160%);
 border:1.5px solid rgba(255,255,255,.22);box-shadow:0 30px 80px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.35),inset 0 -1px 0 rgba(255,255,255,.05)}}
.hdr{{position:absolute;top:64px;left:72px;right:72px;display:flex;align-items:center;justify-content:space-between;z-index:5}}
.lg{{display:flex;align-items:center;gap:20px}}
.tile{{width:78px;height:78px;border-radius:20px;background:#fff;padding:9px;box-shadow:0 10px 30px rgba(0,0,0,.35)}}
.tile img{{width:100%;height:100%;border-radius:8px}}
.wm{{font-family:Montserrat;font-weight:800;font-size:34px;line-height:1}}
.wm small{{display:block;font-family:Inter;font-weight:500;font-size:20px;color:rgba(255,255,255,.6);margin-top:9px}}
.pill{{border-radius:100px;padding:14px 26px;font-weight:600;font-size:24px}}
.prog{{position:absolute;bottom:64px;left:72px;right:72px;display:flex;align-items:center;justify-content:space-between;z-index:5}}
.dots{{display:flex;gap:10px}} .dot{{width:14px;height:14px;border-radius:10px;background:rgba(255,255,255,.25)}}
.dot.on{{width:48px;background:linear-gradient(90deg,{B},{G})}}
.handle{{font-weight:600;font-size:24px;color:rgba(255,255,255,.75)}}
.gt{{background:linear-gradient(100deg,#3fb4ff 0%,#5fe36c 100%);-webkit-background-clip:text;background-clip:text;color:transparent}}
.H{{font-family:Montserrat;font-weight:800}}
.icb{{border-radius:30px;background:linear-gradient(135deg,{B},{G});display:flex;align-items:center;justify-content:center;box-shadow:0 18px 40px rgba(0,120,191,.5),inset 0 2px 0 rgba(255,255,255,.35);flex:none}}
"""

def bg(seed=0, h=1350):
    k = h / 1350
    pos = [("ob", -180, -160, 620), ("og", 640, 820, 560), ("ob", 700, -120, 380), ("og", -200, 900, 420)]
    o = "".join(f'<div class="orb {c}" style="left:{x+seed*30}px;top:{int(y*k)-seed*20}px;width:{s}px;height:{s}px"></div>' for c, x, y, s in pos)
    return o + f'<div class="ribbon rb" style="left:{560+seed*40}px;top:-500px"></div><div class="ribbon rg" style="left:{800+seed*40}px;top:-500px"></div><div class="grid"></div>'

def header(right=""):
    return f'''<div class="hdr"><div class="lg"><div class="tile"><img src="{LOGO}"></div><div class="wm">Palladian<small>Contracting L.L.C.</small></div></div>{right}</div>'''
