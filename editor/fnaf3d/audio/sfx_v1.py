"""SFX do video 1 v1 (3D): tudo sintetizado, no tempo dos planos de src/v1/*.js -> out/v1/sfx.wav"""
import numpy as np, wave, sys, os
sys.path.insert(0, os.path.dirname(__file__))
from sfx_base import *
import sfx_base as B

def buzz(dur=1.0, flick=None):          # zumbido de lampada (60 Hz + harmonicos) com falhas
    n = int(dur * SR); t = np.arange(n) / SR
    s = sum(np.sign(np.sin(2 * np.pi * f * t)) * a for f, a in [(120, 0.5), (240, 0.25), (360, 0.12)])
    s = lowpass(s, 0.3); e = np.minimum(1, t / 0.02) * np.minimum(1, (dur - t) / 0.05)
    if flick is not None: e = e * flick(t)
    return s * e
def servo(dur=0.5, f0=420):              # motor/servo animatronico
    n = int(dur * SR); t = np.arange(n) / SR; f = f0 * (1 + 0.25 * np.sin(np.pi * t / dur))
    ph = np.cumsum(f) / SR; s = (2 * (ph % 1) - 1) * 0.5 + np.sin(2 * np.pi * ph * 2) * 0.3
    return lowpass(s, 0.25) * np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 0.6
def crt_on():
    a = thud(60, 0.08, 0.3); n = int(0.6 * SR); t = np.arange(n) / SR
    w = np.sin(2 * np.pi * 15700 / 4 * t) * env(n, 0.01, 0.25) * 0.15 + static(0.6)[:n] * env(n, 0.005, 0.12) * 0.5
    w[:len(a)] += a; return w
def beep(f=1200, dur=0.08):
    n = int(dur * SR); t = np.arange(n) / SR; return np.sin(2 * np.pi * f * t) * np.minimum(1, t / 0.003) * np.minimum(1, (dur - t) / 0.01) * 0.6
def wood_slam():
    a = thud(95, 0.09, 0.6); n = len(a); t = np.arange(n) / SR
    knockn = lowpass(noise(0.6)[:n], 0.35) * env(n, 0.0005, 0.03) * 1.5
    return a * 1.2 + knockn
def growl(dur=0.7, f0=70):
    n = int(dur * SR); t = np.arange(n) / SR; f = f0 + 12 * np.sin(2 * np.pi * 5 * t)
    ph = np.cumsum(f) / SR; s = np.tanh(2.5 * ((2 * (ph % 1) - 1) + 0.4 * lowpass(noise(dur)[:n], 0.1)))
    return lowpass(s, 0.2) * np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 0.5
def run_steps(t0, t1, dt, g0, g1, f0=70):
    ts = np.arange(t0, t1, dt)
    for i, t in enumerate(ts): add(metal_step(f0 + (i % 2) * 9), t + rng.uniform(-0.008, 0.008), g0 + (g1 - g0) * i / max(1, len(ts) - 1))
def music_box(notes, start, step, until, gain, slow_from=None):
    tt = start; i = 0
    while tt < until:
        f = notes[i % len(notes)]; g = gain(tt)
        if slow_from and tt > slow_from: f *= 1 - 0.18 * (tt - slow_from)   # desafina quando acaba a corda
        add(bell(f, 0.9, 0.45, 1.0), tt, g); add(bell(f * 2, 0.4, 0.12, 0.3), tt, g)
        st = step * (1 + (2.2 * (tt - slow_from) if slow_from and tt > slow_from else 0)); tt += st; i += 1

