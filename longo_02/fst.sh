#!/bin/bash
# fst.sh "name1 name2" "fracs" out.jpg [scale] [cols]
cd "$(dirname "$0")"; bash mkshots.sh >/dev/null || exit 1; D=out/st_n; rm -rf $D; mkdir -p $D
TS=$(python3 -c "
import sys; from shotlist import shots
S=shots(); print(','.join(f'{a+(( S[i+1][0] if i+1<len(S) else 1016.00)-a)*float(f):.2f}' for i,(a,n) in enumerate(S) if n in sys.argv[1].split() for f in sys.argv[2].split()))" "$1" "$2")
for k in 0 1; do L=$(python3 -c "import sys;print(','.join(sys.argv[1].split(',')[$k::2]))" $TS); [ -n "$L" ] && NOQA=1 node render.mjs stills $L $D ${4:-0.26} > $D.$k.log 2>&1 & done; wait; cat $D.?.log | grep -a "rror" | sort -u | head
sed -n '/^python3 - \$D/,/^P$/p' st.sh > /tmp/claude-0/s/810331919108/scratchpad/_p.sh; set -- x x x "$3" x "${5:-8}"; . /tmp/claude-0/s/810331919108/scratchpad/_p.sh
