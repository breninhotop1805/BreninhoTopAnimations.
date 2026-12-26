"""SFX v2 (rule after EP34): recorded/CC0 library + natural synth beds. NO bling/ding/bell/chime/shimmer, no synthetic laughs or speech.
Track(dur, quotes) -> .s(name, at, gain, pan, rate, cut) puts a library sound with its sync point on `at`; quotes = character lines, where the bus is silent."""
import os, json, subprocess, wave
import numpy as np
from scipy import signal
SR = 48000; HERE = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'assets', 'sfx_cc0')
_J = {q['id']: q for q in (lambda d: d if isinstance(d, list) else d.get('sounds', []))(json.load(open(os.path.join(HERE, 'sounds.json'))))}
BAN = ('shimmer', 'tone-', 'notification', 'sting', 'digital-blip', 'pop-small', 'doorbell', 'shop-bell', 'sparkle', 'chime', 'ding')
_R = np.random.default_rng(5); _C = {}
def tt(d): return np.arange(int(d * SR)) / SR
def noise(d): return _R.standard_normal(int(d * SR))
def lp(x, f, o=2): return signal.sosfilt(signal.butter(o, f, 'low', fs=SR, output='sos'), x)
def hp(x, f, o=2): return signal.sosfilt(signal.butter(o, f, 'high', fs=SR, output='sos'), x)
def bp(x, a, b, o=2): return signal.sosfilt(signal.butter(o, [a, b], 'band', fs=SR, output='sos'), x)
def fade(x, a=0.01, r=0.05):
    x = x.copy(); n, m = min(len(x), int(a * SR)), min(len(x), int(r * SR)); x[:n] *= np.linspace(0, 1, n); x[len(x) - m:] *= np.linspace(1, 0, m); return x
def level(x, ref=0.22):  # loudest 80 ms window -> same loudness for every sound
    n = int(0.08 * SR); e = np.convolve(x ** 2, np.ones(n) / n, 'same')[::200] if len(x) > n else np.array([np.mean(x ** 2)]); return x * ref / (np.sqrt(e.max()) + 1e-9)
def load(name):
    assert not any(b in name for b in BAN), name
    if name not in _C:
        raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(HERE, name + '.flac'), '-ar', str(SR), '-ac', '1', '-f', 'f32le', '-'], capture_output=True).stdout
        _C[name] = level(np.frombuffer(raw, np.float32).astype(np.float64))
    return _C[name]
def pitch(x, r): return x if r == 1 else np.interp(np.arange(0, len(x) - 1, r), np.arange(len(x)), x)
# natural beds
def rain(d, heavy=0.0): x = load('real-rain'); n = int(d * SR); x = np.resize(np.concatenate([x[:-SR] , x[SR:]]), n); return level(fade(x + heavy * lp(np.resize(x, n), 900) * 1.5, 0.25, 0.4), 0.12)
def wind(d, f=420, sp=0.35):
    t = tt(d); m = 0.55 + 0.45 * np.sin(2 * np.pi * sp * t + 1) * np.sin(2 * np.pi * sp * 0.37 * t); y = bp(noise(d), f * 0.5, f * 1.8, 1)[:len(t)] * m + 0.35 * bp(noise(d), f * 2, f * 4, 1)[:len(t)] * m ** 2; return level(fade(y, 0.4, 0.5), 0.12)
def river(d, grow=False):
    t = tt(d); y = lp(noise(d), 900, 1)[:len(t)] + 0.6 * bp(noise(d), 500, 3200)[:len(t)] * (0.7 + 0.3 * np.sin(2 * np.pi * 3.1 * t) * np.sin(2 * np.pi * 1.3 * t)); y = y * (np.minimum(1, t / d) ** 1.6 if grow else 1); return level(fade(y, 0.15, 0.35), 0.16)
def fire(d):
    t = tt(d); y = lp(noise(d), 380, 1)[:len(t)] * (0.7 + 0.3 * np.sin(2 * np.pi * 7 * t)); c = np.zeros(len(t))
    for i in _R.integers(0, max(1, len(t) - 600), int(d * 22)): c[i:i + 500] += _R.uniform(0.2, 1) * _R.standard_normal(500) * np.exp(-np.arange(500) / 70)
    return level(fade(y + 1.6 * hp(c, 900), 0.05, 0.2), 0.14)
