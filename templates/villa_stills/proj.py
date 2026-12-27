import numpy as np,json,sys
def proj(pos,tgt,fov,pts):
    p=np.array(pos,float);f=np.array(tgt,float)-p;f/=np.linalg.norm(f);r=np.cross(f,[0,1,0]);r/=np.linalg.norm(r);u=np.cross(r,f)
    t=np.tan(np.radians(fov)/2);out=[]
    for q in pts:
        d=np.array(q,float)-p;z=d@f;x=(d@r)/z/(t*0.8);y=(d@u)/z/t
        out.append((round((x+1)/2*1080),round((1-y)/2*1350)))
    return out
if __name__=="__main__":
    S=json.load(open(sys.argv[1]));box=json.loads(sys.argv[2]) if len(sys.argv)>2 else None
    for k,s in S.items():
        print(k,'pts',proj(s['pos'],s['tgt'],s.get('fov',40),s.get('pts',[])),'box',proj(s['pos'],s['tgt'],s.get('fov',40),box) if box else '')
