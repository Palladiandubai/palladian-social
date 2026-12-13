import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
from scipy.io import wavfile
from tl import *
SR=48000; N=int(SR*DUR); rng=np.random.default_rng(11)
T=lambda d: np.arange(int(SR*d))/SR
def flt(x,f,kind,o=2): return sosfilt(butter(o,f,kind,fs=SR,output='sos'),x)
def add(buf,x,t,g=1.0,pan=0.0):
    i=int(t*SR); 
    if i>=N: return
    x=x[:N-i]
    if x.ndim==1: x=np.stack([x*np.sqrt((1-pan)/2),x*np.sqrt((1+pan)/2)],1)*1.414
    buf[i:i+len(x)]+=x*g
nf=lambda m:440*2**((m-69)/12)
mus=np.zeros((N,2)); fx=np.zeros((N,2)); vb=np.zeros((N,2))
BEAT=0.6; BAR=4*BEAT
prog=[[62,66,69],[59,62,66],[55,59,62],[57,61,64]]  # D Bm G A
roots=[38,35,31,33]
nb=int(DUR/BAR)+1
for b in range(nb):
    a=b*BAR; ch=prog[b%4]
    t=T(BAR+0.5); x=np.zeros(len(t))
    for m in ch:
        f=nf(m); x+=np.sin(2*np.pi*f*t)+0.3*np.sin(4*np.pi*f*t)*np.exp(-t*2)+0.15*np.sin(6*np.pi*f*t)*np.exp(-t*3)
    e=np.minimum(1,t/0.35)*np.exp(-t*0.35); e[-int(0.5*SR):]*=np.linspace(1,0,int(0.5*SR))
    add(mus,flt(x*e,2500,'low'),a,0.03); add(vb,x*e,a,0.02)
    if a>=HOOK-0.01 and a<CTA:
        # bass
        t=T(BAR); f=nf(roots[b%4]); xb=np.sin(2*np.pi*f*t)*np.minimum(1,t/0.02)*np.exp(-t*1.2)
        add(mus,xb,a,0.12)
        # marimba arpeggio 8ths
        pat=[ch[0]+12,ch[1]+12,ch[2]+12,ch[1]+12,ch[2]+12,ch[0]+24,ch[2]+12,ch[1]+12]
        for k,m in enumerate(pat):
            t=T(0.5); f=nf(m); xm=(np.sin(2*np.pi*f*t)+0.25*np.sin(2*np.pi*4*f*t)*np.exp(-t*30))*np.exp(-t*8)
            add(mus,xm,a+k*BEAT/2,0.035,0.4*np.sin(k)); add(vb,xm,a+k*BEAT/2,0.03)
        # soft kick 1 & 3, shaker 16ths
        for k in (0,2):
            t=T(0.3); f=45+70*np.exp(-t*30); xk=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*12)
            add(mus,xk,a+k*BEAT,0.22)
        for k in range(16):
            t=T(0.05); xs=flt(rng.standard_normal(len(t)),6000,'high',3)*np.exp(-t*80)
            add(mus,xs,a+k*BEAT/4,0.02*(1.6 if k%2 else 1),0.3)
# fx library
def noise(d): return rng.standard_normal(int(SR*d))
def paper(d=0.45):
    t=T(d); x=flt(noise(d),[900,5000],'band')*np.sin(np.pi*t/d)**2; return x
def tick(): t=T(0.03); return flt(noise(0.03),3000,'high')*np.exp(-t*180)
def metal(f=1800,d=0.6):
    t=T(d); x=sum(a*np.sin(2*np.pi*f*r*t)*np.exp(-t*k) for r,a,k in [(1,1,9),(2.76,.6,14),(5.4,.35,20),(8.93,.2,26)])
    return x+0.4*flt(noise(d),4000,'high')*np.exp(-t*120)
def rumble(d):
    t=T(d); f=42*(1+0.04*np.sin(2*np.pi*0.7*t)); ph=2*np.pi*np.cumsum(f)/SR
    x=(2*((ph/(2*np.pi))%1)-1)+0.5*(2*((2*ph/(2*np.pi))%1)-1)
    x=flt(x,320,'low',4)*(0.7+0.3*np.sin(2*np.pi*7*t))
    x+=0.25*flt(noise(d),[150,600],'band')
    e=np.minimum(1,t/0.4)*np.minimum(1,(d-t)/0.5); return x*e
def crunch(d=0.35):
    t=T(d); x=flt(noise(d),[300,2500],'band')*(rng.random(len(t))>0.6)*np.exp(-t*8); return flt(x,4000,'low')
def pour(d=1.3):
    t=T(d); x=flt(noise(d),[200,1200],'band')*(0.6+0.4*np.sin(2*np.pi*9*t+np.sin(2*np.pi*3*t)))
    return x*np.sin(np.pi*t/d)**1.5
def knock():
    t=T(0.18); return (np.sin(2*np.pi*420*t)+0.5*np.sin(2*np.pi*870*t))*np.exp(-t*40)+0.3*flt(noise(0.18),2000,'high')*np.exp(-t*150)
