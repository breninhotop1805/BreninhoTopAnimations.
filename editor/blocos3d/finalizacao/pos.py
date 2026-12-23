import sys,os,math,subprocess;sys.path.insert(0,'../t1');import cv2,numpy as np
import comp as K;from ler import ler
W,H,F,N=1080,1920,30,306; C=[0,28,58,72,96,136,167,190,222,243,260,306]
T1=[(0,'E'),(.08,'SE'),(.16,'EU'),(.24,'TE'),(.28,'FALAR'),(.5,'QUE'),(.8,'EXISTEM'),(1.0,'PROVAS'),(1.54,'DE'),(1.66,'QUE'),(1.74,'O'),(1.8,'ENDERMAN'),(2.02,'JÁ'),(2.16,'FOI'),(2.32,'HUMANO')]
T2=[(2.52,'NO'),(2.64,'MINECRAFT?'),(3.2,None)]
T3=[(0,'MAS'),(.1,'ANTES'),(.22,'DE'),(.36,'CONTAR'),(.68,None),(.92,'JÁ'),(.98,'DEIXA'),(1.22,'SEU'),(1.4,'LIKE'),(1.62,'E'),(1.82,'SE'),(1.9,'INSCREVE'),(2.26,'NO'),(2.34,'CANAL'),(2.6,'PARA'),(2.78,'O'),(2.86,'ENDERMAN'),(3.06,'NÃO'),(3.24,'INVADIR'),(3.64,'SUA'),(3.78,'CASA!'),(4.45,None)]
CAP=K.junta([(.10+a*1.1,w) for a,w in T1]+[(.45+a*1.1,w) for a,w in T2]+[(4.55+a*1.1,w) for a,w in T3]+[(99,None)])
def cam(f): n=max(k for k in range(11) if f>=C[k])+1; return f'fin/{f:04d}.exr'
kk=lambda f,f0,d:math.exp(-(f-f0)/d) if f>=f0 else 0
YY,XX=np.mgrid[0:H,0:W].astype(np.float32); VG=1-.34*np.clip(((XX/W-.5)**2*1.5+(YY/H-.5)**2*1.35)*2,0,1)[...,None]
#           exposicao, contraste, saturacao, sombra(bgr), luz(bgr)
G={1:(1.45,1.10,1.12,(.020,.008,.0),(1.0,1.0,1.04)),2:(1.55,1.12,1.10,(.012,.006,.0),(.96,1.,1.05)),3:(1.18,1.20,1.18,(.012,0,.006),(1.02,.98,1.02)),4:(1.05,1.14,1.12,(.012,0,.006),(1.,1.,1.)),5:(1.18,1.14,1.12,(.012,0,.006),(1.,1.,1.02)),6:(1.38,1.10,1.06,(.010,.004,0),(.98,1.,1.02)),7:(1.34,1.10,1.06,(.010,.004,0),(.98,1.,1.02)),8:(1.26,1.10,1.04,(.010,.004,0),(1.,1.,1.)),9:(1.30,1.12,1.04,(.016,.006,0),(1.02,1.,1.)),10:(1.35,1.16,1.08,(.016,0,.008),(1.02,.98,1.02)),11:(1.28,1.24,1.12,(.012,0,.006),(1.02,.97,1.03))}
def base(f):
    n=max(k for k in range(11) if f>=C[k])+1; a=ler(cam(f)); ex,ct,st,sh,hi=G[n]; a=np.nan_to_num(a)*ex
    if f<7: a=a*(1+5.*(1-f/7)**2)+np.float32((.55,.34,.20))*(1-f/7)**2.2      # nasce estourado, como na referencia
    a=a*(1+1.6*kk(f,82,1.3)*(f<90)+1.4*kk(f,262,1.2)+.9*kk(f,61,1.1)*(f<70))
    h=np.clip(a-.85,0,5); q=cv2.resize(h,(180,320),interpolation=cv2.INTER_AREA); bl=.55*cv2.GaussianBlur(q,(0,0),3)+.40*cv2.GaussianBlur(q,(0,0),9)+.25*cv2.GaussianBlur(q,(0,0),26); a=a+cv2.resize(bl,(720,1280),interpolation=cv2.INTER_CUBIC)*.62
    a=cv2.resize(a,(W,H),interpolation=cv2.INTER_LANCZOS4).clip(0,None)
    l=a@np.float32((.0722,.7152,.2126)); a=a*(1/(1+np.maximum(l,0)*.28))[...,None]; a=np.where(a>.8,.8+(1-np.exp(-(a-.8)*2.2))*.2,a)  # rolagem suave das luzes
    a=np.clip(a,0,1)**(1/2.2); a=a+(a-cv2.GaussianBlur(a,(0,0),1.3))*.55
    x=1.2*kk(f,262,30) if n==11 else 0; ct+= .18*x; st+=.12*x
    a=(a-.40)*ct+.40+np.float32(sh)*(1-a); a*=np.float32(hi); g=(a@np.float32((.114,.587,.299)))[...,None]; a=g+(a-g)*st; return a*VG
