HOOK=4.5; SD=3.4; NST=8
STAGES=["Excavation","Footings","Columns and beams","Slabs","Blockwork","MEP services","Plaster and finishes","Handover"]
STARTS=[HOOK+i*SD for i in range(NST)]; CTA=HOOK+NST*SD; DUR=CTA+4.2
VO=[[0.3,
3.918,
"This is how a villa extension is built, step by step."],
[4.75,
7.405,
"First, we excavate and level the ground."],
[8.15,
11.098,
"Reinforced concrete footings carry the load."],
[11.55,
14.601,
"Columns and beams form the structural frame."],
[14.95,
17.248,
"Slabs are poured and left to cure."],
[18.35,
21.536,
"Blockwork walls go up, with openings for windows."],
[21.75,
24.76,
"Plumbing, drainage and power go in before closing up."],
[25.15,
28.233,
"Then plaster, render, glazing and finishes."],
[28.55,
31.629,
"Snagged, checked and handed over, ready to live in."],
[31.95,
35.288,
"Planning an extension? Save this and follow Palladian."]]
def chunks():
    out=[]
    for a,b,line in VO:
        ws=line.split(); L=[len(w)+2 for w in ws]; T=sum(L); t=a; cur=[]
        for i,(w,l) in enumerate(zip(ws,L)):
            d=(b-a)*l/T; cur.append((w,t,t+d)); t+=d
            if len(cur)>=4 or w[-1] in ".,?" or i==len(ws)-1: out.append(cur); cur=[]
    return out
