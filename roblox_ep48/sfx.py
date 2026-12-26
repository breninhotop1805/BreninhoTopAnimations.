"""EP48 sound effects: real recordings (rsfx3). score.txt lines: "time sound[:rate[:cut]] gain [pan]"; time = shot+offset, @word[#n]+offset or seconds.
Beds follow the set of each part. Letters read aloud (quotes) get no effect: the score reader refuses events there and the beds go down."""
import sys, os, re, glob; H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(H, '..', 'roblox_base')); sys.path.insert(0, H)
from rsfx3 import *
from shotlist import shots
D = 132.0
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
    L = [t for t, w in W if w.strip('".,!?').lower().rstrip(':') == m[2].lower().rstrip(':')]; k = int(m[3] or 1) - 1; assert k < len(L), (e, L); return L[k] + off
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
BEDS_ = [('marbravo', 0, 3.8, .5), ('mardia', 3.8, 12.16, .3), ('marnoite', 12.16, 18.44, .5), ('mardia', 18.44, 28.89, .34), ('gaivotas', 22.36, 28.4, .16), ('interior', 28.89, 37.86, .35), ('fogo', 29.95, 37.3, .28), ('mardia', 37.86, 38.45, .3),
 ('uivo', 38.45, 39.35, .35), ('caverna', 39.35, 40.16, .5), ('mardia', 40.16, 46.97, .4), ('gaivotas', 42.18, 46.6, .2), ('marnoite', 46.97, 53.65, .5), ('caverna', 53.65, 58.26, .45), ('marnoite', 58.26, 65.13, .45), ('uivo', 65.13, 66.15, .35),
 ('marnoite', 66.15, 70.09, .5), ('fundo', 70.09, 72.28, .7), ('marnoite', 72.28, 75.48, .45), ('mardia', 75.48, 78.07, .32), ('marnoite', 78.07, 86.68, .45), ('marbravo', 86.68, 95.14, .4), ('marbravo', 95.14, 109.47, .5), ('marbravo', 109.47, 114.38, .6),
 ('caverna', 114.38, 117.99, .4), ('mardia', 117.99, 132.0, .42), ('gaivotas', 118.2, 126.4, .22), ('cachoeira', 119.22, 120.61, .3)]
if __name__ == '__main__':
    T = Track3(D, ()); n = 0
    for nm, a, b, g in BEDS_:
        if b <= a: continue
        x = np.concatenate([np.tile(real('raios')[:int(.9 * SR)], 8)])[:int((b - a) * SR)] if nm == 'raios' else bed(nm, b - a + .3, a)
        for q0, q1 in Q:
            i, j = int((q0 - a) * SR), int((q1 - a) * SR); f = int(.15 * SR); i0, j0 = max(0, i), min(len(x), j)
            if j0 > i0: m = np.ones(len(x)); m[i0:j0] = .55; k = np.ones(f) / f; x = x * np.convolve(np.pad(m, f, mode='edge'), k, 'same')[f:-f]
        T.add(x, a - .1 if a > .1 else 0, g * .6)
    for a, b, hz, g in ((0.0, 0.73, 4.8, .6), (28.22, 28.89, 4.8, .55), (37.86, 38.45, 4.8, .55), (50.36, 51.64, 2.5, .6), (60.11, 60.76, 4.8, .5), (115.8, 116.88, 2.3, .45), (118.02, 118.8, 3.8, .35), (125.71, 126.87, 4.8, .6)): T.steps(a, b, hz, g)
    T.add(moedas(.9, 16), S['rico'] + .02, .6); T.add(tremor(.6), S['sobe'] - .1, .5); T.add(tremor(.6, 2), S['abriu'] - .2, .5); T.add(tremor(.5, 3), S['engoliu'] + .55, .5)
    for l in open(H + '/score.txt'):
        l = l.split('#t')[0].strip()
        if not l or l.startswith('#'): continue
        p = l.split()
        if len(p) < 3: continue
        t = when(p[0]); q = p[1].split(':'); g = float(p[2]); pan = float(p[3]) if len(p) > 3 else 0.0; n += 1
        for a, b in Q:
            if a - .02 <= t < b - .06: print('LOG SOM_NA_FALA', p[0], p[1], round(t, 2))
        T.r(q[0], t, g * .9, pan, float(q[1]) if len(q) > 1 else 1.0, float(q[2]) if len(q) > 2 else None)
    T.q = (); T.save(H + '/out/sfx.wav'); print('sfx', n, 'falas', len(Q), 'por minuto', round(n / D * 60))