def radial(b,k):
    s=0
    for i in range(9): z=1+k*(i/8); M=np.float32([[z,0,W/2*(1-z)],[0,z,H/2*(1-z)]]); s=s+cv2.warpAffine(b,M,(W,H),borderMode=cv2.BORDER_REFLECT_101)
    return s/9
def rgb(b,d): d=int(round(d)); return b if d<1 else np.dstack([np.roll(b[...,0],-d,1),b[...,1],np.roll(b[...,2],d,1)])
RB=np.random.default_rng(2).random((60,34)).astype(np.float32)
def frame(f):
    b=base(f)
    if 132<=f<140: # troca em pixels (igual ao corte dele)
        o=base(139-(f-132)//2 if False else (136+(f-132)//2 if f<136 else 135)); k=(f-131)/9; m=(cv2.resize(RB,(W,H),interpolation=cv2.INTER_NEAREST)*.75+.25*(1-YY/H)<k)[...,None]; b=np.where(m,o if f<136 else b,b if f<136 else o)
    for c in(27,189): # saida em zoom
        if f in(c,c-1): b=radial(b,.16 if f==c else .06)
    d=9*kk(f,60,2.2)*(f<72)+10*kk(f,81,2.5)*(f<96)+8*kk(f,200,2)*(f<215)+10*kk(f,245,2.5)*(f<260)+(16*kk(f,261,4)+3.5)*(260<=f<292); b=rgb(b,d)
    if 260<=f<292: # tremor de camera por cima e linhas de choque
        a=9*kk(f,260,7)+2; M=np.float32([[1.03,0,-W*.015+a*math.sin(f*2.7)],[0,1.03,-H*.015+a*math.cos(f*3.3)]]); b=cv2.warpAffine(b,M,(W,H),borderMode=cv2.BORDER_REFLECT_101)
    t=f/F; j=max([k for k,(a,w) in enumerate(CAP) if t>=a-1e-6],default=None)
    b=np.clip(b,0,1)
    if j is not None and CAP[j][1]:
        a,w=CAP[j]; q=K.mola(t-a+1/F); im=K.capimg(w); mx=min(1,980/im.shape[1]); b=K.over(b,K.warp(im,W/2,K.CAPY+30*(1-q),(.62+.38*q)*mx))
    return (np.clip(b,0,1)*255+.5).astype(np.uint8)
if __name__=='__main__':
    if sys.argv[1]=='s':
        q=[cv2.resize(frame(int(f)),(360,640),interpolation=cv2.INTER_AREA) for f in sys.argv[3].split(',')]; c=6; q+=[q[0]*0]*(-len(q)%c); cv2.imwrite(sys.argv[2],np.vstack([np.hstack(q[i:i+c]) for i in range(0,len(q),c)]))
    else:
        a,b,o=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3]; p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r','30','-i','-','-c:v','libx264','-crf','12','-preset','veryfast','-threads','1','-pix_fmt','yuv420p',o],stdin=subprocess.PIPE)
        for f in range(a,b): p.stdin.write(frame(f).tobytes())
        p.stdin.close();p.wait()
