# perfil do deslocamento: velocidade media por quadro em torno do corte e forma de um pico interno
import numpy as np,glob
exec(open('/home/user/BreninhoTopAnimations./roblox_base/v10/medidas/ana.py').read().split('rows=[]')[0])
P={};Q={};D={}
for f in sorted(x for x in glob.glob('n/*.npy') if 'cor' not in x):
    A=np.load(f);c=cuts(A);v=A[:,14]*30;k=f[2]
    for i in c:
        if i>12 and i<len(v)-14: P.setdefault(k,[]).append(np.r_[v[i-10:i],v[i+1:i+13]])
    cs=set(j for i in c for j in range(i-9,i+10)); g=np.convolve(v,np.ones(3)/3,'same')
    for i in range(14,len(v)-14):
        if i not in cs and g[i]>1.5 and g[i]==g[i-13:i+14].max():
            Q.setdefault(k,[]).append(v[i-12:i+13]); a=i; 
            while a>i-40 and g[a]>.35*g[i]:a-=1
            b=i
            while b<min(i+40,len(g)-1) and g[b]>.35*g[i]:b+=1
            D.setdefault(k,[]).append([(b-a)/30,g[i],g[a:b].sum()/30])
for k in P:
    print(k,'corte',' '.join('%.1f'%q for q in np.median(P[k],0)))
    print(k,'interno n/video %.1f'%(len(Q[k])/{'N':4,'R':32,'Z':4}[k]),' '.join('%.1f'%q for q in np.median(Q[k],0)),'| dur,pico,percurso',np.round(np.median(D[k],0),2),'p90',np.round(np.percentile(D[k],90,0),2))
