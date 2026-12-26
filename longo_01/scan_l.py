# isolated-frame scan (streamed): brightness differing a lot from BOTH neighbours; also black frames
import subprocess, numpy as np, sys
f = sys.argv[1]; p = subprocess.Popen(['ffmpeg', '-v', 'error', '-threads', '2', '-f', 'concat', '-safe', '0', '-i', f, '-vf', 'scale=96:54,format=gray', '-f', 'rawvideo', '-'], stdout=subprocess.PIPE); B = 96 * 54; W = []; bad = []; i = 0
while True:
    b = p.stdout.read(B)
    if len(b) < B: break
    W.append(np.frombuffer(b, np.uint8).astype(np.float32)); i += 1
    if W[-1].mean() < 4: bad.append((i - 1, 'preto'))
    if len(W) > 3: W.pop(0)
    if len(W) == 3:
        d1, d2, dn = np.abs(W[1] - W[0]).mean(), np.abs(W[1] - W[2]).mean(), np.abs(W[0] - W[2]).mean()
        if d1 > 25 and d2 > 25 and dn < 12: bad.append((i - 2, round(float(d1)), round(float(d2))))
print(i, 'frames; suspicious:', bad)
