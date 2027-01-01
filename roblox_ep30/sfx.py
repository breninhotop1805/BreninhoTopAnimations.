"""EP30 "A tampa" SFX timeline (rsfx only). Each sound marks ONE moment."""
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

# ---------------- EP24 extra sounds ----------------
def growl(d=1.0, f=62):  # big friendly beast: low throat rumble (soft, no scream)
    t = tt(d); fr = f * (1 + 0.12 * np.sin(np.pi * t / d)); y = sum(osc(fr * k, d) / k for k in range(1, 9)) * (0.65 + 0.35 * np.sin(2 * np.pi * 27 * t)); return norm(fade(bp(y, 70, 900) * np.sin(np.pi * t / d) ** 0.6, 0.05, 0.2), 0.45)
def bigstep(): t = tt(0.4); return norm(osc(48 * (1 + 0.5 * np.exp(-t / 0.03)), 0.4) * np.exp(-t / 0.09) + 0.25 * lp(noise(0.4), 500)[:len(t)] * np.exp(-t / 0.06), 0.6)
def burp(d=0.65): t = tt(d); fr = 95 * (1 - 0.35 * t / d) * (1 + 0.1 * np.sin(2 * np.pi * 17 * t)); y = sum(osc(fr * k, d) / k ** 0.8 for k in range(1, 14)) * (0.55 + 0.45 * np.sin(2 * np.pi * 33 * t)); return norm(fade(bp(y, 90, 1400), 0.02, 0.18), 0.6)
def slam(d=0.7): t = tt(d); return norm(osc(52 * (1 + 0.7 * np.exp(-t / 0.03)), d) * np.exp(-t / 0.13) + 0.5 * lp(noise(d), 1200)[:len(t)] * np.exp(-t / 0.09), 0.65)
def cannon(): t = tt(0.45); return norm(osc(110 * (1 + 1.2 * np.exp(-t / 0.03)), 0.45) * np.exp(-t / 0.07) + 0.5 * bp(noise(0.45), 300, 2500)[:len(t)] * np.exp(-t / 0.05), 0.6)
def marbles(d=1.9, n=60, seed=5):  # steel balls pouring over wood
    r = np.random.default_rng(seed); out = 0.25 * bp(noise(d), 150, 700)[:int(d * SR)] * np.sin(np.pi * tt(d)[:int(d * SR)] / d)
    for k in range(n): s = 0.5 * clank(r.uniform(900, 2300), 0.1) + thud(0.1, r.uniform(120, 220)); i = int((k / n) ** 1.1 * (d - 0.15) * SR); out[i:i + len(s)] += s[:len(out) - i] * r.uniform(0.3, 1)
    return norm(fade(out, 0.02, 0.25), 0.5)
def march(n=6, gap=0.36):  # soft marching feet (many)
    out = np.zeros(int((n * gap + 0.4) * SR))
    for k in range(n):
        for j in range(5): s = step('stone', k * 7 + j); i = int((k * gap + R.uniform(0, 0.05)) * SR); out[i:i + len(s)] += s * R.uniform(0.5, 1)
    return norm(lp(out, 2600), 0.5)
def pinball(d=0.8): out = np.zeros(int((d + 0.3) * SR)); [out.__iadd__(np.pad(clank(f, 0.14), (int(k * d / 6 * SR), 0))[:len(out)] if len(np.pad(clank(f, 0.14), (int(k * d / 6 * SR), 0))) >= len(out) else np.pad(np.pad(clank(f, 0.14), (int(k * d / 6 * SR), 0)), (0, len(out) - int(k * d / 6 * SR) - len(clank(f, 0.14))))) for k, f in enumerate([900, 1300, 1100, 1700, 1200, 2000])]; return norm(out, 0.4)
def slide_(d=0.9): return norm(whoosh(d, False, 0.9) + 0.3 * np.resize(squeak(500, 0.4), int(d * SR))[:len(whoosh(d, False, 0.9))], 0.5)
def sizzle(d=0.9): t = tt(d); return norm(fade(bp(noise(d), 3000, 9000)[:len(t)] * (0.7 + 0.3 * R.random(len(t))), 0.03, 0.3), 0.3)

