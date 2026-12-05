import asyncio, base64
from playwright.async_api import async_playwright
LOGO="data:image/png;base64,"+base64.b64encode(open(__import__("os").path.join(__import__("os").path.dirname(__file__),"..","brand","logo.png"),"rb").read()).decode()
B="#0078bf"; G="#26bc33"; GR="#606567"
ICONS={
"ruler":'<path d="M4 20 20 4M7 17l2 2M10 14l2 2M13 11l2 2M16 8l2 2"/><rect x="2" y="2" width="20" height="20" rx="3"/>',
"clock":'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
"tag":'<path d="M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9-9-9z"/><circle cx="8" cy="8" r="1.6"/>',
"doc":'<path d="M6 2h9l5 5v15H6z"/><path d="M14 2v6h6M9 13h8M9 17h6"/>',
"home":'<path d="M3 11 12 3l9 8"/><path d="M5 10v11h14V10"/><path d="M3 21h18M10 21v-6h4v6"/>',
"check":'<path d="M4 12l5 5L20 6"/>',
"save":'<path d="M6 3h12v18l-6-4-6 4z"/>',
"share":'<path d="M4 12v8h16v-8M12 3v12M7 8l5-5 5 5"/>',
"plus":'<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>',
"chat":'<path d="M4 5h16v11H9l-5 4z"/>',
}
def ic(n,sz=56,sw=1.8): return f'<svg width="{sz}" height="{sz}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="{sw}" stroke-linecap="round" stroke-linejoin="round">{ICONS[n]}</svg>'

slides=[dict(k="cover"),
 dict(n="01",i="ruler",t="Designing before checking the rules",b="Every community has its own limits on setbacks, height and plot coverage.",d="Get your community's design guidelines and a feasibility check first."),
 dict(n="02",i="clock",t="Underestimating approval time",b="Developer NOC, authority permits and revisions all take time.",d="Build approvals into the schedule from day one."),
 dict(n="03",i="tag",t="Picking the cheapest quote",b="The lowest total often hides what's been left out.",d="Ask every contractor for an itemised BOQ and compare line by line."),
 dict(n="04",i="doc",t="No fixed scope in the contract",b="Unclear scope leads to variations, and variations break budgets.",d="Sign off drawings, specs, payment stages and timeline before work starts."),
 dict(n="05",i="home",t="Ignoring the existing structure",b="Your extension ties into a building that's already standing.",d="Assess the existing structure, foundations and MEP before adding to them."),
 dict(k="cta")]
T=len(slides)

VILLA=f'''<svg class="villa" viewBox="0 0 600 420" fill="none" stroke-linecap="round" stroke-linejoin="round">
<defs><linearGradient id="vg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7fd0ff"/><stop offset="1" stop-color="#7ef08a"/></linearGradient></defs>
<g stroke="url(#vg)" stroke-width="3">
<path d="M20 400h560"/>
<rect x="60" y="210" width="250" height="190"/><rect x="110" y="110" width="200" height="100"/>
<path d="M40 210h290M90 110h240"/>
<rect x="90" y="270" width="70" height="130"/><rect x="190" y="250" width="90" height="70"/>
<rect x="140" y="135" width="130" height="50"/><path d="M205 135v50"/>
</g>
<g stroke="{G}" stroke-width="3" stroke-dasharray="12 10">
<rect x="310" y="250" width="220" height="150"/><path d="M300 250h245"/>
<rect x="350" y="290" width="140" height="60"/>
</g>
<g fill="{G}" stroke="none"><circle cx="310" cy="250" r="7"/><circle cx="530" cy="250" r="7"/><circle cx="530" cy="400" r="7"/></g>
<text x="420" y="232" fill="#bff5c4" stroke="none" font-family="Inter" font-size="26" font-weight="600" text-anchor="middle">Extension</text>
</svg>'''

