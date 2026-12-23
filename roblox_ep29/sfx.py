"""EP29 "Seis na nave" SFX timeline (rsfx only). Each sound marks ONE moment."""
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
D = 125.2; T = Timeline(D); A = T.add
# --- the ship, five of everything
A(whoosh(1.5, True, 0.5), 0.0, 0.040); A(hum(4.2, 52), 0.0, 0.028); A(swish(0.25), 1.24, 0.024); A(whoosh(0.5, True, 0.7), 2.0, 0.020); A(clank(1300, 0.15), 3.0, 0.018); A(clatter(3, 2), 4.3, 0.016); A(murmur(1.3), 4.2, 0.012)
for i, t in enumerate((5.42, 5.51, 5.59, 5.68, 5.76)): A(pop(380 + 60 * i, 800 + 90 * i), t, 0.018)
A(thud(0.3, 90), 5.92, 0.028); A(chew(4, 0.2), 7.4, 0.022); A(scrape(0.4), 9.1, 0.016); A(cartoon_laugh(4, 520, 1), 10.1, 0.018); A(tick(True), 10.7, 0.020); A(tick(True), 10.95, 0.020); A(tick(True), 11.2, 0.020); A(hum(1.3, 46), 11.4, 0.034)
A(whoosh(1.2, True, 0.4), 12.62, 0.026); A(plop(), 13.1, 0.018); A(beep_(660), 14.4, 0.014); A(plop(), 15.2, 0.016); A(hatch(0.35), 16.3, 0.030); A(beep_(420), 17.1, 0.022); A(beep_(420), 17.35, 0.022); A(fail(0.5), 18.6, 0.018); A(heart(3, 0.5), 19.1, 0.028)
# --- memories
A(whoosh(0.4, True, 0.9), 20.55, 0.022); A(rumble(0.9), 20.98, 0.030); A(cartoon_laugh(3, 620, 2), 22.2, 0.014); A(clank(1000, 0.3), 22.9, 0.024); A(crickets(1.4), 23.6, 0.010); A(beep_(780), 25.5, 0.014); A(whir(1.2), 25.5, 0.018); A(sparkle(0.6, 1568, 5), 27.8, 0.012)
A(bang(0.5), 28.86, 0.050); A(clatter(4, 3), 28.9, 0.024); A(under(1.4), 29.4, 0.026); A(alarmsoft(1.0), 30.95, 0.018); A(tick_tock(2, 0.4), 31.3, 0.022); A(whoosh(0.4, True, 0.6), 32.5, 0.016); A(hiss(0.8), 33.68, 0.028); A(whoosh(0.8, False, 0.5), 33.72, 0.026)
# --- suspicion
A(hum(1.4, 49), 34.55, 0.030); A(slam(0.4), 36.44, 0.034); A(click(1700), 36.8, 0.026); A(sniff(), 37.5, 0.022); A(sniff(), 37.95, 0.018); A(swish(0.25), 38.3, 0.026); A(heart(2, 0.45), 39.2, 0.022); A(stepsoft(2, 0.3, 'stone', 1), 40.3, 0.016); A(knock(1, 0.2), 41.7, 0.020)
for i in range(4): A(swish(0.16), 42.18 + 0.12 * i, 0.018)
A(under(1.7), 43.1, 0.024); A(sniff(), 44.7, 0.016); A(tick_tock(2, 0.45), 45.1, 0.018); A(pop(500, 1200), 46.5, 0.022); A(whoosh(0.4, True, 0.8), 47.15, 0.024); A(tapeclick(), 47.7, 0.026)
A(run_steps(9, 0.17, 'stone', 2), 48.6, 0.030); A(whoosh(0.35, True, 0.7), 49.4, 0.018); A(alarmsoft(1.9), 50.2, 0.024); A(hiss(0.7), 51.0, 0.024); A(slidedoor(0.7), 51.05, 0.028)
A(typing(0.9), 52.15, 0.020); A(beep_(660), 52.95, 0.018); A(beep_(780), 53.3, 0.020); A(rattle(0.8, 11), 53.55, 0.022); A(beep_(1040), 54.45, 0.026); A(static_(0.7), 54.82, 0.018); A(breeze(2.4), 55.7, 0.020); A(birds(1.6), 56.0, 0.010)
for i, t in enumerate((58.36, 58.85, 59.28, 59.61, 60.24)): A(shutter(), t, 0.022)
A(plop(), 60.58, 0.024); A(run_steps(5, 0.13, 'stone', 5), 61.05, 0.032); A(slam(0.6), 61.95, 0.050); A(creak(1), 62.4, 0.026); A(rattle(0.6, 16), 62.8, 0.018); A(crack(0.5), 63.5, 0.014); A(whoosh(0.35, True, 0.8), 64.5, 0.020)
A(swish(0.25), 65.52, 0.026); A(tapeclick(), 65.8, 0.030); A(static_(0.4), 65.85, 0.018)
A(hum(3.0, 47), 66.3, 0.028); A(whoosh(0.7, True, 0.35), 68.0, 0.030); A(under(1.0), 69.4, 0.028)
# --- the captain
A(heart(3, 0.6), 70.4, 0.028); A(under(1.2), 71.2, 0.020); A(page_flip(0.3), 74.55, 0.022); A(thud(0.3, 80), 75.75, 0.022); A(birds(1.0), 77.8, 0.012); A(whoosh(0.6, False, 0.4), 78.8, 0.020); A(heart(2, 0.5), 79.5, 0.024)
A(march(4, 0.3), 81.3, 0.022); A(hatch(0.32), 82.55, 0.044); A(breath_in(0.5), 83.5, 0.016); A(whoosh(0.4, True, 0.4), 84.55, 0.020); A(knock(6, 0.17), 85.65, 0.034); A(knock(5, 0.18), 86.9, 0.022); A(under(1.7), 87.8, 0.024)
A(hiss(0.8), 89.55, 0.026); A(whoosh(1.2, False, 0.4), 89.6, 0.028)
# --- night and morning
A(snore_cartoon(1.4), 91.1, 0.014); A(hum(2.4, 55), 90.9, 0.018); A(whoosh(0.8, True, 0.3), 93.4, 0.014); A(clank(1300, 0.15), 94.5, 0.014); A(birds(1.0), 96.25, 0.012); A(simmer(1.2), 97.4, 0.016); A(cartoon_laugh(4, 600, 3), 99.7, 0.018); A(plop(), 100.85, 0.022); A(chew(4, 0.2), 101.3, 0.022)
A(under(2.0), 102.7, 0.026)
for i, t in enumerate((104.5, 104.9, 105.4, 105.83)): A(thud(0.22, 100 - 8 * i), t, 0.030)
A(whoosh(0.8, False, 0.4), 106.2, 0.030); A(hum(2.4, 44), 107.1, 0.034); A(static_(0.8), 109.37, 0.016); A(scrape(0.7), 110.3, 0.022); A(stepsoft(3, 0.27, 'stone', 6), 111.35, 0.026); A(static_(0.7), 112.05, 0.020)
for i, t in enumerate((112.9, 113.4, 113.9, 114.38)): A(shutter(), t, 0.022)
A(breeze(1.3), 114.7, 0.018); A(thud(0.3, 70), 116.0, 0.034); A(rewind(1.1), 116.4, 0.024); A(under(1.4), 117.7, 0.030); A(bang(0.5), 119.1, 0.026); A(heart(2, 0.45), 119.2, 0.030)
A(stepsoft(3, 0.36, 'stone', 7), 119.85, 0.040); A(wind(2.0), 120.9, 0.016); A(hum(4.0, 41), 121.0, 0.034); A(heart(4, 0.62), 122.3, 0.026); A(static_(0.3), 124.9, 0.018)
T.L *= 2.4; T.R *= 2.4
print('peak', T.save('out/sfx.wav'))
