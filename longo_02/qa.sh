#!/bin/bash
# qa.sh: fast continuous QA of the whole video, one test browser, compact list in out/q.txt
cd "$(dirname "$0")"; ./mkshots.sh > /dev/null || exit 1; for r in "0 250" "250 500" "500 760" "760 1016.0"; do set -- $r; NP=1 bash ckr.sh $1 $2 > out/k_$1.txt 2>&1; done
cat out/k_0.txt out/k_250.txt out/k_500.txt out/k_760.txt | sed 's/  */ /g' | grep -v "ms/frame" > out/q.txt; awk '{print $4}' out/q.txt | sort | uniq -c | sort -rn | head -${1:-30}
