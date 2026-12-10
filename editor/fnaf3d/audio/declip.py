#!/usr/bin/env python3
"""Declipper para narracao gravada estourada (clip ~1,5 suavizado pelo mp3).

Reconstroi as amostras cortadas por interpolacao AR de minimos quadrados (Janssen), com a restricao de
consistencia (a amostra reconstruida nunca fica abaixo do nivel de corte, no mesmo sinal).
uso: declip.py entrada saida.wav   (saida float32, mono, 48 kHz, ganho -12 dB para caber os picos restaurados)
"""
import sys, subprocess
import numpy as np
from scipy.linalg import solve_toeplitz, solve
import soundfile as sf

SR = 48000
src, dst = sys.argv[1], sys.argv[2]
x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'],
                                 capture_output=True, check=True).stdout, np.float32).astype(np.float64)

# nivel de corte: comeco da "corcova" do histograma perto do maximo
a = np.abs(x)
h, e = np.histogram(a[a > 0.3], bins=200)
pk = e[np.argmax(h[100:]) + 100]  # moda da regiao alta = nivel de corte
T = 0.9 * pk
clip = a > T
clip = clip | np.r_[False, clip[:-1]] | np.r_[clip[1:], False]  # dilata 1 amostra (ringing do mp3)
print(f'corte ~{pk:.3f}, limiar {T:.3f}, amostras marcadas {clip.mean() * 100:.1f}%')

P, C, CTX = 32, 1024, 768
y = x.copy()


def lpc(w, p):
    r = np.correlate(w, w, 'full')[len(w) - 1:len(w) + p]
    r[0] *= 1.0001
    r[0] += 1e-9
    av = solve_toeplitz(r[:p], -r[1:p + 1])
    return np.r_[1.0, av]


for b0 in range(0, len(x), C):
    b1 = min(len(x), b0 + C)
    if not clip[b0:b1].any():
        continue
    w0, w1 = max(0, b0 - CTX), min(len(x), b1 + CTX)
    w = x[w0:w1].copy()
    U = np.flatnonzero(clip[w0:w1])
    sg = np.sign(w[U])
    cur = w.copy()
    for it in range(3):
        av = lpc(cur * np.hanning(len(cur)), P)
        ra = np.correlate(av, av, 'full')  # autocorrelacao do filtro de erro de predicao (len 2P+1)
        z = cur.copy(); z[U] = 0
        rhs = np.convolve(z, ra, 'same')[U]
        # matriz R[U,U]
        d = np.abs(U[:, None] - U[None, :])
        RU = np.where(d <= P, ra[P + np.minimum(d, P)], 0.0)
        RU[np.diag_indices_from(RU)] += 1e-6
        xu = solve(RU, -rhs, assume_a='pos')
        # consistencia: nao pode ficar abaixo do corte
        xu = np.where(sg * xu < T, sg * T, np.clip(xu, -2.2 * T, 2.2 * T))
        cur[U] = xu
    y[b0:b1] = np.where(clip[b0:b1], cur[b0 - w0:b1 - w0], x[b0:b1])

y *= 10 ** (-12 / 20)
print(f'pico restaurado {np.abs(y).max() * 10 ** (12 / 20):.2f} (antes {a.max():.2f})')
sf.write(dst, y.astype(np.float32), SR, subtype='FLOAT')
