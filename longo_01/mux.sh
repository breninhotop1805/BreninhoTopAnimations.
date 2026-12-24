#!/bin/bash
# LONGO 01 audio mix (out/mix.wav, out/voz_st.wav). Voice ~-14.7 dB mean, music -5 dB, sfx bus 14-17 dB below the voice.
set -e; cd "$(dirname "$0")"; D=976.3; PG=${PG:-0.68}
ffmpeg -y -v error -i assets/voz_final.wav -af "pan=stereo|c0=c0|c1=c0,apad=whole_dur=$D" -t $D out/voz_st.wav
ffmpeg -y -v error -i out/sfx.wav -af "aformat=sample_rates=48000:channel_layouts=stereo,volume=$PG,acompressor=threshold=0.12:ratio=3:attack=5:release=180:makeup=1,alimiter=limit=0.32:level=disabled,volume=0.85,apad=whole_dur=$D" -t $D out/sfx_bus.wav
ffmpeg -y -v error -i out/voz_st.wav -stream_loop -1 -i assets/musica.wav -i out/sfx_bus.wav -filter_complex "[1:a]atrim=0:$D,asetpts=N/SR/TB,aformat=sample_rates=48000:channel_layouts=stereo,volume=-5dB,afade=t=in:d=0.3,afade=t=out:st=$(python3 -c "print($D-2.5)"):d=2.5[m];[0:a][m][2:a]amix=inputs=3:duration=first:normalize=0,alimiter=limit=0.95:level=disabled[o]" -map "[o]" -t $D out/mix.wav
for f in voz_st sfx_bus mix; do echo $f $(ffmpeg -hide_banner -i out/$f.wav -af volumedetect -f null - 2>&1 | grep -o "m[ae][xa][n_]*volume: [-0-9.]*"); done
ffmpeg -hide_banner -stream_loop -1 -t 900 -i assets/musica.wav -af "volume=-5dB,volumedetect" -f null - 2>&1 | grep mean_v
