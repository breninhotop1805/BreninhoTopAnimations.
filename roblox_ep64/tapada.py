# tapada.py VIDEO [min_area]: lens blocked in the finished film. A frame whose picture is mostly one blurry colour (few edges over > 45% of 12x20 blocks,
# excluding sky/snow-like smooth blue or near-white) while it is not so 12 frames away. Catches the camera crossing fur, cloth or a wall.
import subprocess, sys, numpy as np, cv2
from shotlist import shots
S = shots(); W, H = 180, 320; p = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', sys.argv[1], '-vf', f'fps=30,scale={W}:{H}:flags=area', '-pix_fmt', 'rgb24', '-f', 'rawvideo', '-'], stdout=subprocess.PIPE); R = []
while True:
    b = p.stdout.read(W * H * 3)
    if len(b) < W * H * 3: break
    f = np.frombuffer(b, np.uint8).reshape(H, W, 3); hsv = cv2.cvtColor(f, cv2.COLOR_RGB2HSV); g = cv2.cvtColor(f, cv2.COLOR_RGB2GRAY).astype(np.float32)
    s = g.reshape(20, 16, 12, 15).transpose(0, 2, 1, 3).reshape(20, 12, -1).std(2); h = cv2.resize(hsv, (12, 20), interpolation=cv2.INTER_AREA).astype(int)
    ceu = ((h[..., 0] > 95) & (h[..., 0] < 130) & (h[..., 2] > 140)) | ((h[..., 1] < 45) & (h[..., 2] > 170)); R.append(float(((s < 5) & ~ceu).mean()))
R = np.array(R); o = []
for i, v in enumerate(R):
    viz = min(R[max(0, i - 8)], R[min(len(R) - 1, i + 8)])
    if v > .5 and v - viz > .2: o.append((i / 30, v))
last = None
for t, v in o:
    n = [n for a, n in S if a <= t + .01][-1]
    if n != last: print('LENTE', n, f'{t:.2f} {v:.2f}'); last = n
print(len(R), 'quadros', len(o), 'suspeitos')
