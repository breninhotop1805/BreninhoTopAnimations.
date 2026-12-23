import numpy as np,soundfile as sf,math
from scipy.signal import butter,sosfilt,sosfiltfilt,resample_poly
from comp import V0,V1,V2,HUM,LOGO,EXIT,LEAK,END,RP
S=48000;N=int(END*S);rng=np.random.default_rng(3);fx=np.zeros((N,2));mu=np.zeros((N,2));vo=np.zeros(N)
def f(x,lo=None,hi=None):
    if lo: x=sosfilt(butter(2,lo,'hp',fs=S,output='sos'),x)
    if hi: x=sosfilt(butter(2,hi,'lp',fs=S,output='sos'),x)
    return x
def put(b,x,t,g=1,pan=0):
    i=int(t*S); 
    if i<0:x=x[-i:];i=0
    x=x[:max(0,N-i)]; b[i:i+len(x),0]+=x*g*min(1,1-pan); b[i:i+len(x),1]+=x*g*min(1,1+pan)
tt=lambda d:np.arange(int(d*S))/S
def norm(x): return x/(abs(x).max()+1e-9)
def whoosh(d=.45,pk=.5,lo=300,hi=5000):
    t=tt(d);n=rng.standard_normal(len(t));y=0
    for k,fc in enumerate(np.geomspace(lo,hi,7)): y=y+f(n,fc*.7,fc*1.4)*np.exp(-((t/d-pk*(.5+k/8))/.17)**2)
    return norm(y)
def boom(d=1.1,a=130,b=38): t=tt(d);p=2*np.pi*np.cumsum(b+(a-b)*np.exp(-t*22))/S; return norm(np.tanh(2.2*np.sin(p))*np.exp(-t*4.2)+f(rng.standard_normal(len(t)),None,900)*np.exp(-t*45)*.7)
def thud(): t=tt(.35);return norm(np.sin(2*np.pi*np.cumsum(48+70*np.exp(-t*40))/S)*np.exp(-t*13)+f(rng.standard_normal(len(t)),None,500)*np.exp(-t*40)*.6)
def pop(a=420): t=tt(.09);return norm(np.sin(2*np.pi*np.cumsum(a+900*t/.09)/S)*np.exp(-t*38))
def riser(d): t=tt(d);n=rng.standard_normal(len(t));return norm(f(n,900,9000)*(t/d)**2.5+.5*np.sin(2*np.pi*np.cumsum(180+900*(t/d)**2)/S)*(t/d)**3)
def glitch(d=.07): t=tt(d);x=np.sign(np.sin(2*np.pi*1900*t))*.4+rng.standard_normal(len(t));return norm(np.repeat(x[::9],9)[:len(t)]*np.exp(-t*18))
def roar(d,a=62):
    t=tt(d);w=a*(1+.35*np.exp(-t*5)-.25*t/d)+4*np.sin(t*70);p=np.cumsum(w)/S;s=2*(p%1)-1;s2=2*((p*1.51)%1)-1;n=rng.standard_normal(len(t))*(.6+.4*np.sin(2*np.pi*p))
    x=s+.7*s2+n*.9; y=f(x,90,420)*1.4+f(x,500,1100)*.9+f(n,1500,4200)*.35; e=np.minimum(1,t/.05)*np.minimum(1,(d-t)/.3); return norm(np.tanh(3*norm(y)))*e
def rev(x,d=1.2): t=tt(d);h=rng.standard_normal(len(t))*np.exp(-t*5);y=np.fft.irfft(np.fft.rfft(x,len(x)+len(h))*np.fft.rfft(h,len(x)+len(h)));return norm(y)
def wav(p): x,r=sf.read(p);x=x.mean(1) if x.ndim>1 else x;return norm(resample_poly(x,S,r))
O=lambda n,d=None:(lambda x:x if d is None else x[:int(d*S)]*np.minimum(1,(d-tt(d)[:len(x[:int(d*S)])])/.15))(wav(f'ogg/{n}.wav'))
# --- efeitos
put(fx,O('stare',1.5),.35,.38); put(fx,O('portal'),1.08,.5)
put(fx,whoosh(.6,.6),.0,.35); put(fx,whoosh(.42,.45),1.02,.85,.4); put(fx,thud(),1.30,.7)
put(fx,whoosh(.28,.5,800,7000),V0+1.10,.5,-.5); put(fx,pop(),V0+1.42,.55)
put(fx,whoosh(.32,.6),1.56,.6,-.2); put(fx,thud(),1.84,.6); put(fx,whoosh(.25,.5,900,7000),V0+1.90,.35,-.5)
put(fx,riser(.9),HUM-1.02,.42); put(fx,whoosh(.32,.65),V0+2.06,.75); put(fx,boom(.6,150,50),V0+2.30,.8); put(fx,whoosh(.3,.6),HUM+.32,.6,.2); put(fx,thud(),HUM+.60,.5)
for p,g in ((HUM-.15,.55),(HUM-.03,.7),(HUM+.08,.5)): put(fx,glitch(),p,g*.7)
b=boom(1.5,170,34); put(fx,b,HUM+.02,1.1); put(fx,rev(b),HUM+.05,.22); put(fx,O('scream1'),HUM,.6); put(fx,O('glass1'),HUM-.01,.35)
put(fx,whoosh(.4,.55),LOGO-.14,.65); put(fx,thud(),LOGO+.13,.7); put(fx,O('anvil_land'),LOGO+.13,.28)
put(fx,riser(.55),EXIT-.55,.5); put(fx,whoosh(.55,.55),EXIT-.32,.9); put(fx,boom(1.),EXIT,.95)
step=math.pi/7.2
for k in range(5): put(fx,thud(),EXIT+.22+k*step,.3+.05*k,(-1)**k*.25); put(fx,O(f'step_{k%3+1}',.6),EXIT+.2+k*step,.6+.07*k,(-1)**k*.25)
a=EXIT
while a<LEAK-.2: # coracao do Warden
    put(fx,O('heartbeat_1',.6),a,.45); a+=.62 if a<V1+3.3 else .36