def trickle(d=1.0):
    t=T(d); x=np.zeros(len(t))
    for _ in range(int(d*40)):
        i=rng.integers(0,len(t)-2400); f=rng.uniform(1200,3200); tt=T(0.05)
        x[i:i+len(tt)]+=np.sin(2*np.pi*f*tt*(1+tt*6))*np.exp(-tt*90)
    return x*np.sin(np.pi*t/d)
def buzz(d=0.55):
    t=T(d); x=flt(2*((120*t)%1)-1,[200,3000],'band')*(0.6+0.4*(rng.random(len(t))>0.5)); return x*np.sin(np.pi*t/d)
def hum(d):
    t=T(d); x=flt(noise(d),[300,1500],'band')*0.4+0.6*np.sin(2*np.pi*100*t); return x*np.minimum(1,t/0.4)*np.minimum(1,(d-t)/0.4)
def swipe(d=0.4):
    t=T(d); return flt(noise(d),[1500,6000],'band')*np.sin(np.pi*t/d)**2
def chime(ms,d=2.0):
    t=T(d); x=np.zeros(len(t))
    for j,m in enumerate(ms):
        tt=np.clip(t-j*0.08,0,None); f=nf(m); x+=(np.sin(2*np.pi*f*tt)+0.3*np.sin(2*np.pi*2.76*f*tt))*np.exp(-tt*3.5)*(t>=j*0.08)
    return x
def thud():
    t=T(0.6); f=50+50*np.exp(-t*20); return np.tanh(1.5*np.sin(2*np.pi*np.cumsum(f)/SR))*np.exp(-t*6)
def pencil(d):
    t=T(d); x=flt(noise(d),[2500,7000],'band')*(0.5+0.5*np.abs(np.sin(2*np.pi*3.3*t)))*(rng.random(len(t))>0.3); return x*np.minimum(1,t/0.1)*np.minimum(1,(d-t)/0.2)
S=STARTS
# hook: pencil drawing the plan
add(fx,pencil(2.4),0.3,0.06,-0.2); add(fx,pencil(1.2),1.6,0.04,0.3)
for i,s in enumerate(S):
    add(fx,paper(),s-0.15,0.18,0.3); add(fx,tick(),s,0.12)
# 1 read the plan: label ticks
for o in (0.9,1.2): add(fx,tick(),S[0]+o,0.18,0.4)
# 2 frame: column pops, then beam line
for k in range(9): add(fx,knock(),S[1]+0.2+k*0.12,0.07,-0.6+0.15*k)
add(fx,pencil(0.8),S[1]+1.3,0.05,0.2)
# 3 partitions: highlight swipe
add(fx,swipe(),S[2]+0.3,0.14,-0.3); add(fx,tick(),S[2]+0.9,0.15)
# 4 section: line, page turn, load arrows
add(fx,pencil(0.5),S[3]+0.3,0.05); add(fx,swipe(0.6),S[3]+1.0,0.18,0.4); add(fx,paper(0.6),S[3]+1.0,0.2,-0.3)
for k in range(4): add(fx,thud(),S[3]+1.7+k*0.18,0.08)
# 5 services: water and electric buzz
add(fx,trickle(1.1),S[4]+0.3,0.07,-0.3); add(fx,buzz(),S[4]+0.75,0.06,0.3); add(fx,hum(1.4),S[4]+1.3,0.04,0.2)
# 6 wall out, new beam in
for o in (0.2,0.45,0.7): add(fx,crunch(),S[5]+o,0.28,0.3*np.sin(o*7))
add(fx,rumble(0.9),S[5]+0.2,0.18)
add(fx,metal(900,0.8),S[5]+1.5,0.07); add(fx,thud(),S[5]+1.5,0.25)
for o in (1.8,2.3): add(fx,swipe(0.35),S[5]+o,0.1)
# 7 approval stamp
add(fx,thud(),S[6]+0.3,0.3); c=chime([74,78,81,86,90],2.4); add(fx,c,S[6]+0.35,0.07); add(vb,c,S[6]+0.35,0.08)
add(fx,paper(0.5),CTA-0.1,0.2); add(fx,knock(),CTA+0.4,0.12)
c=chime([62,66,69,74],3.0); add(mus,c,CTA+0.3,0.05); add(vb,c,CTA+0.3,0.06)
# reverb
irt=T(1.6); ir=np.stack([rng.standard_normal(len(irt)) for _ in (0,1)],1)*np.exp(-irt*3.5)[:,None]
wet=np.stack([fftconvolve(vb[:,k],flt(ir[:,k],5000,'low'))[:N] for k in (0,1)],1)*0.1
fx*=1.55
mix=mus+fx+wet
fo=np.ones(N); a=int((DUR-0.7)*SR); fo[a:]=np.linspace(1,0,N-a)**1.5; mix*=fo[:,None]
G=0.89/np.abs(mix).max()
for n,x in (("music_stem",(mus+wet*0.6)*fo[:,None]),("sfx_stem",(fx+wet*0.4)*fo[:,None]),("mix",mix)):
    wavfile.write(n+".wav",SR,(np.clip(x*G,-1,1)*32767).astype(np.int16))
for n in ("music_stem","sfx_stem"):
    sr,x=wavfile.read(n+".wav"); x=x.astype(float)/32767
    print(n,[round(20*np.log10(np.sqrt((x[int(a*sr):int((a+3.4)*sr)]**2).mean())+1e-9),1) for a in [0]+S+[CTA]])
