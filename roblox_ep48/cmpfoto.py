# cmpfoto.py <video> <dir of stills tNNN.NN.jpg>: every still (made by a fresh engine) against the same instant of the finished video. Prints shots whose picture differs (an object left over from another scene).
import sys, glob, re, subprocess, numpy as np
from shotlist import shots
W, H = 108, 192; vid, d = sys.argv[1:3]; S = shots(); out = []
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', vid, '-vf', f'scale={W}:{H}:flags=area,format=rgb24', '-f', 'rawvideo', '-'], capture_output=True).stdout
V = np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3).astype(np.int16)
for f in sorted(glob.glob(d + '/t*.jpg')):
    t = float(re.search(r't([\d.]+)\.jpg', f)[1]); a = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-vf', f'scale={W}:{H}:flags=area,format=rgb24', '-f', 'rawvideo', '-'], capture_output=True).stdout, np.uint8).reshape(H, W, 3).astype(np.int16)
    k = int(t * 30); b = []
    for q in (k - 1, k, k + 1):
        if 0 <= q < len(V): D = np.abs(V[q] - a).max(2); D[H * 64 // 100:H * 77 // 100] = 0; b.append((round(float((D > 40).mean() * 100), 2), round(float(D.mean()), 1)))
    nm = [n for s, n in S if s <= t + 1e-6][-1]; out.append((min(b), t, nm))
for m, t, nm in sorted(out, reverse=True): print(nm, t, m)