# ================= ABERTURA (0 - 5,92) =================
add(whoosh(0.35, True), 0.0, 0.25); run_steps(0.04, 1.08, 0.16, 0.3, 0.45)           # Foxy correndo pra lente
run_steps(1.12, 2.22, 0.16, 0.45, 0.3); add(whoosh(0.45, False), 1.45, 0.4)              # passa pela camera
add(static(0.14), 2.22, 0.35); add(glitch(0.12), 2.26, 0.2); add(growl(0.35, 75), 2.45, 0.3)   # Phantom Foxy
add(whoosh(0.3, True), 2.7, 0.2); add(breath(0.5, True), 2.78, 0.35); add(sting(0.5), 2.76, 0.12)   # Nightmarionne
for i, t in enumerate(np.arange(3.24, 4.52, 0.714)): add(alarm(0.18, 700), t + 0.18, 0.08)          # alarme do SL
for t in [3.35, 3.95]: add(heartbeat(), t, 0.35)
add(static(0.1), 4.56, 0.4); add(sting(0.8), 4.57, 0.32); add(thud(55, 0.2, 0.6), 4.57, 0.4)      # Yenndo aparece
add(servo(0.35, 380), 5.3, 0.22); add(growl(0.5, 60), 5.4, 0.25)
# ================= FNAF 1 (5,92 - 16,72) =================
add(whoosh(0.4, True), 5.84, 0.25)
add(click(), 6.19, 0.45); add(buzz(0.45, lambda t: (np.sin(t * 70) > -0.3) * 1.0), 6.2, 0.08)       # luz do corredor
for t in [6.72, 7.19, 7.66, 8.13]: add(footstep(62), t, 0.5); add(servo(0.25, 300), t + 0.05, 0.08)  # Freddy entrando
add(sting(0.6), 8.84, 0.15); add(servo(0.4, 260), 8.86, 0.12)
add(curtain(0.8), 9.55, 0.35); add(servo(0.5, 330), 10.1, 0.12)                                    # Pirate Cove
add(growl(0.5, 80), 10.75, 0.3)
add(whoosh(0.4, True), 11.3, 0.3)
run_steps(11.42, 12.80, 0.15, 0.35, 0.5)                                                           # arrancada / travelling
add(static(0.86), 12.80, 0.12); add(click(), 12.8, 0.3); run_steps(12.82, 13.66, 0.15, 0.12, 0.15)  # CCTV
run_steps(13.66, 15.78, 0.15, 0.3, 0.55, 74)                                                       # telefone/painel: chegando
add(click(), 15.5, 0.6)                                                                            # botao
add(slam(), 15.8, 0.55)                                                                            # porta de metal desce
for t in [16.18, 16.36, 16.54]: add(knock(), t, 0.6)                                               # Foxy bate na porta
# ================= FNAF 2 (16,72 - 26,94) =================
add(whoosh(0.4, True), 16.64, 0.3)
melody = [784, 659, 698, 784, 1047, 988, 880, 784, 659, 587, 523, 587, 659, 784]      # caixinha de musica (original)
def mb_gain(tt):
    if 23.06 <= tt < 24.1: return 0.2           # tablet: alta
    if 18.52 <= tt < 20.26 or 21.14 <= tt < 22.46: return 0.05    # corredor: distante
    return 0.12
