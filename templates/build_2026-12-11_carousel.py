"""2026-12-11 carousel (8 slides): design, manage, build – how a villa project runs in 6 stages."""
import asyncio, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from base import *
from playwright.async_api import async_playwright

OUT = os.path.join(HERE, "..", "2026-12-11")
STAGES = [
 ("pin", "Brief and site visit", "We visit your home, listen to what you want and check the existing structure and site conditions.", "A clear brief and an honest view of what's possible."),
 ("pencil", "Design and drawings", "Ideas become layouts, 3D views and detailed drawings that follow your community's guidelines.", "Drawings you can review, change and sign off."),
 ("doc", "Costing and contract", "Every item is priced in an itemised BOQ. Scope, payment stages and timeline are agreed in writing.", "A fixed scope, so there are fewer surprises later."),
 ("stamp", "Approvals", "Drawings go to the developer and the relevant authorities for the NOCs and permits your project needs.", "Approvals in hand before work begins."),
 ("crane", "Build, fully managed", "Civil, MEP and interior works run to one programme, with one point of contact and regular updates.", "Progress you can follow week by week."),
 ("key", "Snagging and handover", "Every detail is checked, snags are fixed and the site is cleaned before the keys come back to you.", "A finished home, ready to live in."),
]
slides = [dict(k="cover")] + [dict(k="stage", n=i) for i in range(6)] + [dict(k="cta")]
T = len(slides)

css = base_css(1080, 1350) + f"""
/* stepper */
.step{{position:absolute;left:72px;right:72px;top:212px;height:80px;z-index:4;display:flex;align-items:center;justify-content:space-between}}
.step .line{{position:absolute;left:30px;right:30px;top:50%;height:4px;margin-top:-2px;background:rgba(255,255,255,.16);border-radius:4px}}
.step .fill{{position:absolute;left:30px;top:50%;height:4px;margin-top:-2px;background:linear-gradient(90deg,{B},{G});border-radius:4px;box-shadow:0 0 14px rgba(38,188,51,.6)}}
.step .c{{position:relative;width:60px;height:60px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-family:Montserrat;font-weight:800;font-size:24px;
 background:#0b2340;border:2px solid rgba(255,255,255,.25);color:rgba(255,255,255,.6)}}
.step .c.done{{background:linear-gradient(135deg,{B},{G});border:none;color:#fff}}
.step .c.on{{width:80px;height:80px;font-size:32px;background:linear-gradient(135deg,{B},{G});border:3px solid #fff;color:#fff;box-shadow:0 0 0 10px rgba(38,188,51,.18),0 0 40px rgba(38,188,51,.7)}}
/* cover */
.ccard{{position:absolute;left:72px;right:72px;top:360px;border-radius:44px;padding:54px 56px 58px;z-index:3}}
.ckick{{font-family:Montserrat;font-weight:700;font-size:34px;color:rgba(255,255,255,.75)}}
.ctitle{{font-size:100px;line-height:1.0;letter-spacing:-2px;margin-top:18px}}
.csub{{font-size:33px;line-height:1.45;color:rgba(255,255,255,.8);margin-top:30px}}
.trio{{display:flex;gap:16px;margin-top:40px}}
.trio div{{flex:1;border-radius:26px;padding:24px 22px;display:flex;align-items:center;gap:16px;font-weight:700;font-size:29px}}
.trio b{{width:50px;height:50px;border-radius:14px;background:linear-gradient(135deg,{B},{G});display:flex;align-items:center;justify-content:center;flex:none}}
.swipe{{position:absolute;left:72px;bottom:150px;z-index:4;display:flex;align-items:center;gap:18px;border-radius:100px;padding:22px 34px 22px 38px;font-weight:700;font-size:30px}}
.swipe b{{width:52px;height:52px;border-radius:50%;background:linear-gradient(135deg,{B},{G});display:flex;align-items:center;justify-content:center;font-size:30px}}
/* stage */
.bignum{{position:absolute;right:-10px;top:250px;font-family:Montserrat;font-weight:900;font-size:520px;line-height:1;letter-spacing:-20px;color:transparent;-webkit-text-stroke:3px rgba(255,255,255,.12);z-index:1}}
.scard{{position:absolute;left:72px;right:72px;top:410px;border-radius:44px;padding:56px 60px;z-index:3}}
.stop{{display:flex;align-items:center;gap:26px;margin-bottom:36px}}
.stop .icb{{width:112px;height:112px}}
.stag{{font-family:Montserrat;font-weight:700;font-size:34px;color:rgba(255,255,255,.72)}}
.st{{font-size:72px;line-height:1.05;letter-spacing:-1px}}
.sb{{font-size:34px;line-height:1.5;color:rgba(255,255,255,.82);margin-top:26px}}
.get{{margin-top:42px;border-radius:30px;padding:32px 36px;display:flex;gap:24px;align-items:flex-start;background:linear-gradient(135deg,rgba(38,188,51,.24),rgba(38,188,51,.06));border:1.5px solid rgba(38,188,51,.55)}}
.get .ck{{flex:none;width:60px;height:60px;border-radius:50%;background:{G};display:flex;align-items:center;justify-content:center;box-shadow:0 0 30px rgba(38,188,51,.6)}}
.get h4{{font-weight:700;font-size:28px;color:#9ff0a8;margin-bottom:8px}}
.get p{{font-size:32px;line-height:1.4;font-weight:600}}
/* cta */
.cta-t{{position:absolute;left:72px;right:72px;top:200px;z-index:3}}
.cta-t h2{{font-size:92px;line-height:1.0;letter-spacing:-2px}}
.cta-t p{{font-size:34px;line-height:1.45;color:rgba(255,255,255,.82);margin-top:28px}}
.nums{{display:flex;gap:14px;margin-top:36px}}
.nums span{{flex:1;height:100px;border-radius:26px;display:flex;align-items:center;justify-content:center;font-family:Montserrat;font-weight:800;font-size:40px}}
.nums span.hot{{background:linear-gradient(135deg,{B},{G});border:none;box-shadow:0 16px 40px rgba(38,188,51,.45)}}
.acts{{position:absolute;left:72px;right:72px;top:720px;z-index:3;display:flex;flex-direction:column;gap:18px}}
.act{{border-radius:28px;padding:26px 32px;display:flex;align-items:center;gap:26px;font-size:32px;font-weight:700}}
.act .ai{{width:64px;height:64px;border-radius:18px;background:linear-gradient(135deg,{B},{G});display:flex;align-items:center;justify-content:center;flex:none}}
.act small{{display:block;font-size:24px;font-weight:500;color:rgba(255,255,255,.65);margin-top:4px}}
"""

