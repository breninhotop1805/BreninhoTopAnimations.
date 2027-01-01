"""EP09 'Os monstros' — SFX timeline (Roblox library roblox_base/rsfx.py; nothing from the FNAF kit).
STANDARD effects only (his rule after EP07: no synthesized melodies/songs) — whooshes, steps, thuds, pops, page flips,
door, clock, cloth, crunch, bubbling pot, birds/room tone. Each sound marks ONE moment; no repeats in a row.
Max 3 bells: "Gorvo" (19.6), "entendeu" (81.0), "companhia" (120.0). Everything low under the voice."""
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
D = 121.79; T = Timeline(D); A = T.add
# ---- ambiences (low): night crickets in the bedroom, party murmur, street birds, kitchen room tone
for a, b in [(0.0, 2.46), (4.21, 7.59), (19.54, 53.15), (53.15, 70.46), (79.88, 106.17)]: A(crickets(b - a), a, 0.02)
for a, b in [(2.46, 4.21), (7.59, 13.83), (115.88, 120.01)]: A(room_tone(b - a), a, 0.025)
A(birds(2.9, 3), 13.83, 0.03); A(murmur(2.9), 16.7, 0.035); A(room_tone(9.0), 70.46, 0.025); A(birds(9.6, 5), 106.17, 0.025)
# ---- opening: switch click + whoosh + the eyes under the bed
A(whoosh(0.6), 0.0, 0.14); A(click(2000), 0.05, 0.05); A(swish(), 0.93, 0.06)
for k in range(3): A(pop(300 + 80 * k, 700, 0.07), 1.15 + 0.25 * k, 0.04)
A(slurp(0.9), 2.6, 0.06); A(cartoon_laugh(3, 900, 1), 2.7, 0.025, -0.4); A(rumble(0.9), 4.6, 0.08); A(rumble(0.7), 5.5, 0.06); A(roar(0.7), 6.1, 0.05); A(sigh(0.8), 7.0, 0.05)
A(coins(10, 0.08), 7.7, 0.05); A(pop(500, 1300), 9.0, 0.05); A(slurp(0.8), 9.9, 0.05); A(boing(180, 0.5), 10.8, 0.04); A(thud(0.3, 60), 11.8, 0.07); A(thud(0.3, 65), 12.4, 0.06); A(fail(), 12.9, 0.04)
A(whoosh(0.5), 13.83, 0.06); A(coins(6, 0.1), 15.1, 0.04); A(page_flip(0.3, 2), 15.6, 0.04); A(whoosh(0.5, True, 0.8), 16.7, 0.06); A(crowd_laugh(1.6, 9, 2), 17.8, 0.035); A(pop(600, 1400), 18.2, 0.04)
# ---- Gorvo: reveal (bell 1), purple, three eyes, THUNDER voice
A(magic_rise(0.6), 19.0, 0.04); A(chord_bell((523, 659, 784, 1046)), 19.6, 0.05); A(swish(), 21.13, 0.05)
for k in range(3): A(pop(700 + 100 * k, 1500, 0.06), 21.8 + 0.18 * k, 0.035)
A(roar(1.3), 22.85, 0.11); A(crack(0.9), 22.9, 0.07)
# ---- the week
A(page_flip(0.3, 3), 24.1, 0.06); A(run_steps(3, 0.2, 'wood', 1), 25.0, 0.05); A(boing(260, 0.4), 25.6, 0.04); A(snore_cartoon(1.2), 26.7, 0.04)
A(page_flip(0.3, 5), 27.42, 0.06); A(breath_in(0.9), 28.3, 0.04); A(roar(0.5), 29.6, 0.05); A(blip((660, 880)), 31.0, 0.03); A(fail(), 32.0, 0.04)
A(page_flip(0.3, 7), 32.64, 0.06); A(clank(3400, 0.25), 33.7, 0.04); A(cartoon_laugh(5, 520, 3), 34.9, 0.045)
A(page_flip(0.3, 9), 36.24, 0.06)
for k in range(6): A(click(1800 + 200 * (k % 2)), 37.0 + 0.32 * k, 0.03)
A(click(2200), 40.6, 0.04); A(fanwhir(1.0), 40.7, 0.05)
A(page_flip(0.3, 11), 41.73, 0.06); A(bang(0.5), 42.5, 0.07); A(whoosh(0.8, False, 0.5), 42.55, 0.06); A(run_steps(3, 0.42, 'wood', 4), 43.0, 0.05)
A(thud(0.3, 55), 44.65, 0.06); A(swish(), 45.3, 0.04); A(sparkle(0.5, 1760, 4, seed=1), 46.6, 0.025); A(whoosh(0.4, False, 0.6), 47.7, 0.04)
A(thud(0.25, 90), 49.1, 0.05); A(blah(1.2, 110), 50.3, 0.035); A(rip(0.2), 52.0, 0.03); A(fail(), 52.4, 0.04)
# ---- Friday: everything he tries
A(page_flip(0.3, 13), 53.2, 0.06); A(thud(0.2, 80), 54.5, 0.05); A(whoosh(0.5), 55.5, 0.07); A(rustle(0.5), 55.5, 0.05); A(roar(0.6), 56.6, 0.06); A(whoosh(0.4, True, 1.2), 57.95, 0.06); A(rustle(0.6), 58.0, 0.05)
A(blah(1.4, 330), 58.9, 0.04); A(crickets(0.7), 60.55, 0.03); A(plop(0.4), 61.6, 0.05); A(sigh(1.0), 62.2, 0.05); A(sparkle(0.5, 1046, 3, seed=2), 63.6, 0.02)
A(sniff(), 65.2, 0.04); A(swish(), 67.55, 0.04); A(blip((440, 660)), 68.8, 0.03)
# ---- what he noticed
A(click(2000), 70.5, 0.04); A(room_tone(1.4), 71.9, 0.02); A(clank(1700, 0.3), 73.4, 0.04); A(clank(1500, 0.3), 73.7, 0.035); A(sigh(0.9), 75.8, 0.04)
A(door_open(0.9), 77.25, 0.06); A(clank(1200, 0.2), 79.1, 0.03); A(tick_fast(1.1, 6), 79.9, 0.03)
A(chord_bell((659, 784, 988, 1319)), 81.0, 0.045); A(magic_rise(0.5), 80.98, 0.03); A(heart(2, 0.55), 82.0, 0.04); A(tick(True), 84.0, 0.03); A(tick(False), 84.5, 0.03); A(tick(True), 85.0, 0.03)
A(tick(False), 86.0, 0.025); A(tick(True), 87.0, 0.025); A(sigh(0.8), 88.4, 0.04)
# ---- the contract, the request, the story, the dark
A(tick_fast(1.8, 10), 90.1, 0.03); A(rustle(0.4), 92.0, 0.05); A(rip(0.5), 93.55, 0.08); A(sparkle(0.4, 1318, 3, seed=3), 93.9, 0.02); A(plop(0.3), 94.7, 0.05); A(blip((523, 659)), 98.7, 0.03)
A(page_flip(0.3, 15), 99.5, 0.04); A(magic_rise(0.8), 101.62, 0.03); A(click(1600), 104.0, 0.05); A(snore_cartoon(1.2), 104.6, 0.03)
# ---- morning: the boss, the blanket, the watch, he leaves
A(bang(0.5), 106.2, 0.07); A(run_steps(4, 0.38, 'wood', 7), 106.6, 0.05); A(rustle(0.8), 109.0, 0.04); A(thud(0.2, 70), 111.15, 0.04); A(swish(), 111.98, 0.03); A(sparkle(0.4, 1568, 3, seed=4), 112.9, 0.02)
A(run_steps(4, 0.42, 'wood', 9), 114.4, 0.045); A(door_open(0.8), 115.3, 0.04)
# ---- the end: the town at night; a scream fed; companionship (bell 3)
A(whoosh(0.6), 115.9, 0.06); A(slurp(0.8), 118.0, 0.05); A(cartoon_laugh(3, 900, 5), 118.1, 0.02); A(chord_bell((784, 988, 1175, 1568)), 120.05, 0.045); A(clank(1700, 0.2), 120.6, 0.03); A(pop(420, 1100), 121.2, 0.035)
T.L *= 1.7; T.R *= 1.7
print('peak', T.save('out/sfx.wav'))
