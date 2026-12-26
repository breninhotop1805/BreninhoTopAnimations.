"""EP42 the final boss: lava, armour, stone, iron door, glitch thumps. Character lines are silent."""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'roblox_base'))
from rsfx2 import *
Q = [(27.04, 28.42), (63.72, 67.9)]
D = 110.97; T = Track(D, Q); s = T.s; a = T.add
def people(d, seed=0, lo=260, hi=950):
    t = tt(d); r = np.random.default_rng(40 + seed); x = np.zeros(len(t))
    for i in range(14): f = r.uniform(lo, hi); m = 0.5 + 0.5 * np.sin(2 * np.pi * r.uniform(1.4, 4.2) * t + r.uniform(0, 6)); x += bp(r.standard_normal(len(t)), f * 0.85, f * 1.15) * m ** 2 * (300 / f) ** 0.5
    return level(fade(x, 0.25, 0.4), 0.12)
def deep(d, seed=0):  # under water: low rumble with slow swell
    t = tt(d); r = np.random.default_rng(seed); return level(fade(lp(r.standard_normal(len(t)), 150) * (0.7 + 0.3 * np.sin(2 * np.pi * 0.8 * t)) + 0.01 * np.sin(2 * np.pi * 52 * t), 0.15, 0.3), 0.16)
def bow(f=150):  # string release: short woody thump + air
    t = tt(0.35); r = np.random.default_rng(2); return level(fade(np.sin(2 * np.pi * f * t * (1 + 0.1 * np.exp(-t / 0.02))) * np.exp(-t / 0.05) + 0.9 * bp(r.standard_normal(len(t)), 700, 3200) * np.exp(-t / 0.04), 0.001, 0.1), 0.18)
def flight(d, seed=0):  # arrow in the air: fluttering breath
    t = tt(d); r = np.random.default_rng(seed); return level(fade(bp(r.standard_normal(len(t)), 900, 2600) * (0.6 + 0.4 * np.sin(2 * np.pi * 26 * t)), 0.05, 0.15), 0.13)
def anvil(k=1.0):  # dull iron block, no ringing
    t = tt(0.5); r = np.random.default_rng(5); x = sum(np.sin(2 * np.pi * f * k * t) * np.exp(-t / d) * g for f, d, g in ((82, 0.12, 1), (190, 0.08, 0.7), (346, 0.05, 0.4))) + bp(r.standard_normal(len(t)), 400, 2200) * np.exp(-t / 0.014) * 0.8
    return level(fade(x, 0.001, 0.2), 0.2)
def leaves(d, n=40, seed=0): return level(fade(bp(np.random.default_rng(seed).standard_normal(int(d * SR)), 1800, 6500) * (0.4 + 0.6 * np.interp(np.arange(int(d * SR)) / SR, np.linspace(0, d, n), np.random.default_rng(seed + 1).uniform(0, 1, n))), 0.1, 0.25), 0.11)
def crack(d, seed=0, dens=24):
    t = tt(d); r = np.random.default_rng(seed); x = np.zeros(len(t)); q = 0.01
    while q < d - 0.15:
        i = int(q * SR); n = tt(0.12); m = min(len(n), len(t) - i); x[i:i + m] += (r.uniform(0.3, 1) * (bp(r.standard_normal(len(n)), 500, 2600) * np.exp(-n / 0.014) * 2 + np.sin(2 * np.pi * r.uniform(110, 300) * n) * np.exp(-n / 0.04)))[:m]; q += r.exponential(1 / dens)
    return level(fade(x, 0.004, 0.2), 0.16)
def creak(d): return wind(d, 210, 0.15)
def clang(k=1.0, seed=0):  # dull armour plate hit
    t = tt(0.4); r = np.random.default_rng(seed); x = sum(np.sin(2 * np.pi * f * k * t) * np.exp(-t / d) * g for f, d, g in ((120, 0.09, 1), (285, 0.06, 0.7), (510, 0.03, 0.35))) + bp(r.standard_normal(len(t)), 500, 2600) * np.exp(-t / 0.02) * 0.9
    return level(fade(x, 0.001, 0.15), 0.2)
