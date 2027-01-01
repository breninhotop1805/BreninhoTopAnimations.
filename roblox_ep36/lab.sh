#!/bin/bash
# lab.sh "0,1,2" [scale] -> out/lab_*.jpg
cd "$(dirname "$0")"; bash mkshots.sh >/dev/null || { node --check src/shots.js; exit 1; }; rm -rf out/lab; for k in 0 1; do L=$(python3 -c "import sys;print(','.join(sys.argv[1].split(',')[$k::2]))" $1); [ -n "$L" ] && QX=lab=1 timeout 110 node render.mjs stills $L out/lab ${2:-0.4} > out/lab$k.log 2>&1 & done; wait; grep -h "rror" out/lab?.log | head -5 | cut -c1-300; rm -f out/lab_?.jpg; python3 lab.py out/lab 400 5
