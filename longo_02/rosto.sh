#!/bin/bash
# rosto.sh : whole-film scan (about 80 s): face hidden by a hand or another head, everybody seen from the back, numbers mirrored
cd "$(dirname "$0")"; node -e "const f=require('fs').readFileSync('rosto.js','utf8').replace(/\n/g,' ');require('fs').writeFileSync('out/rosto1.js',f.replace(/FROM/g,'0').replace(/TO\b/g,'999'))"
choom -n 900 -- node render.mjs eval "$(cat out/rosto1.js)" > out/rosto.txt 2>&1; grep -v "LOG" out/rosto.txt | python3 -c "
import sys,json
for l in sys.stdin:
  try: print('\n'.join(json.loads(l)))
  except Exception: print(l[:300])"
