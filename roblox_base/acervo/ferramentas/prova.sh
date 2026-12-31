#!/bin/bash
# prova.sh out scale cols < jobs.json (inside roblox_prova)
cd "/home/user/BreninhoTopAnimations./roblox_prova"; bash mkshots.sh | tail -1; rm -rf "out/$1"; JOBS="$(cat)" QX="only=quintal" timeout ${TO:-170} node render.mjs lab out/$1 ${2:-0.4} 2>&1 | grep -v "LOG \|404" | cut -c1-400 | head -12
python3 - out/$1 out/$1.jpg ${3:-3} <<'P'
import sys,os; from PIL import Image
d,o,n=sys.argv[1],sys.argv[2],int(sys.argv[3]); F=sorted(os.listdir(d)); I=[Image.open(f'{d}/{f}') for f in F]
if not I: sys.exit('vazio')
w,h=I[0].size; r=(len(I)+n-1)//n; S=Image.new('RGB',(w*n,h*r)); [S.paste(m,(i%n*w,i//n*h)) for i,m in enumerate(I)]; S.save(o,quality=90); print(o,S.size)
P
