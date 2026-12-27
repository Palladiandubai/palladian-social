from proj import proj
import numpy as np,itertools
def tune2(pts,az_rng,el_rng,d_rng,fovs=(36,40,44),xr=(130,950),yr=(210,750),block=None,camz=None):
    c=np.mean(np.array(pts,float),axis=0);best=None
    for az,el,d,fv,ty,tx in itertools.product(az_rng,el_rng,d_rng,fovs,np.arange(-3,2.1,.5),np.arange(-2,2.1,1)):
        t=c+[tx,0,0];t[1]+=ty;a=np.radians(az);e=np.radians(el)
        p=t+d*np.array([np.cos(e)*np.sin(a),np.sin(e),np.cos(e)*np.cos(a)])
        if camz and p[2]>camz: continue
        q=proj(p,t,fv,pts)
        if all(xr[0]<=x<=xr[1] and yr[0]<=y<=yr[1] for x,y in q):
            ys=[y for x,y in q];xs=[x for x,y in q];sc=(max(ys)-min(ys))+(max(xs)-min(xs))*.8-abs(np.mean(ys)-480)*.4-abs(np.mean(xs)-540)*.3
            if best is None or sc>best[0]: best=(round(sc),[round(float(v),2) for v in p],[round(float(v),2) for v in t],fv,q)
    return best
