#!/bin/bash
# carrega.sh "only sets": loads the page once and shows only errors
cd "$(dirname "$0")"; bash mkshots.sh >/dev/null || exit 1; JOBS='[]' QX="only=$1" timeout 110 node render.mjs lab out/labt 0.1 2>&1 | grep -v "LOG fem\|LOG masc\|LOG bloco\|LOG hair\|404" | cut -c1-600 | head -12; echo "carregou"
