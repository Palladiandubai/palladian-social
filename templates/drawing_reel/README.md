Drawing explainer reel (Architect's sheet light theme), first used 2026-12-16: "Can this wall come out?"
Plan view that cross-fades to section A-A, labelled leaders, 7 steps + CTA, Kokoro voice-over (bm_george).
tl.py = timings, step names and voice-over lines. "|" marks a subtitle break: write the lines without "|", run vo.py (it retimes VO), then add the "|" breaks.
Order: copy ../../brand/logo.png here as logo.png, python3 vo.py, python3 build.py, python3 stills.py <times>, python3 render.py 0 1 2 3, python3 sound.py, python3 mixvo.py,
then concat p0..p3 and mux with mix_vo.wav using ffmpeg -af loudnorm=I=-14:TP=-1.5:LRA=11.
Paths inside render.py/stills.py point at /home/claude/reel3; adjust when reusing.
