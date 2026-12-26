import json,glob,collections
R=[r for f in sorted(glob.glob('out/ff_[0-9].json')) for r in json.load(open(f))]
D=collections.defaultdict(list)
for r in R: D[r[1]].append(r)
def sc(v):   # persistence at one screen spot
    c=collections.Counter((round(r[4]*8),round(r[5]*6)) for r in v); return c.most_common(1)[0]
L=sorted(D.items(),key=lambda z:-sum(r[2] for r in z[1]))
for n,v in L[:40]: m=max(v,key=lambda r:r[2]); print(n,'quadros',len(v),'soma',sum(r[2] for r in v),'pico',m[0],m[2],'xy',m[4],m[5],'repete',sc(v))