css=f"""
*{{margin:0;padding:0;box-sizing:border-box}}
body{{width:1080px;height:1350px;overflow:hidden;font-family:'Inter',sans-serif;color:#fff}}
.s{{width:1080px;height:1350px;position:relative;overflow:hidden;
 background:radial-gradient(120% 90% at 0% 0%,#0b3a66 0%,#071b33 45%,#050f1f 100%)}}
.orb{{position:absolute;border-radius:50%;filter:blur(90px);opacity:.75}}
.ob{{background:{B}}} .og{{background:{G}}}
.ribbon{{position:absolute;width:190px;height:2400px;transform:rotate(-27deg);opacity:.20;filter:blur(1px)}}
.rb{{background:linear-gradient(180deg,transparent,{B} 30%,{B} 70%,transparent)}}
.rg{{background:linear-gradient(180deg,transparent,{G} 30%,{G} 70%,transparent)}}
.grid{{position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.045) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.045) 1px,transparent 1px);background-size:60px 60px;
 -webkit-mask-image:radial-gradient(80% 70% at 50% 40%,#000 30%,transparent 100%)}}
.grain{{position:absolute;inset:0;opacity:.10;mix-blend-mode:overlay;background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3'/></filter><rect width='300' height='300' filter='url(%23n)'/></svg>")}}
.glass{{background:linear-gradient(135deg,rgba(255,255,255,.16),rgba(255,255,255,.04));
 backdrop-filter:blur(28px) saturate(160%);-webkit-backdrop-filter:blur(28px) saturate(160%);
 border:1.5px solid rgba(255,255,255,.22);box-shadow:0 30px 80px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.35),inset 0 -1px 0 rgba(255,255,255,.05)}}
.hdr{{position:absolute;top:64px;left:72px;right:72px;display:flex;align-items:center;justify-content:space-between;z-index:5}}
.lg{{display:flex;align-items:center;gap:20px}}
.tile{{width:78px;height:78px;border-radius:20px;background:#fff;padding:9px;box-shadow:0 10px 30px rgba(0,0,0,.35)}}
.tile img{{width:100%;height:100%;border-radius:8px}}
.wm{{font-family:Montserrat;font-weight:800;font-size:34px;letter-spacing:0;line-height:1}}
.wm small{{display:block;font-family:Inter;font-weight:500;font-size:20px;letter-spacing:0;color:rgba(255,255,255,.6);margin-top:9px}}
.pill{{border-radius:100px;padding:14px 26px;font-weight:600;font-size:24px}}
.prog{{position:absolute;bottom:64px;left:72px;right:72px;display:flex;align-items:center;justify-content:space-between;z-index:5}}
.dots{{display:flex;gap:10px}} .dot{{width:14px;height:14px;border-radius:10px;background:rgba(255,255,255,.25)}}
.dot.on{{width:48px;background:linear-gradient(90deg,{B},{G})}}
.handle{{font-weight:600;font-size:24px;color:rgba(255,255,255,.75)}}
.gt{{background:linear-gradient(100deg,#3fb4ff 0%,#5fe36c 100%);-webkit-background-clip:text;background-clip:text;color:transparent}}
.H{{font-family:Montserrat;font-weight:800}}
/* cover */
.ccard{{position:absolute;left:72px;right:72px;top:190px;border-radius:44px;padding:52px 56px 56px;z-index:3}}
.kick{{display:inline-flex;align-items:center;gap:12px;font-weight:700;font-size:22px;letter-spacing:4px;padding:14px 24px;border-radius:100px;background:rgba(38,188,51,.18);border:1.5px solid rgba(38,188,51,.55);color:#bff5c4}}
.kick i{{width:12px;height:12px;border-radius:10px;background:{G};box-shadow:0 0 16px {G}}}
.five{{font-size:230px;line-height:.82;letter-spacing:-10px;margin-top:34px;filter:drop-shadow(0 12px 40px rgba(0,120,191,.55))}}
.ctitle{{font-size:70px;line-height:1.04;margin-top:16px;letter-spacing:-1px}}
.csub{{font-size:32px;line-height:1.45;color:rgba(255,255,255,.78);margin-top:30px;max-width:780px}}
.villa{{position:absolute;right:60px;bottom:140px;width:560px;z-index:2;filter:drop-shadow(0 0 18px rgba(63,180,255,.5))}}
.swipe{{position:absolute;left:72px;bottom:150px;z-index:4;display:flex;align-items:center;gap:18px;border-radius:100px;padding:22px 34px 22px 38px;font-weight:700;font-size:30px}}
.swipe b{{width:52px;height:52px;border-radius:50%;background:linear-gradient(135deg,{B},{G});display:flex;align-items:center;justify-content:center;font-size:30px}}
/* mistake */
.bignum{{position:absolute;right:-20px;top:110px;font-family:Montserrat;font-weight:900;font-size:560px;line-height:1;letter-spacing:-30px;color:transparent;-webkit-text-stroke:3px rgba(255,255,255,.13);z-index:1}}
.mcard{{position:absolute;left:72px;right:72px;top:400px;border-radius:44px;padding:58px 60px;z-index:3}}
.mtop{{display:flex;align-items:center;gap:26px;margin-bottom:38px}}
.icb{{width:112px;height:112px;border-radius:30px;background:linear-gradient(135deg,{B},{G});display:flex;align-items:center;justify-content:center;box-shadow:0 18px 40px rgba(0,120,191,.5),inset 0 2px 0 rgba(255,255,255,.35)}}
.mtag{{font-family:Montserrat;font-weight:700;font-size:34px;color:rgba(255,255,255,.7)}}
.mt{{font-size:68px;line-height:1.06;letter-spacing:-1px}}
.mb{{font-size:33px;line-height:1.5;color:rgba(255,255,255,.8);margin-top:28px}}
.fix{{margin-top:44px;border-radius:30px;padding:34px 36px;display:flex;gap:24px;align-items:flex-start;background:linear-gradient(135deg,rgba(38,188,51,.22),rgba(38,188,51,.06));border:1.5px solid rgba(38,188,51,.55)}}
.fix .ck{{flex:none;width:60px;height:60px;border-radius:50%;background:{G};display:flex;align-items:center;justify-content:center;box-shadow:0 0 30px rgba(38,188,51,.6)}}
.fix h4{{font-weight:700;font-size:28px;color:#9ff0a8;margin-bottom:8px}}
.fix p{{font-size:31px;line-height:1.42;font-weight:600}}
/* cta */
.cta-t{{position:absolute;left:72px;right:72px;top:210px;z-index:3}}
.cta-t h2{{font-size:96px;line-height:1.0;letter-spacing:-2px}}
.cta-t p{{font-size:34px;line-height:1.45;color:rgba(255,255,255,.82);margin-top:30px;max-width:860px}}
.nums{{display:flex;gap:16px;margin-top:40px}}
.nums span{{width:110px;height:110px;border-radius:28px;display:flex;align-items:center;justify-content:center;font-family:Montserrat;font-weight:800;font-size:40px}}
.nums span.hot{{background:linear-gradient(135deg,{B},{G});border:none;box-shadow:0 16px 40px rgba(38,188,51,.45)}}
.acts{{position:absolute;left:72px;right:72px;top:720px;z-index:3;display:flex;flex-direction:column;gap:18px}}
.act{{border-radius:28px;padding:26px 32px;display:flex;align-items:center;gap:26px;font-size:32px;font-weight:700}}
.act .ai{{width:64px;height:64px;border-radius:18px;background:linear-gradient(135deg,{B},{G});display:flex;align-items:center;justify-content:center;flex:none}}
.act small{{display:block;font-size:24px;font-weight:500;color:rgba(255,255,255,.65);margin-top:4px}}
"""
def bg(seed):
    pos=[("ob",-180,-160,620),("og",640,820,560),("ob",700,-120,380),("og",-200,900,420)]
    o="".join(f'<div class="orb {c}" style="left:{x+seed*30}px;top:{y-seed*20}px;width:{s}px;height:{s}px"></div>' for c,x,y,s in pos)
    return o+f'<div class="ribbon rb" style="left:{560+seed*40}px;top:-500px"></div><div class="ribbon rg" style="left:{800+seed*40}px;top:-500px"></div><div class="grid"></div>'