def twang(f=196, d=0.7):  # plucked taut string
    t = tt(d); y = sum(osc(f * k * (1 + 0.006 * np.exp(-t / 0.05)), d) * np.exp(-t * (3 + 2.2 * k)) / k for k in range(1, 8)); return norm(y * np.minimum(1, t / 0.002), 0.5)
def strings_snap(d=1.1):  # hundreds of strings pulled tight at once
    t = tt(d); out = np.zeros(len(t)); r = np.random.default_rng(12)
    for k in range(16):
        y = twang(110 * 2 ** (r.integers(0, 20) / 12), 0.8); i = int(0.12 * r.random() * SR); out[i:i + len(y)] += y[:len(out) - i]
    return norm(out + 0.25 * np.abs(out).max() * sweep_noise(d, 400, 3000)[:len(out)] * np.exp(-t / 0.12), 0.6)
def strain(d=1.0, f=90):  # rope under load
    t = tt(d); y = bp(noise(d), 250, 1400)[:len(t)] * (np.sin(2 * np.pi * (22 + 14 * np.sin(2 * np.pi * 1.1 * t)) * t) > 0.35) + 0.5 * osc(f + 6 * np.sin(2 * np.pi * 7 * t), d); return norm(fade(lp(y, 2200), 0.06, 0.15), 0.35)
def chorus(d=0.7, f=130):  # many voices saying one syllable
    t = tt(d); r = np.random.default_rng(21); y = np.zeros(len(t))
    for k in range(9):
        g = f * (1 + 0.5 * (k % 3)) * (1 + 0.02 * r.standard_normal()); y += sum(osc(g * h, d) / h for h in range(1, 6))
    return norm(fade(bp(y, 350, 2200) * np.sin(np.pi * t / d) ** 0.7, 0.03, 0.15), 0.4)
def chute(d=0.7): return norm(np.pad(whoosh(0.35, True, 0.7), (0, int(d * SR)))[:int(d * SR)] + 1.2 * np.pad(bang(0.3), (int(0.22 * SR), int(d * SR)))[:int(d * SR)] * 0.6, 0.6)

# ---------------- EP27: the sea ----------------
def bigwave(d=3.0):  # wall of water: deep body swelling + bright foam at the top
    t = tt(d); e = np.clip(t / (0.55 * d), 0, 1) ** 1.6 * np.clip((d - t) / (0.4 * d), 0, 1) ** 0.8; y = lp(noise(d), 420)[:len(t)] / 0.25 * e + 0.5 * bp(noise(d), 900, 4500)[:len(t)] * e ** 2; return norm(y, 0.6)
def drain(d=1.0): return norm(sweep_noise(d, 3000, 350, q=0.9) * np.linspace(1, 0.1, len(sweep_noise(d, 3000, 350, q=0.9))), 0.5)
def drips(n=4, gap=0.27, seed=1):
    r = np.random.default_rng(seed); out = np.zeros(int((n * gap + 0.3) * SR))
    for k in range(n): y = drip(r.uniform(650, 1500)); i = int((k * gap + r.uniform(0, 0.1)) * SR); out[i:i + len(y)] += y * r.uniform(0.5, 1)
    return out
def bubbles(d=1.2, n=12, seed=2):  # rising underwater bubbles
    r = np.random.default_rng(seed); out = np.zeros(int((d + 0.2) * SR))
    for k in range(n):
        bd = r.uniform(0.04, 0.1); t = tt(bd); f = r.uniform(260, 800); y = osc(f * (1 + 0.8 * t / bd), bd) * np.sin(np.pi * t / bd); i = int(r.random() * d * SR); out[i:i + len(y)] += y * r.uniform(0.3, 1)
    return norm(out, 0.4)
