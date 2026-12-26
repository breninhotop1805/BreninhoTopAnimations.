#!/bin/bash
# ckr.sh FROM TO : continuous QA of a time range in 3 parallel processes, one line per (shot, problem)
cd "$(dirname "$0")"; bash mkshots.sh >/dev/null || { node --check src/shots.js; exit 1; }; N=${NP:-3}; O=out/ckr_$1; for i in $(seq 0 $((N-1))); do a=$(python3 -c "print(round(($1+($2-$1)*$i/$N)*30)/30)"); b=$(python3 -c "print(round(($1+($2-$1)*($i+1)/$N)*30)/30)"); node render.mjs check $a $b > $O.$i.log 2>&1 & done; wait
cat $O.?.log | grep -v "LOG \(fem\|masc\|bloco\) " > $O.txt; rm -f $O.?.log; grep "ms/frame\|rror" $O.txt | cut -c1-200
python3 - $O.txt <<'PY'
import re, collections, sys
from shotlist import shots as _s; S=_s(); C=collections.OrderedDict()
def sh(t): return [n for a,n in S if a<=t+1e-3][-1]
for l in open(sys.argv[1]):
    m=re.search(r'LOG (\S+) t=([\d.]+) (.*)',l)
    if not m: continue
    t=float(m.group(2)); k=(sh(t), m.group(1), re.sub(r'(?<![A-Za-z])-?[\d.]+','',m.group(3))[:62]); C.setdefault(k,[t,t,0,m.group(3)[-34:]]); C[k][1]=t; C[k][2]+=1
for k,v in sorted(C.items(), key=lambda q:q[1][0]): print(f'{k[0]:11s} {v[0]:.2f}-{v[1]:.2f} x{v[2]:<3d} {k[1]} {k[2]} | {v[3]}')
print(len(C),'problemas')
PY
