#!/bin/bash
# ckp.sh : the whole video in 4 time slices, one browser at a time (safe with the render running); read with resumo.py
cd "$(dirname "$0")"; rm -f out/k_?.txt; D=157.32; for i in 0 1 2 3; do a=$((i*40)); b=$((i*40+40)); [ $i = 3 ] && b=$D; NP=1 bash ckr.sh $a $b > out/k_$i.txt 2>&1; done; grep -l "rror" out/k_?.txt | sed 's/^/CAIU: /'; wc -l out/k_?.txt | tail -1
