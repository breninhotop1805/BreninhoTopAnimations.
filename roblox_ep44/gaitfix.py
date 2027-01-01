# gaitfix.py log... : reads LOG ESTEIRA lines and writes the step correction per (shot, character) in src/gait.js (merges)
import re,sys,json
from shotlist import shots as _s
S=_s(); p='src/gait.js'; G=json.loads(open(p).read().split('=',1)[1].strip().rstrip(';')); n=0; seen=set()
for f in sys.argv[1:]:
    for l in open(f):
        m=re.search(r'LOG ESTEIRA t=([\d.]+) (\S+) (corre|anda).*passada ([\d.]+)',l)
        if not m: continue
        t=float(m[1]); sh=[a for b,a in S if b<=t+1e-3][-1]; k=sh+'|'+m[2]
        if k in seen: continue
        seen.add(k); st=max(0.15,float(m[4])); G[k]=round(G.get(k,1)*st/(5.5 if m[3]=='corre' else 2.8),3); n+=1
open(p,'w').write('export const GAIT = '+json.dumps(G)+';\n'); print(n,'corrigidos',len(G))
