#!/bin/bash
# stills for selected shots: NAMES="a b c" FRAC=0.55 bash sbn.sh outdir [scale]
cd "$(dirname "$0")"; OUTD=${1:-out/sbn}; SC=${2:-0.3}; FRAC=${FRAC:-0.55}
TS=$(node -e "
const s=require('fs').readFileSync('src/shots.js','utf8'); const re=/at\((\d+\.\d+), '([a-z_0-9]+)'/g; let m, a=[]; while((m=re.exec(s))) a.push([+m[1], m[2]]); a.push([121.79,'end']); const want=new Set('$NAMES'.split(' ')); const fr='$FRAC'.split(',').map(Number);
console.log(a.slice(0,-1).flatMap((t,i)=>want.has(t[1])?fr.map(f=>(t[0]+(a[i+1][0]-t[0])*f).toFixed(2)):[]).join(','))")
rm -rf $OUTD; node render.mjs stills $TS $OUTD $SC 2>&1 | grep -v "LOG \(fem\|masc\|bloco\)"