def stepper(cur):
    cs = "".join(f'<div class="c{" on" if j==cur else (" done" if j<cur else "")}">{j+1}</div>' for j in range(6))
    fill = 0 if cur < 0 else (cur / 5) * 100
    return f'<div class="step"><div class="line"></div><div class="fill" style="width:calc(({fill}/100)*(100% - 60px))"></div>{cs}</div>'

def chrome(i):
    dots = "".join(f'<div class="dot{" on" if j==i else ""}"></div>' for j in range(T))
    return header(f'<div class="pill glass">{i+1:02d} / {T:02d}</div>') + f'''
<div class="prog"><div class="dots">{dots}</div><div class="handle">@palladianuae</div></div><div class="grain"></div>'''

def page(i, s):
    if s["k"] == "cover":
        body = f'''{stepper(-1)}<div class="ccard glass"><div class="ckick">Design, manage, build</div>
<div class="ctitle H">From idea to <span class="gt">handover</span></div>
<div class="csub">How a villa extension or renovation runs, in 6 clear stages.</div>
<div class="trio"><div class="glass"><b>{ic("pencil",28,2.2)}</b>Design</div><div class="glass"><b>{ic("users",28,2.2)}</b>Manage</div><div class="glass"><b>{ic("crane",28,2.2)}</b>Build</div></div></div>
<div class="swipe glass">Swipe <b>→</b></div>'''
    elif s["k"] == "cta":
        nums = "".join(f'<span class="glass{" hot" if n==3 else ""}">{n}</span>' for n in range(1, 7))
        body = f'''<div class="cta-t"><h2 class="H">Which stage are <span class="gt">you at?</span></h2>
<p>Comment the number below and we'll share what to focus on next.</p><div class="nums">{nums}</div></div>
<div class="acts">
<div class="act glass"><div class="ai">{ic("save",34,2.2)}</div><div>Save this post<small>so you know what comes next</small></div></div>
<div class="act glass"><div class="ai">{ic("share",34,2.2)}</div><div>Share it<small>with someone planning a villa project</small></div></div>
<div class="act glass"><div class="ai">{ic("chat",34,2.2)}</div><div>DM us to start with stage 1<small>palladianuae.com · +971 58 582 2193</small></div></div></div>'''
    else:
        n = s["n"]; icn, t, b, g = STAGES[n]
        body = f'''{stepper(n)}<div class="scard glass">
<div class="stop"><div class="icb">{ic(icn,60,1.9)}</div><span class="stag">Stage {n+1} of 6</span></div>
<div class="st H">{t}</div><div class="sb">{b}</div>
<div class="get"><div class="ck">{ic("check",34,3)}</div><div><h4>What you get</h4><p>{g}</p></div></div></div>'''
    return f'<html><head><style>{css}</style></head><body><div class="s">{bg(i % 4)}{body}{chrome(i)}</div></body></html>'

async def main():
    os.makedirs(OUT, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=CHROME)
        pg = await b.new_page(viewport={"width": 1080, "height": 1350})
        for i, s in enumerate(slides):
            await pg.set_content(page(i, s)); await pg.wait_for_timeout(300)
            bot = await pg.evaluate("Math.max(...[...document.querySelectorAll('.scard,.ccard,.acts')].map(e=>e.getBoundingClientRect().bottom),0)")
            print(i + 1, "content bottom", round(bot))
            await pg.screenshot(path=os.path.join(OUT, f"slide_{i+1:02d}.png"))
        await b.close()
asyncio.run(main())
