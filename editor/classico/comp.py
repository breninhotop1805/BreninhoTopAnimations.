import cv2,numpy as np,sys,math,os,subprocess
from PIL import Image,ImageDraw,ImageFont
cv2.setNumThreads(1)
W,H,F=1080,1920,60; RP='/home/user/BreninhoTopAnimations./editor/'
V0,V1,V2=.12,5.10,10.30; HUM,LOGO,EXIT,LEAK,END=3.02,3.66,5.05,10.25,11.75; N=int(END*F)
WD=[(0,'E'),(.08,'SE'),(.18,'EU'),(.24,'TE'),(.32,'FALAR'),(.62,'QUE'),(.94,'EXISTEM'),(1.24,'PROVAS'),(1.9,'DE'),(2.08,'QUE'),(2.17,'O'),(2.26,'ENDERMAN'),(2.62,'JÁ'),(2.74,'FOI'),(2.9,'HUMANO'),(3.42,'NO'),(3.56,None)]
W1=[(0,'MAS'),(.14,'ANTES'),(.32,'DE'),(.44,'CONTAR'),(1.12,'JÁ'),(1.24,'DEIXA'),(1.5,'SEU'),(1.72,'LIKE'),(2.02,'E'),(2.2,'SE'),(2.36,'INSCREVE'),(2.72,'NO'),(2.84,'CANAL'),(3.1,'PARA'),(3.27,'O'),(3.4,'WARDEN'),(3.76,'NÃO'),(3.9,'INVADIR'),(4.32,'SUA'),(4.5,'CASA!')]
CAP=[(V0+a,w) for a,w in WD]+[(EXIT,None)]+[(V1+a,w) for a,w in W1]+[(V2,'BEM'),(V2+.36,'PESSOAL'),(99,None)]
c01=lambda x:min(1,max(0,x)); sm=lambda a,b,x:(lambda k:k*k*(3-2*k))(c01((x-a)/(b-a))); eo=lambda x:1-(1-c01(x))**3
def ela(x,o=.09,w=9.5): # 0->1 passando do ponto
    return 0 if x<=0 else 1-math.exp(-x/o)*math.cos(w*x)
# legenda oficial do canal = a dos videos 3D (tools/legendar.py com DE_BAIXO=1): sempre branca, nasce de baixo com mola rapida
from PIL import ImageFilter
FT=ImageFont.truetype(RP+'fontes/KOMIKAX_.ttf',84); _c={}; CAPY=1395
def capimg(w):
    if w in _c: return _c[w]
    l,t,r,b=FT.getbbox(w,stroke_width=14); p=40; sz=(r-l+2*p,b-t+2*p)
    sh=Image.new('RGBA',sz,(0,0,0,0)); ImageDraw.Draw(sh).text((p-l+5,p-t+8),w,font=FT,fill=(0,0,0,150),stroke_width=14,stroke_fill=(0,0,0,150)); sh=sh.filter(ImageFilter.GaussianBlur(7))
    im=Image.new('RGBA',sz,(0,0,0,0)); ImageDraw.Draw(im).text((p-l,p-t),w,font=FT,fill=(255,255,255,255),stroke_width=14,stroke_fill=(0,0,0,255)); sh.alpha_composite(im)
    _c[w]=pm(cv2.cvtColor(np.array(sh),cv2.COLOR_RGBA2BGRA)); return _c[w]
def mola(u,k=2600.,c=60.):
    if u<=0: return 0.
    w0=math.sqrt(k); z=c/(2*w0); wd=w0*math.sqrt(1-z*z); return 1-math.exp(-z*w0*u)*(math.cos(wd*u)+z*w0/wd*math.sin(wd*u))
def junta(C): # palavra curtissima (<0,11 s) cola na seguinte pra nao piscar
    o=[];i=0
    while i<len(C):
        a,w=C[i]
        while w and i+1<len(C) and C[i+1][1] and len(C[i][1])<=2 and C[i+1][0]-C[i][0]<.11: i+=1; w+=' '+C[i][1]
        o.append((a-2/F,w)); i+=1
    return o
