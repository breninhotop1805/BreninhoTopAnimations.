"""EP47 sound effects: real recordings (rsfx3). score.txt lines: "time sound[:rate[:cut]] gain [pan]"; time = shot+offset, @word[#n]+offset or seconds.
Beds follow the set of each part. Letters read aloud (quotes) get no effect: the score reader refuses events there and the beds go down."""
import sys, os, re, glob; H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(H, '..', 'roblox_base')); sys.path.insert(0, H)
from rsfx3 import *
from shotlist import shots
D = 131.8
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
BEDS_ = [('passaros', 0, 5.72, .5), ('folhavento_', 0, 0, 0), ('passaros', 7.96, 14.1, .4), ('interior', 14.1, 18.34, .35), ('passaros', 18.34, 27.0, .42), ('interior', 27.0, 37.34, .4), ('relogio', 27.3, 29.34, .5), ('brisa', 37.34, 38.38, .6), ('interior', 38.38, 40.17, .4), ('raios', 41.0, 46.72, .5), ('brisa', 40.17, 46.72, .55),
 ('uivo', 46.72, 61.47, .5), ('grilos', 46.72, 53.0, .22), ('fogo', 53.1, 54.1, .7), ('fogo', 61.47, 62.0, .4), ('uivo', 61.97, 77.31, .55), ('casa_', 0, 0, 0), ('interior', 77.31, 77.99, .4), ('topo', 77.99, 86.4, .55), ('interior', 86.4, 94.14, .4), ('topo', 94.14, 101.6, .55), ('rio2', 102.9, 104.73, .5), ('uivo', 104.73, 105.92, .5), ('rio2', 105.92, 106.94, .6),
 ('grilos2', 106.94, 107.99, .35), ('frio', 107.99, 121.72, .45), ('grilos2', 121.72, 125.3, .35), ('passaros', 124.95, 131.8, .6)]
if __name__ == '__main__':
    T = Track3(D, ()); n = 0
    for nm, a, b, g in BEDS_:
        if b <= a: continue
        x = np.concatenate([np.tile(real('raios')[:int(.9 * SR)], 8)])[:int((b - a) * SR)] if nm == 'raios' else bed(nm, b - a + .3, a)
        for q0, q1 in Q:
            i, j = int((q0 - a) * SR), int((q1 - a) * SR); f = int(.15 * SR); i0, j0 = max(0, i), min(len(x), j)
            if j0 > i0: m = np.ones(len(x)); m[i0:j0] = .55; k = np.ones(f) / f; x = x * np.convolve(np.pad(m, f, mode='edge'), k, 'same')[f:-f]
        T.add(x, a - .1 if a > .1 else 0, g)
    for a, b, hz, g in ((0.0, 0.3, 4.7, .6), (8.0, 9.1, 2.9, .4), (20.3, 20.78, 3.1, .45), (46.75, 48.9, 2.45, .5), (106.96, 107.97, 4.6, .6)): T.steps(a, b, hz, g)
    T.add(moedas(1.9, 34), 10.82, .75); T.add(tremor(.75), 16.3, .5); T.add(bater(.9), when('@oito-.1'), .5, .2); T.add(queda(103.6 - 101.05), 101.05, .75); T.add(tremor(.55, 2), 66.2, .5)
    for l in open(H + '/score.txt'):
        l = l.split('#t')[0].strip()
        if not l or l.startswith('#'): continue
        p = l.split()
        if len(p) < 3: continue
        t = when(p[0]); q = p[1].split(':'); g = float(p[2]); pan = float(p[3]) if len(p) > 3 else 0.0; n += 1
        for a, b in Q:
            if a - .02 <= t < b - .06: print('LOG SOM_NA_FALA', p[0], p[1], round(t, 2))
        T.r(q[0], t, g, pan, float(q[1]) if len(q) > 1 else 1.0, float(q[2]) if len(q) > 2 else None)
    T.q = (); T.save(H + '/out/sfx.wav'); print('sfx', n, 'falas', len(Q), 'por minuto', round(n / D * 60))
