"""EP16 "Gravidade" — SFX timeline (rsfx only). Each sound marks ONE moment. Bells: 29.3 (relógio), 60.9 (igreja), 125.9 (sorriso)."""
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
def roar(d=1.2):  # monster thunder voice: low growl + crack
    t = tt(d); f = 70 + 25 * np.sin(2 * np.pi * 5 * t); y = sum(osc(f * k, d) / k for k in (1, 2, 3, 4)) * (0.6 + 0.4 * np.abs(np.sin(2 * np.pi * 9 * t))) + 0.6 * lp(noise(d), 1200)[:len(t)]; y *= np.minimum(1, t / 0.08) * np.exp(-t / 0.7); return norm(lp(y, 1800), 0.7)
def crack(d=0.9):  # distant thunder crack
    t = tt(d); y = lp(noise(d), 900)[:len(t)] * np.exp(-t / 0.25) + 0.4 * lp(noise(d), 200)[:len(t)] * np.exp(-t / 0.5); return norm(y, 0.6)
def rumble(d=0.9):  # hungry tummy
    t = tt(d); f = 90 + 40 * np.sin(2 * np.pi * 2.3 * t); y = osc(f, d) * (0.5 + 0.5 * np.sin(2 * np.pi * 7 * t)) * np.sin(np.pi * t / d); return norm(lp(y, 400), 0.5)
def click(f=2400): return clank(f, 0.05)
def rip(d=0.5): t = tt(d); y = bp(noise(d), 1500, 7000)[:len(t)] * (0.5 + 0.5 * (np.sin(2 * np.pi * 60 * t) > 0)) * np.minimum(1, t / 0.02) * np.exp(-t / 0.3); return norm(y, 0.5)
def bang(d=0.5): t = tt(d); y = osc(60, d) * np.exp(-t / 0.08) + 0.6 * lp(noise(d), 1500)[:len(t)] * np.exp(-t / 0.06); return norm(y, 0.7)
def coins(n=8, gap=0.11):
    out = np.zeros(int((n * gap + 0.4) * SR)); r = np.random.default_rng(7)
    for k in range(n): c = clank(2400 + 900 * r.random(), 0.2); i = int(k * gap * SR); out[i:i + len(c)] += c
    return norm(out, 0.4)
def fanwhir(d=2.0): t = tt(d); y = bp(noise(d), 200, 800)[:len(t)] * (0.6 + 0.4 * np.sin(2 * np.pi * 11 * t)); return norm(fade(y, 0.4, 0.3), 0.3)
def crickets(d=4.0):
    t = tt(d); y = osc(4200, d) * (np.sin(2 * np.pi * 30 * t) > 0.6) * (np.sin(2 * np.pi * 0.9 * t) > 0); return norm(fade(bp(y, 3500, 5000), 0.4, 0.5), 0.25)
def slurp(d=0.8): t = tt(d); y = sweep_noise(d, 2000, 400, q=2.0) * (0.6 + 0.4 * np.sin(2 * np.pi * 14 * t)); return norm(fade(y, 0.05, 0.2), 0.4)
def tick_fast(d=1.6, rate=9):
    out = np.zeros(int(d * SR)); k = 0
    while k / rate < d - 0.05: c = clank(3200 if k % 2 else 2600, 0.03); i = int(k / rate * SR); out[i:i + len(c)] += c; k += 1
    return norm(out, 0.3)

def flutter(d=1.0, rate=11, lo=900, hi=5000, seed=0):  # paper wings: soft papery flaps
    r = np.random.default_rng(seed); t = tt(d); env = np.clip(np.sin(2 * np.pi * rate * t + r.random() * 6), 0, 1) ** 2
    y = bp(noise(d), lo, hi)[:len(t)] * (0.25 + 0.75 * env); return norm(fade(y, 0.08, 0.15), 0.35)
def flock(d=2.0, n=6, seed=0):  # many paper birds: several flutters at different rates, stereo spread
    L = np.zeros(int(d * SR)); Rr = np.zeros(int(d * SR))
    for k in range(n):
        f = flutter(d, 8 + 2.3 * k, 800 + 150 * k, 4500 + 300 * k, seed + k); p = (k / max(1, n - 1)) * 2 - 1; L += f * (1 - p) / 2; Rr += f * (1 + p) / 2
    return (norm(L, 0.4), norm(Rr, 0.4))
