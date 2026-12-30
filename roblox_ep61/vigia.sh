#!/bin/bash
# keeps 3 render workers alive (one may be killed for lack of memory); final passes clear stale locks until every shot exists
cd "$(dirname "$0")"; N=$(python3 -c "from shotlist import shots; print(len(shots()))")
while :; do
  [ $(ls out/shots/*.mp4 | grep -vc tmp) -ge $N ] && break
  A=$(pgrep -fc "^node render.mjs fila out/shots")
  if [ $A -eq 0 ]; then rm -f out/shots/*.lock out/shots/*.tmp.mp4; fi
  if [ $A -lt $(cat nw.txt) ]; then CRF=${CRF:-17} node render.mjs fila out/shots >> out/fila_v.log 2>&1 & sleep 25; fi
  for t in out/shots/*.tmp.mp4; do [ -f "$t" ] && [ $(( $(date +%s) - $(stat -c %Y "$t") )) -gt 900 ] && rm -f "$t" "${t%.tmp.mp4}.lock"; done
  sleep 20
done; echo TUDO; ls out/shots/*.mp4 | wc -l
