#!/bin/bash
# prova.sh t0 t1 out.mp4 [scale] : pequeno trecho em baixa para ver movimento (3 processos)
cd "$(dirname "$0")"; bash mkshots.sh >/dev/null || exit 1; for i in 0 1 2; do a=$(python3 -c "print(round(($1+($2-$1)*$i/3)*30)/30)"); b=$(python3 -c "print(round(($1+($2-$1)*($i+1)/3)*30)/30)"); RS=${4:-0.25} node render.mjs video out/pv_$i.mp4 $a $b > out/pv_$i.log 2>&1 & done; wait
printf "file pv_0.mp4\nfile pv_1.mp4\nfile pv_2.mp4\n" > out/pv.txt; ffmpeg -y -v error -f concat -safe 0 -i out/pv.txt -c copy $3; tail -qn1 out/pv_?.log
