# flowflick.py list.txt t0 t1 OUT : motion-compensated flicker. A pixel that is brighter (or darker) than BOTH neighbours after
# following the motion = something really popping (z-fight, light, part). Fast motion (>7 px at 640) is ignored; subtitle band ignored.
import subprocess,sys,numpy as np,cv2,json
from shotlist import shots
cv2.setNumThreads(1)
f,t0,t1,out=sys.argv[1],float(sys.argv[2]),float(sys.argv[3]),sys.argv[4]; W,H,B=360,640,8
S=shots(); T=np.array([a for a,n in S]); N=[n for a,n in S]
p=subprocess.Popen(['ffmpeg','-v','error','-threads','1','-f','concat','-safe','0','-ss',str(t0),'-t',str(t1-t0),'-i',f,'-vf',f'scale={W}:{H}:flags=area,format=gray','-f','rawvideo','-'],stdout=subprocess.PIPE)
gx,gy=np.meshgrid(np.arange(W,dtype=np.float32),np.arange(H,dtype=np.float32)); dis=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_FAST)
K=np.ones((3,3),np.uint8); q=[]; i=0; R=[]
def res(c,o):  # c minus o warped onto c; tolerant to 1 px
    fl=dis.calc(c,o,None); w=cv2.remap(o,gx+fl[...,0],gy+fl[...,1],cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    hi=c.astype(np.int16)-cv2.dilate(w,K); lo=c.astype(np.int16)-cv2.erode(w,K)
    return np.maximum(hi,0)+np.minimum(lo,0),np.hypot(fl[...,0],fl[...,1])
while True:
    b=p.stdout.read(W*H)
    if len(b)<W*H: break
    q.append(np.frombuffer(b,np.uint8).reshape(H,W)); i+=1
    if len(q)>3: q.pop(0)
    if len(q)<3: continue
    t=t0+(i-2)/30; k=int(np.searchsorted(T,t+1e-3))-1; k2=int(np.searchsorted(T,t+1/30+1e-3))-1; k0=int(np.searchsorted(T,t-1/30+1e-3))-1
    if k2!=k or k0!=k: continue
    a,m1=res(q[1],q[0]); c,m2=res(q[1],q[2]); ok=(np.maximum(m1,m2)<4)&(a*c>0); e=np.where(ok,np.minimum(abs(a),abs(c)),0); e[int(H*.655):int(H*.755),int(W*.1):int(W*.9)]=0
    s=(e>9).reshape(H//B,B,W//B,B).mean((1,3)); n=int((s>.2).sum())
    if n: y,x=np.unravel_index(s.argmax(),s.shape); R.append((round(t,3),N[k],n,round(float(s.max()),2),round(x*B/W,2),round(y*B/H,2)))
json.dump(R,open(out,'w')); print(i,len(R))
