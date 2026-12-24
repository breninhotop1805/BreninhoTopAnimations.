"""EP38 the giant's pocket: effects. Cloth, wool, thread and big soft hands. Character lines are silent."""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'roblox_base'))
from rsfx2 import *
Q = [(85.19, 87.55), (115.15, 116.58)]
D = 116.58; T = Track(D, Q); s = T.s; a = T.add
def crowd(d, k=1.0, lo=180, hi=900, seed=0):  # low mass of people (no voices, no words)
    t = tt(d); r = np.random.default_rng(40 + seed); x = np.zeros(len(t))
    for i in range(14):
        f = r.uniform(lo, hi); m = 0.5 + 0.5 * np.sin(2 * np.pi * r.uniform(1.4, 4.2) * t + r.uniform(0, 6)); x += bp(r.standard_normal(len(t)), f * 0.85, f * 1.15) * m ** 2 * (300 / f) ** 0.5
    return level(fade(x, 0.25, 0.4), 0.12 * k)
def big(d, seed=0):  # huge cloth moving: slow, dark rustle
    t = tt(d); r = np.random.default_rng(seed); x = bp(r.standard_normal(len(t)), 160, 1500) * np.sin(np.pi * t / d) ** 1.2 * (0.65 + 0.35 * np.sin(2 * np.pi * (5 + seed % 4) * t))
    return level(fade(x, 0.05, 0.1), 0.17)
def rope(d, seed=1):  # yarn under tension: slow creaks
    t = tt(d); r = np.random.default_rng(seed); x = np.zeros(len(t))
    for q in np.arange(0.02, d - 0.05, 0.05): i = int((q + r.uniform(0, 0.03)) * SR); n = tt(0.02); m = min(len(n), len(t) - i); x[i:i + m] += (np.sin(2 * np.pi * r.uniform(170, 320) * n) * np.exp(-n / 0.005))[:m] * r.uniform(0.3, 1)
    return level(fade(bp(x, 120, 1300), 0.02, 0.08), 0.15)
def rip(d, seed=2):  # fabric tearing: rough grains, faster and faster
    t = tt(d); r = np.random.default_rng(seed); x = bp(r.standard_normal(len(t)), 500, 4200) * (0.2 + (np.sin(2 * np.pi * (26 + 30 * t / d) * t) > 0.1)) * (0.4 + 0.6 * t / d)
    return level(fade(x, 0.01, 0.06), 0.18)
