from comp import *
cv=grad((8,16,48),(40,92,130));spot(cv,1280,560,1200,(120,200,235),.6)
circ(cv,1280,470,470,(205,238,250),.55)
rgb,a=inked('bg_forest',scene=True,line=3.2,sat=1.15,gam=.8,seed=3)
rgb=rgb*np.array([.55,.72,.95]);blend(cv,rgb,a,0,0)
def fog(y0,hh,al,seed,col=(130,190,215)):
    n=noise(H,W,300,seed)*.6+noise(H,W,110,seed+1)*.4;yy=np.mgrid[0:H,0:W][0];m=np.clip(1-np.abs(yy-y0)/hh,0,1)*np.clip((n-.25)*1.8,0,1)*al;cv[:]=cv*(1-m[...,None])+np.array(col,np.float32)*m[...,None]
fog(1010,330,.75,3)
# giant Herobrine behind
rays(cv,1280,470,(200,235,255),n=22,al=.3,R=1500,seed=.1)
h,ha=inked('hero',hgt=2100,line=8,sat=.95,gam=.95,seed=6,gloss=.5,rim=(170,225,255),shade=(10,20,60))
yy=np.linspace(0,1,h.shape[0])[:,None,None];xx=np.linspace(-1,1,h.shape[1])[None,:,None]
lum=h.mean(-1,keepdims=True);white=np.clip((lum-205)/40,0,1);dark=h*np.array([.42,.52,.78]);h=dark*(1-white)+np.array([255,255,255])*white
top=(H*0+1120);stick(cv,h,ha,1280,1085,12,0,shadow=False,glow=(150,220,255))
EY=[(1150,318),(1411,318)]
import json
for x,y in EY:
    spot(cv,x,y,230,(190,240,255),.75);poly(cv,[(x-88,y-56),(x+88,y-56),(x+88,y+56),(x-88,y+56)],(255,255,255),1,8)
fog(1150,380,.7,8)
vig(cv,.6)
n,na,m=number(900,style='stone',depth=60);hh,ww=na.shape
# cracks with golden light
K=2;im=Image.new('L',(ww,hh));D=ImageDraw.Draw(im);q=np.random.default_rng(11)
def crack(x,y,t,L,wd):
    p=[(x,y)]
    while L>0:
        s=q.uniform(28,60);t+=q.uniform(-.75,.75);x+=s*np.cos(t);y+=s*np.sin(t);D.line([p[-1],(x,y)],fill=255,width=max(4,int(wd)));p.append((x,y));L-=s;wd*=.86
        if q.random()<.38 and wd>6:crack(x,y,t+q.choice([-1,1])*q.uniform(.7,1.2),L*.45,wd*.7)
for f in((.2,.28,.9,430,22),(.44,.42,2.3,420,22),(.18,.78,-.3,360,18),(.60,.23,.4,330,20),(.80,.38,2.1,460,22),(.66,.80,-1.2,240,16)):crack(ww*f[0],hh*f[1],*f[2:])
c=np.array(im,np.float32)/255*cv2.erode(m,ell(4));ink=smooth(cv2.dilate((c>.5).astype(np.uint8),ell(6)).astype(np.float32)*m)[...,None];gl=cv2.GaussianBlur(cv2.dilate((c>.5).astype(np.uint8),ell(16)).astype(np.float32),(0,0),20)[...,None]*.7*m[...,None]
n=n*(1-gl)+np.array([255,170,40])*gl;n=n*(1-ink)+np.array([60,22,0])*ink;c=smooth(c,1)[...,None];n=n*(1-c)+np.array([255,226,95])*c
stick(cv,n,na,1300,985,14,19,glow=(255,180,50))
x,xa=inked('axo',hgt=330,rot=-6,line=6,sat=1.35,gam=.85,seed=5,gloss=.7);stick(cv,x,xa,1590,585,10,14)
f,fa=inked('foxy3',hgt=1080,rot=2,line=7,sat=1.35,gam=.72,seed=14,gloss=.6,rim=(255,205,190));stick(cv,f,fa,420,890,11,15)
c,ca=inked('creeper3',hgt=860,rot=-6,line=7,sat=1.35,gam=.85,seed=21,gloss=.6,rim=(235,255,220));stick(cv,c,ca,2170,900,11,15)
for (x,y,l,t) in((1950,520,60,-2.5),(1935,620,60,3.1),(2410,520,60,-.7),(2430,620,60,0)):
    u=np.array([np.cos(t),np.sin(t)]);v=np.array([-u[1],u[0]]);P=np.array([x,y]);poly(cv,[P-v*6,P+u*l-v*11,P+u*l+v*11,P+v*6],(255,255,255),1,8)
q=np.random.default_rng(2)
for i in range(26):
    x,y=q.integers(700,1950),q.integers(300,1350);circ(cv,x,y,q.uniform(4,9),(255,220,110),.9)
save(cv,'thumb3')
