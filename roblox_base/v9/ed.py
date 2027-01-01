# ed.py: small editor for shots. use: from ed import E; E('nome',[(old,new),...])
import glob
def E(nm,subs):
    for p in sorted(glob.glob('src/parts/4*.js')):
        s=open(p).read(); i=s.find("'%s', x =>"%nm)
        if i<0: continue
        i=s.rfind('\n',0,i)+1; j=s.index("\n",i); L=s[i:j]
        for a,b in subs:
            if a not in L: print('NAO ACHEI',nm,a[:70]); continue
            L=L.replace(a,b)
        open(p,'w').write(s[:i]+L+s[j:]); return
    print('SEM CENA',nm)
def T(nm,new):  # replaces the trilho keys
    for p in sorted(glob.glob('src/parts/4*.js')):
        s=open(p).read(); i=s.find("'%s', x =>"%nm)
        if i<0: continue
        a=s.index('trilho(x, [[',i); b=s.index(']]);',a)+4; assert '\n' not in s[a:b]; open(p,'w').write(s[:a]+'trilho(x, ['+new+']);'+s[b:]); return
    print('SEM CENA',nm)
