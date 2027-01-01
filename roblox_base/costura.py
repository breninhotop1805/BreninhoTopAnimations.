"""costura.py <pasta> "t0 dur" ["t0 dur" ...] : whisper sometimes skips whole sentences on the full file. Re-transcribes each window alone and
replaces that stretch of assets/words_raw.json, then runs align.py. Windows should start/end in a word gap; edges (0.3 s) keep the old words."""
import sys, json, subprocess, os, tempfile
p = sys.argv[1]; H = os.path.dirname(os.path.abspath(__file__)); f = f'{p}/assets/words_raw.json'; W = json.load(open(f)); d = tempfile.mkdtemp()
for a in sys.argv[2:]:
    t, n = map(float, a.split()); subprocess.run(['ffmpeg', '-y', '-v', 'error', '-ss', str(t), '-t', str(n), '-i', f'{p}/assets/voz_final.wav', f'{d}/c.wav'], check=True)
    subprocess.run([sys.executable, f'{H}/transcribe.py', f'{d}/c.wav', f'{d}/c.json'], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    N = [[round(w[0] + t, 3), round(w[1] + t, 3), *w[2:]] for w in json.load(open(f'{d}/c.json'))]; e = t + n
    n0 = next((w[0] for w in N if w[0] >= t + .3), e); n1 = next((w[0] for w in reversed(N) if w[1] <= e - .3), t)
    W = [w for w in W if w[0] < n0 - .02] + [w for w in N if n0 <= w[0] <= n1] + [w for w in W if w[0] > n1 + .08]
W.sort(key=lambda w: w[0]); json.dump(W, open(f, 'w'), ensure_ascii=False); print(subprocess.run([sys.executable, 'align.py'], cwd=p, capture_output=True, text=True).stdout[:900])