put(fx,O('orb'),V1+1.72,.4)
put(fx,O('sonic_charge1',1.05),V1+2.36,.55); put(fx,boom(.6),V1+2.36,.6)
r=O('roar_1',1.75); put(fx,r,V1+3.36,.85); put(fx,rev(r),V1+3.45,.12); put(fx,boom(1.2,170,36),V1+3.42,1.0); put(fx,whoosh(.4,.7),V1+3.12,.8)
put(fx,O('attack_impact_1'),V1+4.46,.8); put(fx,O('sonic_boom1',.8),V1+4.5,.6); put(fx,boom(.7),V1+4.5,.8)
put(fx,riser(.35),LEAK-.35,.4); put(fx,wav(RP+'sfx/flash_1.wav'),LEAK-.06,.8); put(fx,whoosh(.6,.45),LEAK-.2,.6); put(fx,boom(.8),LEAK,.6); put(fx,O('portal'),LEAK+.35,.3)
# --- musica: misterio em re menor, 100 bpm
B=.6;nt=lambda m:440*2**((m-69)/12)
def bell(m,d=1.4): t=tt(d);w=nt(m);return (np.sin(2*np.pi*w*t+1.6*np.sin(2*np.pi*w*2.01*t)*np.exp(-t*7)))*np.exp(-t*3.6)
def bass(m,d): t=tt(d);w=nt(m);s=2*((w*t)%1)-1;return f(s,None,320)*np.minimum(1,t/.01)*np.exp(-t*2.4)
RT=[38,38,34,33,38];ar=[[62,65,69,74],[62,65,70,69],[58,62,65,70],[57,61,64,69],[62,65,69,74]]
for k in range(int(END/(B/2))+1):
    a=k*B/2;c=int(a//(4*B))%5
    if k%8 in(0,3,6): put(mu,bass(RT[c],.55),a,.5)
    put(mu,bell(ar[c][[0,1,2,3,2,1,3,2][k%8]]),a,.13,.45*(-1)**k)
    if k%2==0: put(mu,thud(),a,.34 if k%4==0 else .16)
    put(mu,f(rng.standard_normal(int(.05*S)),7000)*np.exp(-tt(.05)*70),a,.05)
t=np.arange(N)/S
for m in(50,57,62): 
    for q in(-.15,.15): mu[:,int(q>0)]+=.035*np.sin(2*np.pi*nt(m+q)*t+q*9)*(1+.4*np.sin(t*1.1+m))
# --- voz
for i,a in((0,V0),(1,V1),(2,V2)): x=wav(f'voz/c{i}.wav');i0=int(a*S);x=x[:N-i0];vo[i0:i0+len(x)]+=x
vo=f(vo,85);vo=vo+.35*f(vo,2500);e=np.sqrt(sosfiltfilt(butter(1,12,'lp',fs=S,output='sos'),vo**2).clip(1e-8));vo*=(.16/np.maximum(e,.045))**.55;vo=norm(vo)
d=np.sqrt(sosfiltfilt(butter(1,5,'lp',fs=S,output='sos'),vo**2).clip(0));d=np.minimum(1,d/.18)[:,None]
x=vo[:,None]*.92+mu*(.62-.27*d)+fx*(.62-.2*d); x*=np.minimum(1,(END-t)/.3)[:,None]
x=np.tanh(x*1.25)/1.02; sf.write('mix.wav',x,S)
