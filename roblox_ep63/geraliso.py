# geraliso.py : adds to src/liso.js one smoothing entry per jump listed in out/tr_?.txt (> 0.12)
import re,glob,collections
p='src/liso.js'; s=open(p).read(); i=s.index('{ // EP59')+len('{ // EP59'); j=s.index('\n};',i)
D=collections.OrderedDict()
for m in re.finditer(r"^\s*(\w+): (\[.*\]),$",s[i:j],re.M): D[m[1]]=eval(m[2])
n=0
for f in sorted(glob.glob('out/tr_?.txt')):
    for l in open(f):
        q=l.split()
        if len(q)!=5 or float(q[4])<=.12: continue
        L=D.setdefault(q[0],[]); e=[q[1],int(q[2][1:]),.13 if q[3]=='cabeca' else .17]
        if not any(a[0]==e[0] and abs(a[1]-e[1])<4 for a in L): L.append(e); n+=1
s=s[:i]+'\n'+'\n'.join(f"  {k}: {v}," for k,v in D.items())+s[j:]
open(p,'w').write(s); print(n,'novos')
