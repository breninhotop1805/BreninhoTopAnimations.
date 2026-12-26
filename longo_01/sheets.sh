#!/bin/bash
# sheets.sh A B END OUT FR : folha rapida
FROM=$1 TO=$2 END=$3 NP=${NP:-3} timeout 112 bash fast.sh out/$4 "${5:-0.5}" ${6:-0.22} 2>&1 | cut -c1-140
