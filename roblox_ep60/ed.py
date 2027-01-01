# ed.py: exact replacements. usage in python: from ed import ed
def ed(f, R):
    s = open(f).read()
    for a, b in R:
        n = s.count(a)
        if n != 1: print('!! ', n, 'x', a[:90]); continue
        s = s.replace(a, b)
    open(f, 'w').write(s)
