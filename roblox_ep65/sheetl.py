# sheetl.py OUTDIR N0 N1 : contact sheets of finished shots (first, middle, last frame of each), 8 shots per row x 7
import subprocess,sys,os,json
from PIL import Image,ImageDraw
from shotlist import shots
S=[n for a,n in shots() if os.path.exists(f'out/shots/{n}.mp4')][int(sys.argv[2]):int(sys.argv[3])]
W,H=300,169
for p in range(0,len(S),24):
    im=Image.new('RGB',(W*6,(H+0)*12)); d=ImageDraw.Draw(im)
    for i,n in enumerate(S[p:p+24]):
        r=subprocess.run(['ffmpeg','-v','error','-threads','1','-i',f'out/shots/{n}.mp4','-vf',f'scale={W}:{H}','-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True).stdout
        k=len(r)//(W*H*3)
        for j,f in enumerate((0,k//2,k-1)):
            x,y=(i%2*3+j)*W,(i//2)*H; im.paste(Image.frombytes('RGB',(W,H),r[f*W*H*3:(f+1)*W*H*3]),(x,y))
            if j==0: d.text((x+4,y+3),n,fill=(255,255,0),stroke_width=2,stroke_fill=(0,0,0))
    im.save(f'{sys.argv[1]}/s{int(sys.argv[2])+p:03d}.jpg',quality=85)
