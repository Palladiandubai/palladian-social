import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
from scipy.io import wavfile
from tl import *
SR=48000; N=int(SR*DUR); rng=np.random.default_rng(5)
T=lambda d: np.arange(int(SR*d))/SR
def flt(x,f,k,o=2): return sosfilt(butter(o,f,k,fs=SR,output='sos'),x)
def add(buf,x,t,g=1.0,pan=0.0):
    i=int(t*SR)
    if i>=N or i<0: return
    x=x[:N-i]
    if x.ndim==1: x=np.stack([x*np.sqrt((1-pan)/2),x*np.sqrt((1+pan)/2)],1)*1.414
    buf[i:i+len(x)]+=x*g
nf=lambda m:440*2**((m-69)/12); noise=lambda d: rng.standard_normal(int(SR*d))
def fade(x,a=.05,b=.05):
    n=len(x); e=np.ones(n); A=int(a*SR); B=int(b*SR); e[:A]=np.linspace(0,1,A); e[n-B:]*=np.linspace(1,0,B); return x*e
mus=np.zeros((N,2)); fx=np.zeros((N,2)); amb=np.zeros((N,2)); vb=np.zeros((N,2))
S=STARTS
# ---- music: cinematic pad + pulse, Fmaj7 Am7 Dm7 Bbmaj7 at 90bpm
BEAT=60/90; BAR=4*BEAT
prog=[[53,57,60,64],[57,60,64,67],[50,53,57,60],[46,50,53,57]]
for b in range(int(DUR/BAR)+1):
    a=b*BAR; ch=prog[b%4]; t=T(BAR+.8); x=np.zeros(len(t))
    for m in ch:
        for dt in (-.06,.06): f=nf(m+dt); x+=np.sin(2*np.pi*f*t)+.4*np.sin(4*np.pi*f*t)+.15*np.sin(6*np.pi*f*t)
    x=flt(x,1800 if a<CTA else 2600,'low',2)*np.minimum(1,t/.6); x[-int(.8*SR):]*=np.linspace(1,0,int(.8*SR))
    add(mus,x,a,.018); add(vb,x,a,.012)
    if HOOK-.1<=a<CTA+BAR:
        for k in range(8):  # soft pulse 8ths
            tt=T(.3); f=nf(ch[0]-12); p=np.sin(2*np.pi*f*tt)*np.exp(-tt*9); add(mus,p,a+k*BEAT/2,.08)
        for k in (0,2):
            tt=T(.35); f=46+60*np.exp(-tt*30); add(mus,np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-tt*10),a+k*BEAT,.2)
        for k in range(8): tt=T(.04); add(mus,flt(noise(.04),7000,'high',3)*np.exp(-tt*90),a+k*BEAT/2+BEAT/4,.022,.25)
# CTA swell + piano-ish arpeggio
for j,m in enumerate([65,69,72,76,77,81]):
    tt=T(2.2); f=nf(m); p=(np.sin(2*np.pi*f*tt)+.3*np.sin(4*np.pi*f*tt)*np.exp(-tt*3))*np.exp(-tt*2.2); add(mus,p,CTA+.5+j*.16,.035); add(vb,p,CTA+.5+j*.16,.04)
# ---- ambience: wind + distant traffic for the whole build, evening birds at dusk
t=T(DUR); wind=flt(noise(DUR),[120,900],'band')*(0.6+0.4*np.sin(2*np.pi*.11*t)); add(amb,wind,0,.05,-.2)
traffic=flt(noise(DUR),[60,300],'band'); add(amb,traffic,0,.05,.3)
def bird(f0):
    tt=T(.18); f=f0*(1+.25*np.sin(2*np.pi*14*tt)); return np.sin(2*np.pi*np.cumsum(f)/SR)*np.sin(np.pi*tt/.18)**2
for k in range(14): add(amb,bird(rng.uniform(2800,4200)),S[7]+1.6+k*.38+rng.uniform(0,.2),.025,rng.uniform(-.7,.7))
# ---- fx library
def engine(d,f0=38,rev=None):
    tt=T(d); f=f0*(1+.05*np.sin(2*np.pi*.6*tt)) if rev is None else f0*(1+rev(tt)); ph=2*np.pi*np.cumsum(f)/SR
    x=sum(np.sin(k*ph)/k for k in range(1,9)); x=flt(x,500,'low',3)*(0.75+.25*np.sin(2*np.pi*8*tt))+.3*flt(noise(d),[100,700],'band')
    return fade(x,.4,.6)
