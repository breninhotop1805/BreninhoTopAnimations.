"""EP41 the worst cupid: air, bow, cloth, paper, leaves, mechanical wheel. Character lines are silent."""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'roblox_base'))
from rsfx2 import *
Q = [(49.53, 50.75), (94.12, 97.1), (107.24, 111.2)]
D = 111.23; T = Track(D, Q); s = T.s; a = T.add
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
# A
s('whoosh-slow-hard', 0.0, 0.8); a(wind(0.8, 520), 0.0, 1.0); a(cloth(0.4), 0.2, 0.6); s('foley-wood-touch', 1.08, 0.7, rate=0.8); a(smack(0.12), 1.08, 0.5)
a(bow(), 1.7, 0.8); a(flight(1.45, 1), 1.72, 0.9); s('whoosh-medium-medium', 2.3, 0.4); a(thud(0.3, 74), 3.34, 0.8); a(cloth(0.35), 3.36, 0.8); s('bass-808-short', 3.34, 0.4); a(wind(0.8, 230, 0.2), 3.97, 0.9); s('swish-soft', 4.0, 0.4)
s('whoosh-slow-medium', 4.47, 0.45); a(wind(1.3, 420), 4.5, 0.6); s('foley-plastic-touch', 5.8, 0.4); s('foley-fabric-touch', 6.05, 0.35); a(people(0.6, 1), 6.54, 0.35); a(thud(0.2, 80), 7.14, 0.7); s('impact-medium-firm', 7.14, 0.4)
a(bow(165), 8.1, 0.8); a(flight(0.3, 2), 8.12, 0.7); a(cloth(0.2), 8.54, 0.5); s('whoosh-medium-soft', 8.5, 0.35); s('mechanical-ratchet-light', 9.42, 0.45, cut=0.65); s('impact-deep-soft', 10.12, 0.65); s('reverse-whoosh-short-soft', 10.34, 0.35)
a(leaves(1.8, 30, 3), 11.1, 0.5); T.steps(11.2, 13.4, 1.6, 0.35); s('move-spring', 13.5, 0.2, rate=0.6, cut=0.4); s('foley-wood-slide', 13.6, 0.3, rate=0.8)
a(wind(0.85, 640), 14.5, 1.1); a(leaves(0.8, 24, 4), 14.55, 0.8); a(flight(1.5, 5), 15.24, 0.9); s('whoosh-medium-hard', 15.5, 0.4); s('whoosh-fast-hard', 16.75, 0.45); a(thud(0.3, 74), 17.13, 0.8); a(cloth(0.4), 17.15, 0.8); a(wind(1.2, 200, 0.2), 17.95, 0.8)
a(cloth(0.45), 19.3, 0.6); s('swish-medium', 19.3, 0.35); s('foley-paper-touch', 20.1, 0.5); s('foley-fabric-slide', 20.4, 0.6); a(cloth(0.2), 21.5, 0.3)
s('foley-wood-slide', 22.82, 0.5, rate=0.7); a(thud(0.2, 80), 23.2, 0.4); s('foley-fabric-slide', 24.45, 0.35); s('foley-paper-touch', 24.5, 0.4, rate=0.8); a(leaves(1.2, 14, 6), 25.4, 0.6); s('foley-paper-touch', 25.6, 0.3, rate=0.6)
T.steps(27.0, 27.6, 4, 0.4); s('mechanical-slider-heavy', 27.0, 0.3, rate=0.6); a(creak(1.0), 27.6, 0.5); a(wind(0.8, 420), 27.64, 0.45); s('foley-wood-touch', 29.06, 0.55, rate=1.2); s('foley-wood-touch', 30.0, 0.35, rate=1.3)
# B
a(leaves(1.6, 18, 7), 31.8, 0.4); s('foley-fabric-touch', 32.4, 0.25)
for i, t in enumerate((34.25, 34.61, 34.97)): s('whoosh-fast-soft', t - 0.25, 0.4); a(anvil(1 - 0.06 * i), t, 1.0); a(thud(0.3, 60), t + 0.62, 0.45)
s('foley-fabric-touch', 35.6, 0.4); a(cloth(0.2), 36.0, 0.3); a(wind(1.65, 700), 36.41, 1.1); a(cloth(1.4), 36.5, 0.5); s('impact-heavy-firm', 38.16, 0.8); s('bass-808-medium', 38.16, 0.5); a(crack(0.6, 8), 38.2, 0.8); T.steps(39.0, 39.65, 3.4, 0.45)
a(people(0.7, 3, 400, 1200), 39.7, 0.45); s('cinematic-metal-big', 40.95, 0.35, cut=0.7, rel=0.4); s('mechanical-ratchet-heavy', 40.95, 0.6, cut=0.75); a(deep(0.9), 40.95, 0.7); a(leaves(1.2, 60, 9), 41.8, 0.7); s('foley-wood-touch', 43.2, 0.35, rate=0.6); s('foley-wood-touch', 43.6, 0.35, rate=0.7)
a(leaves(1.4, 30, 10), 44.16, 1.0); a(cloth(0.5), 44.6, 0.4); s('mechanical-ratchet-heavy', 46.0, 0.35, cut=0.5, rate=0.6); a(crack(1.0, 11), 46.6, 1.1); s('bass-rumble-short', 46.75, 0.6); a(deep(1.8, 2), 45.7, 0.6)
s('foley-wood-touch', 48.0, 0.25); a(cloth(0.8), 48.0, 0.25); a(creak(1.3), 50.8, 0.4); T.steps(50.8, 52.0, 2.8, 0.45); a(cloth(0.2), 52.3, 0.4); a(cloth(0.2), 52.7, 0.35); s('foley-wood-touch', 54.6, 0.3)
a(wind(1.7, 200, 0.2), 55.5, 0.4); s('foley-fabric-slide', 56.45, 0.5, rate=0.8); s('foley-fabric-touch', 57.6, 0.3); T.steps(58.3, 59.3, 1.9, 0.45); a(wind(1.1, 230, 0.2), 58.3, 0.5)
s('impact-deep-soft', 59.92, 0.5); a(leaves(1.3, 20, 12), 59.9, 1.3); a(wind(1.0, 380), 59.95, 0.7); s('whoosh-slow-medium', 60.75, 0.5); s('mechanical-slider-heavy', 60.8, 0.3, rate=0.7); a(people(0.8, 6, 400, 1200), 61.75, 0.6); s('celebration-applause-small', 61.8, 0.35, cut=0.75, rel=0.3); a(wind(1.5, 220, 0.2), 62.6, 0.5)
s('swish-hard', 64.55, 0.5); a(thud(0.2, 76), 64.58, 0.5); s('whoosh-medium-medium', 65.36, 0.5); s('impact-deep-soft', 66.6, 0.6)
for i in range(7): s('writing-scribble', 67.16 + i * 0.143, 0.3, rate=1.2, cut=0.12)
s('riser-1s-soft', 68.7, 0.25); a(creak(1.4), 69.85, 0.35); a(wind(1.4, 420), 69.85, 0.3)
# C
T.steps(71.42, 72.12, 5, 0.6); a(wind(0.8, 480), 71.42, 0.6)
for t in (72.18, 72.42, 72.83): s('whoosh-medium-soft', t, 0.5); a(cloth(0.2), t, 0.4)
T.steps(73.24, 73.8, 5, 0.4); s('foley-paper-touch', 74.3, 0.4)
for t in (75.5, 75.95, 76.4, 77.0): s('props-page-turn', t, 0.5)
a(wind(1.4, 210, 0.2), 77.6, 0.4); a(bow(140), 79.6, 0.25)
for i in range(6): s('writing-scribble', 79.92 + i * 0.29, 0.5, rate=0.85 + 0.03 * i, cut=0.28)
for t in (82.98, 83.34, 83.58, 83.9, 84.26): a(thud(0.22, 66), t, 0.75); s('foley-paper-touch', t, 0.3, rate=0.7)
a(deep(1.6, 4), 84.5, 0.6); a(wind(1.1, 230, 0.2), 86.15, 0.9); T.steps(86.2, 87.1, 1.6, 0.4); s('foley-paper-touch', 87.66, 0.9, rate=0.6); a(cloth(0.2), 87.68, 0.6); a(wind(0.8, 520), 88.0, 0.5)
a(cloth(0.4), 88.85, 0.6); a(wind(3.0, 200, 0.2), 89.0, 0.35); T.steps(91.25, 92.2, 1.7, 0.5); a(cloth(0.3), 92.1, 0.4); a(wind(0.9, 220, 0.2), 97.2, 0.4)
s('props-page-turn', 98.2, 0.4)
for i in range(3): s('writing-scribble', 99.0 + i * 0.3, 0.5, cut=0.3)
s('foley-paper-touch', 100.1, 0.5); s('foley-fabric-touch', 100.8, 0.25); s('props-page-turn', 102.0, 0.45); a(wind(1.2, 230, 0.2), 103.4, 0.35); s('foley-paper-touch', 104.75, 0.4); s('foley-paper-touch', 105.0, 0.35, rate=1.2); a(cloth(0.3), 106.0, 0.3); s('whoosh-slow-soft', 106.8, 0.3)
a(cloth(0.3), 110.35, 0.3); T.save('out/sfx.wav'); print('sfx ok', len(T.log))
