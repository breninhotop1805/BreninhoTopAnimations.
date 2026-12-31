# resumo.py : one line per (shot, check kind) from out/k_?.txt, occlusion/quality noise grouped; usage: resumo.py [regex of kinds]
import re,sys,glob,collections
R=re.compile(sys.argv[1]) if len(sys.argv)>1 else re.compile('.')
C=collections.OrderedDict()
for f in sorted(glob.glob('out/k_?.txt')):
    for l in open(f):
        m=re.match(r'(\S+)\s+([\d.]+)-([\d.]+) x(\d+)\s+(\S+) (.*?) \| (.*)',l)
        if not m or not R.search(m[5]): continue
        s,a,b,n,k,d,v=m.groups(); n=int(n)
        if k=='ATRAVESSA': key=(s,k,re.sub(r' \[.*','',d))
        elif k in('OCLUSAO',): key=(s,k,d.split('<')[0])
        else: key=(s,k,d[:46])
        e=C.setdefault(key,[a,b,0,v[-26:],set()]); e[1]=max(e[1],b,key=float); e[2]+=n
        q=re.search(r'\[peça (.*?)\]',d); q and e[4].add(q[1])
for k,e in C.items(): print(f'{k[0]:12s}{e[0]}-{e[1]} x{e[2]} {k[1]} {k[2]} | {e[3]} {", ".join(list(e[4])[:3])}')
