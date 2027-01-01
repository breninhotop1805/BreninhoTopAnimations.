"""EP33 "Duble do Capitao" SFX timeline (rsfx only). Each sound marks ONE moment."""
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

def achoo():  # tiny mailbox sneeze: short "a-" gasp + bright "tchim" puff
    a = squeak(620, 0.16) * 0.7; d = 0.26; t = tt(d); y = bp(noise(d), 1800, 8000)[:len(t)] * np.exp(-t / 0.06) + 0.8 * osc(1500 - 700 * t / d, d) * np.exp(-t / 0.05); return norm(np.concatenate([a, np.zeros(int(0.08 * SR)), y]), 0.45)
def houserun(n=4, gap=0.29, s=0):  # wooden house galloping: light thumps + plank rattle
    out = np.zeros(int((n * gap + 0.5) * SR))
    for k in range(n):
        y = thud(0.22, 88 + 10 * ((k + s) % 2)); c = rattle(0.14, 20) * 0.35; i = int(k * gap * SR); out[i:i + len(y)] += y; j = i + int(0.05 * SR); out[j:j + len(c)] += c
    return norm(out, 0.5)
def steam_(d=0.6): t = tt(d); y = hp(noise(d), 2500)[:len(t)] * np.exp(-t / 0.2) * np.minimum(1, t / 0.03); return norm(y, 0.3)
def bong(f=196, d=1.7):  # big hall clock: low round bell, muffled
    t = tt(d); y = (osc(f, d) + 0.6 * osc(f * 2.02, d) * np.exp(-t / 0.4) + 0.3 * osc(f * 2.99, d) * np.exp(-t / 0.2)) * np.exp(-t / 0.65); return norm(fade(lp(y, 1600), 0.004, 0.3), 0.5)
def goo(d=0.9, seed=2):  # soft wax: slow wet glide with bubbles
    r = np.random.default_rng(seed); t = tt(d); y = bp(noise(d), 200, 900)[:len(t)] * (0.4 + 0.6 * np.abs(np.sin(2 * np.pi * 5 * t))) * 0.4
    for k in range(int(d * 7)): bd = 0.07; b = osc(260 + 420 * r.random() + 500 * tt(bd) / bd, bd) * np.sin(np.pi * tt(bd) / bd); j = int(r.random() * (d - 0.1) * SR); y[j:j + len(b)] += 0.7 * b[:len(y) - j]
    return norm(fade(y, 0.05, 0.15), 0.4)
def stiff(d=0.4):  # wax statue turning: dry waxy creak
    return norm(lp(creak(1), 1100)[:int(d * SR)], 0.35)
def punch(big=1.0): t = tt(0.4); return norm(osc(72 * (1 + 0.9 * np.exp(-t / 0.02)), 0.4) * np.exp(-t / 0.08) + 0.6 * bp(noise(0.4), 300, 2600)[:len(t)] * np.exp(-t / 0.03), 0.6 * big)
def crowd(d=2.0, lo=300, hi=1800, seed=3):  # stadium bed: many overlapping filtered voices
    r = np.random.default_rng(seed); t = tt(d); y = sum(bp(r.standard_normal(len(t)), lo + 90 * k, hi + 150 * k) * (0.6 + 0.4 * np.sin(2 * np.pi * (1.1 + 0.5 * k) * t + r.random() * 6)) for k in range(5)); return norm(fade(y, 0.2, 0.4), 0.45)
def boo(d=1.6):  # crowd "uuuh": low falling voices
    t = tt(d); r = np.random.default_rng(6); y = sum(sum(osc((150 + 22 * v + 8 * r.random()) * (1.08 - 0.16 * t / d) * k, d) / k for k in (1, 2, 3)) for v in range(6)); return norm(fade(lp(y + 0.8 * norm(crowd(d), 2), 900), 0.12, 0.4), 0.5)
