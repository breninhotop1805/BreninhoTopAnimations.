# NOVA FASE: hand-painted, clean, light textures (no grunge). Same layer names as the old atlas + new ones. cor = sqrt(tone / 4) (0.5 = neutral), rel = normal xy + ao.
import numpy as np, cv2, sys
from scipy.spatial import cKDTree
from multiprocessing import Pool
S=1024; Y,X=np.mgrid[0:S,0:S].astype(np.float32); U,V=X/S,Y/S; TAU=2*np.pi
def R(s): return np.random.default_rng(s)
def noise(f,sd,ax=1,ay=1,oct=1):
    out=np.zeros((S,S),np.float32); a=1; tot=0
    for o in range(oct):
        gx,gy=max(1,int(f*ax*2**o)),max(1,int(f*ay*2**o)); g=R(sd+o*17).random((gy,gx)).astype(np.float32); g=np.pad(g,((3,3),(3,3)),'wrap')
        h=cv2.resize(g,None,fx=S/gx,fy=S/gy,interpolation=cv2.INTER_CUBIC); ox,oy=int(round(3*S/gx)),int(round(3*S/gy)); h=cv2.resize(h,((gx+6)*S//gx if (gx+6)*S%gx==0 else h.shape[1],h.shape[0])); out+=a*h[oy:oy+S,ox:ox+S]; tot+=a; a*=.5
    return out/tot
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def blur(m,s): p=int(3*s)+2; return cv2.GaussianBlur(np.pad(m,p,'wrap'),(0,0),s)[p:-p,p:-p]
def strokes(sd,n,L,w,ang,jit=.3,amp=1.):   # soft brush marks, wrapped
    m=np.zeros((S,S),np.float32); r=R(sd)
    for i in range(n):
        x,y=r.random(2)*S; a=ang+(r.random()-.5)*jit*2; l=L*(.5+r.random()); v=(r.random()-.5)*2*amp; q=(r.random()-.5)*l*.3
        P=np.array([[x+np.cos(a)*l*(t-.5)-np.sin(a)*q*4*t*(1-t),y+np.sin(a)*l*(t-.5)+np.cos(a)*q*4*t*(1-t)] for t in np.linspace(0,1,9)])
        for ox in (-S,0,S):
            for oy in (-S,0,S):
                Q=P+[ox,oy]
                if Q[:,0].max()<-40 or Q[:,0].min()>S+40 or Q[:,1].max()<-40 or Q[:,1].min()>S+40: continue
                cv2.polylines(m,[np.int32(Q*8)],False,float(v),max(1,int(w*(.6+.8*r.random()))),cv2.LINE_AA,3)
    return m
def cells(rows,cols,off=.5,gap=.05,rad=.12,ar=1.):   # brick/slab grid: distance to the edge, ids
    p=V*rows; r=np.floor(p); u=U*cols+off*(r%2); c=np.floor(u)%cols; fx,fy=(u%1),(p%1); dx=np.minimum(fx,1-fx)*(rows/cols)*ar; dy=np.minimum(fy,1-fy); 
    qx,qy=np.maximum(rad-(dx-gap),0),np.maximum(rad-(dy-gap),0); d=np.where((dx<gap+rad)&(dy<gap+rad),rad-np.hypot(qx,qy),np.minimum(dx,dy)-gap); return d,(r*131+c*17).astype(int),fx,fy
def idv(i,k): v=np.sin(i*12.9898+k*78.233)*43758.5453; return (v-np.floor(v)).astype(np.float32)
def voro(n,sd,sx=1,sy=1,rel=0):
    r=R(sd); P=r.random((n,2)); 
    for _ in range(rel):
        A=np.concatenate([P+[a,b] for a in(-1,0,1) for b in(-1,0,1)]); g=r.random((n*60,2)); i=cKDTree(A*[sx,sy]).query(g*[sx,sy])[1]; 
        P=np.array([g[(i%n)==k].mean(0) if ((i%n)==k).any() and False else P[k] for k in range(n)])
    A=np.concatenate([P+[a,b] for a in(-1,0,1) for b in(-1,0,1)]); q=np.stack([U.ravel()*sx,V.ravel()*sy],1); d,i=cKDTree(A*[sx,sy]).query(q,k=2,workers=1)
    return (d[:,1]-d[:,0]).reshape(S,S).astype(np.float32),(i[:,0]%n).reshape(S,S),d[:,0].reshape(S,S).astype(np.float32)
def grain(vert,f,sd,wob=.02):   # cartoon wood: a few long wavy lines
    a,b=(U,V) if vert else (V,U); w=noise(3,sd,1 if vert else 2,2 if vert else 1); n=np.sin(TAU*f*(a+wob*(w-.5)*2+wob*.4*np.sin(TAU*b*2+sd))); fi=noise(1,sd+5,90 if vert else 3,3 if vert else 90); return .5+.5*n,fi
def planks(vert,n,sd,seam=.035,tone=.1,brk=2):
    a,b=(U,V) if vert else (V,U); p=a*n; c=np.floor(p); f=p%1; sh=idv(c,3); q=b*brk+sh; j=np.floor(q)%brk; fb=q%1; d=np.minimum(np.minimum(f,1-f)-seam,(np.minimum(fb,1-fb))*n/brk-seam); i=(c*31+j*7).astype(int)
    w=noise(4,sd,.5 if vert else 1.5,1.5 if vert else .5); g=.5+.5*np.sin(TAU*(3.2*(f-.5)*(1+.5*idv(i,2))+1.1*(w-.5)*3+idv(i,4)*6)); fi=noise(1,sd+9,140 if vert else 4,4 if vert else 140)
    e=ss(0,.05,d); t=1+tone*(idv(i,1)-.5)*2+.055*(g-.5)*2+.05*(fi-.5)*2; t=t*(.62+.38*e)+.07*np.exp(-((d-.06)/.03)**2); return t,ss(0,.06,d)*1.+.08*g,.75+.25*e
def F(n):
    if n=='reboco': t=1+.05*(noise(4,1,oct=2)-.5)*2+.03*blur(strokes(2,260,190,16,.5,1.2),5); return t,.5*blur(strokes(3,420,150,12,.4,1.4),3),1
    if n=='liso': t=1+.028*(noise(3,4,oct=2)-.5)*2+.012*blur(strokes(5,160,240,22,.2,.8),7); return t,.12*noise(6,5),1
    if n in('tijolo','tijpint'):
        d,i,fx,fy=cells(8,4,.5,.05,.14); e=ss(0,.05,d); k=.075 if n=='tijolo' else .03; t=1+k*(idv(i,1)-.5)*2+.03*(noise(9,7,oct=2)-.5)*2+.05*ss(.1,0,d)*(fy<.5)*e
        t=np.where(n=='tijolo',e*t+(1-e)*1.34,t*(.8+.2*e)); return t,ss(0,.1,d)+.06*noise(20,8),.8+.2*e
    if n=='taco': return planks(False,8,11,.02,.09,2)
    if n=='deck': return planks(False,7,12,.05,.07,1)
    if n=='tabuaV': return planks(True,7,13,.035,.07,1)
    if n=='tora': return planks(False,8,14,.05,.1,2)
    if n=='siding': p=V*6; f=p%1; e=ss(0,.05,f)*ss(1,.985,f); g,fi=grain(False,5,15); t=(1.05-.1*f)*(.72+.28*e)+.03*(fi-.5); return t,(1-f)*1.4*e+.05*fi,.8+.2*e
    if n=='veio': w=noise(3,16,2,.6); g=.5+.5*np.sin(TAU*(6*U+1.5*(w-.5)*2+.4*np.sin(TAU*V))); fi=noise(1,17,120,3); t=1+.06*(g-.5)*2+.045*(fi-.5)*2; return t,.25*g+.15*fi,1
    if n in('paral','leque'):
        k=8 if n=='paral' else 13; d,i,fx,fy=cells(k,k,.5,.05,.3); e=ss(0,.07,d); t=(1+.1*(idv(i,1)-.5)*2+.03*(noise(14,18)-.5)*2+.05*ss(.12,.02,d)*(fy<.5))*e+(1-e)*.7; return t,np.sqrt(np.clip(d*2.6,0,1)),.72+.28*e
    if n=='bloco': d,i,fx,fy=cells(5,3,.5,.03,.1); e=ss(0,.035,d); t=(1+.07*(idv(i,1)-.5)*2+.05*(noise(7,19,oct=3)-.5)*2+.07*ss(.07,.02,d)*(fy<.5))*e+(1-e)*.74; return t,ss(0,.08,d)+.1*noise(9,20,oct=2),.75+.25*e
    if n in('rustica','rocha','penhasco'):
        a=dict(rustica=(46,21,1,1.25),rocha=(24,22,1,1),penhasco=(40,23,1.7,.6))[n]; f,i,d0=voro(*a); g=f*6.4 if n=='rustica' else f*5; e=ss(.06,.2,g) if n=='rustica' else ss(0,.1,g); t=1+(.09 if n=='rustica' else .075)*(idv(i,1)-.5)*2+.05*(noise(6,24,oct=3)-.5)*2+.05*ss(.45,.15,g)
        t=t*e+(1-e)*(1.24 if n=='rustica' else .84); return t,ss(0,.55,g)*(.9 if n=='rustica' else .7)+.14*noise(10,25,oct=2),.8+.2*e
    if n=='telha':
        nx,ny=10,7; u=U*nx; c=np.floor(u); fx=u%1; p=V*ny; r=np.floor(p); f=p%1; h=np.sqrt(np.clip(1-((fx-.5)*2.15)**2,0,1)); e=ss(0,.09,f); i=(r*13+c*7).astype(int); t=(1+.09*(idv(i,1)-.5)*2+.02*(noise(8,26)-.5))*(.7+.3*ss(0,.35,h))*(.68+.32*e); return t,h*1.5+f*.5,.65+.35*ss(0,.5,h)*e
    if n=='ardosia':
        nx,ny=10,10; p=V*ny; r=np.floor(p); f=p%1; u=U*nx+.5*(r%2); c=np.floor(u)%nx; fx=u%1-.5; b=f-(1-1.1*fx*fx*1.6); i=(r*13+c*7).astype(int); e=ss(0,.1,np.abs(b))*ss(.0,.05,.5-np.abs(fx)); t=(1+.1*(idv(i,1)-.5)*2+.1*(f-.5))*(.7+.3*e); return t,(1-f)*.0+f*.9*e,.7+.3*e
    if n=='grama': t=1+.09*(noise(5,27,oct=2)-.5)*2+.17*blur(strokes(28,5200,26,3.2,-1.57,.7),.7); return t,.6*blur(strokes(29,5200,26,3.2,-1.57,.7),1.0),1
    if n=='folhas':
        t=np.full((S,S),.84,np.float32); h=np.zeros((S,S),np.float32); r=R(30)
        for k in range(620):
            x,y=r.random(2)*S; a=r.random()*360; l=30+16*r.random(); v=.86+.32*(k/620)+.1*(r.random()-.5)
            for ox in(-S,0,S):
                for oy in(-S,0,S):
                    if -60<x+ox<S+60 and -60<y+oy<S+60:
                        c=(int(x+ox),int(y+oy)); cv2.ellipse(t,c,(int(l),int(l*.46)),a,0,360,float(v*.8),-1,cv2.LINE_AA); cv2.ellipse(t,c,(int(l*.92),int(l*.38)),a,0,360,float(v),-1,cv2.LINE_AA); cv2.ellipse(h,c,(int(l),int(l*.46)),a,0,360,float(k/620),-1,cv2.LINE_AA)
                        dx,dy=np.cos(np.radians(a))*l*.8,np.sin(np.radians(a))*l*.8; cv2.line(t,(int(c[0]-dx),int(c[1]-dy)),(int(c[0]+dx),int(c[1]+dy)),float(v*1.12),2,cv2.LINE_AA)
        return t,blur(h,1.5)*1.2,.9
    if n=='terra': f,i,d0=voro(130,31); k=(idv(i,1)>.72)*ss(.022,.016,d0*(1+.6*idv(i,2))); t=1+.08*(noise(5,32,oct=3)-.5)*2+.1*k; return t,.4*noise(10,33,oct=3)+.6*blur(k.astype(np.float32),2),1
    if n=='areia': w=noise(3,34,oct=2); g=.5+.5*np.sin(TAU*(9*V+1.6*(w-.5)*2+.25*np.sin(TAU*2*U))); sp=R(35).random((S,S)).astype(np.float32); sp=blur(sp,.8); t=1+.035*(g-.5)*2+.045*(noise(4,36,oct=2)-.5)*2+.22*(sp-.5); return t,.45*g+.5*sp,1
    if n=='casca': f,i,d0=voro(110,37,2.6,.75); e=ss(.01,.12,f); t=(1+.07*(idv(i,1)-.5)*2+.03*(np.clip(noise(1,38,40,5),0,1)-.5)*2)*(.8+.2*e); return t,ss(0,.2,f),.8+.2*e
    if n=='piso': a,b=(U+V)*3,(U-V)*3; d=np.minimum(np.minimum(a%1,1-a%1),np.minimum(b%1,1-b%1)); i=((np.floor(a)%3)*7+(np.floor(b)%3)*13).astype(int); e=ss(.012,.03,d); t=(1+.05*(((np.floor(a)+np.floor(b))%2)*2-1)+.025*(noise(4,39)-.5)*2+.04*ss(.07,.03,d))*e+(1-e)*1.12; return t,e*.5,.88+.12*e
    if n=='laje': d,i,fx,fy=cells(3,3,0,.016,.05); e=ss(0,.02,d); t=(1+.05*(idv(i,1)-.5)*2+.045*(noise(5,40,oct=3)-.5)*2+.05*ss(.05,.015,d))*e+(1-e)*.8; return t,e*.6+.06*noise(12,41),.82+.18*e
    if n=='ferro': fi=noise(1,42,3,160); t=1+.03*(fi-.5)*2+.03*(noise(3,43)-.5)*2; return t,.1*fi,1
    if n=='onda': w=noise(3,45); g=.5+.5*np.sin(TAU*(8*V+1.3*(w-.5)*2+.35*np.sin(TAU*3*U))); return 1+.07*(g-.5)*2+.06*ss(.86,1,g),.6*g,1
    # patterns
    T=np.ones((S,S),np.float32); base=1+.02*(noise(4,46)-.5)*2
    if n=='xadrez': c=(np.floor(U*4)+np.floor(V*4))%2; d=np.minimum(np.minimum(U*4%1,1-U*4%1),np.minimum(V*4%1,1-V*4%1)); e=ss(.004,.02,d); return base*(1.13-.32*c)*(.86+.14*e)+.03*ss(.05,.02,d),e*.35,.9+.1*e
    if n=='azulejo': d,i,fx,fy=cells(8,8,0,.035,.09); e=ss(0,.04,d); return (1+.035*(idv(i,1)-.5)*2+.07*ss(.12,.03,d)*(fy<.5)*(fx<.8))*e+(1-e)*.82,ss(0,.09,d),.86+.14*e
    if n=='listra': return base*(1+.085*np.sign(np.sin(TAU*8*U)))*(1-.05*ss(.12,.0,np.abs(np.sin(TAU*8*U)))),.05*noise(8,47),1
    if n=='bolinha':
        p=V*8; r=np.floor(p); u=U*8+.5*(r%2); d=np.hypot(u%1-.5,p%1-.5); return base*(.96+.24*ss(.2,.17,d)),.05*noise(8,48),1
    if n=='ripado': f=U*14%1; e=ss(.0,.12,np.minimum(f,1-f)-.05); fi=noise(1,49,120,3); return (1+.05*(idv(np.floor(U*14).astype(int),1)-.5)*2+.04*(fi-.5)*2+.06*ss(.5,.2,f))*(.5+.5*e),e,.6+.4*e
    if n=='hexa':
        k=7; x,y=U*k,V*k*8/7; r3=1.; best=np.full((S,S),9.,np.float32); sec=best.copy(); ii=np.zeros((S,S))
        for a in range(-1,9):
            for b in range(-1,10):
                cx=a+.5*(b%2); d=np.maximum(np.abs(x-cx),np.abs(x-cx)*.5+np.abs(y-b)*.866); m=d<best; sec=np.where(m,best,np.minimum(sec,d)); ii=np.where(m,(a%7)*7+(b%8)*13,ii); best=np.where(m,d,best)
        d=sec-best; e=ss(.05,.12,d); return (1+.07*(idv(ii,1)-.5)*2+.04*ss(.25,.1,d))*e+(1-e)*1.15,ss(.03,.2,d),.88+.12*e
    if n in('damasco','florido'):   # wallpaper with big simple flowers and leaves
        r=R(50); N=6 if n=="damasco" else 4; amp=.085 if n=='damasco' else .12
        for j in range(N):
            for q in range(N):
                cx,cy=(q+.5*(j%2)+.25)*S/N,(j+.5)*S/N; s=S/N*.34
                for ox in(-S,0,S):
                    for oy in(-S,0,S):
                        x,y=cx+ox,cy+oy
                        if not(-S/N<x<S+S/N and -S/N<y<S+S/N): continue
                        for a in((-.6,.75),(.6,.75),(-.5,-.8),(.5,-.8)) if n=='damasco' else((-.8,.7),(.8,.6)):
                            cv2.ellipse(T,(int(x+a[0]*s),int(y+a[1]*s)),(int(s*.44),int(s*.17)),float(np.degrees(np.arctan2(a[1],a[0]))),0,360,1-amp*.9,-1,cv2.LINE_AA)
                        for k in range(6 if n=='damasco' else 5):
                            t0=k/(6 if n=='damasco' else 5)*TAU+.3; cv2.circle(T,(int(x+np.cos(t0)*s*.34),int(y+np.sin(t0)*s*.34)),int(s*.25),1+amp,-1,cv2.LINE_AA)
                        cv2.circle(T,(int(x),int(y)),int(s*.2),1-amp,-1,cv2.LINE_AA)
        return T*base,.05*noise(8,51),1
    raise SystemExit(n)
A=["reboco","liso","tijolo","tijpint","taco","deck","tabuaV","siding","tora","veio","paral","leque","bloco","rustica","telha","ardosia","rocha","penhasco","grama","folhas","terra","areia","casca","piso","laje","ferro","damasco","onda","xadrez","azulejo","listra","bolinha","ripado","hexa","florido"]
def go(n):
    t,h,ao=F(n); t=np.asarray(t,np.float32)*np.ones((S,S),np.float32); h=np.asarray(h,np.float32)*np.ones((S,S),np.float32); ao=np.asarray(ao,np.float32)*np.ones((S,S),np.float32); t/=t.mean() if n!='tijolo' else 1.03
    c=np.sqrt(np.clip(t,0,4)/4); h=blur(h,1.2); dx=(np.roll(h,-1,1)-np.roll(h,1,1))*9; dy=(np.roll(h,-1,0)-np.roll(h,1,0))*9; L=np.sqrt(dx*dx+dy*dy+1); 
    return n,np.uint8(np.clip(c*255,0,255)),np.uint8(np.clip(np.stack([.5-.5*dx/L,.5-.5*dy/L,ao],2)*255+.5,0,255))
if __name__=='__main__':
    D=sys.argv[1]; r=-(-len(A)//4); C=np.full((r*S,4*S,3),128,np.uint8); N=np.zeros((r*S,4*S,3),np.uint8); N[...]=(128,128,255)
    with Pool(4) as p:
        for n,c,m in p.imap_unordered(go,A): i=A.index(n); y,x=i//4*S,i%4*S; C[y:y+S,x:x+S]=c[...,None]; N[y:y+S,x:x+S]=m
    cv2.imwrite(D+'/a_cor.jpg',C,[1,90]); cv2.imwrite(D+'/a_rel.jpg',N[...,::-1],[1,90]); print(len(A),A)
