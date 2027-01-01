#!/bin/bash
# trancos.sh "shots" : one-frame jumps of head or hand (a frame that moves > 0.05 more than both neighbours)
cd "$(dirname "$0")"; node render.mjs eval "$(python3 -c "import sys;print(open('trancos.js').read().replace('NOMES',sys.argv[1]).replace(chr(10),' '))" "$1")" 2>&1 | grep -v LOG | python3 -c "
import sys,json
for l in sys.stdin:
  try: print('\n'.join(json.loads(l)))
  except Exception: print(l[:300])"
