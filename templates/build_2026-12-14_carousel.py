"""2026-12-14 carousel: 5 villa jobs to do in Dubai's cooler months. Theme 4: Site and concrete (light)."""
import asyncio, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from base import LOGO, B, G, CHROME
from playwright.async_api import async_playwright
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "2026-12-14")
INK = "#23211f"
NOISE = "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='400' height='400'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.65' numOctaves='4' seed='7'/><feColorMatrix values='0 0 0 0 .2  0 0 0 0 .19  0 0 0 0 .18  0 0 0 1.1 -.35'/></filter><rect width='400' height='400' filter='url(%23n)'/></svg>\")"
BLOT = "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='900' height='900'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.008' numOctaves='3' seed='3'/><feColorMatrix values='0 0 0 0 .3  0 0 0 0 .28  0 0 0 0 .26  0 0 0 .55 -.18'/></filter><rect width='900' height='900' filter='url(%23n)'/></svg>\")"
css = f"""
*{{margin:0;padding:0;box-sizing:border-box}}
body{{width:1080px;height:1350px;overflow:hidden;font-family:Inter,sans-serif;color:{INK}}}
.s{{width:1080px;height:1350px;position:relative;overflow:hidden;background:#d6d1ca}}
.tex{{position:absolute;inset:0;background-image:{BLOT},{NOISE};opacity:.9}}
.holes{{position:absolute;inset:0;background-image:radial-gradient(circle,rgba(60,55,50,.35) 0 5px,rgba(255,255,255,.35) 6px,transparent 7px);background-size:270px 225px;background-position:135px 112px;opacity:.55}}
.joint{{position:absolute;left:0;right:0;height:2px;background:rgba(60,55,50,.22);box-shadow:0 1.5px 0 rgba(255,255,255,.35)}}
.tape{{position:absolute;height:64px;width:1700px;transform:rotate(-8deg);box-shadow:0 8px 18px rgba(40,30,20,.18)}}
.tb{{background:{B}}} .tg{{background:{G}}}
.hdr{{position:absolute;top:64px;left:72px;right:72px;display:flex;align-items:center;justify-content:space-between;z-index:5}}
.lg{{display:flex;align-items:center;gap:20px}}
.tile{{width:78px;height:78px;border-radius:20px;background:#fff;padding:9px;box-shadow:0 8px 20px rgba(40,30,20,.18)}}.tile img{{width:100%;height:100%}}
.wm{{font-family:Montserrat;font-weight:800;font-size:34px;line-height:1}}.wm small{{display:block;font:500 20px Inter;color:rgba(35,33,31,.65);margin-top:8px}}
.cnt{{font:800 30px Montserrat;color:{INK}}} .cnt span{{color:rgba(35,33,31,.45)}}
.H{{font-family:Montserrat;font-weight:900;letter-spacing:-2px;line-height:.98}}
.foot{{position:absolute;bottom:58px;left:72px;right:72px;display:flex;justify-content:space-between;align-items:center;font:600 24px Inter;color:rgba(35,33,31,.75);z-index:5}}
.bar{{display:flex;gap:8px}}.bar i{{width:44px;height:10px;background:rgba(35,33,31,.2)}}.bar i.on{{background:{INK}}}
.big{{position:absolute;font:900 520px/0.8 Montserrat;letter-spacing:-30px;color:transparent;-webkit-text-stroke:3px rgba(35,33,31,.28)}}
.card{{position:absolute;left:72px;right:72px;background:#faf8f4;z-index:4;box-shadow:0 24px 50px rgba(40,30,20,.22);border-left:16px solid {B}}}
.card.g{{border-left-color:{G}}}
.draw{{position:absolute}}
.draw svg{{stroke:{INK};fill:none;stroke-width:4;stroke-linecap:round;stroke-linejoin:round}}
.why{{display:flex;gap:18px;align-items:flex-start;margin-top:26px;padding-top:22px;border-top:2px solid rgba(35,33,31,.15);font:500 27px/1.4 Inter;color:rgba(35,33,31,.82)}}
.why b{{flex:none;font:800 27px/1.4 Montserrat;color:{B}}}
"""

def chrome(n, total=7):
    hdr = f'<div class="hdr"><div class="lg"><div class="tile"><img src="{LOGO}"></div><div class="wm">Palladian<small>Contracting L.L.C.</small></div></div><div class="cnt">{n}<span> / {total}</span></div></div>'
    bar = "".join(f'<i class="{"on" if i+1==n else ""}"></i>' for i in range(total))
    foot = f'<div class="foot"><div class="bar">{bar}</div><div>@palladianuae</div></div>'
    return hdr, foot

