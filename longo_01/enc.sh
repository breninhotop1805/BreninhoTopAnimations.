#!/bin/bash
# LONGO: shots in story order -> 2-pass x264 -> out/LONGO_01_PRISAO_DE_MONSTROS.mp4 (full mix) and _SO_NARRACAO.mp4 (same picture). BR = video bitrate
set -e; cd "$(dirname "$0")"; BR=${BR:-5500k}; N=out/LONGO_01_PRISAO_DE_MONSTROS
python3 - <<'P'
from shotlist import shots
import os,sys
S=shots(); m=[n for a,n in S if not os.path.exists(f'out/shots/{n}.mp4')]
print(len(S),'cenas; faltam',m)
if m: sys.exit(1)
open('out/list.txt','w').write(''.join(f"file 'shots/{n}.mp4'\n" for a,n in S))
P
O="-c:v libx264 -preset medium -b:v $BR -maxrate 14M -bufsize 22M -pix_fmt yuv420p -aq-mode 3"
ffmpeg -y -v error -f concat -safe 0 -i out/list.txt $O -pass 1 -passlogfile out/x264 -an -f null /dev/null
ffmpeg -y -v error -f concat -safe 0 -i out/list.txt -i out/mix.m4a -map 0:v -map 1:a $O -pass 2 -passlogfile out/x264 -c:a copy -movflags +faststart $N.mp4
ffmpeg -y -v error -i $N.mp4 -i out/voz_st.m4a -map 0:v -map 1:a -c copy -movflags +faststart ${N}_SO_NARRACAO.mp4
for f in $N.mp4 ${N}_SO_NARRACAO.mp4; do ls -la $f; ffprobe -v error -count_packets -select_streams v -show_entries stream=nb_read_packets,width,height,duration -of csv=p=0 $f; done; df -h . | tail -1
