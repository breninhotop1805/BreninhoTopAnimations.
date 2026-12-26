"""EP13 'Parede invisível' — SFX timeline (rsfx only; nothing from the FNAF kit). Each sound marks ONE moment. Bells: arrow returns (117.1), Bem-vindo (122.5), ending (127.3)."""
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
D = 129.99; T = Timeline(D); A = T.add
OUT = [(0, 15.96), (15.96, 44.51), (44.51, 62.55), (86.85, 94.46), (100.12, 103.62), (115.6, 126.6)]
for a, b in OUT: A(breeze(b - a), a, 0.02)
for a, b in [(62.55, 86.85), (94.46, 100.12), (103.62, 115.6), (126.6, D)]: A(room_tone(b - a, 140, 800), a, 0.02)
A(water(15.0), 0.4, 0.008); A(birds(3.0, 2), 16.0, 0.02); A(birds(3.0, 7), 86.9, 0.018); A(water(3.2), 123.3, 0.008)
# opening: beach, the invisible wall
A(whoosh(0.6), 0.0, 0.11); A(run_steps(3, 0.42, 'stone', 1), 0.15, 0.03); A(glitch(0.3, 1), 1.2, 0.04); A(hum(1.2, 70), 1.3, 0.02)
A(swish(), 3.41, 0.03); A(thud(0.25, 120), 3.9, 0.025); A(swish(), 4.8, 0.03); A(run_steps(4, 0.32, 'stone', 2), 6.6, 0.025); A(pop(420, 900, 0.1), 7.98, 0.03)
# fisherman, bobber bonks the wall and comes back, birds backwards
A(whoosh(0.5, True, 1.3), 9.3, 0.04); A(boing(260, 0.35), 10.95, 0.035); A(glitch(0.25, 2), 10.98, 0.025)
A(whoosh(0.35, False, 1.0), 11.8, 0.03); A(plop(0.25), 12.15, 0.04); A(birds(1.6, 4), 12.7, 0.03); A(flutter(1.4, 12, 900, 5000, 3), 14.1, 0.03); A(pop(500, 1100, 0.1), 14.9, 0.025)
# rocket: launch, hits the sky, crashes on the school
A(murmur(1.0), 16.0, 0.02); A(whoosh(0.4, True, 0.7), 16.88, 0.025); A(rumble(1.0), 17.98, 0.03); A(whoosh(0.9, True, 0.5), 18.0, 0.04); A(cartoon_laugh(4, 600, 1), 18.3, 0.015)
A(shock(1.2), 18.95, 0.03); A(glitch(0.3, 3), 19.0, 0.025); A(whoosh(0.6, False, 0.6), 19.4, 0.03); A(thud(0.35, 70), 20.1, 0.04); A(crumbs(0.6, 2), 20.15, 0.025)
# strange things: walking, shrug, arrow cursor
A(run_steps(4, 0.42, 'stone', 3), 21.3, 0.022); A(fail(0.5), 23.6, 0.02); A(magic_rise(0.8), 24.9, 0.02); A(whoosh(0.5, True, 0.4), 26.46, 0.025)
A(click(2000), 28.2, 0.04); A(swish(), 29.1, 0.025); A(sparkle(0.6, 1568, 5, seed=1), 30.6, 0.015)
A(swish(), 31.74, 0.025); A(clank(1400, 0.15), 33.0, 0.02); A(tick_fast(1.0, 6), 34.6, 0.018); A(whoosh(0.8, True, 0.4), 35.75, 0.02)
# buildings vanishing block by block
for k in range(6): A(pop(700 - 40 * k, 300, 0.08), 37.0 + 0.22 * k, 0.018, pan=0.3 * ((k % 3) - 1))
A(glitch(0.3, 4), 38.75, 0.03); A(plop(0.25), 39.0, 0.03); A(water(0.8), 39.6, 0.01); A(glitch(0.25, 5), 40.1, 0.025)
for k in range(4): A(pop(650, 280, 0.08), 41.3 + 0.25 * k, 0.018)
A(murmur(1.0), 42.4, 0.018)
# junkyard, the crack, the balloon
A(page_flip(0.3, 1), 43.75, 0.04); A(run_steps(4, 0.4, 'stone', 4), 44.6, 0.022); A(glitch(0.35, 6), 45.75, 0.04); A(startle_ := pop(300, 900, 0.1), 46.0, 0.02)
A(hum(1.4, 62), 46.7, 0.025); A(glitch(0.4, 7), 48.6, 0.035); A(page_flip(0.3, 2), 49.6, 0.04)
A(whoosh(0.5, True, 0.6), 50.6, 0.02); A(slurp(0.6), 51.15, 0.03); A(snore_cartoon(1.0), 51.75, 0.02)
A(pop(380, 1200, 0.12), 52.62, 0.045); A(boing(220, 0.35), 52.7, 0.025); A(crinkle(0.5, 1), 53.1, 0.03)
A(swish(), 54.58, 0.02); A(swish(), 55.42, 0.02); A(swish(), 55.88, 0.02)
A(page_flip(0.3, 3), 56.8, 0.04); A(glitch(0.4, 8), 57.8, 0.03); A(murmur(1.2), 58.0, 0.025)
A(run_steps(6, 0.22, 'stone', 5), 59.1, 0.03); A(glitch(0.5, 9), 60.3, 0.03); A(scrape(0.6), 60.5, 0.02); A(pop(300, 1400, 0.14), 61.6, 0.05); A(whoosh(0.4, True, 1.3), 61.7, 0.035)
# the real room
A(glitch(0.3, 10), 62.6, 0.03); A(plop(0.3), 63.1, 0.04); A(whoosh(1.0, False, 0.4), 64.25, 0.035); A(page_flip(0.3, 4), 65.4, 0.025)
A(run_steps(4, 0.35, 'wood', 6), 67.6, 0.018); A(hum(2.0, 58), 69.0, 0.015); A(swish(), 71.2, 0.02)
A(click(2800), 75.3, 0.02); A(click(2900), 75.7, 0.02); A(blip((880, 660)), 76.25, 0.02)
A(scrape(0.5), 76.85, 0.03); A(whoosh(0.4, False, 0.8), 77.0, 0.03); A(thud(0.3, 90), 77.9, 0.035)
A(swish(), 80.05, 0.02); A(swish(), 81.2, 0.018); A(rustle(0.5), 82.0, 0.02)
# flashback: kid builds the city (holidays timelapse)
A(magic_rise(0.9), 83.6, 0.02); A(typing(1.4), 84.2, 0.02); A(clock_fast(1.5, 10), 85.3, 0.025); A(typing(1.0), 85.6, 0.015)
for k in range(5): A(pop(400 + 60 * k, 1000 + 80 * k, 0.08), 86.95 + 0.22 * k, 0.018, pan=0.3 * ((k % 3) - 1))
A(scrape(0.6), 88.2, 0.018); for_ = [A(pop(420 + 50 * k, 1100, 0.07), 89.1 + 0.2 * k, 0.016) for k in range(4)]
A(magic_rise(0.8), 90.0, 0.025); A(sparkle(0.5, 1760, 3, seed=2), 90.5, 0.012)
A(whoosh(0.4, True, 0.5), 90.97, 0.02); A(click(2400), 92.2, 0.03); A(swish(), 92.8, 0.02)
A(scribble(0.6, 2), 94.6, 0.02); A(rustle(0.4), 95.4, 0.02); A(sigh(0.8), 95.7, 0.012)
A(whir(0.9), 97.0, 0.03); A(sparkle(0.5, 1568, 4, seed=3, down=True), 97.4, 0.012)
A(typing(0.8), 98.05, 0.025); A(crickets(1.3), 98.83, 0.012)
# town fading, he shows it on the screen
A(glitch(0.35, 11), 100.2, 0.03); for_ = [A(pop(650, 280, 0.08), 100.5 + 0.25 * k, 0.016) for k in range(3)]
A(breeze(1.8), 101.6, 0.015); A(whoosh(0.4, True, 0.6), 103.62, 0.02); A(swish(), 105.74, 0.02); A(blip((660, 990)), 107.4, 0.018)
A(tick_fast(1.8, 2), 109.9, 0.018); A(rustle(0.8), 111.6, 0.035); A(plop(0.25), 112.6, 0.025); A(scrape(0.3), 113.2, 0.02)
A(click(1500), 114.95, 0.05); A(shock(1.0), 115.0, 0.02)
# the arrow returns, signs flip, welcome
A(murmur(1.2), 115.7, 0.02); A(twinkle(2093), 117.1, 0.025); A(crowd_laugh(1.6, 8, 3), 117.5, 0.014)
for k in range(5): A(swish(), 118.2 + 0.24 * k, 0.012, pan=0.4 * ((k % 3) - 1))
A(magic_rise(1.2), 119.4, 0.02); A(whoosh(0.7, True, 0.8), 121.0, 0.03)
A(chord_bell(), 122.5, 0.022); A(crowd_laugh(1.4, 10, 5), 122.6, 0.016)
A(whoosh(0.6, False, 0.4), 123.25, 0.02); A(hum(1.6, 70), 124.6, 0.012); A(swish(), 126.6, 0.02); A(celesta(784, 1.4), 127.3, 0.022)
T.L *= 2.4; T.R *= 2.4
print('peak', T.save('out/sfx.wav'))
