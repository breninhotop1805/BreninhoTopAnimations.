"""SFX v3 (EP47 on): real recordings first. REAL = name -> (file id, start, length, fade out[, low cut, high cut]).
The recordings come from Mixkit ("free to download and ready to use in your next video", Mixkit licence) and are NOT stored in the repo:
run `python3 rsfx3.py` once in a new container and it downloads what is missing into assets/sfx_real/. The CC0 library (sfx_cc0) and the synth beds of rsfx2 still work by name.
FONTES: Mixkit, "All of our sound effects are free to download and ready to use in your next video or audio project, under the Mixkit License"."""
import os, subprocess, sys
import numpy as np
from rsfx2 import *
from rsfx2 import _J, _R
DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'assets', 'sfx_real')
REAL = {
 # paper / post
 'papel': (2380, .18, .5, .1), 'papel2': (2386, .14, .5, .1), 'folha': (2384, 0, .3, .05), 'abre': (2996, .05, .5, .1), 'amassa': (2382, .1, 1.1, .2), 'amassa2': (2385, .45, 1.0, .2), 'vira': (1105, .14, .45, .1), 'folheia': (1100, .85, .9, .2),
 'papelada': (2388, .2, 3.6, .6), 'remexe': (2379, .8, 3.2, .5), 'desliza': (1530, .2, .3, .06), 'folhavento': (2653, .1, 3.2, .7), 'folhavento2': (2652, .7, 2.4, .6), 'cava': (2387, .5, 3.0, .4), 'pilha': (2381, .06, .8, .15), 'escreve': (2369, .02, .55, .1), 'assina': (2368, .02, 1.0, .2), 'tesoura': (2378, .2, .5, .08), 'rasga': (3102, 1.36, .62, .1), 'rasga2': (3102, .78, .45, .08),
 # animals
 'latido': (1, .04, .5, .15), 'latido2': (1, .86, .4, .15), 'latidog': (51, .16, .3, .1), 'latidos': (51, .16, 1.1, .2), 'latmed': (54, .16, .45, .15), 'rosna': (56, .3, 1.6, .3), 'rosnag': (59, .9, 1.6, .3), 'ofega': (52, .17, 1.5, .25), 'ofega2': (57, .2, 2.0, .3), 'chora': (467, 1.75, .9, .3), 'fareja': (49, .15, .6, .1), 'fareja2': (49, 3.1, .6, .1), 'feliz': (741, 2.85, .9, .2),
 'rugido': (6, .04, 1.1, .3), 'rugido2': (13, .1, 1.0, .25), 'leaog': (95, .95, 1.1, .3), 'leaor': (5, .2, 2.4, .5), 'bufa': (75, .3, .5, .1), 'pombos': (73, 1.1, 1.6, .5), 'asas': (2694, .18, .8, .3), 'coruja': (2466, .55, 2.2, .5),
 # wood, house, door
 'madeira': (2182, .04, .3, .1), 'tabuas': (3141, .02, .7, .2), 'domino': (3136, .1, 1.5, .4), 'quebra': (3208, .08, .8, .3), 'galho': (2943, 0, .3, .1), 'estala': (2945, 0, .25, .08), 'range': (179, .1, .75, .2), 'range2': (176, .3, .7, .15), 'range3': (178, .2, .75, .15), 'rangel': (337, .06, .35, .1), 'casco': (3076, .5, 3.6, .6), 'porta': (196, .02, .4, .1), 'portao': (194, .12, 1.0, .3), 'portaabre': (195, .1, .85, .25), 'range_porta': (199, 2.05, 1.6, .3), 'range_igreja': (193, .24, .9, .2), 'tranca': (187, 2.15, .5, .12), 'fecho': (2853, 0, .3, .1), 'chave': (2842, .35, .6, .1), 'arrasta': (191, .15, 1.1, .3), 'arrasta2': (1523, .15, .8, .2), 'armario': (1908, .75, 1.1, .25), 'caixa': (3154, .05, .5, .12),
 # breaks and hits
 'vidro': (1701, .1, 3.0, .9), 'cacos': (172, .15, 2.4, .5), 'vidrada': (759, 0, .6, .2), 'desaba': (1703, .03, 3.6, 1.0), 'entulho': (398, .1, 2.6, .6), 'corpo': (2498, .14, .35, .1), 'baque': (2151, .1, .3, .08), 'baque2': (2148, .1, .4, .1), 'chao': (2070, 0, .4, .1), 'pisao': (1974, 0, .7, .3), 'soco': (2144, 0, .25, .08), 'lata': (389, .08, .6, .2), 'metal': (2775, 0, .4, .12), 'metal2': (818, .12, .7, .2), 'tralha': (396, .25, 2.4, .5), 'piano': (408, 0, 1.9, .4), 'fofo': (754, 0, .4, .1),
 # air
 'vulto': (607, 0, .7, .15), 'vulto2': (2607, .2, .5, .1), 'vento1': (2604, .08, 1.5, .4), 'vento2': (2632, .1, .6, .12), 'vento3': (1488, .1, .45, .12), 'vento4': (1472, .16, .4, .1), 'grave': (1489, .42, .8, .2), 'corda': (730, .24, .3, .08), 'chicote': (2100, .2, .4, .1),
 # fire, weather, water
 'risca': (2590, .1, 1.1, .35), 'risca_longo': (2590, .1, 3.8, .8), 'chama': (1348, .3, 1.2, .3), 'pegafogo': (1349, .75, 1.6, .4), 'apaga': (1334, .12, .15, .04), 'trovao': (1278, .05, 3.6, 1.2), 'trovao2': (1301, .45, 3.6, 1.2), 'trovoada': (1297, 1.0, 4.0, 1.5), 'pingo': (3179, .02, .5, .15), 'remo': (1182, 2.6, 1.3, .3), 'remo2': (1182, 5.7, 1.3, .3),
 # sea and whale (EP48)
 'mergulho': (1180, .08, 1.6, .5), 'mergulho2': (2923, .05, 1.2, .35), 'salpico': (2922, 0, .5, .15), 'ondabate': (1202, 0, 1.3, .4), 'ondasobe': (1204, .6, 3.0, .8), 'afunda': (1178, 1.5, 3.0, .8), 'corredagua': (1192, 0, 3.5, .8), 'bum_agua': (1186, .18, 1.8, .7), 'bum_agua2': (1184, 0, 1.6, .6), 'bolhas': (3017, .6, 3.2, .7), 'bolhao': (1321, 0, .4, .1), 'gole': (1307, 1.68, .45, .12), 'peixe': (2457, 0, .35, .1), 'mastiga': (122, 0, .5, .12), 'mastiga2': (122, 2.0, .5, .12), 'mastiga3': (131, 0, .5, .12), 'gemido': (90, .5, 2.6, .6), 'roncobicho': (1956, .1, 1.4, .4), 'sopro': (1978, 0, 3.0, .8), 'sopro2': (2234, 0, 1.6, .4), 'viva': (459, .3, 3.2, .8), 'palmas': (354, .3, 3.2, .8), 'festa': (531, .3, 3.0, .8), 'saco': (1989, 0, .3, .1),
 # sky, geese, foam, crowd (EP50)
 'gansos': (20, .05, 4.7, .5), 'ganso1': (20, 1.55, .4, .1), 'ganso2': (20, 2.35, .55, .12), 'ganso3': (20, 3.15, .4, .1), 'ganso4': (20, 3.95, .45, .12), 'asas2': (2432, .75, .9, .25), 'asas3': (2697, .28, 1.6, .4), 'asinha': (2697, .3, .35, .1),
 'lata_abre': (1796, 0, .28, .08), 'espuma': (3181, .1, 2.6, .6), 'jatoar': (3215, .15, 1.6, .35), 'spray': (1890, .1, .6, .15), 'solta': (1020, .3, 1.6, .4), 'bexiga': (3052, .05, .7, .15), 'infla': (3073, .5, 1.0, .25), 'torcida': (462, .4, 5.5, 1.5), 'estadio': (3022, .5, 4.0, 1.2), 'aviaopassa': (1588, 16, 4.0, 1.2),
 # clocks and bells (low ones)
 'sino': (587, 0, 6.0, 2.5), 'sinoperto': (587, 2.55, 5.0, 2.0), 'tic': (1060, .33, .3, .1), 'tac': (1060, 1.34, .3, .1), 'tique': (1059, .1, .2, .05), 'coracao': (559, .02, 1.0, .3), 'coracao2': (498, .03, .8, .3),
 # trike, steps, breath
 'galope': (77, .3, 2.6, .3), 'galope2': (77, 4.0, 2.6, .3), 'galoperua': (83, .15, 2.6, .3), 'moedas': (1939, .06, .4, .1), 'moedas2': (3187, .2, .5, .12), 'agua': (1311, .35, .9, .25), 'mar': (1198, .3, .9, .25),
 'pedal': (2104, 1.3, 2.0, .3), 'raios': (1614, .28, 1.2, .3), 'colher': (2836, 0, .5, .15), 'respira': (2232, 1.2, 1.2, .3), 'suspiro': (2236, 2.6, 1.2, .4), 'grama': (1922, .1, .4, .1), 'folhas': (2428, .02, .4, .1), 'folhas2': (2430, .02, .4, .1), 'pisafolha': (2429, 0, .25, .08),
}
BEDS = {  # name -> (file id, start, usable length)
 'motor': (1572, 1, 16), 'torcidao': (462, 1.0, 7), 'arquib': (2111, .4, 2.6),
 'passaros': (2472, 16, 60), 'jardim': (2464, 20, 60), 'bosque': (1213, 2, 100), 'brisa': (1166, 1, 20), 'mata': (1237, 1, 22), 'grilos': (1787, 0, 32), 'grilos2': (1789, 0, 40), 'noite': (1224, 0, 45), 'uivo': (1276, 0, 30), 'topo': (1267, 0, 30), 'frio': (1172, 0, 25), 'interior': (1173, 0, 48), 'chuva': (1253, 0, 38), 'guarda': (1263, .1, 14), 'fogo': (1329, .5, 13), 'fogo2': (1330, .8, 22), 'rio': (2454, 1, 170), 'rio2': (2452, 1, 58), 'ondas': (1208, 4, 70), 'barco': (1187, .4, 32), 'estaleiro': (3074, .4, 16), 'caverna': (2499, 0, 45), 'relogio': (1060, .33, 22), 'multidao': (375, 0, 45), 'pedra': (1270, .1, 28), 'mardia': (1185, 1, 36), 'marbravo': (1199, 2, 60), 'marnoite': (1206, 2, 60), 'fundo': (1205, .5, 9), 'cachoeira': (2513, .5, 12), 'gaivotas': (1188, .2, 9),
}
IDS = sorted({v[0] for v in REAL.values()} | {v[0] for v in BEDS.values()})
def baixar():
    os.makedirs(DIR, exist_ok=True)
    for i in IDS:
        p = f'{DIR}/{i}.mp3'
        if not os.path.exists(p) or os.path.getsize(p) < 3000: subprocess.run(['curl', '-s', '-L', '-m', '60', '-A', 'sound-search/1.0', '-o', p, f'https://assets.mixkit.co/active_storage/sfx/{i}/{i}-preview.mp3'])
    print(len(IDS), 'sons')
