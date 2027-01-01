#!/bin/bash
# ck.sh "names": continuous QA only on the named shots (2 procs)
cd "$(dirname "$0")"; bash mkshots.sh >/dev/null; python3 - "$1" > out/ck_r.txt <<'P'
import sys; from shotlist import shots; a=shots()+[(111.23,'')]
for i in range(len(a)-1):
    if a[i][1] in sys.argv[1].split(): print(a[i][0], a[i+1][0]-0.034)
P
xargs -P ${NP:-2} -L1 sh -c 'node render.mjs check $0 $1' < out/ck_r.txt 2>&1 | grep "LOG [A-Z_]* t=\|rror" | cut -c1-140 | awk '{k=$3" "$5" "$6" "$7; if(!(k in s)){s[k]=1; print}}' | head -40