def chrome(i):
    dots="".join(f'<div class="dot{" on" if j==i else ""}"></div>' for j in range(T))
    return f'''<div class="hdr"><div class="lg"><div class="tile"><img src="{LOGO}"></div><div class="wm">Palladian<small>Contracting L.L.C.</small></div></div>
    <div class="pill glass">{i+1:02d} / {T:02d}</div></div>
    <div class="prog"><div class="dots">{dots}</div><div class="handle">@palladianuae</div></div><div class="grain"></div>'''
def page(i,s):
    if s.get("k")=="cover":
        body=f'''{VILLA}<div class="ccard glass"><div class="five H gt" style="margin-top:0">5</div><div class="ctitle H">mistakes to avoid before your extension</div>
        <div class="csub">Most of them happen before construction even starts.</div></div>
        <div class="swipe glass">Swipe <b>→</b></div>'''
    elif s.get("k")=="cta":
        nums="".join(f'<span class="glass{" hot" if n==3 else ""}">{n}</span>' for n in range(1,6))
        body=f'''<div class="cta-t"><h2 class="H">Which one did you <span class="gt">almost make?</span></h2>
        <p>Comment the number below. We'll reply with a tip for your project.</p><div class="nums">{nums}</div></div>
        <div class="acts">
        <div class="act glass"><div class="ai">{ic("save",34,2.2)}</div><div>Save this post<small>for when you start planning</small></div></div>
        <div class="act glass"><div class="ai">{ic("share",34,2.2)}</div><div>Share it<small>with someone planning an extension</small></div></div>
        <div class="act glass"><div class="ai">{ic("chat",34,2.2)}</div><div>DM us for a site visit<small>palladianuae.com · +971 58 582 2193</small></div></div></div>'''
    else:
        body=f'''<div class="bignum">{s["n"]}</div><div class="mcard glass">
        <div class="mtop"><div class="icb">{ic(s["i"],60,1.9)}</div><span class="mtag">Mistake {int(s["n"])}</span></div>
        <div class="mt H">{s["t"]}</div><div class="mb">{s["b"]}</div>
        <div class="fix"><div class="ck">{ic("check",34,3)}</div><div><h4>Do this instead</h4><p>{s["d"]}</p></div></div></div>'''
    return f'<html><head><style>{css}</style></head><body><div class="s">{bg(i)}{body}{chrome(i)}</div></body></html>'
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        pg=await b.new_page(viewport={"width":1080,"height":1350})
        for i,s in enumerate(slides):
            await pg.set_content(page(i,s)); await pg.wait_for_timeout(300)
            await pg.screenshot(path=f"Palladian_carousel_{i+1:02d}.png")
        await b.close()
asyncio.run(main())
