"""trilha do video 8: SO a Numbers (TEMPOREX, instrumental) — a unica musica do canal daqui pra frente.
Comeca no primeiro som (sem silencio), nivelada em -20 LUFS, fade-out no fim. A mixagem poe ~12,5 dB abaixo da voz.
entrada: out/v8/aud/numbers_full.wav (extraida do mp4 do usuario) -> out/v8/aud/mus_raw.wav"""
import numpy as np, soundfile as sf, subprocess, tempfile, os
from scipy.signal import butter, sosfilt
SR = 48000; DUR = 60.0; N = int(DUR * SR); TARGET = -20.0
def lufs(x):
    f = tempfile.mktemp(suffix='.wav'); sf.write(f, x.astype(np.float32), SR)
    o = subprocess.run(["ffmpeg", "-nostats", "-i", f, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr; os.remove(f)
    return float([l for l in o.splitlines() if l.strip().startswith("I:")][-1].split()[1])
x, sr = sf.read('out/v8/aud/numbers_full.wav', always_2d=True); assert sr == SR
e = np.abs(x).max(1); i0 = int(np.argmax(e > 10 ** (-45 / 20)))
seg = x[i0:i0 + N].copy()
if len(seg) < N:   # (nao acontece: a faixa tem 3 min) — emenda em loop com crossfade
    seg = np.concatenate([seg, x[i0:i0 + N - len(seg)]])
seg = sosfilt(butter(2, 28, 'high', fs=SR, output='sos'), seg, axis=0)
g = TARGET - lufs(seg); seg *= 10 ** (g / 20); print('ganho %.1f dB' % g)
m = int(0.012 * SR); seg[:m] *= np.linspace(0, 1, m)[:, None]
m = int(1.6 * SR); seg[-m:] *= (np.cos(np.linspace(0, np.pi / 2, m)) ** 2)[:, None]
sf.write('out/v8/aud/mus_raw.wav', seg.astype(np.float32), SR, subtype='FLOAT'); print('ok musica v8', i0 / SR)
