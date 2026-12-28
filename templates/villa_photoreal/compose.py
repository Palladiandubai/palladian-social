# compose.py shots.json outdir key1 key2 ... : overlays UI on out/<key>.png using out/<key>.pts.json; reports label boxes off-limits
import asyncio,sys,json,subprocess
from playwright.async_api import async_playwright
SH=json.load(open(sys.argv[1])); OUT=sys.argv[2]; KEYS=sys.argv[3:]
async def main():
    srv=subprocess.Popen(["python3","-m","http.server","8767","--bind","127.0.0.1"],cwd="/home/claude/bl",stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); await asyncio.sleep(1)
    try:
        async with async_playwright() as p:
            b=await p.chromium.launch(); pg=await b.new_page(viewport={"width":1080,"height":1350},device_scale_factor=2)
            await pg.goto("http://127.0.0.1:8767/overlay.html"); await pg.wait_for_function("window.READY===true")
            for k in KEYS:
                pts=json.load(open(f"/home/claude/bl/out/{k}.pts.json"))
                boxes=await pg.evaluate("([s,p,i])=>window.RENDER(s,p,i)",[SH[k],pts,f"out/{k}.png"]); await pg.wait_for_timeout(150)
                await pg.screenshot(path=f"/home/claude/bl/out/{k}_ui.png")
                bad=[(SH[k]['ui']['labels'][i]['text'],[round(v) for v in bx]) for i,bx in enumerate(boxes) if bx[0]<40 or bx[0]+bx[2]>1040 or bx[1]<150 or bx[1]+bx[3]>800]
                print(k,'pts',pts,'BAD' if bad else 'ok',bad)
            await b.close()
    finally: srv.terminate()
asyncio.run(main())
