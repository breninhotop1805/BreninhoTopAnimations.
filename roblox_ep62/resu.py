# resu.py : problems so far (partial logs too), one line per (shot, kind, who, what)
import re,glob,collections,sys
from shotlist import shots
S=shots(); C=collections.OrderedDict(); sk={'PASSO','DIR','FORA_DO_QUADRO','FUNDO_VAZIO','PRIMEIRO_PLANO','CORO','ESTREIA'}|set(sys.argv[2:])
for f in glob.glob(sys.argv[1]):
    for l in open(f,errors='ignore'):
        m=re.search(r'LOG ([A-Z_0-9]+) t=([\d.]+) (.*)',l)
        if not m or m[1] in sk: continue
        mo=re.search(r' a (\d+\.\d) @',m[3])
        if m[1]=='OCLUSAO' and mo and float(mo[1])<3: m={1:'LENTE_TAPADA',2:m[2],3:m[3]}   # object right on the lens = camera inside/against something (EP62: car, ball)
        t=float(m[2]); n=[b for a,b in S if a<=t+1e-3][-1]; num=[float(q) for q in re.findall(r'-?\d+\.\d+',m[3])]; k=(n,m[1],re.sub(r'\d+\.\d+|-','',m[3])[:58]); e=C.setdefault(k,[t,t,0,0]); e[1]=t; e[2]+=1; e[3]=max([e[3]]+num[-1:])
for k,e in sorted(C.items(),key=lambda q:q[1][0]): print('%-14s %.2f-%.2f x%d %s %s | %.2f'%(k[0],e[0],e[1],e[2],k[1],k[2],e[3]))
