#!/bin/bash
# whole film in ONE file under the 400 MiB delivery limit: 2-pass H.265 from the original shots (out/list.txt) + mix / voice only
set -e; cd "$(dirname "$0")"; BR=${BR:-3080}; N=LONGO_01_PRISAO_DE_MONSTROS
X="bitrate=$BR:vbv-maxrate=20000:vbv-bufsize=30000:aq-mode=3:keyint=150:log-level=error:stats=out/x265.log"
C="-c:v libx265 -preset medium -pix_fmt yuv420p -tag:v hvc1 -an"
ffmpeg -y -v error -f concat -safe 0 -i out/list.txt $C -x265-params "$X:pass=1" -f null /dev/null; echo passada 1; date
ffmpeg -y -v error -f concat -safe 0 -i out/list.txt $C -x265-params "$X:pass=2" out/v265.mp4; echo passada 2; date
for q in ":mix" "_SO_NARRACAO:voz_st"; do ffmpeg -y -v error -i out/v265.mp4 -i out/${q##*:}.m4a -map 0:v -map 1:a -c copy -tag:v hvc1 -movflags +faststart out/$N${q%%:*}.mp4; done
rm -f out/x265.log*; ls -la out/$N*.mp4; for f in out/$N.mp4 out/${N}_SO_NARRACAO.mp4; do ffprobe -v error -show_entries stream=codec_name,width,height,start_time,duration,nb_frames -of csv=p=0 $f; done