def under(d=3.0): t = tt(d); y = lp(noise(d), 260)[:len(t)] * (0.7 + 0.3 * np.sin(2 * np.pi * 0.5 * t)); return norm(fade(y, 0.35, 0.45), 0.45)
def tower(n=3, gap=0.62):  # bronze tower bell, far and soft
    out = np.zeros(int((n * gap + 1.6) * SR))
    for k in range(n):
        t = tt(1.5); y = sum(a * osc(392 * m, 1.5) * np.exp(-t * q) for m, a, q in ((0.5, 0.5, 1.6), (1, 1, 2.2), (1.19, 0.5, 3), (2.0, 0.4, 4.5), (2.74, 0.2, 7))); i = int(k * gap * SR); out[i:i + len(y)] += y[:len(out) - i] * (1 - 0.15 * k)
    return norm(lp(out, 2600), 0.5)
def regbreath(d=0.9):  # diver regulator
    t = tt(d); y = bp(noise(d), 700, 2600)[:len(t)] * np.sin(np.pi * t / d) ** 0.7 * (0.8 + 0.2 * np.sin(2 * np.pi * 31 * t)); return norm(y, 0.35)
def glassy(): return norm(clank(2700, 0.3) + 0.7 * np.pad(clank(3500, 0.23), (int(0.07 * SR), 0))[:len(clank(2700, 0.3))], 0.4)
def toyroll(d=0.8): t = tt(d); y = bp(noise(d), 500, 1800)[:len(t)] * (0.5 + 0.5 * (np.sin(2 * np.pi * 38 * t) > 0)); return norm(fade(y, 0.05, 0.25), 0.3)
# ---------------- EP28: the pizza tower ----------------
def ring_(d=0.95):  # old desk phone, muffled
    t = tt(d); y = (osc(1150, d) + 0.8 * osc(1420, d)) * (0.55 + 0.45 * np.sign(np.sin(2 * np.pi * 22 * t))) * np.minimum(1, t / 0.01) * np.clip((d - t) / 0.25, 0, 1); return norm(lp(y, 3200), 0.4)
def ding_(): return norm(celesta(1318, 1.0), 0.4)
def liftmotor(d=2.6): t = tt(d); return norm(fade(osc(74 + 14 * np.minimum(1, t / d), d) + 0.5 * lp(noise(d), 400)[:len(t)], 0.2, 0.2), 0.35)
def slidedoor(d=0.6): return norm(np.pad(sweep_noise(d, 500, 1300, q=1.4)[:int(d * SR)], (0, int(0.25 * SR))) + 0.7 * np.pad(thud(0.25, 120), (int(d * SR), int(0.1 * SR)))[:int(d * SR) + int(0.25 * SR)], 0.45)
def beep_(f=880): return norm(fade(osc(f, 0.09), 0.005, 0.03), 0.3)
def antfeet(d=2.0): r = np.random.default_rng(9); out = np.zeros(int((d + 0.1) * SR)); [out.__iadd__(np.pad(clank(1500 + 900 * r.random(), 0.03) * r.uniform(0.2, 1), (int(r.random() * d * SR), len(out)))[:len(out)]) for _ in range(int(d * 45))]; return norm(fade(lp(out, 3000), 0.2, 0.3), 0.25)
def teeth(d=0.6): t = tt(d); return norm(sum(np.pad(clank(1500, 0.03), (int(k * 0.055 * SR), len(t)))[:len(t)] for k in range(int(d / 0.055))), 0.3)
def lick_(d=0.8): return norm(slurp(d) + 0.4 * sweep_noise(d, 400, 1200, q=2.0)[:len(slurp(d))], 0.4)
# ---------------- EP29: the ship ----------------
def static_(d=0.5): t = tt(d); return norm(fade(bp(noise(d), 900, 5200)[:len(t)] * (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 13 * t))), 0.02, 0.15), 0.3)
def alarmsoft(d=1.0): t = tt(d); return norm(fade(lp(osc(460 + 120 * (np.sin(2 * np.pi * 2.2 * t) > 0), d) + 0.3 * osc(920, d), 1500), 0.05, 0.2), 0.35)
def hatch(d=0.7):
    a = sweep_noise(d, 1600, 500, q=1.2) * 0.6; b = slam(0.4); out = np.zeros(int((d + 0.45) * SR)); out[:len(a)] += a[:len(out)]; i = int(d * SR); out[i:i + len(b)] += b[:len(out) - i]; return norm(out, 0.5)
