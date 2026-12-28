# pts.py shots.json key... : recompute label points (camera only)
import sys,json;sys.path.insert(0,'/home/claude/bl')
from blib import *
SH=json.load(open(sys.argv[1])); T=lambda x,y,z:(x,-z,y)
for k in sys.argv[2:]:
    reset(); S=SH[k]; camera(T(*S['pos']),T(*S['tgt']),S.get('fov',40)); p=project([T(*q) for q in S.get('pts',[])]); json.dump(p,open(f'/home/claude/bl/out/{k}.pts.json','w')); print(k,p)
