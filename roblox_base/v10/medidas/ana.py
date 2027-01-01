import sys,glob,os,numpy as np
def load(f): return np.load(f)
def cuts(A):
    h=A[:,6]; d=A[:,7]; c=[]
    for i in range(2,len(h)-2):
        lo=np.median(np.r_[h[max(0,i-8):i-1],h[i+2:i+9]]); 
        if h[i]>.28 and h[i]>lo*3 and h[i]>=h[i-1] and h[i]>=h[i+1] and A[i,13]<.35: 
            if not c or i-c[-1]>5:c.append(i)
    return c
rows=[]
for f in sorted(sum([glob.glob(x) for x in sys.argv[1:]],[])):
    A=load(f); n=len(A); c=cuts(A); L=np.diff([0]+c+[n])/30
    z=np.abs(A[:,8]); mv=np.hypot(A[:,9],A[:,10]); sp=np.hypot(mv,z)  # por quadro
    fl=A[:,14]; ok=A[:,13]>.2
    S=[]; 
    for a,b in [(0,.03),(.03,.25),(.25,.5),(.5,.75),(.75,1)]:
        s=slice(int(a*n),int(b*n)); S.append(np.nanmedian(fl[s])*30)
    # perfil dentro do plano: velocidade nos 10 primeiros quadros x resto
    pr=[]
    e=[0]+c+[n]
    for a,b in zip(e[:-1],e[1:]):
        if b-a>=24: pr.append([np.nanmean(fl[a+1:a+7]),np.nanmean(fl[a+7:a+14]),np.nanmean(fl[a+14:b-6]),np.nanmean(fl[b-6:b-1])])
    pr=np.nanmean(pr,0)*30
    q=lambda a,b:np.sum([(a*n<=x<b*n) for x in c])/((b-a)*n/1800)
    still=(fl*30<.02).mean()*100; fast=(fl*30>.6).mean()*100
    rows.append([n/30,len(c),np.mean(L),np.median(L),np.max(L),L[0],q(0,.25),q(.25,.5),q(.5,.75),q(.75,1)]+S+list(pr)+[still,fast,A[:,0].mean(),A[:,1].mean(),A[:,2].mean(),A[:,3].mean(),A[:,4].mean(),A[:,5].mean(),A[:,12].mean()])
    print(os.path.basename(f)[:16].ljust(16),' '.join('%6.2f'%v for v in rows[-1]))
R=np.array(rows); print('MEDIANA'.ljust(16),' '.join('%6.2f'%v for v in np.median(R,0)))
print('dur ncut med mediana max L0 | cortes/min q1..q4 | fluxo(larg/s) intro,q1..q4 | perfil no plano 0-.2s,.2-.45,meio,fim | parado% rapido% | sat bri preto branco std matizes nitidez')
