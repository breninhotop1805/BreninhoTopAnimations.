import subprocess,sys
from PIL import Image
# name:frac:cx:cy (0-1) -> 5 consecutive native crops 380x380
A=sys.argv[2:]; W=380; im=Image.new('RGB',(W*5,W*len(A)))
for i,a in enumerate(A):
    n,f,cx,cy=a.split(':'); p=f'out/shots/{n}.mp4'
    c=int(subprocess.run(['ffprobe','-v','error','-count_packets','-show_entries','stream=nb_read_packets','-of','csv=p=0',p],capture_output=True,text=True).stdout.strip().strip(','))
    s=max(0,min(c-5,int(c*float(f)))); x=int(max(0,min(1920-W,float(cx)*1920-W/2))); y=int(max(0,min(1080-W,float(cy)*1080-W/2)))
    r=subprocess.run(['ffmpeg','-v','error','-i',p,'-vf',f'select=between(n\\,{s}\\,{s+4}),crop={W}:{W}:{x}:{y}','-fps_mode','passthrough','-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True).stdout
    for j in range(5):
        b=r[j*W*W*3:(j+1)*W*W*3]
        if len(b)==W*W*3: im.paste(Image.frombytes('RGB',(W,W),b),(j*W,i*W))
im.save(sys.argv[1],quality=90)
