#!/bin/bash
# ql.sh <out> "<name list>" "<fracs>" [scale] : stills of named shots
cd "$(dirname "$0")"; bash mkshots.sh > /dev/null || { node --check src/shots.js; exit 1; }
TS=$(python3 -c "
import sys; from shotlist import shots; a=shots()+[(float('${END:-974.95}'),'')]; N=sys.argv[1].split(); F=[float(f) for f in sys.argv[2].split()]
print(','.join(f'{min(a[i+1][0]-.034,a[i][0]+(a[i+1][0]-a[i][0])*f):.2f}' for i in range(len(a)-1) if a[i][1] in N for f in F))" "$2" "$3")
O=$1; rm -rf $O; for k in $(seq 0 $((${NP:-3}-1))); do L=$(python3 -c "import sys;print(','.join(sys.argv[1].split(',')[$k::${NP:-3}]))" $TS); [ -n "$L" ] && timeout 1700 node render.mjs stills $L $O ${4:-0.27} > $O.$k.log 2>&1 & done; wait
cat $O.?.log | grep "LOG [A-Z_]* t=\|rror" | sort -t= -k2 -n | uniq | cut -c1-150; python3 sheet.py $O $O.jpg 30
