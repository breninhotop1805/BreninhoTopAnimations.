import numpy as np,glob
G={}
print('C med  p50  p90  >50% <12% | L med std p5 p95 | S viva% pastel% | bordas densid | nMatizes')
for f in sorted(glob.glob('n/*.cor.npy')):
    A=np.load(f); r=list(A[:,:14].mean(0)); r=[r[0],r[1],r[2],r[3]*100,r[4]*100,r[5],r[6],r[7],r[8],r[9],r[10]*100,r[11]*100,r[12]*100,r[13]*100,(A[:,14:]>.03).sum(1).mean()]
    G.setdefault(f[2],[]).append(r)
    if f[2]!='R': print(f[2:10].ljust(9),' '.join('%6.2f'%q for q in r))
for k in G: print('MED',k,len(G[k]),' '.join('%6.2f'%q for q in np.median(G[k],0)))
