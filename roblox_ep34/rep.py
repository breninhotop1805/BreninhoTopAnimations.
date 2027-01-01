# rep.py: python helper, R('name', [(old,new),...]) edits one shot line in src/parts
import glob,re,sys
F={p:open(p).read() for p in sorted(glob.glob('src/parts/[2-6]*.js'))}
def R(name, prs):
    for p,s in F.items():
        L=s.split('\n')
        for i,l in enumerate(L):
            if re.match(r"\s*at\([\d.]+, '%s'"%name,l):
                for a,b in prs:
                    if a not in l: print('MISS',name,a)
                    l=l.replace(a,b)
                L[i]=l; F[p]='\n'.join(L); return
    print('NOSHOT',name)
def save():
    for p,s in F.items(): open(p,'w').write(s)
