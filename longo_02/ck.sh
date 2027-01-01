#!/bin/bash
# ck.sh "names": continuous QA only on the named shots (NP processes, one browser each, several shots per browser)
cd "$(dirname "$0")"; bash mkshots.sh >/dev/null; rm -f out/ck_r.*; python3 - "$1" ${NP:-3} <<'P'
import sys, heapq; from shotlist import shots; a=shots()+[(1016.00,'')]; n=int(sys.argv[2]); W=[(0.0,i,[]) for i in range(n)]
R=[(a[i+1][0]-a[i][0],a[i][0],a[i+1][0]-0.034) for i in range(len(a)-1) if a[i][1] in sys.argv[1].split()]
for d,x,y in sorted(R,reverse=True): w=heapq.heappop(W); w[2].append(f'{x}:{y}'); heapq.heappush(W,(w[0]+d,w[1],w[2]))
for w in W:
    if w[2]: open(f'out/ck_r.{w[1]}','w').write(','.join(w[2]))
P
for f in out/ck_r.?; do node render.mjs check "$(cat $f)" > $f.log 2>&1 & done; wait
cat out/ck_r.*.log | grep "LOG [A-Z_]* t=\|rror\|ms/frame" | sed 's/check [0-9.:,-]*[^ ]*: /check: /' | cut -c1-150 | awk '{k=$3" "$5" "$6" "$7; if(!(k in s)){s[k]=1; print}}' | head -${MAX:-40}
