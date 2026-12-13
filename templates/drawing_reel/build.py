"""Drawing explainer reel: can this wall come out? Architect's sheet (light) theme."""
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
#head{position:absolute;top:290px;left:76px;right:76px}
#stg{font:600 30px Inter;color:#0078bf}
#ttl{font:800 74px/1.04 Montserrat;letter-spacing:-1.5px;margin-top:8px}
#hook{position:absolute;top:290px;left:76px;right:76px;font:800 70px/1.04 Montserrat;letter-spacing:-1.5px}
#hook small{display:block;font:600 30px Inter;color:#0078bf;letter-spacing:0;margin-bottom:10px}
#hook em{font-style:normal;color:#0078bf}
#draw{position:absolute;left:40px;top:485px;width:1000px;height:640px}
#tline{position:absolute;left:120px;right:120px;top:1140px;height:40px}
#tline .ln{position:absolute;left:0;right:0;top:19px;height:2px;background:rgba(17,26,34,.25)}
#tline .fill{position:absolute;left:0;top:18px;height:4px;background:linear-gradient(90deg,#0078bf,#26bc33)}
.nd{position:absolute;top:0;width:40px;height:40px;margin-left:-20px;border-radius:50%;border:2px solid rgba(17,26,34,.45);background:#f7f5f1;display:flex;align-items:center;justify-content:center;font:700 18px Inter;color:rgba(17,26,34,.6)}
.nd.on{background:#0078bf;color:#fff;border-color:#0078bf}
#cta{position:absolute;top:1080px;left:0;right:0;display:flex;justify-content:center}
#cta div{background:#111a22;color:#fff;box-shadow:0 14px 34px rgba(17,26,34,.25);border-radius:100px;padding:26px 46px;font:800 40px Montserrat;display:flex;gap:18px;align-items:center}
#sub{position:absolute;left:70px;right:150px;top:1215px;display:flex;justify-content:center}
#subin{border-radius:22px;padding:22px 34px;font:800 56px/1.2 Montserrat;text-align:center;background:rgba(17,26,34,.9);color:#fff;box-shadow:0 12px 30px rgba(17,26,34,.2)}
#subin span{margin:0 .13em;display:inline-block}
svg text{font-family:Inter;font-weight:600}
#notes{position:absolute;left:76px;right:76px;top:1480px;font:500 22px/1.4 Inter;color:rgba(17,26,34,.55);border-top:1.5px solid rgba(17,26,34,.3);padding-top:16px}
</style></head><body><div id="s"><div class="g1"></div><div class="g2"></div><div class="vig"></div><div class="frame"></div>
<div id="hdr"><div class="tile"><img src="LOGO"></div><div class="wm">Palladian<small>Contracting L.L.C.</small></div></div>
<div id="tb"><div>Drawing 02</div><div id="tbn">Ground floor, <b>plan</b></div></div>
<div id="hook"><small>Drawing explainer</small>Can this wall <em>come out?</em></div>
<div id="head"><div id="stg"></div><div id="ttl"></div></div>
<svg id="draw" viewBox="0 0 1000 640" fill="none" stroke-linecap="round" stroke-linejoin="round">
<defs>
<pattern id="soil" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V16" stroke="rgba(17,26,34,.22)" stroke-width="1.5"/></pattern>
<pattern id="conc" width="12" height="12" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1.2" fill="rgba(17,26,34,.5)"/><path d="M8 7l2 2" stroke="rgba(17,26,34,.4)" stroke-width="1"/></pattern>
<pattern id="blk" width="40" height="22" patternUnits="userSpaceOnUse"><path d="M0 21.5H40M20 0V11M0 11H40M0 11V22" stroke="rgba(17,26,34,.45)" stroke-width="1.3"/></pattern>
<marker id="ar" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#0078bf"/></marker>
<marker id="ak" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#1b2630"/></marker>
</defs>
<g id="plan">
 <g id="beams" stroke="#0078bf" stroke-width="3" stroke-dasharray="14 10" opacity="0"><path d="M150 50H850M150 300H850M150 550H850M150 50V550M500 50V550M850 50V550"/></g>
 <g stroke="#1b2630" stroke-width="12" stroke-linecap="butt">
  <path class="pw" pathLength="1" d="M150 50H850V550H150Z"/>
 </g>
 <g stroke="#1b2630" stroke-width="7" stroke-linecap="butt">
  <path class="pw" pathLength="1" d="M150 300H240"/><path class="pw" pathLength="1" d="M300 300H500"/>
  <path class="pw" pathLength="1" d="M500 50V160"/><path class="pw" pathLength="1" d="M500 220V550"/>
  <path class="pw" id="wL" pathLength="1" d="M500 300H640M700 300H850"/>
  <path class="pw" id="wP" pathLength="1" d="M325 300V440M325 500V550"/>
 </g>
 <g id="cols"></g>
 <g id="rooms" fill="rgba(17,26,34,.5)" font-size="24" text-anchor="middle">
  <text x="325" y="185" stroke="none" fill="rgba(17,26,34,.5)">Living</text><text x="675" y="185" stroke="none" fill="rgba(17,26,34,.5)">Kitchen</text>
  <text x="237" y="435" stroke="none" fill="rgba(17,26,34,.5)">Bedroom</text><text x="412" y="435" stroke="none" fill="rgba(17,26,34,.5)">Study</text><text x="675" y="435" stroke="none" fill="rgba(17,26,34,.5)">Majlis</text>
 </g>
 <g id="secl" opacity="0" stroke="#1b2630" stroke-width="3"><path d="M775 215V385" stroke-dasharray="18 6 4 6"/><path d="M775 215h40M775 385h40" marker-end="url(#ak)"/>
  <text x="840" y="225" fill="#1b2630" stroke="none" font-size="28" font-weight="700">A</text><text x="840" y="395" fill="#1b2630" stroke="none" font-size="28" font-weight="700">A</text></g>
</g>
<g id="sec" opacity="0">
 <rect x="60" y="560" width="880" height="60" fill="url(#soil)"/>
 <rect x="90" y="540" width="820" height="22" fill="url(#conc)" stroke="#1b2630" stroke-width="2.5"/>
 <rect x="130" y="140" width="30" height="400" fill="url(#conc)" stroke="#1b2630" stroke-width="2.5"/>
 <rect x="840" y="140" width="30" height="400" fill="url(#conc)" stroke="#1b2630" stroke-width="2.5"/>
 <rect x="90" y="110" width="820" height="30" fill="url(#conc)" stroke="#1b2630" stroke-width="2.5"/>
 <rect id="nbeam" x="160" y="140" width="680" height="0" fill="url(#conc)" stroke="#0078bf" stroke-width="3"/>
 <g id="wall"><rect x="480" y="140" width="40" height="400" fill="url(#blk)" stroke="#1b2630" stroke-width="2.5"/></g>
 <rect id="wallgh" x="480" y="140" width="40" height="400" stroke="rgba(17,26,34,.45)" stroke-width="2" stroke-dasharray="8 8" opacity="0"/>
 <g id="svc" stroke-width="6"><path class="sv" pathLength="1" d="M492 150V600" stroke="#0078bf"/><path class="sv" pathLength="1" d="M509 140V395" stroke="#26bc33"/></g>
 <rect id="sock" x="500" y="392" width="18" height="24" fill="#26bc33" opacity="0"/>
 <g id="ld1" stroke="#0078bf" stroke-width="5" marker-end="url(#ar)"><path class="la" pathLength="1" d="M400 20V96"/><path class="la" pathLength="1" d="M500 20V96"/><path class="la" pathLength="1" d="M600 20V96"/><path class="la" pathLength="1" d="M500 200V500"/></g>
 <g id="ld2" stroke="#0078bf" stroke-width="5" marker-end="url(#ar)"><path class="lb" pathLength="1" d="M480 168H190"/><path class="lb" pathLength="1" d="M520 168H810"/><path class="lb" pathLength="1" d="M110 200V500"/><path class="lb" pathLength="1" d="M890 200V500"/></g>
 <g id="stamp" opacity="0" transform="translate(800 330)"><circle r="50" fill="#26bc33"/><path d="M-20 1l13 13 27-29" stroke="#fff" stroke-width="8"/></g>
</g>
<g id="labels"></g>
</svg>
<div id="tline"><div class="ln"></div><div class="fill"></div></div>
<div id="cta"><div><svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#6ee87a" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5h16v11H9l-5 4z"/></svg>DM us your plan</div></div>
<div id="sub"><div id="subin"></div></div>
<div id="notes">Notes: simplified drawings for illustration. Every villa is different, so have an engineer check yours before any change.</div><div class="grain"></div></div>
<script>
const SUB=SUBDATA, ST=STARTS, NAMES=STAGENAMES, SD=SDV, HOOK=HOOKV, CTA=CTAV, NS_=NAMES.length;
const C=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),seg=(t,a,d)=>C((t-a)/d),eo=x=>1-Math.pow(1-x,3),eio=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
const eb=x=>{const c1=1.9,c3=c1+1;return x<=0?0:1+c3*Math.pow(x-1,3)+c1*Math.pow(x-1,2)};
const $=q=>document.querySelector(q),$$=q=>[...document.querySelectorAll(q)],NS='http://www.w3.org/2000/svg';
function mk(tag,at,par){const e=document.createElementNS(NS,tag);for(const k in at)e.setAttribute(k,at[k]);par.appendChild(e);return e}
const CP=[];[150,500,850].forEach(x=>[50,300,550].forEach(y=>CP.push(mk('rect',{x:x-15,y:y-15,width:30,height:30,fill:'#1b2630',stroke:'#1b2630','stroke-width':2},$('#cols')))));
// labels: [stage,delay,x,y,tx,ty,text,anchor,colour]
const LB=[[0,.9,150,240,190,262,'External wall','start','#26bc33'],[0,1.2,500,110,550,120,'Internal wall','start','#26bc33'],
[1,.9,500,300,565,252,'Column','start','#0078bf'],[1,1.2,680,550,720,610,'Beam line','start','#0078bf'],
[2,.9,325,380,280,612,'Blockwork partition','end','#26bc33'],
[3,.5,775,300,815,262,'Section','start','#0078bf',1.1],
[3,1.7,560,30,600,50,'Load from above','start','#0078bf'],[3,2.1,520,330,600,340,'Wall carrying load','start','#0078bf'],
[4,.9,492,470,400,470,'Drain pipe','end','#0078bf'],[4,1.3,509,250,600,250,'Power cables','start','#26bc33'],
[5,1.4,500,195,560,262,'New beam, sized by an engineer','start','#0078bf'],[5,2.0,110,350,190,420,'Load to the columns','start','#0078bf'],
[6,.9,760,350,660,470,'Approved drawings','end','#26bc33']];
const LG=LB.map(([s,dl,x,y,tx,ty,tx_,an,cl,en])=>{const g=mk('g',{opacity:0},$('#labels'));mk('circle',{cx:x,cy:y,r:6,fill:cl},g);
 mk('path',{d:`M${x} ${y}L${tx} ${ty}`,stroke:cl,'stroke-width':2,pathLength:1,class:'ld'},g);
 const bg=mk('rect',{fill:'rgba(251,250,247,.85)',rx:4},g);
 const t=mk('text',{x:tx+(an=='start'?8:-8),y:ty+9,fill:'#111a22','font-size':26,'text-anchor':an},g);t.textContent=tx_;return [s,dl,g,t,bg,en]});
const TL=$('#tline'),ND=[];for(let i=0;i<NS_;i++){const d=document.createElement('div');d.className='nd';d.style.left=(i/(NS_-1)*100)+'%';d.textContent=i+1;TL.appendChild(d);ND.push(d)}
let lastStage=-2,sized=false;
function R(t){
 if(!sized){LG.forEach(([s,dl,g,tx,bg])=>{g.setAttribute('opacity',1);const b=tx.getBBox();bg.setAttribute('x',b.x-6);bg.setAttribute('y',b.y-2);bg.setAttribute('width',b.width+12);bg.setAttribute('height',b.height+4)});sized=true}
 const k=t<HOOK?-1:t>=CTA?NS_:Math.floor((t-HOOK)/SD), s=k>=0&&k<NS_?ST[k]:0;
 // hook + plan draw-in
 const hk=eo(seg(t,.2,.7)); $('#hook').style.opacity=t<HOOK?hk*(1-seg(t,HOOK-.35,.35)):0; $('#hook').style.transform=`translateY(${(1-hk)*40}px)`;
 $$('.pw').forEach((e,i)=>{e.style.strokeDasharray=1;e.style.strokeDashoffset=1-eio(seg(t,.3+i*.28,1.2))});
 $('#rooms').style.opacity=eo(seg(t,2.6,.8));
 CP.forEach((c,i)=>{const q=eb(seg(t,ST[1]+.2+i*.12,.35));c.setAttribute('opacity',C(q*2));c.style.transformOrigin=`${c.x.baseVal.value+15}px ${c.y.baseVal.value+15}px`;c.style.transform=`scale(${q})`;c.setAttribute('fill',t>=ST[1]?'#0078bf':'#1b2630')});
 CP.forEach(c=>c.setAttribute('opacity',t<ST[1]?eo(seg(t,2.2,.6)):c.getAttribute('opacity')));
 if(t<ST[1])CP.forEach(c=>{c.style.transform='scale(1)'});
 $('#beams').setAttribute('opacity',eo(seg(t,ST[1]+1.3,.8)));
 // partition highlight
 const wp=$('#wP'),wl=$('#wL');
 wp.setAttribute('stroke',t>=ST[2]+.3&&t<ST[3]?'#26bc33':'#1b2630'); wp.setAttribute('stroke-width',t>=ST[2]+.3&&t<ST[3]?12:7);
 wl.setAttribute('stroke',t>=ST[3]+.2?'#0078bf':'#1b2630'); wl.setAttribute('stroke-width',t>=ST[3]+.2?12:7);
 $('#secl').setAttribute('opacity',eo(seg(t,ST[3]+.3,.4)));
 // plan -> section
 const x=eio(seg(t,ST[3]+1.0,.6)); $('#plan').setAttribute('opacity',1-x); $('#sec').setAttribute('opacity',x);
 $('#plan').style.transform=`translateY(${-30*x}px)`;$('#sec').style.transform=`translateY(${30*(1-x)}px)`;
 $('#tbn').innerHTML=t>=ST[3]+1.3?'Section <b>A-A</b>':'Ground floor, <b>plan</b>';
 // load arrows
 $$('.la').forEach((e,i)=>{e.style.opacity=t>ST[3]+1.7+i*.18?1:0;e.style.strokeDasharray=1;e.style.strokeDashoffset=1-eo(seg(t,ST[3]+1.7+i*.18,.6))});
 $('#ld1').setAttribute('opacity',1-seg(t,ST[4]+.1,.4)+ (t>=ST[5]?0:0));
 // services
 $$('.sv').forEach((e,i)=>{e.style.strokeDasharray=1;e.style.strokeDashoffset=1-eio(seg(t,ST[4]+.3+i*.4,1.0))});
 $('#sock').setAttribute('opacity',eo(seg(t,ST[4]+1.3,.3))*(1-seg(t,ST[5]+.1,.5)));
 $('#svc').setAttribute('opacity',1-seg(t,ST[5]+.1,.5));
 // remove wall, new beam
 const rw=seg(t,ST[5]+.2,.8); $('#wall').setAttribute('opacity',1-rw); $('#wall').style.transform=`translateY(${eio(rw)*30}px)`; $('#wallgh').setAttribute('opacity',rw);
 $('#nbeam').setAttribute('height',55*eo(seg(t,ST[5]+.9,.7)));
 $$('.lb').forEach((e,i)=>{e.style.opacity=t>ST[5]+1.8+(i>1?.5:0)?1:0;e.style.strokeDasharray=1;e.style.strokeDashoffset=1-eo(seg(t,ST[5]+1.8+(i>1?.5:0),.7))});
 // approval stamp
 const sp=seg(t,ST[6]+.3,.5);$('#stamp').setAttribute('opacity',C(sp*3));$('#stamp').setAttribute('transform',`translate(800 330) scale(${eb(sp)})`);
 // head
 if(k>=0&&k<NS_){const hp=eo(seg(t,s,.45));$('#head').style.opacity=hp*(1-seg(t,s+SD-.2,.2));$('#head').style.transform=`translateY(${(1-hp)*40}px)`;
  if(k!=lastStage){$('#stg').textContent=`Step ${k+1} of ${NS_}`;$('#ttl').textContent=NAMES[k];lastStage=k}} else $('#head').style.opacity=0;
 // labels
 LG.forEach(([si,dl,g,tx,bg,en])=>{const a=ST[si]+dl,b=ST[si]+(en||SD-.25);const q=eo(seg(t,a,.4))*(1-seg(t,b,.25));g.setAttribute('opacity',q);g.querySelector('.ld').style.strokeDasharray=1;g.querySelector('.ld').style.strokeDashoffset=1-eo(seg(t,a,.45))});
 // timeline
 const tp=eo(seg(t,HOOK-.4,.5));$('#tline').style.opacity=t>=CTA?1-seg(t,CTA,.3):tp;
 $('.fill').style.width=(k<0?0:Math.min(1,(t-HOOK)/(SD*(NS_-1))))*100+'%';
 ND.forEach((d,i)=>{d.className='nd'+(t>=ST[i]?' on':'');const q=t>=ST[i]?seg(t,ST[i],.35):1;d.style.transform=`scale(${t>=ST[i]?1+.35*Math.sin(Math.PI*q):1})`});
 // cta
 const cp=seg(t,CTA+.3,.6);$('#cta').style.opacity=C(cp*3);$('#cta').style.transform=`scale(${eb(cp)})`;
 if(t>=CTA){$('#hook').innerHTML='<small>Your project</small>Planning a <em>layout change?</em>';const q=eo(seg(t,CTA+.1,.6));$('#hook').style.opacity=q;$('#hook').style.transform=`translateY(${(1-q)*40}px)`;
  $('#draw').style.opacity=1-.75*seg(t,CTA,.5)} else $('#draw').style.opacity=1;
 $('#s').style.filter=`brightness(${1-eo(seg(t,DURV-.5,.5))})`;
 // subtitles
 let cur=null;for(let i=0;i<SUB.length;i++){const c=SUB[i],a=c[0][1]-.08,e=(i+1<SUB.length&&SUB[i+1][0][1]-c[c.length-1][2]<.6)?SUB[i+1][0][1]-.08:c[c.length-1][2]+.35;if(t>=a&&t<e){cur=c;break}}
 const sb=$('#subin');if(!cur)sb.style.opacity=0;else{sb.innerHTML=cur.map(([w,a,e])=>`<span style="color:${t>=a?(t<e+.05?'#6ee87a':'#fff'):'rgba(255,255,255,.45)'}">${w}</span>`).join('');const ap=eo(seg(t,cur[0][1]-.08,.18));sb.style.opacity=ap;sb.style.transform=`translateY(${(1-ap)*14}px)`}
}
</script></body></html>'''
html=(html.replace('SUBDATA',json.dumps(chunks())).replace('STARTS',json.dumps(STARTS)).replace('STAGENAMES',json.dumps(STAGES))
 .replace('SDV',str(SD)).replace('HOOKV',str(HOOK)).replace('CTAV',str(CTA)).replace('DURV',str(DUR)).replace('LOGO',logo))
open('reel.html','w').write(html)
print(DUR)
