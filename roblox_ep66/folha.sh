#!/bin/bash
# folha.sh FROM TO "fracs" : quick sheet of a stretch, lists problems short
cd "$(dirname "$0")"; rm -f out/f.jpg_*; S=$SECONDS; FROM=$1 TO=$2 NP=3 bash fast.sh out/f "${3:-0.06 0.5 0.94}" 0.25 2>&1 | grep -v "OCLUSAO\|FUNDO_VAZIO" | cut -c1-${C:-165} | head -${N:-60}; echo $((SECONDS-S))s
