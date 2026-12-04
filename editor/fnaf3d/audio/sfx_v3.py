"""SFX do video 1 (rev3: sincronizado aos planos novos + cartelas + flash_1.wav): sintese de qualidade (filtros Butterworth, estereo, reverb de sala por convolucao,
impactos metalicos modais, passos em camadas). SEM melodia (caixinha de musica/sino proibidos: nunca 2 musicas).
saida: out/v1/sfx.wav (48 kHz, estereo, float)"""
import numpy as np, soundfile as sf, os
from scipy.signal import butter, sosfilt, fftconvolve

SR = 48000; DUR = 58.49; N = int(DUR * SR)
rng = np.random.default_rng(7)
MIX = np.zeros((N, 2)); WET = np.zeros((N, 2))

# ---------------- utilidades ----------------
def tt(d): return np.arange(int(d * SR)) / SR
def nz(d): return rng.standard_normal(int(d * SR))
def bp(x, lo, hi, o=4): return sosfilt(butter(o, [lo, hi], 'band', fs=SR, output='sos'), x)
def lp(x, f, o=4): return sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x)
def hp(x, f, o=4): return sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x)
def adsr(n, a, r, shape=1.0):
    t = np.arange(n) / SR; e = np.minimum(1, t / max(a, 1e-4)); return e * np.exp(-np.maximum(0, t - a) / max(r, 1e-4)) ** shape
def fade(x, fi=0.003, fo=0.02):
    n = len(x); a = min(n, int(fi * SR)); b = min(n, int(fo * SR)); x = x.copy()
    sh = (-1,) + (1,) * (x.ndim - 1)
    if a: x[:a] *= np.linspace(0, 1, a).reshape(sh)
    if b: x[-b:] *= np.linspace(1, 0, b).reshape(sh)
    return x
