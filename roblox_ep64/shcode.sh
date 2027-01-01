#!/bin/bash
# shcode.sh "names" : prints the code of the shots
cd "$(dirname "$0")"; for n in $1; do grep -h "^  at(.*'$n', x =>" src/parts/4*.js | sed "s/.*\*\/ const u/$n: const u/"; echo; done
