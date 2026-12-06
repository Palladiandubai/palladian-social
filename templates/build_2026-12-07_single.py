"""2026-12-07 single image: 7 questions to ask before you sign with a contractor."""
import asyncio, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from base import *
from playwright.async_api import async_playwright

OUT = os.path.join(HERE, "..", "2026-12-07")
Q = [
 ("doc", "Can I see an itemised BOQ?", "Line-by-line pricing, not one lump sum."),
 ("stamp", "Who handles approvals and NOCs?", "And is that time built into the schedule?"),
 ("wallet", "How are payments staged?", "Tied to finished work, not dates on a calendar."),
 ("swap", "How are variations priced?", "Agreed in writing before any extra work starts."),
 ("users", "Who is my contact on site?", "One named person who answers your calls."),
 ("shield", "What does the warranty cover?", "Ask what's included and for how long."),
 ("image", "Can I see similar projects?", "Ideally ones you can visit or a client you can call."),
]
css = base_css(1080, 1350) + f"""
.title{{position:absolute;left:72px;right:72px;top:192px;z-index:3}}
.title h1{{font-size:64px;line-height:1.05;letter-spacing:-1px}}
.title p{{font-size:28px;color:rgba(255,255,255,.75);margin-top:16px}}
.card{{position:absolute;left:72px;right:72px;top:398px;border-radius:40px;padding:22px 40px;z-index:3}}
.row{{display:flex;align-items:center;gap:26px;padding:16px 0;border-bottom:1px solid rgba(255,255,255,.12)}}
.row:last-child{{border-bottom:none}}
.n{{flex:none;width:58px;font-family:Montserrat;font-weight:800;font-size:40px;text-align:left}}
.ri{{width:66px;height:66px;border-radius:20px}}
.row h3{{font-size:31px;font-weight:700;line-height:1.2}}
.row p{{font-size:23px;color:rgba(255,255,255,.7);margin-top:5px;line-height:1.3}}
.foot{{position:absolute;bottom:56px;left:72px;right:72px;display:flex;align-items:center;justify-content:space-between;z-index:5}}
.save{{display:flex;align-items:center;gap:16px;border-radius:100px;padding:16px 30px 16px 18px;font-weight:700;font-size:26px}}
.save b{{width:48px;height:48px;border-radius:50%;background:linear-gradient(135deg,{B},{G});display:flex;align-items:center;justify-content:center}}
"""
rows = "".join(f'''<div class="row"><div class="n gt">{i+1}</div><div class="icb ri">{ic(icn,34,2)}</div><div><h3>{t}</h3><p>{d}</p></div></div>''' for i, (icn, t, d) in enumerate(Q))
html = f'''<html><head><style>{css}</style></head><body><div class="s">{bg(1)}
{header('<div class="pill glass">Contractor checklist</div>')}
<div class="title"><h1 class="H">7 questions to ask <span class="gt">before you sign</span> with a contractor</h1>
<p>The answers tell you more than the price does.</p></div>
<div class="card glass">{rows}</div>
<div class="foot"><div class="save glass"><b>{ic("save",26,2.2)}</b>Save this for your next project</div><div class="handle">@palladianuae</div></div>
<div class="grain"></div></div></body></html>'''

async def main():
    os.makedirs(OUT, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=CHROME)
        pg = await b.new_page(viewport={"width": 1080, "height": 1350})
        await pg.set_content(html); await pg.wait_for_timeout(400)
        # overflow check
        bottom = await pg.evaluate("document.querySelector('.card').getBoundingClientRect().bottom")
        print("card bottom", bottom)
        await pg.screenshot(path=os.path.join(OUT, "post.png"))
        await b.close()
asyncio.run(main())
