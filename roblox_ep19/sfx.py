"""EP19 "Mãos grudadas" — SFX timeline (rsfx only). Each sound marks ONE moment. Bells (max 3): 3.58 (mãos grudam), 6.50 (a minha grudou), 105.5 (não quero soltar)."""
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
def shutter():  # old camera: mechanical click-clack + tiny wind-on whir
    a = clank(1500, 0.05); b = clank(1100, 0.06); n = bp(noise(0.05), 2000, 8000)[:int(0.05 * SR)] * np.hanning(int(0.05 * SR)); out = np.zeros(int(0.45 * SR)); out[:len(a)] += a; out[:len(n)] += 0.6 * n; i = int(0.07 * SR); out[i:i + len(b)] += 0.8 * b
    w = whir(0.22) * 0.5; i = int(0.18 * SR); out[i:i + len(w)] += w; return norm(out, 0.5)
def flashpop(): t = tt(0.4); y = bp(noise(0.4), 3000, 9000)[:len(t)] * np.exp(-t / 0.03) + 0.3 * osc(3200 - 2000 * t / 0.4, 0.4) * np.exp(-t / 0.12); return norm(y, 0.4)
def waves(d=4.0):
    t = tt(d); y = lp(noise(d), 900)[:len(t)] * (0.35 + 0.65 * (0.5 - 0.5 * np.cos(2 * np.pi * t / 3.2)) ** 2) + 0.3 * bp(noise(d), 2000, 6000)[:len(t)] * (0.5 - 0.5 * np.cos(2 * np.pi * t / 3.2)) ** 4
    return norm(fade(y, 0.3, 0.4), 0.5)
# ---------------- EP18 sounds ----------------
def crow(d=1.9):  # rooster "co-co-ri-cóóó": 4 syllables, last one long and bending, nasal formant buzz
    out = np.zeros(int(d * SR)); syl = [(0.0, 0.16, 620, 700), (0.2, 0.16, 700, 760), (0.42, 0.22, 820, 980), (0.7, 1.05, 1000, 760)]
    for a, l, f0, f1 in syl:
        t = tt(l); f = f0 + (f1 - f0) * (t / l) ** 0.7; f = f * (1 + 0.03 * np.sin(2 * np.pi * 7 * t)); y = sum(osc(f * k, l) * (0.9 ** k) for k in range(1, 9)); y = bp(y, 500, 4200) * np.sin(np.pi * t / l) ** 0.5
        i = int(a * SR); out[i:i + len(y)] += y[:len(out) - i]
    return norm(fade(out, 0.01, 0.15), 0.7)
def peep(f=3200, d=0.12): t = tt(d); fr = f * (1 + 0.25 * np.sin(np.pi * t / d)); return norm(osc(fr, d) * np.sin(np.pi * t / d) ** 2, 0.4)
def peeps(n=4, gap=0.22):
    out = np.zeros(int((n * gap + 0.2) * SR)); r = np.random.default_rng(2)
    for k in range(n): p = peep(2800 + 700 * r.random(), 0.1 + 0.05 * r.random()); i = int(k * gap * SR); out[i:i + len(p)] += p
    return norm(out, 0.45)
def cluck(n=3, gap=0.16):
    out = np.zeros(int((n * gap + 0.25) * SR))
    for k in range(n):
        d = 0.09; t = tt(d); y = sum(osc(420 * k2, d) / k2 for k2 in (1, 2, 3, 4)) * np.exp(-t / 0.03) + 0.3 * bp(noise(d), 800, 3000)[:len(t)] * np.exp(-t / 0.02); i = int(k * gap * SR); out[i:i + len(y)] += y
    return norm(lp(out, 3500), 0.45)
def eggcrack(d=0.35):
    t = tt(d); y = bp(noise(d), 2500, 9000)[:len(t)] * np.exp(-t / 0.03) + 0.6 * bp(noise(d), 800, 3000)[:len(t)] * (np.abs(np.sin(2 * np.pi * 30 * t)) > 0.8) * np.exp(-t / 0.12); return norm(y, 0.5)
