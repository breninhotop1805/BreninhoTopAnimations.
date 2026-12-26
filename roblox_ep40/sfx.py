"""EP40 the town on the ice: effects. Cracking ice, iron kilos, water, wind. Character lines are silent."""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'roblox_base'))
from rsfx2 import *
Q = [(43.32, 44.45), (75.63, 77.3), (94.35, 96.2), (109.24, 110.36)]
D = 110.91; T = Track(D, Q); s = T.s; a = T.add
def ice(d, seed=0, dens=26, low=1.0):  # lake ice splitting: dry snaps + deep singing groan
    t = tt(d); r = np.random.default_rng(seed); x = np.zeros(len(t)); q = 0.01
    while q < d - 0.15:
        i = int(q * SR); n = tt(0.12); m = min(len(n), len(t) - i); k = r.uniform(0.3, 1)
        x[i:i + m] += (k * (bp(r.standard_normal(len(n)), 700, 3600) * np.exp(-n / 0.012) * 2.2 + np.sin(2 * np.pi * r.uniform(150, 420) * n) * np.exp(-n / 0.03)))[:m]; q += r.exponential(1 / dens)
    g = np.sin(2 * np.pi * np.cumsum(170 * np.exp(-1.4 * t / d) + 60) / SR) * np.exp(-2.2 * t / d) * 0.7 * low
    return level(fade(x + g, 0.004, 0.2), 0.16)
def kilo(k=1.0):  # iron on ice
    t = tt(0.5); r = np.random.default_rng(5); x = sum(np.sin(2 * np.pi * f * k * t) * np.exp(-t / d) * g for f, d, g in ((96, 0.12, 1), (212, 0.09, 0.7), (398, 0.05, 0.4), (655, 0.03, 0.2))) + bp(r.standard_normal(len(t)), 500, 2600) * np.exp(-t / 0.012) * 0.8
    return level(fade(x, 0.001, 0.2), 0.2)
def irons(n, d, seed=0):
    r = np.random.default_rng(seed); x = np.zeros(int((d + 0.6) * SR))
    for i in range(n): k = kilo(r.uniform(0.8, 1.7)); j = int(r.uniform(0, d) * SR); x[j:j + len(k)] += k * r.uniform(0.25, 0.8)
    return level(fade(x, 0.01, 0.2), 0.15)
def people(d, seed=0, lo=260, hi=950):
    t = tt(d); r = np.random.default_rng(40 + seed); x = np.zeros(len(t))
    for i in range(14): f = r.uniform(lo, hi); m = 0.5 + 0.5 * np.sin(2 * np.pi * r.uniform(1.4, 4.2) * t + r.uniform(0, 6)); x += bp(r.standard_normal(len(t)), f * 0.85, f * 1.15) * m ** 2 * (300 / f) ** 0.5
    return level(fade(x, 0.25, 0.4), 0.12)
def deep(d, seed=0):  # under water: low rumble with slow swell
    t = tt(d); r = np.random.default_rng(seed); return level(fade(lp(r.standard_normal(len(t)), 150) * (0.7 + 0.3 * np.sin(2 * np.pi * 0.8 * t)) + 0.01 * np.sin(2 * np.pi * 52 * t), 0.15, 0.3), 0.16)
def growl(d, f=52, seed=3):
    t = tt(d); r = np.random.default_rng(seed); p = 2 * np.pi * np.cumsum(f * (1 + 0.25 * np.sin(np.pi * t / d)) + lp(r.standard_normal(len(t)), 20) * 60) / SR; x = np.tanh(3 * np.sin(p)) * (0.6 + 0.4 * np.sin(2 * np.pi * 23 * t)) + lp(r.standard_normal(len(t)), 500) * 0.8
    return level(fade(lp(x, 900), 0.12, 0.4), 0.18)
