"""EP66 sound effects: real recordings (rsfx3). score.txt lines: "time sound[:rate[:cut]] gain [pan]"; time = shot+offset, @word[#n]+offset or seconds.
Beds follow the set of each part. Letters read aloud (quotes) get no effect: the score reader refuses events there and the beds go down."""
import sys, os, re, glob; H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(H, '..', 'roblox_base')); sys.path.insert(0, H)
from rsfx3 import *
from shotlist import shots
D = 157.32
W = []
for l in open(H + '/out/words.txt'):
    p = l.split(); W.append((float(p[0]), p[-1]))
Q = []; o = None
for i, (t, w) in enumerate(W):
    if w.startswith('"'): o = t
    if o is not None and re.search(r'"[.,!?]*$', w) and len(w) > 1: Q.append((o, (W[i + 1][0] if i + 1 < len(W) else t + 0.8))); o = None
Q = [q for q in Q if q[1] - q[0] > 0.8]
S = dict((n, t) for t, n in shots())
def when(e):
    m = re.fullmatch(r'(@?)([^+\-#]+)(?:#(\d+))?([+-][.\d]+)?', e); assert m, e; off = float(m[4] or 0)
    if re.fullmatch(r'[\d.]+', m[2]): return float(m[2]) + off
    if not m[1]: return S[m[2]] + off
    L = [t for t, w in W if w.strip('".,!?').lower().rstrip(':').replace('-', '') == m[2].lower().rstrip(':')]; k = int(m[3] or 1) - 1; assert k < len(L), (e, L); return L[k] + off
def moedas(d, n, seed=0):
    r = np.random.default_rng(seed); y = np.zeros(int((d + .8) * SR))
    for _ in range(n):
        q = pitch(real(r.choice(['moedas', 'moedas2'])), r.uniform(.85, 1.35)); i = int(r.uniform(0, d) * SR); m = min(len(q), len(y) - i); y[i:i + m] += q[:m] * r.uniform(.2, 1)
    return level(fade(y, .02, .3), .16)
def tremor(d, seed=0): t = tt(d); r = np.random.default_rng(seed); return level(fade(lp(r.standard_normal(len(t)), 140) * (t / d) ** 1.4, .1, .05), .16)
def queda(d): t = tt(d); r = np.random.default_rng(3); return level(fade(bp(r.standard_normal(len(t)), 220, 2600, 1) * (.25 + .75 * (t / d) ** 1.6) + .8 * lp(r.standard_normal(len(t)), 170), .1, .02), .2)
def bater(d, hz=15):  # muted hammer of the wind-up clock on wood: no ring
    y = np.zeros(int((d + .2) * SR)); q = pitch(real('madeira'), 2.1)[:int(.05 * SR)]; q = fade(q, .001, .03)
    for k in range(int(d * hz)): i = int(k / hz * SR); y[i:i + len(q)] += q * (.8 + .2 * (k % 2))
    return level(y, .16)
def ziper(d, r=1.0, seed=0):  # zipper = real tooth clicks (tic recording) fired in a fast rising train over the cloth rub
    g = np.random.default_rng(seed); n = int((d + .06) * SR); y = np.zeros(n); c = [fade(pitch(real('tic'), r * k)[:int(.012 * SR)], .0005, .008) for k in (1.5, 1.75, 2.0, 2.3)]; t = 0.0
    while t < d:
        u = t / d; q = c[int(g.integers(4))]; i = int(t * SR); m = min(len(q), n - i); y[i:i + m] += q[:m] * (.6 + .4 * g.random()) * (.55 + .45 * u); t += 1 / ((85 + 75 * u) * r) * (.9 + .2 * g.random())
    w = bp(g.standard_normal(n), 1400 * r, 5200 * r, 1); w = w / (np.abs(w).max() + 1e-9) * np.abs(y).max() * .28
    return level(fade(y + w * (.4 + .6 * np.arange(n) / n), .008, .05), .17)
