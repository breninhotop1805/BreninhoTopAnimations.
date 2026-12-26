"""EP39 the endless coaster: effects. Iron, wind, chain, pliers. Character lines are silent."""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'roblox_base'))
from rsfx2 import *
Q = [(60.8, 63.25), (81.44, 82.42), (121.42, 123.5)]
D = 125.7; T = Track(D, Q); s = T.s; a = T.add
def rail(d, sp=1.0, seed=0, up=0.0):  # wheels on the track: low roll + joint knocks
    t = tt(d); r = np.random.default_rng(seed); x = lp(r.standard_normal(len(t)), 260) * 1.6 + bp(r.standard_normal(len(t)), 500, 1300) * 0.16
    x *= 0.8 + 0.2 * np.sin(2 * np.pi * 9 * sp * t); q = 0.05
    while q < d - 0.12:
        i = int(q * SR); n = tt(0.09); m = min(len(n), len(t) - i)
        for k, o in ((1.0, 0), (0.7, 0.055)):
            j = i + int(o * SR); mm = min(m, len(t) - j)
            if mm > 0: x[j:j + mm] += (k * 0.8 * np.sin(2 * np.pi * r.uniform(88, 120) * n) * np.exp(-n / 0.02))[:mm]
        q += 0.3 / sp
    return level(fade(x * (1 + up * t / d), 0.08, 0.15), 0.15)
def squeal(d, f=900, seed=1):  # brake iron: rough, dark, short
    t = tt(d); r = np.random.default_rng(seed); g = lp(r.standard_normal(len(t)), 30) * 40; x = sum(np.sin(2 * np.pi * np.cumsum(f * k * (1 - 0.22 * t / d) + g) / SR) / k for k in (1, 1.51, 2.27)) * 0.25 + bp(r.standard_normal(len(t)), 700, 3000) * 0.9
    return level(fade(x * (0.7 + 0.3 * np.sin(2 * np.pi * 27 * t)), 0.06, 0.2), 0.13)
def people(d, seed=0, lo=260, hi=950):  # mass of people with no words
    t = tt(d); r = np.random.default_rng(40 + seed); x = np.zeros(len(t))
    for i in range(14): f = r.uniform(lo, hi); m = 0.5 + 0.5 * np.sin(2 * np.pi * r.uniform(1.4, 4.2) * t + r.uniform(0, 6)); x += bp(r.standard_normal(len(t)), f * 0.85, f * 1.15) * m ** 2 * (300 / f) ** 0.5
    return level(fade(x, 0.25, 0.4), 0.12)
