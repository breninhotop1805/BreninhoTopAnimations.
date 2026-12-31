#!/bin/bash
# ritmo.sh [t0 t1] : camera do filme inteiro em 3 processos, sem desenhar
cd "$(dirname "$0")"; bash mkshots.sh >/dev/null || exit 1; rm -f out/rit_?.json; a=${1:-0}; b=${2:-$(python3 -c "from shotlist import shots; print(shots()[-1][0]+4)")}
for i in 0 1 2; do [ "${NP:-1}" = 1 ] && wait; node ritmo.mjs $(python3 -c "print($a+($b-$a)*$i/3, $a+($b-$a)*($i+1)/3)") out/rit_$i.json & done; wait; python3 ritmo.py out/rit_?.json
