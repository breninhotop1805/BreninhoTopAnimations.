#!/bin/bash
# video 6: renderiza cada plano num mp4 proprio (N jobs em paralelo; pula os prontos) -> out/v6/seg
cd "$(dirname "$0")"; N=${N:-3}; mkdir -p out/v6/seg
for m in bico sonho; do QX="map=$m" timeout 900 node render.mjs v3.html probe 2>/dev/null | python3 -c "
import json,sys; t=sys.stdin.read(); d=json.loads(t[t.find('['):])
for s in d: print('$m', s['a'], s['b'], s['name'])"; done | sort -k2 -n | awk '{print NR-1, $0}' > out/v6/queue.txt
cat out/v6/queue.txt
job() { i=$1; m=$2; a=$3; b=$4; n=$5; o=out/v6/seg/$(printf %02d $i)_$n.mp4
  [ -s $o ] && return
  QX="map=$m" timeout 14000 node render.mjs v3.html video $o.tmp.mp4 $a $b 60 > out/v6/seg/$i.log 2>&1 && mv $o.tmp.mp4 $o || echo "FALHOU $i $n" >> out/v6/seg/erros.txt; }
export -f job
grep -E " (${MAPS:-bico|sonho}) " out/v6/queue.txt | xargs -P $N -L 1 bash -c 'job "$@"' _
echo FIM
