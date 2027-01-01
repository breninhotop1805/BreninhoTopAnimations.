# olha.py : sheet of finished shots not seen yet (3 frames per shot: 8%, 50%, 93%) -> out/o_N.jpg ; 'visto.txt' keeps the names
import subprocess as sp, os, sys, re
from concurrent.futures import ThreadPoolExecutor as E
from shotlist import shots
from PIL import Image, ImageDraw
V = set(open('out/visto.txt').read().split()) if os.path.exists('out/visto.txt') else set(); mx = int(sys.argv[1]) if len(sys.argv) > 1 else 24
N = [n for t, n in shots() if n not in V and os.path.exists(f'out/shots/{n}.mp4')][:mx]
def fr(n):
    k = int(sp.run(['ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=nb_frames', '-of', 'csv=p=0', f'out/shots/{n}.mp4'], capture_output=True, text=True).stdout); q = [int(k * .08), k // 2, min(k - 1, int(k * .93))]
    sp.run(['ffmpeg', '-y', '-v', 'error', '-i', f'out/shots/{n}.mp4', '-vf', "select='" + '+'.join(f'eq(n,{i})' for i in q) + f"',scale=330:-1,tile=3x1", '-frames:v', '1', '-vsync', '0', f'out/_o_{n}.png'])
with E(2) as e: list(e.map(fr, N))
C = 2; R = -(-len(N) // C); S = Image.new('RGB', (C * 1000, R * 202)); d = ImageDraw.Draw(S)
for i, n in enumerate(N): S.paste(Image.open(f'out/_o_{n}.png'), (i % C * 1000, i // C * 202 + 14)); d.text((i % C * 1000 + 4, i // C * 202 + 1), n, fill='yellow'); os.remove(f'out/_o_{n}.png')
o = 'out/o_%d.jpg' % (len(V)); S.save(o, quality=86); open('out/visto.txt', 'a').write('\n'.join(N) + '\n'); print(o, len(N))
