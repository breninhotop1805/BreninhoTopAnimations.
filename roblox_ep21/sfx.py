"""EP21 "Os espantalhos" — SFX timeline (rsfx only). Each sound marks ONE moment. Bells (max 3): 41.05 (relógio brilha), 76.40 (era o meu pai)."""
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

# ---------------- EP21 extra sounds ----------------
def blink(d=0.34):  # the viewer's eyelid: soft low "fwump" down-and-up
    t = tt(d); y = lp(noise(d), 500)[:len(t)] * np.sin(np.pi * t / d) ** 2 + 0.6 * osc(70, d) * np.exp(-((t - d / 2) / 0.04) ** 2); return norm(y, 0.4)
def straw(d=0.6, seed=2):  # dry straw rustle (crispy crackle)
    r = np.random.default_rng(seed); out = np.zeros(int(d * SR))
    for k in range(int(d * 70)): c = bp(noise(0.015), 2500, 9000)[:int(0.015 * SR)] * np.hanning(int(0.015 * SR)) * r.random(); i = int(r.random() * (d - 0.02) * SR); out[i:i + len(c)] += c
    return norm(fade(out + 0.3 * rustle(d), 0.03, 0.1), 0.35)
def corn_wind(d=4.0): t = tt(d); y = wind(d)[:len(t)] * 0.6 + 0.5 * rustle(d)[:len(t)] * (0.5 + 0.5 * np.sin(2 * np.pi * 0.3 * t)); return norm(fade(y, 0.5, 0.6), 0.45)
def sneeze():  # cartoon "aah... TCHIM"
    d1 = 0.45; t = tt(d1); a = sum(osc((300 + 120 * t / d1) * k, d1) / k for k in (1, 2, 3)) * np.minimum(1, t / 0.2); a = bp(a, 300, 2500)
    d2 = 0.3; t2 = tt(d2); b = bp(noise(d2), 1500, 7000)[:len(t2)] * np.exp(-t2 / 0.07) + 0.4 * osc(220, d2) * np.exp(-t2 / 0.05)
    return norm(np.concatenate([fade(a, 0.05, 0.02) * 0.6, b]), 0.5)
