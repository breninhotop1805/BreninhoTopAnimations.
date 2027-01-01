#!/bin/bash
# tudo.sh A B : stills (12%, 50%, 90%) of every shot from index A to B, one browser -> out/t_A.jpg (2 shots per row, name on top)
cd "$(dirname "$0")"; D=out/t$1; rm -rf $D; mkdir -p $D
L=$(python3 - $1 $2 <<'P'
import sys; from shotlist import shots
S=shots()+[(1015.9,'')]; print(','.join('%.3f'%(S[i][0]+(S[i+1][0]-S[i][0])*f) for i in range(int(sys.argv[1]),min(int(sys.argv[2]),len(S)-1)) for f in (.12,.5,.9)))
P
)
NOQA=1 choom -n 900 -- node render.mjs stills $L $D 0.172 2>&1 | grep "ERRO\|rror" | head -5
python3 - $1 $2 $D <<'P'
import sys,os; from shotlist import shots; from PIL import Image,ImageDraw
S=shots()+[(1015.9,'')]; a,b,D=int(sys.argv[1]),min(int(sys.argv[2]),len(S)-1),sys.argv[3]; w,h=330,186; n=b-a; I=Image.new('RGB',(1000*2,(h+13)*-(-n//2))); d=ImageDraw.Draw(I)
for k in range(n):
    i=a+k; x,y=k%2*1000,k//2*(h+13); d.text((x+4,y),S[i][1],fill='yellow')
    for j,f in enumerate((.12,.5,.9)):
        p=f"{D}/t{S[i][0]+(S[i+1][0]-S[i][0])*f:06.2f}.jpg"
        q=p if os.path.exists(p) else None
        if not q:
            t=float('%.3f'%(S[i][0]+(S[i+1][0]-S[i][0])*f)); q=min((D+'/'+z for z in os.listdir(D)),key=lambda z:abs(float(z.split('/t')[-1][:-4])-t))
        I.paste(Image.open(q).resize((w,h)),(x+j*w,y+12))
I.save(f'out/t_{a}.jpg',quality=85)
P
rm -rf $D
