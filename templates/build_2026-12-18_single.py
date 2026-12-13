"""2026-12-18 single image: fit-out, renovation or extension? Theme 6: Bold colour block (brand blue)."""
import asyncio, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from base import LOGO, B, G, CHROME
from playwright.async_api import async_playwright
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "2026-12-18")
NAVY = "#0b2a45"
# plan glyphs: existing footprint always the same square; what changes is inside / outside it
P = {
 "fit": '<rect x="10" y="10" width="100" height="100" stroke="#fff" stroke-width="6"/><rect x="24" y="24" width="32" height="20" fill="#26bc33"/><circle cx="82" cy="82" r="12" fill="#fff"/><path d="M24 92h36" stroke="#26bc33" stroke-width="6"/><rect x="72" y="24" width="24" height="34" stroke="#fff" stroke-width="4"/>',
 "reno": '<rect x="10" y="10" width="100" height="100" stroke="#fff" stroke-width="6"/><path d="M60 10v40" stroke="#fff" stroke-width="6"/><path d="M60 50v60" stroke="#26bc33" stroke-width="6" stroke-dasharray="8 8"/><path d="M10 60h50" stroke="#fff" stroke-width="6"/><path d="M78 70l20 20M98 70l-20 20" stroke="#26bc33" stroke-width="6"/>',
 "ext": '<rect x="10" y="10" width="100" height="100" stroke="#fff" stroke-width="6"/><rect x="110" y="40" width="60" height="70" fill="#26bc33" stroke="#26bc33" stroke-width="6"/><path d="M128 75h24M140 63v24" stroke="#0078bf" stroke-width="6"/>',
}
ROWS = [
 ("fit", "Fit-out", "New finishes, joinery, lighting and fixtures inside the space you already have. Usually the fastest of the three."),
 ("reno", "Renovation", "Upgrading or reworking what's there: kitchens, bathrooms, layouts, services. Moving structure needs an engineer and approvals."),
 ("ext", "Extension", "Adds built-up area: a new room, an annex or another floor. Needs drawings, NOCs and a building permit before work starts."),
]
rows = "".join(f'''<div class="row"><div class="gl"><svg viewBox="0 0 180 120" width="180" height="120" fill="none" stroke-linejoin="round" stroke-linecap="round">{P[k]}</svg></div>
<div><h3>{t}</h3><p>{d}</p></div></div>''' for k, t, d in ROWS)
html = f'''<html><head><style>
*{{margin:0;padding:0;box-sizing:border-box}}
body{{width:1080px;height:1350px;overflow:hidden;font-family:Inter,sans-serif;color:#fff}}
.s{{position:relative;width:1080px;height:1350px;overflow:hidden;background:{B}}}
.shade{{position:absolute;inset:0;background:radial-gradient(110% 80% at 100% 0%,rgba(255,255,255,.12),transparent 60%),radial-gradient(90% 70% at 0% 100%,rgba(0,40,80,.35),transparent 70%)}}
.stripe{{position:absolute;width:150px;height:2200px;transform:rotate(-27deg);top:-500px}}
.hdr{{position:absolute;top:64px;left:72px;display:flex;align-items:center;gap:20px}}
.tile{{width:78px;height:78px;border-radius:20px;background:#fff;padding:9px;box-shadow:0 10px 24px rgba(0,30,60,.3)}}.tile img{{width:100%;height:100%}}
.wm{{font:800 34px/1 Montserrat}}.wm small{{display:block;font:500 20px Inter;color:rgba(255,255,255,.75);margin-top:8px}}
h1{{font:900 86px/1 Montserrat;letter-spacing:-2.5px}}
.main{{position:absolute;left:72px;right:72px;top:190px}}
h1 span{{color:{NAVY}}}
.sub{{margin:24px 130px 30px 0;font:500 30px/1.4 Inter;color:rgba(255,255,255,.9)}}
.list{{}}
.row{{display:flex;gap:40px;align-items:center;padding:26px 0;border-top:3px solid rgba(255,255,255,.3)}}
.gl{{flex:none;width:150px}}.gl svg{{width:150px;height:100px}}
.row h3{{font:800 40px Montserrat;letter-spacing:-1px}}
.row p{{font:500 27px/1.4 Inter;color:rgba(255,255,255,.88);margin-top:6px}}
.foot{{position:absolute;left:72px;right:72px;bottom:60px;display:flex;justify-content:space-between;align-items:center}}
.ask{{background:#fff;color:{NAVY};padding:22px 32px;font:800 28px Montserrat;box-shadow:0 14px 30px rgba(0,30,60,.3)}}
.h{{font:600 24px Inter;color:rgba(255,255,255,.85)}}
</style></head><body><div class="s"><div class="shade"></div>
<div class="stripe" style="left:1000px;background:rgba(255,255,255,.07)"></div><div class="stripe" style="left:1180px;background:{G};opacity:.9"></div>
<div class="hdr"><div class="tile"><img src="{LOGO}"></div><div class="wm">Palladian<small>Contracting L.L.C.</small></div></div>
<div class="main"><h1>Fit-out, renovation <span>or extension?</span></h1>
<div class="sub">Know which one you need. It decides the drawings, the approvals and the budget.</div>
<div class="list">{rows}</div></div>
<div class="foot"><div class="ask">Which one are you planning? Comment below</div><div class="h">@palladianuae</div></div>
</div></body></html>'''

async def main():
    os.makedirs(OUT, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=CHROME)
        pg = await b.new_page(viewport={"width": 1080, "height": 1350})
        await pg.set_content(html); await pg.wait_for_timeout(400)
        print("list bottom", await pg.evaluate("document.querySelector('.list').getBoundingClientRect().bottom"),
              "h1 bottom", await pg.evaluate("document.querySelector('h1').getBoundingClientRect().bottom"))
        await pg.screenshot(path=os.path.join(OUT, "post.png"))
        await b.close()
asyncio.run(main())
