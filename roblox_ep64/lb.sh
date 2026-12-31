#!/bin/bash
# lb.sh only out scale cols : stdin lines "lab [k...]" -> close-ups of cast/props/places in out/<out>.jpg
cd "$(dirname "$0")"; python3 -I -c "
import sys, json
L=[l.strip() for l in sys.stdin if l.strip()]
print(json.dumps([[i, 'window.LJ=(LABS,F,V,P,C,x,G_,BC_)=>{const {somaP,vivo,senta,deitaB,galope,trote}=BC_;LABS.k='+l.split(' ',1)[1]+';LABS.'+l.split(' ',1)[0]+'(x)}', 0.5] for i,l in enumerate(L)]))" | ./lab.sh "$1" "$2" "$3" "$4"
