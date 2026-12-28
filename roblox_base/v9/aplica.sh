#!/bin/bash
# v9/aplica.sh <episode folder>: puts the v9 camera kit in an episode copied from roblox_ep52 (run once, right after the copy)
B="$(cd "$(dirname "$0")" && pwd)"; cd "$1" || exit 1; grep -q 'const CV =' src/parts/17_ep49.js && { echo 'ja aplicado'; exit 0; }
sed -i 's/const k = o.lin ? x.u : mix(x.u, eo(x.u), 0.5);/const k = o.lin ? x.u : CV(x.u);/; s/const k = mix(x.u, eo(x.u), 0.5); const d = dist/const k = CV(x.u); const d = dist/' src/parts/17_ep49.js
sed -i '1a\  const CV = u => 0.35 * u + 0.325 * (1 - Math.cos(Math.PI * cl(u))); /* camera curve measured in the 8 references: speed 0.35 at the cut, 1.37 in the middle */' src/parts/17_ep49.js
sed -i "3a import { Bd as Bd9, cyl as cyl9 } from './base.js'; import { tx as tx9 } from './tex.js';" src/parts/00_head.js
cp "$B/19_v9.js" src/parts/19_v9.js; grep -c 'CV(x.u)' src/parts/17_ep49.js; bash mkshots.sh