def hyd(d):
    tt=T(d); f=520+260*np.sin(np.pi*tt/d); return fade(flt(np.sin(2*np.pi*np.cumsum(f)/SR)+.4*np.sin(4*np.pi*np.cumsum(f)/SR),[300,2500],'band'),.15,.2)
def crunch(d=.45): tt=T(d); return flt(flt(noise(d),[250,2500],'band')*(rng.random(len(tt))>.55),4000,'low')*np.exp(-tt*6)
def beep(): tt=T(.22); return np.sign(np.sin(2*np.pi*1050*tt))*.5*np.minimum(1,tt/.005)*(tt<.2)
def metal(f=1800,d=.6):
    tt=T(d); return sum(a*np.sin(2*np.pi*f*r*tt)*np.exp(-tt*k) for r,a,k in [(1,1,8),(2.76,.6,13),(5.4,.35,19),(8.93,.2,25)])+.3*flt(noise(d),4000,'high')*np.exp(-tt*120)
def knock(f=420): tt=T(.16); return (np.sin(2*np.pi*f*tt)+.5*np.sin(2*np.pi*2.1*f*tt))*np.exp(-tt*42)+.3*flt(noise(.16),2000,'high')*np.exp(-tt*160)
def hammer(): tt=T(.2); return (np.sin(2*np.pi*190*tt)*np.exp(-tt*30)+.6*flt(noise(.2),[800,4000],'band')*np.exp(-tt*70))
def pour(d): tt=T(d); return fade(flt(noise(d),[150,1100],'band')*(.6+.4*np.sin(2*np.pi*7*tt+np.sin(2*np.pi*2.3*tt))),.3,.4)
def mixer(d): tt=T(d); x=flt(noise(d),[60,400],'band')*(.7+.3*np.sin(2*np.pi*.9*tt))+.5*np.sin(2*np.pi*55*tt)*(.5+.5*np.sin(2*np.pi*.9*tt)); return fade(x,.5,.6)
def scrape(d=.35): tt=T(d); return flt(noise(d),[1800,6000],'band')*np.sin(np.pi*tt/d)**2
def craneM(d): tt=T(d); f=140+20*np.sin(2*np.pi*.3*tt); x=sum(np.sin(k*2*np.pi*np.cumsum(f)/SR)/k for k in range(1,6)); return fade(flt(x,[100,1500],'band'),.4,.4)
def drill(d=.7): tt=T(d); f=210+40*np.minimum(1,tt/.1); x=sum(np.sin(k*2*np.pi*np.cumsum(f)/SR)/k for k in range(1,12)); return fade(flt(x,[300,5000],'band')*(.8+.2*np.sin(2*np.pi*31*tt)),.03,.08)
def whoosh(d=.7): tt=T(d); return flt(noise(d),[400,3000],'band')*np.sin(np.pi*tt/d)**3
def tink(): tt=T(.8); return np.sin(2*np.pi*3100*tt)*np.exp(-tt*7)+.4*np.sin(2*np.pi*4650*tt)*np.exp(-tt*10)
def chime(ms,d=2.4):
    tt=T(d); x=np.zeros(len(tt))
    for j,m in enumerate(ms): q=np.clip(tt-j*.09,0,None); f=nf(m); x+=(np.sin(2*np.pi*f*q)+.3*np.sin(2*np.pi*2.76*f*q))*np.exp(-q*3)*(tt>=j*.09)
    return x
# hook: excavator approaches (engine rising, panning right->centre)
e=engine(S[0]+.3-.3,34,rev=lambda tt: .25*np.minimum(1,tt/2.5)); L=len(e); pan=np.linspace(.8,.1,L)
add(fx,np.stack([e*np.sqrt((1-pan)/2),e*np.sqrt((1+pan)/2)],1)*1.414,.3,.10)
for k in range(9): add(fx,metal(900+rng.uniform(-80,80),.25)*.4,.6+k*.32,.03,.5)  # track clanks
# S0-S1: digging
add(fx,engine(S[1]+1.6-S[0],40),S[0],.10,.1)
dig0=S[0]-10; per=2*np.pi/1.6
for k in range(-3,6):
    tc=S[0]+.1+(k*2*np.pi/1.6)
    if S[0]-.2<tc<S[1]+1.4: add(fx,hyd(1.1),tc,.035,.1); add(fx,crunch(),tc+1.1,.16,-.1); add(fx,crunch(.6),tc+2.6,.12,.4)