_F = {}
def _raw(i, a=0, d=None):
    k = (i, a, d)
    if k not in _F: _F[k] = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(a)] + (['-t', str(d)] if d else []) + ['-i', f'{DIR}/{i}.mp3', '-ar', str(SR), '-ac', '1', '-f', 'f32le', '-'], capture_output=True).stdout, np.float32).astype(np.float64)
    return _F[k]
def real(name):
    i, a, d, r = REAL[name][:4]; x = _raw(i, a, d); assert len(x) > 400, (name, i); return level(fade(hp(x, 45), 0.002, r))
def bed(name, d, off=0.0, ref=0.12):  # looped with crossfade
    i, a, n = BEDS[name]; x = _raw(i, a, n); L = len(x); c = int(0.6 * SR); y = np.concatenate([x[c:L - c], x[L - c:] * np.linspace(1, 0, c) + x[:c] * np.linspace(0, 1, c)]); m = int(d * SR); o = int(off * SR) % len(y); z = np.resize(np.roll(y, -o), m)
    e = np.sqrt(np.mean(z ** 2)) + 1e-9; z = np.tanh(z / e * 0.6) / 0.6 * ref; return fade(z, min(0.25, d / 4), min(0.3, d / 4))
# 27/12/2026: gesture hiss BANNED by the user ("Minecraft spider"): old 'pano' (Mixkit 1898), 'vulto' (607), 'vulto2' (2607) and the short air puffs.
# Nothing replaces them: scores that still name them are silent there. What plays instead: real footsteps on the frame the foot lands (passos.txt, see passos()),
# the sound of the object that is moving, and the place.
FORA = {'pano', 'vulto', 'vulto2', 'vento2', 'vento3', 'vento4', 'asinha'}
PISO = {'duro': (542, 3200, 1.0), 'pedra': (539, 3000, .95), 'grama': (1232, 2600, .95), 'terra': (1236, 2600, .9)}  # surface -> (recording of someone walking, low-pass, pitch)
_B = {}; IDS = sorted(set(IDS) | {v[0] for v in PISO.values()})  # the walking recordings too: a new machine did not fetch them (EP66)
def banco(k):  # one recording cut into single steps, each levelled: no two equal steps in a row
    if k not in _B:
        i, f, r = PISO[k]; x = _raw(i, 0, 30); e = np.sqrt(np.convolve(x ** 2, np.ones(480) / 480, 'same'))[::240]; m = np.percentile(e, 99.5); L = []
        for q in range(8, len(e) - 80):
            if e[q] > .35 * m and e[q] == e[max(0, q - 40):q + 40].max():
                a = max(0, q * 240 - int(.035 * SR)); y = pitch(hp(lp(x[a:a + int(.3 * SR)], f, 2), 60), r); L.append(level(fade(y, .004, .12), .2))
        _B[k] = L; assert len(L) > 4, (k, len(L))
    return _B[k]
