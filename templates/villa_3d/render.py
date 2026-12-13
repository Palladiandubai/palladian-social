import asyncio,sys,subprocess,time,os
from playwright.async_api import async_playwright
from tl import DUR
ARGS=["--use-angle=swiftshader","--enable-unsafe-swiftshader","--ignore-gpu-blocklist"]
FPS=30
async def main(name,a,b):
    srv=subprocess.Popen(["python3","-m","http.server","8765","--bind","127.0.0.1"],cwd="/home/claude/r3d",stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); await asyncio.sleep(1)
    try:
        async with async_playwright() as p:
            br=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=ARGS)
            pg=await br.new_page(viewport={"width":1080,"height":1920})
            await pg.goto("http://127.0.0.1:8765/index.html"); await pg.wait_for_function("window.F && window.PAGE_READY",timeout=60000); await pg.evaluate("window.PAGE_READY")
            tmp=f"{name}.tmp.mp4"
            ff=subprocess.Popen(["ffmpeg","-y","-loglevel","error","-f","image2pipe","-framerate",str(FPS),"-c:v","mjpeg","-i","-","-c:v","libx264","-preset","veryfast","-crf","18","-pix_fmt","yuv420p","-r",str(FPS),tmp],stdin=subprocess.PIPE)
            for f in range(round(a*FPS),round(min(b,DUR)*FPS)):
                await pg.evaluate(f"F({f/FPS})"); ff.stdin.write(await pg.screenshot(type="jpeg",quality=92))
            ff.stdin.close(); ff.wait(); await br.close()
            if ff.returncode==0: os.rename(tmp,f"{name}.mp4")
    finally: srv.terminate()
t0=time.time(); asyncio.run(main(sys.argv[1],float(sys.argv[2]),float(sys.argv[3]))); print("done",sys.argv[1],round(time.time()-t0))
