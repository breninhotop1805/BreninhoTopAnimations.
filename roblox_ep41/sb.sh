#!/bin/bash
# storyboard stills: frame at FRAC of each shot. usage: FRAC=0.5 bash sb.sh outdir [scale]
cd "$(dirname "$0")"; bash mkshots.sh >/dev/null || { node --check src/shots.js; exit 1; }; OUTD=${1:-out/sb}; SC=${2:-0.3}; FRAC=${FRAC:-0.55}
TS=$(node -e "
const s=require('fs').readFileSync('src/shots.js','utf8'); const re=/at\((\d+\.\d+|0), '([a-z_0-9]+)'/g; let m, a=[]; while((m=re.exec(s))) a.push(+m[1]); a.push(+process.env.END||126.25);
const F=+process.env.FROM||0, T_=+process.env.TO||999; console.log(a.slice(0,-1).map((t,i)=>[t,(t+(a[i+1]-t)*$FRAC)]).filter(([t])=>t>=F&&t<=T_).map(([t,v])=>v.toFixed(2)).join(','))")
rm -rf $OUTD; for k in 0 1 2; do L=$(python3 -c "import sys;print(','.join(sys.argv[1].split(',')[$k::3]))" $TS); [ -n "$L" ] && node render.mjs stills $L $OUTD $SC > $OUTD.$k.log 2>&1 & done; wait
cat $OUTD.?.log | grep "LOG [A-Z_]* t=\|rror" | sort -t= -k2 -n | uniq; python3 sheet.py $OUTD $OUTD.jpg ${PER:-30}
