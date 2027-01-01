#!/bin/bash
# after the render: join -> sfx -> encode -> mux -> scans (background)
cd "$(dirname "$0")"; :
python3 quadros.py || { echo 'PAROU: cena cortada, refazer'; exit 1; }
bash join.sh; python3 sfx.py; python3 emenda.py && bash enc.sh && bash mux.sh
F=$(ls out/*_SO_NARRACAO.mp4 | head -1); F=${F/_SO_NARRACAO/}; python3 scan.py $F & python3 flicker.py $F > out/flick.txt 2>&1 & wait
rm -f out/final_*.jpg; ffmpeg -y -v error -i $F -vf "fps=2,scale=200:-1,tile=10x4" out/final_%d.jpg
ls -la out/*.mp4 | awk '{print $5,$9}'; ls out/final_*
