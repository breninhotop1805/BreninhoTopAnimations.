"""EP24 "O poco" SFX timeline (rsfx only). Each sound marks ONE moment. Bells (3): 15.25, 108.95, 134.9."""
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
# ---------------- EP20 extra sounds ----------------
def whisper(d=1.6, seed=1):  # breathy "sss-fff" voice-like whisper with syllable rhythm
    r = np.random.default_rng(seed); t = tt(d); y = bp(r.standard_normal(len(t)), 1800, 6500) * (0.3 + 0.7 * np.abs(np.sin(2 * np.pi * (3.2 + r.random()) * t + r.random() * 3)) ** 2)
    y += 0.4 * bp(r.standard_normal(len(t)), 600, 1600) * (0.5 + 0.5 * np.sin(2 * np.pi * 4.3 * t)); return norm(fade(y, 0.15, 0.35), 0.35)
def voice_ring(d=1.4, f=330):  # eerie soft "mmm" voice: vibrato + formant, no melody
    t = tt(d); f0 = f * (1 + 0.02 * np.sin(2 * np.pi * 5.5 * t)); y = sum(osc(f0 * k, d) / k ** 1.3 for k in range(1, 6)); y = bp(y, 250, 2200) * np.sin(np.pi * t / d) ** 1.5; return norm(y, 0.35)
def knock(n=3, gap=0.28):
    out = np.zeros(int((n * gap + 0.4) * SR))
    for k in range(n):
        d = 0.18; t = tt(d); y = osc(140 * (1 + 0.5 * np.exp(-t / 0.01)), d) * np.exp(-t / 0.04) + 0.5 * bp(noise(d), 300, 2500)[:len(t)] * np.exp(-t / 0.02); i = int(k * gap * SR); out[i:i + len(y)] += y
    return norm(lp(out, 2500), 0.6)
def radio_notes(d=2.0):  # small tinny radio tune
    out = np.zeros(int(d * SR)); notes = [523, 659, 784, 659, 587, 698, 880, 698]; st = d / len(notes)
    for k, f in enumerate(notes):
        y = celesta(f, st * 1.4); i = int(k * st * SR); out[i:i + len(y)] += y[:len(out) - i]
    return norm(bp(out, 500, 3000), 0.3)
def frost(d=1.0): return norm(fade(bp(noise(d), 4000, 9000)[:int(d * SR)] * np.linspace(0.2, 1, int(d * SR)), 0.05, 0.3), 0.25)
def tick_tock(n=4, gap=0.5):
    out = np.zeros(int((n * gap + 0.3) * SR))
    for k in range(n): y = tick(k % 2 == 0); i = int(k * gap * SR); out[i:i + len(y)] += y[:len(out) - i]
    return out
def latch(): return click(1800)
def sob(d=1.2):
    t = tt(d); f = 300 + 80 * np.sin(2 * np.pi * 2.2 * t); y = bp(sum(osc(f * k, d) / k for k in (1, 2, 3)), 300, 2000) * (np.sin(2 * np.pi * 2.2 * t) > 0) * np.sin(np.pi * t / d); return norm(fade(y, 0.05, 0.2), 0.3)

def clatter(n=8, seed=7):  # pencils hitting the floor
    g = np.random.default_rng(seed); out = np.zeros(int((n * 0.07 + 0.5) * SR))
    for k in range(n):
        y = clank(g.uniform(1400, 3200), 0.12) * g.uniform(0.4, 1.0); i = int((k * 0.07 + g.uniform(0, 0.04)) * SR); out[i:i + len(y)] += y[:len(out) - i]
    return norm(out, 0.5)
def cough(n=2):
    out = np.zeros(int((n * 0.32 + 0.3) * SR))
    for k in range(n):
        d = 0.18; t = tt(d); y = bp(noise(d), 300, 2400)[:len(t)] * np.exp(-t / 0.06); i = int(k * 0.32 * SR); out[i:i + len(y)] += y
    return norm(out, 0.4)
