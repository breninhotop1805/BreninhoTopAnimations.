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
# 27/12/2026: 'pano' (Mixkit 1898) BANNED by the user: a short 6.5 kHz hiss, "looks like the Minecraft spider", and it was the most used sound of EP49-51.
# Every old score that still says 'pano' gets one of these soft cloth moves (dark, slow attack, never the same twice in a row), and the weakest third is dropped.
MACIO = [('vulto2', .78, 1700, .42), ('fofo', .7, 1300, .4), ('vento4', .8, 1500, .4), ('desliza', .8, 1600, .35), ('asinha', .75, 1500, .3), ('vulto2', .62, 1400, .5), ('fofo', .9, 1500, .35), ('vento2', 1.1, 1300, .45)]
def macio(k, rate=1.0):
    n, r, f, d = MACIO[k % len(MACIO)]; x = pitch(real(n), r * (.85 + .15 * rate)); x = lp(x[:int(d * SR)], f, 3); return level(fade(x, .025, .14), .17)
class Track3(Track):
    pn = 0
    def r(self, name, at, g=1.0, pan=0.0, rate=1.0, cut=None):
        if name == 'pano':
            self.pn += 1
            if g < .42 and self.pn % 3 == 0: return
            self.log.append((at, 'macio')); self.add(macio(self.pn * 3, rate), at, g * .85, pan); return
        x = pitch(real(name), rate)
        if name == 'vulto': x = lp(x, 3000, 2)  # same family of hiss: darker
        if cut: x = fade(x[:int(cut * SR)], 0.001, 0.08)
        self.log.append((at, name)); self.add(x, at, g, pan)
if __name__ == '__main__': baixar()