def crinkle(d=0.5, seed=1):  # paper folding
    r = np.random.default_rng(seed); out = np.zeros(int(d * SR))
    for k in range(int(d * 40)): c = bp(noise(0.02), 2000, 8000)[:int(0.02 * SR)] * np.hanning(int(0.02 * SR)) * r.random(); i = int(r.random() * (d - 0.03) * SR); out[i:i + len(c)] += c
    return norm(out, 0.35)
def rattle(d=0.5, rate=22):  # padlock + locker door rattling
    out = np.zeros(int(d * SR)); k = 0
    while k / rate < d - 0.05: c = clank(1300 + 300 * (k % 3), 0.05); i = int(k / rate * SR); out[i:i + len(c)] += c * (0.5 + 0.5 * (k % 2)); k += 1
    return norm(out, 0.35)
def whistle(d=0.7):  # short two-note human whistle "fiu-fiuu" (an effect, not a tune)
    t = tt(d); f = np.where(t < 0.25, 1800 + 600 * t / 0.25, 1500 + 900 * np.minimum(1, (t - 0.32) / 0.3)); env = (np.sin(np.pi * np.clip(t / 0.25, 0, 1)) * (t < 0.25) + np.sin(np.pi * np.clip((t - 0.32) / 0.38, 0, 1)) * (t >= 0.32))
    y = osc(f, d) * env + 0.08 * bp(noise(d), 1500, 4000)[:len(t)] * env; return norm(fade(y, 0.01, 0.05), 0.4)
def crumbs(d=0.6, seed=4):  # tiny bits pattering on the ground
    r = np.random.default_rng(seed); out = np.zeros(int(d * SR))
    for k in range(18): c = clank(3000 + 2000 * r.random(), 0.02) * r.random(); i = int((0.1 + 0.8 * r.random() ** 0.7) * (d - 0.05) * SR); out[i:i + len(c)] += c
    return norm(out, 0.25)
def glitch(d=0.28, seed=0):  # digital NPC tag flicker: short stepped bit-noise
    r = np.random.default_rng(seed); t = tt(d); f = np.repeat(r.choice([300, 600, 1200, 2400], int(d * 40) + 1), int(SR / 40) + 1)[:len(t)]
    y = np.sign(osc(f, d)) * (r.random(len(t)) > 0.3) * np.exp(-t / (d * 0.6)); return norm(lp(y, 5000), 0.3)
def heartbreak(d=0.6):  # glassy crack + two halves dropping
    t = tt(d); y = bp(noise(d), 2500, 9000)[:len(t)] * np.exp(-t / 0.04) + 0.5 * (osc(1700, d) + osc(2600, d)) * np.exp(-t / 0.12); return norm(y, 0.5)
def splash(d=1.0): t = tt(d); y = lp(noise(d), 3000)[:len(t)] * np.minimum(1, t / 0.01) * np.exp(-t / 0.25) + 0.4 * bp(noise(d), 600, 2500)[:len(t)] * np.exp(-t / 0.5); return norm(y, 0.6)
def snapwood(d=0.4): t = tt(d); y = bp(noise(d), 800, 5000)[:len(t)] * np.exp(-t / 0.03) + 0.6 * osc(140, d) * np.exp(-t / 0.08); return norm(y, 0.6)
def gears(d=3.0): t = tt(d); y = tick_fast(d, 5) + 0.6 * norm(bp(noise(d), 80, 300)[:len(t)] * (0.6 + 0.4 * np.sin(2 * np.pi * 1.5 * t)), 0.3); return norm(fade(y, 0.2, 0.3), 0.35)
def shock(d=1.6):  # deep soft whoomp + air (shockwave)
    t = tt(d); y = osc(55 * (1 + np.exp(-t / 0.1)), d) * np.exp(-t / 0.35) + 0.5 * sweep_noise(d, 2000, 300, q=0.8)[:len(t)] * np.exp(-t / 0.5); return norm(fade(y, 0.005, 0.3), 0.6)
def chime7(n=7, gap=0.42):  # tower clock striking (soft, short)
    out = np.zeros(int((n * gap + 1.2) * SR))
    for k in range(n): c = celesta(523, 1.1); i = int(k * gap * SR); out[i:i + len(c)] += c
    return norm(lp(out, 3000), 0.5)
