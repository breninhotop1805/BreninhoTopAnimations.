# ACABAMENTO RICO (30/12): real relief and grain (Poly Haven CC0, old atlas) with clean cartoon colour: stains and grey dirt removed, every brick / plank / stone keeps its own tone.
import numpy as np, cv2, os, sys, json
from multiprocessing import Pool
A=os.path.dirname(os.path.abspath(__file__)); OLD=A+'/../assets/tex/'; NEW=A+'/pintado/'; OUT=A+'/tex/'; S=1024; TAU=2*np.pi
L=["reboco","liso","tijolo","tijpint","taco","deck","tabuaV","siding","tora","veio","paral","leque","bloco","rustica","telha","ardosia","rocha","penhasco","grama","folhas","terra","areia","casca","piso","laje","ferro","damasco","onda","xadrez","azulejo","listra","bolinha","ripado","hexa","florido"]
# contrast kept, chroma kept, how much of the big stains goes away (0..1), relief
P=dict(reboco=(.42,.1,.9,.9),liso=(.4,.05,.95,.8),tijolo=(.8,.3,.6,1.1),tijpint=(.6,.2,.8,1.1),taco=(.75,.25,.3,1),deck=(.8,.0,.4,1.1),tabuaV=(.7,.2,.4,1.1),siding=(.6,.1,.7,1.1),tora=(.75,.2,.4,1.1),veio=(.8,.2,.8,1),paral=(.75,.3,.5,1.2),leque=(.8,.2,.7,1.2),bloco=(.7,.2,.5,1.2),rustica=(.7,.3,.4,1.2),telha=(.7,.3,.4,1.2),ardosia=(.8,.1,.6,1.2),rocha=(.75,.25,.4,1.2),penhasco=(.75,.3,.4,1.2),grama=(.9,.2,.5,1.1),folhas=(.8,.25,.6,1.1),terra=(.9,.15,.6,1.1),casca=(.8,.2,.6,1.2),piso=(.6,.2,.6,1),laje=(.65,.1,.5,1.1),ferro=(.3,.1,.85,.8),damasco=(1,.6,0,1),onda=(.8,.2,.5,1))
def crop(f,i): im=cv2.imread(f); return im[i//4*S:(i//4+1)*S,i%4*S:(i%4+1)*S]
def blur(m,s): p=min(S-1,int(3*s)+2); return cv2.GaussianBlur(cv2.copyMakeBorder(m,p,p,p,p,cv2.BORDER_WRAP),(0,0),s)[p:-p,p:-p]
def areia():
    r=np.random.default_rng(5); h=np.zeros((S,S),np.float32); Y,X=np.mgrid[0:S,0:S].astype(np.float32)
    for f,a in((3,1.),(6,.7),(12,.5),(25,.35)):
        g=r.random((f,f)).astype(np.float32); g=np.tile(g,(3,3)); b=cv2.resize(g,(3*S,3*S),interpolation=cv2.INTER_CUBIC)[S:2*S,S:2*S]; h+=a*b*26/f**.55
    for k in range(230):   # trodden dimples with a soft rim
        cx,cy=r.random(2)*S; a=r.random()*np.pi; l=16+26*r.random(); w=l*(.5+.3*r.random()); d=6+8*r.random(); dx=(X-cx+S/2)%S-S/2; dy=(Y-cy+S/2)%S-S/2; u=(dx*np.cos(a)+dy*np.sin(a))/l; v=(-dx*np.sin(a)+dy*np.cos(a))/w; q=u*u+v*v; h+=d*(-np.exp(-q*1.1)+.42*np.exp(-(np.sqrt(q)-1.35)**2*7))
    n=r.normal(0,1,(S,S)).astype(np.float32); g1=blur(n,.7); g1/=g1.std(); g2=blur(r.normal(0,1,(S,S)).astype(np.float32),1.6); g2/=g2.std(); hh=h+1.0*g1+.9*g2
    gx=(np.roll(hh,-1,1)-np.roll(hh,1,1))*.5; gy=(np.roll(hh,-1,0)-np.roll(hh,1,0))*.5; k=.42; N=np.dstack([-gx*k,gy*k,np.ones_like(gx)]); N/=np.linalg.norm(N,axis=2,keepdims=True)
    ao=np.clip(1-(blur(h,14)-h)*.02,.72,1); sp=(r.random((S,S))>.985).astype(np.float32); sp=blur(sp,.7)*3; big=blur(r.normal(0,1,(S,S)).astype(np.float32),60); big/=big.std()
    t=1+.05*g1+.045*g2-.22*np.clip(sp,0,1)+.028*big+.006*(h-h.mean()); C=np.dstack([t*(1-.02*big),t,t*(1+.012*big)]); return C,N,ao
def one(a):
    i,n=a
    if n=='areia':
        C,N,ao=areia(); cor=np.sqrt(np.clip(C,0,4)/4)*255; return cor.astype(np.uint8),np.dstack([ao*255,(N[...,1]*.5+.5)*255,(N[...,0]*.5+.5)*255]).clip(0,255).astype(np.uint8)
    if n not in P: 
        c,r=crop(NEW+'a_cor.jpg',i),crop(NEW+'a_rel.jpg',i).astype(np.float32); f=crop(OLD+'a_rel.jpg',1).astype(np.float32); r[...,1:]+=(f[...,1:]-127.5)*.45; j=crop(OLD+'a_cor.jpg',1).astype(np.float32)/127.5; j=(j**2).mean(2); j/=blur(j,40); t=(c.astype(np.float32)/255)**2*4*(1+.3*(j-1))[...,None]; return (np.sqrt(t.clip(0,4)/4)*255).astype(np.uint8),r.clip(0,255).astype(np.uint8)
    k,ch,sj,rl=P[n]; c=(crop(OLD+'a_cor.jpg',i).astype(np.float32)/255)**2*4; r=crop(OLD+'a_rel.jpg',i).astype(np.float32); y=c@np.array([.1,.6,.3],np.float32); lo=blur(y,70); y2=y/(lo/lo.mean())**sj; y2/=y2.mean(); cr=c/(y[...,None]+1e-3); cl=np.dstack([blur(cr[...,q],3) for q in range(3)]); cr=1+(cl/cl.mean((0,1))-1)*ch
    t=(1+k*(np.clip(y2,.12,2.2)-1))[...,None]*cr; r[...,1:]=(r[...,1:]-127.5)*rl+127.5; r[...,0]=255-(255-r[...,0])*.9; return (np.sqrt(t.clip(0,4)/4)*255).astype(np.uint8),r.clip(0,255).astype(np.uint8)
if __name__=='__main__':
    with Pool(4) as p: R=p.map(one,list(enumerate(L)))
    H=-(-len(L)//4)*S; C=np.full((H,4*S,3),127,np.uint8); N=np.full((H,4*S,3),127,np.uint8)
    for i,(c,r) in enumerate(R): C[i//4*S:(i//4+1)*S,i%4*S:(i%4+1)*S]=c; N[i//4*S:(i//4+1)*S,i%4*S:(i%4+1)*S]=r
    cv2.imwrite(OUT+'a_cor.jpg',C,[1,90]); cv2.imwrite(OUT+'a_rel.jpg',N,[1,90])
