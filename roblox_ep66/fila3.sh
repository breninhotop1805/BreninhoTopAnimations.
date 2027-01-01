#!/bin/bash
# fila3.sh [names.json] : NW workers (default 4; RECICLA = a worker restarts itself between shots when free memory < 2.5 GB) rendering shots into out/shots (resumable: stale locks/tmp are dropped first)
# memory limit of the shell is 14 GB and loading is the peak: workers start 40 s apart; a worker that crashes frees its own shot and starts again
cd "$(dirname "$0")"; mkdir -p out/shots; rm -f out/shots/*.lock out/shots/*.tmp.mp4
obra() { for v in $(seq 40); do CRF=${CRF:-17} DONO=$1 node render.mjs fila out/shots $2 > out/fila_$1.log 2>&1 && return; echo "obra $1 caiu ($v)"; for l in $(grep -l "^$1$" out/shots/*.lock 2>/dev/null); do rm -f $l ${l%.lock}.tmp.mp4; done; sleep 20; done; }
for i in $(seq ${NW:-4}); do obra $i $1 & sleep 40; done; wait; ls out/shots/*.mp4 | wc -l; tail -qn1 out/fila_?.log | cut -c1-200; df -h . | tail -1
