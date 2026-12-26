"""EP45 shorts sound effects. Text score (sfx_*.txt): "time name[:args] gain [pan]". Names in SY are synths; the others are CC0 library sounds (name:rate:cut).
Ambience beds come from the set of each shot (out/sets.json); footsteps from run3/walk3 in the shot sources. Character lines (quotes) are silent."""
import sys, os, re, json, glob; H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(H, '..', 'roblox_base')); sys.path.insert(0, H)
from rsfx2 import *
from shotlist import shots
D = 122.5
W = []
for l in open(H + '/out/words.txt'):
    p = l.split(); W.append((float(p[0]), p[-1]))
Q = []; o = None
for i, (t, w) in enumerate(W):
    if w.startswith('"') or w.startswith('“'): o = t
    if o is not None and re.search(r'["”][.,!?]*$', w) and len(w) > 1: Q.append((o, (W[i + 1][0] if i + 1 < len(W) else t + 0.8))); o = None
Q = [q for q in Q if q[1] - q[0] > 0.8]
def people(d, seed=0, lo=260, hi=950):
    t = tt(d); r = np.random.default_rng(40 + seed); x = np.zeros(len(t))
    for i in range(14): f = r.uniform(lo, hi); m = 0.5 + 0.5 * np.sin(2 * np.pi * r.uniform(1.4, 4.2) * t + r.uniform(0, 6)); x += bp(r.standard_normal(len(t)), f * 0.85, f * 1.15) * m ** 2 * (300 / f) ** 0.5
    return level(fade(x, 0.25, 0.4), 0.12)
def deep(d, seed=0): t = tt(d); r = np.random.default_rng(seed); return level(fade(lp(r.standard_normal(len(t)), 150) * (0.7 + 0.3 * np.sin(2 * np.pi * 0.8 * t)) + 0.01 * np.sin(2 * np.pi * 52 * t), 0.15, 0.3), 0.16)
def crack(d, seed=0, dens=24):
    t = tt(d); r = np.random.default_rng(seed); x = np.zeros(len(t)); q = 0.01
    while q < d - 0.15:
        i = int(q * SR); n = tt(0.12); m = min(len(n), len(t) - i); x[i:i + m] += (r.uniform(0.3, 1) * (bp(r.standard_normal(len(n)), 500, 2600) * np.exp(-n / 0.014) * 2 + np.sin(2 * np.pi * r.uniform(110, 300) * n) * np.exp(-n / 0.04)))[:m]; q += r.exponential(1 / dens)
    return level(fade(x, 0.004, 0.2), 0.16)
def creak(d, f=210): return wind(d, f, 0.15)
def clang(k=1.0, seed=0):
    t = tt(0.5); r = np.random.default_rng(int(seed)); x = sum(np.sin(2 * np.pi * f * k * t) * np.exp(-t / q) * g for f, q, g in ((98, 0.13, 1), (232, 0.08, 0.7), (415, 0.04, 0.35))) + bp(r.standard_normal(len(t)), 400, 2200) * np.exp(-t / 0.02) * 0.8
    return level(fade(x, 0.001, 0.15), 0.2)
def toc(k=1.0):  # knuckle on iron plate: short, woody-dull
    t = tt(0.22); r = np.random.default_rng(3); x = np.sin(2 * np.pi * 178 * k * t) * np.exp(-t / 0.035) + 0.5 * np.sin(2 * np.pi * 342 * k * t) * np.exp(-t / 0.02) + 0.6 * bp(r.standard_normal(len(t)), 500, 2200) * np.exp(-t / 0.008)
    return level(fade(x, 0.0008, 0.06), 0.24)
