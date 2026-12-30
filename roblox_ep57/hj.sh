#!/bin/bash
# hj.sh a b c : join sheets out/a.jpg_1.jpg ... -> out/h.jpg
cd "$(dirname "$0")/out"; rm -f h.jpg; python3 -c "
import sys
from PIL import Image
L=[Image.open(f'{i}.jpg_1.jpg') for i in sys.argv[1:]]
c=Image.new('RGB',(2000,sum(a.height for a in L)));y=0
for a in L: c.paste(a,(0,y));y+=a.height
c.save('h.jpg')" "$@"
