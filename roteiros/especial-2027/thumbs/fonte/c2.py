from comp import *
cv=grad((26,10,66),(150,46,150));spot(cv,1280,560,1300,(236,96,190),.55)
rays(cv,1280,620,(255,150,235),n=26,al=.22,R=1900,seed=.1)
rng=np.random.default_rng(5)
for _ in range(120):
    x,y,r=rng.integers(0,W),rng.integers(0,900),rng.uniform(2,6);circ(cv,x,y,r,(255,235,255),.8)
def fw(cx,cy,R,cols,seed,n=16):
    q=np.random.default_rng(seed);spot(cv,cx,cy,R*1.3,cols[0],.45)
    for i in range(n):
        t=i/n*6.283+q.uniform(-.06,.06)
        for lo,hi,c,k in((.25,.98,cols[0],1),(.18,.58,cols[1],.8)):
            tt=t+(0 if c is cols[0] else 3.1416/n);p0,p1=R*lo,R*hi*q.uniform(.9,1.05);u=np.array([np.cos(tt),np.sin(tt)]);v=np.array([-u[1],u[0]]);wd=R*.028*k
            P=np.array([cx,cy]);poly(cv,[P+u*p0,P+u*(p0+(p1-p0)*.8)+v*wd,P+u*p1,P+u*(p0+(p1-p0)*.8)-v*wd],c,1,5);circ(cv,*(P+u*(p1+R*.07)),wd*1.15,(255,255,255),1,4)
fw(330,290,290,((255,205,40),(255,90,70)),1);fw(2250,270,270,((60,225,255),(130,110,255)),2);fw(720,170,150,((120,255,110),(255,255,130)),3,12);fw(1830,170,150,((255,110,190),(255,220,120)),4,12)
rgb,a=inked('bg_end',scene=True,line=3.2,sat=1.2,gam=.9,seed=3);blend(cv,rgb*np.array([.92,.8,.95]),a,0,0)
vig(cv,.5)
cs=[(255,61,110),(255,213,46),(41,197,255),(120,240,110),(255,255,255)]
for i in range(80):
    x,y=rng.integers(20,W-20),rng.integers(20,1380);
    if x>2200 and y>1200:continue
    t=rng.uniform(0,3);l,s=rng.uniform(15,26),rng.uniform(8,12);u=np.array([np.cos(t),np.sin(t)]);v=np.array([-u[1],u[0]]);P=np.array([x,y]);poly(cv,[P+u*l+v*s,P+u*l-v*s,P-u*l-v*s,P-u*l+v*s],cs[i%5],1,6)
d,da=inked('dragon',wid=2350,line=7,sat=1.5,gam=.52,seed=8,gloss=.65,rim=(240,190,255),shade=(60,20,110));print(da.shape);stick(cv,d,da,1280,DY:=700,11,15,glow=(255,120,230))
f,fa=inked('foxy2',hgt=930,rot=4,line=7,sat=1.35,gam=.72,seed=14,gloss=.6,rim=(255,205,190));stick(cv,f,fa,400,960,11,15)
c,ca=inked('creeper',hgt=800,rot=-5,line=7,sat=1.35,gam=.85,seed=21,gloss=.6,rim=(235,255,220));stick(cv,c,ca,2150,930,11,15)
# fuse
pts=[(2150+34*np.sin(t*3.2),500-130*t) for t in np.linspace(0,1,18)]
pts=[(x,y-(500-y)*.35) for x,y in pts]
for q,cc in((21,(255,255,255)),(12,(8,6,14)),(0,(232,214,180))):poly(cv,[(x-9-q,y) for x,y in pts]+[(x+9+q,y) for x,y in pts[::-1]],cc)
x,y=pts[-1];spot(cv,x,y,230,(255,220,90),.95)
def burst(r,k,n,col,out,s):
    q=np.random.default_rng(s);poly(cv,[(x+(r*q.uniform(.8,1.15) if i%2==0 else r*k)*np.cos(i*np.pi/n),y+(r*q.uniform(.8,1.15) if i%2==0 else r*k)*np.sin(i*np.pi/n)) for i in range(2*n)],col,1,out)
burst(118,.52,11,(255,255,255),20,1);burst(118,.52,11,(255,112,30),10,1);burst(82,.55,10,(255,214,50),0,2);burst(46,.6,8,(255,255,235),0,3)
for i in range(9):
    t=np.pi*.95+i*.42;r=165+22*(i%3);circ(cv,x+r*np.cos(t),y+r*np.sin(t),9+i%3*3,(255,225,90),1,6)
n,na,_=number(790);stick(cv,n,na,1300,1085,14,19,glow=(255,190,40))
cl,cla=inked('claw',wid=235,line=6,sat=1.5,gam=.5,seed=9,gloss=.65,rim=(240,190,255));stick(cv,cl,cla,935,850,10,0,shadow=False);stick(cv,cl[:,::-1],cla[:,::-1],1625,835,10,0,shadow=False)
save(cv,'thumb2')
