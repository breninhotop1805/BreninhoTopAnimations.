import re,sys
from shotlist import shots as S
S=S(); D={}
for l in open('out/chk_all.txt'):
    m=re.search(r'LOG (\w+) t=([\d.]+) (.*)',l)
    if not m: continue
    t=float(m[2]); n=[b for a,b in S if a<=t+1e-3][-1]; st=[a for a,b in S if b==n][0]
    g=re.search(r'ndc=(-?[\d.]+),(-?[\d.]+)',m[3]); k=(n,m[1],m[3].split(' ndc')[0][:60] if g else re.sub(r'[\d.]+','#',m[3])[:70])
    d=D.setdefault(k,dict(t=[],x=[],y=[],e=m[3][:150])); d['t'].append(round(t-st,2))
    if g: d['x'].append(float(g[1])); d['y'].append(float(g[2]))
for (n,k,w),d in D.items():
    r=f"L{d['t'][0]}-{d['t'][-1]} n{len(d['t'])}"
    print(n,k,r, (w+f" x[{min(d['x'])},{max(d['x'])}] y[{min(d['y'])},{max(d['y'])}]") if d['x'] else d['e'])