def sneeze(d=0.9):  # "a-a-ATCHIM": inhale riser then burst
    t = tt(d); inh = bp(noise(d), 600, 2500)[:len(t)] * np.clip(t / 0.5, 0, 1) ** 2 * (t < 0.5); burst = bp(noise(d), 300, 6000)[:len(t)] * np.exp(-np.clip(t - 0.5, 0, None) / 0.12) * (t >= 0.5); return norm(fade(0.4 * inh + burst, 0.02, 0.1), 0.6)
def hiss(d=1.0): t = tt(d); y = bp(noise(d), 3000, 9000)[:len(t)] * np.exp(-t / 0.4); return norm(fade(y, 0.01, 0.2), 0.4)
def crackle(d=3.0, seed=1):
    r = np.random.default_rng(seed); out = 0.25 * lp(noise(d), 500)[:int(d * SR)]
    for k in range(int(d * 30)): c = bp(noise(0.015), 1500, 6000)[:int(0.015 * SR)] * r.random(); i = int(r.random() * (d - 0.02) * SR); out[i:i + len(c)] += c
    return norm(fade(out, 0.2, 0.3), 0.4)
def hoot(d=0.9): t = tt(d); env = np.sin(np.pi * np.clip(t / 0.3, 0, 1)) * (t < 0.3) + 0.8 * np.sin(np.pi * np.clip((t - 0.4) / 0.45, 0, 1)) * (t >= 0.4); return norm(lp(osc(380 - 30 * t, d) * env, 1200), 0.4)
def growl(d=1.0): t = tt(d); y = sum(osc((95 + 15 * np.sin(2 * np.pi * 4 * t)) * k, d) / k for k in (1, 2, 3, 4)) * (0.6 + 0.4 * np.abs(np.sin(2 * np.pi * 11 * t))); return norm(fade(lp(y, 1500), 0.08, 0.25), 0.5)
def cackle(n=6, gap=0.13):
    out = np.zeros(int((n * gap + 0.3) * SR))
    for k in range(n):
        d = 0.11; t = tt(d); f = 900 - 300 * t / d + 60 * k % 3; y = sum(osc(f * k2, d) / k2 for k2 in (1, 2, 3)) * np.sin(np.pi * t / d); i = int(k * gap * SR); out[i:i + len(y)] += y
    return norm(bp(out, 500, 4000), 0.45)
def firework(d=1.4, seed=0):
    t = tt(d); r = np.random.default_rng(seed); y = lp(noise(d), 600)[:len(t)] * np.exp(-t / 0.15) * 1.2
    for k in range(20): c = bp(noise(0.03), 3000, 9000)[:int(0.03 * SR)] * r.random(); i = int((0.15 + 0.9 * r.random()) * SR); y[i:i + len(c)] += 0.4 * c
    return norm(y, 0.6)