def passos(T, arq, piso, g=.5, mudo=(), peso={}):
    """arq: lines 'time corre|anda x dist name y' logged by qa35 (LOG PASSO). piso(t) -> surface or None. A crowd stepping together becomes at most 3 steps per 60 ms."""
    P = []; n = 0; r = np.random.default_rng(4)
    for l in open(arq):
        p = l.split(); t, x, d = float(p[0]), float(p[2]), float(p[3])
        if abs(x) > 1.25 or p[4] in mudo or float(p[5]) > 6: continue
        P.append((t, d, x, p[1], p[4]))
    P.sort(); u = []
    for t, d, x, m, nm in P:
        k = piso(t); u = [q for q in u if t - q < .06]
        if not k or len(u) >= 3: continue
        u.append(t); b = banco(k); w = peso.get(nm, 1.0); y = pitch(b[int(r.integers(len(b)))], r.uniform(.94, 1.07) / w ** .5)
        T.log.append((t, 'passo')); T.add(y, max(0, t - .03), g * (1.0 if m == 'corre' else .72) * min(1.15, (9 / max(5, d)) ** .7) * w * r.uniform(.8, 1), max(-.7, min(.7, x * .6))); n += 1
    return n
# Warm low body under every hit, as measured in his references (55-90% of their stereo effects sit under 150 Hz, tails of 40 ms to 0.3 s).
FUNDO = {'baque': 1.0, 'baque2': 1.0, 'corpo': .9, 'soco': 1.0, 'pisao': .8, 'desaba': 1.0, 'quebra': .8, 'tabuas': .7, 'portao': .9, 'porta': .7, 'tranca': .5, 'metal': .45, 'metal2': .35, 'madeira': .45, 'entulho': .7, 'caixa': .5, 'vidrada': .4, 'rugido': .5, 'galho': .4}
GOLPE = {1: ['impact-heavy-soft', 'impact-medium-soft', 'impact-heavy-firm'], 2: ['impact-deep-soft', 'cinematic-drum-big', 'boom-hit-soft', 'impact-deep-firm']}
AR = ['whoosh-medium-soft', 'whoosh-slow-soft', 'swish-soft', 'whoosh-medium-medium', 'whoosh-slow-medium']  # big flights only: smooth, low, never two within 2.5 s
def cc(n, r=1.0, f=None, d=None):
    x = pitch(load(n), r); x = lp(x, f, 2) if f else x; x = x[:int(d * SR)] if d else x; return level(fade(x, .004, min(.2, len(x) / SR / 3)), .2)
