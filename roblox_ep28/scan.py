# isolated-frame scan: brightness differing a lot from BOTH neighbours -> list of suspicious frames
import subprocess, numpy as np, sys
f = sys.argv[1] if len(sys.argv) > 1 else 'out/TRES_E_DOZE.mp4'
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-vf', 'scale=54:96,format=gray', '-f', 'rawvideo', '-'], capture_output=True).stdout
a = np.frombuffer(raw, np.uint8).reshape(-1, 96, 54).astype(float); m = a.mean((1, 2)); bad = []
for i in range(1, len(m) - 1):
    d1, d2 = np.abs(a[i] - a[i - 1]).mean(), np.abs(a[i] - a[i + 1]).mean(); dn = np.abs(a[i - 1] - a[i + 1]).mean()
    if d1 > 25 and d2 > 25 and dn < 12: bad.append((i, round(m[i], 1), round(d1, 1), round(d2, 1)))
print(len(m), 'frames; suspicious:', bad)
