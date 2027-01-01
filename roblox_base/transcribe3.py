"""transcribe3.py IN.wav OUT.json : same result as transcribe.py, in 3 overlapping parts at the same time (about 1/2 of the time). Parts are cut at the quietest point near each third."""
import json, sys, os, subprocess, tempfile, numpy as np
A, O = sys.argv[1:3]; H = os.path.dirname(os.path.abspath(__file__)); T = tempfile.mkdtemp()
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', A, '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True).stdout
a = np.abs(np.frombuffer(raw, np.int16).astype(np.float32)); D = len(a) / 16000; e = np.array([a[i:i + 800].mean() for i in range(0, len(a) - 800, 160)])
def quiet(t): i0 = int((t - 3) * 100); return (i0 + int(np.argmin(e[i0:i0 + 600]))) / 100 + .025
C = [0, quiet(D / 3), quiet(2 * D / 3), D]; R = []
for i in range(3):
    s = max(0, C[i] - 1.5); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(s), '-t', str(min(D, C[i + 1] + 1.5) - s), '-i', A, f'{T}/{i}.wav'], check=True)
    R.append((s, subprocess.Popen([sys.executable, H + '/transcribe.py', f'{T}/{i}.wav', f'{T}/{i}.json'], stdout=subprocess.DEVNULL, env={**os.environ, 'OMP_NUM_THREADS': '1'})))
if any(r.wait() for _, r in R): sys.exit('TRANSCRICAO CAIU')
W = []
for i in range(3):
    for w in json.load(open(f'{T}/{i}.json')):
        m = (w[0] + w[1]) / 2 + R[i][0]
        if C[i] <= m < C[i + 1] or (i == 2 and m >= D): W.append([round(w[0] + R[i][0], 3), round(w[1] + R[i][0], 3), w[2], w[3]])
json.dump(W, open(O, 'w'), ensure_ascii=False); print(len(W), 'palavras, cortes em', [round(c, 2) for c in C])
