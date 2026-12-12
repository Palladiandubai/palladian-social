import asyncio,sys
from playwright.async_api import async_playwright
async def main(ts):
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        pg=await b.new_page(viewport={"width":1080,"height":1920})
        pg.on("pageerror",lambda e:print("ERR",e))
        await pg.goto("file:///home/claude/reel2/reel.html"); await pg.wait_for_timeout(400)
        for t in ts:
            await pg.evaluate(f"R({t})"); await pg.screenshot(path=f"st_{t}.png")
        await b.close()
asyncio.run(main([float(x) for x in sys.argv[1:]]))
