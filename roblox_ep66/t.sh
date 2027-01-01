#!/bin/bash
# t.sh out scale : reads lab lines, splits over 3 browsers, one sheet out/<out>.jpg
cd "$(dirname "$0")"; rm -rf out/$1; for k in 0 1 2; do :; done; L=$(cat); for k in 0 1 2; do J=$(echo "$L" | python3 -I -c "
import sys, json
L=[l.strip() for l in sys.stdin if l.strip()]
print(json.dumps([[i, 'window.LJ=(LABS,F,V,P,C,x,G_,BC_)=>{LABS.k='+l.split(' @')[0].split(' ',1)[1]+';LABS.'+l.split(' ',1)[0]+'(x)}', float(l.split(' @')[1]) if ' @' in l else 0.5] for i,l in enumerate(L) if i%3==$k]))"); [ "$J" = "[]" ] || bash lab.sh $1 $2 "$J" | grep -v ROUPA_VO & done; wait; python3 - $1 <<'P'
import sys,glob; from PIL import Image
F=sorted(glob.glob('out/%s/*.jpg'%sys.argv[1]),key=lambda p:int(''.join(c for c in p.split('/')[-1] if c.isdigit()) or 0)); I=[Image.open(f) for f in F]
if I:
    w,h=I[0].size; c=min(len(I),6); O=Image.new('RGB',(w*c,h*-(-len(I)//c))); [O.paste(m,(i%c*w,i//c*h)) for i,m in enumerate(I)]; O.save('out/%s.jpg'%sys.argv[1],quality=88); print(len(I),O.size)
P
