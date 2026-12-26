#!/bin/bash
# quick stills in 3 processes: qs.sh <dir> <t1,t2,...> [scale]
cd "$(dirname "$0")"; bash mkshots.sh >/dev/null || exit 1; rm -rf out/$1; for k in 0 1 2; do L=$(python3 -c "import sys;print(','.join(sys.argv[1].split(',')[$k::3]))" $2); [ -n "$L" ] && node render.mjs stills $L out/$1 ${3:-0.33} > out/$1.$k.log 2>&1 & done; wait
cat out/$1.?.log | grep "LOG [A-Z_]* t=\|rror" | sort -t= -k2 -n | uniq; python3 sheet.py out/$1 out/$1.jpg 30 >/dev/null; ls out/$1.jpg_*
