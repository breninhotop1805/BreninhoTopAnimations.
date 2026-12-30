#!/bin/bash
# lab.sh only out scale cols < jobs.json : one page load, many lab stills, glued in one sheet out/<out>.jpg
cd "$(dirname "$0")"; bash mkshots.sh >/dev/null || exit 1; rm -rf "out/$2"; J=$(cat); JOBS="$J" QX="only=$1" timeout ${TO:-118} node render.mjs lab out/$2 ${3:-0.4} 2>&1 | grep -v "LOG fem\|LOG masc\|LOG bloco\|LOG hair\|404" | cut -c1-500 | head -12
python3 - out/$2 out/$2.jpg ${4:-3} <<'P'
import sys, os; from PIL import Image
d, o, n = sys.argv[1], sys.argv[2], int(sys.argv[3]); F = sorted(os.listdir(d)); I = [Image.open(f'{d}/{f}') for f in F]; w, h = I[0].size; r = (len(I) + n - 1) // n; S = Image.new('RGB', (w * n, h * r))
for i, m in enumerate(I): S.paste(m, (i % n * w, i // n * h))
S.save(o, quality=92); print(o, S.size)
P
