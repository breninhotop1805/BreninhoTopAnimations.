#!/bin/bash
# video 3: renderiza cada plano num mp4 proprio (N jobs em paralelo; pula os prontos) -> out/v3/seg
cd "$(dirname "$0")"; N=${N:-3}; mkdir -p out/v3/seg
for m in pz; do QX="map=$m" timeout 900 node render.mjs v3.html probe 2>/dev/null | python3 -c "
import json,sys; t=sys.stdin.read(); d=json.loads(t[t.find('['):])
for s in d: print('$m', s['a'], s['b'], s['name'])"; done | sort -k2 -n | awk '{print NR-1, $0}' > out/v3/queue.txt
cat out/v3/queue.txt
job() { i=$1; m=$2; a=$3; b=$4; n=$5; o=out/v3/seg/$(printf %02d $i)_$n.mp4
  [ -s $o ] && return
  QX="map=$m" timeout 14000 node render.mjs v3.html video $o.tmp.mp4 $a $b 60 > out/v3/seg/$i.log 2>&1 && mv $o.tmp.mp4 $o || echo "FALHOU $i $n" >> out/v3/seg/erros.txt; }
export -f job
grep -E " (${MAPS:-pz}) " out/v3/queue.txt | xargs -P $N -L 1 bash -c 'job "$@"' _
echo FIM
