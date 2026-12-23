import OpenEXR,numpy as np
def ler(p):
    c=OpenEXR.File(p).channels(); k=next(iter(c)); a=c[k].pixels if len(c)<3 else np.dstack([c[n].pixels for n in 'RGB']); return a[...,:3].astype(np.float32)[...,::-1]
