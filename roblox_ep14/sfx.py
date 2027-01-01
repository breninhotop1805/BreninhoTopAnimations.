"""EP14 'O substituto' — SFX timeline (rsfx only; nothing from the FNAF kit). Each sound marks ONE moment. Bells: 97 (29.1), 100 (90.1), ending photo (113.5)."""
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
D = 115.57; T = Timeline(D); A = T.add
OUTD = [(0, 0.93), (27.39, 29.52), (109.39, 111.69)]
for a, b in OUTD: A(breeze(b - a + 0.3), a, 0.02); A(birds(b - a, int(a) % 7), a, 0.015)
IN = [(0.93, 27.39), (29.52, 109.39), (111.69, D)]
for a, b in IN: A(room_tone(b - a, 140, 800), a, 0.018)
# opening: the yard, kids playing, then the empty chair and HIM in the corridor
A(whoosh(0.6), 0.0, 0.11); A(run_steps(3, 0.42, 'stone', 1), 0.1, 0.03); A(crowd_laugh(1.0, 6, 2), 0.2, 0.012)
A(swish(), 0.93, 0.04); A(murmur(1.2), 1.0, 0.02); A(pop(500, 1100, 0.1), 1.5, 0.03)
A(whoosh(0.5, False, 0.6), 2.45, 0.04); A(run_steps(4, 0.45, 'wood', 2), 2.6, 0.028); A(hum(1.6, 58), 2.8, 0.02)
# the old photos, the badge
A(whoosh(0.8, True, 0.4), 4.38, 0.03); A(tick_fast(1.2, 3), 6.3, 0.015); A(swish(), 8.08, 0.025); A(blip((660, 440)), 9.2, 0.02)
A(pop(300, 700, 0.1), 9.85, 0.03); A(hum(1.2, 50), 10.2, 0.015)
# he enters, takes the chalk, the chalk writes by itself
A(door_open(0.9), 11.14, 0.04); A(run_steps(3, 0.42, 'wood', 3), 11.4, 0.025); A(clank(2200, 0.12), 12.4, 0.025)
A(magic_rise(0.7), 12.8, 0.025); A(chalk(1.5, 1), 13.3, 0.03); A(chalk(1.2, 2), 14.6, 0.02)
for k in range(4): A(pop(500 + 80 * k, 1100 + 80 * k, 0.07), 16.2 + 0.32 * k, 0.02, pan=0.4 * ((k % 3) - 1))
A(chalk(1.0, 3), 17.5, 0.03); A(swish(), 18.59, 0.025); A(pop(320, 900, 0.1), 19.2, 0.03)
# Rafa after punishment
A(clock_fast(1.2, 2), 20.1, 0.015); A(door_open(0.8), 21.44, 0.035); A(run_steps(3, 0.4, 'wood', 4), 21.6, 0.02); A(rustle(0.5), 22.4, 0.02)
A(sparkle(0.5, 1568, 4, seed=1), 23.14, 0.012); A(rustle(0.3), 23.85, 0.02); A(breath_in(0.7), 24.9, 0.03)
# the record: diretoria, yard, 97
A(whoosh(0.5, True, 0.8), 25.74, 0.04); A(cartoon_laugh(4, 520, 2), 26.4, 0.014); A(crowd_laugh(1.4, 10, 3), 27.6, 0.016)
A(twinkle(2093), 29.09, 0.024); A(thud(0.3, 90), 29.12, 0.025)
# gum, frog, alarm, exam
A(rustle(0.4), 29.9, 0.02); A(slurp(0.8), 30.4, 0.03); A(boing(200, 0.4), 31.75, 0.03); A(boing(240, 0.35), 32.25, 0.025); A(pop(380, 1000, 0.1), 32.5, 0.03)
A(click(1700), 33.6, 0.04); A(alarm_bell(1.9), 33.75, 0.035); A(murmur(1.0), 34.6, 0.025); A(crinkle(0.5, 2), 34.8, 0.03); A(cartoon_laugh(4, 580, 4), 35.0, 0.014)
# monday: science teacher missing, he enters, looks at me, the black notebook
A(page_flip(0.32, 1), 35.41, 0.04); A(swish(), 36.12, 0.025); A(clank(1900, 0.2), 36.6, 0.015)
A(door_open(0.9), 37.76, 0.035); A(run_steps(3, 0.42, 'wood', 5), 38.0, 0.022); A(whoosh(0.25, True, 1.4), 39.0, 0.04); A(hum(1.0, 55), 39.2, 0.015)
A(page_flip(0.32, 2), 40.02, 0.04); A(scribble(1.1, 3), 40.6, 0.03)
# wednesday: 98, sleeping, the smile
A(page_flip(0.32, 3), 42.18, 0.04); A(pop(300, 1200, 0.12), 43.0, 0.035); A(fail(0.5), 43.3, 0.02)
A(snore_cartoon(1.3), 44.5, 0.02); A(run_steps(2, 0.5, 'wood', 6), 44.7, 0.012)
A(magic_rise(0.6), 45.6, 0.012); A(pop(420, 900, 0.1), 46.5, 0.03); A(whoosh(0.3, True, 1.2), 46.65, 0.03); A(heart(2, 0.5), 47.2, 0.03)
# thursday: the photo corridor
A(page_flip(0.32, 4), 48.5, 0.04); A(run_steps(5, 0.42, 'wood', 7), 49.25, 0.022); A(swish(), 51.38, 0.02)
A(whoosh(0.4, True, 1.5), 52.38, 0.035); A(whoosh(0.3, True, 1.5), 52.75, 0.03); A(whoosh(0.3, True, 1.5), 53.1, 0.025)
A(whoosh(0.7, True, 0.4), 53.46, 0.03); A(pop(260, 1300, 0.12), 54.6, 0.04); A(heart(3, 0.5), 54.8, 0.03)
A(swish(), 55.71, 0.02); A(whoosh(0.9, True, 0.5), 56.96, 0.02)
# library, the book, stamps
A(run_steps(3, 0.42, 'wood', 8), 58.15, 0.02); A(page_flip(0.32, 5), 59.2, 0.04)
for k in range(5): A(tick(k % 2 == 0), 60.3 + 0.33 * k, 0.03)
A(hum(1.0, 52), 62.3, 0.018)
for k in range(5): A(thud(0.2, 150 - 10 * k), 63.2 + 0.24 * k, 0.03)
# friday: the ball, the window, 99
A(page_flip(0.32, 6), 64.44, 0.04); A(thud(0.2, 160), 65.6, 0.04); A(whoosh(0.5, True, 1.0), 65.7, 0.035)
A(glass(0.9), 66.85, 0.05); A(pop(300, 1100, 0.1), 67.2, 0.025); A(crumbs(0.6, 3), 67.4, 0.02)
A(pop(280, 1200, 0.12), 68.9, 0.035); A(fail(0.5), 69.2, 0.02)
A(hum(1.6, 50), 70.25, 0.02); A(whoosh(0.5, False, 0.5), 70.84, 0.03)
A(chalk(2.4, 4), 72.0, 0.032); A(chalk(1.2, 5), 73.3, 0.025, pan=0.3); A(clock_fast(1.2, 14), 74.6, 0.012); A(magic_rise(0.6), 74.7, 0.012)
A(whoosh(0.35, False, 0.8), 76.7, 0.03); A(bang(0.45), 77.0, 0.04); A(clank(2200, 0.1), 78.3, 0.02)
A(whoosh(0.5, True, 0.3), 79.05, 0.025); A(swish(), 79.82, 0.035); A(hum(1.0, 45), 79.85, 0.025)
A(swish(), 80.57, 0.02); A(whoosh(0.2, True, 1.6), 81.6, 0.04); A(heart(3, 0.45), 81.9, 0.035)
A(chalk(2.2, 6), 82.8, 0.035); A(magic_rise(1.0), 84.2, 0.025)
# the truth: the face passes on
A(sigh(0.9), 86.5, 0.02); A(magic_rise(1.0), 88.0, 0.03); A(gold_whoosh(1.0), 89.1, 0.035)
A(chord_bell(), 90.08, 0.022); A(clock_fast(1.4, 9), 91.1, 0.03); A(swish(), 92.6, 0.02)
A(sigh(1.0), 93.6, 0.025)
# he leaves, light
A(rustle(0.6), 95.6, 0.025); A(door_open(0.9), 96.83, 0.04); A(run_steps(4, 0.4, 'wood', 9), 97.85, 0.025)
A(boing(320, 0.3), 99.45, 0.02); A(thud(0.35, 60), 100.6, 0.04); A(sigh(0.8), 101.2, 0.02); A(breeze(1.0), 101.0, 0.012)
# next monday: math teacher missing, everyone looks at the door
A(page_flip(0.32, 7), 102.15, 0.04); A(chalk(0.8, 7), 103.5, 0.02); A(clank(1900, 0.2), 104.2, 0.012)
for k in range(5): A(swish(), 105.15 + 0.16 * k, 0.012, pan=0.4 * ((k % 3) - 1))
A(door_open(0.9), 106.87, 0.045); A(run_steps(3, 0.42, 'wood', 10), 107.1, 0.025); A(clank(2400, 0.12), 107.72, 0.02)
A(whoosh(0.25, True, 1.3), 108.8, 0.035); A(hum(0.9, 50), 108.85, 0.015)
# callback + ending photo
A(whoosh(0.6, False, 0.5), 109.39, 0.03); A(crowd_laugh(1.4, 8, 6), 109.8, 0.014); A(run_steps(4, 0.45, 'wood', 11), 111.8, 0.022)
A(swish(), 113.43, 0.02); A(celesta(784, 1.4), 114.1, 0.022)
T.L *= 2.4; T.R *= 2.4
print('peak', T.save('out/sfx.wav'))