def hiss(d=0.7): t = tt(d); return norm(fade(hp(noise(d), 2500)[:len(t)] * np.exp(-t / 0.25), 0.01, 0.1), 0.3)
def tapeclick():
    out = np.zeros(int(0.22 * SR)); a = clank(900, 0.08); b = clank(1500, 0.06); out[:len(a)] += a; i = int(0.11 * SR); out[i:i + len(b)] += b; return norm(out, 0.4)
def rewind(d=0.9): t = tt(d); f = 500 + 1300 * t / d; return norm(fade(lp(osc(f, d) * (0.5 + 0.5 * np.sin(2 * np.pi * 34 * t)), 3000), 0.03, 0.08), 0.3)
def moo(d=0.9):  # friendly toy cow
    t = tt(d); f = 150 + 45 * np.sin(np.pi * t / d); y = sum(osc(f * k, d) / k for k in range(1, 7)); return norm(fade(lp(bp(y, 180, 1400), 1200), 0.09, 0.25), 0.4)
def neigh(d=0.8):
    t = tt(d); f = 760 - 330 * t / d + 60 * np.sin(2 * np.pi * 13 * t); y = sum(osc(f * k, d) / k for k in (1, 2, 3)); return norm(fade(bp(y, 400, 3000), 0.03, 0.25), 0.3)
def shing(d=0.7):  # clean blade ring, short
    t = tt(d); y = (osc(2100, d) + 0.7 * osc(3170, d) + 0.4 * osc(4630, d)) * np.exp(-t / 0.16) + 0.6 * hp(noise(d), 3500)[:len(t)] * np.exp(-t / 0.05); return norm(y, 0.35)
def claps(d=1.0, rate=7, seed=1):
    out = np.zeros(int((d + 0.1) * SR)); r = np.random.default_rng(seed); t0 = 0.0
    while t0 < d - 0.08:
        n = int(0.05 * SR); y = bp(r.standard_normal(n), 900, 3500) * np.exp(-np.arange(n) / SR / 0.011); i = int(t0 * SR); out[i:i + n] += y * (0.7 + 0.3 * r.random()); t0 += (1 + 0.25 * r.random()) / rate
    return norm(out, 0.4)
