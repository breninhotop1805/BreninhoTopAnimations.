#!/bin/bash
# fo.sh FROM TO name [fracs] [scale] : contact sheet + checks, compact
cd "$(dirname "$0")"; ./mkshots.sh | grep -v "^ok"; rm -rf out/$3 out/$3.*; NP=${NP:-3} timeout ${TO_:-119} bash folha.sh $1 $2 out/$3 "${4:-0.06 0.5 0.93}" ${5:-0.25} >/dev/null 2>&1
cat out/$3.*.log 2>/dev/null | grep "LOG\|rror\|LAB" | grep -v "LOG fem\|LOG masc\|LOG bloco\|LOG hair\|404\|FUNDO" | sed 's/\[page\] LOG //' | cut -c1-${W:-200} | sort -u | head -${N:-30}; ls out/$3*jpg