def plip(): a = pop(1400, 2600, 0.05); b = clank(3200, 0.08); a = np.pad(a, (0, max(0, len(b) - len(a)))); return norm(a + 0.3 * b, 0.3)
def sizzle(d=1.0): t = tt(d); y = bp(noise(d), 3000, 9000)[:len(t)] * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 7 * t))) * np.sin(np.pi * t / d); return norm(y, 0.3)
def owl(): d = 0.9; t = tt(d); f = 380 - 40 * t; env = np.exp(-((t - 0.15) / 0.08) ** 2) + 0.8 * np.exp(-((t - 0.55) / 0.15) ** 2); return norm(lp(osc(f, d) * env, 900), 0.3)
D = 110.37; T = Timeline(D); A = T.add
# ---------------- ambience ----------------
for a, b in [(0, 14.10), (23.86, 28.56), (30.46, 32.10), (33.00, 34.04), (34.96, 43.36), (72.32, 74.90), (96.64, D)]: A(corn_wind(b - a), a, 0.012)
for a, b in [(0, 14.10), (37.01, 43.36), (47.26, 51.06), (96.64, D)]: A(birds(b - a, int(a) % 7), a, 0.005)
for a, b in [(14.10, 17.62), (17.62, 23.86), (45.88, 47.26), (47.26, 51.06), (52.84, 64.94), (68.69, 69.98), (77.06, 78.76), (83.66, 92.18), (95.26, 96.64)]: A(room_tone(b - a), a, 0.008)
for a, b in [(44.13, 46.52), (51.97, 52.84), (64.94, 68.69), (69.98, 72.32), (74.90, 77.06), (78.76, 83.66), (92.18, 95.26)]: A(crickets(b - a), a, 0.010)
A(owl(), 52.2, 0.010); A(owl(), 79.4, 0.008)
# ---------------- strong start ----------------
A(whoosh(0.6), 0.0, 0.08); A(run_steps(4, 0.36, 'grass', 1), 0.15, 0.016); A(straw(0.7, 1), 0.6, 0.02); A(hum(1.4, 58), 0.3, 0.010)
A(swish(), 1.10, 0.02); A(straw(0.5, 3), 1.6, 0.018)
A(blink(), 2.53, 0.05); A(straw(0.4, 4), 2.72, 0.02); A(shock(0.6), 2.72, 0.010)
A(boing(), 3.34, 0.02); A(whoosh(0.4, False, 0.5), 3.99, 0.02); A(rustle(0.5), 4.3, 0.015)
A(swish(), 4.92, 0.015); A(hum(1.2, 62), 5.2, 0.008); A(blink(), 7.33, 0.05); A(straw(0.4, 5), 7.5, 0.02)
A(pop(500, 900, 0.08), 8.27, 0.03); A(whoosh(0.5, True, 0.6), 8.86, 0.02); A(run_steps(3, 0.4, 'grass', 6), 10.3, 0.012)
A(swish(), 11.16, 0.015); A(plip(), 12.28, 0.05); A(tick_fast(1.0, 6), 13.05, 0.02); A(click(2600), 13.4, 0.03)
# school + neighbour
A(chalk(0.6, 2), 14.5, 0.03); A(tick_tock(3, 0.5), 15.9, 0.025); A(heart(2, 0.5), 16.9, 0.010)
A(sneeze(), 17.98, 0.05); A(swish(), 18.98, 0.015); A(whoosh(0.4, False, 0.5), 20.38, 0.015)
A(shock(0.7), 22.46, 0.012); A(boing(), 22.48, 0.02); A(pop(600, 1000, 0.08), 22.6, 0.02)
A(blink(), 24.68, 0.05); A(straw(0.5, 7), 24.86, 0.02); A(hum(1.6, 55), 25.2, 0.008)
A(run_steps(4, 0.42, 'grass', 8), 26.8, 0.012); A(rustle(0.9), 27.6, 0.02)
# the week (calendar)
for t in (28.60, 29.70, 32.14, 34.08, 43.40, 51.10): A(page_flip(0.32, int(t) % 7), t, 0.05)
A(breeze(1.6), 30.46, 0.01); A(straw(0.5, 9), 33.4, 0.015); A(creak(1, 1.0), 35.3, 0.010)
A(run_steps(3, 0.36, 'grass', 9), 37.05, 0.012); A(pop(500, 900, 0.08), 37.92, 0.02); A(straw(0.6, 10), 38.6, 0.015)
A(chord_bell((784, 988, 1175, 1568), 0.07), 41.05, 0.007); A(tick_tock(3, 0.5), 41.9, 0.02)
A(heart(2, 0.6), 44.6, 0.010); A(heart(2, 0.6), 46.0, 0.012); A(breath_in(0.7), 46.7, 0.008)
A(sigh(0.8), 47.45, 0.010); A(straw(0.5, 11), 49.9, 0.02); A(pop(500, 900, 0.08), 50.17, 0.02)
# the night
A(whoosh(0.4, True, 0.7), 52.84, 0.02); A(heart(2, 0.5), 53.0, 0.014); A(creak(2, 0.6), 53.8, 0.012); A(straw(0.4, 12), 54.3, 0.012)
A(run_steps(5, 0.42, 'wood', 3), 54.8, 0.010); A(creak(1, 1.0), 56.55, 0.016); A(door_open(0.9), 56.6, 0.010)
A(shock(0.7), 57.55, 0.012); A(hum(1.6, 52), 57.6, 0.010); A(heart(2, 0.5), 58.5, 0.012)
A(whoosh(0.5, True, 0.5), 60.36, 0.015); A(creak(1, 1.0), 61.3, 0.010); A(straw(0.6, 13), 62.3, 0.018)
A(run_steps(2, 0.45, 'wood', 4), 63.3, 0.010); A(wind(1.6), 64.94, 0.010); A(hum(1.6, 55), 66.8, 0.008); A(whoosh(0.3, True, 0.8), 67.95, 0.02)
A(shock(0.8), 69.25, 0.014); A(blink(), 70.88, 0.05); A(straw(0.6, 14), 71.05, 0.02); A(creak(1, 1.0), 71.1, 0.008)
A(heart(2, 0.6), 72.6, 0.010); A(blink(), 73.53, 0.05); A(straw(0.8, 15), 73.75, 0.03); A(plop(0.3), 73.8, 0.02)
A(hum(1.2, 55), 75.0, 0.008); A(blink(0.3), 76.12, 0.04)
A(magic_rise(0.9), 76.34, 0.010); A(chord_bell((523, 659, 784, 1047), 0.09), 76.40, 0.008)
A(sniff(), 77.6, 0.02); A(sigh(0.9), 78.0, 0.010); A(sparkle(0.6, 1318, 4, seed=3), 78.9, 0.006); A(wind(2.0), 80.0, 0.008)
A(blink(), 82.53, 0.05); A(straw(0.7, 16), 82.75, 0.025); A(run_steps(3, 0.2, 'grass', 5), 82.8, 0.010)
# the stare
A(whoosh(0.5, True, 0.9), 83.66, 0.03); A(shock(0.6), 83.8, 0.010); A(boing(), 84.88, 0.02); A(rustle(0.4), 85.0, 0.02)
A(whoosh(0.4, False, 0.5), 85.51, 0.02); A(hum(1.8, 50), 86.43, 0.012); A(heart(3, 0.55), 87.0, 0.012)
A(heart(3, 0.45), 88.3, 0.014); A(sizzle(1.0), 89.4, 0.010); A(sniff(), 90.6, 0.02); A(sizzle(0.8), 91.55, 0.012); A(heart(3, 0.35), 91.6, 0.016)
A(whoosh(0.4, True, 0.7), 92.18, 0.025); A(thud(0.3, 90), 92.70, 0.03); A(run_steps(3, 0.22, 'wood', 7), 92.8, 0.012)
A(run_steps(7, 0.24, 'grass', 9), 93.6, 0.014); A(breath_in(0.5), 94.3, 0.008)
A(blink(0.4), 95.70, 0.05); A(shock(0.9), 95.9, 0.010)
# morning
A(magic_rise(1.0), 96.64, 0.008); A(breeze(2.0), 97.0, 0.008); A(straw(0.6, 17), 98.3, 0.015)
A(swish(), 99.66, 0.015); A(tick_tock(3, 0.5), 100.6, 0.025); A(straw(0.5, 18), 103.0, 0.015)
A(wind(2.6), 105.01, 0.012); A(whoosh(0.8, True, 0.5), 105.1, 0.015); A(heart(2, 0.6), 108.2, 0.012)
A(blink(), 109.37, 0.05); A(creak(1, 1.0), 109.6, 0.014); A(shock(0.8), 109.7, 0.012)
T.L *= 2.4; T.R *= 2.4
print('peak', T.save('out/sfx.wav'))
