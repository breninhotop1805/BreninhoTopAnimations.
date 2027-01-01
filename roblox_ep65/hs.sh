#!/bin/bash
# hs.sh a b c: glue every sheet page of a, b, c -> out/h.jpg
cd "$(dirname "$0")/out"; python3 -c "
import sys,glob
from PIL import Image
L=[Image.open(f) for n in sys.argv[1:] for f in sorted(glob.glob(n+'.jpg_*.jpg'))]
c=Image.new('RGB',(2000,sum(a.height for a in L)));y=0
for a in L: c.paste(a,(0,y));y+=a.height
c.save('h.jpg')" "$@"
