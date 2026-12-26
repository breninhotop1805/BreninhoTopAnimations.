"""EP08 'O muro' — SFX timeline (Roblox library roblox_base/rsfx.py; nothing from the FNAF kit).
STANDARD effects only (his rule after EP07: no synthesized melodies/songs) — whooshes, steps, thuds, pops, page flips,
door, clock, cloth, crunch, bubbling pot, birds/room tone. Each sound marks ONE moment; no repeats in a row.
Max 3 bells: "seguro" (2.9), "entendi" (85.72), "aquele muro" (101.6). Everything low under the voice."""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'roblox_base'))
from rsfx import *
import numpy as np
R = np.random.default_rng(88)
def noise(d): return R.standard_normal(int(d * SR))
def creak(n=1, gap=1.0):
    out = np.zeros(int((n * gap + 0.4) * SR))
    for k in range(n):
        d = 0.35; t = tt(d); fr = 180 + 60 * np.sin(np.pi * t / d); y = bp(noise(d), 300, 1500)[:len(t)] * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * fr * t))) * np.sin(np.pi * t / d); i = int(k * gap * SR); out[i:i + len(y)] += y
    return norm(lp(out, 2000), 0.35)
def heart(n=3, gap=0.55):
    out = np.zeros(int((n * gap + 0.4) * SR))
    for k in range(n):
        for o, a in ((0, 1.0), (0.16, 0.7)):
            d = 0.12; t = tt(d); y = osc(55, d) * np.exp(-t / 0.05) * a; i = int((k * gap + o) * SR); out[i:i + len(y)] += y
    return norm(lp(out, 300), 0.6)
def breath_in(d=0.8): t = tt(d); y = bp(noise(d), 500, 3000)[:len(t)] * np.minimum(1, t / d) ** 1.5; return norm(fade(y, 0.1, 0.08), 0.35)
def sigh(d=0.9): t = tt(d); y = bp(noise(d), 300, 1800)[:len(t)] * np.exp(-t / 0.35) * np.minimum(1, t / 0.08); return norm(fade(y, 0.02, 0.2), 0.3)
def sniff(d=0.25): t = tt(d); y = bp(noise(d), 1200, 5000)[:len(t)] * np.sin(np.pi * t / d) ** 2; return norm(y, 0.3)
def blah(d=1.6, f=180):  # cartoon speech babble
    t = tt(d); f0 = f + 40 * np.sin(2 * np.pi * 3 * t); y = sum(osc(f0 * k, d) / k for k in range(1, 6)) * (0.5 + 0.5 * np.sin(2 * np.pi * 6.5 * t)); return norm(fade(bp(y, 300, 2500), 0.05, 0.2), 0.4)
def murmur(d=2.4):
    t = tt(d); y = sum(bp(noise(d), 250 + 80 * k, 900 + 100 * k)[:len(t)] * (0.5 + 0.5 * np.sin(2 * np.pi * (2 + k * 0.7) * t + k)) for k in range(5)); return norm(fade(y, 0.2, 0.4), 0.4)
def thud(d=0.35, f=70):  # body landing on grass/stone (soft, toy-like)
    t = tt(d); y = osc(f * (1 + 0.6 * np.exp(-t / 0.03)), d) * np.exp(-t / 0.07) + 0.4 * lp(noise(d), 900)[:len(t)] * np.exp(-t / 0.05); return norm(y, 0.6)
def clank(f=1900, d=0.25):  # small metal/ceramic clink
    t = tt(d); y = (osc(f, d) + 0.6 * osc(f * 2.76, d) + 0.3 * osc(f * 5.4, d)) * np.exp(-t / 0.05); return norm(y, 0.4)
def crunch(d=0.32):  # cookie bite
    t = tt(d); y = bp(noise(d), 1500, 7000)[:len(t)] * (np.abs(np.sin(2 * np.pi * 38 * t)) > 0.55) * np.exp(-t / 0.12); return norm(y, 0.45)
def chew(n=4, gap=0.18):
    out = np.zeros(int((n * gap + 0.3) * SR))
    for k in range(n):
        y = lp(bp(noise(0.09), 200, 1400), 1200); y = y[:int(0.09 * SR)] * np.hanning(int(0.09 * SR)); i = int(k * gap * SR); out[i:i + len(y)] += y
    return norm(out, 0.3)