class Track3(Track):
    k = 0; ar_ = -9
    def r(self, name, at, g=1.0, pan=0.0, rate=1.0, cut=None):
        self.k += 1; q = (1, .93, 1.06, .97, 1.03)[self.k % 5]
        if name in ('vulto', 'vulto2') and g >= .5 and at - self.ar_ > 2.5:
            n = AR[self.k % len(AR)]; self.ar_ = at; self.log.append((at, 'ar')); self.add(cc(n, .8 * q, 1000), max(0, at - .1), g * .62, pan); return
        if name in FORA: return
        if name == 'fofo': self.log.append((at, name)); self.add(cc(['impact-medium-soft', 'impact-light-soft', 'impact-heavy-soft'][self.k % 3], q * min(1.25, max(.8, rate)), 1400), at, g * .8, pan * .6); return
        x = pitch(real(name), rate)
        if cut: x = fade(x[:int(cut * SR)], 0.001, 0.08)
        x = lp(x, QUENTE.get(name, 6000), 1 if name not in QUENTE else 2)  # nothing shrill
        if name in FUNDO:
            L = GOLPE[2 if g >= .7 and FUNDO[name] >= .8 else 1]; self.add(cc(L[self.k % len(L)], q * min(1.15, max(.75, rate)), None, .7), at, g * FUNDO[name] * .95, pan * .3); x = lp(x, 5000, 1); g *= .8
        self.log.append((at, name)); self.add(x, at, g, pan)
QUENTE = {'jatoar': 2600, 'espuma': 3200, 'asas2': 3000, 'asas': 3200, 'papelada': 4000, 'remexe': 3000, 'pisafolha': 3500, 'solta': 3000, 'tralha': 4500, 'folhas': 3800, 'entulho': 3800, 'chicote': 3500, 'spray': 3500, 'respira': 2600, 'suspiro': 2600}
SECO = {'interior': .3, 'frio': .5, 'brisa': .55, 'topo': .5, 'noite': .6, 'motor': .55}  # room tone and wind stay far behind; living places (birds, crickets, crowd, sea) stay audible
def ambiente(nm): return SECO.get(nm, .75)
if __name__ == '__main__': baixar()