def rope(d=1.6, seed=4):  # taut rope + wooden pulley: slow fibre creaks
    r = np.random.default_rng(seed); out = np.zeros(int((d + 0.4) * SR)); t0 = 0.0
    while t0 < d - 0.2:
        dd = 0.10 + 0.10 * r.random(); t = tt(dd); f = 150 + 130 * r.random(); y = bp(noise(dd), 250, 1300)[:len(t)] * (np.sin(2 * np.pi * f * t) > 0.3) * np.sin(np.pi * t / dd); k = int(t0 * SR); out[k:k + len(y)] += y * (0.5 + 0.5 * r.random()); t0 += dd + 0.05 + 0.16 * r.random()
    return norm(lp(out, 1800), 0.35)
def fire(d=2.0, seed=6):  # small fireplace: soft crackles
    r = np.random.default_rng(seed); out = lp(noise(d), 380)[:int(d * SR)] * 0.12
    for _ in range(int(d * 14)): c = bp(noise(0.02), 1200, 6000)[:int(0.02 * SR)] * np.exp(-tt(0.02) / 0.004)[:int(0.02 * SR)] * r.random() ** 2; k = int(r.random() * (d - 0.03) * SR); out[k:k + len(c)] += c
    return norm(fade(out, 0.2, 0.3), 0.35)
def drip(f=900): d = 0.16; t = tt(d); return norm(osc(f + 900 * t / d, d) * np.exp(-t / 0.035), 0.35)
def wind(d=2.0): t = tt(d); y = sweep_noise(d, 260, 620, q=2.2)[:len(t)]; return norm(fade(y, 0.4, 0.5), 0.4)
def stepsoft(n, gap, k='stone', s=0): return run_steps(n, gap, k, s)

