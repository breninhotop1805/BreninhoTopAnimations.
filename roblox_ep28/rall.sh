#!/bin/bash
# resumable full render in 2 processes: frames -> out/fr/f%05d.jpg
cd "$(dirname "$0")"
for p in a b c; do RS=0.8 nohup node render.mjs frames out/fr out/r_$p.json > out/r_$p.log 2>&1 & done
wait