def rustle(d=0.6):  # cloth / napkin
    t = tt(d); y = bp(noise(d), 1500, 6000)[:len(t)] * (0.4 + 0.6 * np.abs(np.sin(2 * np.pi * 9 * t))) * np.sin(np.pi * t / d); return norm(y, 0.3)
def simmer(d=4.0):  # pot bubbling
    out = lp(noise(d), 600)[:int(d * SR)] * 0.15; r = np.random.default_rng(3)
    for k in range(int(d * 7)):
        bd = 0.06; t = tt(bd); b = osc(300 + 500 * r.random(), bd) * np.sin(np.pi * t / bd); i = int(r.random() * (d - 0.1) * SR); out[i:i + len(b)] += 0.5 * b
    return norm(fade(out, 0.3, 0.4), 0.3)
def typing(d=1.8):
    out = np.zeros(int(d * SR)); r = np.random.default_rng(5); t0 = 0.0
    while t0 < d - 0.06:
        c = clank(2600 + 600 * r.random(), 0.04) * 0.5; i = int(t0 * SR); out[i:i + len(c)] += c[:len(out) - i]; t0 += 0.07 + 0.1 * r.random()
    return norm(out, 0.3)
def flap(d=1.4):  # kite fabric flapping in the wind
    t = tt(d); y = bp(noise(d), 400, 3000)[:len(t)] * (0.3 + 0.7 * (np.sin(2 * np.pi * 11 * t + 3 * np.sin(2 * np.pi * 1.3 * t)) > 0.2)); return norm(fade(y, 0.1, 0.2), 0.3)
def woof():  # friendly toy-dog "arf"
    d = 0.22; t = tt(d); f = 420 - 180 * t / d; y = sum(osc(f * k, d) / k for k in (1, 2, 3)) * np.sin(np.pi * t / d) ** 0.6 + 0.3 * bp(noise(d), 600, 2500)[:len(t)] * np.exp(-t / 0.05); return norm(lp(y, 2500), 0.4)
def scrape(d=0.6): return norm(fade(sweep_noise(d, 2500, 800, q=1.5), 0.02, 0.15), 0.4)
def whir(d=1.0): t = tt(d); y = bp(noise(d), 300, 1200)[:len(t)] * (0.6 + 0.4 * np.sin(2 * np.pi * 14 * t)); return norm(fade(y, 0.1, 0.1), 0.25)
D = 119.7; T = Timeline(D); A = T.add
# ---- ambiences (very low): birds outside, room tone inside, simmer in Aurélio's kitchen, evening breeze
for a, b, k in [(0.0, 4.77, 'b'), (8.86, 13.70, 'b'), (16.99, 23.95, 'b'), (28.41, 31.69, 'b'), (33.76, 35.75, 'b'), (36.47, 37.82, 'b'), (41.74, 52.22, 'b'), (52.98, 55.92, 'w'),
                (72.50, 78.19, 'b'), (86.38, 92.49, 'w'), (93.54, 96.49, 'b'), (101.57, 102.61, 'b'), (112.98, 119.7, 'w')]:
    A(birds(b - a, int(a)) if k == 'b' else breeze(b - a), a, 0.03 if k == 'b' else 0.035)
