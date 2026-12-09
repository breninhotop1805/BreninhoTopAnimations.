"""SFX do video 2 (mais inteligentes): mesma sintese do v3, linha do tempo dos planos de src/v2/*.js -> out/v2/sfx.wav
impactos metalicos modais, passos em camadas). SEM melodia (caixinha de musica/sino proibidos: nunca 2 musicas).
saida: out/v1/sfx.wav (48 kHz, estereo, float)"""
import numpy as np, soundfile as sf, os
from scipy.signal import butter, sosfilt, fftconvolve

SR = 48000; DUR = 64.32; N = int(DUR * SR)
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

def card_in():
    d = 0.32; x = sweep_bp(nz(d), 700, 5200, 2.5) * adsr(int(d * SR), 0.05, 0.08)
    tk = hp(nz(0.03), 2500) * adsr(int(0.03 * SR), 0.0005, 0.006); y = np.zeros(len(x)); y[int(0.09 * SR):int(0.09 * SR) + len(tk)] += tk * 0.8
    return fade(norm(x + y))
def card_out():
    d = 0.42; t = tt(d); x = sweep_bp(nz(d), 500, 7000, 2.2) * np.sin(np.pi * np.clip(t / d, 0, 1)) ** 1.5
    return fade(norm(x), 0.01, 0.05)

def clack(g=0.5, pan=0.0):           # holofote de palco ligando: rele grave + estalo metalico + zumbido curto
    t0 = clack.t; add(thump(70, 0.45, 0.7), t0, g, pan, 0.35); add(metal_hit(520, 0.5, 0.7, 2.2), t0 + 0.004, g * 0.35, pan, 0.35)
    add(buzz(0.35), t0 + 0.02, g * 0.12, pan, 0.2)
def at(t): clack.t = t; return clack
def laugh(t0, n=4, f0=520, g=0.3, pan=0.0):   # risada eletronica: rajadas de formante com pitch caindo (BB)
    for k in range(n):
        d = 0.11; tt_ = tt(d); f = f0 * (1.0 - 0.06 * k) * (1 + 0.1 * np.exp(-tt_ / 0.03))
        ph = np.cumsum(f) / SR; s = (2 * (ph % 1) - 1)
        y = bp(s, 600, 1400, 2) + bp(s, 1800, 3000, 2) * 0.6; y = norm(np.tanh(2 * y)) * np.sin(np.pi * np.clip(tt_ / d, 0, 1)) ** 0.7
        add(fade(y, 0.004, 0.02), t0 + k * 0.15, g, pan, 0.3)
def alarm(t0, t1, dt=0.36, g=0.1):
    t = t0
    while t < t1: add(beep(880, 0.16), t, g, 0.2, 0.3); add(beep(660, 0.16), t + 0.18, g * 0.8, -0.2, 0.3); t += dt
def glitch(t0, d=0.12, g=0.3): add(static(d, 1.0), t0, g, rng.uniform(-0.4, 0.4), 0.05)

# ---------------- camas de ambiente ----------------
roomtone(0.0, 6.16, 'drone', 0.06); roomtone(6.16, 9.86, 'hum', 0.05); roomtone(9.86, 21.5, 'hum', 0.05)
roomtone(21.5, 35.24, 'vent', 0.05); roomtone(35.24, 41.7, 'vent', 0.06); roomtone(41.7, 49.62, 'night', 0.06)
roomtone(49.62, 56.48, 'hum', 0.045); roomtone(56.48, 60.98, 'drone', 0.07); roomtone(60.98, 64.32, 'drone', 0.05)

# ---------------- INTRO (montagem 5 x 1,23 s) ----------------
# clique do Minecraft SO nas trocas de cena da intro (regra do usuario); resto da faixa = sons dos personagens
CK, _c = sf.read('../sfx/corte_clique_limpo.wav'); CK = CK if CK.ndim == 2 else np.stack([CK, CK], 1)
for t0 in (1.23, 2.46, 3.70, 4.93): add(norm(CK, 1.0), t0, 0.55, 0, 0.05)
add(whoosh(0.5, True, (-0.5, 0.3)), 0.0, 0.3); add(sting(0.9, 48), 0.0, 0.3)
add(servo(0.35, 260), 0.45, 0.16, -0.2)                                                     # Freddy vira a cabeca
add(servo(0.4, 520), 1.4, 0.14, -0.3); add(thump(90, 0.25, 0.5), 1.95, 0.2, -0.3)           # BB acena (sem voz sintetica)
steps(2.5, 3.6, 0.5, 0.3, 1.3, 0.6, 0.4, -0.2)                                              # Springtrap avancando
add(breath(0.8, True), 3.95, 0.16, -0.3); add(servo(0.5, 200), 4.2, 0.14)                   # Nightmare Fredbear
add(servo(0.5, 320), 5.15, 0.16); add(sting(1.0, 42), 5.6, 0.2)                             # Baby abre os bracos

