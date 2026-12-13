import soundfile as sf, numpy as np, json
from kokoro_onnx import Kokoro
import tl
k=Kokoro("/home/claude/tts/kokoro-v1.0.onnx","/home/claude/tts/voices-v1.0.bin")
SR=24000; out=np.zeros(int(tl.DUR*SR)); newVO=[]
for i,(a,b,line) in enumerate(tl.VO):
    nxt=tl.VO[i+1][0] if i+1<len(tl.VO) else tl.DUR-0.4
    room=nxt-a-0.12
    for sp in (1.0,1.05,1.1,1.15):
        x,sr=k.create(line,voice="bm_george",speed=sp,lang="en-gb")
        nz=np.where(np.abs(x)>0.01)[0]; x=x[max(0,nz[0]-240):nz[-1]+1200]
        if len(x)/sr<=room: break
    i0=int(a*SR); out[i0:i0+len(x)]+=x[:len(out)-i0]
    newVO.append((round(a,3),round(a+len(x)/sr-0.05,3),line)); print(sp,round(len(x)/sr,2),round(room,2),line[:45])
sf.write("vo.wav",out,SR)
src=open('tl.py').read(); s0=src.index("VO=["); e0=src.index("def _est")
open('tl.py','w').write(src[:s0]+"VO="+json.dumps(newVO)+"\n"+src[e0:])