def dig(d, seed=0, n=14):  # digital glitch: short muffled square bursts, low register
    t = tt(d); r = np.random.default_rng(seed); x = np.zeros(len(t))
    for i in range(n): q = r.uniform(0, max(0.01, d - 0.09)); j = int(q * SR); m = min(int(r.uniform(0.02, 0.08) * SR), len(t) - j); f = r.uniform(70, 260); x[j:j + m] += np.sign(np.sin(2 * np.pi * f * np.arange(m) / SR)) * np.hanning(m) ** 0.4
    return level(fade(lp(x, 900), 0.004, 0.05), 0.13)
def lava(d, seed=0):
    t = tt(d); r = np.random.default_rng(seed); return level(fade(lp(r.standard_normal(len(t)), 260) * (0.6 + 0.4 * np.sin(2 * np.pi * 2.2 * t + 1) * np.sin(2 * np.pi * 5.1 * t)), 0.1, 0.25), 0.15)
def roar(d, f=68, seed=0):  # monster breath, very low
    t = tt(d); r = np.random.default_rng(seed); return level(fade(lp(r.standard_normal(len(t)), 420) * (0.55 + 0.45 * np.sin(2 * np.pi * f / 3 * t)) + 0.3 * np.sin(2 * np.pi * f * t * (1 - 0.12 * t / d)), 0.12, 0.3), 0.18)
