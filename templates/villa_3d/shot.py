import asyncio,sys,subprocess,time,os
from playwright.async_api import async_playwright
ARGS=["--use-angle=swiftshader","--enable-unsafe-swiftshader","--ignore-gpu-blocklist","--disable-gpu-vsync"]
def server():
    return subprocess.Popen(["python3","-m","http.server","8765","--bind","127.0.0.1"],cwd="/home/claude/r3d",stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
async def main(ts):
    srv=server(); await asyncio.sleep(1)
    try:
        async with async_playwright() as p:
            b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=ARGS)
            pg=await b.new_page(viewport={"width":1080,"height":1920})
            pg.on("pageerror",lambda e:print("ERR",e)); pg.on("console",lambda m: print("LOG",m.text) if m.type=="error" else None)
            await pg.goto("http://127.0.0.1:8765/index.html"); await pg.wait_for_function("window.F && window.PAGE_READY",timeout=60000)
            await pg.evaluate("window.PAGE_READY")
            for t in ts:
                t0=time.time(); await pg.evaluate(f"F({t})"); await pg.screenshot(path=f"s_{t}.jpg",type="jpeg",quality=88); print(t,round(time.time()-t0,2),"s")
            await b.close()
    finally: srv.terminate()
asyncio.run(main([float(x) for x in sys.argv[1:]]))
