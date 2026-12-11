"""EP07 'A música' — SFX timeline (Roblox library roblox_base/rsfx.py; nothing from the FNAF kit).
The story is about private songs, so the sound design carries GRANDMA'S MELODY (a 7-note motif) as the thread:
she hums it, it slows down and stops, the baby whistles it, HE whistles it off-key and then right.
Each person's song gets its own small timbre (baker = soft rock riff, teacher = flute, mayor = babble, lady = music box).
Max 3 strong bells: "alegre" (26.0), "lembrei" (77.4), "acorda" (112.3). Everything low under the voice."""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'roblox_base'))
from rsfx import *
import numpy as np
R = np.random.default_rng(77)
def noise(d): return R.standard_normal(int(d * SR))
# ---- grandma's melody (C D E G E D C E)
MEL = [523, 587, 659, 784, 659, 587, 523, 659]
MDUR = [0.32, 0.32, 0.32, 0.5, 0.32, 0.32, 0.6, 0.5]
def tune(notes, durs, kind='whistle', speed=1.0, detune=0.0, slow=0.0, seed=0):
    """whistle: sine + vibrato + breath; hum: closed-mouth hum (low harmonics); box: music box (celesta)"""
    rr = np.random.default_rng(seed); out = []
    for k, (f, d) in enumerate(zip(notes, durs)):
        d = d / speed * (1 + slow * k / len(notes)); f = f * (1 - slow * 0.35 * k / len(notes))
        if detune and k % 2: f *= 1 + detune * rr.uniform(-1, 1)
        if kind == 'box':
            c = celesta(f * 2, d + 0.2); n = int((d + 0.05) * SR); out.append(np.pad(c, (0, max(0, n - len(c))))[:n]); continue
        t = tt(d); vib = 1 + 0.012 * np.sin(2 * np.pi * 5.5 * t); env = np.minimum(1, t / 0.03) * np.minimum(1, (d - t) / 0.06)
        if kind == 'whistle': y = osc(f * 2 * vib, d) + 0.04 * bp(rr.standard_normal(len(t)), 2000, 6000)
        else: y = lp(osc(f / 2 * vib, d) + 0.5 * osc(f * vib, d) + 0.25 * osc(1.5 * f * vib, d), 1400)
        out.append(y[:len(env)] * env)
    return norm(fade(np.concatenate(out), 0.02, 0.15), 0.5)
def sour(d=0.55):  # off-key squeak: whistle bending the wrong way
    t = tt(d); fr = 1300 + 260 * np.sin(np.pi * t / d) - 380 * t / d; y = osc(fr, d) * np.sin(np.pi * t / d) + 0.05 * bp(noise(d), 2000, 6000)[:len(t)]; return norm(fade(y, 0.02, 0.06), 0.45)
def riff(d=2.0):  # soft, muffled rock riff (only he hears it)
    seq = [(82, 0.25), (82, 0.25), (110, 0.25), (98, 0.25), (82, 0.25), (82, 0.25), (123, 0.25), (110, 0.25)]; out = []
    for f, dd in seq:
        t = tt(dd); y = sum(np.sign(np.sin(2 * np.pi * f * m * t)) / m for m in (1, 1.5, 2)) * np.exp(-t / 0.3); out.append(np.tanh(2.5 * y))
    y = np.concatenate(out); y = np.tile(y, int(np.ceil(d / (len(y) / SR))))[:int(d * SR)]; return norm(fade(lp(y, 1800), 0.05, 0.2), 0.4)
def flute(notes=(784, 880, 988, 1175, 988, 880), dur=0.22):
    out = []
    for f in notes:
        t = tt(dur); y = (osc(f, dur) + 0.3 * osc(2 * f, dur)) * (1 + 0.02 * np.sin(2 * np.pi * 6 * t)) + 0.08 * bp(noise(dur), 1500, 5000)[:len(t)]; out.append(y * np.minimum(1, t / 0.03) * np.minimum(1, (dur - t) / 0.04))
    return norm(fade(np.concatenate(out), 0.02, 0.1), 0.45)
