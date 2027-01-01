# borrao1.py [shots] : a region that goes blurry for ONE frame only (velocity of something invisible smearing a face). -> shot, frame, x, y, ratio
import sys,os,subprocess,numpy as np; from multiprocessing import Pool; from shotlist import shots
W,H,B=960,540,60
def f(n):
    p=f'out/shots/{n}.mp4'
    if not os.path.exists(p): return []
    r=subprocess.run(['ffmpeg','-v','error','-threads','1','-i',p,'-vf',f'scale={W}:{H},format=gray','-f','rawvideo','-'],capture_output=True).stdout
    a=np.frombuffer(r,np.uint8).reshape(-1,H,W); S=[]; M=[]
    for i in range(len(a)):
        g=a[i].astype(np.float32); l=np.abs(4*g[1:-1,1:-1]-g[:-2,1:-1]-g[2:,1:-1]-g[1:-1,:-2]-g[1:-1,2:]); l=np.pad(l,1); l[int(H*.72):,int(W*.2):int(W*.8)]=0; M.append(g.reshape(H//B,B,W//B,B).mean((1,3))); S.append(l.reshape(H//B,B,W//B,B).mean((1,3)))
    S=np.array(S); M=np.array(M); o=[]
    if len(S)<4: return []
    m=np.minimum(S[:-2],S[2:]); q=S[1:-1]/np.maximum(m,1e-3); q[m<2.0]=1; q[(np.abs(M[1:-1]-(M[:-2]+M[2:])/2)>3)|(np.abs(M[:-2]-M[2:])>5)]=1
    al=np.median(q,axis=(1,2),keepdims=True); q=q/np.minimum(1,al)  # whole-frame blur (camera) does not count
    for i,y,x in np.argwhere(q<0.6): o.append((float(q[i,y,x]),n,int(i+1),int(x*B*2),int(y*B*2)))
    return sorted(o)[:4]
if __name__=='__main__':
    L=sys.argv[1].split() if len(sys.argv)>1 else [s[1] for s in shots()]
    with Pool(3) as p: R=[z for r in p.imap_unordered(f,L,8) for z in r]
    for r in sorted(R): print('%.2f %s:%d %d,%d'%r)
