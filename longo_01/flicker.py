# flicker.py video [t0 t1] : pixel flicker (A-B-A) in the finished video. A block that jumps for ONE frame and comes back,
# repeatedly, while its surroundings do not = z-fighting / sorting / shimmer. Prints shot, time, screen spot.
import subprocess, numpy as np, sys, os
f = sys.argv[1]; t0 = float(sys.argv[2]) if len(sys.argv) > 2 else 0; t1 = float(sys.argv[3]) if len(sys.argv) > 3 else 1e9
pr = subprocess.run(['ffprobe','-v','error','-select_streams','v','-show_entries','stream=width,height','-of','csv=p=0',f],capture_output=True,text=True).stdout.strip().split(',')
W0,H0 = int(pr[0]),int(pr[1]); W,H = (360,640) if H0>W0 else (640,360); B=8
a = ['ffmpeg','-v','error','-threads','2','-ss',str(t0),'-i',f] + (['-t',str(t1-t0)] if t1<1e8 else []) + ['-vf',f'scale={W}:{H}:flags=area,format=gray','-f','rawvideo','-']
p = subprocess.Popen(a,stdout=subprocess.PIPE); q=[]; i=0; hist={}
def blk(x): return x.reshape(H//B,B,W//B,B).mean((1,3))
while True:
    b = p.stdout.read(W*H)
    if len(b) < W*H: break
    q.append(np.frombuffer(b,np.uint8).reshape(H,W).astype(np.float32)); i+=1
    if len(q)>5: q.pop(0)
    if len(q)<5: continue
    if max(np.abs(q[k+1]-q[k]).mean() for k in range(4))>22: continue   # cut inside the window
    # alternating: second difference changes sign every frame
    d=[q[k+1]-q[k] for k in range(4)]
    alt=(d[0]*d[1]<0)&(d[1]*d[2]<0)&(d[2]*d[3]<0)
    m=np.minimum.reduce([np.abs(x) for x in d]); e=np.where(alt,m,0)
    s=blk((e>7).astype(np.float32))
    n=i-3
    for y,x in zip(*np.where(s>0.10)): hist.setdefault((int(n//10)),[]).append((round(t0+n/30,2),int(y),int(x),float(s[y,x])))
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); os.chdir(os.path.dirname(os.path.abspath(__file__)))
from shotlist import shots
S=shots(); T=[a for a,n in S]
out={}
for k,v in hist.items():
    for t,y,x,s in v:
        nm=S[max(0,int(np.searchsorted(T,t+1e-3))-1)][1]; o=out.setdefault(nm,[0,0,[],[],t]); o[0]+=1; o[1]=max(o[1],s); o[2].append(x*B/W); o[3].append(y*B/H)
for nm,o in sorted(out.items(),key=lambda z:-z[1][0]):
    if o[0]>=4: print(f"LOG CINTILA {nm} t={o[4]} blocos={o[0]} forca={o[1]:.2f} x={np.median(o[2]):.2f}+-{np.std(o[2]):.2f} y={np.median(o[3]):.2f}+-{np.std(o[3]):.2f}")
print(i,'quadros')
