# contact sheet: each shot = its frames at several fractions side by side. usage: python3 tri.py out/n1 out/n1s [shots per sheet]
import sys, os, re
from PIL import Image, ImageDraw, ImageFont
d, out = sys.argv[1], sys.argv[2]; per = int(sys.argv[3]) if len(sys.argv) > 3 else 12
fr = sorted(os.listdir(d), key=float); src = open('src/shots.js').read(); shots = [(float(a), b) for a, b in re.findall(r"at\((\d+\.\d+), '([a-z_0-9]+)'", src)]
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 14); W, H = 162, 288
files = {f: sorted(os.listdir(os.path.join(d, f))) for f in fr}; n = len(files[fr[0]]); k = len(fr); cols = 2
for part in range(0, n, per):
    idx = list(range(part, min(n, part + per))); rows = (len(idx) + cols - 1) // cols
    S = Image.new('RGB', (cols * (k * W + 12), rows * (H + 20)), (25, 25, 25)); dr = ImageDraw.Draw(S)
    for j, i in enumerate(idx):
        x0, y0 = (j % cols) * (k * W + 12), (j // cols) * (H + 20)
        for c, f in enumerate(fr):
            nm = files[f][i]; t = float(nm[1:-4]); im = Image.open(os.path.join(d, f, nm)).resize((W, H), Image.LANCZOS); S.paste(im, (x0 + c * W, y0))
        sh = [b for a, b in shots if a <= t + 1e-6][-1]; dr.text((x0 + 3, y0 + H + 2), f'{i + 1} {sh} {t:.2f}', font=F, fill=(255, 255, 0))
    S.save(f'{out}_{part // per + 1}.jpg', quality=82); print(f'{out}_{part // per + 1}.jpg')
