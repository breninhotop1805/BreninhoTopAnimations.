#!/bin/bash
# ver.sh "t1,t2,.." out.jpg [scale] [cols] : big stills side by side
cd "$(dirname "$0")"; bash mkshots.sh >/dev/null || { node --check src/shots.js; exit 1; }; D=out/v_$$; mkdir -p $D
NB=${NB:-3}; for k in $(seq 0 $((NB-1))); do L=$(python3 -c "import sys;print(','.join(sys.argv[1].split(',')[$k::$NB]))" $1); [ -n "$L" ] && timeout 400 choom -n 900 -- node render.mjs stills $L $D ${3:-0.45} > $D.$k.log 2>&1 & done; wait; cat $D.?.log | grep "LOG [A-Z_]* t=\|rror\|DBG" | sort | uniq | cut -c1-220
python3 - $D $2 ${4:-2} <<'P'
import sys,os; from PIL import Image,ImageDraw
d,o,c=sys.argv[1],sys.argv[2],int(sys.argv[3]); F=sorted(f for f in os.listdir(d)); I=[Image.open(d+'/'+f) for f in F]; w,h=I[0].size; S=Image.new('RGB',(w*c,h*((len(I)+c-1)//c)))
for i,m in enumerate(I): S.paste(m,(i%c*w,i//c*h)); ImageDraw.Draw(S).text((i%c*w+6,i//c*h+4),F[i],fill=(255,255,0))
S.save(o,quality=88)
P
rm -rf $D $D.?.log