def roar(d, f=68, seed=0): t = tt(d); r = np.random.default_rng(int(seed)); return level(fade(lp(r.standard_normal(len(t)), 420) * (0.55 + 0.45 * np.sin(2 * np.pi * f / 3 * t)) + 0.3 * np.sin(2 * np.pi * f * t * (1 - 0.12 * t / d)), 0.12, 0.3), 0.18)
def snore(d): t = tt(d); r = np.random.default_rng(9); return level(fade(lp(r.standard_normal(len(t)), 700) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 27 * t)) * 0.7) * np.sin(np.pi * t / d) ** 0.7, 0.05, 0.15), 0.17)
def bubb(d, n=14, seed=0):  # soft low bubbles
    t = tt(d); r = np.random.default_rng(int(seed)); x = np.zeros(len(t))
    for _ in range(int(n)): i = int(r.uniform(0, max(0.02, d - 0.12)) * SR); q = tt(0.1); m = min(len(q), len(t) - i); f = r.uniform(190, 460); x[i:i + m] += (r.uniform(0.3, 1) * np.sin(2 * np.pi * np.cumsum(f * (1 + 5 * q)) / SR) * np.exp(-q / 0.025))[:m]
    return level(fade(lp(x, 1400), 0.01, 0.1), 0.13)
def belly(d, seed=0):  # stomach: slow wet rumble
    t = tt(d); r = np.random.default_rng(int(seed)); return level(fade(lp(r.standard_normal(len(t)), 190) * (0.4 + 0.6 * np.abs(np.sin(2 * np.pi * 1.3 * t + 2 * np.sin(2 * np.pi * 0.37 * t)))) + 0.12 * lp(bubb(d, 6 * d, seed), 900), 0.15, 0.35), 0.16)
def gulp(k=1.0): t = tt(0.32); r = np.random.default_rng(2); return level(fade(np.sin(2 * np.pi * np.cumsum(k * (170 - 330 * t)) / SR) * np.exp(-((t - 0.09) / 0.06) ** 2) + 0.6 * lp(r.standard_normal(len(t)), 420) * np.exp(-((t - 0.2) / 0.05) ** 2), 0.01, 0.08), 0.2)
def chomp(): t = tt(0.3); r = np.random.default_rng(6); return level(fade(bp(r.standard_normal(len(t)), 300, 1900) * np.exp(-t / 0.03) + np.sin(2 * np.pi * 74 * t) * np.exp(-t / 0.08), 0.001, 0.1), 0.24)
def howl(d, f=300, seed=0):  # breathy wolf call, far away: gliding narrow air band
    t = tt(d); r = np.random.default_rng(int(seed)); g = f * (1 + 0.55 * np.sin(np.pi * np.clip(t / d * 1.15, 0, 1)) ** 0.6 + 0.012 * np.sin(2 * np.pi * 5 * t)); ph = 2 * np.pi * np.cumsum(g) / SR
    x = np.sin(ph) * 0.7 + 0.22 * np.sin(2 * ph) + 0.12 * lp(r.standard_normal(len(t)), 900); return level(fade(lp(x, 900) * np.sin(np.pi * t / d) ** 0.5, 0.15, 0.4), 0.13)
