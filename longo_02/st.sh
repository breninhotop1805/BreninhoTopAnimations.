#!/bin/bash
# st.sh FROM TO "fracs" out.jpg [scale] [cols] : stills of a range, 2 browsers, contact sheet with names
cd "$(dirname "$0")"; bash mkshots.sh >/dev/null || exit 1; TS=$(FROM=$1 TO=$2 FR="$3" END=1016.00 python3 shotlist.py); D=out/st_$1; rm -rf $D; mkdir -p $D
N=${NB:-3}; for k in $(seq 0 $((N-1))); do L=$(python3 -c "import sys;print(','.join(sys.argv[1].split(',')[$k::$N]))" $TS); [ -n "$L" ] && NOQA=${NOQA-1} node render.mjs stills $L $D ${5:-0.26} > $D.$k.log 2>&1 & done; wait
cat $D.?.log | grep -a "ERRO t=\|LOG [A-Z_]* t=" | grep -v retry | sort | uniq | cut -c1-220 | head -30
python3 - $D $4 ${6:-8} <<'P'
import sys,os; from PIL import Image,ImageDraw,ImageFont
from shotlist import shots
S=shots(); d,o,c=sys.argv[1],sys.argv[2],int(sys.argv[3]); F=sorted(os.listdir(d)); w,h=384,216; R=(len(F)+c-1)//c; O=Image.new('RGB',(w*c,(h+18)*R)); D=ImageDraw.Draw(O); f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',14)
for i,n in enumerate(F):
    t=float(n[1:-4]); O.paste(Image.open(d+'/'+n).resize((w,h),Image.LANCZOS),(i%c*w,i//c*(h+18))); D.text((i%c*w+3,i//c*(h+18)+h+1),f"{[b for a,b in S if a<=t+1e-3][-1]} {t:.2f}",font=f,fill=(255,255,0))
O.save(o,quality=86)
P
