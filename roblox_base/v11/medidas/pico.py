import numpy as np,glob,sys
exec(open('/home/user/BreninhoTopAnimations./roblox_base/v10/medidas/ana.py').read().split('rows=[]')[0])
H='p10 p25 p50 p75 p90 p97 | parado<.08% devagar<.2% medio.2-1.2% rapido>1.2% | picos/min(>2) alturaPico durPico(q) | silencio max(s) | jerk50 jerk95 | cortes/min'
print(H); G={}
for f in sorted(x for x in glob.glob('n/*.npy') if 'cor' not in x):
    A=np.load(f); c=cuts(A); v=A[:,14]*30; v=v.copy(); 
    for k in c: v[k]=np.nan
    cam=np.hypot(np.hypot(A[:,9],A[:,10]),np.abs(A[:,8])*.5)*30
    x=v[~np.isnan(v)]; n=len(A)/1800
    hi=np.nan_to_num(v,nan=0)>2; e=np.diff(np.r_[0,hi.astype(int),0]); s=np.where(e==1)[0]; t=np.where(e==-1)[0]
    pk=[np.nanmax(v[a:b]) for a,b in zip(s,t)]; du=[b-a for a,b in zip(s,t)]
    lo=np.nan_to_num(v,nan=9)<.12; e=np.diff(np.r_[0,lo.astype(int),0]); L=np.where(e==-1)[0]-np.where(e==1)[0]
    j=np.abs(np.diff(v)); j=j[~np.isnan(j)]
    r=list(np.percentile(x,[10,25,50,75,90,97]))+[(x<.08).mean()*100,(x<.2).mean()*100,((x>=.2)&(x<1.2)).mean()*100,(x>=1.2).mean()*100,len(s)/n,np.median(pk),np.median(du),L.max()/30 if len(L) else 0,np.median(j),np.percentile(j,95),len(c)/n]
    G.setdefault(f[2],[]).append(r)
    if f[2]!='R': print(f[2:12].ljust(10),' '.join('%6.2f'%q for q in r))
for k in G: print('MED',k,len(G[k]),' '.join('%6.2f'%q for q in np.median(G[k],0)))
