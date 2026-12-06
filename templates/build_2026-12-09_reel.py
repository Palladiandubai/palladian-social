"""2026-12-09 motion reel: 3 renovation myths, busted. 1080x1920, 30 fps, ~17.5 s, no audio."""
import asyncio, os, sys, subprocess, shutil, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from base import *
from playwright.async_api import async_playwright

OUT = os.path.join(HERE, "..", "2026-12-09")
FR = os.environ.get("FRAMES", "/tmp/reel_frames")
W, H, FPS, DUR = 1080, 1920, 30, 17.5
MYTHS = [
 ("The lowest quote saves you money.",
  "Compare itemised quotes. Whatever a cheap quote leaves out usually comes back later as variations."),
 ("You can start work and sort the approvals later.",
  "Extensions and structural changes usually need approvals before work starts. Starting early risks delays and rework."),
 ("Design details can be decided on site.",
  "Last-minute decisions cost time and money. Finalise drawings and finishes before the first day on site."),
]
VILLA = f'''<svg class="villa" viewBox="0 0 600 420" fill="none" stroke-linecap="round" stroke-linejoin="round">
<defs><linearGradient id="vg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7fd0ff"/><stop offset="1" stop-color="#7ef08a"/></linearGradient></defs>
<g stroke="url(#vg)" stroke-width="3.5" class="draw">
<path pathLength="1" d="M20 400h560"/>
<path pathLength="1" d="M60 400V210h250v190"/><path pathLength="1" d="M110 210V110h200v100"/>
<path pathLength="1" d="M40 210h290M90 110h240"/>
<path pathLength="1" d="M90 400V270h70v130"/><path pathLength="1" d="M190 250h90v70h-90z"/>
<path pathLength="1" d="M140 135h130v50H140zM205 135v50"/>
</g>
<g stroke="{G}" stroke-width="3.5" stroke-dasharray="12 10" class="ext">
<rect x="310" y="250" width="220" height="150"/><path d="M300 250h245"/><rect x="350" y="290" width="140" height="60"/>
</g></svg>'''

css = base_css(W, H) + f"""
.scene{{position:absolute;inset:0;z-index:3;opacity:0}}
.intro h1{{position:absolute;left:72px;right:72px;top:330px;font-size:118px;line-height:1.0;letter-spacing:-2px}}
.intro p{{position:absolute;left:72px;right:72px;top:640px;font-size:40px;line-height:1.4;color:rgba(255,255,255,.8)}}
.villa{{position:absolute;left:150px;top:860px;width:780px;filter:drop-shadow(0 0 22px rgba(63,180,255,.55))}}
.draw path{{stroke-dasharray:1;stroke-dashoffset:1}}
.count{{position:absolute;left:72px;top:250px;display:flex;align-items:center;gap:22px}}
.count .bar{{display:flex;gap:10px}} .count .seg{{width:90px;height:10px;border-radius:10px;background:rgba(255,255,255,.2)}}
.count .seg.on{{background:linear-gradient(90deg,{B},{G})}}
.count span{{font-weight:600;font-size:30px;color:rgba(255,255,255,.75)}}
.bign{{position:absolute;right:10px;top:1340px;font-family:Montserrat;font-weight:900;font-size:460px;line-height:1;letter-spacing:-20px;color:transparent;-webkit-text-stroke:3px rgba(255,255,255,.12)}}
.myth{{position:absolute;left:72px;right:72px;top:420px;border-radius:44px;padding:52px 56px}}
.lab{{display:flex;align-items:center;gap:22px;font-family:Montserrat;font-weight:700;font-size:38px;color:rgba(255,255,255,.72);margin-bottom:30px}}
.lab .xb{{width:84px;height:84px;border-radius:24px;background:rgba(96,101,103,.55);border:1.5px solid rgba(255,255,255,.25);display:flex;align-items:center;justify-content:center}}
.mtxt{{background-image:linear-gradient(#ff8a8a,#ff8a8a);background-repeat:no-repeat;background-position:0 56%;background-size:0% 7px}}
.fact{{position:absolute;left:72px;right:72px;top:1000px;border-radius:44px;padding:50px 56px;background:linear-gradient(135deg,rgba(38,188,51,.30),rgba(38,188,51,.08));border:1.5px solid rgba(38,188,51,.6);
 backdrop-filter:blur(28px);box-shadow:0 30px 80px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.3)}}
.fact .lab{{color:#a8f2b0}}
.fact .ck{{width:84px;height:84px;border-radius:50%;background:{G};display:flex;align-items:center;justify-content:center;box-shadow:0 0 40px rgba(38,188,51,.7)}}
.fact p{{font-size:46px;line-height:1.36;font-weight:600}}
.outro h2{{position:absolute;left:72px;right:72px;top:360px;font-size:112px;line-height:1.0;letter-spacing:-2px}}
.outro p.sub{{position:absolute;left:72px;right:72px;top:740px;font-size:42px;line-height:1.4;color:rgba(255,255,255,.82)}}
.nums{{position:absolute;left:72px;top:900px;display:flex;gap:22px}}
.nums span{{width:150px;height:150px;border-radius:38px;display:flex;align-items:center;justify-content:center;font-family:Montserrat;font-weight:800;font-size:60px}}
.acts{{position:absolute;left:72px;right:72px;top:1120px;display:flex;flex-direction:column;gap:22px}}
.act{{border-radius:30px;padding:28px 34px;display:flex;align-items:center;gap:28px;font-size:38px;font-weight:700}}
.act .ai{{width:76px;height:76px;border-radius:22px;background:linear-gradient(135deg,{B},{G});display:flex;align-items:center;justify-content:center;flex:none}}
.act small{{display:block;font-size:28px;font-weight:500;color:rgba(255,255,255,.65);margin-top:4px}}
.foot{{position:absolute;bottom:300px;left:72px;right:72px;display:flex;justify-content:flex-end;z-index:5}}
"""