# A: a normal day
s('whoosh-medium-hard', 0.0, 0.5); s('impact-heavy-firm', 0.36, 0.85); s('bass-808-medium', 0.36, 0.55); a(lava(1.5, 1), 0.25, 1.1); a(cloth(0.4), 0.5, 0.5); a(clang(0.9), 0.38, 0.5)
s('whoosh-fast-soft', 1.52, 0.4); a(clang(1.0, 1), 2.18, 0.9); s('swish-hard', 2.05, 0.5); a(cloth(0.45), 2.3, 0.6); a(thud(0.35, 62), 2.83, 0.9); a(clang(0.8, 2), 2.85, 0.45)
a(cloth(0.25), 3.4, 0.5); a(wind(0.9, 330), 4.62, 0.6); s('mechanical-ratchet-light', 5.56, 0.5, cut=0.3); a(smack(0.12), 5.74, 0.5); a(wind(1.1, 420), 6.05, 0.7); a(lava(1.1, 2), 6.05, 0.8)
for t in (7.3, 7.62, 7.95): s('foley-wood-slide', t, 0.25, rate=1.5, cut=0.22)
a(clang(1.2, 3), 8.4, 0.25); a(cloth(0.3), 8.85, 0.55); s('mechanical-slider-heavy', 9.95, 0.3, rate=0.8, cut=0.7); a(thud(0.2, 90), 10.74, 0.7); a(smack(0.1), 10.74, 0.4)
T.steps(10.98, 11.56, 4.6, 0.6)
for i, t in enumerate((11.71, 12.0, 12.28)): s('swish-hard', t - 0.12, 0.4); a(clang(1 - 0.08 * i, 4 + i), t, 0.95); a(thud(0.2, 84 - 8 * i), t, 0.5)
a(cloth(0.4), 12.72, 0.6); s('impact-deep-soft', 13.2, 0.8); a(clang(0.8, 9), 13.21, 0.5); s('props-page-turn', 14.05, 0.45); s('foley-paper-touch', 15.0, 0.3, rate=0.8); s('impact-medium-firm', 15.7, 0.35)
a(cloth(0.3), 17.0, 0.4); a(wind(1.7, 520), 17.95, 0.7); a(cloth(0.8), 18.4, 0.3); a(cloth(0.4), 20.3, 0.25)
T.steps(20.85, 23.2, 4.8, 0.7); a(clang(1.3, 11), 21.5, 0.2); a(clang(1.3, 12), 22.3, 0.2); s('foley-plastic-touch', 23.3, 0.6, rate=0.7); s('swish-hard', 23.33, 0.6); a(cloth(0.4), 23.4, 0.6)
a(wind(0.6, 800), 24.36, 1.1); s('impact-heavy-firm', 25.18, 0.8); a(thud(0.4, 55), 25.18, 0.9); a(crack(0.5, 3), 25.25, 0.5); s('foley-fabric-slide', 25.5, 0.4); a(thud(0.25, 76), 25.9, 0.7); a(clang(1.1, 13), 25.92, 0.35)
s('foley-fabric-touch', 26.4, 0.4)
# B: the game breaks
a(wind(1.2, 260, 0.2), 28.46, 0.8); s('bass-rumble-short', 28.98, 0.5); a(wind(1.3, 330, 0.2), 29.68, 0.4)
for i in range(7): a(thud(0.16, 70 + 4 * (i % 3)), 31.16 + 0.12 * i, 0.5, pan=-0.5 + 0.16 * i)
a(dig(1.4, 1, 18), 32.15, 0.9); s('bass-808-short', 33.92, 0.6); a(smack(0.14), 33.92, 0.6); a(deep(0.8, 3), 34.0, 0.7)
a(dig(0.5, 2, 9), 35.05, 0.8); s('impact-deep-soft', 35.4, 0.8); a(deep(0.8, 4), 35.4, 0.5); T.steps(36.3, 36.85, 3.4, 0.6); s('foley-wood-touch', 36.88, 0.6, rate=0.7); a(dig(0.4, 3, 6), 36.9, 0.6); a(wind(1.2, 300), 37.2, 0.5)
T.steps(38.45, 39.1, 2.6, 0.45); a(cloth(0.25), 39.22, 0.6); a(cloth(0.3), 40.62, 0.6); a(clang(1.0, 15), 40.66, 0.3)
s('foley-wood-touch', 41.15, 0.4, rate=0.7); s('swish-medium', 41.55, 0.5); s('props-splash', 41.78, 0.8)
a(clang(1.3, 16), 43.3, 0.6); a(cloth(0.2), 42.7, 0.3); s('swish-hard', 43.8, 0.65); a(thud(0.2, 80), 43.98, 0.5); a(thud(0.16, 86), 44.4, 0.5); a(thud(0.16, 86), 44.7, 0.5); s('swish-hard', 44.95, 0.6); s('swish-medium', 45.25, 0.5); a(smack(0.12), 45.25, 0.45)
s('foley-fabric-slide', 45.75, 0.45, rate=1.2); s('foley-fabric-slide', 46.2, 0.4, rate=1.3); s('swish-hard', 47.15, 0.6); a(clang(1.2, 17), 47.32, 0.5); s('cinematic-metal-big', 47.8, 0.4, cut=0.7, rel=0.35); s('impact-heavy-firm', 47.82, 0.9); a(crack(0.5, 8), 47.85, 0.8)
a(crack(1.7, 9, 14), 48.2, 0.9); a(lava(1.9, 5), 48.06, 0.9); a(thud(0.3, 58), 48.75, 0.7, pan=-0.4); a(thud(0.3, 54), 49.3, 0.7, pan=0.4)
a(deep(1.0, 6), 50.0, 0.3); a(wind(1.4, 240, 0.2), 51.15, 0.8); a(creak(0.8), 52.6, 1.2); s('mechanical-slider-heavy', 52.62, 0.3, rate=0.5, cut=0.7)
a(deep(1.7, 7), 53.45, 0.8); a(roar(0.7, 60, 1), 54.55, 0.7); a(clang(1.4, 18), 55.3, 0.2); a(cloth(1.2), 55.4, 0.35)
for i, t in enumerate((58.5, 58.92, 59.34, 59.64, 60.02, 60.44)): a(thud(0.3, 74 - 4 * i), t + 0.2, 0.55 + 0.08 * i)
a(wind(0.9, 480, 0.6), 60.95, 1.1); s('whoosh-slow-medium', 60.95, 0.45); s('impact-deep-soft', 62.22, 0.7); a(crack(0.4, 12), 62.22, 0.6); a(wind(0.6, 380), 62.24, 0.6); a(roar(0.75, 62, 2), 62.85, 0.55)
a(deep(1.5, 8), 68.0, 0.4); s('foley-paper-touch', 68.6, 0.6); a(cloth(0.35), 70.05, 0.5); s('impact-deep-soft', 70.6, 0.7); s('mechanical-lock-heavy', 70.98, 0.7); a(clang(0.7, 20), 71.05, 0.9)
a(crack(1.2, 14, 40), 71.75, 1.2); s('bass-rumble-short', 71.9, 0.8); s('whoosh-slow-hard', 72.1, 0.6); a(wind(0.8, 420), 72.2, 0.8)
T.steps(72.75, 73.45, 5, 0.7); a(clang(1.4, 21), 73.8, 0.18); a(clang(1.4, 22), 74.05, 0.18); a(wind(1.9, 230, 0.2), 75.7, 0.7); a(crack(0.8, 15, 8), 76.1, 0.4)
a(cloth(0.3), 78.3, 0.6); a(cloth(0.35), 79.0, 0.6); s('impact-heavy-firm', 79.42, 0.85); a(clang(0.8, 23), 79.43, 0.5); a(cloth(0.2), 79.6, 0.4)
a(roar(0.65, 66, 4), 81.0, 0.8)
for i in range(8): a(thud(0.25, 56), 81.72 + 0.23 * i, 0.55 + 0.04 * i, pan=0.3 * (-1) ** i)
a(wind(1.3, 380), 81.68, 0.7); s('foley-plastic-touch', 83.9, 0.7, rate=0.6); s('swish-hard', 83.95, 0.7); a(cloth(0.5), 84.05, 0.7); a(roar(0.7, 80, 5), 84.15, 0.6)
s('whoosh-slow-hard', 84.9, 0.8); a(wind(2.1, 760), 84.9, 1.1); s('impact-heavy-firm', 87.1, 0.8); a(crack(0.5, 17), 87.12, 0.6)
T.steps(87.5, 88.2, 5, 0.7); s('impact-heavy-firm', 88.66, 0.9); a(thud(0.4, 52), 88.67, 0.9); s('mechanical-lock-heavy', 89.1, 0.9); a(clang(0.7, 24), 89.16, 1.0); a(thud(0.25, 60), 89.5, 0.6)
# C: restart
a(smack(0.12), 90.26, 0.6); s('whoosh-medium-soft', 90.2, 0.5); s('impact-deep-soft', 91.35, 0.6); s('swish-medium', 91.1, 0.4); s('foley-wood-touch', 92.62, 0.6, rate=0.8); T.steps(92.75, 93.6, 5, 0.6); a(cloth(0.25), 93.95, 0.5); T.steps(93.7, 94.7, 5, 0.25)
T.steps(94.9, 95.6, 3.2, 0.5); a(cloth(0.35), 95.6, 0.8); a(clang(1.1, 26), 95.68, 0.35)
for i in range(9): a(thud(0.16, 72 + 4 * (i % 3)), 96.62 + 0.14 * i, 0.5, pan=-0.5 + 0.12 * i)
s('whoosh-slow-medium', 97.95, 0.6); a(wind(0.9, 300), 98.7, 0.6); a(clang(1.3, 27), 100.0, 0.3); a(cloth(0.4), 100.3, 0.4); s('swish-medium', 101.55, 0.55); a(clang(1.4, 28), 101.6, 0.35)
for i, t in enumerate((102.5, 102.86, 103.18)): a(thud(0.2, 78 + 6 * i), t, 0.6)
s('mechanical-slider-heavy', 104.8, 0.3, rate=0.8, cut=0.7); a(thud(0.2, 90), 105.58, 0.7); T.steps(106.1, 107.2, 2.2, 0.55); a(creak(0.7), 106.4, 0.7); a(clang(1.4, 30), 107.6, 0.2); a(cloth(0.3), 108.15, 0.5); a(cloth(0.25), 109.7, 0.4); a(smack(0.12), 110.42, 0.4)
a(cloth(0.3), 110.35, 0.3); T.save('out/sfx.wav'); print('sfx ok', len(T.log))
