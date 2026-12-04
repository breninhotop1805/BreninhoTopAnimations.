#!/bin/bash
# renderiza cada plano (de out/v1/shots_all.json) num mp4 proprio; N jobs em paralelo; pula os ja prontos
cd "$(dirname "$0")"; N=${N:-3}; mkdir -p out/v1/seg
python3 -c "
import json; S=json.load(open('out/v1/shots_all.json'))
for i,s in enumerate(S): print(i, s['map'], s['a'], s['b'], s['name'])" > out/v1/queue.txt
job() { i=$1; m=$2; a=$3; b=$4; n=$5; o=out/v1/seg/$(printf %02d $i)_$n.mp4
  [ -s $o ] && return
  if [ "$n" = f1_chegada ]; then   # unico plano com desfoque de movimento: 300 fps -> media de 3 subquadros (obturador 180 graus) -> 60 fps
    QX="map=$m" timeout 14000 node render.mjs v1.html video $o.hi.mp4 $a $b 300 > out/v1/seg/$i.log 2>&1 && \
    ffmpeg -y -v error -i $o.hi.mp4 -vf "tmix=frames=3,select='not(mod(n\,5))',setpts=N/60/TB" -r 60 -c:v libx264 -crf 12 -preset slow -pix_fmt yuv420p $o.tmp.mp4 && rm $o.hi.mp4 && mv $o.tmp.mp4 $o || echo "FALHOU $i $n" >> out/v1/seg/erros.txt; return; fi
  QX="map=$m" timeout 7000 node render.mjs v1.html video $o.tmp.mp4 $a $b 60 > out/v1/seg/$i.log 2>&1 && mv $o.tmp.mp4 $o || echo "FALHOU $i $n" >> out/v1/seg/erros.txt; }
export -f job
cat out/v1/queue.txt | xargs -P $N -L 1 bash -c 'job "$@"' _
echo FIM
