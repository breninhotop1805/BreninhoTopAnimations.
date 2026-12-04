#!/bin/bash
# uso: ./preview.sh mapa [filtro-de-nome] [escala]  -> out/pv_<mapa>.jpg (3 momentos por plano)
m=$1; f=${2:-.}; sc=${3:-0.3}
QX="map=$m" timeout 900 node render.mjs v1.html probe 2>&1 | python3 -c "
import json,sys,re; txt=sys.stdin.read(); i=txt.find('['); d=json.loads(txt[i:])
ts=[]; 
for s in d:
  if re.search('$f', s['name']): ts += [round(s['a']+(s['b']-s['a'])*k,3) for k in (0.08,0.5,0.92)]
print(','.join(map(str,ts)))" > /tmp/pv_ts_$m || exit 1
ts=$(cat /tmp/pv_ts_$m); [ -z "$ts" ] && { echo "sem planos"; QX="map=$m" node render.mjs v1.html probe 2>&1 | tail -5; exit 1; }
rm -rf out/pv_$m; QX="map=$m" timeout 3000 node render.mjs v1.html stills $ts out/pv_$m $sc 2>&1 | grep -v '^still' 
python3 -c "
from PIL import Image, ImageDraw; import glob
fs=sorted(glob.glob('out/pv_$m/t*.png')); ims=[Image.open(f) for f in fs]; w,h=ims[0].size; c=9; r=(len(ims)+c-1)//c
s=Image.new('RGB',(w*c,h*r))
for i,(f,im) in enumerate(zip(fs,ims)): d=ImageDraw.Draw(im); d.text((4,4),f.split('/t')[-1][:-4],fill=(255,255,0)); s.paste(im,((i%c)*w,(i//c)*h))
s.save('out/pv_$m.jpg',quality=88)"