def base(inner, n, tapes=""):
    hdr, foot = chrome(n)
    joints = '<div class="joint" style="top:450px"></div><div class="joint" style="top:900px"></div>'
    return f'<div class="s"><div class="tex"></div><div class="holes"></div>{joints}{tapes}{hdr}{inner}{foot}</div>'

D = {
 "roof": '''<path d="M20 250H560"/><path d="M60 250V120H500V250" stroke-width="3" opacity=".5"/><path d="M40 120H520V80H40z"/><path d="M40 80V40H90V80M470 80V40H520V80"/>
 <path d="M90 80q40-6 80 0t80 0t80 0t80 0t70 0" stroke="#0078bf" stroke-width="7"/><path d="M490 80v30q0 14 14 14h40" stroke="#0078bf" stroke-width="7"/>
 <circle cx="240" cy="76" r="22" stroke="#26bc33" stroke-width="5"/><path d="M228 76h24M240 64v24" stroke="#26bc33" stroke-width="4"/>''',
 "wall": '''<rect x="40" y="30" width="480" height="230"/><path d="M40 106H520M40 182H520M160 30V106M320 30V106M240 106V182M420 106V182M120 182V260M330 182V260" opacity=".35" stroke-width="3"/>
 <path d="M300 40l-22 40 18 26-30 38 14 30-26 44" stroke="#0078bf" stroke-width="6"/><path d="M380 140l60 0" stroke="#26bc33" stroke-width="5"/><path d="M430 128l14 12-14 12" stroke="#26bc33" stroke-width="5"/>''',
 "window": '''<rect x="140" y="20" width="280" height="240"/><rect x="164" y="44" width="232" height="192" stroke-width="3"/><path d="M280 44V236" stroke-width="3"/>
 <path d="M140 20h280v240H140z" stroke="#0078bf" stroke-width="12" stroke-dasharray="26 14" opacity=".85"/><path d="M60 140h50M70 100l40 20M70 180l40-20" stroke="#26bc33" stroke-width="5"/><circle cx="40" cy="140" r="16" stroke="#26bc33" stroke-width="5"/>''',
 "ac": '''<rect x="90" y="50" width="380" height="200" rx="14"/><circle cx="210" cy="150" r="72"/><path d="M210 78v144M138 150h144M160 100l100 100M260 100 160 200" stroke-width="3" opacity=".5"/>
 <path d="M330 90h100M330 120h100M330 150h100M330 180h100M330 210h100" stroke-width="3"/><path d="M130 250v20M430 250v20"/><path d="M470 110q60 0 60 50t-40 60" stroke="#0078bf" stroke-width="6"/><path d="M482 214l8 8 10-12" stroke="#0078bf" stroke-width="5"/>''',
 "pergola": '''<path d="M20 262H540"/><path d="M90 262V90M470 262V90"/><path d="M50 90H510M50 70H510" /><path d="M110 70v20M170 70v20M230 70v20M290 70v20M350 70v20M410 70v20M450 70v20" stroke-width="3"/>
 <path d="M70 40l40 30M130 40l40 30M190 40l40 30M250 40l40 30M310 40l40 30M370 40l40 30M430 40l40 30" stroke="#26bc33" stroke-width="5"/><path d="M180 262v-60h200v60M200 202v-26h160v26" stroke="#0078bf" stroke-width="5"/>''',
}
TIPS = [
 ("roof", "Check the roof waterproofing", "Look at the membrane, roof drains and the joints along the parapet. Blocked outlets and small cracks are cheap to fix now and expensive once water gets in.", "Rooftop work is far easier for crews in mild weather.", "b"),
 ("wall", "Repair cracks and repaint outside", "Hairline cracks in render let in moisture and dust. Fill them properly, then repaint with an exterior system made for strong sun.", "Render and paint apply and cure better without extreme heat.", "g"),
 ("window", "Re-seal windows and doors", "Sun hardens and shrinks sealant over the years. Gaps let in dust and hot air and make your AC work harder.", "Sealed openings keep summer heat out from day one.", "b"),
 ("ac", "Service the AC before the rush", "Clean the coils and filters, clear the condensate drains and check the system before it runs flat out all summer.", "Service companies get busiest when the heat arrives.", "g"),
 ("pergola", "Plan shade and outdoor living", "Pergolas, shade structures and garden works are best built when you can actually use the space. Some may need community approval first, so plan early.", "Approvals and building finish before the heat.", "b"),
]

