#!/bin/bash
# whole-video QA in chunks -> out/qaall.txt
cd "$(dirname "$0")"; : > out/qaall.txt
for r in "0 110" "110 220" "220 330" "330 440" "440 550" "550 660" "660 770" "770 880" "880 976.2"; do set -- $r; echo "== $1 $2" >> out/qaall.txt; bash ckr.sh $1 $2 >> out/qaall.txt 2>&1; done; echo FIM >> out/qaall.txt
