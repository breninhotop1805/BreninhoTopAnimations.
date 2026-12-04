#!/bin/bash
# uso: ./tour.sh mapa.glb nome "x,y,z,tx,ty,tz;..." [lamp] [fov]
n=$(echo "$3" | tr ';' '\n' | grep -c .); ts=$(seq -s, 0 $((n-1)))
rm -rf out/tour_$2; QX="map=$1&mode=persp&views=$3&lamp=${4:-0}&fov=${5:-70}" timeout 1200 node render.mjs mapview.html stills $ts out/tour_$2 0.3 > /dev/null 2>&1
python3 -c "
from PIL import Image, ImageDraw; import glob
fs=sorted(glob.glob('out/tour_$2/t*.png')); ims=[Image.open(f) for f in fs]; w,h=ims[0].size; c=min(6,len(ims)); r=(len(ims)+c-1)//c
s=Image.new('RGB',(w*c,h*r))
for i,im in enumerate(ims): d=ImageDraw.Draw(im); d.text((6,6),str(i),fill=(255,255,0)); s.paste(im,((i%c)*w,(i//c)*h))
s.save('out/tour_$2.jpg',quality=85)"
