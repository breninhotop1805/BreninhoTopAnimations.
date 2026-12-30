# confw.py epdir : re-transcribe in 20 s chunks and list script words whose time differs > 0.3 s
import sys, json, re, subprocess, difflib, numpy as np
from faster_whisper import WhisperModel
d = sys.argv[1]; W = json.load(open(d + '/assets/words.json'))
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', d + '/assets/voz_final.wav', '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True).stdout
a = np.frombuffer(raw, np.int16).astype(np.float32) / 32768; m = WhisperModel('large-v3-turbo', device='cpu', compute_type='int8', cpu_threads=2)
n = lambda s: re.sub(r'[^\wà-ú]', '', s.lower()); T = []; S = len(a) / 16000; t = 0
while t < S - 1:
    lo, hi = t, min(S, t + 20); segs, _ = m.transcribe(a[int(lo * 16000):int(hi * 16000)], language='pt', word_timestamps=True, beam_size=2)
    for s in segs:
        for w in s.words:
            g = lo + w.start
            if (g >= lo + (1.5 if t else 0)) and g < hi - (1.5 if hi < S else 0): T.append((round(g, 2), n(w.word)))
    t += 17
A = [n(w[2]) for w in W]; B = [w for _, w in T]; bad = []
for k, i, j, l in [(b.size, b.a, b.b, 0) for b in difflib.SequenceMatcher(None, A, B, autojunk=False).get_matching_blocks()]:
    for q in range(k):
        if abs(W[i + q][0] - T[j + q][0]) > 0.3: bad.append((i + q, W[i + q][2], W[i + q][0], T[j + q][0]))
print(d[-12:], len(A), len(B), bad)
