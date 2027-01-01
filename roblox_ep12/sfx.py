"""EP12 'Comando de admin' — SFX timeline (Roblox library roblox_base/rsfx.py; nothing from the FNAF kit).
STANDARD effects only — whooshes, UI blips, typing, steps, page flips, plops, glitches, rustle. Each sound marks ONE moment.
Max 3 bells: /descansar created (99.2), her smile (108.3), the ending (116.0). Everything low under the voice."""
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
D = 117.15; T = Timeline(D); A = T.add
OUT = [(0, 9.79), (26.68, 27.8), (33.55, 57.24), (93.3, 96.81)]
for a, b in OUT: A(breeze(b - a), a, 0.02)
for a, b in [(9.79, 26.68), (27.8, 33.55), (57.24, 93.3), (96.81, 99.16)]: A(room_tone(b - a, 140, 800), a, 0.02)
A(birds(3.0, 2), 0.0, 0.022); A(birds(3.0, 5), 95.22, 0.02); A(crickets(18.0), 99.16, 0.013)
# opening: walk-in, badges pop on the parents, the command list
A(whoosh(0.6), 0.0, 0.11); A(run_steps(3, 0.42, 'stone', 1), 0.1, 0.035)
A(pop(500, 1200, 0.1), 1.35, 0.04); A(pop(560, 1300, 0.1), 1.6, 0.04)
A(swish(), 2.64, 0.035); A(blip((880, 1320)), 2.9, 0.025); A(swish(), 3.74, 0.03); A(murmur(1.0), 3.9, 0.02)
A(whoosh(0.4, True, 0.6), 4.97, 0.03); A(blip((660, 880)), 6.4, 0.02); A(blip((740, 990)), 6.7, 0.02)
A(swish(), 7.35, 0.03); A(sparkle(0.5, 1760, 3, seed=1), 8.7, 0.015)
# bath command: typing, ENTER, teleport, shower
A(typing(1.1), 9.85, 0.035); A(blip((990, 1320)), 11.35, 0.03)
A(magic_rise(0.8), 12.0, 0.035); A(whoosh(0.4, True, 1.2), 12.3, 0.04); A(pop(380, 900, 0.12), 13.15, 0.04); A(water(1.4), 13.7, 0.035); A(boing(220, 0.35), 13.75, 0.025)
A(rustle(0.6), 14.6, 0.03); A(typing(0.8), 15.7, 0.03); A(zip_(0.3), 17.35, 0.035); A(murmur(1.2), 17.9, 0.02)
# grandma: eat in 10 s
A(pop(500, 1200, 0.1), 20.2, 0.035); A(blip((990, 1320)), 21.5, 0.03)
for k in range(7): A(clank(1900 + 150 * (k % 3), 0.12), 21.95 + k * 0.17, 0.02)
A(tick_fast(1.0, 9), 23.25, 0.03); A(sparkle(0.6, 1568, 4, seed=2), 26.5, 0.02)
# Monday: the phone left on the sideboard, sneaking, the birthday password
A(page_flip(0.3, 1), 26.72, 0.05); A(run_steps(2, 0.35, 'wood', 2), 27.9, 0.025); A(click(1800), 28.45, 0.035); A(run_steps(4, 0.35, 'wood', 3), 29.0, 0.025)
A(run_steps(3, 0.28, 'wood', 4), 30.2, 0.015); A(click(2200), 30.75, 0.03)
for k, t in enumerate([31.25, 31.45, 31.65, 31.88]): A(click(2600 + 100 * k), t, 0.025)
A(swish(), 32.14, 0.03); A(blip((880, 1320)), 33.0, 0.035)
# Tuesday: holidays — the school shrinks away; teachers frozen with chalk
A(page_flip(0.3, 2), 33.6, 0.05); A(typing(1.0), 34.4, 0.03); A(blip((990, 1320)), 35.6, 0.03)
A(shock(1.2), 36.5, 0.035); A(whoosh(1.0, False, 0.5), 36.6, 0.035); A(sparkle(0.7, 1568, 5, seed=3), 37.0, 0.015)
A(murmur(1.6), 38.0, 0.02); A(scribble(0.8, 3), 40.7, 0.025)
# Wednesday: pizza rain over the city, the mayor's window, the calabresa in his mouth
A(page_flip(0.3, 3), 41.68, 0.05); A(typing(0.9), 42.3, 0.03); A(blip((990, 1320)), 43.6, 0.03)
A(whoosh(0.6, False, 0.7), 44.03, 0.04)
for k, t in enumerate([44.3, 44.6, 45.0, 45.3, 45.7, 46.1, 47.0, 47.9]): A(plop(0.25), t, 0.016 + 0.004 * (k % 2), pan=0.5 * ((k % 3) - 1))
A(murmur(1.6), 45.0, 0.025); A(door_open(0.8), 46.4, 0.035); A(pop(300, 700, 0.15), 47.7, 0.025)
A(whoosh(0.5, False, 0.6), 48.9, 0.03); A(chew(4, 0.18), 49.75, 0.035)
# Thursday: everything freezes / lags
A(page_flip(0.3, 4), 51.2, 0.05); A(run_steps(4, 0.4, 'stone', 5), 51.4, 0.02); A(glitch(0.3, 1), 52.95, 0.04); A(glitch(0.25, 2), 53.3, 0.03)
A(whoosh(0.5, True, 0.6), 53.6, 0.035); A(glitch(0.3, 3), 54.4, 0.03); A(glitch(0.2, 4), 55.45, 0.035); A(glitch(0.25, 5), 56.2, 0.03)
# Friday night: fear, the list, can't fix it
A(page_flip(0.3, 5), 57.28, 0.05); A(heart(3, 0.55), 58.4, 0.04); A(blip((660, 880)), 60.5, 0.025); A(swish(), 61.9, 0.025)
A(typing(1.0), 63.15, 0.03); A(fail(), 64.75, 0.025); A(swish(), 65.65, 0.03)
A(whoosh(0.3, True, 1.4), 67.85, 0.03); A(sigh(0.8), 68.6, 0.03); A(scribble(1.0, 4), 69.9, 0.025); A(sigh(0.8), 71.0, 0.025); A(pop(420, 1000, 0.1), 71.5, 0.025)
A(magic_rise(1.0), 72.4, 0.03); A(whoosh(0.6, False, 0.4), 74.85, 0.03)
# searching for HER commands: nothing
A(typing(1.0), 77.85, 0.03); A(fail(), 79.45, 0.025); A(whoosh(0.5, False, 0.5), 80.1, 0.025); A(pop(500, 1200, 0.1), 82.25, 0.03)
A(snore_cartoon(1.4), 85.9, 0.015); A(clank(1700, 0.2), 88.6, 0.025); A(clank(2100, 0.2), 89.1, 0.02); A(sigh(0.7), 90.6, 0.025)
# undo everything: the city back to normal
A(whoosh(0.8, False, 0.6), 92.55, 0.035); A(sparkle(0.6, 1568, 4, seed=5), 92.9, 0.015); A(magic_rise(0.9), 94.06, 0.03); A(crowd_laugh(1.2, 5, 4), 94.9, 0.012)
A(run_steps(4, 0.42, 'stone', 6), 95.3, 0.02)
# the new command (bell 1), the phone falls, she sleeps, the blanket (bell 2), the ending (bell 3)
A(typing(1.6), 96.9, 0.03); A(chord_bell((523, 659, 784, 1046)), 99.2, 0.03); A(typing(1.0), 99.9, 0.025); A(blip((990, 1320)), 101.0, 0.025)
A(run_steps(3, 0.4, 'wood', 7), 102.0, 0.02); A(whoosh(0.3, False, 0.4), 103.5, 0.02); A(click(1500), 103.84, 0.04); A(thud(0.2, 150), 103.86, 0.025)
A(sigh(1.0), 105.2, 0.02); A(twinkle(2093), 108.3, 0.025); A(rustle(0.9), 110.1, 0.035); A(rustle(0.6), 110.9, 0.025)
A(sparkle(0.5, 1760, 3, seed=6), 111.6, 0.012); A(swish(), 113.36, 0.025); A(celesta(784, 1.2), 116.0, 0.025)
T.L *= 1.7; T.R *= 1.7
print('peak', T.save('out/sfx.wav'))