def rodas(d, seed=0):  # little wheels over paving stones: soft low rumble plus muted stone joints
    r = np.random.default_rng(seed); n = int(d * SR); x = lp(r.standard_normal(n), 150, 2); x = x / np.abs(x).max(); y = np.zeros(n + SR); q = fade(pitch(real('madeira'), .8)[:int(.07 * SR)], .001, .05); q = lp(q, 900, 2); q = q / np.abs(q).max(); t = 0.0
    while t < d: i = int(t * SR); y[i:i + len(q)] += q * (.35 + .5 * r.random()); t += .055 * (.8 + .5 * r.random())
    return level(fade(x * .8 + y[:n] * .55, .08, .12), .12)
def buzina(d):  # truck horn, low and round
    t = tt(d); y = sum(np.sign(np.sin(2 * np.pi * f * t)) * a for f, a in ((174.6, 1), (220, .8), (87.3, .7))); y = lp(y, 900, 3); return level(fade(y * (1 - .15 * np.exp(-t * 20)), .03, .09), .16)
def ronco(d, seed=0):  # snore: throat flutter in, puff out
    r = np.random.default_rng(seed); t = tt(d); u = t / d; e = np.sin(np.pi * np.clip(u / .62, 0, 1)) ** 1.2; f = .5 + .5 * np.sign(np.sin(2 * np.pi * np.cumsum(24 + 9 * u) / SR)); x = bp(r.standard_normal(len(t)), 110, 620, 2); x = x / np.abs(x).max() * e * (.25 + .75 * lp(f, 120, 1)); p = bp(r.standard_normal(len(t)), 300, 1300, 1); x += p / np.abs(p).max() * .22 * np.sin(np.pi * np.clip((u - .68) / .3, 0, 1))
    return level(fade(x, .02, .05), .15)
def freio(d, seed=0):  # slippers dragging on stone
    r = np.random.default_rng(seed); t = tt(d); x = bp(r.standard_normal(len(t)), 160, 1700, 1); x *= .6 + .4 * np.sin(2 * np.pi * 17 * t) * r.uniform(.7, 1); return level(fade(x, .03, .25), .17)
def mosca(d, n=0):  # fly: low soft buzz with small drifts, far under the voice
    t = tt(d); r = np.random.default_rng(n); f = 150 + 22 * np.sin(t * 9) + 12 * np.sin(t * 23); ph = 2 * np.pi * np.cumsum(f) / SR; x = lp(np.sign(np.sin(ph)) * .6 + .4 * np.sin(2 * ph), 720, 2) * (.6 + .4 * np.sin(t * 13 + 1)); return level(fade(x, .08, .12), .07)
def sino(d, n=0):  # big grandfather clock: deep muted strike, no ring on top
    t = tt(d); x = sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t * k) for f, a, k in ((82, 1, 1.6), (164, .5, 2.4), (197, .35, 3), (246, .2, 4))); q = pitch(real('madeira'), .7); x[:min(len(q), len(x))] += .5 * q[:len(x)] / np.abs(q).max(); return level(fade(lp(x, 900, 2), .002, .3), .2)
def sirene(d, n=0):  # police siren two streets away: slow, dark
    t = tt(d); f = 430 + 130 * np.sin(2 * np.pi * .8 * t - 1.5); x = lp(np.sin(2 * np.pi * np.cumsum(f) / SR), 700, 2); return level(fade(x, .2, .4), .06)
def serra(d, n=0):  # saw strokes on cloth and wood
    y = np.zeros(int((d + .4) * SR)); q = lp(pitch(real('range3'), .8)[:int(.16 * SR)], 1800, 2); q = fade(q, .02, .05); k = 0
    while k * .21 < d: i = int(k * .21 * SR); y[i:i + len(q)] += q * (1 if k % 2 else .75); k += 1
    return level(y, .15)
