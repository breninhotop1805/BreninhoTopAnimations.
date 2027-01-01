#!/bin/bash
# ./folhas.sh "A 0:21" "B 21:40" ... : contact sheets, 3 frames a shot, one after another
for a in "$@"; do set -- $a; ./fo.sh $1 $2 "0.05 0.5 0.93" 9 0.2 | tail -1; done
