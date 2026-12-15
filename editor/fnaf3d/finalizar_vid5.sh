#!/bin/bash
# video 5: junta os planos, cartelas+flash, audio, legenda (de baixo) -> 2 entregas
set -e; cd "$(dirname "$0")"; O=out/v5; NOME=${NOME:-A_VERDADEIRA_HISTORIA_DA_PUPPET}; W=../videos/fnaf3d_05_puppet_charlotte/words.json
q=$(wc -l < $O/queue.txt); n=$(ls $O/seg/*.mp4 | grep -v tmp | wc -l); [ $n -eq $q ] || { echo "faltam planos: $n/$q"; exit 1; }
ls $O/seg/*.mp4 | grep -v tmp | sort | sed "s#^#file '$PWD/#; s#\$#'#" > $O/lista.txt
ffmpeg -v error -y -f concat -safe 0 -i $O/lista.txt -c:v libx264 -preset veryfast -crf 12 -pix_fmt yuv420p -r 60 $O/video.mp4
python3 audio/titulos_vid5.py $O/video.mp4 $O/video_t.mp4
ffmpeg -v error -y -i $O/video_t.mp4 -i $O/aud/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 320k -shortest $O/com_audio.mp4
ffmpeg -v error -y -i $O/video_t.mp4 -i $O/aud/voz.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 320k -shortest $O/so_voz.mp4
DE_BAIXO=1 python3 ../tools/legendar.py $O/com_audio.mp4 $W $O/$NOME.mp4 &
DE_BAIXO=1 python3 ../tools/legendar.py $O/so_voz.mp4 $W $O/${NOME}_SO_NARRACAO.mp4 &
wait
ls -la $O/$NOME*.mp4
