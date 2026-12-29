# Palladian Contracting L.L.C. – Instagram style guide

## Brand
- Logo: brand/logo.png (blue + green diagonal stripes with a grey frame). Always shown on a white rounded tile, top-left, next to "Palladian" (Montserrat 800) and "Contracting L.L.C." (Inter 500).
- Colours: blue #0078BF, green #26BC33, grey #606567, white. Background deep navy (#071b33 to #050f1f).
- Handle: @palladianuae · palladianuae.com · +971 58 582 2193 · Office 204 F, Ibn Battuta Gate, Jebel Ali, Dubai
- Services: civil and interior contracting, villa extensions, renovation, new construction, turnkey interiors, design and build (Dubai / UAE).

## Theme 1 – Night glass (reference: templates/carousel_build.py, first post 2026-12-06)
- Glassmorphism: frosted translucent cards (backdrop blur, thin white border, inner highlight, deep shadow).
- Glowing blue and green orbs, diagonal blue/green ribbons echoing the logo stripes, faint grid, light film grain.
- Gradient text and icon tiles (blue to green). Line icons. Construction line drawings (villa outlines, blueprints) instead of photos.
- Feed size 1080x1350 (JPEG, quality ~93). Reels 1080x1920 MP4 H.264, 8–20 s, no copyrighted music.
- Progress dots and slide counter on carousels.

## Visual themes: ROTATE, never the same theme two posts in a row (owner's instruction)
Log the theme of every post in POSTS.md and pick one that hasn't been used in the last 2–3 posts. Logo, colours and sentence-case text stay constant; everything else changes.
1. Night glass – the look above.
2. Blueprint – Prussian-blue drawing paper (#0b3d6e to #062a4f), white and cyan technical linework, dimension lines, gridlines, a drawing-sheet title block (logo, title, "Drawing 01", scale) in a corner. Feels like an engineer's sheet.
3. Architect's sheet (light) – warm off-white paper (#f4f1ec), fine black/grey linework, plans and sections, brand blue/green only as accents, lots of whitespace, magazine-style big headline (Montserrat 800 with a light 300 weight line).
4. Site and concrete – raw concrete texture (light #d6d1ca or dark #3a3836), bold heavy type, brand blue/green as "tape" stripes or markers, rebar/formwork line motifs. Energetic, on-site feel.
5. Desert luxury – sand and stone tones (#eadfcd, #c9b79a) with deep green (#0f3d2e) and brand blue, soft daylight shadows, villa silhouettes, arches and palms as line art. For community and premium villa content.
6. Bold colour block – full-bleed solid brand blue or brand green, huge white type, one strong graphic. For myths, quick facts and questions.

## Formats (mix these across the week)
- Construction in motion (reel): PREFER realistic 3D (templates/villa_3d: three.js with sun, shadows, real machinery, rebar, formwork, blockwork, scaffolding, dusk lighting). The owner found the 2D line-drawing reels too similar and asked for more realistic motion. Vary the building and story each time. Fallback only: an animated build sequence drawn as line art or isometric illustration (excavation, footings, columns, slabs, blockwork, MEP, plaster, finishes), each stage labelled, with sound design (synthesised rumble, clanks, beeps, whooshes; no copyrighted music) and word-timed subtitles. Script written for a voice-over.
- Drawing explainer (carousel or reel): annotated plans, sections and elevations, e.g. how an extension ties into the existing villa, what a structural section shows, how a layout change works.
- Community spotlight (reel or carousel): one Dubai community per post (e.g. Arabian Ranches, Dubai Hills Estate, Palm Jumeirah, Jumeirah Golf Estates, The Springs/Meadows, Dubai Silicon Oasis): master developer, which body issues building permits there, what the community guidelines typically control (setbacks, height, coverage, materials, colours), and the usual approval route. Research every fact on the web from official or reliable sources before use. No specific numbers unless verified; end with "always check the latest guidelines for your plot".
- Carousels (tips, checklists, process), single images (facts, questions), myth vs fact.

## Voice-over (Kokoro TTS, free and open source)
Install each session: `pip install --break-system-packages kokoro-onnx soundfile`, then download the model files from GitHub:
`curl -sSL -o kokoro-v1.0.onnx https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.onnx` and the same URL ending in `voices-v1.0.bin`.
Default voice: bm_george (British male, lang en-gb), speed 1.0 (up to 1.1 if a line must fit its slot; better to shorten the line). Alternatives the owner can pick: am_michael, am_fenrir, af_heart, bf_emma.
Workflow (templates/construction_reel/vo.py and mixvo.py): generate each line separately, trim silence, place it at its scene start, re-time subtitles to the real clip lengths, then mix with music ducked ~10 dB and effects ~4 dB under the voice, loudness -14 LUFS.
If the install fails, write the script, finish the reel with subtitles and sound, and ask the owner for a phone recording instead.

## No-repeat rules (owner's instruction: approved content must not repeat)
- Before planning, read POSTS.md in full, including the "Messages now OVERUSED" list.
- A key message (tip, warning, argument) may not appear again within 6 weeks of its last use, in any post, slide, voice-over or caption, and never if it is on the overused list.
- No two posts in the same 4 weeks may share the same structure and angle (e.g. two numbered "stages" lists, two "mistakes" lists, two myth-vs-fact).
- Rotate the engagement prompt type; never use the same type twice in one week or two weeks running (types: comment a number, either/or question, tag a friend, share your experience, guess/quiz, poll-style emoji vote, save/send).
- Every new post must teach something the account has not said before.
- In the approval message to the owner, include a short "Repeat check" line per post saying which earlier posts are closest and why this one is different.
- After scheduling, log each post's key messages and prompt type in POSTS.md, and move any message used 3+ times to the overused list.

## Owner feedback 2026-12-28 (read before planning)
- 3D renders, both three.js and Blender Cycles, were rejected as computer-made. Do not repeat the cutaway or callout-label render carousels without a new direction from the owner.
- He also rejected the editorial layout: big title, body and "Good to know" over a dark bottom gradient, plus callout labels. Propose a new layout before using it again.
- Prefer real project photos or footage from the owner. Ask for them early in the week.

## Hard rules (from the owner)
- NO all-caps labels, NO letter-spaced/tracked caps, NO small pill badges with a dot in front. Use normal sentence case everywhere.
- Nothing that looks generic or templated. It must look premium and designed.
- No stock photos of real people, no other companies' logos, no copyrighted characters or music.
- Claims must be generally true and safe (no specific legal/regulatory promises, no invented statistics or client names).

## Goal
Grow followers and engagement. Every post gives real value (save-worthy) and ends with a clear prompt: comment, save, share, follow or DM.

## Content mix (rotate)
Carousel tips/mistakes/checklists · Motion reels (animated tips, countdowns, before/after style transformations with line art, myth vs fact) · Single-image posts (quote, quick fact, poll-style question) · Process explainers (design, manage, build) · Cost/time planning guides · Material comparisons · Maintenance tips for Dubai climate.
