#!/bin/bash
# after the render: sfx -> encode -> mux -> checks (runs in background)
cd "$(dirname "$0")"; while pgrep -f "render.mjs frames out/fr out/r_" >/dev/null; do sleep 5; done
echo "frames $(ls out/fr | wc -l)"; python3 sfx.py; bash enc.sh && bash mux.sh
F=$(ls out/*_SO_NARRACAO.mp4 | head -1); F=${F/_SO_NARRACAO/}; python3 scan.py $F
ffmpeg -y -v error -i $F -vf "fps=1/1.75,scale=190:-1,tile=10x4" out/final_%d.jpg
for f in out/voz_st.wav; do ffmpeg -i $f -af volumedetect -f null - 2>&1 | grep mean; done
ffmpeg -i out/sfx.wav -af "volume=5.0,acompressor=threshold=0.05:ratio=4:attack=5:release=180:makeup=2.5,alimiter=limit=0.32:level=disabled,volume=0.85,volumedetect" -f null - 2>&1 | grep "mean\|max"
ls -la out/*.mp4 | awk '{print $5,$9}'; ls out/final_*