def sinal(d, n=0):  # two-note old house bell: soft, dark, no sparkle on top
    t = tt(d); x = np.zeros(len(t))
    for f, a in ((392, 0), (311, .42)): u = np.clip(t - a, 0, None); x += (t >= a) * (np.sin(2 * np.pi * f * u) + .25 * np.sin(4 * np.pi * f * u)) * np.exp(-u * 5) * (1 - np.exp(-u * 300))
    return level(fade(lp(x, 1100, 2), .003, .3), .16)
MEUS = dict(sinal=sinal, mosca=mosca, sino=sino, sirene=sirene, serra=serra, motor=lambda d, n=0: bed('motor', d), gaivotas=lambda d, n=0: bed('gaivotas', d), queda=lambda d, n=0: queda(d), tremor=lambda d, n=0: tremor(d), rodas=rodas, buzina=buzina, ronco=ronco, freio=freio)
import json
K = json.load(open(H + '/setof.json')); SH = shots()
# place sound of each set; the frozen midnight world stays almost silent on purpose
AMB = dict(mar=('mardia', .09), marE=('marbravo', .10), praia=('ondas', .08), sala=('interior', .06), quintal=('jardim', .07), quarto=('interior', .05), fundo=('fundo', .10), gengiva=('caverna', .06))
BEDS_ = []
for i, (t, n) in enumerate(SH):
    e = SH[i + 1][0] if i + 1 < len(SH) else D; q = AMB.get(K.get(n, '?'))
    if not q: continue
    if BEDS_ and BEDS_[-1][0] == q[0] and abs(BEDS_[-1][2] - t) < 2.5: BEDS_[-1][2] = e
    else: BEDS_.append([q[0], t, e, q[1]])
if __name__ == '__main__':
    T = Track3(D, ()); n = 0
    for nm, a, b, g in BEDS_:
        if b <= a: continue
        x = np.concatenate([np.tile(real('raios')[:int(.9 * SR)], 8)])[:int((b - a) * SR)] if nm == 'raios' else bed(nm, b - a + .3, a)
        for q0, q1 in Q:
            i, j = int((q0 - a) * SR), int((q1 - a) * SR); f = int(.15 * SR); i0, j0 = max(0, i), min(len(x), j)
            if j0 > i0: m = np.ones(len(x)); m[i0:j0] = .55; k = np.ones(f) / f; x = x * np.convolve(np.pad(m, f, mode='edge'), k, 'same')[f:-f]
        T.add(x, a - .1 if a > .1 else 0, g * ambiente(nm))
    def piso(t):
        n = [m for a, m in SH if a <= t][-1]; k = K.get(n, '')
        return {'praia': 'terra', 'quintal': 'grama', 'gengiva': 'grama'}.get(k, 'duro')
    print('passos', passos(T, H + '/passos.txt', piso, .62))  # every step on the frame the foot lands
    for l in open(H + '/score.txt'):
        l = l.split('#t')[0].strip()
        if not l or l.startswith('#'): continue
        p = l.split()
        if len(p) < 3: continue
        t = when(p[0]); q = p[1].split(':'); g = float(p[2]); pan = float(p[3]) if len(p) > 3 else 0.0; n += 1
        for a, b in Q:
            if a - .02 <= t < b - .06: q = None
        if q is None: continue
        if q[0] in MEUS: T.add(MEUS[q[0]](float(q[2]) if len(q) > 2 else .6, *([n] if q[0] != 'buzina' else [])), t, g * .9); continue
        if q[0] == 'fecho': T.add(ziper(float(q[2]) if len(q) > 2 else .35, float(q[1]) if len(q) > 1 else 1.0, n), t, g * .9); continue
        T.r(q[0], t, g * .9, pan, float(q[1]) if len(q) > 1 else 1.0, float(q[2]) if len(q) > 2 else None)
    T.q = (); T.save(H + '/out/sfx.wav'); print('sfx', n, 'falas', len(Q), 'por minuto', round(n / D * 60))
