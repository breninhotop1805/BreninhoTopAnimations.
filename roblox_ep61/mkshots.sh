#!/bin/bash
cd "$(dirname "$0")"; { cat src/parts/00_head.js src/parts/1*.js src/parts/2*.js; python3 anchors.py; cat src/parts/99_tail.js; } > src/shots.js; cp src/shots.js out/_chk.mjs; node --check out/_chk.mjs || exit 1
if grep -q '  at(@' src/shots.js; then grep -n '  at(@' src/shots.js | cut -c1-80; exit 1; fi; echo ok
