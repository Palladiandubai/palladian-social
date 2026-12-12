HOOK=4.5; SD=3.4; NST=8
STAGES=["Excavation","Footings","Columns and beams","Slabs","Blockwork","MEP services","Plaster and finishes","Handover"]
STARTS=[HOOK+i*SD for i in range(NST)]; CTA=HOOK+NST*SD; DUR=CTA+3.6
VO=[(0.3,4.2,"This is how a villa extension is built, step by step."),
 (STARTS[0]+0.25,STARTS[0]+3.0,"First, we excavate and level the ground."),
 (STARTS[1]+0.25,STARTS[1]+3.1,"Reinforced concrete footings carry the load."),
 (STARTS[2]+0.25,STARTS[2]+3.1,"Columns and beams form the structural frame."),
 (STARTS[3]+0.25,STARTS[3]+3.1,"Slabs are poured and left to cure."),
 (STARTS[4]+0.25,STARTS[4]+3.2,"Blockwork builds the walls, leaving openings for windows."),
 (STARTS[5]+0.25,STARTS[5]+3.2,"Plumbing, drainage and power go in before closing up."),
 (STARTS[6]+0.25,STARTS[6]+3.1,"Then plaster, render, glazing and finishes."),
 (STARTS[7]+0.25,STARTS[7]+3.2,"Snagged, checked and handed over, ready to live in."),
 (CTA+0.25,CTA+3.2,"Planning an extension? Save this and follow Palladian.")]
def chunks():
    out=[]
    for a,b,line in VO:
        ws=line.split(); L=[len(w)+2 for w in ws]; T=sum(L); t=a; cur=[]
        for i,(w,l) in enumerate(zip(ws,L)):
            d=(b-a)*l/T; cur.append((w,t,t+d)); t+=d
            if len(cur)>=4 or w[-1] in ".,?" or i==len(ws)-1: out.append(cur); cur=[]
    return out
