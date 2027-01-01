#!/bin/bash
# LONGO 02: joined shots -> 2 parts cut at a shot boundary, 2-pass x264 (~5.75 Mbps, <= 400 MB each)
set -e; cd "$(dirname "$0")"; BR=${BR:-5750k}; python3 corte.py
O="-c:v libx264 -preset medium -b:v $BR -maxrate 14M -bufsize 20M -pix_fmt yuv420p -aq-mode 3"
for k in 1 2; do
  ffmpeg -y -v error -f concat -safe 0 -i out/list$k.txt $O -pass 1 -passlogfile out/x$k -an -f null /dev/null
  ffmpeg -y -v error -f concat -safe 0 -i out/list$k.txt $O -pass 2 -passlogfile out/x$k -an out/p$k.mp4
done
echo encoded
