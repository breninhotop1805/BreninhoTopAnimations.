"""SFX do video 6 (Toy Chica sem bico): instrumentos dos videos 4-5. Linha do tempo = planos de src/v3/{bico,sonho}.js.
SEM vozes, SEM melodia (nunca 2 musicas). saida: out/v6/sfx.wav"""
import numpy as np, soundfile as sf, os
from scipy.signal import butter, sosfilt, fftconvolve

SR = 48000; DUR = 60.0; N = int(DUR * SR)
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

def phone_ring(dur=0.95):
    """toque do telefone de mesa (FNaF 1): 440+480 Hz com batida da campainha (~20 Hz)"""
    t = tt(dur); s = np.sin(2 * np.pi * 440 * t) + np.sin(2 * np.pi * 480 * t)
    bell_ = (0.55 + 0.45 * np.sign(np.sin(2 * np.pi * 20 * t))) * s
    m = np.zeros(len(t)); h = metal_hit(1650, dur, 0.7, 3.0); m[:len(h)] = h
    return fade(norm(bp(bell_, 300, 5000) + 0.2 * m * (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 20 * t)))), 0.01, 0.06)

def plastic(hard=1.0):
    """fone de plastico batendo no gancho/mesa"""
    t = tt(0.25); k = bp(nz(0.25), 900, 6000) * adsr(len(t), 0.0003, 0.012)
    body = thump(180, 0.25, 0.3) * 0.5; ring_ = metal_hit(2400, 0.2, 0.6, 3.0) * 0.12
    y = k + body; y[:len(ring_)] += ring_
    return norm(y * hard)

def flutter(dur=0.6):
    """papel caindo"""
    t = tt(dur); x = bp(nz(dur), 1500, 7000, 2) * (0.4 + 0.6 * (np.sin(2 * np.pi * 11 * t) > 0.2))
    return fade(norm(x * np.sin(np.pi * np.clip(t / dur, 0, 1))), 0.02, 0.08)

def peel(dur=0.35):
    """fita descolando"""
    n = int(dur * SR); pulses = (rng.random(n) < 0.004).astype(float) * rng.random(n)
    return fade(norm(bp(pulses, 1200, 6000, 2) + 0.2 * bp(nz(dur), 2000, 6000)), 0.005, 0.03)

def flip():
    """monitor do FNaF levantando: whoosh curto + mecanismo"""
    w = whoosh(0.28, True, (0.0, 0.0)); s = servo(0.25, 700) * 0.4
    out = w.copy(); out[:len(s)] += np.stack([s, s], 1) * 0.6
    return out

def chip(f=880, dur=0.06, duty=0.5, slide=1.0):
    """bipe 8-bit (onda quadrada, sem melodia): f desliza ate f*slide"""
    t = tt(dur); f_ = f * slide ** (t / dur); ph = np.cumsum(f_) / SR
    return fade((((ph % 1) < duty).astype(float) * 2 - 1) * 0.6, 0.002, 0.01)
