#!/bin/bash
# after the render: count frames -> 2 parts encoded + sfx -> mux -> scans (background)
cd "$(dirname "$0")"; while pgrep -f "render.mjs fila out/shots" >/dev/null; do sleep 5; done
python3 quadros.py || { echo 'PAROU: cena cortada, refazer'; exit 1; }
[ -f out/sfx.wav ] && [ out/sfx.wav -nt sfx.py ] || python3 sfx.py
bash enc.sh && bash mux.sh
for k in 1 2; do F=out/LONGO_02_2027_PARTE$k.mp4; python3 scan.py $F & python3 flicker.py $F > out/flick$k.txt 2>&1 & done; wait
rm -f out/final_*.jpg; for k in 1 2; do ffmpeg -y -v error -i out/LONGO_02_2027_PARTE$k.mp4 -vf "fps=1,scale=330:-1,tile=8x16" out/final_${k}_%d.jpg; done
ls -la out/*PARTE*.mp4 | awk '{print $5,$9}'; ls out/final_*
