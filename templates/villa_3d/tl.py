HOOK=3.6; SD=3.3; NST=8
STAGES=["Excavation","Foundations","Ground floor columns","First floor slab","Upper columns and roof","Blockwork","Scaffolding and render","Windows and landscaping"]
STARTS=[round(HOOK+i*SD,3) for i in range(NST)]; CTA=round(HOOK+NST*SD,3); DUR=round(CTA+4.4,3)
VO=[[0.3, 3.402, "From empty plot to finished villa. Here's how."], [3.8, 6.718, "First, excavation down to foundation level."], [7.1, 9.812, "Steel first, then concrete foundations."], [10.4, 13.193, "Columns are cast around steel cages."], [13.7, 16.688, "The first floor slab is poured and left to cure."], [17.0, 19.494, "Then the upper columns and the roof slab."], [20.3, 22.811, "Blockwork walls go up, course by course."], [23.6, 26.564, "Scaffolding goes up for plaster and render."], [26.9, 29.695, "Then windows, finishes and landscaping."], [30.4, 33.697, "Built right, from the ground up. Follow Palladian for more."]]
def _est(a,b,line): return b if b else a+len(line.split())/2.6
def chunks():
    out=[]
    for a,b,line in VO:
        b=_est(a,b,line)
        ws=line.split(); L=[len(w)+2 for w in ws]; T=sum(L); t=a; cur=[]
        for i,(w,l) in enumerate(zip(ws,L)):
            d=(b-a)*l/T; cur.append((w,t,t+d)); t+=d
            if len(cur)>=4 or w[-1] in ".,?" or i==len(ws)-1: out.append(cur); cur=[]
    return out