def step(d=0.11, hard=1.0): t = tt(d); return level(lp(noise(d), 700)[:len(t)] * np.exp(-t / 0.016) + 0.35 * hard * bp(noise(d), 1400, 4200)[:len(t)] * np.exp(-t / 0.022), 0.2)
def cloth(d=0.25): t = tt(d); return level(bp(noise(d), 500, 3500)[:len(t)] * np.sin(np.pi * t / d) ** 1.5 * (0.7 + 0.3 * np.sin(2 * np.pi * 21 * t)), 0.18)
def thud(d=0.4, f=62): t = tt(d); return level(np.sin(2 * np.pi * np.cumsum(f * (1 + 0.8 * np.exp(-t / 0.025))) / SR) * np.exp(-t / 0.09) + 0.35 * lp(noise(d), 800)[:len(t)] * np.exp(-t / 0.045), 0.26)
def smack(d=0.22): t = tt(d); return level(bp(noise(d), 700, 5200)[:len(t)] * np.exp(-t / 0.018) + 0.5 * lp(noise(d), 500)[:len(t)] * np.exp(-t / 0.05), 0.26)
def drops(n, d, seed=1, lo=0.8, hi=1.5):
    r = np.random.default_rng(seed); y = np.zeros(int((d + 0.6) * SR)); b = load('props-drip')[:int(0.4 * SR)]
    for _ in range(n): q = pitch(b, r.uniform(lo, hi)); i = int(r.uniform(0, d) * SR); y[i:i + len(q)] += q[:len(y) - i] * r.uniform(0.3, 1)
    return level(fade(y), 0.14)
def scatter(names, n, d, seed=1, lo=0.7, hi=1.4, front=1.0, ref=0.2):  # many small hits (hail, glass, stones)
    r = np.random.default_rng(seed); y = np.zeros(int((d + 0.8) * SR))
    for _ in range(n):
        q = pitch(load(r.choice(names)), r.uniform(lo, hi)); i = int(d * r.uniform(0, 1) ** front * SR); m = min(len(q), len(y) - i); y[i:i + m] += q[:m] * r.uniform(0.25, 1)
    return level(fade(y, 0.002, 0.2), ref)
class Track:
    def __init__(self, dur, quotes=()): self.N = int(dur * SR); self.L = np.zeros(self.N); self.R = np.zeros(self.N); self.dur = dur; self.q = quotes; self.log = []
    def add(self, x, at, g=1.0, pan=0.0):
        i = int(at * SR)
        if i < 0: x = x[-i:]; i = 0
        j = min(self.N, i + len(x)); a = (pan + 1) / 2
        if j > i: self.L[i:j] += x[:j - i] * g * np.sqrt(1 - a) * 1.414; self.R[i:j] += x[:j - i] * g * np.sqrt(a) * 1.414
    def s(self, name, at, g=1.0, pan=0.0, rate=1.0, cut=None, rel=0.12):
        for a, b in self.q:
            if a - 0.02 <= at < b - 0.05: print('LOG SOM_NA_FALA', name, at)
        x = pitch(load(name), rate); sy = ((_J.get(name) or {}).get('sync') or {}).get('at') or 0
        if cut: x = fade(x[:int(cut * SR)], 0.001, rel)
        self.log.append((at, name)); self.add(x, at - sy / rate, g, pan)
    def steps(self, a, b, hz, g=0.4, hard=1.0):
        t = a; k = 0
        while t < b: self.add(step(hard=hard), t, g * _R.uniform(0.75, 1), 0.12 * (-1) ** k); t += 1 / hz; k += 1
    def save(self, path, rev=0.12):
        r = np.random.default_rng(9); it = tt(0.8); m = np.ones(self.N)
        def ir(): h = lp(r.standard_normal(len(it)) * np.exp(-it / 0.18), 4500); return h / np.sqrt((h ** 2).sum())
        L = self.L + rev * signal.fftconvolve(self.L, ir())[:self.N]; R = self.R + rev * signal.fftconvolve(self.R, ir())[:self.N]
        for a, b in self.q:  # character lines: silence (fast fades)
            i, j = int(a * SR), int(b * SR); f = int(0.09 * SR); m[max(0, i - f):i] *= np.linspace(1, 0, i - max(0, i - f)); m[i:j] = 0; e = min(self.N, j + f); m[j:e] *= np.linspace(0, 1, e - j)
        L, R = np.tanh(L * m), np.tanh(R * m); pcm = (np.clip(np.stack([L, R], 1), -1, 1) * 32000).astype(np.int16)
        with wave.open(path, 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
