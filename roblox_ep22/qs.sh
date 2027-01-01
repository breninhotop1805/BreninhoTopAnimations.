#!/bin/bash
# quick stills: qs.sh <dir> <t1,t2,...> [scale]
cd "$(dirname "$0")"; bash mkshots.sh >/dev/null || exit 1; rm -rf out/$1; node render.mjs stills $2 out/$1 ${3:-0.3} 2>&1 | grep "LOG [A-Z_]* t=\|Error" ; python3 sheet.py out/$1 out/$1.jpg 30 >/dev/null; ls out/$1.jpg_*
