#!/bin/bash
# lab.sh out.jpg scale "js1" "js2" ... : one still per js; 2 browsers, each one loads once. ONLY=set1,set2 builds only those sets. COLS=n
cd "$(dirname "$0")"; O=$1; SC=$2; shift 2; D=out/lab_$$; mkdir -p $D; NB=${NB:-2}; [ $# -lt 2 ] && NB=1
bash mkshots.sh > /dev/null || exit 1
for ((b=0;b<NB;b++)); do J=$(python3 - $b $NB "$@" <<'P'
import sys,json; b,n=int(sys.argv[1]),int(sys.argv[2]); print(json.dumps([[i,j] for i,j in enumerate(sys.argv[3:]) if i%n==b]))
P
); JOBS="$J" QX="only=$ONLY" node render.mjs lab $D $SC 2>&1 | grep -a "rror\|LAB\|LOG [A-Z_]* t=" | head -8 | cut -c1-300 & done; wait
python3 - $D $O ${COLS:-9} <<'P'
import sys,glob; from PIL import Image
F=[Image.open(f) for f in sorted(glob.glob(sys.argv[1]+'/*.jpg'))]; c=min(int(sys.argv[3]),len(F)); w,h=F[0].size; O=Image.new('RGB',(w*c,h*((len(F)+c-1)//c)))
for i,f in enumerate(F): O.paste(f,(i%c*w,i//c*h))
O.save(sys.argv[2],quality=88)
P
rm -rf $D