music_box(melody, 16.75, 0.2, 24.05, mb_gain, slow_from=23.55)
add(creak(0.4, 170), 17.66, 0.3); add(whoosh(0.3, True), 17.9, 0.15)                                # tampa levanta
add(thud(85, 0.1, 0.4), 18.32, 0.55); add(thud(110, 0.05, 0.2), 18.46, 0.25)                         # tampa cai + quique
add(servo(0.6, 240), 17.85, 0.1)
add(click(), 18.53, 0.5); [add(click(), t, 0.18) for t in [18.8, 19.05, 19.2]]                      # lanterna
add(growl(0.6, 72), 19.6, 0.25); add(servo(0.5, 280), 20.3, 0.12)
run_steps(21.2, 22.46, 0.15, 0.3, 0.55)                                                            # Withered Foxy corre
add(sting(0.7), 22.48, 0.25)
add(beep(1500, 0.06), 23.07, 0.3); [add(beep(900, 0.1), t, 0.25) for t in [23.6, 23.9, 24.1, 24.3]]  # tablet, alerta
add(static(0.15), 24.55, 0.4); add(sting(0.8), 24.6, 0.3); add(pop_sfx(), 24.58, 0.15)            # Puppet brota
add(whoosh(0.4, True), 25.85, 0.35); jump(25.97)
add(static(0.35), 26.55, 0.35)
# ================= FNAF 3 (26,94 - 33,08) =================
add(whoosh(0.4, True), 26.86, 0.3)
add(buzz(1.0), 26.94, 0.05); add(buzz(0.6, lambda t: 0.5 + 0.5 * (np.sin(t * 40) > 0)), 28.88, 0.05)
for t in [28.0, 28.3, 28.55]: add(glitch(0.12), t, 0.2)
add(static(0.12), 29.5, 0.45); add(sting(0.8), 29.52, 0.3); add(growl(0.5, 70), 29.6, 0.25)
add(servo(0.7, 300), 30.3, 0.1)
add(click(), 31.12, 0.4); add(static(1.16), 31.12, 0.1)                                         # monitor
add(whoosh(0.3, False), 32.28, 0.4); jump(32.52, low=True); add(static(0.25), 32.86, 0.4)
# ================= FNAF 4 (33,08 - 43,38) =================
add(whoosh(0.4, True), 33.0, 0.3)
add(breath(1.0, True), 33.2, 0.35); add(breath(0.8, False), 34.2, 0.3)
add(sting(1.2), 34.32, 0.12); add(creak(0.5, 150), 35.3, 0.15)
add(curtain(0.3), 36.3, 0.12)                                                                      # chama da abobora
add(creak(1.0, 160), 36.95, 0.3); add(servo(0.8, 230), 37.0, 0.1)                                  # armario
add(breath(0.8, True), 38.15, 0.4); add(creak(0.6, 120), 38.3, 0.2)                                # na cama
for i in range(8): add(tick(), 39.05 + i * 0.16, 0.2)
add(creak(0.4, 200), 40.45, 0.2); add(wood_slam(), 40.85, 0.6)                                     # porta bate
add(click(), 41.47, 0.6); add(click(), 41.74, 0.6); add(breath(0.5, False), 41.85, 0.3)            # lanterna liga/desliga
add(whoosh(0.35, True), 42.3, 0.35); jump(42.42); add(static(0.4), 42.95, 0.35)
# ================= SL (43,38 - 55,80) =================
add(whoosh(0.4, True), 43.3, 0.3); add(hiss(1.4), 43.38, 0.12)
for t in np.arange(43.5, 46.8, 0.714): add(alarm(0.18, 700), t, 0.07)
add(servo(0.6, 260), 45.0, 0.15); add(thud(50, 0.3, 0.8), 45.85, 0.35)
add(servo(0.4, 340), 46.25, 0.15)
for t in [46.95, 47.17, 47.39]: add(crt_on(), t, 0.35)                                            # monitores ligando
add(beep(1800, 0.05), 48.45, 0.35); add(beep(2400, 0.05), 48.53, 0.3)                              # Custom Night
add(buzz(1.1), 49.38, 0.04)
add(static(0.1), 50.6, 0.45); add(sting(0.9), 50.62, 0.35); add(thud(55, 0.2, 0.6), 50.62, 0.4)    # surge
add(servo(0.7, 300), 51.95, 0.15)
add(hiss(1.0), 52.7, 0.2)
for t in np.arange(52.75, 54.8, 0.36): add(alarm(0.15, 990), t, 0.14)                              # alarme de O2
for t in [54.05, 54.33, 54.6]: add(metal_step(66), t, 0.4)                                         # Yenndo avanca
add(whoosh(0.35, True), 54.85, 0.35); jump(55.0)
add(static(0.3), 55.44, 0.4)
# ================= FINAL FNAF 1 (55,80 - 58,49) =================
add(whoosh(0.4, False), 55.74, 0.25)
add(servo(0.4, 280), 56.75, 0.1); add(servo(0.6, 250), 57.6, 0.12)
add(bell(220, 1.4, 0.8, 0.1), 57.9, 1)

t_all = np.arange(N) / SR
B.mix += 0.004 * np.sin(2 * np.pi * 50 * t_all) + 0.025 * lowpass(rng.standard_normal(N) * 0.4, 0.015)
m = np.tanh(B.mix * 1.15) * 0.8
pcm = (np.clip(m, -1, 1) * 32767).astype(np.int16)
os.makedirs('out/v1', exist_ok=True)
with wave.open('out/v1/sfx.wav', 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(np.stack([pcm, pcm], 1).tobytes())
print('ok', np.abs(m).max())