def lamp_on(): return norm(clank(900, 0.12) + 0.6 * np.pad(hum(0.5, 60), (0, 0))[:int(0.12 * SR)], 0.5)
D = 106.76; T = Timeline(D); A = T.add
# ambience: school yard/corridor murmur (low), classroom tone, cafeteria simmer, night (flashback)
for a, b in [(0, 4.2), (10.2, 12.9), (12.9, 17.1), (19.6, 27.2), (27.2, 32.6), (42.7, 44.6), (48.6, 53.3), (62.4, 66.1), (76.6, 93.3), (97.7, 104.0)]: A(murmur(b - a), a, 0.006)
A(birds(17.0, 5), 0.0, 0.008); A(birds(10.0, 7), 48.6, 0.008); A(birds(16.0, 3), 76.6, 0.007)
for a, b in [(4.2, 10.2), (32.6, 37.5), (54.1, 62.4), (69.2, 74.8)]: A(room_tone(b - a), a, 0.010)
A(simmer(3.8), 38.4, 0.012); A(crickets(1.8), 74.84, 0.010)
# 0–3.6 strong start: whoosh + steps, hearts pop, the first SNAP
A(whoosh(0.6), 0.0, 0.10); A(run_steps(3, 0.3, 'stone', 1), 0.05, 0.018); A(cheer(1.2, 2), 0.5, 0.008)
A(swish(), 1.03, 0.03); A(heart(2, 0.45), 1.3, 0.016); A(sparkle(0.6, 1568, 5, seed=2), 1.6, 0.008)
A(magic_rise(0.8), 2.8, 0.02); A(chord_bell(), 3.58, 0.012); A(pop(500, 1200, 0.09), 3.60, 0.03)
# classroom: chalk, the stick, Bia
A(swish(), 4.22, 0.025); A(chalk(1.4, 1), 4.4, 0.02); A(magic_rise(0.6), 5.95, 0.016); A(chord_bell((659, 880, 1047, 1319), 0.06), 6.50, 0.010); A(boing(240, 0.4), 6.58, 0.012)
A(swish(), 7.0, 0.025); A(hiss(0.8), 8.9, 0.016); A(whoosh(0.4, True, 0.7), 8.96, 0.02); A(fail(0.5), 9.7, 0.014)
# fear in the corridor, PE teacher + lunch lady
A(whoosh(0.5), 10.25, 0.03); A(run_steps(6, 0.22, 'stone', 3), 10.6, 0.016); A(shock(0.8), 12.1, 0.008)
A(whistle(0.7), 13.2, 0.012); A(clank(1400, 0.2), 14.7, 0.02); A(clank(1500, 0.2), 15.1, 0.015)
A(pop(600, 1300, 0.08), 16.1, 0.025); A(cheer(1.4, 5), 16.3, 0.008); A(whistle(0.6), 17.2, 0.010); A(run_steps(4, 0.3, 'stone', 5), 17.3, 0.014)
A(clank(1300, 0.2), 18.2, 0.02); A(clank(1250, 0.2), 18.9, 0.016)
# the 9th grade couple + fire truck
A(heart(2, 0.5), 19.7, 0.014); A(heartbreak(0.6), 20.82, 0.02); A(siren(2.6), 21.4, 0.010); A(scrape(0.6), 22.3, 0.02); A(rattle(0.6, 14), 23.0, 0.014); A(sigh(0.8), 23.4, 0.012)
A(page_flip(0.32, 2), 23.9, 0.05); A(sparkle(0.6, 1760, 4, seed=3), 24.4, 0.008); A(rustle(0.6), 25.2, 0.02); A(cartoon_laugh(3, 600, 2), 26.4, 0.008)
# Bia hates me
A(run_steps(3, 0.35, 'stone', 6), 27.3, 0.014); A(whoosh(0.6, False, 0.5), 28.24, 0.025); A(cartoon_laugh(3, 700, 4), 28.9, 0.010); A(sigh(0.8), 29.0, 0.010)
A(run_steps(3, 0.3, 'stone', 7), 29.45, 0.014); A(blah(1.2, 240), 30.3, 0.010); A(blah(1.3, 260), 31.2, 0.012); A(whoosh(0.35, True, 1.0), 31.68, 0.03)
A(hum(2.6, 220), 32.7, 0.008); A(heart(3, 0.5), 33.2, 0.016)
A(shock(1.0), 35.64, 0.014); A(crowd_laugh(1.4, 10, 6), 35.8, 0.012); A(boing(200, 0.4), 36.0, 0.008)
# the week: Monday lunch, Tuesday ballet, Wednesday football, Thursday exam
A(page_flip(0.32, 3), 37.6, 0.05); A(chew(4, 0.18), 39.0, 0.025); A(clank(1800, 0.15), 39.6, 0.016)
A(clank(2000, 0.12), 40.35, 0.02); A(rattle(0.8, 20), 40.6, 0.012); A(clank(2100, 0.12), 41.3, 0.02)
A(page_flip(0.32, 4), 42.05, 0.05); A(scrape(0.6), 42.9, 0.018); A(run_steps(4, 0.32, 'wood', 1), 43.0, 0.016); A(door_open(0.9), 44.0, 0.012)
A(whoosh(0.6, True, 0.8), 44.6, 0.03); A(sparkle(0.5, 1760, 4, seed=5), 44.9, 0.006); A(boing(260, 0.4), 45.38, 0.016)
A(thud(0.3, 80), 46.0, 0.02); A(thud(0.3, 75), 46.12, 0.018); A(thud(0.3, 70), 46.26, 0.018); A(sparkle(0.6, 2093, 5, down=True, seed=6), 46.6, 0.006)
A(page_flip(0.32, 5), 47.95, 0.05); A(run_steps(5, 0.3, 'stone', 2), 48.7, 0.016); A(sigh(0.8), 49.4, 0.010)
A(thud(0.2, 120), 50.78, 0.03); A(whoosh(0.5, True, 0.8), 50.82, 0.03); A(rustle(0.5), 51.18, 0.03); A(cheer(1.6, 4), 51.3, 0.012); A(blip((660, 990)), 51.42, 0.02)
A(whoosh(0.4, True, 0.6), 52.2, 0.025); A(thud(0.35, 65), 52.5, 0.025); A(cartoon_laugh(4, 650, 3), 52.6, 0.010)
A(page_flip(0.32, 6), 53.45, 0.05); A(page_flip(0.3, 7), 54.45, 0.04); A(click(2600), 55.02, 0.03); A(clank(2400, 0.1), 55.12, 0.02)
A(swish(), 55.81, 0.02); A(whoosh(0.4, False, 0.5), 56.84, 0.02); A(scribble(2.2, 3), 57.7, 0.03)
A(scribble(0.5, 4), 60.2, 0.03); A(blip((880, 1320)), 60.5, 0.02); A(cheer(1.6, 8), 61.35, 0.012); A(pop(700, 1500, 0.08), 61.4, 0.02)
# strange things
A(hum(3.6, 110), 62.5, 0.008); A(run_steps(5, 0.4, 'stone', 8), 62.6, 0.012); A(blah(1.4, 250), 64.6, 0.010)
A(scrape(0.6), 66.4, 0.015); A(simmer(1.0), 68.2, 0.008); A(sparkle(0.6, 1568, 4, seed=7), 68.4, 0.006)
A(page_flip(0.32, 8), 69.8, 0.05); A(magic_rise(1.0), 70.84, 0.016); A(heart(2, 0.5), 71.2, 0.012); A(boing(300, 0.35), 73.5, 0.010)
A(whoosh(0.7, False, 0.4), 74.84, 0.02); A(scribble(1.4, 5), 75.1, 0.025)
# the rule
A(swish(), 76.6, 0.025); A(page_flip(0.32, 9), 77.0, 0.04); A(pop(600, 1200, 0.08), 80.31, 0.025); A(pop(650, 1300, 0.08), 80.42, 0.025)
A(heart(2, 0.45), 82.1, 0.014); A(swish(), 82.75, 0.02); A(page_flip(0.32, 10), 84.6, 0.05); A(whoosh(0.4, True, 0.8), 84.6, 0.02)
A(hiss(0.9), 86.4, 0.014); A(breath_in(0.9), 87.65, 0.02)
A(cheer(1.0, 9), 88.7, 0.006); A(hum(0.8, 330), 89.2, 0.004); A(heart(3, 0.5), 91.5, 0.012); A(whoosh(0.3, True, 1.0), 92.72, 0.02)
A(hum(1.4, 220), 94.2, 0.010); A(rattle(0.7, 16), 96.1, 0.014); A(boing(180, 0.4), 96.5, 0.010); A(fail(0.5), 97.05, 0.012)
A(swish(), 97.9, 0.012); A(hiss(0.9), 99.3, 0.012); A(cartoon_laugh(3, 720, 5), 104.0, 0.010)
A(magic_rise(0.6), 105.0, 0.016); A(chord_bell(), 105.6, 0.012); A(cheer(1.4, 11), 105.9, 0.014); A(sparkle(0.8, 1760, 6, seed=9), 105.7, 0.008)
T.L *= 2.4; T.R *= 2.4
print('peak', T.save('out/sfx.wav'))
