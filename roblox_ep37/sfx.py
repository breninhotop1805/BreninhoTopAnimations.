"""EP37 the Counter: effects. Each sound marks ONE moment; character lines are silent."""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'roblox_base'))
from rsfx2 import *
Q = [(48.55, 50.80), (86.95, 88.92), (115.6, 118.95)]
D = 118.95; T = Track(D, Q); s = T.s; a = T.add
def crowd(d, k=1.0, lo=180, hi=900, seed=0):  # low mass of people (no voices, no words)
    t = tt(d); r = np.random.default_rng(40 + seed); x = np.zeros(len(t))
    for i in range(14):
        f = r.uniform(lo, hi); m = 0.5 + 0.5 * np.sin(2 * np.pi * r.uniform(1.4, 4.2) * t + r.uniform(0, 6)); x += bp(r.standard_normal(len(t)), f * 0.85, f * 1.15) * m ** 2 * (300 / f) ** 0.5
    return level(fade(x, 0.25, 0.4), 0.12 * k)
def china(d=0.5, n=14, seed=1, lo=0.45, hi=0.8):  # porcelain: low ceramic knocks and shards, no ringing
    return scatter(['foley-glass-touch', 'foley-wood-touch', 'impact-light-soft'], n, d, seed, lo, hi, 1.6, 0.17)
def horn(d, f=150, seed=3):  # old public horn: hum + crackle, dark
    t = tt(d); r = np.random.default_rng(seed); x = np.tanh(3 * np.sin(2 * np.pi * f * t + 1.2 * np.sin(2 * np.pi * 7 * t))) * 0.35 + bp(r.standard_normal(len(t)), 500, 2200) * (0.4 + 0.6 * (r.standard_normal(len(t)) > 2.2)) ; return level(fade(bp(x, 200, 2400), 0.05, 0.12), 0.16)
def foot(t, g=1.0, p=0):  # giant porcelain step
    a(thud(0.5, 50), t, 0.8 * g, p); s('impact-deep-soft', t, 0.4 * g); a(china(0.18, 4, int(t * 10)), t + 0.02, 0.35 * g, p)
