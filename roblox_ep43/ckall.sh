#!/bin/bash
# ckall.sh : continuous QA of the WHOLE video in 3 processes (one line per problem). Exit text ends with TOTAL
cd "$(dirname "$0")"; D=$(python3 -c "import json;print(json.load(open('assets/words.json'))[-1][1])"); D=${1:-$D}; rm -f out/k_*.txt
for i in 0 1 2; do a=$(python3 -c "print(round($D*$i/3))"); b=$(python3 -c "print(round($D*($i+1)/3))"); [ $i = 2 ] && b=$D; NP=1 bash ckr.sh $a $b > out/k_$i.txt 2>&1 & sleep 1; done; wait; cat out/k_?.txt; echo TOTAL
grep -l "Target crashed\|Error:" out/ckr_*.txt 2>/dev/null | sed "s/^/CHECAGEM CAIU (refazer): /"
