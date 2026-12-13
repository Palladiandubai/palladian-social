import json
from tl import *
html='''<!doctype html><html><head><meta charset="utf-8"><style>
*{margin:0;padding:0;box-sizing:border-box}
body{width:1080px;height:1920px;overflow:hidden;background:#000;font-family:Inter,sans-serif;color:#fff}
#c{position:absolute;left:0;top:0}
.shade{position:absolute;left:0;right:0;pointer-events:none}
#tg{top:0;height:620px;background:linear-gradient(180deg,rgba(0,0,0,.55),rgba(0,0,0,0))}
#bg{bottom:0;height:760px;background:linear-gradient(0deg,rgba(0,0,0,.55),rgba(0,0,0,0))}
#hdr{position:absolute;top:120px;left:64px;display:flex;align-items:center;gap:18px}
.tile{width:84px;height:84px;background:#fff;border-radius:18px;padding:8px;box-shadow:0 8px 24px rgba(0,0,0,.3)}.tile img{width:100%;height:100%;display:block}
.wm{font:800 34px/1 Montserrat;text-shadow:0 2px 10px rgba(0,0,0,.35)}.wm small{display:block;font:500 20px Inter;color:rgba(255,255,255,.8);margin-top:7px}
#head{position:absolute;top:250px;left:64px;right:64px;text-shadow:0 3px 18px rgba(0,0,0,.45)}
#stg{font:600 32px Inter;color:#9fe7a8}
#ttl{font:800 84px/1.04 Montserrat;letter-spacing:-1.5px;margin-top:8px}
#hook{position:absolute;top:250px;left:64px;right:64px;font:800 92px/1.04 Montserrat;letter-spacing:-2px;text-shadow:0 3px 18px rgba(0,0,0,.45)}
#hook em{font-style:normal;color:#9fe7a8}
#prog{position:absolute;left:64px;right:64px;top:1225px;display:flex;gap:10px}
#prog div{flex:1;height:8px;border-radius:8px;background:rgba(255,255,255,.28);overflow:hidden}#prog i{display:block;height:100%;width:0;background:linear-gradient(90deg,#3fb4ff,#5fe36c)}
#sub{position:absolute;left:60px;right:140px;top:1280px;display:flex;justify-content:center}
#subin{border-radius:20px;padding:20px 32px;font:800 56px/1.2 Montserrat;text-align:center;background:rgba(10,14,18,.62)}
#subin span{margin:0 .13em;display:inline-block}
#cta{position:absolute;top:1100px;left:0;right:0;display:flex;justify-content:center}
#cta div{background:#fff;color:#111a22;border-radius:100px;padding:26px 46px;font:800 40px Montserrat;display:flex;gap:18px;align-items:center;box-shadow:0 14px 40px rgba(0,0,0,.35)}
</style></head><body>
<canvas id="c"></canvas><div class="shade" id="tg"></div><div class="shade" id="bg"></div>
<div id="hdr"><div class="tile"><img src="logo.png"></div><div class="wm">Palladian<small>Contracting L.L.C.</small></div></div>
<div id="hook">From empty plot <em>to finished villa</em></div>
<div id="head"><div id="stg"></div><div id="ttl"></div></div>
<div id="prog"></div>
<div id="cta"><div><svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#26bc33" stroke-width="3" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>Follow @palladianuae</div></div>
<div id="sub"><div id="subin"></div></div>
<script>window.CFG=CFGDATA;window.SUB=SUBDATA;window.NAMES=NAMESDATA;</script>
<script type="importmap">{"imports":{"three":"./package/build/three.module.js"}}</script>
<script type="module">
import './scene.js';
const CFG=window.CFG,SUB=window.SUB,ST=CFG.ST,SD=CFG.SD,HOOK=CFG.HOOK,CTA=CFG.CTA;
const C=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),seg=(t,a,d)=>C((t-a)/d),eo=x=>1-Math.pow(1-x,3);
const eb=x=>{const c1=1.9,c3=c1+1;return x<=0?0:1+c3*Math.pow(x-1,3)+c1*Math.pow(x-1,2)};
const $=q=>document.querySelector(q);
const P=$('#prog');for(let i=0;i<8;i++){const d=document.createElement('div');d.innerHTML='<i></i>';P.appendChild(d)}
let last=-9;
window.F=function(t){
 window.R(t);
 const k=t<HOOK?-1:t>=CTA?8:Math.floor((t-HOOK)/SD);
 const hk=eo(seg(t,.2,.7));$('#hook').style.opacity=t<HOOK?hk*(1-seg(t,HOOK-.35,.35)):(t>=CTA?eo(seg(t,CTA+.1,.6)):0);
 if(t>=CTA&&last!==99){$('#hook').innerHTML='Built right, <em>from the ground up</em>';last=99}
 $('#hook').style.transform=`translateY(${(1-(t<HOOK?hk:eo(seg(t,CTA+.1,.6))))*40}px)`;
 if(k>=0&&k<8){const s=ST[k],hp=eo(seg(t,s,.45));$('#head').style.opacity=hp*(1-seg(t,s+SD-.2,.2));$('#head').style.transform=`translateY(${(1-hp)*36}px)`;
  if(k!==last){$('#stg').textContent=`Stage ${k+1} of 8`;$('#ttl').textContent=window.NAMES[k];last=k}}else $('#head').style.opacity=0;
 $('#prog').style.opacity=t<HOOK-.3?0:t>=CTA?1-seg(t,CTA,.4):eo(seg(t,HOOK-.3,.4));
 [...document.querySelectorAll('#prog i')].forEach((e,i)=>e.style.width=(t<ST[i]?0:t>=ST[i]+SD?100:100*(t-ST[i])/SD)+'%');
 const cp=seg(t,CTA+.6,.6);$('#cta').style.opacity=C(cp*3);$('#cta').style.transform=`scale(${eb(cp)})`;
 let cur=null;for(let i=0;i<SUB.length;i++){const c=SUB[i],a=c[0][1]-.08,e=(i+1<SUB.length&&SUB[i+1][0][1]-c[c.length-1][2]<.6)?SUB[i+1][0][1]-.08:c[c.length-1][2]+.35;if(t>=a&&t<e){cur=c;break}}
 const sb=$('#subin');if(!cur)sb.style.opacity=0;else{sb.innerHTML=cur.map(([w,a,e])=>`<span style="color:${t>=a?(t<e+.05?'#9fe7a8':'#fff'):'rgba(255,255,255,.45)'}">${w}</span>`).join('');const ap=eo(seg(t,cur[0][1]-.08,.18));sb.style.opacity=ap;}
 document.body.style.filter=`brightness(${1-eo(seg(t,CFG.DUR-.5,.5))})`;
 return true};
window.PAGE_READY=window.READY;
</script></body></html>'''
cfg=dict(ST=STARTS,SD=SD,HOOK=HOOK,CTA=CTA,DUR=DUR,RS=0.6667)
html=html.replace('CFGDATA',json.dumps(cfg)).replace('SUBDATA',json.dumps(chunks())).replace('NAMESDATA',json.dumps(STAGES))
open('index.html','w').write(html); print(DUR)
