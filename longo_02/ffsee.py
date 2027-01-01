# ffsee.py OUT n0 n1 : for the shots ranked n0..n1 by ffsum, 5 consecutive native crops around the worst spot
import json,glob,collections,sys,subprocess
from shotlist import shots
from PIL import Image,ImageDraw
R=[r for f in sorted(glob.glob('out/ff_[0-9].json')) for r in json.load(open(f))]; D=collections.defaultdict(list)
for r in R: D[r[1]].append(r)
A={n:a for a,n in shots()}
L=sorted(D.items(),key=lambda z:-sum(r[2] for r in z[1]))[int(sys.argv[2]):int(sys.argv[3])]; W=360
im=Image.new('RGB',(W*5,W*len(L))); d=ImageDraw.Draw(im)
for i,(n,v) in enumerate(L):
    m=max(v,key=lambda r:r[2]); x=int(max(0,min(1920-W,m[4]*1920-W/2))); y=int(max(0,min(1080-W,m[5]*1080-W/2)))
    r=subprocess.run(['ffmpeg','-v','error','-ss',f'{max(0,m[0]-A[n]-2.4/30):.3f}','-i',f'out/shots/{n}.mp4','-frames:v','5','-vf',f'crop={W}:{W}:{x}:{y}','-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True).stdout
    for j in range(len(r)//(W*W*3)): im.paste(Image.frombytes('RGB',(W,W),r[j*W*W*3:(j+1)*W*W*3]),(j*W,i*W))
    d.text((4,i*W+4),f'{n} {m[0]} n={m[2]}',fill=(255,255,0),stroke_width=2,stroke_fill=(0,0,0))
im.save(sys.argv[1],quality=88)
