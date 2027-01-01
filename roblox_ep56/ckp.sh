#!/bin/bash
# ckp.sh: two whole-video sheets in parallel; logs to out/g1.txt out/g2.txt
cd "$(dirname "$0")"; M=${1:-60}; (NP=2 bash folha.sh 0 $M out/g1 "${2:-0.5}" 0.2 > out/g1.txt) & (NP=2 bash folha.sh $M 125.0 out/g2 "${2:-0.5}" 0.2 > out/g2.txt) & wait; cat out/g1.txt out/g2.txt | grep -v "PRIMEIRO_P"