def rockcrack(d=0.6): t = tt(d); y = bp(noise(d), 300, 3500)[:len(t)] * np.exp(-t / 0.05) + osc(75, d) * np.exp(-t / 0.09); return norm(y, 0.6)
def cartroll(d=1.5): t = tt(d); y = bp(noise(d), 120, 900)[:len(t)] * (0.45 + 0.55 * (np.sin(2 * np.pi * (11 + 9 * t / d) * t) > 0)); return norm(fade(y, 0.1, 0.1), 0.4)
def ploof(d=0.7): t = tt(d); y = osc(95 * (1 + 0.9 * np.exp(-t / 0.05)), d) * np.exp(-t / 0.13) + 0.5 * lp(noise(d), 700)[:len(t)] * np.exp(-t / 0.2); return norm(y, 0.7)
D = 155.73; T = Timeline(D); A = T.add
# --- the sword comes out
A(whoosh(1.3, True, 0.5), 0.0, 0.036); A(scrape(0.5), 0.85, 0.022); A(shing(0.8), 1.24, 0.034); A(cheer(1.6), 2.2, 0.024); A(blah(0.4, 260), 4.0, 0.012); A(swish(0.2), 4.45, 0.020); A(whoosh(0.4, False, 0.8), 6.1, 0.022); A(clank(1500, 0.35), 6.68, 0.034); A(clank(1900, 0.2), 6.86, 0.018); A(boing(260, 0.3), 7.38, 0.016)
A(hiss(0.7), 9.3, 0.022); A(birds(1.0), 10.5, 0.012); A(toyroll(0.65), 10.65, 0.016); A(hum(1.7, 46), 11.4, 0.034); A(rumble(0.6), 12.4, 0.022); A(swish(0.2), 14.2, 0.018); A(pop(500, 1000), 16.6, 0.018)
# --- the rock breaks
A(rumble(1.3), 17.1, 0.036); A(clatter(4, 2), 17.7, 0.014); A(rockcrack(), 18.42, 0.055); A(whoosh(1.8, True, 0.35), 18.8, 0.034); A(under(1.8), 19.4, 0.024); A(sigh(0.7), 21.72, 0.026); A(sparkle(0.6, 1568, 5), 22.8, 0.016); A(swish(0.18), 23.8, 0.016); A(swish(0.18), 24.2, 0.016)
A(bang(0.4), 25.06, 0.034); A(hum(3.0, 41), 25.7, 0.036); A(roar(0.9), 26.5, 0.024); A(whoosh(0.6, True, 0.4), 27.5, 0.018); A(crunch(0.35), 28.42, 0.044); A(chew(5, 0.2), 28.9, 0.028); A(moo(0.5), 29.85, 0.018); A(scrape(0.4), 30.85, 0.024); A(scrape(0.4), 31.35, 0.026)
A(shing(0.4), 32.0, 0.016); A(thud(0.4, 65), 32.55, 0.046); A(whoosh(0.5, False, 0.5), 33.5, 0.024); A(pop(200, 700, 0.14), 34.33, 0.060); A(whoosh(1.2, True, 0.8), 34.4, 0.034); A(thud(0.3, 90), 36.0, 0.040); A(rockcrack(0.5), 37.1, 0.040); A(stepsoft(1, 0.2, 'stone', 1), 38.3, 0.010)
# --- the king
A(claps(1.4, 6), 40.5, 0.026); A(claps(0.8, 5, 2), 42.0, 0.018); A(snore_cartoon(0.7), 44.42, 0.022); A(chew(3, 0.17), 45.15, 0.028); A(march(3, 0.35), 45.75, 0.026); A(march(4, 0.33), 46.7, 0.034); A(swish(0.25), 48.85, 0.016)
A(whoosh(0.8, True, 0.4), 50.8, 0.018); A(swish(0.2), 52.9, 0.020)
A(rumble(1.2), 53.65, 0.044); A(rockcrack(0.5), 54.37, 0.036); A(whoosh(0.5, True, 0.5), 55.1, 0.028); A(bang(0.5), 56.02, 0.056); A(scrape(0.6), 56.8, 0.026); A(stepsoft(5, 0.14, 'stone', 3), 57.45, 0.026); A(murmur(0.8), 57.45, 0.018)
A(stepsoft(4, 0.17, 'stone', 5), 58.35, 0.018); A(thud(0.35, 85), 59.6, 0.040); A(bang(0.5), 60.06, 0.052); A(clatter(6, 4), 60.15, 0.030); A(scrape(1.0), 60.95, 0.028); A(crunch(0.3), 62.36, 0.040); A(chew(4, 0.2), 62.6, 0.030); A(pop(300, 900, 0.12), 63.3, 0.032); A(plop(), 63.98, 0.036)
A(scrape(0.9), 64.5, 0.016); A(moo(0.8), 65.3, 0.028); A(hiss(0.5), 66.3, 0.016); A(clank(900, 0.4), 68.0, 0.012); A(squeak(520, 0.16), 69.3, 0.012); A(under(1.1), 70.1, 0.026); A(knock(3, 0.2), 71.5, 0.018)
A(sniff(), 72.9, 0.014); A(clank(1700, 0.1), 73.5, 0.012); A(sparkle(0.8, 1760, 7), 76.1, 0.020); A(bang(0.5), 76.92, 0.048); A(whoosh(0.7, True, 0.6), 77.3, 0.028); A(breeze(1.5), 78.2, 0.018); A(strain(1.2), 79.8, 0.024)
A(strain(1.1, 80), 81.2, 0.026); A(whoosh(0.35, False, 0.8), 82.6, 0.020); A(neigh(0.8), 83.0, 0.022); A(stepsoft(3, 0.2, 'stone', 7), 83.95, 0.018); A(squeak(700, 0.12), 85.1, 0.012); A(squeak(760, 0.12), 85.45, 0.010)
A(whoosh(0.4, True, 0.5), 86.05, 0.026); A(bang(0.5), 86.58, 0.054); A(hum(1.8, 43), 87.1, 0.036); A(plop(), 88.08, 0.022); A(heart(2, 0.45), 89.2, 0.028); A(roar(0.7), 90.35, 0.014); A(hum(1.7, 40), 90.4, 0.030)
A(tick_tock(3, 0.45), 92.3, 0.018); A(whoosh(0.5, True, 0.6), 94.1, 0.016); A(wind(1.0), 94.8, 0.014); A(rockcrack(0.7), 96.46, 0.044); A(clatter(5, 5), 96.7, 0.022); A(murmur(0.8), 98.5, 0.012)
# --- nobody moves him
A(march(6, 0.22), 100.25, 0.030); A(clatter(3, 6), 101.1, 0.014); A(wind(1.1), 102.2, 0.018); A(teeth(0.8), 103.6, 0.018); A(knock(2, 0.3), 108.6, 0.018); A(thud(0.2, 120), 110.2, 0.016)
A(swish(0.2), 111.5, 0.016); A(hum(1.6, 58), 112.7, 0.020); A(sparkle(0.7, 1318, 5), 114.5, 0.022); A(thud(0.25, 100), 116.3, 0.022); A(rustle(0.6), 117.3, 0.024); A(scrape(0.4), 119.2, 0.018)
A(scrape(0.7), 119.9, 0.030); A(cartroll(0.8), 120.72, 0.030); A(cartroll(1.55), 121.44, 0.036); A(wind(3.0), 121.5, 0.018); A(cartroll(1.7), 123.0, 0.032); A(bang(0.45), 125.02, 0.046); A(clatter(6, 8), 125.08, 0.032); A(splash(0.6), 125.2, 0.024); A(whoosh(1.0, True, 0.7), 126.2, 0.032); A(moo(0.45), 126.6, 0.014)
A(ploof(), 127.46, 0.075); A(thud(0.4, 60), 127.48, 0.044); A(clank(700, 0.3), 128.34, 0.026); A(hiss(0.6), 129.85, 0.016); A(squeak(600, 0.12), 130.6, 0.012); A(swish(0.18), 130.9, 0.018); A(under(1.7), 131.4, 0.028); A(sigh(0.8), 133.1, 0.022)
# --- the party
A(stepsoft(4, 0.28, 'stone', 11), 134.5, 0.014); A(claps(0.5, 5, 3), 135.55, 0.022); A(claps(1.2, 26, 4), 135.95, 0.030); A(clank(1500, 0.15), 137.1, 0.014); A(cheer(1.4), 138.8, 0.026); A(knock(2, 0.2), 140.45, 0.022); A(cheer(1.2), 141.45, 0.022); A(chute(0.8), 141.5, 0.022)
A(plop(), 143.05, 0.026); A(crickets(2.0), 144.6, 0.010); A(snore_cartoon(1.0), 146.75, 0.026); A(crickets(2.0), 147.8, 0.014); A(breeze(2.0), 147.8, 0.014); A(pop(420, 800), 150.45, 0.014); A(squeak(640, 0.14), 152.0, 0.012); A(swish(0.2), 153.85, 0.022); A(rumble(0.9), 154.7, 0.034); A(whoosh(0.5, True, 0.5), 155.1, 0.018)
T.L *= 2.4; T.R *= 2.4
print('peak', T.save('out/sfx.wav'))