def siren(d): t = tt(d); g = 215 + 95 * np.sin(2 * np.pi * 0.55 * t - 1.2); ph = 2 * np.pi * np.cumsum(g) / SR; return level(fade(lp(np.tanh(2.2 * np.sin(ph)) + 0.2 * noise(d)[:len(t)], 900), 0.25, 0.4), 0.13)
def claw(d, seed=0): t = tt(d); r = np.random.default_rng(int(seed)); return level(fade(bp(r.standard_normal(len(t)), 900, 2600) * (0.3 + 0.7 * np.abs(np.sin(2 * np.pi * 9 * t + 3 * np.sin(2 * np.pi * 1.7 * t)))), 0.04, 0.12), 0.13)
def sizzle(d): t = tt(d); r = np.random.default_rng(12); x = bp(r.standard_normal(len(t)), 1800, 6500) * (0.45 + 0.55 * np.interp(t, np.linspace(0, d, max(2, int(d * 40))), r.uniform(0, 1, max(2, int(d * 40))))); return level(fade(x, 0.15, 0.3), 0.08)
def sniff(): t = tt(0.28); r = np.random.default_rng(8); return level(fade(bp(r.standard_normal(len(t)), 900, 3400) * np.sin(np.pi * t / 0.28) ** 2, 0.03, 0.05), 0.16)
def drips(d, seed=0): return drops(max(1, int(d * 1.6)), d, int(seed) + 1)
def jet(d, seed=0): t = tt(d); r = np.random.default_rng(int(seed)); return level(fade(bp(r.standard_normal(len(t)), 180, 2400) * (0.8 + 0.2 * np.sin(2 * np.pi * 3 * t)) + 0.8 * lp(r.standard_normal(len(t)), 160), 0.12, 0.35), 0.18)
def breath(d, f=420, seed=0): t = tt(d); r = np.random.default_rng(int(seed)); return level(fade(bp(r.standard_normal(len(t)), f * 0.6, f * 2.6) * np.abs(np.sin(np.pi * t / d * 2)) ** 1.6 + 0.6 * lp(r.standard_normal(len(t)), 160) * np.abs(np.sin(np.pi * t / d * 2)) ** 1.6, 0.05, 0.12), 0.17)
def spring(d=0.5, f=150, seed=0): t = tt(d); r = np.random.default_rng(int(seed)); g = f * (1 + 0.5 * np.sin(2 * np.pi * 9 * t) * np.exp(-t / 0.16)); return level(fade(np.sin(2 * np.pi * np.cumsum(g) / SR) * np.exp(-t / 0.13) * 0.5 + 0.6 * bp(r.standard_normal(len(t)), 260, 1500) * np.exp(-t / 0.03) + np.sin(2 * np.pi * 66 * t) * np.exp(-t / 0.08), 0.001, 0.12), 0.22)
def fizz(d, seed=0): t = tt(d); r = np.random.default_rng(int(seed)); n = max(3, int(d * 26)); g = (r.uniform(0, 1, n) > 0.5) * r.uniform(0.4, 1, n); return level(fade(lp(np.sign(np.sin(2 * np.pi * 60 * t)) * 0.3 + bp(r.standard_normal(len(t)), 500, 3200), 3400) * np.interp(t, np.linspace(0, d, n), g), 0.01, 0.06), 0.12)
def aa(k=0.5): t = tt(0.5); r = np.random.default_rng(4); return level(fade(bp(r.standard_normal(len(t)), 700, 2600) * (t / 0.5) ** 1.5, 0.05, 0.04), 0.14)
def boom(d=1.6, f=42): t = tt(d); r = np.random.default_rng(1); return level(fade(np.sin(2 * np.pi * np.cumsum(f * (1 + 1.2 * np.exp(-t / 0.05))) / SR) * np.exp(-t / (d * 0.28)) + 0.8 * lp(r.standard_normal(len(t)), 300) * np.exp(-t / (d * 0.22)), 0.002, 0.3), 0.24)
SY = {k: v for k, v in globals().items() if k in 'people deep crack creak clang toc roar snore bubb belly gulp chomp howl siren claw sizzle sniff drips jet aa boom wind river cloth thud smack rain fire step breath spring fizz'.split()}
if __name__ == '__main__':
    T = Track(D, Q); S = shots(); SETS = {}; n = 0
    for a, b, f, g, sd in ((0, 5.4, 'deep', .45, 1), (16.9, 28.4, 'deep', .4, 2), (32.8, 37.4, 'deep', .4, 3), (50.2, 57.4, 'deep', .55, 4), (58.7, 72, 'deep', .5, 5), (73.8, 79.2, 'deep', .55, 6), (91.9, 100.3, 'deep', .5, 7), (108.2, 122.4, 'deep', .5, 8)): T.add(SY[f](b - a + 0.3, sd), a, g)
    for a, b, hz, g in ((45.4, 46.5, 4.2, .5), (47.4, 49.2, 3.6, .55), (94.75, 95.9, 3.8, .7), (105.3, 106.6, 5.0, .4), (72.0, 73.0, 6.0, .4), (113.7, 115.3, 2.2, .6)): T.steps(a, b, hz, g)
    for f in sorted(glob.glob(H + '/sfx_*.txt')):
        for l in open(f):
            l = l.split('#')[0].strip()
            if not l: continue
            p = l.split(); t, q, g = float(p[0]), p[1].split(':'), float(p[2]); pan = float(p[3]) if len(p) > 3 else 0.0; n += 1
            ag = [float(v) if '.' in v else int(v) for v in q[1:]]
            if q[0] in SY: T.add(SY[q[0]](*ag), t, g, pan)
            else: T.s(q[0], t, g, pan, rate=ag[0] if ag else 1.0, cut=ag[1] if len(ag) > 1 else None)
    T.save(H + '/out/sfx.wav'); print('sfx', n, 'falas', len(Q))