def water(d=1.4): t = tt(d); y = bp(noise(d), 1500, 7000)[:len(t)] * (0.7 + 0.3 * np.sin(2 * np.pi * 23 * t)); return norm(fade(y, 0.08, 0.25), 0.3)
def zip_(d=0.3): t = tt(d); y = bp(noise(d), 2000, 6000)[:len(t)] * (np.sin(2 * np.pi * 70 * t) > 0); return norm(fade(y, 0.01, 0.05), 0.3)
def chalk(d=0.8, seed=0):  # chalk on blackboard: short scratchy strokes
    r = np.random.default_rng(seed); out = np.zeros(int(d * SR)); t0 = 0.0
    while t0 < d - 0.1:
        sd = 0.06 + 0.08 * r.random(); t = tt(sd); y = bp(noise(sd), 2500, 7000)[:len(t)] * (0.6 + 0.4 * np.sin(2 * np.pi * 90 * t)) * np.sin(np.pi * t / sd); i = int(t0 * SR); out[i:i + len(y)] += y[:len(out) - i]; t0 += sd + 0.03 + 0.05 * r.random()
    return norm(out, 0.3)
def alarm_bell(d=1.6):  # school fire alarm, softened
    t = tt(d); y = (osc(950, d) + 0.5 * osc(1900, d)) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 18 * t))) * (np.sin(2 * np.pi * 1.6 * t) > -0.2); return norm(fade(lp(y, 3000), 0.02, 0.2), 0.35)
def glass(d=0.9):
    t = tt(d); r = np.random.default_rng(9); y = bp(noise(d), 2500, 9000)[:len(t)] * np.exp(-t / 0.08)
    for k in range(14): c = clank(2500 + 4000 * r.random(), 0.25) * r.random(); i = int((0.05 + 0.7 * r.random()) * d * SR); y[i:i + len(c)] += 0.6 * c[:len(y) - i]
    return norm(y, 0.5)
def gold_whoosh(d=1.0): return norm(whoosh(d, True, 0.8) + 0.4 * np.pad(sparkle(d * 0.8, 1760, 5, seed=4), (0, int(d * SR) - int(d * 0.8 * SR)))[:int(d * SR)], 0.6)
def siren(d=2.6):  # soft town siren: slow wail, muffled
    t = tt(d); f = 520 + 260 * (0.5 - 0.5 * np.cos(2 * np.pi * t / 1.3)); y = osc(f, d) + 0.35 * osc(2 * f, d); return norm(fade(lp(y, 1800), 0.25, 0.5), 0.4)
def squeak(f0=900, d=0.18):  # balloon rubber squeak
    t = tt(d); f = f0 * (1 + 0.25 * np.sin(2 * np.pi * 9 * t)); y = osc(f, d) * np.sin(np.pi * t / d) * (0.6 + 0.4 * (np.sin(2 * np.pi * 45 * t) > 0)); return norm(lp(y, 3000), 0.35)
def wind(d=4.0): t = tt(d); y = sweep_noise(d, 250, 700, q=0.5); return norm(fade(y * (0.6 + 0.4 * np.sin(2 * np.pi * 0.23 * t[:len(y)])), 0.6, 0.8), 0.5)
def cheer(d=2.0, seed=4):  # small crowd cheering (stereo-ish via two laughs + murmur)
    return norm(murmur(d) + 0.8 * np.pad(cartoon_laugh(4, 600, seed), (0, max(0, int(d * SR) - len(cartoon_laugh(4, 600, seed)))))[:int(d * SR)], 0.5)
def rain_things(d=2.0, n=14, seed=3):  # lots of small objects landing (toys, hats, kites)
    out = np.zeros(int(d * SR)); r = np.random.default_rng(seed)
    for k in range(n):
        s = thud(0.2, 90 + 120 * r.random()) if k % 3 else plop(0.25); i = int(r.random() * (d - 0.3) * SR); out[i:i + len(s)] += s * (0.4 + 0.6 * r.random())
    return norm(out, 0.5)
