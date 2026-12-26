#!/bin/bash
# lab.sh out.jpg scale "js1" "js2" ... : one still per js (2 browsers), montage
cd "$(dirname "$0")"; O=$1; SC=$2; shift 2; D=out/lab_$$; mkdir -p $D; i=0; for j in "$@"; do i=$((i+1)); printf '%s\0%s\0' $i "$j"; done | xargs -0 -n2 -P2 sh -c 'EV="$1" NOQA=1 node render.mjs stills 0.5 '$D'/$0 '$SC' 2>&1 | grep -a "rror\|LOG [A-Z_]* t=" | head -8 | cut -c1-240; cp '$D'/$0/t*.jpg '$D'/$(printf %02d $0).jpg 2>/dev/null'
python3 - $D $O <<'P'
import sys,glob; from PIL import Image
F=[Image.open(f) for f in sorted(glob.glob(sys.argv[1]+'/*.jpg'))]; w=sum(f.width for f in F); O=Image.new('RGB',(w,F[0].height)); x=0
for f in F: O.paste(f,(x,0)); x+=f.width
O.save(sys.argv[2],quality=88)
P
rm -rf $D
