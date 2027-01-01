# ritmo.py out/rit_*.json : camera do filme inteiro. Metas v11 (36 referencias): picos(>2)/min <= 75, p97 <= 4, parado = 0, p25 >= .3, mediana .5-.8, maior pausa < .3 s
import json,sys,glob,numpy as np; from shotlist import shots
R=sorted(sum([json.load(open(f)) for f in sys.argv[1:]],[])); S=shots(); A=np.array(R); K=A[:,0].astype(int)
def rot(q):
    x,y,z,w=q; return np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
G=np.array([(u,v) for u in (-.7,0,.7) for v in (-.7,0,.7)]); v=np.full(len(A),np.nan); cut=set(int(np.ceil(s[0]*30-1e-6)) for s in S)
for i in range(1,len(A)):
    if K[i]!=K[i-1]+1 or K[i] in cut: continue
    a,b=A[i-1],A[i]; d=[]
    for f in (1.0,2.5):
        z=a[9]*f; t=np.tan(np.radians(a[8]/2)); P=np.c_[G[:,0]*t*.5625*z,G[:,1]*t*z,-z*np.ones(9)]@rot(a[4:8]).T+a[1:4]
        q=(P-b[1:4])@rot(b[4:8]); m=q[:,2]<-.1; tb=np.tan(np.radians(b[8]/2)); X=np.c_[q[:,0]/-q[:,2]/(tb*.5625),q[:,1]/-q[:,2]/tb]; d+=list(np.hypot((X-G)[m,0]/2,(X-G)[m,1]/2*16/9))
    v[i]=np.median(d)*30
np.save('out/ritmo.npy',np.c_[K,v]); x=v[~np.isnan(v)]; hi=np.nan_to_num(v)>2; n=(np.diff(hi.astype(int))==1).sum()/(len(x)/1800); j=np.abs(np.diff(v)); j=j[~np.isnan(j)]
lo=np.nan_to_num(v,nan=9)<.15; e=np.diff(np.r_[0,lo.astype(int),0]); L=np.where(e==-1)[0]-np.where(e==1)[0]
print('p10 %.2f p25 %.2f p50 %.2f p75 %.2f p90 %.2f p97 %.2f | parado<.15 %.1f%% maior pausa %.2fs | picos/min %.0f | tranco p95 %.2f | cortes/min %.1f'%(*np.percentile(x,[10,25,50,75,90,97]),(x<.15).mean()*100,L.max()/30 if len(L) else 0,n,np.percentile(j,95),sum(1 for c in cut if K[0]<c<=K[-1])/(len(x)/1800)))
W=[]
for i,s in enumerate(S):
    a=s[0]*30; b=(S[i+1][0] if i+1<len(S) else 1e9)*30; m=(K>=a)&(K<b); q=v[m]; q=q[~np.isnan(q)]
    if len(q)>8: W.append((np.max(q),np.median(q),s[1]))
print('PICO ALTO:',' '.join('%s %.1f'%(n,p) for p,_,n in sorted(W,reverse=True)[:10] if p>4.5)); print('LENTO:',' '.join('%s %.2f'%(n,m) for _,m,n in sorted(W,key=lambda q:q[1])[:10] if m<.35))