def cover():
    tapes = f'<div class="tape tb" style="left:-300px;top:1030px"></div><div class="tape tg" style="left:-300px;top:1110px;transform:rotate(-8deg) translateX(60px)"></div>'
    inner = f'''<div style="position:absolute;left:72px;right:72px;top:230px;z-index:3">
    <div style="font:700 34px Inter;color:{B};margin-bottom:22px">Your villa, before summer</div>
    <div class="H" style="font-size:118px">5 jobs to<br>do while<br><span style="color:{B}">Dubai is</span><br><span style="color:{B}">cool</span></div>
    <div style="font:500 34px/1.4 Inter;margin-top:34px;max-width:820px;color:rgba(35,33,31,.85)">Do them now, while outdoor work is quicker and easier, and go into the heat with a home that's ready for it.</div></div>
    <div style="position:absolute;right:72px;bottom:290px;z-index:4;background:{INK};color:#fff;padding:20px 30px;font:800 30px Montserrat;box-shadow:0 14px 30px rgba(0,0,0,.25)">Swipe for the list &rarr;</div>'''
    return base(inner, 1, tapes)

def tip(i, t):
    key, title, body, why, col = t
    n = i + 2
    c = B if col == "b" else G
    tapes = f'<div class="tape {"tb" if col=="b" else "tg"}" style="left:-300px;top:{700 if i%2 else 820}px;transform:rotate({-6 if i%2 else 6}deg);height:46px;z-index:2"></div>'
    inner = f'''<div class="big" style="right:{40}px;top:130px">{i+1}</div>
    <div class="draw" style="left:72px;top:230px;width:560px;height:290px;z-index:3"><svg viewBox="0 0 560 290" width="560" height="290">{D[key]}</svg></div>
    <div class="card {"g" if col=="g" else ""}" style="top:580px;padding:46px 52px 44px;z-index:4;border-left-color:{c}">
      <div style="font:800 30px Montserrat;color:{c}">Job {i+1} of 5</div>
      <div class="H" style="font-size:66px;letter-spacing:-1.5px;margin-top:12px;line-height:1.04">{title}</div>
      <div style="font:500 30px/1.45 Inter;margin-top:22px;color:rgba(35,33,31,.88)">{body}</div>
      <div class="why"><b style="color:{c}">Why now</b><span>{why}</span></div></div>'''
    return base(inner, n, tapes)

def cta():
    items = "".join(f'<div style="display:flex;gap:26px;align-items:center;padding:20px 0;border-bottom:2px solid rgba(35,33,31,.14)"><div style="font:900 50px Montserrat;width:54px;color:{B if k%2==0 else G}">{k+1}</div><div style="font:700 34px Inter">{t[1]}</div></div>' for k, t in enumerate(TIPS))
    tapes = f'<div class="tape tg" style="left:-300px;top:760px;transform:rotate(-7deg);height:50px;z-index:2"></div>'
    inner = f'''<div style="position:absolute;left:72px;right:72px;top:220px;z-index:3">
    <div class="H" style="font-size:92px">Which one is<br>on <span style="color:{B}">your</span> list?</div>
    <div class="card" style="position:relative;left:0;right:0;margin-top:44px;padding:14px 46px 24px">{items}</div>
    <div style="display:flex;gap:20px;margin-top:40px">
      <div style="background:{INK};color:#fff;padding:22px 30px;font:800 29px Montserrat">Comment the number</div>
      <div style="background:{B};color:#fff;padding:22px 30px;font:800 29px Montserrat">Save for later</div></div>
    <div style="font:500 28px/1.4 Inter;margin-top:30px;color:rgba(35,33,31,.82)">Want it done before summer? DM us to book a site visit.</div></div>'''
    return base(inner, 7, tapes)

SLIDES = [cover()] + [tip(i, t) for i, t in enumerate(TIPS)] + [cta()]

async def main():
    os.makedirs(OUT, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=CHROME)
        pg = await b.new_page(viewport={"width": 1080, "height": 1350})
        for i, s in enumerate(SLIDES):
            await pg.set_content(f"<html><head><style>{css}</style></head><body>{s}</body></html>")
            await pg.wait_for_timeout(300)
            r = await pg.evaluate("(()=>{const c=document.querySelector('.card');return c?c.getBoundingClientRect().bottom:0})()")
            print(i + 1, "card bottom", r)
            await pg.screenshot(path=os.path.join(OUT, f"slide_{i+1:02d}.png"))
        await b.close()
asyncio.run(main())
