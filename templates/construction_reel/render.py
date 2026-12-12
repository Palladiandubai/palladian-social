import asyncio,sys,subprocess,os,time
from playwright.async_api import async_playwright
FPS=30
async def scene(name,a,b):
    async with async_playwright() as p:
        br=await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        pg=await br.new_page(viewport={"width":1080,"height":1920})
        await pg.goto("file:///home/claude/reel2/reel.html"); await pg.wait_for_timeout(400)
        tmp=f"{name}.tmp.mp4"
        ff=subprocess.Popen(["ffmpeg","-y","-loglevel","error","-f","image2pipe","-framerate",str(FPS),"-c:v","mjpeg","-i","-","-c:v","libx264","-preset","veryfast","-crf","18","-pix_fmt","yuv420p","-r",str(FPS),tmp],stdin=subprocess.PIPE)
        for f in range(round(a*FPS),round(b*FPS)):
            await pg.evaluate(f"R({f/FPS})"); ff.stdin.write(await pg.screenshot(type="jpeg",quality=92))
        ff.stdin.close(); ff.wait(); await br.close()
        if ff.returncode==0: os.rename(tmp,f"{name}.mp4")
from tl import DUR
cuts=[0,9,18,27,DUR]
t0=time.time()
async def main(ids): await asyncio.gather(*[scene(f"p{i}",cuts[i],cuts[i+1]) for i in ids])
asyncio.run(main([int(x) for x in sys.argv[1:]])); print("done",round(time.time()-t0))
