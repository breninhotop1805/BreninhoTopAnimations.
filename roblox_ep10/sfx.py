"""EP10 'Os bilhetes passarinho' — SFX timeline (Roblox library roblox_base/rsfx.py; nothing from the FNAF kit).
STANDARD effects only (his rule after EP07: no synthesized melodies/songs) — whooshes, steps, thuds, pops, page flips,
door, clock, cloth, crunch, bubbling pot, birds/room tone. Each sound marks ONE moment; no repeats in a row.
Max 3 bells: note becomes a bird (3.3), 601 birds (97.6), "até que enfim" (112.1). Everything low under the voice."""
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
D = 119.62; T = Timeline(D); A = T.add
# ---- ambiences (low): school yard birds/breeze, corridor/classroom room tone, night crickets in his room
for a, b in [(0.0, 0.97), (9.82, 12.53), (25.56, 27.57), (37.36, 40.07), (55.31, 58.91), (59.70, 69.36), (73.71, 91.55), (93.62, 119.62)]: A(breeze(b - a), a, 0.02)
for a, b in [(0.97, 5.02), (12.53, 13.48), (19.64, 23.96), (27.57, 34.72), (36.13, 37.36), (51.86, 54.55), (87.40, 89.0)]: A(room_tone(b - a), a, 0.022)
for a, b in [(5.02, 6.13), (8.02, 9.82), (13.48, 19.64), (23.96, 25.56), (45.04, 46.17), (47.22, 51.86)]: A(room_tone(b - a, 150, 700), a, 0.022)
for a, b in [(6.13, 8.02), (34.72, 36.13), (40.07, 45.04), (69.36, 73.71), (91.55, 93.62)]: A(crickets(b - a), a, 0.018)
A(birds(3.0, 2), 0.0, 0.03); A(birds(4.0, 6), 113.0, 0.025)
# ---- opening (strong): whoosh, kids' birds fluttering past, pencil, the note folds into a bird (bell 1), it flies off
A(whoosh(0.6), 0.0, 0.13); A(flock(1.0, 3, 1), 0.2, 0.05); A(run_steps(3, 0.36, 'stone', 1), 0.15, 0.04)
A(swish(), 0.93, 0.05); A(scribble(1.3, 3), 1.15, 0.06); A(pop(500, 300, 0.12), 2.75, 0.04); A(rustle(0.3), 2.85, 0.04)
A(crinkle(0.6, 2), 3.45, 0.07); A(chord_bell((784, 988, 1175, 1568)), 3.9, 0.04); A(flutter(1.2, 9, seed=3), 4.1, 0.06)
A(run_steps(2, 0.45, 'stone', 3), 5.1, 0.035); A(flutter(1.0, 10, seed=4), 5.1, 0.04); A(swish(), 6.09, 0.04); A(scribble(1.6, 5), 6.3, 0.05)
# ---- the locker: rattle, BURST, the flock pours out
A(rattle(0.45), 8.05, 0.06); A(rattle(0.3, 26), 8.3, 0.05); A(bang(0.4), 8.55, 0.06); A(flock(1.8, 6, 2), 8.55, 0.07); A(whoosh(0.8, True, 0.9), 8.6, 0.06)
A(whoosh(0.5), 9.78, 0.05); A(flock(2.0, 4, 3), 9.9, 0.035); A(cartoon_laugh(3, 700, 2), 11.6, 0.02); A(flutter(0.7, 13, seed=5), 11.8, 0.05)
# ---- the teacher, the letters, the door he never knocks on
A(scribble(0.8, 6), 12.6, 0.05); A(swish(), 13.44, 0.04); A(run_steps(5, 0.5, 'stone', 4), 13.5, 0.035); A(flock(2.4, 5, 4), 13.6, 0.035)
A(crinkle(0.5, 3), 16.25, 0.06); A(crinkle(0.4, 4), 17.0, 0.05); A(clank(900, 0.15), 17.95, 0.03); A(sigh(0.9), 18.7, 0.04)
# ---- the shy boy, the board, the principal and the janitor
A(pop(300, 500, 0.15), 19.7, 0.03); A(flutter(1.5, 9, seed=6), 19.9, 0.04); A(swish(), 21.18, 0.04); A(flock(2.2, 4, 5), 21.4, 0.035)
A(door_open(0.8), 23.95, 0.04); A(flutter(1.0, 7, seed=7), 24.4, 0.04);
for k in range(4): A(rustle(0.35), 25.7 + 0.5 * k, 0.03)
A(flutter(0.6, 9, seed=8), 26.85, 0.05); A(plop(0.2), 27.35, 0.03)
# ---- flashback: first day, the eraser, "obrigado"
A(magic_rise(0.7), 27.5, 0.035); A(scribble(1.4, 7), 27.8, 0.04); A(school_bell(0.6), 29.92, 0.035); A(scribble(0.6, 8), 30.0, 0.04)
A(swish(), 31.12, 0.04); A(plop(0.15), 31.6, 0.03); A(scribble(1.0, 9), 32.6, 0.05); A(page_flip(0.3, 2), 34.2, 0.04); A(cartoon_laugh(4, 600, 4), 34.0, 0.02)
A(page_flip(0.25, 3), 34.8, 0.03); A(page_flip(0.25, 4), 35.2, 0.03); A(page_flip(0.25, 5), 35.6, 0.03)
A(blip((660, 880)), 36.2, 0.025); A(cartoon_laugh(4, 820, 6), 37.4, 0.03); A(plop(0.3), 38.75, 0.035)
# ---- the box, the lock
A(rustle(0.4), 40.2, 0.04); A(page_flip(0.3, 6), 40.6, 0.03); A(sigh(1.0), 41.7, 0.045); A(thud(0.25, 110), 43.6, 0.04); A(door_open(0.6), 45.1, 0.03); A(click(2200), 45.75, 0.05)
# ---- the morning: the box is open
A(birds(1.0, 9), 46.2, 0.035); A(door_open(0.6), 47.25, 0.035); A(whoosh(0.4, False, 0.6), 47.55, 0.04)
# ---- Monday / Wednesday / Friday
A(page_flip(0.3, 7), 48.58, 0.06); A(run_steps(4, 0.45, 'stone', 5), 49.4, 0.035); A(flock(2.4, 4, 6), 49.4, 0.04)
A(murmur(1.3), 51.9, 0.04); A(boing(220, 0.35), 53.2, 0.03)
A(page_flip(0.3, 8), 54.59, 0.06); A(flock(1.0, 6, 7), 55.35, 0.05); A(flock(2.8, 6, 8), 56.1, 0.045)
A(page_flip(0.3, 9), 58.95, 0.06); A(flock(1.4, 8, 9), 59.74, 0.06); A(whoosh(0.7, True, 0.7), 60.9, 0.05); A(flock(2.6, 8, 10), 61.0, 0.05)
# ---- she isn't bothered: one on her finger, the boy swatting, crumbs, the feather at night
A(flutter(0.8, 7, seed=11), 63.55, 0.05); A(twinkle(2093), 64.3, 0.015); A(flutter(1.5, 14, seed=12), 65.2, 0.05); A(fail(), 66.0, 0.03)
A(rustle(0.4), 67.6, 0.04); A(crumbs(0.7), 68.15, 0.06); A(flutter(1.0, 9, seed=13), 68.4, 0.04)
A(door_open(0.8), 69.4, 0.04); A(run_steps(4, 0.42, 'wood', 6), 69.6, 0.035); A(whoosh(0.4, False, 0.5), 71.6, 0.04); A(sparkle(0.5, 1760, 3, seed=1), 72.4, 0.015)
# ---- Friday recess: she stops, looks up, WHISTLES; the pink flock pours from the roof
A(school_bell(0.8), 73.72, 0.04); A(run_steps(6, 0.2, 'stone', 7), 73.9, 0.035); A(cartoon_laugh(3, 760, 7), 74.2, 0.02)
A(run_steps(3, 0.4, 'stone', 8), 75.0, 0.03); A(whoosh(0.4, True, 0.6), 76.79, 0.03); A(whistle(0.7), 77.95, 0.09)
A(flutter(0.8, 6, seed=14), 78.7, 0.04); A(whoosh(0.9, False, 0.8), 79.86, 0.06); A(flock(2.0, 6, 15), 79.9, 0.06)
A(flock(1.4, 8, 16), 81.5, 0.06); A(whoosh(0.7), 82.84, 0.06); A(flock(1.0, 8, 17), 82.9, 0.07); A(flock(2.2, 6, 18), 83.75, 0.05); A(boing(260, 0.4), 83.85, 0.03)
# ---- her notes, flying too high to see; feathers on his sill
A(sigh(0.6), 86.2, 0.03); A(scribble(1.4, 10), 87.6, 0.04); A(whoosh(1.2, True, 0.5), 89.05, 0.05); A(flock(2.0, 4, 19), 89.6, 0.03)
A(whoosh(0.5, False, 0.4), 91.6, 0.03); A(whoosh(0.5, False, 0.4), 92.0, 0.025)
# ---- the two flocks meet: 601 birds swirling (bell 2), the whole school looks up, the teacher lets go
A(flock(1.0, 4, 20), 93.7, 0.04); A(magic_rise(1.6), 94.8, 0.03); A(flock(2.8, 8, 21), 94.8, 0.05)
A(chord_bell((659, 784, 988, 1319)), 97.65, 0.04); A(flock(2.2, 10, 22), 97.6, 0.06); A(murmur(2.2), 99.86, 0.05); A(crowd_laugh(1.4, 7, 3), 101.0, 0.02)
A(crinkle(0.6, 5), 102.3, 0.05); A(flock(2.2, 6, 23), 102.4, 0.05); A(sigh(0.7), 103.3, 0.03)
# ---- "em mãos": note 302 (bell 3 on "até que enfim")
A(run_steps(3, 0.36, 'stone', 9), 104.8, 0.035); A(rustle(0.5), 106.1, 0.04); A(crinkle(0.4, 6), 106.8, 0.05); A(swish(), 107.66, 0.04); A(crinkle(0.3, 7), 108.7, 0.04)
A(pop(420, 900, 0.1), 109.5, 0.03); A(crinkle(0.7, 8), 110.9, 0.05); A(chord_bell((784, 988, 1175, 1568)), 112.1, 0.04); A(sparkle(0.6, 1568, 4, seed=2), 112.2, 0.015)
# ---- ending: the school at sunset; the shy boy hands his note; one bird; two birds meet
A(whoosh(0.6), 113.0, 0.05); A(flock(1.0, 4, 24), 113.1, 0.03); A(crinkle(0.4, 9), 114.6, 0.04); A(flutter(1.0, 6, seed=25), 115.9, 0.05)
A(flutter(2.4, 7, seed=26), 117.0, 0.04); A(flutter(2.4, 8, seed=27), 117.1, 0.035); A(twinkle(2349), 118.6, 0.015)
T.L *= 1.7; T.R *= 1.7
print('peak', T.save('out/sfx.wav'))
