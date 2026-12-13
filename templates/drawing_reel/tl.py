HOOK=4.2; SD=4.0; NST=7
STAGES=["Read the plan","Find the frame","Spot the partitions","Cut a section","Look inside the wall","Plan a new load path","Approvals first"]
STARTS=[HOOK+i*SD for i in range(NST)]; CTA=HOOK+NST*SD; DUR=CTA+4.4
VO=[[0.3,
3.461,
"Thinking of removing|a wall?|Check the drawings first."],
[4.45,
7.31,
"On a floor plan,|most walls look the same."],
[8.45,
11.991,
"Columns and beams|carry the load|in a concrete frame."],
[12.45,
16.243,
"Many inside walls|are just partitions,|and can often move."],
[16.45,
19.444,
"But some walls carry|a slab or a beam above."],
[20.45,
24.161,
"Walls also hide drains,|pipes and cables to reroute."],
[24.45,
28.259,
"To remove one,|an engineer designs|a new load path."],
[28.45,
31.77,
"Get approvals in place|before any demolition starts."],
[32.5,
35.498,
"Send us your plan,|and we'll tell you|what's possible."]]
def chunks():
    out=[]
    for a,b,line in VO:
        ws=line.replace("|"," | ").split(); words=[w for w in ws if w!="|"]
        L=[len(w)+2 for w in words]; T=sum(L); t=a; cur=[]; j=0
        for w in ws:
            if w=="|":
                out.append(cur); cur=[]; continue
            d=(b-a)*L[j]/T; cur.append((w,t,t+d)); t+=d; j+=1
        if cur: out.append(cur)
    return out
