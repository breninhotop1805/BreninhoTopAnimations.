#!/bin/bash
# f.sh out.jpg "names or A:B" ["fracs"] [cell width] [shots per row] : vertical sheet, one browser
cd "$(dirname "$0")"; bash mkshots.sh >/dev/null || exit 1; O=$1; D=out/f_$(basename $O .jpg); mkdir -p $D; find $D -name 't*.jpg' -delete; FR=${3:-.12 .5 .9}
python3 - "$2" "$FR" > $D/l <<'P'
import sys; from shotlist import shots
S=shots()+[(157.32,'')]; a=sys.argv[1]; r=range(*[int(v) for v in a.split(':')]) if ':' in a else [i for i,s in enumerate(S) if s[1] in a.split()]
print(' '.join(str(i) for i in r if i<len(S)-1)); print(','.join('%.3f'%(S[i][0]+(S[i+1][0]-S[i][0])*float(f)) for i in r if i<len(S)-1 for f in sys.argv[2].split()))
P
NOQA=1 node render.mjs stills $(sed -n 2p $D/l) $D ${ESC:-0.2} 2>&1 | grep "ERRO\|rror" | cut -c1-200 | head -8
python3 - $O $D "$FR" ${4:-190} ${5:-4} <<'P'
import sys,os; from shotlist import shots; from PIL import Image,ImageDraw
O,D,F,w,c=sys.argv[1],sys.argv[2],sys.argv[3].split(),int(sys.argv[4]),int(sys.argv[5]); S=shots()+[(157.32,'')]; I=[int(i) for i in open(D+'/l').readline().split()]; h=w*16//9; G=w*len(F)+8
J=Image.new('RGB',(G*c,(h+13)*-(-len(I)//c))); d=ImageDraw.Draw(J); E=[z for z in os.listdir(D) if z.endswith('.jpg')]
for k,i in enumerate(I):
    x,y=k%c*G,k//c*(h+13); d.text((x+3,y),S[i][1]+' %.1f'%(S[i+1][0]-S[i][0]),fill='yellow')
    for j,f in enumerate(F):
        t=S[i][0]+(S[i+1][0]-S[i][0])*float(f); q=min(E,key=lambda z:abs(float(z[1:-4])-t)); J.paste(Image.open(D+'/'+q).resize((w,h)),(x+j*w,y+12))
J.save(O,quality=88)
P