# ---------------- GANCHO: Foxy invade (6,16 – 9,86) ----------------
steps(6.16, 6.85, 0.21, 0.42, 1.1, 0.7, -0.6, -0.1); add(servo(0.3, 360), 7.0, 0.25)
steps(7.3, 8.12, 0.21, 0.5, 1.1, 0.7, -0.2, 0.3); add(whoosh(0.4, True), 7.55, 0.3)
add(growl(0.6, 70), 8.85, 0.35); add(servo(0.3, 300), 9.05, 0.2); add(whoosh(0.25, True), 9.15, 0.3)
add(scream(0.5, 430), 9.32, 0.45, 0, 0.2); add(sting(0.6, 52), 9.32, 0.5)
FL, _sr = sf.read('../sfx/flash_1.wav'); FL = FL if FL.ndim == 2 else np.stack([FL, FL], 1)
add(norm(FL, 1.0), 9.86 - 0.07, 0.8, 0, 0.2)                                         # FLASH no fim do pedido de like

# ---------------- FNAF 1 ----------------
add(curtain(0.7), 10.0, 0.2); add(servo(0.45, 280), 11.15, 0.25); add(servo(0.3, 340, False), 11.35, 0.15)
add(whoosh(0.35, True), 12.25, 0.35); steps(12.4, 13.6, 0.5, 0.25, 1.0, 0.5, -0.7, -0.7)
d, off = metal_door(); add(d, 13.92 - off, 0.55, 0.3, 0.35)
add(whoosh(0.35, True), 14.4, 0.3); add(static(0.25), 14.44, 0.25); add(static(2.4, 0.3), 14.6, 0.05)
add(servo(0.5, 240), 15.3, 0.12)
add(whoosh(0.3, True, (0.2, -0.2)), 17.0, 0.3); add(beep(1400, 0.06), 17.2, 0.18); add(static(0.2), 17.25, 0.2)
add(click(0.8), 19.4, 0.3); add(static(0.15), 19.45, 0.25); add(click(0.8), 19.9, 0.3); add(static(0.15), 19.95, 0.25)
add(whoosh(0.35, False), 20.42, 0.3); steps(20.55, 21.2, 0.32, 0.35, 1.0, 0.6, 0.5, 0.2)
add(sting(0.9, 50), 20.8, 0.45); add(growl(0.6, 65), 20.82, 0.32)

# ---------------- FNAF 2 ----------------
add(whoosh(0.4, True, (0.6, -0.6)), 21.45, 0.35)
for k, t0 in enumerate(np.arange(22.6, 23.3, 0.26)): add(metal_hit(700 + 90 * (k % 3), 0.18, 0.8, 3.0), t0, 0.12, -0.6, 0.4)   # BB engatinhando no duto
add(servo(0.25, 520), 24.32, 0.2); add(thump(90, 0.3, 0.6), 25.02, 0.35, -0.5)
add(whoosh(0.35, True), 26.1, 0.3); steps(26.3, 27.0, 0.28, 0.22, 0.6, 0.8, -0.5, 0.0)
add(click(1.0), 27.06, 0.45); add(buzz(0.4, lambda t: (np.sin(t * 90) > 0) * np.exp(-t * 6)), 27.08, 0.12)
add(thump(80, 0.2, 0.4), 28.3, 0.12, 0.0); add(servo(0.3, 380, False), 28.9, 0.1)   # sem risada sintetica
add(whoosh(0.35, True), 29.35, 0.3)
for t0 in (29.9, 30.35, 30.85, 31.3): add(click(0.9), t0, 0.35, 0.1)
add(sting(1.0, 44), 30.9, 0.35); add(servo(0.4, 200), 31.1, 0.15)
add(whoosh(0.3, True), 31.84, 0.35); steps(31.9, 32.95, 0.17, 0.55, 1.2, 0.8, 0.0, 0.0)
add(scream(0.7, 410), 33.36, 0.42, 0, 0.2); add(sting(0.7, 50), 33.36, 0.5)
add(metal_hit(1800, 0.9, 0.95, 1.4), 34.3, 0.2, 0.3, 0.4)                       # brilho do gancho limpinho

# ---------------- FNAF 3 ----------------
add(whoosh(0.4, True, (-0.6, 0.6)), 35.2, 0.35)
steps(35.4, 36.75, 0.5, 0.3, 1.3, 0.6, 0.5, -0.2); add(creak(0.5, 110), 36.0, 0.12)
add(servo(0.5, 220), 37.05, 0.25); add(servo(0.4, 240, False), 37.55, 0.18)
add(whoosh(0.35, True), 37.85, 0.35); add(growl(0.7, 58), 39.2, 0.35); add(sting(0.9, 46), 39.24, 0.3)
add(whoosh(0.35, True), 39.45, 0.3)
for t0 in (39.7, 40.05, 40.35, 40.6, 41.2): glitch(t0, 0.1, 0.22)
add(static(0.3, 1.0), 40.75, 0.4); alarm(40.9, 41.7, 0.36, 0.09)

