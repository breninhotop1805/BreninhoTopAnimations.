#!/bin/bash
# ./fo.sh outname "names or a:b (index range)" "fracs" cols [scale]  : stills with 3 browsers (NB=1 while rendering) -> out/outname.jpg
cd "$(dirname "$0")"; ./mkshots.sh >/dev/null || { ./mkshots.sh; exit 1; }; O=$1; NB=${NB:-3}; rm -rf "out/fo_$O"; mkdir -p "out/fo_$O"
python3 - "$2" "$3" $NB > out/fo_$O/ts <<'P'
import sys; from shotlist import shots
S=shots()+[(154.12,'')]; a=sys.argv[1]; F=[float(f) for f in sys.argv[2].split()]; nb=int(sys.argv[3])
r=range(*[int(v) for v in a.split(':')]) if ':' in a else [i for i,s in enumerate(S) if s[1] in a.split()]
T=[f'{S[i][0]+(S[i+1][0]-S[i][0])*f:.2f}' for i in r if i<len(S)-1 for f in F]
n=-(-len(T)//nb)
for k in range(nb): print(','.join(T[k*n:(k+1)*n]))
P
i=0; while read -r l; do [ -n "$l" ] && { NOQA=1 node render.mjs stills "$l" "out/fo_$O" ${5:-0.33} 2>&1 | grep -a "rro" | cut -c1-300 & }; i=$((i+1)); done < out/fo_$O/ts; wait
ffmpeg -loglevel error -y -pattern_type glob -i "out/fo_$O/*.jpg" -vf "tile=${4:-6}x$(( ( $(ls out/fo_$O/*.jpg | wc -l) + ${4:-6} - 1 ) / ${4:-6} )):padding=4" -frames:v 1 "out/$O.jpg"; ls out/fo_$O/*.jpg | wc -l
