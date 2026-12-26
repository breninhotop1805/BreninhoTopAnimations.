#!/bin/bash
# full.sh k n scale : stills at 3/50/93% of every shot, split in n parts (part k) -> out/fs
cd "$(dirname "$0")"; mkdir -p out/fs; TS=$(FR="0.03 0.5 0.93" python3 shotlist.py | python3 -c "
import sys; a=sys.stdin.read().strip().split(','); k,n=int('$1'),int('$2'); m=len(a); print(','.join(a[m*k//n:m*(k+1)//n]))"); node render.mjs stills $TS out/fs_$1 ${3:-0.24} > out/fs_$1.log 2>&1
