#!/bin/bash
# fast.sh <out> <frac list "0.15 0.55 0.9"> ; FROM TO  -> several fractions in one browser batch per process
cd "$(dirname "$0")"; bash mkshots.sh >/dev/null || { node --check src/shots.js; exit 1; }; O=$1; SC=${3:-0.3}
TS=$(FR="$2" python3 shotlist.py)
rm -rf $O; for k in $(seq 0 $((${NP:-3}-1))); do L=$(python3 -c "import sys;print(','.join(sys.argv[1].split(',')[$k::${NP:-3}]))" $TS); [ -n "$L" ] && timeout 1500 node render.mjs stills $L $O $SC > $O.$k.log 2>&1 & done; wait
cat $O.?.log | grep "LOG [A-Z_]* t=\|rror" | sort -t= -k2 -n | uniq | cut -c1-150; python3 sheet.py $O $O.jpg ${PER:-30}