# ---------------- FNAF 4 ----------------
add(whoosh(0.4, True), 41.65, 0.35); add(creak(0.7, 120), 41.95, 0.3, -0.5)
add(breath(0.9, True), 42.15, 0.22, -0.4); add(click(1.0), 42.66, 0.4); add(sting(0.9, 45), 42.7, 0.35)
add(growl(0.6, 55), 43.1, 0.3, -0.3)
add(whoosh(0.35, True), 43.7, 0.3); add(breath(1.0, False), 44.4, 0.12)
add(creak(0.6, 130), 45.65, 0.25, 0.5); add(whoosh(0.3, True, (0.6, -0.6)), 46.15, 0.35); add(creak(0.5, 150), 46.3, 0.22, -0.5)
add(whoosh(0.3, True), 46.74, 0.3); add(creak(0.8, 100), 46.9, 0.2); add(click(1.0), 47.32, 0.4); add(sting(0.8, 47), 47.36, 0.32)
add(breath(0.8, True), 47.5, 0.2)
add(whoosh(0.35, True), 48.02, 0.3); add(servo(0.6, 200), 48.55, 0.18); add(growl(0.7, 52), 49.15, 0.34); add(sting(1.0, 42), 49.18, 0.35)

# ---------------- SISTER LOCATION ----------------
add(whoosh(0.45, True, (0.5, -0.4)), 49.6, 0.35)
add(click(1.0), 50.66, 0.35); add(buzz(1.3, lambda t: 0.5 + 0.5 * (np.sin(t * 60) > -0.3)), 50.68, 0.08)
at(51.95)(0.45, 0.0)
add(whoosh(0.3, True), 51.18, 0.2); add(whoosh(0.3, True, (0.4, -0.4)), 52.72, 0.2)
add(servo(0.4, 320), 53.3, 0.2); add(servo(0.35, 360), 54.0, 0.2, 0.3); add(whoosh(0.3, True, (-0.4, 0.4)), 54.88, 0.2); add(servo(0.5, 280), 55.15, 0.22)
add(whoosh(0.35, True), 56.45, 0.35); add(sting(1.2, 40), 56.5, 0.4); alarm(56.55, 58.6, 0.5, 0.05)
add(servo(0.5, 230), 57.05, 0.18); add(breath(0.8, True), 57.5, 0.1)
add(whoosh(0.3, True, (0.5, -0.5)), 58.62, 0.3); add(creak(0.7, 90), 58.8, 0.22, -0.4)       # Ennard sai do escuro
for k, t0 in enumerate(np.arange(58.85, 59.65, 0.27)): add(metal_hit(240 + 40 * (k % 3), 0.35, 0.7, 2.0), t0, 0.14, -0.4, 0.4)   # arrasta cabos de metal no piso
add(hiss(0.9) * 0.5, 59.2, 0.16, -0.3); add(sting(0.8, 44), 59.55, 0.3)
add(whoosh(0.3, True, (0.5, 0.0)), 59.66, 0.4); add(growl(0.6, 60), 59.95, 0.3); add(metal_hit(110, 1.4, 0.9, 1.0), 60.2, 0.4)
add(sting(1.0, 40), 60.34, 0.6); add(metal_hit(110, 1.4, 0.9, 1.0), 60.34, 0.45)

# ---------------- FINAL ----------------
for k, (t0, pan) in enumerate([(60.98, -0.6), (61.07, -0.3), (61.12, 0.3), (61.23, 0.6), (61.38, 0.0)]): at(t0)(0.32, pan)
add(servo(0.5, 300), 61.72, 0.14, -0.3); add(servo(0.5, 340), 61.76, 0.14, 0.3)

# CARTELAS (logo)
CARDS = [9.92, 21.56, 35.30, 41.76, 49.68]
for t0 in CARDS: add(card_in(), t0 - 0.03, 0.3, -0.15, 0.2); add(card_out(), t0 + 1.55 - 0.38 - 0.04, 0.26, 0.15, 0.2)

# ---------------- render ----------------
wet = np.stack([fftconvolve(WET[:, c], IR[:, c])[:N] for c in range(2)], 1)
out = MIX + wet * 0.45
out = hp(out.T, 30, 2).T
pk = np.abs(out).max(); out = out / pk * 0.89
os.makedirs('out/v2', exist_ok=True)
sf.write('out/v2/sfx.wav', out.astype(np.float32), SR, subtype='FLOAT')
print('ok sfx v2, pico', pk)
