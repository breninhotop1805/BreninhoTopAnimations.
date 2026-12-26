"""EP36 villain school: effects. Each sound marks ONE moment; character lines are silent."""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'roblox_base'))
from rsfx2 import *
Q = [(9.03, 12.24), (12.88, 14.44), (18.47, 20.30), (23.29, 25.56), (27.51, 28.21), (41.52, 42.16), (51.69, 53.12), (65.98, 67.70), (70.41, 72.96), (77.41, 80.15), (81.80, 90.78), (97.94, 103.05), (116.50, 120.17), (121.17, 122.95), (132.30, 133.60)]
D = 133.69; T = Track(D, Q); s = T.s; a = T.add
def crowd(d, k=1.0, lo=180, hi=900, seed=0):  # low mass of people (no voices, no words)
    t = tt(d); r = np.random.default_rng(40 + seed); x = np.zeros(len(t))
    for i in range(14):
        f = r.uniform(lo, hi); m = 0.5 + 0.5 * np.sin(2 * np.pi * r.uniform(1.4, 4.2) * t + r.uniform(0, 6)); x += bp(r.standard_normal(len(t)), f * 0.85, f * 1.15) * m ** 2 * (300 / f) ** 0.5
    return level(fade(x, 0.25, 0.4), 0.12 * k)
def growl(d, f=58, seed=1):  # huge animal: rough low throat, breath on top
    t = tt(d); r = np.random.default_rng(seed); env = np.sin(np.pi * np.clip(t / d, 0, 1)) ** 0.6; fl = lp(r.standard_normal(len(t)), 9); fl = fl / (np.abs(fl).max() + 1e-9)
    ph = 2 * np.pi * np.cumsum(f * (1 + 0.35 * np.sin(np.pi * t / d) + 0.16 * fl)) / SR; g = (0.5 + 0.5 * np.sign(np.sin(ph * 0.5 + 0.8 * np.sin(ph)))) * np.sin(ph) + 0.6 * np.sin(2 * ph + 1.3 * np.sin(ph)); br = bp(r.standard_normal(len(t)), 250, 1500) * (0.55 + 0.45 * np.sin(ph * 0.5))
    x = np.tanh(2.2 * (g + 0.55 * br)); return level(fade(lp(bp(x, 45, 1900) + 0.7 * bp(x, 300, 800), 2300) * env, 0.04, 0.15), 0.24)
def bigbell(d=2.4, f=98):  # tower bell far away: deep bronze, dark, no sparkle
    t = tt(d); x = sum(g * np.sin(2 * np.pi * f * r * t + p) * np.exp(-t / q) for r, g, q, p in ((0.5, .8, 1.6, 0), (1, 1, 1.2, 1), (1.19, .55, .9, 2), (1.5, .35, .6, 3), (2.0, .3, .45, 1), (2.7, .1, .2, 0)))
    return level(fade(lp(x, 620) + 0.25 * lp(noise(d), 500)[:len(t)] * np.exp(-t / 0.03), 0.004, 0.5), 0.2)
def school_alarm(d):  # harsh electric hammer on a flat steel gong, dark (school signal, not a ding)
    t = tt(d); n = len(t); x = np.zeros(n); hit = int(SR / 23); L_ = int(0.13 * SR); th = np.arange(L_) / SR; r = np.random.default_rng(9)
    h = sum(g * np.sin(2 * np.pi * f * th) * np.exp(-th / q) for f, g, q in ((410, 1, .05), (655, .8, .045), (985, .6, .03), (1430, .4, .02), (1910, .2, .012))) + 0.7 * bp(r.standard_normal(L_), 300, 2200) * np.exp(-th / 0.006)
    for i in range(0, n - L_, hit): x[i:i + L_] += h * r.uniform(0.8, 1.05)
    return level(fade(np.tanh(1.4 * lp(x, 2600)), 0.004, 0.09), 0.22)