def poofs(d=0.8): t = tt(d); return norm(bp(noise(d), 250, 1600)[:len(t)] * np.minimum(1, t / 0.03) * np.exp(-t / 0.28), 0.45)
def tramb(): return norm(np.concatenate([clank(1250, 0.22), clank(1250, 0.4)]), 0.4)
def capew(d=0.6): return norm(flap(d) * np.sin(np.pi * tt(d) / d), 0.3)
def helm(): return norm(clank(620, 0.6) + 0.7 * clank(940, 0.6), 0.5)
D = 137.2; T = Timeline(D); A = T.add
# --- the invincible one
A(whoosh(1.5, False, 0.8), 0.0, 0.050); A(breeze(1.6), 0.0, 0.024); A(cheer(1.4), 0.7, 0.030); A(twinkle(2093), 2.24, 0.018); A(fail(), 2.85, 0.018)
A(swish(0.2), 3.86, 0.030); A(punch(), 4.05, 0.056); A(whoosh(0.7, True, 0.9), 4.12, 0.034); A(clank(1900, 0.12), 5.2, 0.012); A(bigstep(), 5.9, 0.028); A(bigstep(), 6.2, 0.030); A(bigstep(), 6.5, 0.032)
A(click(1700), 6.98, 0.034); A(poofs(0.9), 7.05, 0.040); A(run_steps(5, 0.16, 'stone', 1), 7.95, 0.028); A(capew(0.6), 8.95, 0.030); A(slide_(0.25), 9.8, 0.014)
A(snapwood(0.5), 10.6, 0.030); A(whoosh(0.8, False, 0.7), 10.7, 0.040); A(slam(0.8), 11.42, 0.056); A(rain_things(0.8, 10), 11.5, 0.026); A(poofs(1.0), 12.0, 0.018); A(capew(0.5), 13.4, 0.016); A(scribble(0.6), 14.85, 0.024)
A(flutter(1.1, 9, 300, 1800), 15.6, 0.036); A(crunch(0.3), 16.22, 0.046); A(squeak(700, 0.25), 16.4, 0.014); A(tramb(), 17.6, 0.034); A(slam(0.5), 18.25, 0.056); A(clatter(5), 18.32, 0.022)
A(water(1.4), 18.95, 0.030); A(squeak(520, 0.16), 19.7, 0.010); A(blip((880, 880)), 20.7, 0.014); A(blip((880, 880)), 21.5, 0.012); A(stepsoft(3, 0.36, 'wood', 1), 22.55, 0.026); A(rustle(0.25), 23.8, 0.014); A(pop(420, 900), 24.5, 0.026)
# --- the base
A(swish(0.18), 25.3, 0.018); A(boing(260, 0.3), 26.6, 0.012); A(sigh(0.5), 27.4, 0.014); A(breath_in(0.4), 29.05, 0.022); A(steam_(0.3), 29.42, 0.022); A(stepsoft(3, 0.3, 'wood', 5), 30.05, 0.024); A(rustle(0.4), 32.65, 0.016)
A(whoosh(0.6, False, 1.1), 33.85, 0.032); A(slam(0.6), 34.37, 0.056); A(glass(0.6), 34.42, 0.022); A(rustle(0.4), 34.95, 0.020); A(squeak(600, 0.2), 35.25, 0.012); A(swish(0.2), 36.85, 0.018); A(thud(0.3, 110), 37.75, 0.042); A(crinkle(0.4), 37.8, 0.022)
for k in range(5): A(bigstep(), 39.15 + 0.435 * k, 0.042 + 0.003 * k)
A(slide_(0.35), 41.3, 0.018); A(thud(0.2, 130), 41.55, 0.026); A(helm(), 42.75, 0.022); A(whoosh(0.4, True, 0.7), 43.7, 0.030); A(crack(1.0), 44.11, 0.062); A(rain_things(0.8, 12, 5), 44.25, 0.030); A(punch(), 45.73, 0.056); A(slide_(0.6), 45.8, 0.022)
# --- the stadium
A(crowd(3.2), 46.31, 0.034); A(cheer(1.8), 47.3, 0.040); A(crowd(2.2, 250, 1200), 49.0, 0.014); A(tick_tock(3, 0.36), 48.0, 0.018); A(crickets(0.9), 49.3, 0.010); A(hum(0.7, 70), 50.5, 0.030); A(blip((660, 990)), 50.56, 0.018)
A(murmur(1.8), 51.2, 0.018); A(squeak(1500, 0.3), 53.65, 0.012); A(crowd(2.0, 250, 1100, 8), 54.3, 0.014); A(whoosh(0.3, True, 1.0), 55.9, 0.020); A(hum(1.6, 52), 57.0, 0.026); A(heart(3, 0.55), 57.3, 0.026); A(swish(0.2), 59.35, 0.014)
A(boo(1.7), 60.5, 0.050); A(flutter(0.8, 7), 61.0, 0.014); A(fire(2.0), 62.2, 0.036); A(stepsoft(5, 0.33, 'stone', 2), 62.3, 0.022); A(rattle(0.35, 24), 64.25, 0.026); A(slam(0.6), 64.54, 0.050); A(clank(700, 0.4), 64.56, 0.022); A(crack(1.2), 65.45, 0.044)
A(bigstep(), 66.5, 0.044); A(bigstep(), 66.97, 0.046); A(bigstep(), 67.45, 0.048); A(bigstep(), 67.92, 0.050); A(whir(1.8), 66.6, 0.030); A(growl(0.9, 70), 68.7, 0.022); A(heart(2, 0.45), 70.35, 0.026); A(chew(4, 0.2), 71.4, 0.034)
# --- the hits
A(whoosh(0.45, True, 0.7), 72.55, 0.036); A(punch(), 72.98, 0.070); A(shock(1.5), 73.02, 0.054); A(wind(1.2), 73.6, 0.034); A(shock(1.2), 74.45, 0.048); A(glass(1.0), 75.93, 0.050); A(hum(0.8, 60), 76.2, 0.018); A(wind(1.9), 77.05, 0.044); A(clatter(16, 3), 77.4, 0.036)
A(rustle(0.4), 79.2, 0.010); A(squeak(480, 0.12), 81.2, 0.014); A(squeak(520, 0.12), 81.55, 0.014); A(squeak(500, 0.12), 81.9, 0.012); A(boing(200, 0.4), 82.5, 0.022); A(helm(), 83.42, 0.018)
A(punch(), 84.04, 0.054); A(thud(0.35, 90), 84.6, 0.054); A(helm(), 85.23, 0.046); A(whoosh(0.35, True, 0.8), 85.95, 0.030); A(clank(480, 0.9), 86.26, 0.040); A(boing(150, 0.7), 86.6, 0.034); A(crickets(1.0), 87.5, 0.009)
A(magic_rise(1.4), 88.7, 0.026); A(punch(), 90.77, 0.044); A(tramb(), 91.3, 0.018); A(slam(0.4), 91.5, 0.044); A(blip((880, 880)), 92.05, 0.012); A(whoosh(0.6, False, 0.7), 92.65, 0.030); A(slam(0.4), 93.25, 0.040); A(rattle(0.9, 26), 93.5, 0.016); A(magic_rise(1.2), 95.3, 0.022); A(shock(1.0), 96.2, 0.026)
# --- the old man
A(bigstep(), 97.4, 0.036); A(bigstep(), 97.8, 0.036); A(bigstep(), 98.2, 0.034); A(capew(0.5), 100.2, 0.020); A(pop(400, 900), 101.65, 0.022); A(helm(), 102.48, 0.026); A(slide_(0.5), 102.55, 0.014); A(steam_(0.5), 102.7, 0.020); A(twinkle(1568), 103.35, 0.016)
A(rustle(0.25), 106.0, 0.014); A(whoosh(0.4, False, 0.6), 108.05, 0.022); A(birds(1.2), 108.2, 0.012); A(swish(0.2), 110.3, 0.022); A(boo(1.2), 111.3, 0.026); A(stepsoft(3, 0.4, 'stone', 4), 111.3, 0.020); A(stiff(0.3), 112.7, 0.012); A(bigstep(), 114.1, 0.030); A(bigstep(), 114.5, 0.030); A(hum(1.2, 50), 114.6, 0.024)
A(rattle(0.6, 24), 115.65, 0.014); A(plop(0.25), 116.45, 0.036); A(rain_things(0.6, 14, 9), 116.45, 0.024); A(squeak(800, 0.2), 117.0, 0.012); A(whoosh(0.4, True, 1.0), 118.72, 0.030); A(slide_(0.6), 119.2, 0.022); A(thud(0.5, 64), 119.83, 0.062)
A(rope(1.6), 120.2, 0.032); A(stepsoft(4, 0.33, 'grass', 2), 122.35, 0.030); A(rattle(1.0, 20), 122.5, 0.012); A(crickets(1.0), 123.8, 0.010); A(snapwood(0.25), 125.61, 0.040); A(snapwood(0.2), 125.78, 0.028)
A(click(1700), 127.12, 0.034); A(poofs(1.2), 127.2, 0.042); A(crunch(0.2), 129.3, 0.010); A(room_tone(1.8, 200, 900), 131.1, 0.014); A(fail(), 133.3, 0.016); A(crowd(1.8, 250, 1100, 5), 133.8, 0.012); A(crunch(0.32), 135.6, 0.044); A(chew(5, 0.17), 135.95, 0.026); A(twinkle(2093), 136.6, 0.012)
T.L *= 2.4; T.R *= 2.4
print('peak', T.save('out/sfx.wav'))
