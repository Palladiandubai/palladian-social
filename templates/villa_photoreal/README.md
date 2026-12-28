Photoreal stills with Blender Cycles (pip install --break-system-packages bpy), first used 2026-12-29/31 after the owner called the three.js renders "very basic, like comic book".
- blib.py: scene reset, procedural PBR materials (tiles, plaster, concrete, membrane, gravel, wood, glass, water, leaves), mesh helpers, camera, Nishita sky + sun, projection of label points.
- bath.py: wet-area cutaway (stages hero|falls|membrane|flood|done). garden.py: villa front garden (stages before|irrig|after; "night": 1 lights bollards, uplights and windows). Both take shot JSON in three.js-style coordinates (x, y up, z toward the street), mapped to Blender (x, -z, y).
- Render: python3 bath.py bshots.json bath_01 1 64  -> out/bath_01.png (~4-8 min each on 2 CPUs). pts.py recomputes label points; compose.py adds the brand UI (overlay.html) and flags labels outside x 40-1040, y 150-800.
- Sun: sky 'azim' 200-240 = sun from the front-left of these scenes; 'sky' ~0.06 is the right exposure for daylight.
