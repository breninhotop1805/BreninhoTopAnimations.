#!/bin/bash
# folha.sh FROM TO out [frac] [scale] : sheet of a stretch of the video, in background-safe pieces
cd "$(dirname "$0")"; export FROM=$1 TO=$2; END=$(python3 - "$2" <<'P'
import sys; from shotlist import shots
L=[t for t,n in shots() if t>float(sys.argv[1])]; print(L[0] if L else 1016.00)
P
); export END; PER=${PER:-24} timeout 800 bash fast.sh $3 "${4:-0.5}" ${5:-0.22} > $3.log 2>&1; cut -c1-150 $3.log | head -40
