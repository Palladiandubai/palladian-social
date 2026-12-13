import numpy as np, soundfile as sf
from scipy.signal import resample_poly, butter, sosfilt
m,sr=sf.read("music_stem.wav"); f,_=sf.read("sfx_stem.wav"); v,vsr=sf.read("vo.wav")
v=resample_poly(v,2,1)  # 24k->48k
N=len(m); v=np.pad(v,(0,max(0,N-len(v))))[:N]
v=sosfilt(butter(2,85,'high',fs=sr,output='sos'),v)
v=v+0.25*sosfilt(butter(2,[2500,5000],'band',fs=sr,output='sos'),v)          # presence
# gentle compression
env=np.abs(v); k=int(0.01*sr); env=np.convolve(env,np.ones(k)/k,'same'); th=0.08
g=np.where(env>th,(th+(env-th)*0.4)/np.maximum(env,1e-9),1.0); v=v*g
# duck envelope from VO activity (attack 60ms, release 400ms)
act=(np.convolve(np.abs(v),np.ones(int(.05*sr))/int(.05*sr),'same')>0.01).astype(float)
duck=np.zeros(N); a=1-np.exp(-1/(.06*sr)); r=1-np.exp(-1/(.4*sr)); y=0
for i in range(0,N,48):
    tgt=act[i]; y+= (a if tgt>y else r)*48*(tgt-y); y=min(1,max(0,y)); duck[i:i+48]=y
mg=10**(-10*duck/20); fg=10**(-4*duck/20)
V=np.stack([v,v],1)
vs=1.0/np.abs(V).max()*0.5
mix=0.75*m*mg[:,None]+f*fg[:,None]+V*vs*1.0
sf.write("mix_vo.wav",mix/np.abs(mix).max()*0.89,sr)
print("ok")
