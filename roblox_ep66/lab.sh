#!/bin/bash
# ./lab.sh outdir scale 'jobs json'   (jobs: [[i, "window.LJ=...", t],...])
cd "$(dirname "$0")"; mkdir -p "out/$1"; JOBS="$3" node render.mjs lab "out/$1" "$2" 2>&1 | grep -av "^$" | cut -c1-400 | grep -av "LOG fem\|LOG masc\|LOG bloco" | head -${LN:-30}
