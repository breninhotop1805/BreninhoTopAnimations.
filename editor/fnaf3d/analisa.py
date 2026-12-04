import json, numpy as np
from collections import Counter
r=json.load(open('out/check.json')); cnt=Counter(); ex={}
for f in r:
  for p in f['probs']:
    k=p.split(':')[0]; cnt[k]+=1; ex.setdefault(k,[]).append((round(f['t'],2),p))
print('PROBLEMAS:' if cnt else 'ZERO atravessamentos / camera bloqueada')
for k,c in cnt.most_common(): print(' ',c,'quadros |',ex[k][0],'...',ex[k][-1])
shots=[f['shot'] for f in r]; cams=np.array([f['cam'] for f in r])
def jerk(P,idx):
  v=np.diff(P,axis=0)*60; a=np.diff(v,axis=0)*60; return a
for s in dict.fromkeys(shots):
  idx=[i for i in range(600) if shots[i]==s]; P=cams[idx]; a=np.linalg.norm(jerk(P,idx),axis=1)
  line=f'{s:13s} camera acc max {a.max():5.1f} m/s2'
  for n in ['freddy','foxy','bonnie','chica']:
    if n in r[idx[0]]:
      R=np.array([r[i][n]['root'] for i in idx]); ar=np.linalg.norm(jerk(R,idx),axis=1); line+=f' | {n} raiz acc max {ar.max():5.1f}, pe minY {min(r[i][n]["minY"]-(0.56 if s=="palco" else 0) for i in idx):+.3f}'
  print(line)
print('--- membros (aceleracao max m/s2) e deslize de pe apoiado (mm) ---')
for s in dict.fromkeys(shots):
  idx=[i for i in range(600) if shots[i]==s]
  for n in ['freddy','foxy','bonnie','chica']:
    if n not in r[idx[0]] or 'b' not in r[idx[0]][n]: continue
    line=f'{s:13s} {n:7s}'
    for k in r[idx[0]][n]['b']:
      P=np.array([r[i][n]['b'][k] for i in idx]); a=np.linalg.norm(np.diff(P,2,axis=0),axis=1)*3600
      line+=f' {k[4:]}:{a.max():.1f}'
    slide=0
    for k in ['bip_foot_L','bip_foot_R']:
      P=np.array([r[i][n]['b'][k] for i in idx]); v=np.diff(P,axis=0)
      planted=[j for j in range(len(v)) if P[j,1]<P[:,1].min()+0.003 and P[j+1,1]<P[:,1].min()+0.003]
      if planted: slide=max(slide,max(np.hypot(v[j,0],v[j,2]) for j in planted)*1000)
    print(line, f'| deslize max/quadro {slide:.2f} mm')
