"""Cut silences AND breaths: every gap between consecutive words (whisper times + energy) >= MIN becomes GAP s.
usage: python3 cut_breath.py in.mp3 words.json out.wav"""
import sys, json, subprocess, numpy as np, wave
SR = 48000; MIN = 0.16; GAP = 0.09
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', sys.argv[1], '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout
a = np.frombuffer(raw, np.float32).copy(); hop = SR // 200
env = np.sqrt(np.convolve(a ** 2, np.ones(SR // 100) / (SR // 100), mode='same'))[::hop]
thr = max(np.percentile(env, 99) * 10 ** (-34 / 20), 1e-4); pk = np.percentile(env, 99)
sg = np.sign(a); zc = np.abs(np.diff(sg)) > 0; zcr = np.convolve(zc.astype(np.float32), np.ones(SR // 100) / (SR // 100), mode='same')[::hop]
from scipy import signal as S
hf = S.sosfilt(S.butter(2, 300, 'low', fs=SR, output='sos'), a); lowE = np.sqrt(np.convolve(hf ** 2, np.ones(SR // 100) / (SR // 100), mode='same'))[::hop]
voiced = lowE > 0.35 * env  # energy mostly under 300 Hz share -> voiced speech
breath = (~voiced) & (zcr > 0.08) & (env < pk * 10 ** (-10 / 20))
quiet = env < thr
W = json.load(open(sys.argv[2])); total = len(a) / SR
def tail_after(t, lim):  # first moment after t-0.05 where the signal stays quiet 40 ms
    i = int(max(0, t - 0.05) * 200); L = int(lim * 200)
    while i < L:
        if (env[i:i + 8] < thr).all(): return i / 200
        i += 1
    return lim
def head_before(t, lo):  # last loud onset before the next word: walk back from t while loud
    i = int(t * 200)
    while i > int(lo * 200) and env[i - 1] >= thr: i -= 1
    return i / 200
def removable(i, e):  # frame i can go: silence, or a breath at least 0.12 s after the word ended
    return quiet[i] or (breath[i] and i / 200 >= e + 0.12)
keep = []; t0 = max(0, W[0][0] - 0.04); NB = 0
for k in range(len(W) - 1):
    e, s = W[k][1], W[k + 1][0]
    lo, hi = int(e * 200), int(s * 200) - 6  # never touch the last 30 ms before the next word's onset
    best = None; i = lo
    while i < hi:
        if removable(i, e):
            j = i
            while j < hi and removable(j, e): j += 1
            if best is None or j - i > best[1] - best[0]: best = (i, j)
            i = j
        else: i += 1
    if best and (best[1] - best[0]) / 200 >= MIN:
        tl, hd = best[0] / 200, best[1] / 200
        if breath[best[0]:best[1]].any(): NB += 1
        keep.append((t0, tl + GAP / 2)); t0 = hd - GAP / 2
keep.append((t0, min(total, tail_after(W[-1][1], total) + 0.15)))
f = int(0.008 * SR); ramp = np.linspace(0, 1, f, dtype=np.float32); out = []
for s, e in keep:
    c = a[int(s * SR):int(e * SR)].copy()
    if len(c) > 2 * f: c[:f] *= ramp; c[-f:] *= ramp[::-1]
    out.append(c)
y = np.concatenate(out); print('cuts', len(keep) - 1, 'with breath', NB, 'dur', round(total, 2), '->', round(len(y) / SR, 2))
with wave.open(sys.argv[3], 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(y, -1, 1) * 32767).astype(np.int16).tobytes())
