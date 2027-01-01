"""EP35 cloud: effects. Each sound marks ONE moment; character lines are silent."""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'roblox_base'))
from rsfx2 import *
Q = [(16.02, 17.38), (30.95, 32.50), (37.47, 38.83), (61.49, 67.14), (67.64, 68.52), (70.31, 71.78), (80.36, 82.80), (97.02, 99.45), (117.26, 118.40), (125.54, 126.14)]
T = Track(129.83, Q); s = T.s; a = T.add
WS = ['whoosh-fast-soft', 'swish-soft', 'whoosh-medium-soft', 'swipe-medium-soft', 'swish-medium', 'whoosh-slow-soft']
# A
a(rain(4.3), 0, 0.75); s('real-thunder-2', 0.05, 0.5, cut=2.2, rel=0.9); T.steps(0.05, 2.4, 5, 0.35); s('whoosh-medium-medium', 1.25, 0.6); s('whoosh-fast-soft', 2.16, 0.5)
s('mechanical-latch-heavy', 3.47, 0.6); a(rain(2.4), 3.5, 0.5); s('props-splash', 4.0, 0.45); s('transform-inflate', 5.55, 0.4); s('appear-poof', 6.15, 0.45); s('riser-1s-soft', 8.5, 0.35, cut=1.0); s('appear-materialise', 8.72, 0.3)
a(scatter(['foley-wood-touch', 'foley-glass-touch', 'foley-plastic-touch'], 60, 0.85, 3, 0.9, 1.8), 10.0, 0.75); s('impact-light-firm', 10.17, 0.5)
s('foley-paper-touch', 11.0, 0.4); s('swish-soft', 12.08, 0.4); s('real-thunder-1', 12.72, 1.0, cut=2.6, rel=1.0); s('cinematic-thunder-big', 13.44, 0.75, cut=1.5, rel=0.6); a(fire(1.4), 14.05, 0.8)
s('whoosh-slow-soft', 17.42, 0.4); s('appear-poof', 17.7, 0.4); a(drops(9, 1.3, 4), 19.3, 0.4)
# B
s('whoosh-medium-soft', 21.26, 0.45); a(wind(4.6, 380), 21.3, 0.55); s('foley-wood-slide', 23.4, 0.5, rate=0.7); s('foley-wood-touch', 25.04, 0.55, rate=0.7); s('impact-medium-soft', 25.72, 0.5); s('props-splash', 26.5, 0.4, rate=1.2); s('foley-glass-touch', 27.62, 0.5, rate=0.8); s('foley-wood-slide', 28.02, 0.4); s('mechanical-ratchet-light', 28.62, 0.45); a(cloth(0.3), 29.7, 0.6)
s('riser-1s-soft', 32.6, 0.4, cut=0.8); a(rain(8.1, 0.5), 32.72, 0.95); s('props-splash', 32.78, 0.7); T.steps(33.6, 34.7, 5.4, 0.35);  s('props-splash', 34.78, 0.55, rate=1.1); s('foley-glass-touch', 35.40, 0.45, rate=0.55); s('props-splash', 36.0, 0.5, rate=0.8); s('real-pour', 34.8, 0.4, cut=1.7, rel=0.4); s('whoosh-slow-medium', 39.0, 0.5); s('appear-burst', 39.6, 0.3)
s('faller-1s-soft', 40.15, 0.35); a(wind(2.4, 520), 40.7, 0.5); s('mechanical-slider-light', 42.0, 0.55); s('mechanical-latch-light', 42.35, 0.5)
# C
a(cloth(0.35), 43.55, 0.6); s('props-drip', 44.44, 0.9); s('foley-fabric-slide', 45.2, 0.4); a(cloth(0.22), 46.0, 0.6); a(cloth(0.22), 46.3, 0.6); s('boom-hit-soft', 46.70, 0.5); T.steps(47.45, 48.1, 5, 0.4); s('foley-wood-touch', 48.1, 0.45); T.steps(48.44, 51.6, 4.4, 0.5)
for t in (48.7, 49.3, 49.95, 50.7, 51.4): s('foley-glass-touch', t, 0.3, rate=0.6)
for t, g in ((52.28, .7), (52.62, .8), (52.95, .7), (53.2, .9)): s('foley-glass-touch', t, g * 0.8, rate=0.45); a(thud(0.25, 90), t, g * 0.35)
s('whoosh-medium-soft', 53.47, 0.4); a(rain(1.6), 53.5, 0.3); s('faller-2s-soft', 55.3, 0.3); a(drops(6, 1.6, 7), 55.9, 0.4)
a(wind(2.4, 600, 0.6), 57.6, 0.65); s('foley-fabric-touch', 57.9, 0.4); s('foley-wood-touch', 58.4, 0.5, rate=0.6); a(scatter(['foley-wood-touch', 'impact-light-soft'], 9, 0.5, 6, 0.5, 0.9, 1.6), 59.22, 0.65)
for t in (59.95, 60.35, 60.75, 61.15): s('props-drip', t, 0.5, rate=1.2)
s('whoosh-fast-hard', 67.2, 0.6); a(thud(), 67.52, 0.7); a(wind(1.8, 480), 68.55, 0.55); s('whoosh-medium-soft', 69.0, 0.4)
s('foley-glass-touch', 72.1, 0.35, rate=0.7); s('appear-poof', 72.9, 0.4); s('swish-soft', 73.5, 0.4); s('bass-rumble-short', 74.3, 0.6); s('boom-hit-medium', 74.42, 0.5); s('cinematic-thunder-big', 76.45, 0.55, cut=0.7, rel=0.4); T.steps(77.0, 78.6, 3.6, 0.35); s('swish-medium', 79.0, 0.35)
# D
s('cinematic-thunder-massive', 82.86, 1.1, cut=2.4, rel=1.0); s('real-thunder-1', 81.72 + 1.1, 0.9, cut=4, rel=1.8); s('cinematic-slam-big', 83.42, 0.8, cut=1.3, rel=0.5); a(scatter(['foley-glass-touch', 'foley-glass-slide'], 46, 0.75, 9, 0.8, 2.0, 2.2, 0.24), 83.42, 0.95)
for i, t in enumerate((84.4, 84.66, 84.93, 85.2, 85.46)): a(thud(0.3, 66 + 9 * (i % 3)), t, 0.65, 0.3 * (-1) ** i); s('foley-wood-touch', t + 0.05, 0.4, rate=0.55 + 0.07 * i)
a(fire(1.6), 85.68, 0.9); s('whoosh-fast-medium', 85.72, 0.45); T.steps(85.8, 87.2, 4.6, 0.4)
a(cloth(0.4), 87.32, 0.5); s('faller-1s-soft', 88.4, 0.3); a(wind(5.4, 340), 88.2, 0.55); s('foley-plastic-slide', 90.3, 0.3); s('transform-grow', 91.95, 0.5); s('bass-rumble-long', 92.0, 0.6, cut=3.6, rel=0.8); s('riser-4s-soft', 92.0, 0.35, cut=3.7); s('real-thunder-2', 94.2, 0.7, cut=2.6, rel=1.0); T.steps(95.75, 96.9, 5, 0.45)
s('props-drip', 100.42, 0.8); s('real-thunder-1', 102.0, 1.0, cut=4.5, rel=1.5); s('cinematic-drum-big', 103.0, 0.6, cut=1.2, rel=0.5); a(rain(6.6, 0.8), 103.0, 1.15)
a(drops(26, 1.1, 11), 104.5, 0.45); a(river(1.4, True), 105.5, 0.9); s('real-river', 106.0, 0.6, cut=3.0, rel=0.9); s('props-splash', 106.2, 0.6, rate=0.7); a(river(2.2), 106.9, 0.3)
for i in range(7): s('props-splash', 106.95 + i * 0.263, 0.3 + 0.1 * (i % 2), 0.4 * (-1) ** i, rate=0.9 + 0.1 * (i % 3), cut=0.4)
s('celebration-applause-big', 106.95, 0.4, cut=2.2, rel=0.8); s('props-splash', 108.1, 0.7, rate=0.75); s('whoosh-slow-medium', 109.92, 0.55); s('swish-soft', 111.3, 0.35); s('whoosh-medium-soft', 112.36, 0.45); a(wind(3, 300), 112.4, 0.3); T.steps(113.3, 115.4, 2.4, 0.4)
s('foley-paper-touch', 116.6, 0.35); s('foley-paper-slide', 118.45, 0.35); s('faller-2s-soft', 119.95, 0.3); s('foley-fabric-touch', 121.22, 0.6); s('foley-glass-touch', 121.24, 0.3, rate=1.3)
s('swish-soft', 122.05, 0.3); s('swish-soft', 124.0, 0.35); s('whoosh-slow-soft', 126.5, 0.4); s('swish-hard', 129.10, 0.6); a(smack(), 129.15, 1.1); s('props-splash', 129.17, 0.5, rate=1.3)
T.save('out/sfx.wav'); print('sfx ok', len(T.log))
