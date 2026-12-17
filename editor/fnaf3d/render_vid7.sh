#!/bin/bash
# video 7: renderiza cada plano num mp4 proprio (N jobs em paralelo; pula os prontos) -> out/v7/seg
cd "$(dirname "$0")"; N=${N:-3}; mkdir -p out/v7/seg
for m in sbat sbrr sbbp ruin sbsr sbbo; do QX="map=$m" timeout 900 node render.mjs v3.html probe 2>/dev/null | python3 -c "
import json,sys; t=sys.stdin.read(); d=json.loads(t[t.find('['):])
for s in d: print('$m', s['a'], s['b'], s['name'])"; done | sort -k2 -n | awk '{print NR-1, $0}' > out/v7/queue.txt
cat out/v7/queue.txt
job() { i=$1; m=$2; a=$3; b=$4; n=$5; o=out/v7/seg/$(printf %02d $i)_$n.mp4
  [ -s $o ] && return
  QX="map=$m" timeout 14000 node render.mjs v3.html video $o.tmp.mp4 $a $b 60 > out/v7/seg/$i.log 2>&1 && mv $o.tmp.mp4 $o || echo "FALHOU $i $n" >> out/v7/seg/erros.txt; }
export -f job
grep -E " (${MAPS:-sbat|sbrr|sbbp|ruin|sbsr|sbbo}) " out/v7/queue.txt | xargs -P $N -L 1 bash -c 'job "$@"' _
echo FIM
