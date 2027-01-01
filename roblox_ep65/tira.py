# tira.py out.jpg shot:frame ... : 5 consecutive frames around the jump, one row per shot
import sys,subprocess; from PIL import Image,ImageDraw
R=[a.split(':') for a in sys.argv[2:]]; w,h=400,225; I=Image.new('RGB',(w*5,h*len(R)))
for r,(n,q) in enumerate(R):
    q=int(q); subprocess.run(['ffmpeg','-v','error','-y','-i',f'out/shots/{n}.mp4','-vf',f"select='between(n,{q-2},{q+2})',scale={w}:{h},tile=5x1",'-frames:v','1','out/_t.png']); I.paste(Image.open('out/_t.png'),(0,r*h)); ImageDraw.Draw(I).text((4,r*h+4),f'{n} q{q}',fill='yellow')
I.save(sys.argv[1],quality=88)
