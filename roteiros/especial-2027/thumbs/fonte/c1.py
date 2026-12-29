from comp import *
cv=grad((40,205,240),(6,70,170));yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
SPL=lambda y:1335-(y/H)*150
L=smooth((xx<SPL(yy)).astype(np.float32),1.6);Rm=1-L
# LEFT ocean
rays(cv,430,-350,(190,255,255),n=30,al=.38,R=2100,seed=.05,w=.4)
rgb,a=inked('bg_ocean',scene=True,line=3.2,sat=1.3,gam=.8,seed=3);h,w=a.shape
dep=np.clip((np.mgrid[0:h,0:w][0]-600)/700,0,1)[...,None];rgb=rgb*(.45+.45*dep)+np.array([20,140,205])*(.55-.45*dep)
blend(cv,rgb,a,-110,0)
# RIGHT cave
right=grad((3,30,44),(2,14,26));rg,al=inked('bg_cave',scene=True,line=3.2,sat=1.25,gam=.72,seed=5);blend(right,rg*.8,al,1130,0)
spot(right,2000,650,1100,(10,150,165),.55);
rays(right,1555,370,(255,214,90),n=22,al=.5,R=1100,seed=.2)
spot(right,1555,370,640,(255,225,120),.85)
cv=cv*L[...,None]+right*Rm[...,None]
vig(cv,.5)
# warden
rgb,a=inked('warden',hgt=1420,rot=-5,line=7,sat=1.35,gam=.62,seed=8,gloss=.6,rim=(170,255,250),shade=(20,60,110));stick(cv,rgb,a,2130,900,11,15,glow=(20,200,215))
# sweat
def drop(x,y,s,r):
    p=[];t=np.linspace(0,np.pi,24)
    p=[(0,-2.1)]+[(np.sin(q),-np.cos(q)*1) for q in np.linspace(.75,2*np.pi-.75,30)]
    p=[(x+s*(a*np.cos(r)-b*np.sin(r)),y+s*(a*np.sin(r)+b*np.cos(r))) for a,b in p];poly(cv,p,(105,215,255),1,9);circ(cv,x-s*.3,y+s*.25,s*.24,(255,255,255))
for q in((1890,300,34,-.7),(1770,640,28,-1.2),(2300,310,34,.6),(2445,650,28,1.2)):drop(*q)
# squid + milk + bucket + foxy
from PIL import Image as I
bg,ba=inked('bucket',hgt=300,rot=6,line=6,sat=1.1,gam=.8,seed=11)
sq,sa=inked('squid',hgt=900,rot=0,line=7,sat=1.45,gam=.62,seed=12,gloss=.7,rim=(200,235,255));stick(cv,sq,sa,830,560,11,15)
# milk stream
def stream(x0,y0,x1,y1,wd):
    p=[];q=[]
    for t in np.linspace(0,1,24):
        x=x0+(x1-x0)*t+np.sin(t*5)*4;y=y0+(y1-y0)*t;ww=wd*(1+.18*np.sin(t*9));p.append((x-ww,y));q.append((x+ww,y))
    poly(cv,p+q[::-1],(255,255,255),1,9);poly(cv,[(a+wd*1.2,b) for a,b in p]+q[::-1],(196,216,240),1)
stream(745,905,740,1120,19);stream(655,905,685,1120,15)
stick(cv,bg,ba,715,1225,10,14)
for x,y,r in((590,1080,17),(900,1100,15),(620,1010,11),(880,1030,10),(560,1160,10)):circ(cv,x,y,r,(255,255,255),1,8)
fx,fa=inked('foxy1',hgt=1080,rot=3,line=7,sat=1.35,gam=.72,seed=14,gloss=.6,rim=(255,205,190));stick(cv,fx,fa,335,850,11,15)
# bubbles
rng=np.random.default_rng(3)
for x,y,r in((90,190,38),(170,90,20),(520,110,26),(600,210,14),(1105,120,30),(1165,220,16),(80,330,14)):
    circ(cv,x,y,r,(150,240,255),.45,0);im=I.new('L',(W,H));ImageDraw.Draw(im).ellipse((x-r,y-r,x+r,y+r),outline=255,width=6);blend(cv,(255,255,255),np.array(im,np.float32)/255*.9,0,0);circ(cv,x-r*.35,y-r*.35,r*.2,(255,255,255))
# divider
poly(cv,[(SPL(0)-22,-20),(SPL(0)+22,-20),(SPL(H)+22,H+20),(SPL(H)-22,H+20)],(255,255,255),1,9)
# cookie
ck,ca=inked('cookie',hgt=350,rot=10,line=6,sat=1.35,gam=.8,seed=15,gloss=.7);stick(cv,ck,ca,1555,370,11,15,glow=(255,215,70))
for x in(1500,1625):
    circ(cv,x,372,31,(12,8,12));circ(cv,x-9,361,12,(255,255,255));circ(cv,x+10,385,6,(255,255,255));circ(cv,x+(-42 if x<1550 else 42),415,17,(255,120,110),.8)
mo=[(1562+30*np.cos(q),402+34*np.sin(q)) for q in np.linspace(0,np.pi,24)];poly(cv,mo,(190,40,50),1,8)
for x,y,r in((1385,190,44),(1745,190,34),(1390,545,28)):spark(cv,x,y,r,(255,250,190),8)
n,na,_=number(790);stick(cv,n,na,1330,1010,14,19,glow=(255,190,40))
save(cv,'thumb1')
