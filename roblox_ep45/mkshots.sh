#!/bin/bash
cd "$(dirname "$0")"; { cat src/parts/00_head.js src/parts/1*.js; python3 anchors.py; cat src/parts/99_tail.js; } > src/shots.js; node --check src/shots.js && echo ok