def chipnoise(dur=0.3, rate=9000):
    """ruido 8-bit (amostra-e-segura), como o canal de ruido de console antigo"""
    n = int(dur * SR); k = max(1, int(SR / rate)); x = np.repeat(rng.choice([-1.0, 1.0], n // k + 1), k)[:n]
    return fade(x * 0.5 * np.exp(-np.arange(n) / SR / (dur * 0.6)), 0.002, 0.02)
def radio(dur=1.0):
    """radio chiado da Mangle: estatica filtrada que vai e volta (sem voz)"""
    t = tt(dur); x = bp(nz(dur), 700, 3200, 2) * (0.35 + 0.65 * np.abs(np.sin(2 * np.pi * 3.1 * t) * np.sin(2 * np.pi * 0.9 * t + 1)))
    x += 0.25 * np.sign(np.sin(2 * np.pi * 60 * t)) * bp(nz(dur), 200, 900, 2)
    return fade(norm(x), 0.02, 0.06)


# ---------------- instrumentos novos (video 5) ----------------
def rain(dur, heavy=1.0):
    """chuva forte: chiado largo + gotas individuais (estalos curtos filtrados) em estereo descorrelacionado"""
    n = int(dur * SR); out = np.zeros((n, 2))
    for c in range(2):
        bed = bp(nz(dur), 300, 9000, 2) * 0.5 + lp(nz(dur), 350, 2) * 0.35 * heavy
        drops = np.zeros(n); idx = rng.integers(0, n - 400, int(dur * 900 * heavy))
        for i in idx: drops[i] += rng.uniform(0.2, 1.0) * rng.choice([-1, 1])
        drops = bp(drops, 1200, 7000, 2) * 2.2
        out[:, c] = bed + drops
    return fade(out / np.abs(out).max(), 0.3, 0.4)

def thunder(dur=3.5, close=1.0):
    """trovao: estalo (perto) + rolamento grave com rajadas aleatorias e queda longa"""
    t = tt(dur); n = len(t)
    crack = hp(nz(0.25), 900) * adsr(int(0.25 * SR), 0.002, 0.05) * close
    rum = lp(nz(dur), 140, 4) * 3.0 + lp(nz(dur), 600, 2) * 0.5
    gusts = np.convolve((rng.random(n) < 6 / SR).astype(float) * rng.uniform(0.5, 1.4, n), np.hanning(int(0.35 * SR)), 'same')
    env = np.minimum(1, t / 0.06) * np.exp(-t / (dur * 0.38)) * (0.6 + 0.6 * np.clip(gusts, 0, 2))
    x = rum * env; x[:len(crack)] += crack * 1.2
    return fade(norm(np.tanh(1.3 * norm(x))), 0.001, 0.4)

def glass_knock(hard=1.0):
    """punho no vidro da porta: baque surdo + vibracao do vidro (parciais agudos curtos)"""
    t = tt(0.35); body = np.sin(2 * np.pi * 130 * t) * adsr(len(t), 0.001, 0.03)
    gl = sum(np.sin(2 * np.pi * f * t + rng.random() * 6) * np.exp(-t / (0.05 / (1 + k * 0.4))) / (1 + k) for k, f in enumerate((1180, 1930, 2710, 3480)))
    k = lp(nz(0.35), 2500) * adsr(len(t), 0.0005, 0.006)
    return fade(norm(body * 1.1 + gl * 0.35 * hard + k * 0.6))

def lock_click():
    """trava girando: raspa metalica + dois estalos (lingueta)"""
    a = hp(nz(0.12), 2000) * adsr(int(0.12 * SR), 0.01, 0.04) * 0.3
    c1 = metal_hit(1400, 0.15, 0.6, 3.0) * 0.8; c2 = metal_hit(950, 0.2, 0.6, 2.5)
    x = np.zeros(int(0.3 * SR)); x[:len(a)] += a; i = int(0.09 * SR); x[i:i + len(c1)] += c1[:len(x) - i]
    i = int(0.13 * SR); x[i:i + len(c2)] += c2[:len(x) - i]
    return fade(norm(x))

def splash(g=1.0):
    """passo numa poca: estalo grave + espirro de agua (ruido com varredura descendente)"""
    d = 0.32; n = int(d * SR); t = tt(d)
    w = sweep_bp(nz(d), 3500, 900, 2.5, 16) * np.exp(-t / 0.07)
    return fade(norm(w + thump(90, d, 0.3)[:n] * 0.5)) * g

def spark(dur=0.25):
    """curto-circuito: estalos de arco eletrico + zumbido de 120 Hz saturado"""
    n = int(dur * SR); t = tt(dur)
    cr = (rng.random(n) < 900 / SR) * rng.uniform(-1, 1, n); cr = hp(np.convolve(cr, np.ones(12), 'same'), 1500)
    hum = np.tanh(4 * np.sin(2 * np.pi * 120 * t)) * 0.3
    return fade(norm((cr + hum) * adsr(n, 0.002, dur * 0.5)), 0.001, 0.04)

def soul(dur=1.5):
    """alma: sopro ar com brilho subindo (sem notas: ruido filtrado varrendo pra cima) + sub crescendo"""
    t = tt(dur); x = sweep_bp(nz(dur), 300, 6000, 4, 48) * np.sin(np.pi * t / dur) ** 1.5
    sub = np.sin(2 * np.pi * (38 + 10 * t / dur) * t) * (t / dur) ** 2 * 0.5
    return fade(norm(x + sub), 0.05, 0.2)

def doors_burst():
    """portas de vidro escancaradas: baque das folhas + vidro tremendo + rangido da dobradica"""
    x = np.zeros(int(1.0 * SR)); a = thump(75, 0.6, 0.8); x[:len(a)] += a
    g = glass_knock(1.6) * 0.6; x[:len(g)] += g
    c = creak(0.6, 170) * 0.4; i = int(0.05 * SR); x[i:i + len(c)] += c
    return fade(norm(x))

def kid_step(): return fade(norm(lp(nz(0.08), 1800) * adsr(int(0.08 * SR), 0.002, 0.02)))

def hits(t0, t1, f, phase=0.25):
    """instantes em que a mao bate (sin(2*pi*f*t) = 1)"""
    k0 = int(np.ceil(t0 * f - phase)); out = []
    while (k0 + phase) / f < t1: out.append((k0 + phase) / f); k0 += 1
    return out

# ---------------- camas de ambiente ----------------
for a, b, k, g in ((0, 2.64, 'hum', 0.05), (2.64, 4.64, 'drone', 0.05), (4.64, 10.04, 'hum', 0.045), (10.04, 14.36, 'vent', 0.05), (14.36, 16.94, 'drone', 0.05),
                   (16.94, 25.51, 'hum', 0.045), (25.51, 29.45, 'vent', 0.05), (29.45, 31.23, 'drone', 0.055), (31.23, 34.85, 'hum', 0.05), (34.85, 37.07, 'drone', 0.04),
                   (42.57, 49.87, 'drone', 0.05), (49.87, 53.61, 'vent', 0.055), (53.61, 55.49, 'drone', 0.045), (55.49, 60.0, 'hum', 0.05)):
    roomtone(a, b, k, g)

# ---------------- 1) INTRO, Show Stage aceso (0 – 2,64) ----------------
add(whoosh(0.55, True, (-0.5, 0.3)), 0.0, 0.26)                                    # arco do salao
add(servo(0.5, 260), 0.12, 0.12, 0.2); add(servo(0.45, 280), 0.6, 0.1, 0.2)         # aceno
steps(1.17, 1.9, 0.25, 0.14, 0.55, 0.35, 0.1, 0.2)                                  # anda ate a borda do palco
add(servo(0.35, 200), 1.86, 0.12); add(creak(0.3, 170), 1.9, 0.08)                  # agacha (antecipacao)
add(whoosh(0.4, True, (0.0, 0.4)), 2.02, 0.2)                                       # PULA
add(thump(70, 0.5, 0.7), 2.4, 0.4, 0.2); add(metal_hit(240, 0.6, 0.6, 1.6), 2.41, 0.12, 0.2); add(creak(0.35, 140), 2.43, 0.08)   # aterrissa
add(whoosh(0.35, True, (-0.6, 0.6)), 2.42, 0.24)                                    # chicote

# ---------------- 2) PARTY ROOM, baloes (2,64 – 4,64) ----------------
steps(2.7, 4.45, 0.33, 0.12, 0.6, 0.35, -0.2, 0.1)
add(flutter(0.7), 3.3, 0.14, -0.3); add(plastic(0.3), 3.55, 0.08, -0.2)             # maco de baloes passa na lente
glitch(3.98, 0.1, 0.24); add(sting(0.9, 50), 3.98, 0.2)                        # sem bico, olhos pretos
add(servo(0.35, 240), 4.3, 0.13)                                                     # vira a cabeca
FL, _sr = sf.read('../sfx/flash_1.wav'); FL = FL if FL.ndim == 2 else np.stack([FL, FL], 1)
add(norm(FL, 1.0), 4.64 - 0.07, 0.8, 0, 0.2)                                        # FLASH no fim da intro

# ---------------- 3) TABLET / CAM 09 (4,64 – 10,04) ----------------
add(flip(), 4.7, 0.2, 0.1); add(beep(1250, 0.06), 5.05, 0.1)                         # sobe o tablet
add(buzz(1.2) * 0.4, 5.1, 0.05)
add(static(0.3, 0.9), 6.3, 0.2); add(static(0.4, 0.9), 6.78, 0.16)                   # mergulho na camera
add(whoosh(0.7, True, (0.3, -0.2)), 7.1, 0.14)
add(servo(0.45, 270), 9.15, 0.12, 0.2); add(servo(0.45, 290), 9.6, 0.1, 0.2)         # acena pra camera
add(whoosh(0.35, True, (0.6, -0.6)), 9.75, 0.24)

# ---------------- 4) CORREDOR, cacando (10,04 – 14,36) ----------------
steps(10.04, 13.55, 0.31, 0.15, 0.7, 0.45, 0.2, -0.1)
for t0 in (12.64, 12.75, 13.02): add(click(0.6), t0, 0.12, 0.3); glitch(t0, 0.06, 0.12)   # lanterna falhando
add(buzz(0.5, lambda t: (np.floor(t * 30) % 3 != 0).astype(float)) * 0.6, 12.6, 0.07)
add(sting(1.1, 46), 13.32, 0.22); add(servo(0.5, 220), 13.35, 0.12)                  # para e encara ("desaparecem")

# ---------------- 5) O BICO NA MESA (14,36 – 16,94) ----------------
add(whoosh(0.6, False, (0.3, -0.2)), 14.36, 0.2)                                    # grua descendo
add(servo(0.5, 230), 15.9, 0.12, 0.3); add(breath(0.6, False), 16.2, 0.05)           # ela vira pra lente

# ---------------- 6) SALAO: ARRANCA O BICO (16,94 – 22,84) ----------------
add(whoosh(0.5, False, (-0.4, 0.3)), 16.94, 0.18)
steps(17.0, 19.75, 0.31, 0.15, 0.7, 0.45, -0.1, 0.1)
add(servo(0.6, 210), 20.05, 0.14, -0.2); add(servo(0.6, 230), 20.1, 0.14, 0.2)        # leva as maos ao bico
add(creak(0.3, 200), 21.12, 0.1)                                                     # agarra
add(peel(0.35), 21.18, 0.3); add(plastic(1.2), 21.27, 0.36); add(thump(110, 0.25, 0.8), 21.27, 0.2); add(metal_hit(700, 0.4, 0.8, 2.0), 21.28, 0.12)   # ARRANCA
add(sting(1.2, 44), 21.3, 0.24)
add(servo(0.45, 250), 21.55, 0.1); add(servo(0.5, 220), 22.3, 0.12)                  # olha a peca / mostra

# ---------------- 7) LARGA O BICO, DENTES (22,84 – 25,51) ----------------
add(whoosh(0.3, False), 22.97, 0.1)
for t0, g in ((23.45, 0.42), (23.66, 0.24), (23.78, 0.14), (23.86, 0.08)): add(plastic(1.0 + g), t0, g, -0.1, 0.25)   # quica e assenta
add(servo(0.6, 160), 24.45, 0.14); add(creak(0.5, 120), 24.5, 0.12)                  # boca abre nos dentes
add(sting(1.2, 40), 24.55, 0.24); add(growl(0.5, 70), 24.6, 0.08)

# ---------------- 8) POV: JUMPSCARE (25,51 – 29,45) ----------------
add(servo(0.7, 180), 25.75, 0.12); add(breath(1.0, True), 26.0, 0.06)
for t0 in (26.15, 26.85, 27.05): add(click(0.6), t0, 0.1, 0.2); glitch(t0, 0.05, 0.1)
add(whoosh(0.3, True), 27.4, 0.22)
add(sting(1.4, 38), 27.58, 0.5); add(thump(55, 0.8, 0.9), 27.6, 0.5); add(metal_hit(160, 1.2, 0.9, 1.0), 27.6, 0.25)   # BOTE
add(static(0.25, 1.0), 27.6, 0.3); add(metal_hit(120, 0.9, 0.8, 1.2), 28.25, 0.14)
add(static(1.0, 1.0), 28.5, 0.34)                                                    # fim em estatica

# ---------------- 9) PRIZE CORNER, bico no chao (29,45 – 31,23) ----------------
add(static(0.25, 0.8), 29.45, 0.16)
add(whoosh(0.9, False, (0.2, -0.2)), 30.15, 0.22); add(sting(1.0, 36), 30.55, 0.22)   # "mais embaixo": grua ate o chao

# ---------------- 10) FLIPERAMA, teaser (31,23 – 34,85) ----------------
add(buzz(3.6) * 0.5, 31.25, 0.05, -0.2)                                             # zumbido do monitor
for i, t0 in enumerate(np.arange(31.5, 33.1, 0.4)): add(chip(220 + 55 * (i % 3), 0.06, 0.5, 1.0), t0, 0.05, -0.2, 0.05)   # attract mode
add(static(0.2, 0.7), 33.15, 0.12); add(sting(1.0, 48), 33.2, 0.2)                    # "provocou": a imagem clareia
add(static(0.35, 1.0), 34.55, 0.2)

# ---------------- 11) QUARTO DO FNaF 4 (34,85 – 37,07) ----------------
add(whoosh(0.8, True, (-0.3, 0.2)), 34.85, 0.14)
add(card_in(), 35.05 - 0.03, 0.3, -0.15, 0.2); add(card_out(), 35.05 + 1.25 - 0.38 - 0.04, 0.26, 0.15, 0.2)
add(thump(160, 0.15, 0.8), 36.3, 0.12); add(chip(15000 / 4, 0.25, 0.5, 0.6), 36.3, 0.04); add(static(0.2, 0.6), 36.3, 0.1)   # CRT liga

# ---------------- 12) MINIJOGO 8-bit (37,07 – 42,57) ----------------
for k, t0 in enumerate(np.arange(37.25, 39.55, 1 / 3.5)): add(chip(150 if k % 2 else 120, 0.04, 0.25, 1.0), t0, 0.1, -0.2 + 0.03 * k, 0.02)   # passinhos
for k, t0 in enumerate(np.arange(38.75, 41.2, 2 / 22)): add(chip(660 + 60 * (k % 3), 0.025, 0.5, 1.0), t0, 0.05, 0.2, 0.02)   # texto datilografado
add(chip(330, 0.3, 0.5, 2.0), 40.55, 0.1); add(riser(1.1), 40.6, 0.1)                  # zoom na Toy Chica
for k, t0 in enumerate(np.arange(41.55, 42.5, 1 / 6)): add(chip(880 if k % 2 else 660, 0.05, 0.5, 1.0), t0, 0.08, 0.1, 0.02)   # destaque piscando

# ---------------- 13) EXPLODE / SONHO (42,57 – 49,87) ----------------
add(chipnoise(0.6), 42.57, 0.22); add(sting(1.3, 42), 42.57, 0.32); add(whoosh(0.9, False, (-0.6, 0.6)), 42.58, 0.24)   # pixels estouram
add(soul(3.0), 43.4, 0.12)                                                           # quarto de sonho
add(whoosh(1.4, True, (-0.2, 0.3)), 44.2, 0.1); add(whoosh(1.2, True, (0.2, -0.2)), 46.4, 0.12)
add(servo(0.5, 330), 48.35, 0.08, 0.2); add(creak(0.4, 260), 48.4, 0.05, 0.2)         # o bonequinho vira a cabeca
add(whoosh(0.6, True), 49.3, 0.16)

# ---------------- 14) PESADELO (49,87 – 53,61) ----------------
steps(50.2, 53.0, 0.47, 0.17, 1.0, 0.5, 0.0, 0.0, 0.35)
for t0 in (51.1, 52.2): add(click(0.6), t0, 0.1, 0.2); glitch(t0, 0.06, 0.12)
add(growl(0.7, 60), 52.55, 0.12); add(breath(0.9, False), 51.6, 0.06)
add(whoosh(0.5, True), 53.1, 0.18)

# ---------------- 15) VOLTA AO BONEQUINHO (53,61 – 55,49) ----------------
add(soul(1.6), 53.62, 0.1); add(whoosh(0.9, False, (0.2, -0.3)), 53.9, 0.1)
add(whoosh(0.35, True, (-0.6, 0.6)), 55.2, 0.26)                                     # chicote

# ---------------- 16) FINAL no palco (55,49 – 60,0) ----------------
add(servo(0.45, 260), 55.7, 0.12, -0.2); add(plastic(0.4), 55.85, 0.08)              # mostra o bico
add(creak(0.6, 130), 56.6, 0.1); add(servo(0.6, 180), 56.65, 0.12); add(growl(0.5, 80), 56.9, 0.07)   # "assustadora": se inclina
add(servo(0.5, 240), 57.9, 0.12)                                                     # leva o bico de volta
add(plastic(1.2), 58.45, 0.3); add(click(1.0), 58.45, 0.2)                           # ENCAIXA
at(58.47)(0.35)
add(servo(0.4, 290), 58.6, 0.1, 0.2); add(servo(0.4, 300), 59.0, 0.1, 0.2)            # acena
add(thump(70, 0.5, 0.6), 59.3, 0.3); add(click(0.8), 59.3, 0.3); add(sting(1.0, 42), 59.32, 0.18)   # luzes apagam

# ---------------- CLIQUE DO MINECRAFT em TODO corte seco (regra fixa) ----------------
# cortes secos do video 6: arranca->dentes, buraco->fliperama, sonho->pesadelo (match), pesadelo->bonequinho (match)
CK, _c = sf.read('../sfx/corte_clique_limpo.wav'); CK = CK if CK.ndim == 2 else np.stack([CK, CK], 1)
for t0 in (22.84, 31.23, 49.87, 53.61): add(norm(CK, 1.0), t0, 1.15, 0, 0.05)

# ---------------- render ----------------
wet = np.stack([fftconvolve(WET[:, c], IR[:, c])[:N] for c in range(2)], 1)
out = MIX + wet * 0.45
out = hp(out.T, 30, 2).T
pk = np.abs(out).max(); out = out / pk * 0.89
os.makedirs('out/v6', exist_ok=True)
sf.write('out/v6/sfx.wav', out.astype(np.float32), SR, subtype='FLOAT')
print('ok sfx v6, pico', pk)
