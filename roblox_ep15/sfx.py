"""EP15 "Nesta cidade" — SFX timeline (rsfx only). Each sound marks ONE moment. Bells: 67.4, 84.75, 133.6."""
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
D = 135.44; T = Timeline(D); A = T.add
# ambience: outdoor breeze/birds, sala room tone, flashback birds, sunset crickets
for a, b in [(0, 75.2), (86.8, 88.7), (93.5, 135.4)]: A(breeze(b - a + 0.3), a, 0.02); A(birds(b - a, int(a) % 7), a, 0.012)
for a, b in [(75.7, 86.8), (88.6, 93.6)]: A(room_tone(b - a, 140, 800), a, 0.02)
A(crickets(9.0), 126.4, 0.02); A(crickets(9.0), 126.4 + 8.5, 0.015)
# opening: whoosh, steps, monster ataca, drum
A(whoosh(0.6), 0.0, 0.11); A(run_steps(4, 0.38, 'stone', 1), 0.1, 0.03); A(murmur(1.2), 0.3, 0.015); A(swish(), 1.0, 0.04)
A(roar(1.2), 2.0, 0.035); A(thud(0.5, 55), 2.7, 0.05); A(thud(0.5, 55), 3.2, 0.05); A(crack(0.9), 2.0, 0.02)
A(tick_fast(1.2, 8), 3.5, 0.02); A(crowd_laugh(1.4, 8, 3), 3.7, 0.014); A(pop(500, 1100, 0.1), 4.7, 0.035)
A(whir(1.2), 5.0, 0.03); A(whoosh(0.7, True, 0.4), 5.1, 0.035); A(thud(0.5, 50), 5.9, 0.04)
A(roar(1.0), 6.6, 0.03); A(thud(0.5, 50), 6.9, 0.04); A(heart(3, 0.55), 7.4, 0.03); A(pop(420, 800, 0.1), 8.1, 0.03)
A(plop(0.3), 8.95, 0.04); A(fail(0.5), 10.15, 0.025); A(blip((660, 440)), 10.5, 0.02); A(hum(1.2, 55), 10.4, 0.012)
# street, bakery, school
A(crowd_laugh(1.6, 8, 5), 11.3, 0.014); A(run_steps(3, 0.4, 'stone', 2), 11.5, 0.025); A(sparkle(0.8, 1568, 6, seed=2), 11.8, 0.014); A(cartoon_laugh(3, 540, 3), 12.5, 0.012)
A(rustle(0.5), 14.1, 0.02); A(pop(380, 900, 0.1), 15.25, 0.03); A(pop(450, 1000, 0.1), 15.7, 0.025); A(clank(2200, 0.1), 16.0, 0.015)
A(swish(), 16.55, 0.03); A(rattle(0.5), 16.9, 0.02); A(whoosh(0.7, True, 0.5), 17.7, 0.03); A(birds(1.5, 4), 18.3, 0.015)
A(crunch(0.3), 19.6, 0.03); A(crunch(0.3), 20.1, 0.025); A(chew(4), 20.4, 0.018)
# the controller
A(blip((880, 1320)), 21.2, 0.025); A(click(2400), 22.7, 0.04); A(click(2000), 23.0, 0.03); A(click(2600), 23.3, 0.03); A(fail(0.5), 24.0, 0.03); A(rattle(0.5), 24.3, 0.02)
for k in range(4): A(click(1800 + 150 * k), 25.05 + 0.15 * k, 0.04)
A(whoosh(0.4, True, 1.0), 25.7, 0.03); A(thud(0.6, 45), 26.4, 0.06); A(boing(180, 0.4), 26.6, 0.025); A(roar(0.9), 27.0, 0.02)
A(crack(0.9), 27.9, 0.035); A(crunch(0.5), 28.2, 0.03); A(sparkle(0.7, 1200, 4, down=True, seed=3), 28.4, 0.012)
A(fail(0.5), 29.3, 0.025); A(boing(220, 0.4), 31.9, 0.03); A(thud(0.4, 60), 32.4, 0.04)
for k in range(5): A(thud(0.3, 60 + 4 * k), 33.1 + 0.45 * k, 0.04, pan=0.3 * ((k % 3) - 1))
A(boing(260, 0.35), 34.0, 0.02)
# the week
A(swish(), 34.2, 0.04); A(whir(1.0), 35.2, 0.025); A(swish(), 35.4, 0.03)
for k in range(4): A(thud(0.4, 52), 36.0 + 0.5 * k, 0.045)
A(thud(0.5, 48), 37.6, 0.05); A(splash(1.0), 38.0, 0.05); A(water(1.3), 38.3, 0.02)
A(swish(), 38.64, 0.04); A(whoosh(0.3, True, 1.4), 39.8, 0.04); A(bang(0.5), 40.1, 0.055); A(crack(0.9), 40.15, 0.03)
A(snapwood(0.4), 40.9, 0.04); A(crunch(0.5), 41.2, 0.035); A(crumbs(0.8, 5), 41.5, 0.025)
A(swish(), 42.62, 0.04); A(run_steps(5, 0.35, 'stone', 4), 43.3, 0.025); A(murmur(1.5), 43.5, 0.02); A(thud(0.2, 120), 44.95, 0.03); A(thud(0.2, 110), 45.2, 0.03)
A(sigh(0.8), 45.9, 0.02); A(swish(), 46.94, 0.04); A(shock(1.4), 47.8, 0.05); A(heart(3, 0.5), 48.0, 0.03)
# friday: the monster rises
A(splash(1.2), 49.3, 0.05); A(water(2.0), 49.5, 0.022); A(roar(1.5), 50.1, 0.04); A(magic_rise(0.8), 50.8, 0.025)
for k in range(3): A(thud(0.5, 48 - 3 * k), 51.5 + 0.55 * k, 0.05)
A(whoosh(0.5, True, 0.8), 52.8, 0.03); A(sparkle(0.9, 1760, 6, seed=5), 53.0, 0.012); A(pop(260, 1300, 0.12), 53.3, 0.03)
for k in range(5): A(click(2000 + 200 * k), 54.3 + 0.28 * k, 0.04)
A(boing(200, 0.4), 55.9, 0.025); A(thud(0.4, 60), 56.3, 0.04); A(thud(0.4, 60), 56.8, 0.04)
# the monster ignores the robot: goes to the stadium
for k in range(4): A(thud(0.5, 46), 57.0 + 0.75 * k, 0.05, pan=-0.2 + 0.15 * k)
A(whoosh(0.6, True, 0.5), 58.5, 0.025); A(thud(0.5, 44), 60.5, 0.05); A(thud(0.5, 44), 61.3, 0.05)
for k in range(5): A(sniff(), 62.2 + 0.5 * k, 0.035, pan=0.1 * k - 0.2)
A(sniff(0.3), 63.6, 0.04); A(woof(), 65.0, 0.04); A(sniff(), 65.6, 0.03); A(whoosh(0.6, False, 0.5), 66.1, 0.02); A(sigh(0.8), 66.6, 0.02)
A(pop(300, 1300, 0.12), 67.5, 0.04); A(twinkle(2093), 67.6, 0.022)
A(swish(), 68.57, 0.035); A(thud(0.5, 46), 69.5, 0.05); A(bang(0.5), 70.2, 0.04); A(crack(0.9), 70.3, 0.03); A(snapwood(0.4), 70.6, 0.035); A(crumbs(0.9, 6), 70.9, 0.025)
A(whoosh(0.7, True, 0.4), 71.3, 0.025); A(swish(), 72.12, 0.03); A(sigh(1.1), 74.0, 0.02); A(thud(0.5, 44), 74.4, 0.03)
# present: the trophy room
A(magic_rise(1.0), 75.2, 0.025); A(door_open(0.9), 75.9, 0.03); A(whoosh(0.5, True, 0.4), 77.6, 0.025)
A(glass(0.6), 78.5, 0.015); A(whoosh(0.5, True, 0.5), 79.6, 0.025); A(thud(0.3, 70), 80.4, 0.03); A(clank(2200, 0.1), 83.9, 0.02)
A(chord_bell(), 84.8, 0.022); A(whoosh(0.35, True, 1.2), 85.0, 0.03)
for k in range(5): A(thud(0.4, 52), 86.8 + 0.5 * k, 0.045)
A(pop(380, 900, 0.1), 88.7, 0.03); A(blip((660, 520)), 89.9, 0.02); A(sigh(0.9), 91.0, 0.02); A(whoosh(0.6, True, 0.5), 92.0, 0.025)
# flashback: 50 years ago
A(magic_rise(1.4), 93.0, 0.03); A(whoosh(0.7, True, 0.4), 93.55, 0.03); A(birds(2.5, 3), 94.8, 0.02); A(roar(0.8), 95.0, 0.02)
A(water(1.8), 96.2, 0.016); A(boing(240, 0.35), 97.0, 0.025); A(crowd_laugh(1.6, 8, 7), 98.1, 0.016); A(run_steps(3, 0.35, 'stone', 6), 99.3, 0.022)
A(cartoon_laugh(4, 600, 5), 100.0, 0.012); A(whoosh(0.4, True, 1.3), 101.6, 0.04); A(thud(0.2, 130), 101.8, 0.04); A(whoosh(0.7, True, 1.0), 102.1, 0.02)
A(sigh(0.8), 103.1, 0.02); A(run_steps(4, 0.3, 'stone', 7), 105.0, 0.025); A(sigh(1.0), 106.2, 0.02); A(whoosh(0.5, False, 0.4), 106.6, 0.02)
# the robot breaks the case, carries the ball
A(glass(0.9), 108.0, 0.05); A(crumbs(0.7, 2), 108.4, 0.02); A(whoosh(0.5, True, 0.5), 109.8, 0.03); A(thud(0.4, 50), 110.4, 0.04)
for k in range(4): A(thud(0.5, 46), 111.4 + 0.45 * k, 0.05)
A(thud(0.6, 40), 113.3, 0.055); A(whoosh(0.3, True, 1.4), 114.2, 0.04); A(bang(0.5), 114.4, 0.045)
A(roar(0.9), 115.2, 0.025); A(magic_rise(1.2), 116.9, 0.03); A(sparkle(1.0, 1568, 8, seed=6), 117.3, 0.014)
A(whoosh(0.4, True, 1.4), 118.5, 0.04); A(bang(0.5), 118.7, 0.045)
A(crowd_laugh(2.4, 12, 8), 120.4, 0.02); A(cartoon_laugh(4, 560, 6), 121.0, 0.012); A(murmur(1.6), 122.0, 0.018)
for t_ in (123.4, 124.5, 125.5): A(whoosh(0.25, True, 1.3), t_ - 0.15, 0.025); A(thud(0.2, 120), t_, 0.035)
A(boing(240, 0.4), 124.0, 0.02); A(breeze(2.0), 126.2, 0.012); A(sigh(1.0), 126.9, 0.02)
A(plop(0.3), 127.8, 0.03); A(crunch(0.3), 128.1, 0.02); A(thud(0.5, 46), 128.5, 0.04)
A(splash(1.2), 129.3, 0.04); A(water(2.0), 129.5, 0.016)
A(run_steps(4, 0.38, 'stone', 8), 130.4, 0.025); A(swish(), 131.61, 0.035); A(roar(1.0), 132.4, 0.02); A(whoosh(0.5, True, 0.5), 133.4, 0.02)
A(celesta(784, 1.6), 133.7, 0.022)
T.L *= 2.4; T.R *= 2.4
print('peak', T.save('out/sfx.wav'))