def kettle(d=1.6):
    t = tt(d); fr = 1700 + 900 * np.minimum(1, t / (0.7 * d)); y = osc(fr, d) * np.minimum(1, t / 0.5) * (0.7 + 0.3 * np.sin(2 * np.pi * 7 * t)) + 0.15 * bp(noise(d), 2500, 7000)[:len(t)]
    return norm(fade(y, 0.1, 0.15), 0.35)
def creak(n=3, gap=1.0):
    out = np.zeros(int((n * gap + 0.4) * SR))
    for k in range(n):
        d = 0.35; t = tt(d); fr = 180 + 60 * np.sin(np.pi * t / d); y = bp(noise(d), 300, 1500)[:len(t)] * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * fr * t))) * np.sin(np.pi * t / d); i = int(k * gap * SR); out[i:i + len(y)] += y
    return norm(lp(out, 2000), 0.35)
def slap(n=4, gap=0.43):  # dough slapping the counter
    out = np.zeros(int((n * gap + 0.3) * SR))
    for k in range(n):
        d = 0.14; t = tt(d); y = osc(90, d) * np.exp(-t / 0.05) + 0.5 * lp(bp(noise(d), 200, 2000), 1500)[:len(t)] * np.exp(-t / 0.03); i = int(k * gap * SR); out[i:i + len(y)] += y
    return norm(out, 0.6)
def heart(n=3, gap=0.55):
    out = np.zeros(int((n * gap + 0.4) * SR))
    for k in range(n):
        for o, a in ((0, 1.0), (0.16, 0.7)):
            d = 0.12; t = tt(d); y = osc(55, d) * np.exp(-t / 0.05) * a; i = int((k * gap + o) * SR); out[i:i + len(y)] += y
    return norm(lp(out, 300), 0.6)
def breath_in(d=0.8): t = tt(d); y = bp(noise(d), 500, 3000)[:len(t)] * np.minimum(1, t / d) ** 1.5; return norm(fade(y, 0.1, 0.08), 0.35)
def crickets(d=4.0):
    t = tt(d); y = osc(4200, d) * (np.sin(2 * np.pi * 30 * t) > 0.6) * (np.sin(2 * np.pi * 0.9 * t) > 0); return norm(fade(bp(y, 3500, 5000), 0.4, 0.5), 0.25)
def blah(d=1.6):  # cartoon speech babble (the mayor)
    t = tt(d); f0 = 180 + 40 * np.sin(2 * np.pi * 3 * t); y = sum(osc(f0 * k, d) / k for k in range(1, 6)) * (0.5 + 0.5 * np.sin(2 * np.pi * 6.5 * t)); return norm(fade(bp(y, 300, 2500), 0.05, 0.2), 0.4)
def murmur(d=2.4):
    t = tt(d); y = sum(bp(noise(d), 250 + 80 * k, 900 + 100 * k)[:len(t)] * (0.5 + 0.5 * np.sin(2 * np.pi * (2 + k * 0.7) * t + k)) for k in range(5)); return norm(fade(y, 0.2, 0.4), 0.4)
def slowdown(seed=3): return tune(MEL[:6], MDUR[:6], 'box', slow=1.6, seed=seed)
# sem melodias: tune/flute/riff/slowdown viram silencio (pedido: so efeitos padrao + musica padrao)
for _n in ('tune','flute','riff','slowdown'):
    globals()[_n] = (lambda *a, **k: np.zeros(int(0.05 * SR)))