CAP=junta(CAP)
def pm(a): a=a.astype(np.float32)/255; a[...,:3]*=a[...,3:]; return a
def warp(s,x,y,sc,rot=0,flip=False): # sprite premultiplicado -> camada
    h,w=s.shape[:2]; M=cv2.getRotationMatrix2D((w/2,h/2),rot,sc); M[0,2]+=x-w/2; M[1,2]+=y-h/2
    return cv2.warpAffine(s,M,(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT)
def over(b,l,k=1): return b*(1-l[...,3:]*k)+l[...,:3]*k
def mblur(fn,t,n=2,sh=.7): # borrao real: media de sub-instantes
    p=[fn(t-.5*sh/F),fn(t+.5*sh/F)]
    v=max(abs(p[0][0]-p[-1][0])+abs(p[0][1]-p[-1][1])+1400*abs(p[0][2]-p[-1][2]),12*abs(p[0][3]-p[-1][3]))
    if v<5: return [fn(t)]
    n=int(min(22,max(5,v/7))); return [fn(t+(i/(n-1)-.5)*sh/F) for i in range(n)]
def spr(s,fn,t): P=mblur(fn,t); return sum(warp(s,*q) for q in P)/len(P)
def shadow(l,dx=16,dy=20,k=.55):
    a=cv2.resize(l[...,3],(W//4,H//4)); a=cv2.GaussianBlur(a,(0,0),4); a=cv2.warpAffine(a,np.float32([[1,0,dx/4],[0,1,dy/4]]),(W//4,H//4)); return cv2.resize(a,(W,H))[...,None]*k
def outline(s,r=7): # contorno branco de figurinha
    a=cv2.dilate(s[...,3],cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1))); a=cv2.GaussianBlur(a,(0,0),1.2); o=np.dstack([a]*4); return s+o*(1-s[...,3:])
def grid(c1,c2,cx,cy,sc,rot,lw=3,la=.75):
    y=np.linspace(0,1,H,dtype=np.float32)[:,None,None]; b=np.repeat(np.float32(c1)*(1-y)+np.float32(c2)*y,W,1)
    g=np.zeros((1200,1200),np.float32); 
    for k in range(0,1200,200): g[:,k:k+lw]=la; g[k:k+lw]=la
    M=cv2.getRotationMatrix2D((600,600),rot,sc); M[0,2]+=W/2-600+cx; M[1,2]+=H/2-600+cy
    m=cv2.warpAffine(g,M,(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_WRAP)
    return b*(1-m[...,None])+m[...,None]
def grade(b,c=1.18,s=1.28,sh=.5,bl=.22):
    sm_=cv2.resize(b,(W//4,H//4),interpolation=cv2.INTER_AREA); br=np.clip(sm_-.6,0,1); br=cv2.resize(cv2.GaussianBlur(br,(0,0),9),(W,H)); b=b+br*bl*3
    b=b+(b-cv2.GaussianBlur(b,(0,0),2))*sh; g=b@np.float32([.114,.587,.299]); b=g[...,None]+(b-g[...,None])*s; return np.clip((b-.42)*c+.42,0,None)
def zoom(b,z,x=0,y=0,rot=0,blur=0):
    def one(z): M=cv2.getRotationMatrix2D((W/2,H/2),rot,z); M[0,2]+=x;M[1,2]+=y; return cv2.warpAffine(b,M,(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT_101)
    return one(z) if blur<.004 else sum(one(z*(1+blur*(i/6-.5))) for i in range(7))/7
YY,XX=np.mgrid[0:H,0:W].astype(np.float32)
def lens(b,k,z=1.): # k>0 encolhe o centro e entorta a borda
    x=(XX-W/2)/(W/2);y=(YY-H/2)/(H/2);r=x*x+y*y; f=(1+k*(1.6-.55*r))/z
    return cv2.remap(b,(x*f*W/2+W/2),(y*f*H/2+H/2),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT_101)
def rgb(b,d): 
    if d<1: return b
    return np.dstack([np.roll(b[...,0],-int(d),1),b[...,1],np.roll(b[...,2],int(d),1)])
def fr(d,i,ext='jpg',a=False):
    im=cv2.imread(f'r_{d}/{max(0,i):04d}.{ext}',-1); return pm(im) if a else im.astype(np.float32)/255
_s={}
def sp(d,t):
    i=int(t*F/1.0)%40
    if (d,i) not in _s:
        if len(_s)>6:_s.clear()
        s=fr(d,i,'png',True); s[...,:3]=np.minimum(s[...,:3]*(1.45 if d=='png1' else 1.12),s[...,3:]); _s[d,i]=outline(s)
    return _s[d,i]
lg=cv2.imread(RP+'assets/minecraft_logo.png',-1); ys,xs=np.where(lg[...,3]>20); lg=lg[ys.min():ys.max()+1,xs.min():xs.max()+1]; k=960/lg.shape[1]; lg=pm(cv2.resize(lg,None,fx=k,fy=k,interpolation=cv2.INTER_AREA if k<1 else cv2.INTER_CUBIC)); lg=cv2.copyMakeBorder(lg,60,60,60,60,cv2.BORDER_CONSTANT); lg=np.clip(outline(np.clip(lg,0,1),9),0,1)
def lupa(b,x,y,R,z):
    m=np.hypot(XX-x,YY-y); I=m<R; q=cv2.remap(b,(XX-x)/z*(.9+.1*(m/R)**2)+x,(YY-y)/z*(.9+.1*(m/R)**2)+y,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
    s=np.zeros((H,W,4),np.float32); a=math.radians(48); p=lambda r:(int(x+math.cos(a)*r),int(y+math.sin(a)*r))
    cv2.line(s,p(R),p(R*2.05),(.05,.05,.06,1),62,cv2.LINE_AA); cv2.line(s,p(R*1.18),p(R*2.02),(.18,.16,.2,1),36,cv2.LINE_AA); cv2.line(s,p(R),p(R*1.2),(.75,.75,.78,1),44,cv2.LINE_AA)
    b=b*(1-shadow(s)); b=np.where(I[...,None],q*1.1+.04,b); r=np.clip(3-abs(m-R)/9,0,1)[...,None]; ang=np.arctan2(YY-y,XX-x); c=(.62+.33*np.cos(ang*2+1))[...,None]; b=over(b,s); return b*(1-r)+c*r
pulses=[(HUM-.13,.05),(HUM-.02,.055),(HUM+.09,.045)]
def gancho(t):
    alt=t>=HUM-.01
    # camera: recua, golpe no ENDERMAN, assenta; aterrissagem depois da troca
    tE=V0+2.24; z=1+.05*ela(t-1.12,.12,7)-.05*sm(1.7,tE,t)+.92*(ela(t-tE,.075,12) if t<HUM+.1 else 0)
    if t>=HUM+.1: z=1+.92*math.exp(-(t-HUM-.1)/.07)*math.cos(11*(t-HUM-.1))+.045*c01((t-HUM)/1.6)
    fy=640*(z-1) if t>1.9 else 0
    def P(tt):
        a=tt-1.10; e=ela(a,.10,10.5); q=lambda v:v
        zz=z; return (W/2+(1-e)*1150,H*.53+fy*1.25+(1-e)*420,.98*zz,-16*(1-e)+1.6*math.sin(tt*2.2))
    if not alt: b=grid((.86,.10,.60),(.42,.02,.16),18*t,-22*t+fy*.6,1+.5*(z-1),2*math.sin(t*.8))
    else: b=grid((.10,.05,.42),(.02,.01,.05),18*t,-22*t,1+.5*(z-1),2*math.sin(t*.8)+2,la=.55); b=rgb(b,3)
    if t<1.42: # clipe real -> grade
        i=min(83,int(t*F)); c=zoom(grade(fr('floresta',i),1.12,1.25),1.05+.05*t); c=c*sm(0,.4,t); g=sm(.98,1.36,t)
        if g>0: l=grid((0,0,0),(0,0,0),18*t,-22*t,1,2*math.sin(t*.8)); c=np.maximum(c,l*min(1,g*2.2)); c=c*(1-g*.35)+np.float32((.75,.06,.5))*g*.35
        b=c*(1-g)+b*g
    if t>1.06:
        f=P
        if alt: f=lambda tt:(W/2+30+3*math.sin(tt*70)*math.exp(-(tt-HUM)*4),H*.53+fy*1.25,1.0*z,1.5*math.sin(tt*2.2)-2)
        l=spr(sp('png2' if alt else 'png1',t),f,t); b=over(b*(1-shadow(l)),l)
        if alt and t<HUM+.5: b=rgb(b,14*math.exp(-(t-HUM)*7))
    a=t-(V0+1.02)
    if 0<a<1.05: # lupa em PROVAS
        e=ela(a-.12,.09,10); o=sm(.82,1.0,a); b=lupa(b,470+(1-e)*-900-o*1200+70*a,470+(1-e)*600+20*math.sin(a*5),215,1.9)
    # troca: 3 pulsos
    for p,w in pulses:
        k=math.exp(-((t-p)/w*1.7)**2)
        if k>.02: g=cv2.GaussianBlur(cv2.resize(b,(W//4,H//4)),(0,0),7); b=b*(1+2.6*k)+cv2.resize(g,(W,H))*2.2*k+np.float32((.16,.34,.20))*k
    a=t-LOGO
    if a>0:
        d=sm(0,.35,a); b=cv2.GaussianBlur(b,(0,0),.1+9*d)*(1-.45*d)
        l=spr(lg,lambda tt:(W/2,H*.50+(1-ela(tt-LOGO,.085,8.5))*1250,1+.06*c01((tt-LOGO)/1.4)+.10*math.exp(-abs(tt-LOGO-.62)*14),1.2*math.sin(tt*3)-1),t); b=over(b*(1-shadow(l,14,26,.7)),l)
    return b
def warden(t):
    a=t-EXIT; i=min(323,int(round(a*F))); b=fr('warden',i); I,C,WA=V1+2.36-EXIT,V1+4.5-EXIT,V1+3.4-EXIT
    p=lambda s,k,d:k*math.exp(-(a-s)/d)*(a>=s); z=1.03+.05*(a/5)+p(I,.14,.16)+p(WA,.20,.14)+p(C,.22,.2); s=p(I,16,.25)+p(WA,34,.22)+p(C,30,.35)
    b=grade(b*1.22,1.16,1.12,.5,.35); b=zoom(b,z,s*math.sin(a*83),s*math.cos(a*71),s*.05*math.sin(a*60),blur=p(I,.10,.07)+p(WA,.2,.07)+p(C,.14,.07)); b=rgb(b,p(WA,16,.12)+p(C,12,.12))
    v=1-.42*((XX/W-.5)**2*1.7+(YY/H-.5)**2*1.5)[...,None]*2; b=b*v
    r=p(WA,.55,.10)+p(C,.35,.10); return b+np.float32((.25,.1,.9))*r*.35
def leak(b,t):
    x=(t-LEAK)*F # quadros em relacao ao corte
    if not -8<x<9: return b
    n=.5+.5*np.sin(XX/W*3.1+YY/H*2.2+x*.35)*np.cos(YY/H*4-x*.2); 
    red,ora,yel=np.float32((.02,.10,.95)),np.float32((.05,.48,1.)),np.float32((.45,.88,1.))
    if x<0: k=sm(-8,-1,x); c=red*(1-sm(-6,-3.5,x))+ora*sm(-6,-3.5,x); w=sm(-2.6,-.4,x)
    else: k=1-sm(1,9,x); c=ora*(1-sm(4,7,x))+red*sm(4,7,x); c=c*(1-.7*(1-sm(0,3,x)))+yel*.7*(1-sm(0,3,x)); w=1-sm(.4,2.6,x)
    m=(k*(.55+.75*n))[...,None]; b=1-(1-np.clip(b,0,1))*(1-np.clip(c*m,0,1)); return b*(1-w)+w*np.float32((.93,.99,1.))
def frame(n):
    t=n/F
    if t<EXIT:
        b=gancho(t); x=(t-(EXIT-14/F))*F/14
        if x>0: e=x**1.7; b=lens(b,1.5*e,1+.25*math.sin(x*3.14)); q=zoom(b,1,blur=.28*e); b=q
        if n>=int(EXIT*F)-3: b=cv2.GaussianBlur(b,(0,0),14)*2.3+.22
    elif t<LEAK:
        b=warden(t); x=(t-EXIT)*F/10
        if x<1: e=(1-x)**2; b=zoom(lens(b,1.6*e),1,blur=.2*e)+.55*max(0,1-x*3)
    else:
        a=t-LEAK; b=zoom(grade(fr('end',min(89,int(a*F))),1.0,1.2),1.0+.55*math.exp(-a/.16)+.05*a,blur=.12*math.exp(-a/.09)); b=b*(1-sm(END-.32,END-.05,t))
    b=leak(b,t); b=np.clip(b,0,1)
    j=max([k for k,(a,w) in enumerate(CAP) if t>=a-1e-6],default=None)
    if j is not None and CAP[j][1] and not(V1+.76<=t<V1+1.10):
        a,w=CAP[j]; q=mola(t-a+1/F); b=over(b,warp(capimg(w),W/2,CAPY+30*(1-q),.62+.38*q),1-sm(END-.32,END-.05,t))
    return (np.clip(b,0,1)*255+.5).astype(np.uint8)
if __name__=='__main__':
    if sys.argv[1]=='s':
        T=[int(x) for x in sys.argv[3].split(',')]; q=[cv2.resize(frame(n),(270,480),interpolation=cv2.INTER_AREA) for n in T]
        for n,a in zip(T,q): cv2.putText(a,str(n),(4,16),0,.5,(0,255,255),1)
        c=8; q+= [q[0]*0]*(-len(q)%c); cv2.imwrite(sys.argv[2],np.vstack([np.hstack(q[i:i+c]) for i in range(0,len(q),c)]))
    else:
        a,b,o=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3]
        p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r','60','-i','-','-c:v','libx264','-crf','12','-preset','veryfast','-threads','1','-pix_fmt','yuv420p',o],stdin=subprocess.PIPE)
        for n in range(a,min(b,N)): p.stdin.write(frame(n).tobytes())
        p.stdin.close();p.wait()
