# big.py OUT name:frac ... : frames of finished shots, 640 px wide, 3 per row
import subprocess,sys
from PIL import Image
W,H=640,360; A=sys.argv[2:]; im=Image.new('RGB',(W*3,H*((len(A)+2)//3)))
for i,a in enumerate(A):
    n,f=a.split(':'); p=f'out/shots/{n}.mp4'; d=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',p],capture_output=True,text=True).stdout)
    r=subprocess.run(['ffmpeg','-v','error','-ss',f'{max(0,d*float(f)-.04):.3f}','-i',p,'-frames:v','1','-vf',f'scale={W}:{H}','-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True).stdout
    if len(r)==W*H*3: im.paste(Image.frombytes('RGB',(W,H),r),(i%3*W,i//3*H))
im.save(sys.argv[1],quality=88)
