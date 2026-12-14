import asyncio,sys,json,subprocess,time
from playwright.async_api import async_playwright
ARGS=["--use-angle=swiftshader","--enable-unsafe-swiftshader","--ignore-gpu-blocklist"]
SHOTS=json.load(open(sys.argv[2])); PAGE=sys.argv[1]
async def main():
    srv=subprocess.Popen(["python3","-m","http.server","8766","--bind","127.0.0.1"],cwd="/home/claude/s3d",stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); await asyncio.sleep(1)
    try:
        async with async_playwright() as p:
            b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=ARGS)
            pg=await b.new_page(viewport={"width":1080,"height":1350},device_scale_factor=2)
            pg.on("pageerror",lambda e:print("ERR",e)); pg.on("console",lambda m: print("LOG",m.text) if m.type in("error","warning") else None)
            await pg.goto(f"http://127.0.0.1:8766/{PAGE}"); await pg.wait_for_function("window.READY===true",timeout=120000)
            for name,s in SHOTS.items():
                t0=time.time(); r=await pg.evaluate("s=>window.RENDER?window.RENDER(s):window.SHOT(s)",s); await pg.wait_for_timeout(200)
                await pg.screenshot(path=f"{name}.png"); print(name,round(time.time()-t0,1),"s",r if not isinstance(r,dict) else "")
            await b.close()
    finally: srv.terminate()
asyncio.run(main())