# A
s('whoosh-slow-hard', 0.0, 0.7); a(wind(1.6, 460), 0.0, 0.9); a(deep(1.5), 1.08, 1.0); s('whoosh-medium-soft', 1.05, 0.5); s('swish-soft', 2.3, 0.25)
a(kilo(1.1), 3.42, 0.6); a(kilo(0.8), 4.13, 1.0); a(ice(0.7, 1), 4.15, 0.7); s('bass-808-short', 4.13, 0.4); a(irons(16, 0.9, 2), 5.2, 0.6); a(ice(1.2, 3), 6.12, 0.8); s('bass-rumble-short', 6.15, 0.5)
s('whoosh-slow-medium', 7.45, 0.5); a(people(2.2, 1), 7.6, 0.4); s('foley-wood-touch', 9.0, 0.3, rate=0.6); s('impact-medium-soft', 10.0, 0.4); s('swish-medium', 10.2, 0.35)
for i in range(4): s('foley-wood-touch', 11.95 + i * 0.36, 0.45, rate=0.7 + 0.05 * i)
s('mechanical-ratchet-light', 13.5, 0.45, cut=0.7); a(people(1.2, 2), 14.65, 0.35); s('celebration-applause-small', 14.7, 0.4, cut=1.1, rel=0.3)
s('mechanical-ratchet-heavy', 15.95, 0.6, cut=0.6); a(thud(0.3, 62), 16.5, 0.6); a(wind(1.4, 280), 16.95, 0.8); T.steps(17.1, 18.1, 2.4, 0.4)
s('move-spring', 18.3, 0.2, rate=0.7, cut=0.35); s('whoosh-medium-soft', 18.5, 0.35); s('foley-fabric-slide', 19.35, 0.45); s('foley-fabric-slide', 20.1, 0.4, rate=1.1); a(wind(0.7, 640), 20.88, 1.0); a(cloth(0.45), 20.95, 0.7)
s('foley-wood-touch', 21.8, 0.3); T.steps(23.0, 24.4, 2.2, 0.4); a(wind(1.6, 240, 0.2), 22.95, 0.6)
a(ice(1.5, 5, 34), 24.45, 1.0); s('impact-deep-hard', 25.45, 0.5); a(ice(1.4, 6, 22), 25.95, 0.7); a(ice(0.85, 7, 30), 27.42, 0.8); s('foley-wood-touch', 28.3, 0.5, rate=0.6); a(ice(0.6, 8, 30), 28.3, 0.8); a(ice(0.6, 9, 36), 28.92, 0.9); s('impact-deep-firm', 29.46, 0.5)
a(deep(3.9, 4), 30.66, 0.9); a(growl(1.6, 40), 31.7, 0.35); s('whoosh-slow-soft', 33.4, 0.4); s('foley-plastic-slide', 34.55, 0.3, rate=0.5); a(growl(0.55, 60, 6), 34.5, 0.5)
# B
s('swish-medium', 35.4, 0.35); T.steps(35.6, 37.0, 2.4, 0.4); s('mechanical-ratchet-heavy', 37.35, 0.7, cut=0.9); s('riser-1s-soft', 37.3, 0.3); s('mechanical-ratchet-light', 38.25, 0.55, cut=1.1, rate=1.3); a(kilo(0.6), 39.33, 0.9); s('bass-808-medium', 39.33, 0.45)
a(scatter(['foley-paper-touch', 'props-page-turn'], 16, 1.6, 4, 0.9, 1.5), 40.4, 0.6); a(irons(26, 1.7, 6), 40.5, 0.55); a(wind(1.0, 220, 0.2), 44.6, 0.6); T.steps(44.7, 45.6, 2.6, 0.45)
a(kilo(1.3), 46.55, 0.45); a(kilo(1.4), 47.08, 0.4); a(wind(1.7, 260), 47.42, 0.7); T.steps(47.5, 49.0, 3, 0.45); T.steps(49.05, 50.35, 5, 0.5); a(smack(0.2), 50.8, 0.8); a(thud(0.35, 66), 50.8, 0.7); s('foley-wood-touch', 50.86, 0.5, rate=0.7)
s('whoosh-slow-soft', 51.4, 0.35); s('writing-scribble', 54.0, 0.35, rate=0.7, cut=0.5); s('impact-deep-soft', 55.38, 0.55); s('foley-wood-slide', 56.2, 0.4); T.steps(56.9, 57.7, 2.4, 0.5); s('impact-medium-soft', 57.8, 0.35); a(cloth(0.2), 58.8, 0.3)
T.steps(59.28, 60.05, 5, 0.45); s('swish-hard', 60.48, 0.5); a(smack(0.2), 60.62, 0.8); s('impact-heavy-firm', 60.62, 0.6); s('foley-wood-slide', 60.66, 0.5)
s('whoosh-medium-medium', 61.2, 0.5); s('mechanical-ratchet-heavy', 61.1, 0.5, cut=0.8); s('whoosh-medium-hard', 62.15, 0.5); s('mechanical-ratchet-heavy', 62.1, 0.5, cut=0.6, rate=1.2); s('mechanical-ratchet-light', 62.8, 0.6, cut=0.8, rate=1.4); s('riser-1s-strong', 62.75, 0.3, cut=0.85); s('cinematic-metal-big', 63.62, 0.45, cut=0.7, rel=0.4); s('whoosh-fast-hard', 63.65, 0.6)
# C
a(cloth(0.3), 64.62, 0.8); a(irons(14, 0.8, 9), 64.85, 0.6); a(irons(44, 1.1, 10), 65.8, 0.7); s('cinematic-slam-big', 66.12, 0.6, cut=0.9, rel=0.5); a(ice(0.9, 11, 40), 66.2, 0.8); a(ice(0.95, 12, 50), 67.1, 1.0); s('bass-rumble-medium', 67.1, 0.6, cut=2.0, rel=0.6)
a(people(1.3, 5, 400, 1200), 68.0, 0.6); a(ice(1.1, 13, 20, 1.6), 67.98, 0.7); s('foley-wood-slide', 69.1, 0.7, rate=0.45); a(wind(1.4, 420), 69.1, 0.6); s('mechanical-slider-heavy', 69.3, 0.4, rate=0.6)
s('props-splash', 70.66, 0.7, rate=0.6); a(river(1.7), 70.6, 0.8); a(growl(1.9, 46, 8), 71.05, 0.9); s('cinematic-drum-massive', 71.2, 0.4, cut=0.9, rel=0.5); a(growl(1.3, 58, 9), 72.06, 0.8); s('foley-wood-touch', 72.7, 0.6, rate=0.4); s('props-splash', 73.0, 0.5, rate=0.7)
a(wind(1.1, 300), 73.4, 0.5); a(irons(6, 0.8, 14), 73.5, 0.35); s('whoosh-medium-hard', 74.6, 0.55); a(thud(0.3, 70), 75.15, 0.7); s('foley-wood-touch', 75.16, 0.5, rate=0.6)
s('props-box-open', 78.15, 0.5); s('reverse-whoosh-short-soft', 78.4, 0.35); s('foley-fabric-touch', 79.35, 0.3)
for i in range(4): s('foley-plastic-touch', 79.35 + i * 0.33, 0.35, rate=1.4)
s('whoosh-medium-soft', 80.2, 0.4); s('foley-fabric-slide', 81.7, 0.4); s('real-meow', 82.45, 0.3); s('reverse-whoosh-medium-soft', 82.8, 0.5); a(ice(1.4, 15, 10, 2.0), 82.9, 0.4); a(wind(1.7, 520), 82.85, 0.6)
a(people(2.4, 7, 350, 1200), 84.6, 0.8); a(irons(9, 1.6, 16), 84.7, 0.3); s('whoosh-slow-soft', 86.1, 0.3); s('riser-1s-soft', 87.1, 0.3, cut=0.8); s('cinematic-slam-big', 87.95, 0.6, cut=0.7, rel=0.5); a(ice(0.6, 17, 14), 87.95, 0.5); a(people(0.8, 8), 88.0, 0.5)
# D
a(river(2.6), 88.7, 0.4); a(ice(0.7, 18, 16), 88.8, 0.4); s('foley-fabric-slide', 90.8, 0.4); a(river(2.6), 91.7, 0.3); s('foley-fabric-slide', 93.15, 0.45, rate=0.7); a(river(0.7), 96.25, 0.6); s('props-splash', 96.55, 0.8, rate=0.7); s('impact-deep-soft', 96.55, 0.5)
a(deep(1.2, 7), 97.0, 1.1); s('bass-sub-drop-medium', 97.0, 0.5, cut=1.0, rel=0.3); a(growl(0.7, 44, 12), 97.4, 0.7); a(wind(1.8, 420), 98.05, 0.9); s('whoosh-slow-soft', 98.1, 0.5)
T.steps(99.15, 100.95, 4.6, 0.5); T.steps(101.1, 103.3, 1.3, 0.35); s('foley-wood-slide', 103.6, 0.3, rate=0.6); s('whoosh-medium-soft', 104.1, 0.25); s('foley-wood-slide', 104.9, 0.3, rate=0.7); a(cloth(0.3), 105.8, 0.6); s('foley-fabric-slide', 106.1, 0.4)
a(wind(3.4, 200, 0.2), 105.8, 0.3); a(kilo(0.75), 110.46, 1.0); a(ice(0.42, 21, 46), 110.47, 1.1)
T.save('out/sfx.wav'); print('sfx ok', len(T.log))
