#!/bin/bash
# whole-video review: first and last moments of every shot, 8 blocks
cd "$(dirname "$0")"; k=0; for r in "0 122" "122 244" "244 366" "366 488" "488 610" "610 732" "732 854" "854 976.2"; do set -- $r; k=$((k+1)); sed "s/timeout 400/timeout 1500/" fast.sh > fastl.sh; FROM=$1 TO=$2 END=$2 NP=3 PER=48 bash fastl.sh out/rv$k "0.03 0.94" 0.22 > out/rv$k.txt 2>&1; echo "bloco $k"; done
