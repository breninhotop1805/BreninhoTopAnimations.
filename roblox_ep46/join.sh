#!/bin/bash
# join.sh : out/shots/*.mp4 in story order -> out/video.mp4 (no re-encode), checks count and frames
cd "$(dirname "$0")"; python3 -c "
from shotlist import shots
import os
S=shots(); m=[n for a,n in S if not os.path.exists(f'out/shots/{n}.mp4')]
print(len(S),'shots; missing',m); open('out/list.txt','w').write(''.join(f\"file 'shots/{n}.mp4'\n\" for a,n in S))"
ffmpeg -y -v error -f concat -safe 0 -i out/list.txt -c copy -movflags +faststart out/video.mp4 && ffprobe -v error -count_packets -select_streams v -show_entries stream=nb_read_packets,bit_rate,width,height -of csv out/video.mp4; ls -la out/video.mp4
