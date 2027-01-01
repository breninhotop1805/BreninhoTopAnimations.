# sheetf.py video [frac] : one frame per finished scene -> out/fs_1.jpg, out/fs_2.jpg ... (10x7)
import subprocess, sys, io
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageDraw
from shotlist import shots
F = sys.argv[1]; fr = float(sys.argv[2]) if len(sys.argv) > 2 else 0.6
D = float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',F],capture_output=True,text=True).stdout)
S = shots(); T = [t for t, _ in S] + [D]
def g(i):
    t = T[i] + (T[i+1] - T[i]) * fr
    b = subprocess.run(['ffmpeg','-v','error','-ss',f'{t:.3f}','-i',F,'-frames:v','1','-vf','scale=200:-1','-f','image2pipe','-c:v','png','-'],capture_output=True).stdout
    im = Image.open(io.BytesIO(b)).convert('RGB'); ImageDraw.Draw(im).text((3, 3), f'{S[i][1]} {t:.1f}', fill='yellow', stroke_width=2, stroke_fill='black'); return im
with ThreadPoolExecutor(4) as e: L = list(e.map(g, range(len(S))))
h = L[0].height
for p in range(0, len(L), 70):
    q = L[p:p+70]; c = Image.new('RGB', (2000, h * ((len(q) + 9) // 10)))
    for i, m in enumerate(q): c.paste(m, (i % 10 * 200, i // 10 * h))
    c.save(f'out/fs_{p//70+1}.jpg', quality=88)
print(len(L))