# excavator leaves with reversing beeper
for k in range(8): add(fx,beep(),S[1]+1.7+k*.42,.03,.5)
# S1: rebar + mixer + pour
for k in range(7): add(fx,metal(1600+rng.uniform(-200,300),.5),S[1]+.25+k*.2,.05,rng.uniform(-.6,.6))
add(fx,mixer(S[3]+1.5-(S[1]+1.1)),S[1]+1.1,.10,-.35); add(fx,pour(1.8),S[1]+1.4,.14,.1)
# S2: rebar, formwork hammering, pour
for k in range(5): add(fx,metal(1500+rng.uniform(-150,250),.45),S[2]+.85+k*.17,.045,rng.uniform(-.5,.5))
for k in range(8): add(fx,hammer(),S[2]+1.6+k*.19+rng.uniform(0,.05),.14,rng.uniform(-.6,.6))
add(fx,pour(1.0),S[2]+2.5,.12)
# S3: props clank, deck, pour
for k in range(8): add(fx,metal(1100+rng.uniform(-100,200),.4),S[3]+.15+k*.09,.04,rng.uniform(-.7,.7))
for k in range(5): add(fx,hammer(),S[3]+.65+k*.13,.1,rng.uniform(-.5,.5))
add(fx,pour(1.7),S[3]+1.2,.15,-.2)
# S4: crane motor + columns + roof pour
add(fx,craneM(3.0),S[4]-.4,.04,-.4)
for k in range(5): add(fx,metal(1500,.4),S[4]+.2+k*.18,.04,rng.uniform(-.5,.5))
for k in range(6): add(fx,hammer(),S[4]+.95+k*.16,.1,rng.uniform(-.5,.5))
add(fx,pour(1.6),S[4]+1.5,.14,.2)
# S5: blockwork knocks + trowel scrapes
for k in range(22): add(fx,knock(rng.uniform(380,470)),S[5]+.2+k*.145+rng.uniform(0,.04),.07,rng.uniform(-.7,.7))
for k in range(6): add(fx,scrape(),S[5]+.35+k*.5,.07,rng.uniform(-.5,.5))
# S6: scaffold clanks + render scrapes
for k in range(10): add(fx,metal(rng.uniform(650,900),.9),S[6]+.08+k*.07,.05,rng.uniform(-.8,.8)); add(vb,metal(700,.9),S[6]+.08+k*.07,.02)
for k in range(7): add(fx,scrape(.5),S[6]+1.0+k*.33,.08,rng.uniform(-.5,.5))
# S7: drill + glass + site clear whoosh
for k in range(3): add(fx,drill(.55),S[7]+.25+k*.45,.05,rng.uniform(-.4,.4))
for k in range(4): add(fx,tink(),S[7]+.35+k*.18,.025,rng.uniform(-.5,.5)); add(vb,tink(),S[7]+.35+k*.18,.02)
add(fx,whoosh(1.1),S[7]+.95,.12,0)
# stage transitions
for s in S[1:]+[CTA]: add(fx,whoosh(.6),s-.3,.05,.3)
c=chime([77,81,84,89],2.6); add(fx,c,CTA+.6,.04); add(vb,c,CTA+.6,.05)
# reverb
irt=T(1.8); ir=np.stack([rng.standard_normal(len(irt)) for _ in (0,1)],1)*np.exp(-irt*3.2)[:,None]
wet=np.stack([fftconvolve(vb[:,k],flt(ir[:,k],5000,'low'))[:N] for k in (0,1)],1)*.1
fo=np.ones(N); a=int((DUR-.8)*SR); fo[a:]=np.linspace(1,0,N-a)**1.5
music=(mus+wet*.6)*fo[:,None]; sfx=(fx*1.6+amb+wet*.4)*fo[:,None]
G=.89/np.abs(music+sfx).max()
for n,x in (("music_stem",music),("sfx_stem",sfx)): wavfile.write(n+".wav",SR,(np.clip(x*G,-1,1)*32767).astype(np.int16))
for n,x in (("music",music),("sfx",sfx)): print(n,[round(20*np.log10(np.sqrt(((x*G)[int(a*SR):int((a+3)*SR)]**2).mean())+1e-9),1) for a in [0]+S+[CTA]])
