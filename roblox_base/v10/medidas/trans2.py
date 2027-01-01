import sys,glob,numpy as np,subprocess
sys.argv=['x','none']; exec(open('/tmp/claude-0/s/810331919108/scratchpad/tr/ana.py').read().split('rows=[]')[0])
from PIL import Image,ImageDraw
import os; os.chdir('/home/user/BreninhoTopAnimations.')
S='/tmp/claude-0/s/810331919108/scratchpad'; W=92;H=164; rows=[]
for n,k in [('01',5),('04',9),('07',12),('14',7),('17',10),('22',15),('29',9),('32',4),('19',20),('09',6)]:
    A=np.load(glob.glob(f'{S}/an/{n}_*')[0]); c=cuts(A)[k]; f=glob.glob(f'referencias_nova_fase/{n}_*')[0]; a=c-11
    raw=subprocess.run(['ffmpeg','-v','error','-ss',f'{a/30:.4f}','-i',f,'-frames:v','21','-vf',f'scale={W}:{H}','-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True).stdout
    I=Image.new('RGB',(21*W,H))
    for i in range(len(raw)//(W*H*3)):
        q=Image.frombytes('RGB',(W,H),raw[i*W*H*3:(i+1)*W*H*3]); ImageDraw.Draw(q).text((2,1),f'{n} {i-11} {A[min(a+i,len(A)-1),14]*30:.1f}',fill='yellow',stroke_width=1,stroke_fill='black'); I.paste(q,(i*W,0))
    rows.append(I)
J=Image.new('RGB',(21*W,H*len(rows)))
for i,r in enumerate(rows): J.paste(r,(0,i*H))
J.save(S+'/a.jpg',quality=85)
