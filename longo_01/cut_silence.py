"""LONG VIDEO narration: tighten every pause but keep the storytelling rhythm. pause p (>=0.14 s) -> 0.10 + K*(p-0.10), capped at CAP (half kept on each side, 8 ms fades).
Writes the cut wav + a time map original->cut. usage: python3 cut_silence.py in.wav out.wav map.json"""
import sys, subprocess, numpy as np, wave, json
SR = 48000; MIN = 0.14; K = 0.60; CAP = 0.62
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', sys.argv[1], '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout
a = np.frombuffer(raw, np.float32).copy(); hop = SR // 100
env = np.sqrt(np.convolve(a ** 2, np.ones(SR // 50) / (SR // 50), mode='same'))[::hop]
thr = max(np.percentile(env, 99) * 10 ** (-36 / 20), 1e-4); q = env < thr
segs = []; i = 0; n = len(q)
while i < n:
    if q[i]:
        j = i
        while j < n and q[j]: j += 1
        if (j - i) / 100 >= MIN: segs.append((i / 100, j / 100))
        i = j
    else: i += 1
keep = []; t0 = 0.0; total = len(a) / SR
for s, e in segs:
    if s <= 0.01: t0 = max(0, e - 0.04); continue
    if e >= total - 0.01: keep.append((t0, min(total, s + 0.4))); t0 = None; break
    g = min(CAP, 0.10 + K * (e - s - 0.10)); keep.append((t0, s + g * 0.5)); t0 = e - g * 0.5
if t0 is not None: keep.append((t0, total))
out = []; f = int(0.008 * SR); ramp = np.linspace(0, 1, f, dtype=np.float32); M = []; T = 0.0
for s, e in keep:
    c = a[int(s * SR):int(e * SR)].copy(); c[:f] *= ramp; c[-f:] *= ramp[::-1]; out.append(c); M.append([s, e, T]); T += len(c) / SR
y = np.concatenate(out); pcm = (np.clip(y, -1, 1) * 32767).astype(np.int16)
with wave.open(sys.argv[2], 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
json.dump(M, open(sys.argv[3], 'w')); print(f'{len(segs)} pauses  {total:.2f} -> {len(y)/SR:.2f}s -> /1.12 = {len(y)/SR/1.12:.2f}s')
