"""EP49 sound effects: real recordings (rsfx3). score.txt lines: "time sound[:rate[:cut]] gain [pan]"; time = shot+offset, @word[#n]+offset or seconds.
Beds follow the set of each part. Letters read aloud (quotes) get no effect: the score reader refuses events there and the beds go down."""
import sys, os, re, glob; H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(H, '..', 'roblox_base')); sys.path.insert(0, H)
from rsfx3 import *
from shotlist import shots
D = 121.64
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
BEDS_ = [('interior', 0, 7.0, .45), ('relogio', 1.0, 6.9, .16), ('grilos', 6.97, 11.0, .16), ('interior', 6.97, 20.45, .42), ('noite', 20.45, 22.5, .16), ('interior', 22.51, 25.3, .45), ('grilos', 25.31, 28.24, .18), ('interior', 28.24, 34.9, .45),
 ('relogio', 32.16, 34.9, .14), ('noite', 34.91, 37.6, .34), ('frio', 35.8, 37.6, .3), ('interior', 37.6, 47.08, .45), ('noite', 47.08, 48.48, .16), ('frio', 48.48, 58.5, .26), ('interior', 48.48, 67.3, .45), ('grilos', 67.31, 68.9, .18), ('interior', 68.88, 72.2, .42),
 ('noite', 72.22, 88.8, .3), ('interior', 72.69, 88.8, .3), ('frio', 76.0, 86.6, .22), ('noite', 88.8, 91.9, .3), ('interior', 91.94, 97.2, .4), ('noite', 97.2, 104.7, .2), ('grilos', 104.75, 106.8, .3), ('interior', 106.8, 114.7, .42), ('frio', 111.59, 121.64, .2), ('noite', 114.7, 121.64, .3)]
def toque(d, hz=24):  # old telephone heard as a muted hammer: no bell
    return level(lp(bater(d, hz), 1500), .17)
if __name__ == '__main__':
    T = Track3(D, ()); n = 0
    for nm, a, b, g in BEDS_:
        if b <= a: continue
        x = np.concatenate([np.tile(real('raios')[:int(.9 * SR)], 8)])[:int((b - a) * SR)] if nm == 'raios' else bed(nm, b - a + .3, a)
        for q0, q1 in Q:
            i, j = int((q0 - a) * SR), int((q1 - a) * SR); f = int(.15 * SR); i0, j0 = max(0, i), min(len(x), j)
            if j0 > i0: m = np.ones(len(x)); m[i0:j0] = .55; k = np.ones(f) / f; x = x * np.convolve(np.pad(m, f, mode='edge'), k, 'same')[f:-f]
        T.add(x, a - .1 if a > .1 else 0, g * ambiente(nm))
    def piso(t): B = [b[0] for b in BEDS_ if b[1] <= t < b[2]]; return 'duro' if 'interior' in B else 'grama' if 'mata' in B else 'pedra'
    print('passos', passos(T, H + '/passos.txt', piso, .62))  # every step on the frame the foot lands
    T.add(toque(.36, 30), S['campa'] + .04, .55); T.add(toque(.62), S['telefone'] + .04, .7); T.add(toque(.3), S['telefone'] + .86, .6); T.add(toque(.7), S['toca'] + .42, .75); T.add(queda(1.2), S['rola'], .4); T.add(tremor(.5), S['geladeira'] + .85, .5)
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