D = 114.6; T = Timeline(D); A = T.add
# ---- ambiences (very low)
A(birds(7.3, 1), 0.0, 0.03, 0.3); A(birds(3.2, 2), 7.25, 0.03); A(room_tone(5.0), 8.23, 0.03); A(birds(3.0, 3), 10.36, 0.03); A(room_tone(6.6), 13.35, 0.03); A(murmur(2.5), 16.78, 0.03)
A(room_tone(4.4), 19.98, 0.03); A(room_tone(3.3), 24.35, 0.03); A(birds(3.6, 4), 27.56, 0.03); A(murmur(3.8), 31.15, 0.045); A(birds(2.5, 5), 36.58, 0.03); A(room_tone(1.4), 40.58, 0.03)
A(breeze(3.4), 43.74, 0.035); A(birds(3.0, 6), 44.6, 0.02); A(room_tone(5.4), 49.76, 0.03); A(birds(1.6, 7), 55.11, 0.03); A(room_tone(9.0), 59.92, 0.03); A(room_tone(12.8), 64.94, 0.03)
A(crickets(7.2), 79.93, 0.03); A(room_tone(19.9), 87.03, 0.03); A(birds(2.4, 8), 88.98, 0.03); A(birds(7.3, 9), 107.32, 0.03)
# ---- 0-10 s: strong opening (whoosh + sneakers + first private songs), a song stops, sleep
A(whoosh(0.6), 0.0, 0.16); A(run_steps(4, 0.4, 'stone', 1), 0.25, 0.07, -0.1); A(tune([1047, 1175, 1319, 1568], [0.18] * 4, 'box', seed=1), 1.15, 0.05, 0.2)
A(swish(), 2.5, 0.06); A(tune([1319, 1175, 1047, 1175, 1319], [0.2] * 5, 'box', seed=2), 2.7, 0.04, 0.2)
A(slowdown(), 4.1, 0.06, -0.1); A(snore_cartoon(1.3), 5.7, 0.04); A(run_steps(3, 0.36, 'stone', 3), 7.4, 0.05)
A(tune(MEL, MDUR, 'hum', slow=0.9, seed=4), 8.4, 0.045)
# ---- 10-24 s: the town by its rhythms
A(run_steps(5, 0.38, 'stone', 4), 10.4, 0.05); A(blip((523, 784)), 10.9, 0.03, -0.3); A(boing(260, 0.3), 12.3, 0.04); A(run_steps(3, 0.33, 'stone', 5), 12.5, 0.04)
A(slap(3, 0.43), 13.5, 0.07); A(riff(2.2), 14.5, 0.05); A(slap(4, 0.43), 14.6, 0.05)
A(tick(True), 16.8, 0.04); A(blah(2.0), 17.0, 0.04); A(swish(), 18.95, 0.05)
A(scribble(0.7), 20.1, 0.05); A(flute(), 21.3, 0.05); A(tune([1568, 1760, 1568, 1319, 1568], [0.2] * 5, 'whistle', seed=6), 22.9, 0.04); A(crowd_laugh(1.4, 7, 2), 23.5, 0.03)
# ---- 24-35 s: the happiest person; her hum; the party
A(cartoon_laugh(4, 520, 1), 24.5, 0.035); A(twinkle(2093), 26.0, 0.06); A(tune(MEL, MDUR, 'hum', seed=7), 27.7, 0.045); A(blip((660, 880)), 29.9, 0.04)
A(crowd_laugh(1.8, 9, 4), 31.2, 0.03); A(tune([784, 988, 1175, 988, 784, 880], [0.25] * 6, 'box', seed=8), 31.3, 0.03); A(tick(False), 33.2, 0.03); A(tick(False), 33.9, 0.03); A(pop(420, 1000), 34.95, 0.05)
# ---- 35-55 s: the week (calendar flips), slow steps, kettle, creaking chair, the song stops
for t0, s in ((35.73, 11), (39.76, 12), (42.01, 13), (47.01, 14), (48.89, 15)): A(page_flip(0.3, s), t0, 0.07)
A(run_steps(3, 0.7, 'stone', 6), 36.8, 0.04); A(blip((660, 520)), 39.0, 0.04); A(kettle(1.5), 40.6, 0.05); A(plop(0.3), 43.0, 0.04)
A(creak(3, 1.05), 43.9, 0.05); A(tune(MEL[:3], [0.5, 0.5, 0.7], 'hum', seed=9), 45.4, 0.025); A(slowdown(5), 47.9, 0.05)
A(plop(0.35), 49.9, 0.05); A(tick(True), 51.1, 0.025); A(tick(False), 52.1, 0.025)
# ---- 54-67 s: panic & the run for help; nothing works
A(whoosh(0.5), 53.94, 0.08); A(heart(3, 0.45), 54.1, 0.07); A(run_steps(6, 0.27, 'stone', 7), 55.2, 0.07)
A(swish(), 56.8, 0.05); A(plop(0.25), 57.5, 0.04); A(blah(1.5), 58.4, 0.045); A(flute((784, 880, 988, 880, 784, 659, 784), 0.3), 60.1, 0.045); A(fail(), 62.4, 0.05)
A(run_steps(5, 0.24, 'stone', 8), 63.6, 0.06)
for t0 in (65.2, 66.2): A(tick(True), t0, 0.03)
# ---- 67-80 s: the question, her hum (very soft), the memory
A(tune(MEL, [d * 1.3 for d in MDUR], 'hum', seed=10), 71.2, 0.035); A(sparkle(0.6, 1568, 5, seed=2), 73.5, 0.025); A(tick(True), 75.1, 0.03); A(blip((660, 880)), 76.5, 0.035)
A(magic_rise(0.6), 77.0, 0.04); A(chord_bell((784, 988, 1175, 1568)), 77.4, 0.06); A(sparkle(0.8, 1760, 6, seed=3), 78.6, 0.03)
# ---- 80-87 s FLASHBACK: music-box mobile + the baby whistling the melody (higher, cute)
A(tune(MEL, MDUR, 'box', seed=11), 79.95, 0.04); A(tune([f * 1.5 for f in MEL], [d * 0.9 for d in MDUR], 'whistle', seed=12), 81.0, 0.04); A(tune([f * 1.5 for f in MEL[:5]], [0.18] * 5, 'whistle', seed=13), 82.5, 0.035)
A(creak(2, 1.1), 83.5, 0.035); A(tune(MEL, MDUR, 'box', seed=14), 84.9, 0.035)
# ---- 87-100 s: back now; he grew up; he sits, breathes in, whistles (wrong, sour, again)
A(whoosh(0.5, False), 87.0, 0.06); A(slowdown(6), 88.0, 0.035); A(run_steps(3, 0.4, 'stone', 9), 89.2, 0.04); A(breeze(1.8), 90.3, 0.03)
A(plop(0.35), 92.5, 0.05); A(breath_in(0.7), 93.8, 0.06); A(tune(MEL[:1], [0.6], 'whistle', seed=15), 94.75, 0.05)
A(tune(MEL[:6], MDUR[:6], 'whistle', detune=0.09, seed=16), 95.7, 0.05); A(sour(0.5), 97.35, 0.06); A(breath_in(0.4), 98.1, 0.04); A(tune(MEL[:3], MDUR[:3], 'whistle', seed=17), 98.5, 0.045)
# ---- 99-107 s: her breathing follows; the melody comes back; she wakes and laughs
A(tune(MEL, MDUR, 'whistle', seed=18), 99.1, 0.045); A(magic_rise(1.6), 101.0, 0.04); A(tune(MEL, MDUR, 'whistle', seed=19), 101.4, 0.04); A(tune(MEL, MDUR, 'hum', seed=20), 101.9, 0.025)
A(sparkle(0.7, 1318, 6, seed=4), 103.15, 0.035); A(cartoon_laugh(5, 520, 3), 104.3, 0.04); A(cartoon_laugh(4, 480, 4), 105.0, 0.03); A(tune(MEL[:4], MDUR[:4], 'whistle', seed=21), 106.5, 0.04)
# ---- 107-114.6 s: the town again; the old man asleep; a girl sings; HE WAKES (bell 3); grandma dances
A(run_steps(5, 0.4, 'stone', 10), 107.4, 0.04); A(tune([1047, 1175, 1319], [0.16] * 3, 'box', seed=22), 107.6, 0.03); A(snore_cartoon(1.3), 108.6, 0.04)
A(tune([f * 1.5 for f in MEL[:6]], MDUR[:6], 'hum', seed=23), 110.6, 0.035); A(pop(380, 1100), 112.25, 0.06); A(chord_bell((659, 784, 988, 1319)), 112.3, 0.06)
A(crowd_laugh(1.4, 7, 6), 113.2, 0.025); A(tune(MEL, [d * 0.8 for d in MDUR], 'box', seed=24), 113.15, 0.04)
print('peak', T.save('out/sfx.wav'))
