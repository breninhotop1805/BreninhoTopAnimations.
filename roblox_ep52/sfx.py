"""EP52 sound effects: real recordings (rsfx3). score.txt lines: "time sound[:rate[:cut]] gain [pan]"; time = shot+offset, @word[#n]+offset or seconds.
Beds follow the set of each part. Letters read aloud (quotes) get no effect: the score reader refuses events there and the beds go down."""
import sys, os, re, glob; H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(H, '..', 'roblox_base')); sys.path.insert(0, H)
from rsfx3 import *
from shotlist import shots
D = 134.74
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
BEDS_ = [('multidao', 0, 7.0, .1), ('jardim', 0, 24.8, .22), ('multidao', 7.0, 17.1, .2), ('grilos', 25.1, 32.3, .26), ('jardim', 32.4, 33.1, .3), ('grilos2', 33.1, 39.1, .24), ('jardim', 39.2, 42.9, .28), ('noite', 42.95, 81.0, .3), ('brisa', 74.0, 76.9, .22), ('noite', 81.0, 83.75, .22), ('jardim', 83.75, 117.7, .22), ('multidao', 84.6, 93.4, .22),
 ('motor', 104.4, 106.0, .28), ('multidao', 105.8, 117.7, .1), ('mata', 117.76, 121.55, .34), ('jardim', 121.5, 122.7, .3), ('interior', 122.7, 134.74, .36)]
if __name__ == '__main__':
    T = Track3(D, ()); n = 0
    for nm, a, b, g in BEDS_:
        if b <= a: continue
        x = np.concatenate([np.tile(real('raios')[:int(.9 * SR)], 8)])[:int((b - a) * SR)] if nm == 'raios' else bed(nm, b - a + .3, a)
        for q0, q1 in Q:
            i, j = int((q0 - a) * SR), int((q1 - a) * SR); f = int(.15 * SR); i0, j0 = max(0, i), min(len(x), j)
            if j0 > i0: m = np.ones(len(x)); m[i0:j0] = .55; k = np.ones(f) / f; x = x * np.convolve(np.pad(m, f, mode='edge'), k, 'same')[f:-f]
        T.add(x, a - .1 if a > .1 else 0, g * .6)
    for a, b, hz, g in ((S['corre'] + .18, S['divide'], 5.0, .6), (S['duas'], S['elefante_corre'], 5.0, .6), (S['escorrego'], S['escorrego'] + .4, 4.8, .6), (S['pontinha'], S['ziperes'], 2.0, .2), (S['homens'], S['homens'] + .95, 2.4, .35)): T.steps(a, b, hz, g)
    for l in open(H + '/score.txt'):
        l = l.split('#t')[0].strip()
        if not l or l.startswith('#'): continue
        p = l.split()
        if len(p) < 3: continue
        t = when(p[0]); q = p[1].split(':'); g = float(p[2]); pan = float(p[3]) if len(p) > 3 else 0.0; n += 1
        for a, b in Q:
            if a - .02 <= t < b - .06: print('LOG SOM_NA_FALA', p[0], p[1], round(t, 2))
        if q[0] == 'fecho': T.add(ziper(float(q[2]) if len(q) > 2 else .35, float(q[1]) if len(q) > 1 else 1.0, n), t, g * .9); continue
        T.r(q[0], t, g * .9, pan, float(q[1]) if len(q) > 1 else 1.0, float(q[2]) if len(q) > 2 else None)
    T.q = (); T.save(H + '/out/sfx.wav'); print('sfx', n, 'falas', len(Q), 'por minuto', round(n / D * 60))
