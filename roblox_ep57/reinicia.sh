#!/bin/bash
# reinicia.sh "changed shots" : running workers keep the OLD code in memory. Stops my render workers, drops the changed shots, vigia.sh starts new workers
cd "$(dirname "$0")"; pkill -f "^node render.mjs fila out/shots"; sleep 2; rm -f out/shots/*.lock out/shots/*.tmp.mp4; for n in $1; do rm -f out/shots/$n.mp4; sed -i "/^$n$/d" out/visto.txt; done; ls out/shots/*.mp4 | wc -l
