#!/bin/bash
# audio mix + mux. voice (already processed: voz_final.wav, mean ~-14 dB) + music (-5 dB, fades) + SFX bus (limiter 0.42, volume 0.85)
set -e; cd "$(dirname "$0")"; D=156.15
ffmpeg -y -v error -i assets/voz_final.wav -af "pan=stereo|c0=c0|c1=c0,apad=whole_dur=$D" -t $D out/voz_st.wav
ffmpeg -y -v error -i out/voz_st.wav -stream_loop -1 -i ../roblox_base/assets/music/numbers_slowed_underwater.wav -i out/sfx.wav -filter_complex \
 "[1:a]atrim=0:$D,asetpts=N/SR/TB,aformat=sample_rates=48000:channel_layouts=stereo,volume=-5dB,afade=t=in:d=0.3,afade=t=out:st=$(python3 -c "print($D-2.5)"):d=2.5[m];\
  [2:a]aformat=sample_rates=48000:channel_layouts=stereo,volume=1.35,acompressor=threshold=0.12:ratio=3:attack=5:release=180:makeup=1,alimiter=limit=0.42:level=disabled,volume=0.85,apad=whole_dur=$D[s];\
  [0:a][m][s]amix=inputs=3:duration=first:normalize=0,alimiter=limit=0.72:level=disabled[o]" -map "[o]" -t $D out/mix.wav
for f in out/voz_st.wav; do :; done
ffmpeg -y -v error -i out/video_noaudio.mp4 -i out/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -aac_tns 0 -b:a 320k -movflags +faststart out/O_LADRAO_E_A_BRINCADEIRA_DE_ESTATUA.mp4
ffmpeg -y -v error -i out/video_noaudio.mp4 -i out/voz_st.wav -map 0:v -map 1:a -af alimiter=limit=0.8:level=disabled -c:v copy -c:a aac -aac_tns 0 -b:a 320k -movflags +faststart out/O_LADRAO_E_A_BRINCADEIRA_DE_ESTATUA_SO_NARRACAO.mp4
echo muxed
