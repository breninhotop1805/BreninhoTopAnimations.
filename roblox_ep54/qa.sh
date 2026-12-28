#!/bin/bash
# qa.sh DUR : the whole pre-render QA in one go: ckall (contacts), zf (coplanar), cor (particle colours). Short summary at the end
cd "$(dirname "$0")"; ./ckall.sh $1 > out/ckall.txt 2>&1
for m in zf cor; do rm -f out/${m}_?.txt; for i in 0 1 2; do node render.mjs $m $i 3 > out/${m}_$i.txt 2>&1 & done; wait; done
grep -v "${2:-NADA}" out/ckall.txt | sed 's/  */ /g' | cut -c1-150
for m in zf cor; do echo "== $m"; cat out/${m}_?.txt | sort | uniq -c | sort -rn | head -${3:-60} | cut -c1-200; done
python3 ../roblox_base/direcao.py | tee out/direcao.txt  # camera, acting and scenery against EP47/EP48