D = 139.95; T = Timeline(D); A = T.add
# ambience beds: cave air in well 1 / fireplace house / big empty well 2 / sky
for a, b in [(0, 24.59), (34.56, 38.05), (39.5, 41.2), (47.83, 61.5)]: A(room_tone(b - a, 90, 520), a, 0.008)
for a, b in [(24.59, 34.56), (98.76, 101.95)]: A(room_tone(b - a, 150, 700), a, 0.006)
for a, b in [(38.05, 39.5), (41.2, 46.9)]: A(fire(b - a, int(a)), a, 0.014)
for a, b in [(66.7, 98.76), (101.95, D)]: A(wind(b - a), a, 0.006)
for a, p in [(9.2, -0.6), (18.1, 0.5), (49.0, 0.7), (72.0, -0.5), (95.2, 0.6), (108.2, -0.4), (130.2, 0.5)]: A(drip(800 + 60 * (int(a) % 5)), a, 0.012, p)
# strong start: whoosh + arms out, dive into the well, bucket on the rope
A(whoosh(0.6), 0.0, 0.07); A(pop(380, 900), 0.22, 0.03); A(stepsoft(2, 0.3, 'stone', 1), 0.35, 0.012); A(whoosh(0.9, False, 0.5), 1.38, 0.05); A(wind(1.0), 1.5, 0.02)
A(rope(1.1, 1), 2.42, 0.028); A(thud(0.35, 85), 3.56, 0.035); A(plop(), 3.75, 0.02); A(murmur(1.4), 4.3, 0.010); A(rope(0.9, 2), 5.05, 0.022); A(whoosh(0.8, True, 0.5), 5.9, 0.035)
for t0 in (7.65, 8.35): A(clank(1500, 0.18), t0, 0.022); A(crunch(0.2), t0 + 0.02, 0.012)
A(magic_rise(0.7), 8.9, 0.020); A(clock_fast(1.0, 9), 9.6, 0.016); A(swish(), 10.68, 0.016); A(scrape(0.4), 11.2, 0.010); A(scrape(0.35), 11.8, 0.008); A(whoosh(0.5, True, 0.6), 13.42, 0.022)
A(chord_bell((523, 659, 784), 0.10), 15.25, 0.009)  # BELL 1: the dot of light
A(rope(0.9, 3), 16.45, 0.018); A(flutter(1.3, 9, seed=2), 17.9, 0.018); A(crinkle(0.4), 19.3, 0.014); A(swish(), 19.9, 0.012); A(scribble(1.1), 21.05, 0.014); A(page_flip(), 22.8, 0.012); A(thud(0.3, 80), 23.48, 0.022); A(shock(0.5), 24.05, 0.012)
# dinner
A(whoosh(0.45, False, 0.5), 24.57, 0.022); A(clank(2300, 0.16), 25.0, 0.012); A(crunch(0.3), 25.5, 0.020); A(crunch(0.25), 26.3, 0.012); A(plop(), 26.6, 0.012); A(chew(4), 28.9, 0.010); A(clank(2700, 0.14), 29.5, 0.012); A(swish(), 30.72, 0.012); A(pop(520, 1200), 31.35, 0.016); A(scribble(1.1, 5), 33.35, 0.018)
# the letter
A(flutter(0.9, 10, seed=5), 34.6, 0.018); A(crinkle(0.35, 3), 35.1, 0.014); A(whoosh(0.4), 37.3, 0.028); A(heart(2, 0.5), 37.5, 0.016)
A(stepsoft(2, 0.32, 'wood', 3), 38.1, 0.010); A(rope(1.1, 5), 39.6, 0.016); A(crinkle(0.4, 4), 41.3, 0.014); A(page_flip(), 41.88, 0.022); A(page_flip(0.25, 4), 42.1, 0.018); A(whoosh(0.5, False, 0.6), 42.4, 0.026); A(fire(0.9, 9), 42.7, 0.034); A(heart(3, 0.5), 43.4, 0.012); A(blip((440, 370), 0.09), 44.95, 0.010)
A(bang(0.4), 45.86, 0.034); A(clank(900, 0.25), 45.88, 0.020); A(shock(0.45), 46.4, 0.012)
# escape
A(whoosh(0.5), 46.95, 0.045); A(thud(0.3, 90), 47.65, 0.022); A(stepsoft(5, 0.26, 'stone', 2), 47.9, 0.016); A(rattle(0.6, 9), 48.7, 0.010); A(blah(0.7, 120), 49.4, 0.010); A(stepsoft(4, 0.22, 'stone', 6), 50.15, 0.018); A(stepsoft(4, 0.22, 'stone', 8), 51.1, 0.020); A(stepsoft(4, 0.21, 'wood', 9), 52.1, 0.022); A(creak(1), 52.5, 0.012); A(whoosh(0.4, False), 52.98, 0.020); A(stepsoft(3, 0.21, 'stone', 4), 53.05, 0.018)
A(rope(1.2, 7), 53.7, 0.028); A(boing(240, 0.35), 55.15, 0.010); A(whoosh(0.5), 55.15, 0.05); A(bang(0.35), 55.87, 0.030); A(creak(1), 56.1, 0.018); A(rope(1.0, 8), 56.6, 0.020); A(whoosh(0.7, False, 0.4), 57.42, 0.028); A(sigh(0.8), 60.35, 0.014)
# going up, the dream, the truth
A(rope(1.4, 9), 61.6, 0.022); A(magic_rise(1.5), 63.1, 0.024); A(birds(1.9, 3), 64.8, 0.020); A(breeze(1.9), 64.8, 0.016); A(splash_soft(0.8), 65.45, 0.012) if 'splash_soft' in globals() else A(sweep_noise(0.8, 500, 1600, q=0.6), 65.4, 0.010); A(swish(), 66.1, 0.012)
A(scrape(0.4), 67.1, 0.014); A(shock(0.8), 67.86, 0.024); A(bang(0.5), 67.86, 0.026); A(whoosh(0.6, False, 0.5), 68.55, 0.018); A(whoosh(1.2, False, 0.4), 70.3, 0.036); A(wind(1.4), 71.5, 0.016); A(whoosh(1.1, True, 0.4), 73.2, 0.030)
A(rope(2.4, 11), 74.75, 0.026); A(stepsoft(4, 0.5, 'stone', 7), 75.0, 0.010); A(sigh(0.8), 77.45, 0.014); A(rope(0.9, 12), 78.3, 0.018); A(rope(0.7, 13), 79.35, 0.030); A(thud(0.3, 75), 79.45, 0.018); A(swish(), 79.97, 0.010)
A(thud(0.35, 90), 81.7, 0.026); A(breath_in(0.6), 82.5, 0.012); A(heart(2, 0.55), 83.1, 0.012); A(swish(), 85.03, 0.010); A(sigh(0.7), 86.7, 0.012)
A(scrape(0.4), 88.4, 0.014); A(plop(), 90.1, 0.014); A(plop(), 90.7, 0.016); A(thud(0.25, 110), 92.0, 0.018); A(plop(), 92.25, 0.014); A(crunch(0.2), 93.4, 0.008); A(sniff(), 94.9, 0.010)
A(whoosh(0.7, False, 0.6), 98.72, 0.030); A(clank(2700, 0.14), 100.4, 0.014); A(blip((520, 440), 0.1), 101.2, 0.008); A(sniff(0.3), 102.3, 0.014); A(heart(2, 0.5), 102.2, 0.010)
A(stepsoft(3, 0.38, 'stone', 5), 102.95, 0.012); A(whoosh(0.4), 104.98, 0.018); A(whoosh(0.6, True, 0.6), 106.95, 0.024); A(whoosh(1.0, True, 0.4), 107.97, 0.024)
A(chord_bell((523, 659, 784), 0.10), 108.95, 0.008)  # BELL 2: the other dot of light
A(flutter(0.8, 10, seed=8), 112.1, 0.018); A(rope(0.9, 15), 114.2, 0.034); A(rumble(0.8), 114.55, 0.020); A(rope(1.1, 16), 115.2, 0.024); A(stepsoft(6, 0.2, 'stone', 3), 116.5, 0.018); A(stepsoft(6, 0.21, 'stone', 12), 116.58, 0.014, 0.5); A(thud(0.4, 75), 116.9, 0.024)
A(shock(0.7), 117.96, 0.022); A(wind(1.6), 118.5, 0.014); A(heart(2, 0.5), 119.7, 0.012); A(whoosh(0.5, False, 0.5), 120.47, 0.018); A(crinkle(0.5, 5), 122.3, 0.020); A(breath_in(0.7), 122.85, 0.014); A(shock(0.6), 123.2, 0.014); A(heart(3, 0.5), 124.0, 0.012)
A(page_flip(), 125.7, 0.012); A(scribble(0.7, 7), 127.0, 0.012); A(rope(1.3, 18), 128.3, 0.028); A(whoosh(0.5), 130.9, 0.034); A(thud(0.35, 85), 131.45, 0.028); A(bang(0.25), 132.34, 0.016); A(creak(1), 132.5, 0.012)
A(celesta(784, 0.9), 134.9, 0.010)  # BELL 3: the fish promise
A(heart(2, 0.55), 135.35, 0.010); A(scrape(0.35), 136.2, 0.016); A(scrape(0.3), 136.55, 0.014); A(scrape(0.3), 136.9, 0.014); A(whoosh(0.9, False, 0.4), 137.55, 0.026); A(wind(2.0), 138.5, 0.016); A(scribble(0.4, 9), 139.2, 0.010); A(heart(2, 0.6), 139.4, 0.012)
T.L *= 2.4; T.R *= 2.4
print('peak', T.save('out/sfx.wav'))
