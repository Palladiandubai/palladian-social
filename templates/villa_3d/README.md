Realistic 3D construction reel (three.js rendered in headless Chrome with SwiftShader WebGL), first made 2026-12-14.
Setup: `npm pack three@0.170.0 && tar xzf three-0.170.0.tgz` in this folder (creates ./package), copy ../../brand/logo.png here as logo.png, install Kokoro (see brand/STYLE.md).
Steps: edit tl.py (stages, timings, voice lines) -> python3 vo.py (voice, re-times subtitles) -> python3 build.py (index.html) -> python3 shot.py <times> to check stills -> python3 render.py v0 0 12 / v1 12 24 / v2 24 40 (about 0.4-0.6 s per frame) -> python3 sound.py -> python3 mixvo.py -> loudnorm + concat + mux with ffmpeg.
Paths inside are absolute to /home/claude/r3d and /home/claude/tts; adjust when reusing.
Reuse the scene but change the story, camera path, time of day and the building each time (extension, pool, majlis, roof terrace, interior fit-out) so reels never look the same.
