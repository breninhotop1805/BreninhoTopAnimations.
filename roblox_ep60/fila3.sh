#!/bin/bash
# fila3.sh [names.json] : 3 workers rendering shots into out/shots (resumable: stale locks/tmp are dropped first)
cd "$(dirname "$0")"; mkdir -p out/shots; rm -f out/shots/*.lock out/shots/*.tmp.mp4; for i in 1 2 3; do CRF=${CRF:-17} node render.mjs fila out/shots $1 > out/fila_$i.log 2>&1 & sleep 5; done; wait; ls out/shots/*.mp4 | wc -l; tail -qn1 out/fila_?.log; df -h . | tail -1