def clac(t, g=0.6): s('mechanical-latch-light', t, g, rate=0.8); s('foley-wood-touch', t, g * 0.6, rate=1.2)
# A
s('whoosh-slow-hard', 0.0, 0.6); a(rail(4.3, 1.5, 1), 0.0, 1.0); a(wind(2.6, 480), 0.0, 0.8); s('cinematic-drum-big', 0.55, 0.4, cut=0.7, rel=0.4); s('foley-wood-touch', 1.35, 0.4, rate=0.8); s('writing-chalk-tick', 1.75, 0.4)
s('whoosh-medium-hard', 3.3, 0.7); s('bass-rumble-short', 3.1, 0.4); a(wind(1.5, 620), 4.33, 0.9); a(people(1.2, 1, 500, 1300), 4.4, 0.6); a(rail(1.4, 1.8, 2), 4.33, 0.7); s('props-page-turn', 5.9, 0.6); s('foley-glass-touch', 6.55, 0.35, rate=0.9)
a(rail(5.0, 1.0, 3), 7.0, 0.45); a(river(1.5), 7.1, 0.5); s('writing-chalk-write', 8.95, 0.5, cut=0.8); s('celebration-popper', 10.05, 0.35); a(people(1.6, 2), 10.4, 0.5)
s('whoosh-slow-hard', 12.2, 0.55); a(wind(1.2, 400), 12.15, 0.6); s('foley-fabric-touch', 14.08, 0.4); s('reverse-whoosh-short-soft', 14.05, 0.45); a(cloth(0.3), 14.3, 0.6)
s('swish-medium', 14.9, 0.35); s('swish-soft', 15.6, 0.3); s('impact-medium-firm', 16.7, 0.5); a(rail(3.4, 0.9, 4), 16.8, 0.35); s('foley-fabric-slide', 18.4, 0.4)
s('impact-deep-soft', 20.9, 0.55); s('mechanical-latch-light', 21.15, 0.5, rate=0.8); s('foley-fabric-touch', 21.75, 0.4)
# B night
T.steps(22.9, 24.4, 2.6, 0.5); a(wind(1.6, 260), 22.85, 0.5); a(rail(3.2, 0.8, 5), 24.5, 0.5); a(wind(3.5, 220, 0.2), 24.5, 0.4); s('props-scissors', 25.93, 0.6, cut=0.3); clac(25.97, 0.5)
s('foley-fabric-slide', 26.45, 0.4); s('foley-fabric-slide', 27.0, 0.35, rate=1.1); a(wind(1.8, 240, 0.2), 27.7, 0.6)
s('mechanical-lock-heavy', 28.98, 0.8, rate=0.8); s('cinematic-metal-big', 29.02, 0.3, cut=0.7, rel=0.4)
s('foley-fabric-slide', 29.6, 0.35); s('foley-paper-slide', 30.3, 0.55); s('foley-paper-slide', 30.75, 0.5, rate=1.1); a(cloth(0.18), 31.2, 0.4)
a(rail(2.2, 1.8, 6), 31.7, 0.7); a(wind(2.4, 560), 31.7, 0.7); s('whoosh-medium-hard', 32.75, 0.5); s('swish-hard', 33.55, 0.6); s('whoosh-slow-medium', 33.8, 0.55, rate=0.8); a(wind(0.45, 700), 33.8, 0.5)
a(rail(3.0, 0.7, 7), 34.25, 0.3)
for t in (35.43, 35.77, 36.11): clac(t, 0.55)
clac(36.47, 0.75); clac(36.78, 0.85); clac(37.09, 1.0); s('bass-808-medium', 37.09, 0.4)
s('mechanical-latch-heavy', 37.7, 0.6); a(cloth(0.3), 37.85, 0.7); T.steps(38.05, 38.7, 5, 0.45); s('whoosh-medium-hard', 38.82, 0.7); a(wind(4.0, 640), 38.75, 1.0); a(thud(0.4, 60), 39.67, 0.8); a(rail(2.4, 1.6, 8), 39.9, 0.6)
for i, t in enumerate((40.81, 41.07, 41.31, 41.6, 41.77, 41.95)): s('foley-plastic-touch', t, 0.4, rate=1.1 + 0.08 * i); a(cloth(0.1), t, 0.35)
T.steps(42.45, 43.45, 5, 0.5); a(scatter(['foley-fabric-touch', 'foley-paper-touch'], 16, 1.1, 9, 0.7, 1.3), 42.4, 0.7); a(smack(0.2), 43.5, 0.6); s('foley-fabric-touch', 43.52, 0.6, rate=0.7); s('foley-fabric-slide', 44.1, 0.4)
T.steps(45.1, 46.7, 2.2, 0.6); s('bass-808-short', 46.8, 0.4); s('swish-soft', 47.4, 0.35); T.steps(47.95, 48.25, 6, 0.4); s('whoosh-medium-medium', 48.27, 0.55); a(wind(1.4, 520), 48.1, 0.6); a(thud(0.35, 62), 49.15, 0.6)
a(thud(0.4, 58), 51.05, 0.8); T.steps(50.8, 51.0, 5, 0.4); s('impact-deep-firm', 52.4, 0.6); a(wind(1.6, 300), 52.4, 0.4); s('bass-sub-drop-short', 52.85, 0.4)
a(rail(4.0, 0.6, 10), 54.2, 0.35); s('whoosh-slow-soft', 55.1, 0.5); a(wind(3.2, 380), 55.0, 0.8); s('foley-wood-slide', 56.95, 0.5, rate=0.5); a(scatter(['foley-wood-touch'], 6, 1.0, 12, 0.6, 1.0), 57.2, 0.4)
clac(58.97, 0.7); s('foley-fabric-touch', 59.0, 0.5)
# D
a(rail(1.3, 0.8, 11), 63.3, 0.35); s('swish-hard', 63.38, 0.35); T.steps(64.6, 65.5, 6, 0.22); s('whoosh-slow-soft', 65.7, 0.3); s('mechanical-ratchet-heavy', 67.7, 0.6, cut=0.8); s('whoosh-slow-hard', 68.1, 0.6); a(wind(5.0, 560), 68.2, 0.8); a(rail(5.0, 1.6, 12), 68.2, 0.6)
a(smack(0.16), 68.9, 0.45); a(smack(0.16), 69.02, 0.4); s('bass-808-medium', 71.12, 0.45); a(rail(6.5, 1.1, 13), 71.6, 0.28); s('foley-fabric-touch', 73.08, 0.4, rate=0.8)
for t in np.arange(73.6, 76.1, 0.23): s('writing-chalk-draw' if int(t * 9) % 2 else 'foley-card-slide', float(t), 0.4, cut=0.2, rel=0.08)
s('impact-deep-soft', 76.4, 0.5); s('riser-1s-soft', 77.9, 0.25, cut=0.8); s('cinematic-drum-big', 79.32, 0.45, cut=0.7, rel=0.4); a(wind(1.5, 520), 79.9, 0.6)
a(wind(2.4, 480), 82.5, 0.6); a(rail(2.6, 1.4, 14), 82.5, 0.5); s('foley-plastic-touch', 83.3, 0.3, rate=0.8); s('foley-plastic-touch', 83.6, 0.3, rate=0.9)
# E
s('whoosh-medium-hard', 85.47, 0.6); a(wind(5.4, 700), 85.4, 1.0); s('whoosh-slow-hard', 86.5, 0.6); a(cloth(0.8), 86.6, 0.7); a(cloth(0.3), 88.1, 0.6); a(thud(0.35, 64), 88.15, 0.6)
for i, t in enumerate((90.67, 91.99, 92.78, 92.98)): s('swish-medium', t, 0.5, rate=0.9 + 0.07 * i)
s('riser-4s-soft', 93.7, 0.35, cut=3.0, rel=0.3)
for i in range(9): s('swish-soft', 93.9 + i * 0.3, 0.32, rate=0.85 + 0.04 * i, pan=-0.5 + i * 0.12)
a(rail(4.0, 1.7, 15), 93.7, 0.6); a(squeal(3.0, 760, 3), 97.57, 1.0); s('cinematic-metal-big', 97.6, 0.4, cut=1.0, rel=0.5); a(scatter(['click-snap-firm', 'foley-plastic-touch'], 34, 2.4, 16, 1.1, 1.9), 97.7, 0.5); s('bass-rumble-medium', 97.7, 0.5, cut=2, rel=0.5)
s('whoosh-fast-hard', 99.5, 0.5); a(scatter(['foley-fabric-touch'], 9, 0.7, 17, 0.8, 1.3), 99.5, 0.5); s('whoosh-medium-medium', 100.55, 0.55)
a(squeal(2.4, 620, 5), 101.7, 0.9); a(rail(2.4, 1.2, 18), 101.7, 0.6); s('riser-1s-strong', 102.7, 0.3, cut=0.9)
a(squeal(0.6, 480, 6), 103.62, 0.8); s('cinematic-slam-big', 104.22, 0.65, cut=0.9, rel=0.5); s('impact-deep-hard', 104.22, 0.5); a(scatter(['foley-wood-touch'], 7, 1.0, 19, 0.5, 0.9), 104.6, 0.4)
s('move-spin', 105.2, 0.3, cut=1.4, rel=0.4, rate=0.6)
a(wind(3.4, 200, 0.2), 107.0, 0.35); s('foley-wood-touch', 108.3, 0.3, rate=0.5); a(cloth(0.35), 110.4, 0.6); s('foley-fabric-slide', 110.9, 0.4); s('foley-fabric-touch', 111.4, 0.4)
# F
s('appear-dissolve', 112.3, 0.45); a(wind(1.4, 260), 112.1, 0.5); s('whoosh-slow-soft', 113.3, 0.4); a(people(3.0, 5, 180, 700), 113.6, 0.55); s('mechanical-switch-heavy', 114.95, 0.55); s('mechanical-switch-light', 115.25, 0.4); s('mechanical-switch-light', 115.5, 0.4, rate=1.1)
T.steps(116.2, 118.5, 2.5, 0.55); s('celebration-popper', 118.16, 0.2, rate=1.5, cut=0.12); s('mechanical-lock-heavy', 119.12, 0.7); s('mechanical-ratchet-light', 119.2, 0.45, cut=0.4); s('time-stopwatch', 120.0, 0.35, cut=0.7)
a(cloth(0.2), 124.0, 0.4); s('bass-808-medium', 124.35, 0.45); clac(125.1, 0.9); clac(125.35, 0.9)
T.save('out/sfx.wav'); print('sfx ok', len(T.log))