def land(t, g=1.0): a(thud(0.5, 48), t, 0.8 * g); a(big(0.5, int(t * 7)), t, 0.7 * g); s('impact-deep-soft', t, 0.45 * g)
# A: the hand, the village in the pocket
s('cinematic-drum-big', 0.02, 0.5, cut=0.8, rel=0.4); a(big(0.9, 1), 0.02, 0.9); T.steps(0.05, 0.9, 5.0, 0.4); s('whoosh-slow-hard', 0.15, 0.5); a(wind(1.1, 300), 0.95, 0.5); s('whoosh-medium-medium', 0.98, 0.4)
s('props-page-turn', 2.6, 0.6); land(3.3, 0.9); s('whoosh-slow-medium', 3.2, 0.45); a(big(0.5, 3), 4.35, 0.8); s('whoosh-medium-hard', 4.75, 0.45)
s('foley-wood-slide', 5.3, 0.4, rate=0.6); a(rope(1.0, 3), 5.4, 0.55); s('foley-wood-touch', 6.0, 0.4, rate=0.6); s('swish-soft', 6.65, 0.35); s('impact-medium-soft', 7.9, 0.5)
for i in range(4): a(thud(0.3, 56), 8.2 + i * 0.29, 0.55); s('foley-wood-touch', 8.24 + i * 0.29, 0.3, rate=0.55 + 0.05 * i)
a(rope(1.1, 4), 9.35, 0.6); a(cloth(0.3), 9.8, 0.6); a(wind(1.5, 200, 0.2), 10.7, 0.55); s('bass-808-medium', 12.02, 0.4); s('foley-wood-touch', 13.0, 0.5, rate=0.7); s('foley-fabric-touch', 14.3, 0.45)
s('impact-light-firm', 15.6, 0.45, rate=0.7); s('foley-wood-touch', 15.95, 0.45, rate=0.5); s('foley-fabric-slide', 18.2, 0.55); s('foley-fabric-slide', 18.75, 0.5, rate=1.1); s('foley-fabric-slide', 19.3, 0.45, rate=0.95)
# B: taken / the climb
a(wind(1.6, 260), 20.1, 0.5); a(rip(0.4, 5), 21.55, 0.45); a(big(0.7, 6), 21.6, 0.9); s('riser-1s-soft', 21.6, 0.3, cut=0.6); land(22.65, 0.8); s('whoosh-slow-hard', 22.3, 0.5); a(big(0.7, 7), 23.05, 0.7); T.steps(23.05, 23.7, 5.0, 0.35)
a(cloth(0.35), 24.0, 0.7); a(rope(0.9, 7), 24.5, 0.45); land(26.0, 1.0); s('whoosh-slow-hard', 26.9, 0.6); s('riser-1s-soft', 26.6, 0.3, cut=0.8); a(cloth(0.25), 27.75, 0.5); s('swish-medium', 29.3, 0.35)
s('swish-hard', 30.0, 0.45); s('foley-wood-touch', 30.3, 0.45, rate=0.9)
for i, t in enumerate((31.25, 31.55, 31.85, 32.12)): a(smack(0.14), t, 0.4); a(cloth(0.2), t + 0.05, 0.5)
a(big(1.2, 11), 32.35, 0.6); T.steps(32.4, 33.6, 4.6, 0.3); a(wind(1.0, 420), 33.8, 0.4)
for i in range(9): a(big(0.13, 20 + i), 33.78 + i * 0.115, 0.55)
s('swipe-fast-firm', 34.75, 0.45); a(thud(0.4, 60), 34.95, 0.6); s('impact-medium-soft', 35.6, 0.45); a(wind(2.4, 240, 0.2), 36.0, 0.55); s('bass-808-medium', 37.2, 0.4); s('props-drip', 38.6, 0.4, rate=0.6); s('props-splash', 38.85, 0.35, rate=0.6)
s('whoosh-slow-hard', 39.4, 0.55); s('bass-rumble-short', 39.6, 0.35); s('swish-hard', 40.8, 0.4); a(cloth(0.3), 41.3, 0.45); a(big(0.9, 12), 42.3, 0.75); s('whoosh-slow-soft', 42.6, 0.35)
# C: the other pocket
land(44.75, 0.6); a(big(0.8, 13), 45.6, 0.7); s('whoosh-medium-soft', 45.7, 0.4); s('digital-power-up', 47.3, 0.25, cut=0.6)
for i in range(5): s('cinematic-drum-big', 47.82 + i * 0.3, 0.2, cut=0.2, rel=0.1); s('foley-wood-touch', 47.97 + i * 0.3, 0.25, rate=0.9)
s('foley-plastic-touch', 48.85, 0.35, rate=0.6); s('celebration-applause-big', 49.7, 0.4, cut=1.3, rel=0.4); s('celebration-popper', 49.62, 0.3)
T.steps(50.8, 51.7, 5.0, 0.4); a(cloth(0.35), 51.95, 0.85); s('impact-light-soft', 51.95, 0.4); s('swish-medium', 52.7, 0.4); a(rip(0.45, 14), 54.3, 0.55); a(wind(1.6, 300), 54.2, 0.5)
s('whoosh-slow-soft', 55.9, 0.35); a(big(0.8, 15), 57.4, 0.6); a(thud(0.3, 55), 57.75, 0.4)
for t in (58.95, 59.13, 59.3): a(thud(0.22, 70), t, 0.45); a(cloth(0.15), t, 0.4)
a(cloth(0.2), 59.75, 0.4); s('bass-rumble-short', 60.5, 0.4); land(60.95, 1.0)
# D: the mayor
s('whoosh-medium-soft', 61.3, 0.35); a(rope(0.7, 16), 62.2, 0.5); s('foley-fabric-slide', 63.4, 0.4, rate=0.8); a(rope(0.9, 17), 63.7, 0.45); s('swish-soft', 64.8, 0.35); s('foley-card-slide', 65.7, 0.45, rate=0.7); s('cinematic-slam-big', 66.55, 0.5, cut=0.6, rel=0.3)
a(wind(3.5, 180, 0.2), 67.2, 0.4)
for t in (67.85, 68.4): a(rope(0.35, int(t * 9)), t, 0.6); a(rip(0.2, int(t * 5)), t + 0.2, 0.35)
s('foley-fabric-touch', 69.3, 0.45); s('foley-wood-touch', 70.6, 0.4, rate=0.7); s('bass-808-short', 71.35, 0.35); s('foley-plastic-slide', 72.75, 0.35, rate=0.7); s('props-scissors', 73.68, 0.85, cut=0.5); a(smack(0.15), 73.72, 0.35)
a(rope(0.5, 21), 74.5, 0.6); a(rip(0.6, 22), 75.15, 0.7); s('impact-heavy-hard', 75.2, 0.5); a(rip(1.2, 23), 75.85, 0.75); s('bass-rumble-medium', 75.9, 0.45, cut=1.2, rel=0.4); a(wind(1.7, 330), 77.1, 0.6)
s('foley-wood-slide', 77.7, 0.5, rate=0.45); s('foley-wood-slide', 78.3, 0.5, rate=0.4); a(scatter(['foley-wood-touch', 'impact-light-soft'], 16, 1.2, 24, 0.4, 0.8, 1.2), 77.6, 0.55); a(big(1.2, 25), 79.7, 0.5); a(thud(0.5, 44), 80.55, 0.6)
# E: shout, fall, palm
a(rope(1.7, 26), 81.7, 0.6); s('whoosh-slow-medium', 81.75, 0.45); land(83.9, 0.6); s('riser-1s-strong', 84.2, 0.3, cut=0.9)
s('cinematic-drum-massive', 87.7, 0.5, cut=0.8, rel=0.4); a(crowd(1.9, 1.7, 220, 1100, 5), 87.66, 1.0); s('bass-rumble-medium', 87.7, 0.45, cut=1.6, rel=0.3); T.steps(89.5, 90.55, 5.2, 0.45); a(cloth(0.3), 89.9, 0.5)
a(rip(0.75, 27), 90.62, 1.0); s('boom-hit-strong', 90.64, 0.7, cut=0.9, rel=0.4); a(wind(4.6, 380), 91.35, 0.9); s('faller-4s-soft', 91.42, 0.35, cut=4.2, rel=0.4); s('whoosh-fast-hard', 91.45, 0.5); s('whoosh-medium-hard', 92.86, 0.5, rate=0.7); s('whoosh-medium-medium', 93.33, 0.45); s('whoosh-fast-medium', 93.84, 0.45, rate=1.1); s('whoosh-slow-hard', 94.5, 0.5)
land(96.2, 1.1); a(thud(0.35, 60), 96.32, 0.6); s('foley-fabric-touch', 96.8, 0.4); s('whoosh-slow-soft', 97.35, 0.4); s('bass-808-medium', 98.0, 0.4); a(big(0.6, 28), 98.8, 0.6)
for i in range(6): a(thud(0.2, 66 + 3 * (i % 3)), 100.2 + i * 0.13, 0.4, 0.3 * (-1) ** i)
for t in (101.35, 101.95, 102.55): a(rope(0.2, int(t * 8)), t, 0.4); s('foley-fabric-slide', t + 0.1, 0.3, cut=0.3)
a(smack(0.12), 103.28, 0.4); s('swish-hard', 103.3, 0.35)
# F: party, laundry
s('celebration-popper', 104.08, 0.4); s('celebration-applause-big', 104.1, 0.4, cut=2.6, rel=0.5)
for i in range(8): s('cinematic-drum-big', 104.2 + i * 0.34, 0.22, cut=0.2, rel=0.1)
s('swish-soft', 107.0, 0.35); a(big(0.7, 30), 108.0, 0.8); s('swipe-fast-soft', 108.4, 0.4); s('swipe-fast-soft', 108.72, 0.4, rate=0.9); a(wind(0.8, 230, 0.2), 109.25, 0.4); a(big(0.75, 31), 110.2, 1.1); s('whoosh-slow-hard', 110.2, 0.55); a(scatter(['foley-wood-touch', 'foley-plastic-touch'], 9, 0.5, 32, 0.5, 0.9), 110.35, 0.5)
s('mechanical-latch-heavy', 110.95, 0.6, rate=0.6); s('cinematic-metal-big', 111.6, 0.3, cut=0.9, rel=0.4); s('foley-wood-slide', 111.3, 0.5, rate=0.4); s('real-pour', 112.4, 0.8, cut=2.6, rel=0.3); a(river(2.7), 112.4, 0.8); s('props-splash', 112.5, 0.5, rate=0.7); s('riser-1s-soft', 114.2, 0.3, cut=0.9)
T.save('out/sfx.wav'); print('sfx ok', len(T.log))