def norm(x, p=1.0): m = np.abs(x).max(); return x * (p / m) if m > 0 else x
def sweep_bp(x, f0, f1, q=2.0, steps=48):
    """passa-faixa com centro varrendo f0->f1 (log) em blocos com crossfade"""
    n = len(x); out = np.zeros(n); B = max(1, n // steps); win = np.hanning(2 * B)
    for i in range(0, n, B):
        k = i / max(1, n - 1); fc = f0 * (f1 / f0) ** k; lo, hi = fc / (1 + 1 / q), min(SR / 2 - 100, fc * (1 + 1 / q))
        seg = x[max(0, i - B):min(n, i + B)]; y = bp(seg, max(20, lo), hi, 2)
        w = win[:len(y)] if len(y) == 2 * B else np.hanning(len(y))
        out[max(0, i - B):max(0, i - B) + len(y)] += y * w
    return out

# reverb de sala: IR sintetica (reflexoes iniciais + cauda difusa com HF caindo mais rapido)
def make_ir(rt=0.9, size=1.0):
    n = int(rt * 1.3 * SR); t = np.arange(n) / SR; ir = np.zeros((n, 2))
    for ch in range(2):
        tail = rng.standard_normal(n) * np.exp(-6.9 * t / rt)
        lo = lp(tail, 1800, 2); hi = hp(tail, 1800, 2) * np.exp(-6.9 * t / (rt * 0.45))
        ir[:, ch] = (lo + hi) * np.minimum(1, t / 0.012)
        for k in range(10):   # reflexoes iniciais
            d = int((0.004 + rng.random() * 0.035 * size) * SR); ir[d, ch] += (0.6 - 0.05 * k) * rng.choice([-1, 1])
    return ir / np.abs(ir).sum(0).max() * 4
IR = make_ir(1.1)

def add(x, t0, g=1.0, pan=0.0, wet=0.25):
    """mono ou estereo -> mix no tempo t0 (s), ganho em dB se negativo? nao: linear. pan -1..1"""
    if x.ndim == 1:
        a = (pan + 1) * np.pi / 4; x = np.stack([x * np.cos(a), x * np.sin(a)], 1) * np.sqrt(2)
    i = int(t0 * SR); j = min(N, i + len(x))
    if j <= i: return
    MIX[i:j] += x[:j - i] * g; WET[i:j] += x[:j - i] * g * wet

def panmove(x, p0, p1):
    k = np.linspace(0, 1, len(x)); a = (p0 + (p1 - p0) * k + 1) * np.pi / 4
    return np.stack([x * np.cos(a), x * np.sin(a)], 1) * np.sqrt(2)

# ---------------- instrumentos ----------------
def metal_hit(f0=180, dur=1.2, bright=1.0, damp=1.0):
    """impacto metalico modal: parciais inarmonicos (placa) com decaimentos diferentes + transiente"""
    t = tt(dur); s = np.zeros(len(t))
    ratios = [1, 1.59, 2.14, 2.30, 2.65, 2.92, 3.50, 4.16, 4.80, 5.42, 6.20]
    for k, r in enumerate(ratios):
        f = f0 * r * (1 + 0.004 * rng.standard_normal())
        if f > 16000: break
        dec = (0.9 / (1 + 0.35 * k)) * dur / damp
        s += np.sin(2 * np.pi * f * t + rng.random() * 6.28) * np.exp(-t / dec) * (bright ** k) / (1 + 0.25 * k)
    clank = hp(nz(dur), 1500) * adsr(len(t), 0.0005, 0.012) * 0.8
    return fade(norm(s * 0.7 + clank), 0.0005, 0.05)

def thump(f0=60, dur=0.5, click=0.4):
    """impacto grave (corpo pesado / porta) com queda de pitch"""
    t = tt(dur); f = f0 * (1 + 1.5 * np.exp(-t / 0.025)); ph = 2 * np.pi * np.cumsum(f) / SR
    body = np.sin(ph) * adsr(len(t), 0.001, dur * 0.28)
    k = lp(nz(dur), 3500) * adsr(len(t), 0.0005, 0.01) * click
    return fade(norm(np.tanh(1.6 * (body + k))))

def step(heavy=1.0, metal=0.5):
    """passo de animatronico: batida do pe + raspada + tilintar metalico"""
    d = 0.35; t = tt(d)
    heel = thump(55 + 15 * rng.random(), d, 0.6) * 0.9 * heavy
    scuff = bp(nz(d), 500, 3000) * adsr(len(t), 0.004, 0.04) * 0.35
    clink = np.zeros(len(t))
    if metal > 0: m = metal_hit(900 + 600 * rng.random(), 0.25, 0.8, 2.0); clink[:len(m)] = m * 0.25 * metal
    return norm(heel + scuff + clink) * (0.7 + 0.3 * rng.random())

def steps(t0, t1, dt, g, heavy=1.0, metal=0.5, p0=0.0, p1=0.0, wet=0.3):
    t = t0; k = 0
    while t < t1:
        u = (t - t0) / max(1e-3, t1 - t0); add(step(heavy, metal), t + 0.012 * rng.standard_normal(), g * (0.85 if k % 2 else 1), p0 + (p1 - p0) * u, wet)
        t += dt * (1 + 0.04 * rng.standard_normal()); k += 1

def servo(dur=0.5, f0=300, up=True):
    """servo/motor: zumbido harmonico do motor + engrenagem (graos) + subida/descida de rotacao"""
    t = tt(dur); n = len(t); u = t / dur
    f = f0 * (0.75 + 0.5 * (u if up else 1 - u)) * (1 + 0.01 * np.sin(2 * np.pi * 31 * t))
    ph = 2 * np.pi * np.cumsum(f) / SR
    whine = sum(np.sin(ph * h) / h ** 1.3 for h in range(1, 9))
    gear_rate = f / 6; gph = np.cumsum(gear_rate) / SR; ticks = (np.diff(np.floor(gph), prepend=0) > 0).astype(float)
    gear = bp(np.convolve(ticks, np.exp(-np.arange(200) / 25), 'same') + 0.1 * nz(dur), 1500, 7000)
    e = np.sin(np.pi * np.clip(u, 0, 1)) ** 0.5
    return fade(norm(bp(whine, 120, 6000) * 0.6 + gear * 0.5) * e, 0.01, 0.04)

def whoosh(dur=0.4, up=True, pan=(-0.6, 0.6)):
    x = nz(dur); y = sweep_bp(x, 250 if up else 2500, 2500 if up else 250, 1.6)
    t = tt(dur); e = np.sin(np.pi * np.clip(t / dur, 0, 1)) ** (1.5 if up else 2.5)
    e = e * (t / dur if up else 1) ** 0.6
    return panmove(norm(y * e), *pan)

def static(dur=0.3, crackle=0.5):
    x = hp(nz(dur), 300) * 0.5 + bp(nz(dur), 2000, 9000) * 0.7
    cr = (rng.random(len(x)) < 0.002 * crackle) * rng.standard_normal(len(x)) * 4
    hum = np.sign(np.sin(2 * np.pi * 60 * tt(dur))) * 0.08
    am = 0.6 + 0.4 * (rng.random(len(x) // 400 + 1).repeat(400)[:len(x)])
    return fade(norm((x + lp(cr, 6000) + hum) * am), 0.002, 0.02)

def scream(dur=1.1, f0=420):
    """jumpscare estilo FNAF: cluster de dentes-de-serra desafinados + ruido formante, distorcido"""
    t = tt(dur); n = len(t); s = np.zeros(n)
    vib = 1 + 0.05 * np.sin(2 * np.pi * 9 * t) + 0.02 * lp(nz(dur), 30) * 8
    for k, det in enumerate([0.0, 0.07, -0.05, 0.5, 1.02, -0.49]):
        f = f0 * (1 + det) * vib * (1 + 0.15 * np.exp(-t / 0.08))
        ph = np.cumsum(f) / SR; s += (2 * (ph % 1) - 1) / (1 + 0.3 * k)
    s += bp(nz(dur), 1800, 4200) * 1.4
    form = bp(s, 700, 1300, 2) * 1.2 + bp(s, 2200, 3600, 2) + bp(s, 150, 6000, 2) * 0.4
    y = np.tanh(3.5 * norm(form)) * adsr(n, 0.008, dur * 0.7)
    st = np.stack([y, np.roll(y, 37)], 1)
    return fade(norm(st), 0.002, 0.08)

def sting(dur=0.8, f0=55):
    """impacto cinematografico (hit): sub + metal + ruido"""
    t = tt(dur); sub = np.sin(2 * np.pi * np.cumsum(f0 * (1 + 2 * np.exp(-t / 0.04))) / SR) * adsr(len(t), 0.002, dur * 0.35)
    m = np.zeros(len(t)); h = metal_hit(140, dur, 0.85, 1.2); m[:len(h)] = h
    nn = lp(nz(dur), 5000) * adsr(len(t), 0.001, 0.05)
    return fade(norm(np.tanh(1.3 * (sub * 1.2 + m * 0.5 + nn * 0.6))))

def riser(dur=0.6):
    x = nz(dur); y = sweep_bp(x, 400, 7000, 3.0); t = tt(dur)
    tone = np.sin(2 * np.pi * np.cumsum(200 * (1 + 3 * (t / dur) ** 2)) / SR) * 0.25
    return fade(norm((y + tone) * (t / dur) ** 2.2), 0.01, 0.004)

def flash_sfx():
    """transicao de flash (fim da intro): subida + estalo de flash + cauda brilhante"""
    r = riser(0.45); n = len(r)
    t = tt(1.2); pop = hp(nz(1.2), 2500) * adsr(len(t), 0.0005, 0.06) * 1.2
    shimmer = bp(nz(1.2), 5000, 12000) * adsr(len(t), 0.01, 0.35) * 0.4
    boom = thump(48, 1.2, 0.2) * 0.9
    hit = norm(pop + shimmer + boom)
    out = np.zeros(n + len(hit)); out[:n] += r * 0.6; out[n:] += hit
    return out, n / SR

def click(hard=1.0):
    t = tt(0.06); a = hp(nz(0.06), 1500) * adsr(len(t), 0.0003, 0.004) + np.sin(2 * np.pi * 2300 * t) * adsr(len(t), 0.0003, 0.008) * 0.5
    b = np.zeros(len(t)); k = int(0.018 * SR); b[k:] = a[:len(t) - k] * 0.5
    return norm((a + b) * hard)

def beep(f=1200, dur=0.08):
    t = tt(dur); s = np.sin(2 * np.pi * f * t) + 0.25 * np.sin(2 * np.pi * 2 * f * t)
    return fade(s * 0.6, 0.002, 0.01)

def buzz(dur=1.0, flick=None):
    t = tt(dur); s = sum(np.sin(2 * np.pi * 120 * h * t) / h ** 0.8 for h in range(1, 12)) + 0.15 * bp(nz(dur), 3000, 8000)
    if flick is not None: s = s * flick(t)
    return fade(norm(bp(s, 100, 9000)), 0.02, 0.05)

def creak(dur=0.6, f0=140):
    """rangido (friccao stick-slip): trem de pulsos com periodo irregular passado em ressonancias de madeira"""
    n = int(dur * SR); t = np.arange(n) / SR; f = f0 * (1 + 0.4 * np.sin(np.pi * t / dur) + 0.15 * lp(nz(dur), 8) * 6)
    ph = np.cumsum(f) / SR; pulses = (np.diff(np.floor(ph), prepend=0) > 0).astype(float) * (0.6 + 0.4 * rng.random(n))
    y = bp(pulses, 300, 900, 2) + bp(pulses, 1400, 2600, 2) * 0.6 + bp(pulses, 3500, 5000, 2) * 0.2
    return fade(norm(y) * np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 0.4, 0.01, 0.05)

def breath(dur=0.8, inhale=True):
    t = tt(dur); x = bp(nz(dur), 600, 3500, 2) * 0.7 + bp(nz(dur), 250, 600, 2) * 0.3
    e = np.sin(np.pi * np.clip(t / dur, 0, 1)) ** (1.2 if inhale else 2.0)
    return fade(norm(x * e), 0.02, 0.05)

def growl(dur=0.7, f0=70):
    t = tt(dur); f = f0 * (1 + 0.08 * np.sin(2 * np.pi * 6 * t)) * (1 + 0.04 * lp(nz(dur), 20) * 10)
    ph = np.cumsum(f) / SR; s = (2 * (ph % 1) - 1) + 0.5 * (2 * ((ph * 2.01) % 1) - 1)
    y = np.tanh(2.2 * (bp(s, 60, 1200, 2) + 0.5 * bp(nz(dur), 200, 1500, 2)))
    return fade(norm(y) * np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 0.5, 0.02, 0.08)

def hiss(dur=1.2):
    t = tt(dur); x = hp(nz(dur), 2500) * 0.8 + bp(nz(dur), 6000, 12000) * 0.4
    return fade(norm(x) * np.minimum(1, t / 0.05), 0.02, 0.3)

def metal_door():
    """porta de metal do FNaF 1 descendo e batendo"""
    slide = bp(nz(0.18), 800, 4000) * np.linspace(0.3, 1, int(0.18 * SR)) * 0.4
    hit = metal_hit(95, 1.4, 0.8, 1.0) * 0.9; th = thump(50, 0.8, 0.5)
    n = len(slide) + len(hit); out = np.zeros(n); out[:len(slide)] += slide; out[len(slide):] += hit; out[len(slide):len(slide) + len(th)] += th * 0.9
    return norm(out), len(slide) / SR

def wood_slam():
    t = tt(0.8); body = thump(90, 0.8, 0.8)
    k = bp(nz(0.8), 200, 2500) * adsr(len(t), 0.0005, 0.03) * 0.8
    rattle = bp(nz(0.8), 1500, 5000) * adsr(len(t), 0.01, 0.12) * 0.15
    return norm(body + k + rattle)

def curtain(dur=0.8):
    t = tt(dur); x = bp(nz(dur), 1200, 7000, 2) * (0.5 + 0.5 * lp(np.abs(nz(dur)), 25) * 3)
    return fade(norm(x * np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 0.8), 0.02, 0.1)

def jump(t0, f0=420, low=False):
    """jumpscare completo: whoosh curto + grito + impacto"""
    add(sting(0.9, 45 if low else 55), t0, 0.9, 0, 0.3)
    add(scream(1.0 if not low else 0.8, f0 * (0.8 if low else 1)), t0 + 0.01, 0.85, 0, 0.25)

def roomtone(t0, t1, kind='hum', g=0.06):
    d = t1 - t0
    if kind == 'hum': x = buzz(d) * 0.5 + lp(nz(d), 300) * 0.4
    elif kind == 'vent': x = lp(nz(d), 900, 2) * 0.8 + bp(nz(d), 80, 160, 2) * 0.4
    elif kind == 'night': x = lp(nz(d), 500, 2) * 0.6 + bp(nz(d), 3500, 5000, 2) * 0.08 * (np.sin(2 * np.pi * 13 * tt(d)) > 0.6)
    elif kind == 'drone': x = sum(np.sin(2 * np.pi * f * tt(d) + rng.random() * 6) for f in (41, 55.3, 82)) * 0.3 + lp(nz(d), 200) * 0.5
    else: x = lp(nz(d), 400) * 0.5
    x = fade(norm(x), 0.15, 0.15); add(np.stack([x, np.roll(x, 911)], 1), t0, g, 0, 0.1)

# ---------------- linha do tempo (planos de src/v1/*.js) ----------------
# camas de ambiente por mapa (bem baixas: dao vida sem brigar com a musica)
roomtone(0.0, 2.24, 'hum', 0.05); roomtone(2.24, 2.74, 'vent', 0.06); roomtone(2.74, 3.24, 'night', 0.06)
roomtone(3.24, 5.92, 'drone', 0.06); roomtone(5.92, 16.72, 'hum', 0.05); roomtone(16.72, 26.94, 'vent', 0.05)
roomtone(26.94, 33.08, 'vent', 0.06); roomtone(33.08, 43.38, 'night', 0.06); roomtone(43.38, 55.80, 'drone', 0.06)
roomtone(55.80, 58.49, 'hum', 0.05)

# INTRO
add(whoosh(0.9, True, (-0.4, 0.2)), 0.0, 0.75, 0, 0.15); add(thump(55, 0.6, 0.5), 0.62, 0.55); steps(0.04, 1.5, 0.17, 0.55, 1.1, 0.7)                 # Foxy correndo pra lente
add(whoosh(0.4, True, (0.8, -0.8)), 1.5, 0.55); steps(1.55, 2.2, 0.17, 0.45, 1.0, 0.7, 0.7, -0.7)      # passa pela camera
add(static(0.14), 2.22, 0.35); add(servo(0.35, 360), 2.3, 0.3, 0.2); add(growl(0.35, 75), 2.45, 0.3)   # Phantom Foxy vira
add(whoosh(0.3, True), 2.7, 0.35); add(breath(0.5, True), 2.78, 0.3); add(servo(0.4, 250, False), 2.85, 0.2)  # Nightmarionne
add(buzz(1.2, lambda t: 0.6 + 0.4 * (np.sin(t * 50) > -0.5)), 3.24, 0.08)                              # SL: sala
add(static(0.1), 4.52, 0.4); add(sting(0.8), 4.56, 0.6); add(servo(0.5, 320), 4.6, 0.3)               # Yenndo surge
add(servo(0.35, 380), 5.3, 0.3); add(growl(0.5, 60), 5.4, 0.3)
add(whoosh(0.4, True), 5.84, 0.4)
add(click(), 6.19, 0.5, 0.3); add(buzz(0.5, lambda t: (np.sin(t * 70) > -0.3) * 1.0), 6.2, 0.12)       # luz do corredor
steps(6.7, 7.4, 0.32, 0.45, 1.3, 0.6, -0.3, 0.1)                                                      # Freddy entra
add(servo(0.5, 260), 7.5, 0.3); add(servo(0.45, 300, False), 8.0, 0.25)                               # procura
add(sting(0.6), 8.84, 0.3); add(servo(0.4, 260), 8.86, 0.25)                                          # encara (fim do pedido de like)
FL, _sr = sf.read('../sfx/flash_1.wav'); add(norm(FL, 1.0), 9.30 - 0.07, 0.8, 0, 0.2)     # flash_1.wav (pico em 0,07 s = corte 9,30)                                             # FLASH + troca de musica

# FNAF 1
add(curtain(0.8), 9.55, 0.5, -0.2); add(servo(0.5, 330), 10.1, 0.25)                                   # Pirate Cove
add(static(0.08), 10.68, 0.35); add(thump(65, 0.5, 0.6), 10.68, 0.5); add(growl(0.5, 80), 10.72, 0.45)
add(whoosh(0.4, True, (-0.5, 0.5)), 11.3, 0.5); steps(11.32, 12.8, 0.14, 0.6, 1.2, 0.8, -0.4, 0.4)    # arrancada
add(static(0.86), 12.80, 0.12); add(click(), 12.8, 0.35); steps(12.82, 13.66, 0.15, 0.18, 1.0, 0.5)   # CCTV
steps(13.66, 14.3, 0.14, 0.6, 1.2, 0.8, 0.5, -0.2)                                                    # tele: corredor
add(click(1.2), 15.48, 0.6)                                                                         # botao
d, pre = metal_door(); add(d, 15.8 - pre * 0.3, 0.8, 0.1, 0.35)                                      # porta de metal
add(thump(70, 0.5, 0.8), 16.18, 0.6, 0.2); add(thump(75, 0.5, 0.8), 16.42, 0.45, 0.2)                 # Foxy bate na porta

# FNAF 2
add(whoosh(0.4, True), 16.64, 0.4)
add(creak(0.5, 170), 17.66, 0.4); add(whoosh(0.3, True), 17.9, 0.25)                                 # tampa levanta
add(wood_slam(), 18.32, 0.5); add(thump(110, 0.3, 0.4), 18.46, 0.25)                                  # tampa cai + quique
add(servo(0.6, 240), 17.85, 0.22)
add(click(), 18.53, 0.5); [add(click(0.8), t, 0.25) for t in [18.8, 19.05, 19.2]]; add(click(1.1), 19.42, 0.5); add(sting(0.6), 19.44, 0.35)                     # lanterna
steps(19.42, 20.2, 0.13, 0.55, 1.1, 0.9, -0.5, 0.2); add(growl(0.6, 72), 19.6, 0.35)                   # Withered Foxy
add(servo(0.5, 280), 20.3, 0.25)
add(whoosh(0.4, True), 21.1, 0.45); steps(21.14, 22.44, 0.12, 0.65, 1.2, 0.9, -0.6, 0.6)             # corre
add(sting(0.7), 22.48, 0.45); add(servo(0.4, 300), 22.55, 0.2)                                       # Puppet ja esta
add(beep(1500, 0.06), 23.07, 0.3); [add(beep(900, 0.1), t, 0.25) for t in [23.6, 23.9, 24.1, 24.3]]  # tablet, alerta
add(static(0.15), 24.55, 0.4); add(sting(0.8), 24.56, 0.55)                                          # Puppet brota
add(whoosh(0.4, True), 25.85, 0.45); jump(26.06)
add(static(0.35), 26.55, 0.35)

# FNAF 3
add(whoosh(0.4, True), 26.86, 0.4)
add(buzz(1.0), 26.94, 0.06); add(buzz(0.6, lambda t: 0.5 + 0.5 * (np.sin(t * 40) > 0)), 28.88, 0.07)
add(servo(0.6, 280), 28.1, 0.2); add(growl(0.4, 70), 28.3, 0.25)                                       # Phantom
add(static(0.12), 29.5, 0.45); add(sting(0.8), 29.52, 0.55); add(growl(0.5, 70), 29.6, 0.3)
add(servo(0.7, 300), 30.3, 0.22); add(whoosh(0.9, True, (-0.6, 0.6)), 30.16, 0.15)                     # orbita
add(click(), 31.12, 0.4); add(static(1.16), 31.12, 0.1)                                               # monitor
add(whoosh(0.3, False), 32.28, 0.45); jump(32.46, low=True); add(static(0.25), 32.86, 0.4)

# FNAF 4
add(whoosh(0.4, True), 33.0, 0.4)
add(breath(1.0, True), 33.2, 0.35); add(breath(0.8, False), 34.2, 0.3)
add(click(1.1), 34.3, 0.5); add(static(0.1), 34.3, 0.3); add(sting(1.2), 34.32, 0.4); add(servo(0.8, 230, False), 34.5, 0.2); add(creak(0.5, 150), 35.3, 0.25)
add(curtain(0.4), 36.3, 0.2)                                                                        # chama da abobora
add(creak(1.0, 160), 36.95, 0.4); add(servo(0.8, 230), 37.0, 0.2)                                      # armario
add(breath(0.8, True), 38.15, 0.4); add(creak(0.6, 120), 38.3, 0.3)                                    # na cama
add(click(), 39.02, 0.4); steps(39.1, 40.3, 0.2, 0.25, 0.9, 0.3, 0.3, -0.2)                            # corredor longe
add(creak(0.4, 200), 40.45, 0.3); add(wood_slam(), 40.85, 0.7)                                       # porta bate
add(click(), 41.47, 0.6); add(click(), 41.74, 0.6); add(breath(0.5, False), 41.85, 0.3)              # lanterna
add(whoosh(0.35, True), 42.35, 0.45); jump(42.62); add(static(0.4), 42.95, 0.35)

# FNAF SL
add(whoosh(0.4, True), 43.3, 0.4); add(hiss(1.4), 43.38, 0.12)
add(buzz(1.2, lambda t: 0.6 + 0.4 * (np.sin(t * 50) > -0.5)), 43.4, 0.07)
add(hiss(1.3), 44.85, 0.15); add(creak(0.6, 110), 45.5, 0.15)                                       # tanques, vazio
add(static(0.08), 46.2, 0.4); add(sting(0.8), 46.2, 0.55); add(servo(0.4, 340), 46.3, 0.3)          # Yenndo (no nome)
add(click(), 46.8, 0.35); add(static(0.3), 46.8, 0.15)
add(beep(1800, 0.05), 48.45, 0.35); add(beep(2400, 0.05), 48.53, 0.3)                                 # Custom Night
add(buzz(1.1), 49.38, 0.06)
add(static(0.1), 50.6, 0.45); add(sting(0.9), 50.62, 0.6)                                             # surge
add(servo(0.7, 300), 51.95, 0.3)
add(hiss(1.0), 52.7, 0.25); [add(beep(700, 0.12), t, 0.3) for t in [52.8, 53.1, 53.4]]               # O2 baixo
steps(53.7, 54.7, 0.3, 0.5, 1.3, 0.6, 0, 0)
add(whoosh(0.35, True), 54.85, 0.45); jump(55.0)
add(static(0.3), 55.44, 0.4)

# FINAL
add(whoosh(0.4, False), 55.74, 0.4)
add(servo(0.4, 280), 56.75, 0.25); add(servo(0.6, 250), 57.6, 0.25)
add(sting(1.0, 50), 57.92, 0.35)

# CARTELAS (logo): entrada = sopro curto subindo + toque seco; saida = sopro subindo. Discretos, abaixo da voz, nada musical
def card_in():
    d = 0.32; x = sweep_bp(nz(d), 700, 5200, 2.5) * adsr(int(d * SR), 0.05, 0.08)
    tk = hp(nz(0.03), 2500) * adsr(int(0.03 * SR), 0.0005, 0.006); y = np.zeros(len(x)); y[int(0.09 * SR):int(0.09 * SR) + len(tk)] += tk * 0.8
    return fade(norm(x + y))
def card_out():
    d = 0.42; t = tt(d); x = sweep_bp(nz(d), 500, 7000, 2.2) * np.sin(np.pi * np.clip(t / d, 0, 1)) ** 1.5
    return fade(norm(x), 0.01, 0.05)
for t0 in [9.40, 16.78, 26.98, 33.26, 43.90]:
    add(card_in(), t0 - 0.03, 0.3, -0.15, 0.2); add(card_out(), t0 + 1.55 - 0.38 - 0.04, 0.26, 0.15, 0.2)

# ---------------- render ----------------
wet = np.stack([fftconvolve(WET[:, c], IR[:, c])[:N] for c in range(2)], 1)
out = MIX + wet * 0.45
out = hp(out.T, 30, 2).T
pk = np.abs(out).max(); out = out / pk * 0.89
os.makedirs('out/v1', exist_ok=True)
sf.write('out/v1/sfx.wav', out.astype(np.float32), SR, subtype='FLOAT')
print('ok sfx v3, pico', pk)
