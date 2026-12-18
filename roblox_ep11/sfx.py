"""EP11 'As vidas de NPC' — SFX timeline (Roblox library roblox_base/rsfx.py; nothing from the FNAF kit).
STANDARD effects only (his rule after EP07: no synthesized melodies/songs) — whooshes, steps, thuds, pops, page flips,
door, clock, cloth, crunch, bubbling pot, birds/room tone. Each sound marks ONE moment; no repeats in a row.
Max 3 bells: 7 o'clock chime (91.1), the clock stops (101.06), Léo's heart comes back (109.8). Everything low under the voice."""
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
D = 119.09; T = Timeline(D); A = T.add
# ---- ambience: square (breeze + birds + far murmur), corridor room tone, pool, tower interior/mechanism, room at night, dusk crickets
for a, b in [(0, 19.5), (23.86, 27.6), (30.9, 61.75), (63.83, 65.94), (67.68, 84.8), (87.1, 95.7), (100.35, 119.09)]: A(breeze(b - a), a, 0.02)
for a, b in [(19.5, 23.86), (61.75, 63.83)]: A(room_tone(b - a, 150, 800), a, 0.022)
for a, b in [(65.94, 67.68), (95.7, 98.1)]: A(room_tone(b - a, 80, 500), a, 0.025)
A(murmur(2.4), 11.6, 0.02); A(birds(3.0, 2), 0.0, 0.025); A(birds(3.0, 4), 30.9, 0.02); A(crickets(4.0), 84.8, 0.015); A(crickets(8.0), 103.0, 0.014)
# ---- opening (strong, not overdone): whoosh + steps, hearts popping, the trip, the NPC glitch
A(whoosh(0.6), 0.0, 0.12); A(run_steps(4, 0.42, 'stone', 1), 0.1, 0.04)
for k, t in enumerate([1.25, 1.45, 1.65, 1.85, 2.0]): A(pop(420 + 60 * k, 1000 + 80 * k, 0.08), t, 0.03)
A(pop(500, 1200, 0.1), 2.07, 0.045); A(pop(560, 1300, 0.1), 2.30, 0.045); A(pop(620, 1400, 0.1), 2.54, 0.045)
A(run_steps(3, 0.15, 'stone', 2), 3.25, 0.04); A(boing(220, 0.35), 3.4, 0.025); A(thud(0.3, 80), 3.6, 0.05)
A(heartbreak(0.5), 3.67, 0.04); A(heartbreak(0.5), 3.85, 0.035); A(heartbreak(0.5), 4.03, 0.035)
A(glitch(0.3, 1), 4.68, 0.05)
A(clock_fast(1.6, 10), 5.1, 0.035); A(whoosh(0.4), 5.4, 0.03); A(whoosh(0.4), 6.1, 0.03)
A(blip((660, 880)), 6.9, 0.02); A(blip((660, 880)), 7.98, 0.02); A(blip((880, 1100)), 8.28, 0.02)
# ---- Léo, the last heart
A(swish(), 9.0, 0.04); A(run_steps(2, 0.4, 'stone', 3), 9.1, 0.03); A(heartbreak(0.6), 11.06, 0.05)
# ---- NPCs as scenery: the ice-cream man, the guard, the mayor
A(whoosh(0.5, True, 0.7), 11.55, 0.04); A(run_steps(4, 0.18, 'stone', 4), 12.2, 0.03); A(glitch(0.25, 2), 14.15, 0.035)
A(page_flip(0.25, 1), 15.3, 0.025); A(breeze(1.0), 16.3, 0.03); A(run_steps(3, 0.42, 'stone', 5), 17.25, 0.03); A(clank(1700, 0.2), 18.9, 0.03)
A(swish(), 19.5, 0.04); A(run_steps(6, 0.17, 'wood', 6), 21.2, 0.035); A(fail(), 22.75, 0.025)
A(swish(), 23.9, 0.04); A(page_flip(0.2, 2), 25.4, 0.04); A(page_flip(0.2, 3), 25.75, 0.035); A(page_flip(0.2, 4), 26.1, 0.035); A(page_flip(0.2, 5), 26.45, 0.035)
A(run_steps(4, 0.42, 'stone', 7), 26.7, 0.025)
# ---- the pool: diving board snaps, the fall, the splash
A(whoosh(0.5), 27.64, 0.04); A(run_steps(3, 0.4, 'wood', 8), 27.8, 0.03); A(boing(200, 0.3), 29.4, 0.03); A(boing(190, 0.3), 29.8, 0.025)
A(snapwood(0.4), 30.1, 0.05); A(whoosh(0.7, False, 0.8), 30.2, 0.045); A(heartbreak(0.5), 30.2, 0.035); A(splash(1.0), 30.66, 0.05)
# ---- the gate: morning, "me espera no portão", 7 o'clock, shh
A(swish(), 30.94, 0.035); A(run_steps(4, 0.42, 'stone', 9), 31.0, 0.03); A(page_flip(0.2, 6), 33.9, 0.02); A(blip((660, 880)), 35.0, 0.02)
A(tick(True), 36.95, 0.04); A(tick(False), 37.2, 0.035); A(whoosh(0.3, False, 0.5), 37.55, 0.025)
# ---- the week: board flips, calling, the game, pulling
A(page_flip(0.3, 7), 38.85, 0.06); A(whoosh(0.4, True, 0.6), 39.65, 0.03)
A(page_flip(0.3, 8), 41.04, 0.06); A(blip((880, 1320)), 42.0, 0.03); A(blip((1320, 990)), 42.4, 0.025)
A(page_flip(0.3, 9), 43.06, 0.06); A(rustle(0.5), 44.1, 0.04); A(rustle(0.5), 44.7, 0.035); A(sigh(0.8), 45.3, 0.04)
A(plop(0.25), 46.0, 0.035); A(blip((660, 880)), 46.5, 0.02); A(murmur(1.4), 47.1, 0.035); A(sigh(0.7), 48.3, 0.03)
# ---- something strange: the eyes, the tower
A(pop(300, 700, 0.15), 49.3, 0.03); A(whoosh(0.3, False, 0.4), 51.95, 0.03); A(whoosh(0.3, False, 0.4), 52.9, 0.025)
A(magic_rise(1.0), 53.3, 0.03); A(tick(True), 54.75, 0.035); A(tick(False), 55.25, 0.03); A(whoosh(0.3, False, 0.4), 55.9, 0.025); A(whoosh(0.3, False, 0.4), 57.0, 0.025)
# ---- Thursday: listening, the 2nd and 3rd phrases light up
A(page_flip(0.3, 10), 57.75, 0.06); A(rustle(0.3), 59.1, 0.03); A(blip((990, 1320)), 60.7, 0.03); A(blip((1320, 1760)), 61.1, 0.03)
A(swish(), 61.8, 0.04); A(door_open(0.8), 63.9, 0.035); A(run_steps(3, 0.3, 'wood', 10), 66.0, 0.025); A(rattle(0.3, 18), 66.6, 0.03); A(thud(0.25, 120), 66.75, 0.035)
A(swish(), 67.72, 0.035); A(sparkle(0.5, 1760, 3, seed=1), 69.6, 0.015)
A(slurp(0.6), 71.6, 0.02); A(swish(), 72.76, 0.035); A(murmur(1.0), 73.6, 0.02)
# ---- the clock holds them: threads, hands ticking, prisoners
A(magic_rise(1.2), 74.95, 0.035); A(hum(1.6, 62), 75.0, 0.03); A(tick(True), 76.9, 0.04); A(tick(False), 77.4, 0.035)
A(sigh(0.8), 78.6, 0.03); A(hum(1.0, 58), 79.9, 0.03); A(rattle(0.4, 14), 80.0, 0.025)
A(blip((660, 880)), 80.9, 0.02); A(blip((740, 990)), 81.8, 0.02); A(blip((880, 1320)), 82.7, 0.025); A(whoosh(0.6, True, 0.4), 83.5, 0.025)
# ---- the plan: cork board at night, strings
A(room_tone(2.3, 120, 600), 84.83, 0.02)
for t in [85.0, 85.2, 85.4, 85.6]: A(pop(380, 700, 0.06), t, 0.025)
A(scrape(0.5), 86.0, 0.03); A(scrape(0.4), 86.4, 0.025); A(swish(), 86.9, 0.03)
# ---- Friday: the cone, the key
A(page_flip(0.3, 11), 87.18, 0.06); A(rustle(0.3), 88.7, 0.03); A(click(1800), 90.0, 0.04); A(sparkle(0.6, 1568, 4, seed=2), 90.5, 0.02)
# ---- 7 o'clock (bell 1): the tower gate, the blue door, the 7th step
A(chime7(4, 0.45), 91.1, 0.035); A(run_steps(3, 0.3, 'stone', 11), 91.75, 0.03); A(rattle(0.5, 10), 92.4, 0.03)
A(whoosh(0.3, False, 0.4), 93.1, 0.02); A(click(2000), 94.7, 0.04); A(door_open(0.9), 95.0, 0.04)
A(run_steps(2, 0.3, 'wood', 12), 95.75, 0.03); A(whoosh(0.4, True, 0.6), 96.2, 0.03); A(thud(0.25, 110), 96.7, 0.04); A(run_steps(2, 0.3, 'wood', 13), 96.9, 0.025)
# ---- up top: gears, grabbing the hands, the clock STOPS (bell 2 + shockwave)
A(gears(3.2), 97.2, 0.03); A(whoosh(0.4), 98.1, 0.035); A(clank(900, 0.3), 98.3, 0.04); A(scrape(0.9), 99.2, 0.03)
A(shock(1.6), 101.0, 0.06); A(chord_bell((523, 659, 784, 1046)), 101.06, 0.035)
# ---- they wake: blink, the mayor sits and cries, Léo rubs his eyes, the heart comes back (bell 3)
A(whoosh(0.5, False, 0.5), 101.55, 0.03); A(sparkle(0.5, 1760, 3, seed=3), 103.0, 0.02); A(plop(0.3), 104.3, 0.035); A(sniff(0.25), 105.5, 0.03); A(sniff(0.25), 105.85, 0.025)
A(sparkle(0.5, 1568, 3, seed=4), 106.2, 0.015); A(rustle(0.6), 107.2, 0.03); A(run_steps(4, 0.16, 'stone', 14), 108.1, 0.035)
A(twinkle(2093), 109.8, 0.03); A(cartoon_laugh(3, 640, 5), 111.9, 0.02)
# ---- ending: dusk square, NPCs who talk, the wave
A(whoosh(0.6), 112.2, 0.045); A(murmur(2.5), 112.3, 0.03); A(cartoon_laugh(3, 700, 6), 115.3, 0.018); A(crowd_laugh(1.4, 6, 4), 116.5, 0.015); A(swish(), 117.45, 0.03)
T.L *= 1.7; T.R *= 1.7
print('peak', T.save('out/sfx.wav'))
