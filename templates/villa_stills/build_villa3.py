# Builds villa3.js = villa2.js (up to the SHOT function) + ext_bath_garden.js
import sys
src=open('villa2.js').read(); cut=src.index('const BASEPAL')
open('villa3.js','w').write(src[:cut]+open('ext_bath_garden.js').read())