def myth_scene(i, m, f):
    segs = "".join(f'<div class="seg{" on" if j<=i else ""}"></div>' for j in range(3))
    return f'''<div class="scene" id="m{i}">
<div class="count"><div class="bar">{segs}</div><span>Myth {i+1} of 3</span></div>
<div class="myth glass"><div class="lab"><div class="xb">{ic("x",44,2.4)}</div>Myth</div>
<div class="H" style="font-size:66px;line-height:1.14;letter-spacing:-1px"><span class="mtxt">{m}</span></div></div>
<div class="fact"><div class="lab"><div class="ck">{ic("check",44,3)}</div>Fact</div><p>{f}</p></div></div>'''

nums = "".join(f'<span class="glass" style="{"background:linear-gradient(135deg,%s,%s);border:none" % (B,G) if n==2 else ""}">{n}</span>' for n in (1,2,3))
html = f'''<html><head><style>{css}</style></head><body><div class="s">{bg(1, H)}
{header('<div class="pill glass">Myth vs fact</div>')}
<div class="scene intro" id="intro"><h1 class="H">3 renovation myths, <span class="gt">busted</span></h1>
<p>Believing these can cost you time, money and stress.</p>{VILLA}</div>
{"".join(myth_scene(i,m,f) for i,(m,f) in enumerate(MYTHS))}
<div class="scene outro" id="outro"><h2 class="H">Which one have you <span class="gt">heard before?</span></h2>
<p class="sub">Comment 1, 2 or 3 below.</p><div class="nums">{nums}</div>
<div class="acts"><div class="act glass"><div class="ai">{ic("save",40,2.2)}</div><div>Save it<small>before you plan your renovation</small></div></div>
<div class="act glass"><div class="ai">{ic("chat",40,2.2)}</div><div>DM us for a site visit<small>palladianuae.com · +971 58 582 2193</small></div></div></div></div>
<div class="foot"><div class="handle">@palladianuae</div></div>
<div class="grain"></div></div>
<script>
const ease=x=>x<=0?0:x>=1?1:1-Math.pow(1-x,3);
const cl=(x)=>Math.max(0,Math.min(1,x));
function sceneFade(el,t,a,b){{ // visible in [a,b] with .35s fades
  const o=Math.min(cl((t-a)/.35),cl((b-t)/.35)); el.style.opacity=o; return o;}}
function render(t){{
  const intro=document.getElementById('intro');
  sceneFade(intro,t,-1,2.45);
  intro.querySelector('h1').style.transform=`translateY(${{(1-ease(t/.8))*60}}px)`;
  intro.querySelector('p').style.opacity=ease((t-.4)/.6);
  intro.querySelectorAll('.draw path').forEach((p,k)=>p.style.strokeDashoffset=1-ease((t-.3-k*.12)/.9));
  intro.querySelector('.ext').style.opacity=ease((t-1.4)/.5);
  for(let i=0;i<3;i++){{
    const a=2.5+i*4, el=document.getElementById('m'+i), lt=t-a;
    sceneFade(el,t,a,a+3.95);
    el.querySelector('.myth').style.transform=`translateX(${{(1-ease(lt/.6))*-120}}px)`;
    el.querySelector('.mtxt').style.backgroundSize=(ease((lt-1.0)/.6)*100)+'% 7px';
    el.querySelector('.mtxt').style.color=`rgba(255,255,255,${{1-.4*ease((lt-1.2)/.5)}})`;
    const f=el.querySelector('.fact'); const k=ease((lt-1.4)/.6);
    f.style.opacity=k; f.style.transform=`translateY(${{(1-k)*80}}px)`;
  }}
  const o=document.getElementById('outro'); const lt=t-14.5;
  sceneFade(o,t,14.5,99);
  o.querySelector('h2').style.transform=`translateY(${{(1-ease(lt/.7))*60}}px)`;
  o.querySelectorAll('.nums span').forEach((s,k)=>{{const e=ease((lt-.4-k*.12)/.5);s.style.opacity=e;s.style.transform=`scale(${{.7+.3*e}})`}});
  o.querySelectorAll('.act').forEach((s,k)=>{{const e=ease((lt-.9-k*.15)/.5);s.style.opacity=e;s.style.transform=`translateY(${{(1-e)*40}}px)`}});
}}
render(0);
</script></body></html>'''

async def main():
    os.makedirs(OUT, exist_ok=True)
    shutil.rmtree(FR, ignore_errors=True); os.makedirs(FR)
    preview = len(sys.argv) > 1
    times = [float(x) for x in sys.argv[1:]] if preview else [i / FPS for i in range(int(DUR * FPS))]
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=CHROME)
        pg = await b.new_page(viewport={"width": W, "height": H})
        await pg.set_content(html); await pg.wait_for_timeout(500)
        for n, t in enumerate(times):
            await pg.evaluate(f"render({t})")
            path = os.path.join(FR, f"t{t:05.2f}.png") if preview else os.path.join(FR, f"f{n:04d}.jpg")
            await pg.screenshot(path=path, **({} if preview else {"type": "jpeg", "quality": 92}))
        await b.close()
    if not preview:
        mp4 = os.path.join(OUT, "reel.mp4")
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-framerate", str(FPS), "-i", os.path.join(FR, "f%04d.jpg"),
                        "-c:v", "libx264", "-preset", "veryfast", "-crf", "18", "-pix_fmt", "yuv420p", "-profile:v", "high",
                        "-movflags", "+faststart", mp4], check=True)
        print("wrote", mp4)
asyncio.run(main())
