#!/bin/bash
# junta os planos, poe audio, legenda (de baixo pra cima) e gera as 2 entregas
set -e; cd "$(dirname "$0")"; O=out/v1; NOME=${NOME:-OS_MAIS_RAPIDOS_DE_CADA_FNAF}
n=$(ls $O/seg/*.mp4 | grep -v tmp | wc -l); [ $n -eq 62 ] || { echo "faltam planos: $n/62"; exit 1; }
ls $O/seg/*.mp4 | grep -v tmp | sort | sed "s#^#file '$PWD/#; s#\$#'#" > $O/lista.txt
ffmpeg -v error -y -f concat -safe 0 -i $O/lista.txt -c:v libx264 -preset medium -crf 12 -pix_fmt yuv420p -r 60 $O/video.mp4
ffprobe -v error -count_frames -select_streams v -show_entries stream=nb_read_frames -of csv=p=0 $O/video.mp4
python3 audio/titulos.py $O/video.mp4 $O/video_t.mp4
ffmpeg -v error -y -i $O/video_t.mp4 -i $O/aud/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 320k -shortest $O/com_audio.mp4
ffmpeg -v error -y -i $O/video_t.mp4 -i $O/aud/voz.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 320k -shortest $O/so_voz.mp4
DE_BAIXO=1 python3 ../tools/legendar.py $O/com_audio.mp4 $O/words.json $O/$NOME.mp4
DE_BAIXO=1 python3 ../tools/legendar.py $O/so_voz.mp4 $O/words.json $O/${NOME}_SO_NARRACAO.mp4
ls -la $O/$NOME*.mp4