for a, b in [(13.70, 16.99), (23.95, 27.48), (31.69, 33.02), (34.77, 35.75), (37.82, 41.74), (58.44, 59.48), (99.92, 101.57)]: A(room_tone(b - a), a, 0.03)
for a, b in [(6.23, 8.86), (57.10, 58.44), (59.48, 72.50), (78.19, 86.38), (92.49, 93.54), (96.49, 99.92), (102.61, 112.98)]: A(simmer(b - a), a, 0.022)
A(simmer(1.3), 61.94, 0.05)
# ---- opening (strong but clean): whoosh + sneakers, a kid runs and falls, golden rebirth (bell 1)
A(whoosh(0.6), 0.0, 0.16); A(run_steps(3, 0.42, 'stone', 1), 0.15, 0.06, -0.1); A(run_steps(4, 0.17, 'stone', 4), 1.02, 0.07, -0.3); A(thud(0.35, 80), 1.78, 0.12)
A(magic_rise(0.8), 2.0, 0.05); A(pop(420, 1100), 2.82, 0.07); A(chord_bell((784, 988, 1175, 1568)), 2.86, 0.06); A(sparkle(0.6, 1568, 5, seed=1), 3.4, 0.025)
# ---- roof fall, kitchen rebirth, "?"
A(scrape(0.5), 4.95, 0.06); A(whoosh(0.6, False), 5.3, 0.1); A(pop(380, 1000), 6.23, 0.07); A(boing(260, 0.35), 6.7, 0.04); A(blip((660, 990)), 7.98, 0.04)
# ---- the town; fireman + dog; teacher + book; grandpa + bench
A(murmur(2.2), 8.9, 0.03); A(clank(1400, 0.2), 11.25, 0.05); A(whoosh(0.5, False), 11.6, 0.09); A(thud(0.3, 75), 12.15, 0.09)
A(pop(400, 1050), 12.26, 0.06); A(woof(), 12.75, 0.07, 0.2); A(cartoon_laugh(4, 380, 2), 13.0, 0.04); A(woof(), 13.35, 0.05, 0.2)
A(page_flip(0.3, 3), 13.9, 0.06); A(magic_rise(0.6), 13.9, 0.035); A(pop(450, 1150), 14.42, 0.06); A(page_flip(0.3, 5), 15.95, 0.05)
A(pop(400, 1000), 17.49, 0.06); A(whoosh(0.5, True, 0.6), 19.12, 0.08); A(sparkle(0.6, 1318, 5, seed=2), 19.7, 0.025)
A(run_steps(3, 0.3, 'stone', 6), 20.55, 0.05); A(fail(), 21.25, 0.05); A(pop(500, 1300), 21.62, 0.05)
# ---- his place: grandma's sofa, crochet, soap bubbles
A(swish(), 22.47, 0.06); A(creak(2, 1.1), 24.0, 0.04); A(rustle(0.5), 25.3, 0.04)
for k, t_ in enumerate([26.5, 26.9, 27.25]): A(pop(700 + 90 * k, 1500, 0.07), t_, 0.035, -0.4 + 0.4 * k)
# ---- the week: tree fall, sofa, bike crash, sofa again
A(page_flip(0.3, 7), 27.55, 0.07); A(rustle(0.4), 28.42, 0.05); A(whoosh(0.5, False), 28.6, 0.1); A(thud(0.35, 70), 28.95, 0.11); A(boing(200, 0.45), 29.35, 0.04)
A(whoosh(0.4, True, 1.2), 30.5, 0.06); A(pop(420, 1200), 31.0, 0.06); A(plop(0.3), 31.72, 0.06)
A(page_flip(0.3, 9), 33.08, 0.07); A(whir(0.5), 33.76, 0.05); A(clank(900, 0.3), 34.18, 0.06); A(fail(), 34.45, 0.04); A(thud(0.35, 85), 34.55, 0.1)
A(pop(400, 1050), 34.77, 0.05); A(plop(0.3), 34.8, 0.05); A(cartoon_laugh(5, 520, 3), 35.0, 0.04)
# ---- Thursday: crying home, the fight, parents working late, alone
A(page_flip(0.3, 11), 35.8, 0.07); A(run_steps(3, 0.55, 'stone', 12), 36.5, 0.04); A(sniff(), 37.1, 0.06); A(sniff(), 37.5, 0.05)
A(blah(1.2, 220), 37.9, 0.035, -0.2); A(blah(0.9, 160), 38.7, 0.035, 0.3); A(swish(), 39.2, 0.05)
A(typing(1.8), 39.9, 0.05); A(tick(True), 40.9, 0.03); A(tick(False), 41.4, 0.03); A(sigh(0.9), 41.8, 0.06)
# ---- the cookie on the wall
A(whoosh(0.6, True, 0.6), 42.43, 0.07); A(sparkle(0.6, 1568, 5, seed=4), 44.1, 0.03); A(run_steps(3, 0.33, 'stone', 14), 45.55, 0.04); A(rustle(0.7), 46.5, 0.05)
A(clock_fast(1.0, 10), 47.78, 0.03); A(plop(0.3), 49.0, 0.05); A(crunch(), 50.05, 0.07); A(chew(3), 50.35, 0.04); A(magic_rise(0.9), 50.75, 0.03)
# ---- Friday: roof, kite, slip, white
A(page_flip(0.3, 13), 52.28, 0.07); A(step('wood', 1), 53.35, 0.05); A(step('wood', 2), 53.7, 0.05); A(flap(1.4), 53.9, 0.05)
A(scrape(0.4), 55.33, 0.08)
for k in range(4): A(clank(700 + 150 * k, 0.12), 55.5 + k * 0.09, 0.035, -0.3 + 0.2 * k)
A(magic_rise(1.1), 55.95, 0.05); A(heart(2, 0.6), 57.3, 0.05)
# ---- the kitchen
A(swish(), 58.45, 0.05); A(whoosh(0.5, True, 0.7), 59.5, 0.06); A(sniff(), 63.4, 0.05); A(breath_in(0.7), 63.7, 0.05); A(tick(True), 64.8, 0.03); A(tick(False), 65.3, 0.03)
A(whoosh(0.4, True, 1.2), 66.1, 0.05); A(clank(2200, 0.25), 68.55, 0.05); A(sparkle(0.5, 1760, 4, seed=5), 69.15, 0.025)
A(door_open(0.9), 70.62, 0.09, 0.4); A(whoosh(0.5, False, 0.5), 71.55, 0.06)
# ---- Aurélio, the grumpy neighbour (flashbacks)
A(whoosh(0.5, True, 0.6), 72.5, 0.07); A(blip((880, 1320)), 73.75, 0.04); A(fail(), 74.35, 0.04); A(blah(1.0, 130), 75.15, 0.04)
A(whoosh(0.7), 76.25, 0.07); A(boing(240, 0.35), 77.2, 0.04); A(boing(300, 0.3), 77.45, 0.03); A(run_steps(3, 0.36, 'stone', 18), 77.4, 0.04)
# ---- he stands still, spoon, plate, three cookies
A(tick(True), 78.4, 0.03); A(tick(False), 78.9, 0.03); A(clank(600, 0.15), 79.65, 0.04); A(clank(600, 0.15), 79.95, 0.035)
A(clank(1700, 0.3), 82.2, 0.05)
for k, t_ in enumerate([83.06, 83.41, 83.76]): A(pop(440 + 120 * k, 1000 + 200 * k, 0.08), t_, 0.05)
A(scrape(0.5), 84.35, 0.04); A(chord_bell((659, 784, 988, 1319)), 85.74, 0.05); A(magic_rise(0.6), 85.72, 0.03)
# ---- the realization (flashbacks)
A(run_steps(5, 0.5, 'stone', 22), 86.5, 0.035); A(rustle(0.6), 89.8, 0.04); A(plop(0.25), 90.3, 0.04); A(door_open(0.8), 91.4, 0.05, -0.3); A(swish(), 91.55, 0.05)
A(rustle(0.8), 92.6, 0.04); A(run_steps(3, 0.42, 'stone', 26), 93.6, 0.04); A(blip((660, 880)), 93.85, 0.035)
A(crunch(), 94.95, 0.05); A(chew(3), 95.25, 0.035); A(pop(500, 1300), 95.27, 0.04); A(heart(3, 0.5), 96.5, 0.06); A(sparkle(0.8, 1318, 6, seed=6), 98.0, 0.02)
A(whoosh(0.7, False, 0.6), 99.95, 0.06); A(chord_bell((784, 988, 1175, 1568)), 101.6, 0.055); A(sparkle(0.6, 1568, 5, seed=7), 102.0, 0.02)
# ---- thank you
A(thud(0.2, 120), 102.95, 0.04); A(breath_in(0.7), 104.0, 0.06); A(creak(1), 104.9, 0.04); A(sparkle(0.5, 1318, 4, seed=8), 107.35, 0.02)
A(run_steps(3, 0.38, 'wood', 30), 108.6, 0.04)
for k in range(4): A(clank(1100 + 80 * k, 0.1), 109.9 + k * 0.32, 0.025)
A(sniff(), 111.6, 0.05); A(sniff(), 112.3, 0.045)
# ---- the end: the town, the wall, next door
A(whoosh(0.6), 113.0, 0.07); A(rustle(0.5), 114.3, 0.04); A(pop(520, 1250), 116.0, 0.035); A(swish(), 117.12, 0.05); A(whoosh(0.5, True, 0.8), 117.85, 0.06); A(pop(420, 1100), 119.0, 0.04)
T.L *= 1.7; T.R *= 1.7
print('peak', T.save('out/sfx.wav'))
