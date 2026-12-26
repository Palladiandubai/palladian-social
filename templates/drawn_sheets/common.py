# Shared layout for designed (non-3D) slides. Renders HTML -> PNG with Playwright at 2x.
import asyncio, base64, os
from playwright.async_api import async_playwright

LOGO = 'data:image/png;base64,' + base64.b64encode(open('/home/claude/palladian-social/brand/logo.png', 'rb').read()).decode()

def page(body, css, theme):
    return f"""<!doctype html><html><head><meta charset="utf-8"><style>
*{{margin:0;padding:0;box-sizing:border-box}}
body{{width:1080px;height:1350px;overflow:hidden;position:relative;font-family:Inter,sans-serif}}
{css}
</style></head><body class="{theme}">{body}</body></html>"""

def header(n, tot):
    return f"""<div id="hdr"><div class="tile"><img src="{LOGO}"></div><div class="wm">Palladian<small>Contracting L.L.C.</small></div></div>
<div id="cnt"><b>{n:02d}</b> / {tot:02d}</div>"""

def footer(n, tot, swipe=False):
    dots = ''.join(f'<i class="{"on" if i + 1 == n else ""}"></i>' for i in range(tot))
    right = '<div id="swipe">Swipe <i></i></div>' if swipe else '<div id="hand">@palladianuae</div>'
    return f'<div id="dots">{dots}</div>{right}'

async def render(pages, outdir):
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        pg = await b.new_page(viewport={"width": 1080, "height": 1350}, device_scale_factor=2)
        for name, html in pages:
            path = os.path.join(outdir, name + '.html'); open(path, 'w').write(html)
            await pg.goto('file://' + path); await pg.wait_for_timeout(300)
            await pg.screenshot(path=os.path.join(outdir, name + '.png'))
        await b.close()

def run(pages, outdir):
    asyncio.run(render(pages, outdir))
