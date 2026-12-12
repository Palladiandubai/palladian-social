import json,base64
from tl import *
logo="data:image/png;base64,"+base64.b64encode(open('logo.png','rb').read()).decode()
html=r'''<html><head><style>
*{margin:0;padding:0;box-sizing:border-box}
body{width:1080px;height:1920px;overflow:hidden;font-family:Inter,sans-serif;color:#111a22}
#s{position:absolute;inset:0;overflow:hidden;background:radial-gradient(120% 90% at 50% 30%,#fbfaf7 0%,#f4f1ec 55%,#ebe6de 100%)}
.g1{position:absolute;inset:0;background-image:linear-gradient(rgba(20,40,60,.045) 1px,transparent 1px),linear-gradient(90deg,rgba(20,40,60,.045) 1px,transparent 1px);background-size:24px 24px}
.g2{position:absolute;inset:0;background-image:linear-gradient(rgba(20,40,60,.075) 1.5px,transparent 1.5px),linear-gradient(90deg,rgba(20,40,60,.075) 1.5px,transparent 1.5px);background-size:120px 120px}
.vig{position:absolute;inset:0;background:radial-gradient(90% 70% at 50% 45%,transparent 55%,rgba(120,100,70,.12) 100%)}
.grain{position:absolute;inset:0;opacity:.18;mix-blend-mode:multiply;background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='3'/></filter><rect width='300' height='300' filter='url(%23n)'/></svg>")}
.frame{position:absolute;left:36px;right:36px;top:110px;bottom:330px;border:2px solid rgba(17,26,34,.55)}
.frame:after{content:"";position:absolute;inset:10px;border:1px solid rgba(17,26,34,.2)}
#hdr{position:absolute;top:150px;left:76px;display:flex;align-items:center;gap:18px}
.tile{width:84px;height:84px;background:#fff;border-radius:18px;padding:8px;box-shadow:0 6px 18px rgba(40,30,20,.12);border:1px solid rgba(17,26,34,.08)}.tile img{width:100%;height:100%;display:block}
.wm{font-family:Montserrat;font-weight:800;font-size:34px;line-height:1}.wm small{display:block;font:500 20px Inter;color:rgba(17,26,34,.6);margin-top:7px}
#tb{position:absolute;top:150px;right:76px;border:1.5px solid rgba(17,26,34,.6);font-size:20px;line-height:1.35;color:rgba(17,26,34,.8);background:rgba(255,255,255,.5)}
#tb div{padding:8px 16px}#tb div+div{border-top:1.5px solid rgba(17,26,34,.35)}
#tb b{color:#0078bf;font-weight:600}
#head{position:absolute;top:300px;left:76px;right:76px}
#stg{font:600 30px Inter;color:#0078bf}
#ttl{font:800 82px/1.04 Montserrat;letter-spacing:-1.5px;margin-top:10px}
#hook{position:absolute;top:300px;left:76px;right:76px;font:800 82px/1.04 Montserrat;letter-spacing:-1.5px}
#hook small{display:block;font:600 30px Inter;color:#0078bf;letter-spacing:0;margin-bottom:10px}
#hook em{font-style:normal;color:#0078bf}
#draw{position:absolute;left:40px;top:470px;width:1000px;height:560px}
#tline{position:absolute;left:96px;right:96px;top:1085px;height:44px}
#tline .ln{position:absolute;left:0;right:0;top:21px;height:2px;background:rgba(17,26,34,.25)}
#tline .fill{position:absolute;left:0;top:20px;height:4px;background:linear-gradient(90deg,#0078bf,#26bc33)}
.nd{position:absolute;top:0;width:44px;height:44px;margin-left:-22px;border-radius:50%;border:2px solid rgba(17,26,34,.45);background:#f7f5f1;display:flex;align-items:center;justify-content:center;font:700 19px Inter;color:rgba(17,26,34,.6)}
.nd.on{background:#0078bf;color:#fff;border-color:#0078bf}
#cta{position:absolute;top:1070px;left:0;right:0;display:flex;justify-content:center}
#cta div{background:#111a22;color:#fff;box-shadow:0 14px 34px rgba(17,26,34,.25);border-radius:100px;padding:26px 46px;font:800 40px Montserrat;display:flex;gap:18px;align-items:center}
#sub{position:absolute;left:70px;right:150px;top:1215px;display:flex;justify-content:center}
#subin{border-radius:22px;padding:22px 34px;font:800 56px/1.2 Montserrat;text-align:center;background:rgba(17,26,34,.9);color:#fff;box-shadow:0 12px 30px rgba(17,26,34,.2)}
#subin span{margin:0 .13em;display:inline-block}
svg text{font-family:Inter;font-weight:600}
#notes{position:absolute;left:76px;right:76px;top:1480px;font:500 22px/1.4 Inter;color:rgba(17,26,34,.55);border-top:1.5px solid rgba(17,26,34,.3);padding-top:16px}
</style></head><body><div id="s"><div class="g1"></div><div class="g2"></div><div class="vig"></div><div class="frame"></div>
<div id="hdr"><div class="tile"><img src="LOGO"></div><div class="wm">Palladian<small>Contracting L.L.C.</small></div></div>
<div id="tb"><div>Drawing 01</div><div>Villa extension, <b>section</b></div></div>
<div id="hook"><small>Step by step</small>How a villa extension <em>is built</em></div>
<div id="head"><div id="stg"></div><div id="ttl"></div></div>
<svg id="draw" viewBox="0 170 1000 560" fill="none" stroke-linecap="round" stroke-linejoin="round">
<defs>
<pattern id="soil" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V16" stroke="rgba(17,26,34,.22)" stroke-width="1.5"/></pattern>
<pattern id="conc" width="12" height="12" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1.2" fill="rgba(17,26,34,.5)"/><path d="M8 7l2 2" stroke="rgba(17,26,34,.4)" stroke-width="1"/></pattern>
<filter id="glow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<clipPath id="pitc"><rect id="pitcr" x="455" y="515" width="0" height="100"/></clipPath>
</defs>
<rect x="0" y="520" width="1000" height="180" fill="url(#soil)" id="soilr"/>
<g id="pit" clip-path="url(#pitc)"><rect x="455" y="520" width="450" height="90" fill="#f2efe9"/><path d="M455 520V610H905V520" stroke="#1b2630" stroke-width="2.5" stroke-dasharray="10 8"/></g>
<rect id="backfill" x="455" y="520" width="450" height="90" fill="url(#soil)" opacity="0"/>
<path class="ex" pathLength="1" d="M0 520H1000" stroke="#1b2630" stroke-width="3"/>
<g id="exist" stroke="#1b2630" stroke-width="2.5" opacity=".8">
<path class="ex" pathLength="1" d="M60 520V240H440V520"/><path class="ex" pathLength="1" d="M50 240H450M60 380H440"/>
<path class="ex" pathLength="1" d="M100 290h90v55h-90zM250 290h130v55h-130zM100 430h80v60h-80zM240 420h60v100h-60z"/>
</g>
<text id="exlab" x="250" y="660" fill="rgba(17,26,34,.65)" font-size="24" text-anchor="middle">Existing villa</text>
<g id="blocks"></g>
<g id="foot"></g>
<g id="rebar" stroke="#0078bf" stroke-width="2.5"></g>
<g id="cols"></g>
<rect id="beam" x="465" y="352" width="0" height="23" fill="url(#conc)" stroke="#1b2630" stroke-width="2.5"/>
<rect id="gslab" x="465" y="503" width="0" height="17" fill="url(#conc)" stroke="#1b2630" stroke-width="2.5"/>
<rect id="rslab" x="452" y="336" width="0" height="17" fill="url(#conc)" stroke="#1b2630" stroke-width="2.5"/>
<g id="mep" stroke-width="5">
<path class="mp" pathLength="1" d="M480 513H880L905 528V600" stroke="#26bc33"/>
<path class="mp" pathLength="1" d="M893 500V395H700V430" stroke="#0078bf"/>
<path class="mp" pathLength="1" d="M478 392H620V425M620 392H712" stroke="#1b2630" stroke-dasharray="1"/>
<path class="mp" pathLength="1" d="M705 336V316H770V336M738 316V300" stroke="#0078bf"/>
</g>
<g id="fin" opacity="0">
<rect x="465" y="375" width="440" height="128" fill="rgba(0,120,191,.06)" stroke="#1b2630" stroke-width="2.5"/>
<rect x="555" y="400" width="90" height="60" fill="rgba(0,120,191,.22)" stroke="#1b2630" stroke-width="2.5"/><path d="M570 450l25-35M590 452l20-28" stroke="rgba(0,120,191,.7)" stroke-width="2"/>
<rect x="730" y="420" width="60" height="83" fill="rgba(38,188,51,.25)" stroke="#1b2630" stroke-width="2.5"/>
<path d="M452 336V316H915V336" stroke="#1b2630" stroke-width="2.5"/>
<path d="M945 520V430M945 440q-30-10-45 5M945 440q30-12 48 4M945 440q-18-24-42-22M945 440q20-25 44-20" stroke="#26bc33" stroke-width="3"/>
</g>
<g id="dim" opacity="0" stroke="#0078bf" stroke-width="2"><path d="M465 650H905M465 640V660M905 640V660M455 320V300M915 320V300"/><text x="685" y="685" fill="#0078bf" stroke="none" font-size="24" text-anchor="middle">New extension</text></g>
<g id="labels"></g>
<g id="stamp" opacity="0" transform="translate(860 230)"><circle r="44" fill="#26bc33"/><path d="M-18 1l12 12 24-26" stroke="#fff" stroke-width="7"/></g>
</svg>
<div id="tline"><div class="ln"></div><div class="fill"></div></div>
<div id="cta"><div><svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#6ee87a" stroke-width="3" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>Follow @palladianuae</div></div>
<div id="sub"><div id="subin"></div></div>
<div id="notes">Notes: typical sequence shown for a single-storey extension. Every project is built to its own approved drawings.</div><div class="grain"></div></div>
<script>
const SUB=SUBDATA, ST=STARTS, NAMES=STAGENAMES, SD=SDV, HOOK=HOOKV, CTA=CTAV;
const C=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),seg=(t,a,d)=>C((t-a)/d),eo=x=>1-Math.pow(1-x,3),eio=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
const eb=x=>{const c1=1.9,c3=c1+1;return x<=0?0:1+c3*Math.pow(x-1,3)+c1*Math.pow(x-1,2)};
const $=q=>document.querySelector(q),$$=q=>[...document.querySelectorAll(q)],NS='http://www.w3.org/2000/svg';
function mk(tag,at,par){const e=document.createElementNS(NS,tag);for(const k in at)e.setAttribute(k,at[k]);par.appendChild(e);return e}
// footings, columns, rebar
const FX=[470,640,815],CX=[491,661,836];
const feet=FX.map(x=>mk('rect',{x:x,y:610,width:70,height:0,fill:'url(#conc)',stroke:'#1b2630','stroke-width':2.5},$('#foot')));
const bars=FX.map(x=>mk('path',{d:`M${x+12} 600H${x+58}M${x+35} 600V540`,pathLength:1},$('#rebar')));
const cols=CX.map(x=>mk('rect',{x:x,y:570,width:28,height:0,fill:'url(#conc)',stroke:'#1b2630','stroke-width':2.5},$('#cols')));
// blocks
const open=[[555,645,400,460],[730,790,420,503]],BL=[];
for(let r=0;r<6;r++){const y=503-(r+1)*21.3;for(let x=465+(r%2?21:0)-(r%2?42:0);x<905;x+=42){const x0=Math.max(465,x),x1=Math.min(905,x+42);if(x1-x0<8)continue;
 if(open.some(o=>x1>o[0]&&x0<o[1]&&y+21.3>o[2]&&y<o[3]))continue;
 BL.push([mk('rect',{x:x0+1,y:y+1,width:x1-x0-2,height:19.3,stroke:'rgba(27,38,48,.85)','stroke-width':1.5,fill:'rgba(27,38,48,.04)'},$('#blocks')),r,x0])}}
// labels per stage: [stage,x,y,tx,ty,text,anchor]
const LB=[[0,680,565,560,672,'Excavated and levelled','start'],[1,505,590,300,600,'Pad footing','end'],[1,675,575,760,470,'Rebar cage','start'],
[2,505,420,520,232,'Column','start'],[2,700,363,760,290,'Beam','start'],[2,455,450,470,200,'Tie-in designed by the engineer','end'],
[3,600,345,560,290,'Roof slab','end'],[3,800,511,760,575,'Ground slab','start'],[4,600,482,620,672,'Blockwork','start'],[4,600,430,700,300,'Window opening','start'],
[5,700,513,720,575,'Drainage','start'],[5,893,450,975,290,'Water','end'],[5,540,392,520,232,'Power','start'],[5,738,316,760,262,'AC unit','start'],
[6,600,430,560,232,'Glazing','end'],[6,870,450,975,290,'Render','end'],[6,760,460,760,575,'Entrance','start']];
const LG=LB.map(([s,x,y,tx,ty,tx_,an])=>{const g=mk('g',{opacity:0},$('#labels'));mk('circle',{cx:x,cy:y,r:6,fill:'#26bc33'},g);
 mk('path',{d:`M${x} ${y}L${tx} ${ty}`,stroke:'#26bc33','stroke-width':2,pathLength:1,class:'ld'},g);
 const t=mk('text',{x:tx+(an=='start'?8:-8),y:ty-8,fill:'#111a22','font-size':26,'text-anchor':an},g);t.textContent=tx_;return [s,g]});
// timeline nodes
const TL=$('#tline'),ND=[];for(let i=0;i<8;i++){const d=document.createElement('div');d.className='nd';d.style.left=(i/7*100)+'%';d.textContent=i+1;TL.appendChild(d);ND.push(d)}
let lastStage=-2;
function R(t){
 const k=t<HOOK?-1:t>=CTA?8:Math.floor((t-HOOK)/SD), s=k>=0&&k<8?ST[k]:0, p=k>=0&&k<8?(t-s)/SD:0;
 const st=i=>t<ST[i]?0:t>=ST[i]+SD?1:(t-ST[i])/SD;
 // hook
 const hk=eo(seg(t,.2,.7)); $('#hook').style.opacity=t<HOOK?hk*(1-seg(t,HOOK-.35,.35)):0; $('#hook').style.transform=`translateY(${(1-hk)*40}px)`;
 $$('.ex').forEach((e,i)=>{e.style.strokeDasharray=1;e.style.strokeDashoffset=1-eio(seg(t,.3+i*.35,1.4))});
 $('#exlab').style.opacity=eo(seg(t,2.4,.6));
 // head
 if(k>=0&&k<8){const hp=eo(seg(t,s,.45));$('#head').style.opacity=hp*(1-seg(t,s+SD-.2,.2));$('#head').style.transform=`translateY(${(1-hp)*40}px)`;
  if(k!=lastStage){$('#stg').textContent=`Stage ${k+1} of 8`;$('#ttl').textContent=NAMES[k];lastStage=k}} else $('#head').style.opacity=0;
 // 1 excavation
 $('#pitcr').setAttribute('width',450*eio(st(0)<1?seg(t,ST[0]+.2,2.2):1));
 // 2 footings
 feet.forEach((f,i)=>{const q=eo(seg(t,ST[1]+.2+i*.3,.9));f.setAttribute('y',610-40*q);f.setAttribute('height',40*q)});
 bars.forEach((b,i)=>{b.style.strokeDasharray=1;b.style.strokeDashoffset=1-eo(seg(t,ST[1]+1.3+i*.25,.8))});
 // 3 columns + beam
 cols.forEach((c,i)=>{const q=eio(seg(t,ST[2]+.2+i*.25,1.2));c.setAttribute('y',570-218*q);c.setAttribute('height',218*q)});
 $('#beam').setAttribute('width',440*eio(seg(t,ST[2]+1.5,1.1)));
 // 4 slabs + backfill
 $('#backfill').setAttribute('opacity',.9*eo(seg(t,ST[3]+.1,.6)));$('#pit').style.opacity=1-eo(seg(t,ST[3]+.1,.6));
 $('#gslab').setAttribute('width',440*eio(seg(t,ST[3]+.3,1.2)));$('#rslab').setAttribute('width',466*eio(seg(t,ST[3]+1.4,1.3)));
 // 5 blocks
 BL.forEach(([e,r,x])=>{const q=eb(seg(t,ST[4]+.25+r*.42+(x-465)/440*.3,.3));e.style.opacity=C(q*2)*(1-.75*seg(t,ST[6]+.3,.8));e.style.transformOrigin=`${x+20}px 500px`;e.style.transform=`translateY(${(1-C(q))*-30}px)`});
 // 6 mep
 $$('.mp').forEach((e,i)=>{e.style.strokeDasharray=i==2?'0.012 0.012':1;e.style.strokeDashoffset=i==2?0:1-eio(seg(t,ST[5]+.25+i*.55,1.0));if(i==2)e.style.opacity=eo(seg(t,ST[5]+1.35,.6))});
 // 7 finishes
 $('#fin').setAttribute('opacity',eo(seg(t,ST[6]+.2,1.0)));
 // 8 handover
 const hv=seg(t,ST[7]+.2,.8); $('#dim').setAttribute('opacity',eo(hv)); const sp=seg(t,ST[7]+1.0,.5);
 $('#stamp').setAttribute('opacity',C(sp*3));$('#stamp').setAttribute('transform',`translate(860 230) scale(${eb(sp)})`);
 const gl=t>=ST[7]?.5+.5*Math.sin((t-ST[7])*3):0; ['#fin','#gslab','#rslab','#beam','#cols'].forEach(q=>$(q).style.filter=t>=ST[7]+.2?`drop-shadow(0 0 ${8+8*gl}px rgba(0,120,191,.45))`:'none');
 // labels
 LG.forEach(([si,g])=>{const a=ST[si]+.9,b=ST[si]+SD-.25;const q=eo(seg(t,a,.4))*(1-seg(t,b,.25));g.setAttribute('opacity',q);g.querySelector('.ld').style.strokeDasharray=1;g.querySelector('.ld').style.strokeDashoffset=1-eo(seg(t,a,.45))});
 // timeline
 const tp=eo(seg(t,HOOK-.4,.5));$('#tline').style.opacity=t>=CTA?1-seg(t,CTA,.3):tp;
 $('.fill').style.width=(k<0?0:Math.min(1,(t-HOOK)/(SD*7)))*100+'%';
 ND.forEach((d,i)=>{d.className='nd'+(t>=ST[i]?' on':'');const q=t>=ST[i]?seg(t,ST[i],.35):1;d.style.transform=`scale(${t>=ST[i]?1+.35*Math.sin(Math.PI*q):1})`});
 // cta
 const cp=seg(t,CTA+.3,.6);$('#cta').style.opacity=C(cp*3);$('#cta').style.transform=`scale(${eb(cp)})`;
 if(t>=CTA){$('#hook').innerHTML='<small>Your project</small>Planning an <em>extension?</em>';const q=eo(seg(t,CTA+.1,.6));$('#hook').style.opacity=q;$('#hook').style.transform=`translateY(${(1-q)*40}px)`}
 $('#s').style.filter=`brightness(${1-eo(seg(t,CTA+3.1,.5))})`;
 // subtitles
 let cur=null;for(let i=0;i<SUB.length;i++){const c=SUB[i],a=c[0][1]-.08,e=(i+1<SUB.length&&SUB[i+1][0][1]-c[c.length-1][2]<.6)?SUB[i+1][0][1]-.08:c[c.length-1][2]+.35;if(t>=a&&t<e){cur=c;break}}
 const sb=$('#subin');if(!cur)sb.style.opacity=0;else{sb.innerHTML=cur.map(([w,a,e])=>`<span style="color:${t>=a?(t<e+.05?'#6ee87a':'#fff'):'rgba(255,255,255,.45)'}">${w}</span>`).join('');const ap=eo(seg(t,cur[0][1]-.08,.18));sb.style.opacity=ap;sb.style.transform=`translateY(${(1-ap)*14}px)`}
}
</script></body></html>'''
html=(html.replace('SUBDATA',json.dumps(chunks())).replace('STARTS',json.dumps(STARTS)).replace('STAGENAMES',json.dumps(STAGES))
 .replace('SDV',str(SD)).replace('HOOKV',str(HOOK)).replace('CTAV',str(CTA)).replace('LOGO',logo))
open('reel.html','w').write(html)
print(DUR)
