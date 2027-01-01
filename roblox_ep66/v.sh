# v.sh t1 t2 ... -> out/z.jpg (up to 10 stills, 3 browsers)
rm -rf out/v; mkdir -p out/v; A=("$@"); for w in 0 1 2; do L=""; for ((i=w;i<${#A[@]};i+=3)); do L="$L,${A[i]}"; done; [ -n "$L" ] && (timeout 150 node render.mjs stills ${L:1} out/v/$w ${SC:-0.5} 2>&1 | grep -a "ERRO\|pageerror") & done; wait
python3 - "$@" <<'P'
import sys
from PIL import Image
T=sys.argv[1:]; O=Image.new('RGB',(1980,720*((len(T)+4)//5)))
for i,t in enumerate(T):
    O.paste(Image.open(f'out/v/{i%3}/t{float(t):06.2f}.jpg').resize((392,697)),((i%5)*396,i//5*720))
O.save('out/z.jpg')
P
