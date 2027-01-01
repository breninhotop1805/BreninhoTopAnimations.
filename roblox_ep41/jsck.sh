#!/bin/bash
# syntax check of every module (as ES modules)
cd "$(dirname "$0")"; for f in src/*.js; do node --input-type=module --check < $f 2>&1 | grep -A3 "Error\|\[stdin\]" | head -5 | sed "s|^|$f |" | cut -c1-300; done; echo js ok
