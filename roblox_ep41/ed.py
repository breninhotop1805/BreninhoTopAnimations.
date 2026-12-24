# ed.py: multi-file exact replacement helper: E(part, [(old,new),...])
def E(p, L):
    f='src/parts/'+p+'.js'; s=open(f).read()
    for a,b in L:
        assert a in s, (p, a[:90]); s=s.replace(a,b)
    open(f,'w').write(s)
