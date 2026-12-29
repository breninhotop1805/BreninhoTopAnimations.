#!/bin/bash
# LONGO 02 audio mix + mux. voice (already processed: voz_final.wav, mean ~-14 dB) + music (-5 dB, fades) + SFX bus (limiter 0.42, volume 0.85)
set -e; cd "$(dirname "$0")"; D=1016.00
ffmpeg -y -v error -i assets/voz_final.wav -af "pan=stereo|c0=c0|c1=c0,apad=whole_dur=$D" -t $D out/voz_st.wav
ffmpeg -y -v error -i out/voz_st.wav -stream_loop -1 -i ../roblox_base/assets/music/numbers_slowed_underwater.wav -i out/sfx.wav -filter_complex \
 "[1:a]atrim=0:$D,asetpts=N/SR/TB,aformat=sample_rates=48000:channel_layouts=stereo,volume=-5dB,afade=t=in:d=0.3,afade=t=out:st=$(python3 -c "print($D-2.5)"):d=2.5[m];\
  [2:a]aformat=sample_rates=48000:channel_layouts=stereo,volume=1.35,acompressor=threshold=0.12:ratio=3:attack=5:release=180:makeup=1,alimiter=limit=0.42:level=disabled,volume=0.85,apad=whole_dur=$D[s];\
  [0:a][m][s]amix=inputs=3:duration=first:normalize=0,alimiter=limit=0.72:level=disabled[o]" -map "[o]" -t $D out/mix.wav
# 2 parts: enc.sh made out/p1.mp4 and out/p2.mp4, C = cut second
C=$(cat out/corte.txt)
muxa() { local F="anull"; [ $1 = voz_st ] && F="alimiter=limit=0.8:level=disabled"
  ffmpeg -y -v error -i out/$1.wav -t $C -af $F out/a1.wav; ffmpeg -y -v error -ss $C -i out/$1.wav -af $F out/a2.wav
  for k in 1 2; do ffmpeg -y -v error -i out/p$k.mp4 -i out/a$k.wav -map 0:v -map 1:a -c:v copy -c:a aac -aac_tns 0 -b:a 320k -movflags +faststart out/$2_PARTE$k.mp4; done; }
muxa mix LONGO_02_2027; muxa voz_st LONGO_02_2027_SO_NARRACAO; echo muxed