# A
s('cinematic-drum-big', 0.02, 0.55, cut=0.8, rel=0.4); T.steps(0.05, 0.7, 5.0, 0.4); a(crowd(1.6, 1.2, seed=1), 0.05, 0.6); foot(0.3, 0.8); foot(0.62, 0.8); s('whoosh-fast-medium', 0.72, 0.5); s('faller-1s-soft', 0.75, 0.3, cut=0.8)
s('foley-wood-touch', 2.12, 0.8, rate=0.6); a(cloth(0.3), 1.85, 0.6); s('foley-fabric-touch', 3.05, 0.5); foot(3.7, 0.9); s('whoosh-slow-medium', 3.75, 0.45); s('appear-dissolve', 4.55, 0.6, cut=0.7, rel=0.3); a(china(0.6, 20, 2), 4.58, 0.8); s('reverse-whoosh-medium-soft', 4.55, 0.4, cut=0.55)
s('whoosh-medium-medium', 5.16, 0.5); a(horn(0.6), 5.6, 0.75)
for i, t in enumerate((6.3, 6.42, 6.54, 6.66)): s('mechanical-switch-light', t, 0.45, rate=0.8 + 0.04 * i)
s('mechanical-switch-heavy', 6.76, 0.7); s('foley-glass-slide', 7.75, 0.35, rate=0.6); s('cinematic-metal-big', 8.13, 0.5, cut=0.3, rel=0.12); foot(8.75, 1.4); s('bass-rumble-short', 8.8, 0.4); s('bass-sub-drop-short', 9.32, 0.55); foot(9.62, 0.7)
s('whoosh-slow-soft', 10.2, 0.35); a(china(0.4, 5, 5), 10.9, 0.45); foot(12.4, 0.9); foot(13.0, 0.9, 0.2); a(china(0.5, 6, 6), 13.45, 0.5); s('foley-glass-slide', 14.1, 0.5, rate=0.5); s('riser-1s-soft', 14.1, 0.3, cut=0.9)
s('cinematic-slam-big', 15.08, 0.6, cut=0.6, rel=0.3); a(china(0.3, 10, 8), 15.38, 0.7); a(wind(1.8, 330), 15.95, 0.6); s('foley-paper-slide', 16.3, 0.35)
s('cinematic-metal-big', 17.5, 0.35, cut=0.35, rel=0.15); s('foley-fabric-touch', 17.75, 0.4); s('foley-wood-slide', 18.6, 0.55, rate=0.6); s('foley-wood-touch', 19.0, 0.4, rate=0.5); T.steps(20.3, 21.35, 4.8, 0.4); s('whoosh-medium-soft', 20.3, 0.35); a(cloth(0.2), 21.6, 0.6); s('impact-light-soft', 21.72, 0.45)
s('foley-wood-touch', 22.3, 0.6, rate=0.6); s('foley-wood-touch', 22.62, 0.55, rate=0.7); s('foley-wood-touch', 22.95, 0.5, rate=0.65); s('writing-chalk-write', 23.4, 0.45, cut=0.7); foot(24.8, 1.0); s('impact-heavy-firm', 24.85, 0.5); a(scatter(['foley-wood-touch'], 8, 0.4, 3, 0.5, 0.8), 24.9, 0.6)
T.steps(25.95, 27.4, 5.0, 0.4)
for t in (26.1, 26.5, 26.9, 27.3): foot(t, 0.7)
s('swish-hard', 26.95, 0.5); a(cloth(0.3), 27.95, 0.7); s('impact-medium-soft', 28.0, 0.5); s('whoosh-slow-soft', 28.95, 0.4); a(china(0.6, 6, 11), 29.1, 0.45)
s('appear-dissolve', 30.44, 0.5, cut=0.6, rel=0.3); a(china(0.5, 16, 12), 30.46, 0.65); s('foley-paper-touch', 30.6, 0.4); s('foley-wood-slide', 31.05, 0.4, rate=0.5); s('appear-dissolve', 31.4, 0.5, rate=0.9, cut=0.6, rel=0.3); a(china(0.5, 16, 13), 31.42, 0.65)
a(cloth(0.3), 32.2, 0.6); a(wind(3.4, 280), 32.8, 0.7); s('foley-paper-slide', 33.2, 0.35, rate=0.8)
# B
s('swish-soft', 35.85, 0.35); s('writing-chalk-draw', 37.25, 0.7, cut=0.7); s('swipe-fast-soft', 38.36, 0.4); s('swipe-fast-soft', 39.0, 0.4, rate=1.1); s('swipe-fast-soft', 39.56, 0.4, rate=0.9); s('impact-deep-firm', 40.24, 0.5); s('writing-chalk-draw', 40.9, 0.6, cut=1.1); s('props-drip', 42.9, 0.35, rate=0.8); s('props-drip', 43.3, 0.3, rate=0.9)
foot(43.75, 0.7); a(china(0.4, 5, 14), 44.4, 0.4); s('foley-wood-slide', 45.8, 0.35, rate=0.7); a(horn(0.8, 140, 5), 46.8, 0.9); s('riser-1s-soft', 47.5, 0.3, cut=0.9)
s('boom-hit-strong', 50.84, 0.8, cut=1.0, rel=0.5); a(thud(0.6, 46), 50.84, 0.9); a(scatter(['foley-wood-touch', 'impact-medium-soft', 'foley-glass-touch'], 34, 1.0, 9, 0.4, 0.9, 1.5), 50.88, 0.9); s('bass-rumble-medium', 51.0, 0.4, cut=1.1, rel=0.5)
foot(52.5, 0.9); foot(53.3, 0.9); a(wind(1.8, 260), 52.2, 0.4); s('foley-glass-slide', 54.4, 0.45, rate=0.45); a(china(0.8, 7, 16), 54.9, 0.4); s('bass-808-medium', 55.75, 0.4); a(china(0.2, 3, 17), 57.05, 0.6); s('mechanical-ratchet-light', 57.1, 0.4, rate=0.7); s('bass-sub-drop-short', 57.8, 0.4)
T.steps(58.75, 59.4, 5.0, 0.45); s('impact-medium-firm', 59.46, 0.6); s('whoosh-fast-hard', 59.5, 0.6); s('faller-1s-soft', 59.7, 0.35, cut=0.7); s('appear-dissolve', 60.77, 0.55, cut=0.7, rel=0.3); a(china(0.6, 20, 18), 60.8, 0.7); a(china(0.6, 9, 19), 61.95, 0.4)
s('impact-medium-soft', 62.5, 0.5); a(wind(1.0, 380), 62.5, 0.5)
# C
T.steps(63.6, 66.7, 5.0, 0.42); s('whoosh-medium-medium', 63.6, 0.4)
for i, t in enumerate((64.5, 65.1, 65.75, 66.35)): s('impact-heavy-hard', t, 0.55 - 0.05 * i); a(scatter(['foley-wood-touch', 'impact-light-soft'], 16, 0.6, 20 + i, 0.4, 0.8, 1.4), t, 0.6)
s('bass-rumble-medium', 64.5, 0.45, cut=2.1, rel=0.4); s('reverse-whoosh-medium-soft', 66.3, 0.4, cut=0.5); T.steps(66.85, 67.8, 4.6, 0.3); a(cloth(0.2), 68.2, 0.4); T.steps(68.9, 69.25, 4.8, 0.35); s('impact-light-firm', 69.25, 0.6); T.steps(69.75, 70.6, 4.8, 0.4); s('impact-light-firm', 70.66, 0.55, rate=0.9); s('celebration-applause-small', 70.7, 0.45, cut=1.1, rel=0.4)
s('swish-soft', 72.1, 0.35); s('swish-soft', 72.65, 0.3, rate=0.9); foot(73.2, 0.7); foot(73.75, 0.7); s('whoosh-medium-soft', 74.05, 0.4)
for t in (74.2, 74.48, 74.8, 75.1, 75.4): a(china(0.12, 3, int(t * 10)), t, 0.6); s('impact-light-soft', t, 0.35, rate=0.7)
s('whoosh-medium-medium', 74.7, 0.4)
# D
T.steps(76.0, 76.7, 4.4, 0.4); a(wind(1.8, 300), 76.0, 0.55); s('bass-808-short', 77.4, 0.4)
for i, t in enumerate((77.78, 78.05, 78.32, 78.6)): foot(t, 0.6 + 0.2 * i)
s('whoosh-slow-hard', 78.85, 0.55); s('foley-fabric-slide', 79.7, 0.8, rate=0.7); s('whoosh-medium-hard', 79.72, 0.55); s('impact-heavy-soft', 80.3, 0.55); s('bass-sub-drop-short', 82.1, 0.4); a(china(0.4, 5, 41), 82.5, 0.4); s('swish-medium', 83.4, 0.3)
s('whoosh-fast-medium', 85.05, 0.55); s('impact-heavy-hard', 85.74, 0.8); a(smack(0.2), 85.74, 0.8); a(china(0.4, 10, 42), 85.76, 0.6)
s('cinematic-drum-massive', 88.94, 0.5, cut=0.7, rel=0.4); a(china(2.0, 34, 43), 89.8, 0.8); s('foley-glass-slide', 90.0, 0.5, rate=0.45); s('riser-2s-soft', 90.1, 0.4, cut=1.85)
s('boom-hit-medium', 92.05, 0.5, cut=0.8, rel=0.4); s('whoosh-medium-medium', 92.5, 0.45); s('impact-medium-soft', 93.2, 0.5); s('whoosh-medium-soft', 94.32, 0.45); s('impact-light-soft', 94.92, 0.45)
a(crowd(2.7, 1.3, 200, 900, 5), 95.5, 0.85); T.steps(95.6, 98.0, 7.0, 0.35); s('whoosh-slow-medium', 96.85, 0.45); s('celebration-applause-big', 97.0, 0.4, cut=1.3, rel=0.4)
T.steps(98.4, 99.35, 2.2, 0.4); a(cloth(0.35), 100.6, 0.85); s('foley-fabric-touch', 100.75, 0.5, rate=0.8)
s('celebration-popper', 102.0, 0.35); s('celebration-applause-big', 101.95, 0.4, cut=1.4, rel=0.3)
for i in range(4): s('cinematic-drum-big', 102.0 + i * 0.36, 0.28, cut=0.25, rel=0.1)
a(horn(1.1, 130, 7), 103.42, 0.95); s('digital-power-down', 103.9, 0.35, cut=0.9); a(crowd(0.9, 0.8, 160, 500, 8), 104.75, 0.4); foot(105.95, 0.7); s('impact-heavy-soft', 107.36, 0.6); a(thud(0.5, 48), 107.36, 0.7); a(china(0.5, 12, 45), 107.38, 0.6)
s('mechanical-latch-heavy', 109.1, 0.45, rate=0.7); a(china(0.8, 10, 46), 109.15, 0.45); s('whoosh-slow-soft', 110.4, 0.35); a(china(0.2, 3, 47), 111.4, 0.45); s('foley-glass-touch', 112.55, 0.5, rate=0.55); a(china(0.3, 4, 48), 113.0, 0.35); a(wind(2.0, 240), 113.6, 0.45); s('props-drip', 114.7, 0.3, rate=0.7)
T.save('out/sfx.wav'); print('sfx ok', len(T.log))
