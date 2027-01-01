#!/bin/bash
# passe.sh N : N rounds of (jumps -> smoothing), then the whole check; one browser at a time
cd "$(dirname "$0")"; ./mkshots.sh >/dev/null
for r in $(seq 1 $1); do python3 geraliso.py; for i in 0 1 2 3 4 5; do ./trancos.sh "$(cat out/tn_$i)" > out/tr_$i.txt 2>&1; done; cat out/tr_[0-5].txt | awk '$NF>0.12' > out/tr_resto.txt; wc -l out/tr_resto.txt; done
./ckp.sh; python3 resumo.py '^(?!OCLUSAO|FORA_DO)'; python3 ../roblox_base/direcao.py 57 | cut -c1-200
