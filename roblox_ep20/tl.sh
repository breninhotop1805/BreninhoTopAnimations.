#!/bin/bash
# times for named shots at fractions. usage: bash tl.sh "name1 name2" "0.03 0.5 0.92"
node -e "
const s=require('fs').readFileSync('src/shots.js','utf8'); const re=/at\((\d+\.\d+), '([a-z_0-9]+)'/g; let m, a=[]; while((m=re.exec(s))) a.push([+m[1],m[2]]); a.push([100.74,'end']);
const N='$1'.split(' '), F='$2'.split(' ').map(Number); const o=[]; a.slice(0,-1).forEach(([t,n],i)=>{ if(N.includes(n)) for(const f of F) o.push((t+(a[i+1][0]-t)*f).toFixed(2)); }); console.log(o.join(','))"