D = 133.19; T = Timeline(D); A = T.add
# ambience: outdoor breeze+birds, classroom/house room tone, sky wind, barn interior
for a, b in [(0, 15.5), (26.0, 54.0), (85.7, 89.8), (93.3, 97.96), (101.5, 103.5), (116.7, 133.19)]: A(breeze(b - a + 0.3), a, 0.018); A(birds(b - a, int(a) % 7), a, 0.010)
for a, b in [(15.5, 26.0), (89.8, 93.3), (97.96, 101.5), (115.2, 116.8)]: A(room_tone(b - a, 140, 800), a, 0.018)
for a, b in [(54.0, 67.1), (129.3, 130.8)]: A(wind(b - a), a, 0.03)
for a, b in [(67.1, 85.7), (103.5, 115.2)]: A(room_tone(b - a, 100, 600), a, 0.015); A(wind(b - a), a, 0.012)
# 0–14 opening: strong start
A(whoosh(0.6), 0.0, 0.10); A(run_steps(3, 0.36, 'stone', 1), 0.1, 0.03); A(woof(), 0.55, 0.035); A(page_flip(0.32, 1), 0.92, 0.05); A(swish(), 1.6, 0.03)
A(clank(900, 0.25), 2.45, 0.05); A(hum(1.0, 55), 2.5, 0.02); A(blip((660, 990)), 3.4, 0.03); A(tick_fast(1.0, 8), 3.6, 0.015)
A(magic_rise(1.4), 4.5, 0.03); A(squeak(1000), 4.7, 0.02); A(whoosh(0.8, True, 0.5), 6.1, 0.03); A(woof(), 7.9, 0.035); A(woof(), 8.35, 0.025)
A(whoosh(0.6, True, 0.6), 9.1, 0.03); A(rustle(0.6), 10.3, 0.025); A(zip_(), 11.85, 0.03); A(click(2200), 12.2, 0.035)
A(rustle(0.5), 13.1, 0.02); A(click(1800), 13.6, 0.03); A(plop(0.3), 14.35, 0.03); A(plop(0.3), 14.85, 0.025)
# school + Wilson + scale + football
A(murmur(2.0), 15.5, 0.012); A(click(2400), 16.4, 0.035); A(scrape(0.6), 17.35, 0.025); A(sigh(0.9), 18.3, 0.02)
A(whoosh(0.7, True, 0.7), 19.0, 0.025); A(blip((520, 780)), 20.25, 0.025); A(fail(0.5), 21.3, 0.02); A(sigh(1.0), 22.6, 0.018)
A(crowd_laugh(1.6, 9, 3), 23.55, 0.016); A(cartoon_laugh(3, 560, 2), 23.9, 0.01); A(flutter(0.8, 9, seed=1), 24.8, 0.02)
A(plop(0.3), 25.45, 0.03); A(tick_fast(0.6, 12), 25.6, 0.012); A(boing(260, 0.4), 26.2, 0.02)
A(run_steps(3, 0.3, 'stone', 3), 27.0, 0.025); A(thud(0.25, 110), 27.45, 0.035); A(whoosh(0.35, True, 1.3), 27.85, 0.03); A(thud(0.4, 60), 28.15, 0.035)
A(thud(0.45, 52), 28.8, 0.035); A(boing(220, 0.42), 28.95, 0.015)
# noon: tower clock (bell 1), siren, minute 1, everything floats
A(chime7(3, 0.4), 29.4, 0.02); A(siren(2.6), 30.8, 0.03); A(blip((660, 990)), 31.9, 0.025)
A(magic_rise(1.4), 32.6, 0.03); A(whir(1.2), 34.2, 0.02); A(creak(1, 1.0), 34.5, 0.02); A(creak(1, 1.0), 35.2, 0.018)
A(water(1.4), 36.3, 0.025)
for k in range(5): A(pop(400 + 90 * k, 900 + 120 * k, 0.09), 37.4 + 0.22 * k, 0.02)
A(blip((660, 990)), 38.95, 0.025)
# Pipoca floats away
A(woof(), 40.0, 0.035); A(woof(), 40.45, 0.03); A(swish(), 41.65, 0.035); A(zip_(), 41.9, 0.02); A(whoosh(0.8, True, 0.4), 42.8, 0.03)
A(woof(), 44.35, 0.03); A(woof(), 44.75, 0.022); A(woof(), 45.4, 0.016); A(flutter(1.2, 12, seed=3), 45.15, 0.015)
A(blip((660, 990)), 46.8, 0.025); A(whoosh(1.0, True, 0.3), 47.7, 0.022); A(murmur(1.4), 49.35, 0.012); A(heart(2, 0.55), 50.45, 0.022)
A(swish(), 51.55, 0.035); A(magic_rise(1.2), 51.7, 0.025); A(blip((660, 990)), 52.8, 0.025)
# up through the sky
A(whoosh(0.9, True, 0.5), 54.0, 0.04); A(sparkle(0.9, 1318, 6, seed=2), 56.75, 0.012); A(whoosh(0.5, True, 0.8), 57.7, 0.02)
A(whoosh(0.6, True, 0.6), 59.4, 0.025); A(chime7(2, 0.6), 60.9, 0.018); A(whoosh(1.2, True, 0.3), 61.8, 0.04)
A(water(0.9), 63.45, 0.018); A(sniff(), 64.1, 0.02); A(blip((660, 990)), 64.95, 0.025)
# the mayor's floating barn
A(breeze(1.5), 65.9, 0.02); A(shock(1.6), 67.15, 0.03); A(whoosh(0.7, True, 0.4), 68.45, 0.025); A(door_open(0.9), 69.2, 0.035)
A(sparkle(0.9, 1568, 7, seed=5), 70.1, 0.012); A(squeak(950), 72.3, 0.02); A(squeak(1150), 72.6, 0.015); A(flap(1.0), 73.75, 0.02)
A(pop(500, 1000, 0.09), 74.5, 0.025); A(click(2000), 75.3, 0.03); A(click(2300), 75.45, 0.025); A(crinkle(0.5, 2), 76.65, 0.025)
A(rattle(0.5), 78.1, 0.02); A(woof(), 79.3, 0.03); A(rattle(0.4), 80.25, 0.02); A(flutter(0.8, 14, seed=6), 81.45, 0.015)
A(thud(0.3, 80), 82.3, 0.02); A(swish(), 84.0, 0.035)
# flashback: the mayor
A(pop(600, 1300, 0.1), 86.15, 0.035); A(whistle(0.7), 86.8, 0.02); A(swish(), 88.6, 0.025); A(blip((520, 390)), 91.6, 0.018)
A(murmur(2.6), 93.35, 0.016); A(blah(1.0, 150), 93.5, 0.012); A(blah(1.4, 160), 94.5, 0.012); A(swish(), 96.35, 0.025)
A(clank(900, 0.25), 98.3, 0.045); A(hum(1.2, 50), 98.35, 0.018); A(rumble(0.9), 99.6, 0.02); A(rustle(0.6), 100.4, 0.02)
A(sniff(), 101.7, 0.022); A(sniff(), 102.2, 0.018); A(blip((660, 990)), 102.65, 0.03); A(tick_fast(0.8, 10), 102.9, 0.012)
# the great release
A(rattle(0.4), 103.7, 0.025); A(click(1500), 103.95, 0.03); A(boing(260, 0.4), 104.65, 0.025); A(woof(), 104.8, 0.035)
A(run_steps(3, 0.28, 'wood', 4), 105.1, 0.03); A(bang(0.5), 106.45, 0.035); A(whoosh(0.8, True, 0.5), 106.5, 0.03)
A(bang(0.4), 107.62, 0.025); A(bang(0.4), 107.78, 0.02); A(breeze(1.0), 107.7, 0.03)
A(scrape(0.6), 108.75, 0.025); A(whoosh(1.0, True, 0.6), 109.0, 0.03); A(flock(1.4, 5, 2), 109.2, 0.015)
A(tick_fast(1.2, 10), 110.4, 0.015); A(blip((990, 1320)), 111.5, 0.03); A(siren(1.6), 110.6, 0.015)
A(squeak(1000), 112.9, 0.02); A(woof(), 114.2, 0.03); A(heart(2, 0.5), 114.5, 0.02)
A(clank(1100, 0.3), 116.0, 0.045); A(shock(1.6), 116.1, 0.04)
A(rain_things(2.2, 14, 3), 116.9, 0.03); A(rain_things(2.0, 16, 6), 118.0, 0.025); A(cheer(2.0, 4), 118.1, 0.016)
A(whoosh(0.8, False, 0.4), 119.9, 0.025); A(boing(240, 0.42), 120.8, 0.03); A(sparkle(0.6, 1760, 4, seed=1), 120.85, 0.01)
A(whoosh(0.9, False, 0.5), 121.5, 0.025); A(plop(0.3), 124.13, 0.035); A(click(2600), 125.4, 0.035)
A(twinkle(2093), 125.85, 0.02); A(cheer(1.8, 7), 126.45, 0.016)
for k in range(4): A(pop(700 + 120 * k, 1400, 0.08), 126.6 + 0.18 * k, 0.012)
A(blip((784, 1175)), 127.95, 0.025); A(cheer(1.4, 9), 128.1, 0.012)
A(magic_rise(1.4), 129.35, 0.02); A(thud(0.3, 90), 131.55, 0.025); A(woof(), 131.85, 0.03); A(woof(), 132.6, 0.035); A(swish(), 132.35, 0.03)
T.L *= 2.4; T.R *= 2.4
print('peak', T.save('out/sfx.wav'))