# A: school, order, director
s('cinematic-thunder-big', 0.02, 0.7, cut=1.6, rel=0.8); a(wind(2.8, 340), 0, 0.45); s('whoosh-slow-medium', 0.05, 0.6); a(crowd(1.3, 1, seed=1), 1.75, 0.55); s('impact-medium-firm', 1.9, 0.5)
s('foley-paper-touch', 2.92, 0.6); s('impact-medium-hard', 3.36, 0.6); s('whoosh-medium-soft', 4.76, 0.45); s('riser-1s-soft', 5.1, 0.35, cut=0.9); s('time-clock', 6.05, 0.5, cut=0.7); s('whoosh-fast-hard', 6.68, 0.55); s('cinematic-slam-big', 6.95, 0.6, cut=0.9, rel=0.4)
s('impact-heavy-firm', 7.80, 0.5); a(cloth(0.35), 8.45, 0.7); s('swish-medium', 12.26, 0.4); T.steps(14.5, 15.0, 3.2, 0.3)
for i, t in enumerate((15.05, 15.62, 16.2, 16.9)): s('writing-wipe', t, 0.4 - 0.05 * i, 0.25 * (-1) ** i, rate=0.72 + 0.05 * i)
s('whoosh-slow-soft', 17.3, 0.35); s('foley-fabric-slide', 20.4, 0.45); s('digital-static', 21.16, 0.4, cut=0.35, rel=0.15); s('cinematic-metal-big', 21.86, 0.55, cut=0.9, rel=0.4); s('mechanical-switch-heavy', 22.66, 0.7)
# B: bank, monster
s('whoosh-medium-medium', 25.62, 0.5); T.steps(25.7, 26.9, 5.2, 0.4); s('impact-heavy-firm', 26.95, 0.6); s('foley-wood-touch', 27.02, 0.5, rate=0.6)
s('cinematic-slam-massive', 28.30, 1.0, cut=1.1, rel=0.4); a(thud(0.6, 48), 28.31, 0.9); s('cinematic-metal-massive', 28.55, 0.6, cut=1.0, rel=0.5); a(scatter(['foley-glass-touch', 'impact-light-soft', 'foley-wood-touch'], 26, 0.8, 5, 0.6, 1.3, 1.8), 28.5, 0.5); a(wind(0.8, 300), 29.35, 0.5); s('foley-paper-slide', 29.6, 0.35)
s('whoosh-medium-soft', 30.12, 0.4); s('foley-fabric-touch', 31.75, 0.6, rate=0.7); s('money-notes', 32.55, 0.5, cut=0.5); s('impact-medium-soft', 33.2, 0.55); s('mechanical-ratchet-light', 34.3, 0.6); s('mechanical-latch-heavy', 34.72, 0.6); T.steps(35.1, 35.9, 3.0, 0.3); s('appear-poof', 36.05, 0.35); s('foley-paper-slide', 36.5, 0.4)
s('whoosh-medium-medium', 37.3, 0.45); s('foley-wood-slide', 37.75, 0.4, rate=0.7); s('cinematic-metal-big', 38.24, 0.65, cut=0.45, rel=0.3); s('mechanical-slider-heavy', 38.3, 0.45)
for t in (38.8, 39.35, 39.9): a(thud(0.5, 46), t, 0.85); s('impact-deep-soft', t, 0.45)
a(growl(0.65, 64, 3), 40.22, 0.6); s('props-drip', 40.6, 0.6, rate=0.7); a(growl(0.8, 52, 5), 42.2, 1.1); s('bass-rumble-short', 42.2, 0.5)
a(scatter(['foley-wood-touch', 'foley-wood-slide'], 12, 0.5, 8, 0.45, 0.8, 1.2), 43.35, 0.8); s('whoosh-slow-hard', 43.62, 0.6); a(scatter(['foley-paper-touch', 'foley-fabric-touch'], 18, 0.7, 3, 0.8, 1.5), 43.8, 0.4)
s('real-meow', 44.75, 0.55, cut=1.0, rel=0.25); a(cloth(0.3), 45.5, 0.4); s('real-purr', 46.6, 0.55, cut=1.6, rel=0.4); s('foley-fabric-touch', 46.9, 0.35, rate=1.3); a(drops(5, 0.8, 7), 47.62, 0.45); s('impact-light-soft', 48.6, 0.35); s('foley-wood-touch', 49.1, 0.4)
# C: button, tower, choice
s('whoosh-medium-soft', 49.76, 0.4); s('foley-plastic-touch', 50.42, 0.5); T.steps(53.2, 54.1, 4.2, 0.4); a(wind(11.0, 420), 53.2, 0.5); s('whoosh-slow-soft', 54.25, 0.4)
for t in (55.05, 55.95): s('foley-wood-slide', t, 0.3, rate=0.8)
for i, t in enumerate((56.68, 57.0, 57.32)): s('mechanical-latch-light', t, 0.5, rate=0.8)
s('riser-1s-strong', 57.5, 0.4, cut=1.0); s('swish-medium', 58.99, 0.4); a(cloth(0.35), 59.64, 0.75); s('cinematic-thunder-big', 60.02, 0.7, cut=0.9, rel=0.4); s('whoosh-medium-medium', 61.0, 0.4)
a(bigbell(), 61.72, 1.0); s('riser-1s-soft', 61.75, 0.3, cut=0.8); s('whoosh-fast-hard', 62.82, 0.7); s('faller-1s-soft', 63.0, 0.35, cut=0.55); a(bigbell(1.6), 62.9, 0.45); s('props-splash', 63.55, 0.95, rate=0.8); a(river(1.0), 63.4, 0.35)
s('bass-808-short', 64.34, 0.4); T.steps(64.95, 65.95, 2.4, 0.4); s('whoosh-slow-soft', 67.75, 0.3)
s('impact-heavy-soft', 69.05, 0.6); s('mechanical-lock-heavy', 69.45, 0.7)
a(cloth(0.55), 73.1, 0.9); s('whoosh-medium-hard', 73.05, 0.45); s('appear-burst', 74.45, 0.4); s('cinematic-drum-big', 75.15, 0.55, cut=0.9, rel=0.4); s('celebration-popper', 75.86, 0.35); a(cloth(0.3), 76.0, 0.4); s('swish-soft', 76.7, 0.3); s('writing-eraser', 80.70, 0.4, cut=0.4); s('swish-soft', 81.2, 0.3)
# D: truth, twist
s('foley-fabric-slide', 90.85, 0.45); s('mechanical-slider-light', 91.0, 0.35); a(crowd(3.3, 1, 200, 800, 3), 91.8, 0.6); a(drops(16, 2.0, 5), 93.0, 0.35); s('writing-pencil-write', 94.35, 0.55, cut=0.75); s('whoosh-medium-soft', 95.12, 0.4); a(cloth(0.2), 96.75, 0.5); s('mechanical-latch-light', 97.4, 0.55)
s('foley-paper-touch', 103.15, 0.45); s('impact-medium-soft', 103.55, 0.45); s('celebration-applause-small', 104.45, 0.4, cut=1.3, rel=0.5); s('bass-sub-drop-short', 106.02, 0.55); s('foley-wood-slide', 107.45, 0.6, rate=0.5); a(wind(1.6, 260), 107.4, 0.4)
s('writing-wipe', 108.9, 0.5, rate=0.7); s('writing-wipe', 109.25, 0.45, rate=0.66); s('bass-rumble-medium', 109.75, 0.45, cut=1.3, rel=0.6)
s('foley-wood-slide', 111.05, 0.6, rate=0.45)
for t in (111.35, 111.95, 112.5): a(thud(0.35, 70), t, 0.6); a(step(0.13, 0.7), t, 0.45)
s('foley-fabric-slide', 112.95, 0.5, rate=0.8); s('riser-2s-soft', 113.0, 0.35, cut=0.9); s('swish-soft', 113.95, 0.35); s('swish-soft', 114.95, 0.35); s('bass-808-medium', 115.5, 0.45); s('reverse-whoosh-medium-soft', 120.2, 0.4); s('bass-sub-drop-short', 120.7, 0.45)
s('foley-wood-touch', 123.66, 0.8, rate=0.55); a(thud(0.2, 120), 123.67, 0.4); s('foley-wood-touch', 123.86, 0.45, rate=0.65); T.steps(124.05, 124.95, 2.6, 0.55); s('riser-1s-strong', 124.4, 0.35, cut=0.75); s('mechanical-switch-heavy', 125.45, 0.9); s('cinematic-metal-big', 125.5, 0.4, cut=0.4, rel=0.2)
a(school_alarm(1.75), 125.92, 1.0); a(school_alarm(1.0), 127.7, 0.35); a(crowd(2.2, 1, 160, 700, 4), 126.6, 0.4); s('cinematic-drum-massive', 128.75, 0.75, cut=0.9, rel=0.4); a(scatter(['foley-wood-touch', 'foley-wood-slide'], 26, 0.7, 6, 0.5, 0.9, 1.4), 128.7, 0.6)
s('foley-plastic-touch', 130.3, 0.6, rate=0.7); a(thud(0.2, 90), 130.42, 0.4); s('bass-rumble-short', 130.8, 0.5)
T.save('out/sfx.wav'); print('sfx ok', len(T.log))
