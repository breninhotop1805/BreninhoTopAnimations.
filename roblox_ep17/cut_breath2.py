"""Precise breath + silence removal (EP17). For every pause between words: frames that are quiet OR breath (no pitch,
low-mid spectral centroid, -45..-12 dB) are removable; the longest removable run becomes a clean 0.10 s pause (8 ms fades).
Speech is protected: 30 ms after the previous word's last voiced frame, and before the next word's onset (120 ms if it starts
with a fricative s/f/x/ch/z/j/c(e,i)).  usage: python3 cut_breath2.py in.mp3 words.json out.wav"""
import sys, json, subprocess, numpy as np, wave, unicodedata
SR = 48000; HOP = 240; WIN = 1440; GAP = 0.10; MIN = 0.10
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', sys.argv[1], '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout
a = np.frombuffer(raw, np.float32).copy(); n = (len(a) - WIN) // HOP
E = np.zeros(n); P = np.zeros(n); Cn = np.zeros(n); fr = np.fft.rfftfreq(WIN, 1 / SR); hw = np.hanning(WIN)
for i in range(n):
    x = a[i * HOP:i * HOP + WIN]; x = x - x.mean(); e = np.sqrt((x ** 2).mean()); E[i] = e
    if e < 1e-6: continue
    y = x[::3]; ac = np.correlate(y, y, 'full')[len(y) - 1:]; ac /= ac[0] + 1e-9; P[i] = ac[32:320].max()
    sp = np.abs(np.fft.rfft(x * hw)); Cn[i] = (sp * fr).sum() / (sp.sum() + 1e-9)
pk = np.percentile(E, 99); db = 20 * np.log10(E / pk + 1e-9)
quiet = db < -45; breath = (db < -12) & (P < 0.42) & (Cn < 4200); voiced = (P > 0.55) & (db > -30)
rem = quiet | breath | ((~voiced) & (db < -10))  # inside a pause: anything that is not pitched speech
W = json.load(open(sys.argv[2])); total = len(a) / SR; T = lambda t: int(t * SR / HOP)
def fric(w):
    w = unicodedata.normalize('NFD', w.lower().lstrip('-"\'')); w = ''.join(c for c in w if c.isalpha())
    return w[:1] in 'sfxzj' or w[:2] in ('ch', 'ce', 'ci')
keep = []; t0 = max(0, W[0][0] - 0.04); NB = 0; log = []
for k in range(len(W) - 1):
    e, s = W[k][1], W[k + 1][0]
    if s - e < 0.02 and not (W[k][2][-1:] in '.,;:!?'): continue
    lo = T(max(e - 0.08, (W[k][0] + e) / 2)); hi = T(s + 0.06)
    lv = lo                                     # last voiced frame of the previous word
    for i in range(lo, min(hi, n)):
        if voiced[i]: lv = i
        elif rem[i] and i > lv + 2: break
    pw = ''.join(c for c in unicodedata.normalize('NFD', W[k][2].lower()) if c.isalpha())
    a0 = lv + int((0.11 if pw[-1:] in 'szxf' else 0.035) * SR / HOP)
    guard = 0.12 if fric(W[k + 1][2]) else 0.03
    nv = hi                                     # first voiced/loud frame of the next word (whisper starts can be early)
    for i in range(a0, min(max(hi + 20, T(W[k + 1][1])), n)):
        if voiced[i] or db[i] > -12: nv = i; break
    b0 = nv - int(guard * SR / HOP)
    if b0 <= a0: continue
    seg = rem[a0:b0]
    if seg.mean() < 0.85: continue               # pause is not mostly silence/breath -> leave untouched
    cut0, cut1 = a0 * HOP / SR, b0 * HOP / SR
    if cut1 - cut0 < MIN: continue
    hasb = breath[a0:b0].sum() * HOP / SR > 0.05; NB += hasb
    log.append(f"{cut0:7.2f}-{cut1:7.2f} ({cut1-cut0:.2f}s){' BREATH' if hasb else ''}  {W[k][2]} | {W[k+1][2]}")
    keep.append((t0, cut0)); t0 = cut1; keep.append(('sil', GAP))
keep.append((t0, total))
f = int(0.008 * SR); ramp = np.linspace(0, 1, f, dtype=np.float32); out = []
for s, e in keep:
    if s == 'sil': out.append(np.zeros(int(e * SR), np.float32)); continue
    c = a[int(s * SR):int(e * SR)].copy()
    if len(c) > 2 * f: c[:f] *= ramp; c[-f:] *= ramp[::-1]
    out.append(c)
y = np.concatenate(out); print('\n'.join(log)); print('cuts', len(log), 'with breath', NB, 'dur', round(total, 2), '->', round(len(y) / SR, 2))
with wave.open(sys.argv[3], 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(y, -1, 1) * 32767).astype(np.int16).tobytes())
