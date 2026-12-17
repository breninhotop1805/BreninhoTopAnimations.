"""SFX do video 7 (Glamrock Bonnie / Ruin): instrumentos dos videos 4-6. Linha do tempo = planos de src/v3/{sbat,sbrr,sbbp,ruin,sbsr,sbbo}.js.
SEM vozes, SEM melodia (nunca 2 musicas). saida: out/v7/sfx.wav"""
import numpy as np, soundfile as sf, os
from scipy.signal import butter, sosfilt, fftconvolve

SR = 48000; DUR = 49.68; N = int(DUR * SR)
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

# ---------------- instrumentos novos (video 7) ----------------
def hydraulic(dur=1.2):
    """elevador hidraulico do palco: chiado de ar + motor grave subindo"""
    t = tt(dur); x = hp(nz(dur), 1800) * 0.4 * np.minimum(1, t / 0.08) * np.exp(-t / (dur * 0.6))
    m = servo(dur, 110, True) * 0.7
    return fade(norm(x + m), 0.02, 0.15)
def scrape(dur=0.4, f0=1800):
    """garra raspando metal/plastico: chiado com ressonancia aguda e engasgos"""
    t = tt(dur); x = sweep_bp(nz(dur), f0, f0 * 0.6, 6.0, 24) * (0.5 + 0.5 * (rng.random(len(t) // 300 + 1).repeat(300)[:len(t)] > 0.3))
    return fade(norm(x * np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 0.6), 0.005, 0.05)
def rumble(dur=1.2):
    """parede de concreto descendo: ronco grave + cascalho"""
    t = tt(dur); r = lp(nz(dur), 120, 4) * 3 + lp(nz(dur), 500, 2) * 0.5
    grit = (rng.random(len(t)) < 300 / SR) * rng.uniform(-1, 1, len(t)); grit = bp(np.convolve(grit, np.ones(30), 'same'), 900, 5000)
    return fade(norm(np.tanh(1.5 * norm(r)) + 0.4 * norm(grit)) * np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 0.5, 0.05, 0.25)
def stamp():
    """carimbo batendo no papel"""
    t = tt(0.35); k = lp(nz(0.35), 2500) * adsr(len(t), 0.0005, 0.02); b = thump(120, 0.35, 0.6)
    return fade(norm(k * 0.8 + b))
def pen(dur=0.5):
    """caneta/riscador cortando o papel"""
    t = tt(dur); x = bp(nz(dur), 2500, 9000, 2) * (0.7 + 0.3 * np.sin(2 * np.pi * 23 * t))
    return fade(norm(x), 0.01, 0.05)
def eyes_on(dur=0.9):
    """olhos acendendo: zumbido eletrico subindo + estalo"""
    t = tt(dur); f = 90 + 300 * (t / dur) ** 2; s = np.tanh(3 * np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.5
    return fade(norm(bp(s, 80, 4000) * np.minimum(1, t / 0.15) + 0.3 * spark(dur)[:len(t)]), 0.01, 0.2)

def amp_hit(dur=1.4):
    """acorde de guitarra SEM nota (nao e musica): ataque de palheta + ruido de amplificador saturado + cauda de sala"""
    t = tt(dur); pick = hp(nz(0.03), 2500) * adsr(int(0.03 * SR), 0.0003, 0.006)
    body = np.tanh(4 * bp(nz(dur), 150, 3500, 2)) * adsr(len(t), 0.003, dur * 0.3)
    y = body * 0.8; y[:len(pick)] += pick * 0.9
    return fade(norm(y + 0.6 * thump(70, dur, 0.3)[:len(t)]), 0.001, 0.2)
def snap():
    """correia arrebentando: estalo seco + chicotada"""
    t = tt(0.2); return fade(norm(hp(nz(0.2), 1800) * adsr(len(t), 0.0003, 0.015) + 0.4 * whoosh(0.2, True, (0, 0))[:, 0]))
def lands(t0, g=0.3, pan=0.0):
    """corpo pesado de animatronico caindo: baque grave + chacoalhar de metal + plastico"""
    add(thump(42, 1.0, 0.9), t0, g * 1.4, pan, 0.4); add(metal_hit(110, 1.3, 0.8, 1.0), t0 + 0.005, g * 0.55, pan, 0.4)
    add(plastic(0.9), t0 + 0.01, g * 0.35, pan, 0.3); add(metal_hit(640, 0.5, 0.7, 2.2), t0 + 0.09, g * 0.2, -pan, 0.4)

# ---------------- camas de ambiente (baixas: os efeitos de acao precisam se destacar) ----------------
for a, b, k, g in ((0, 3.32, 'hum', 0.025), (3.32, 9.04, 'hum', 0.035), (9.04, 11.86, 'hum', 0.025), (11.86, 17.6, 'vent', 0.03),
                   (17.6, 27.37, 'drone', 0.05), (27.37, 39.73, 'drone', 0.05), (39.73, 42.91, 'hum', 0.03), (42.91, 45.33, 'hum', 0.025),
                   (45.33, 49.68, 'drone', 0.055)):
    roomtone(a, b, k, g)

# ---------------- 1) INTRO no palco do atrio (0 – 3,32) ----------------
add(hydraulic(0.9), 0.0, 0.34, 0, 0.3)                                                    # elevador subindo ja tocando
at(0.02)(0.45, -0.3); at(0.12)(0.4, 0.3)                                                  # holofotes
add(whoosh(0.7, True, (-0.5, 0.4)), 0.0, 0.25)                                            # camera mergulha
add(thump(60, 0.5, 0.6), 0.6, 0.32); add(metal_hit(300, 0.6, 0.7, 1.6), 0.61, 0.12)       # trava no topo
add(amp_hit(1.3), 0.64, 0.42); add(sting(1.1, 50), 0.64, 0.22)                              # ACORDE + pulo
add(thump(70, 0.4, 0.7), 0.97, 0.26)                                                      # aterrissa do pulo
add(flutter(1.6), 0.66, 0.25, -0.3); add(flutter(1.4), 0.85, 0.2, 0.3); add(riser(0.25), 0.4, 0.08)   # confete
add(whoosh(0.3, True, (-0.6, 0.6)), 1.2, 0.3)                                             # chicote
at(1.38)(0.4, 0.0); add(hydraulic(0.8)[::-1].copy(), 1.4, 0.24)                            # luzes caem pra 1 spot; desce
add(servo(0.4, 240), 1.55, 0.1, -0.3); add(servo(0.4, 260), 1.8, 0.1, 0.3)                 # olha pros lados
add(breath(0.7, True), 2.25, 0.04)
add(flutter(0.6), 2.4, 0.1, -0.4); add(servo(0.5, 280), 2.5, 0.1, -0.2)                    # espia entre os baloes
add(whoosh(1.0, True, (0.2, -0.2)), 2.65, 0.14)                                            # grua revela o shopping
add(whoosh(0.3, True, (0.6, -0.6)), 3.15, 0.3)                                            # chicote

# ---------------- 2) ROCKSTAR ROW: porta do camarim (3,32 – 9,04) ----------------
add(creak(0.5, 120), 3.36, 0.22, 0.2); add(lock_click(), 3.33, 0.18, 0.2)                 # porta abre
add(servo(0.4, 260), 3.5, 0.1, 0.1); add(eyes_on(0.5), 3.76, 0.12)                          # segura o batente; olhos
FL, _sr = sf.read('../sfx/flash_1.wav'); FL = FL if FL.ndim == 2 else np.stack([FL, FL], 1)
add(norm(FL, 1.0), 4.18 - 0.07, 0.8, 0, 0.2)                                              # FLASH pos-intro
add(whoosh(1.6, False, (0.5, -0.4)), 4.35, 0.12)                                           # travelling rasante no corredor
add(buzz(1.8, lambda t: 0.5 + 0.5 * (np.floor(t * 11) % 4 != 0)) * 0.4, 4.3, 0.04, -0.3)
add(whoosh(0.3, True, (-0.6, 0.6)), 6.0, 0.28)                                            # chicote
at(6.25)(0.45, 0.1); add(sting(1.0, 46), 6.3, 0.18)                                        # spot no AVISO
add(peel(0.3), 6.9, 0.08, 0.3)                                                             # fita balancando
add(whoosh(0.3, True, (0.6, -0.6)), 7.5, 0.28)                                            # chicote
add(servo(0.5, 230), 7.75, 0.1, 0.2); add(breath(0.6, False), 7.9, 0.04)                   # olha pros lados nervoso
for t0 in (8.30, 8.42, 8.5, 8.6): add(click(0.7), t0, 0.14, 0.1); glitch(t0, 0.06, 0.16)   # pisca-pisca
add(thump(55, 0.7, 0.5), 8.56, 0.32); add(sting(1.1, 40), 8.56, 0.24)                       # SUMIU

# ---------------- 3) MONTY CORRENDO + pulo no palco (9,04 – 11,86) ----------------
steps(9.04, 10.6, 0.27, 0.26, 1.2, 0.6, -0.1, 0.1, 0.25)
add(flutter(0.6), 9.4, 0.15, -0.4); add(plastic(0.4), 9.75, 0.1, 0.4); add(flutter(0.5), 10.1, 0.13, 0.3)   # baloes
add(whoosh(0.3, True, (-0.6, 0.6)), 10.48, 0.3)                                           # chicote
add(whoosh(0.4, True, (0.0, 0.2)), 10.65, 0.2); add(growl(0.4, 80), 10.66, 0.08)            # salta
add(thump(55, 0.7, 0.9), 10.98, 0.42); add(metal_hit(240, 0.8, 0.8, 1.4), 10.99, 0.16); add(creak(0.3, 170), 11.05, 0.08)   # ATERRISSA no palco
add(plastic(0.3), 11.1, 0.08, 0.2); add(servo(0.35, 320), 11.15, 0.08)                     # ajusta os oculos
at(11.42)(0.45, 0.0); add(servo(0.5, 240), 11.45, 0.12, -0.2); add(servo(0.5, 260), 11.46, 0.12, 0.2)   # bracos abertos, spot
add(riser(0.3), 11.56, 0.12)

# ---------------- 4) ESTUDIO DE DESIGN: arte conceitual (11,86 – 17,6) ----------------
add(whoosh(1.2, False, (-0.4, 0.4)), 11.9, 0.12); add(flutter(0.5), 12.3, 0.06, 0.3)        # travelling no mural
add(peel(0.3), 13.0, 0.08, 0.4)                                                             # canto rasgado da vaga do Bonnie
add(whoosh(0.3, True, (-0.6, 0.6)), 13.45, 0.28)                                           # chicote
add(pen(0.4), 13.75, 0.07, -0.2); add(flutter(0.4), 14.1, 0.06)
add(whoosh(0.25, False, (0.0, 0.0)), 14.48, 0.14)                                          # carimbo descendo
add(stamp(), 14.66, 0.5, 0.0); add(thump(95, 0.4, 0.9), 14.66, 0.3); add(wood_slam(), 14.665, 0.22)   # CARIMBO "CORTADO"
add(sting(1.3, 44), 14.68, 0.26)
add(buzz(1.0, lambda t: (np.floor(t * 19) % 3 != 0).astype(float)) * 0.5, 16.4, 0.07, 0.2)  # luminaria falhando
add(click(0.8), 17.03, 0.16, 0.2)                                                           # apaga
add(whoosh(0.6, False), 17.0, 0.08)

# ---------------- 5) RUIN: o fundo do Bonnie Bowl (17,6 – 21,65) ----------------
add(sting(1.4, 36), 17.62, 0.26); add(whoosh(1.6, False, (0.3, -0.3)), 17.65, 0.16)        # grua desce do letreiro
add(buzz(2.4, lambda t: (np.floor(t * 23) % 5 != 0).astype(float)) * 0.5, 17.7, 0.05, 0.3)  # neon falhando
add(spark(0.35), 18.3, 0.24, 0.3); add(spark(0.2), 18.55, 0.14, 0.35)
add(metal_hit(500, 0.8, 0.7, 1.8), 19.3, 0.06, -0.2); add(creak(0.6, 95), 19.4, 0.05)      # guitarra enterrada
add(whoosh(0.3, True, (-0.6, 0.6)), 19.95, 0.28)                                           # chicote
add(hiss(1.4) * 0.4, 20.15, 0.03); add(plastic(0.25), 20.8, 0.04, 0.4)                      # pista vazia; pino rola
add(whoosh(0.3, True, (0.6, -0.6)), 21.49, 0.28)                                           # chicote

# ---------------- 6) CASSIE ate o botao + PAREDE SECRETA (21,65 – 27,37) ----------------
steps(21.0 + 0.66, 23.6, 0.45, 0.12, 0.35, 0.0, 0.3, -0.3, 0.35)                           # tenis
add(whoosh(0.3, True, (-0.6, 0.6)), 23.41, 0.28)
steps(23.65, 24.0, 0.45, 0.1, 0.35, 0.0, -0.1, 0.0, 0.35)
add(click(1.0), 24.28, 0.34, -0.1); add(beep(1100, 0.12), 24.3, 0.12, -0.1); add(beep(1450, 0.1), 24.44, 0.1, -0.1)   # BOTAO
add(rumble(1.0), 24.55, 0.32); add(metal_hit(150, 1.2, 0.8, 1.0), 24.6, 0.16)               # parede treme
add(rumble(1.4), 25.3, 0.48); add(creak(0.9, 70), 25.35, 0.1)                              # concreto DESCE
add(thump(48, 1.0, 0.9), 26.25, 0.5); add(hiss(1.2) * 0.6, 26.25, 0.12); lands(26.26, 0.12)  # bate no chao + poeira
add(sting(1.5, 34), 26.4, 0.2); add(whoosh(1.0, True, (0.0, 0.0)), 26.35, 0.16)              # empurra pro escuro

# ---------------- 7) A SALA ESCONDIDA: o corpo (27,37 – 34,93) ----------------
add(click(0.9), 27.42, 0.24, 0.3); add(buzz(5.0) * 0.2, 27.42, 0.02, 0.3)                   # lanterna
add(breath(1.0, True), 27.9, 0.05, 0.2); steps(27.5, 28.4, 0.5, 0.06, 0.3, 0.0, 0.2, 0.2, 0.4)
add(sting(1.6, 38), 28.5, 0.26)                                                             # acha o corpo
add(whoosh(0.3, True, (-0.6, 0.6)), 29.17, 0.26)                                           # chicote
add(whoosh(1.0, True, (0.0, 0.0)), 29.4, 0.12); add(spark(0.3), 30.05, 0.26, 0.4); add(spark(0.18), 30.25, 0.14, 0.4)   # rosto; faisca
add(creak(0.6, 110), 30.9, 0.06, -0.3); add(metal_hit(700, 0.5, 0.6, 2.0), 31.5, 0.05, -0.3)   # orbita; sala rangendo
for t0 in (32.02, 32.1, 32.18): add(click(0.6), t0, 0.12, 0.2)
add(buzz(0.25) * 0.5, 32.25, 0.08); add(thump(80, 0.4, 0.5), 32.33, 0.16)                   # luz MORRE
add(static(0.25, 0.9), 32.95, 0.2); add(click(0.9), 33.13, 0.2, 0.3)                        # lanterna volta
add(whoosh(1.6, True, (0.4, -0.2)), 33.2, 0.08); add(creak(0.5, 130), 33.7, 0.04)

# ---------------- 8) GARRAS e TINTA VERDE (34,93 – 39,73) ----------------
add(sting(1.4, 42), 34.95, 0.2); add(hiss(1.5) * 0.4, 35.0, 0.04)
add(scrape(0.6, 1700), 35.3, 0.12, -0.3); add(scrape(0.6, 1500), 36.0, 0.1, 0.3)           # luz rasante revela os sulcos
add(whoosh(0.3, True, (0.0, 0.0)), 36.6, 0.24); add(metal_hit(220, 1.0, 0.8, 1.2), 36.87, 0.22); add(thump(70, 0.5, 0.8), 36.87, 0.26)   # PUSH
add(whoosh(0.3, True, (-0.6, 0.6)), 38.03, 0.28)                                           # chicote
add(sting(1.4, 40), 38.25, 0.2); add(hiss(1.0) * 0.4, 38.4, 0.04)                            # "tinta verde"
add(riser(0.3), 39.45, 0.18)

# ---------------- 9) FLASHBACK: pelas costas (39,73 – 42,91) ----------------
add(norm(FL, 1.0) * 0.5, 39.73 - 0.07, 0.4, 0, 0.2)                                         # flash do flashback
for k, t0 in enumerate(np.arange(39.8, 41.3, 0.32)): add(amp_hit(0.4), t0, 0.08, -0.3, 0.3)  # palhetadas (sem nota)
steps(39.95, 40.95, 0.25, 0.2, 1.1, 0.6, 0.5, 0.2, 0.3)                                     # Monty se aproxima
add(servo(0.45, 260), 40.62, 0.14, 0.2); add(growl(0.5, 70), 40.95, 0.12)                   # ergue a garra
add(whoosh(0.3, True, (0.6, -0.6)), 41.08, 0.3); add(riser(0.15), 41.18, 0.14)               # garra desce + flash
add(metal_hit(150, 1.2, 0.9, 1.0), TH := 41.36, 0.42); add(scrape(0.35, 2400), 41.36, 0.3); add(spark(0.5), 41.37, 0.42)   # GOLPE
add(sting(1.3, 42), 41.36, 0.36); add(thump(60, 0.6, 0.8), 41.36, 0.34); add(snap(), 41.37, 0.2, -0.2)   # correia arrebenta
add(whoosh(0.5, True, (-0.2, -0.6)), 41.4, 0.12)                                             # guitarra voando
add(plastic(1.0), 42.05, 0.18, -0.5); add(wood_slam(), 42.06, 0.12, -0.5)                    # guitarra cai na pista
add(servo(0.6, 160, False), 41.5, 0.14); add(thump(55, 0.5, 0.7), 41.85, 0.26)               # cai de joelhos
lands(42.38, 0.36); add(hiss(1.0) * 0.5, 42.38, 0.06)                                         # TOMBA na pista
add(whoosh(0.3, True, (0.6, -0.6)), 42.76, 0.3)                                            # chicote

# ---------------- 10) O PALCO PRINCIPAL: o Monty no lugar dele (42,91 – 45,33) ----------------
at(42.95)(0.45, -0.3); at(43.05)(0.4, 0.3)
add(hydraulic(1.0), 42.95, 0.3); add(thump(60, 0.5, 0.6), 43.85, 0.26)                      # elevador trava
add(plastic(0.3), 43.6, 0.06); add(servo(0.5, 260), 43.85, 0.12, -0.2); add(servo(0.5, 280), 43.87, 0.12, 0.2)   # oculos; bracos
add(flutter(1.4), 43.95, 0.24, -0.3); add(flutter(1.2), 44.15, 0.2, 0.3); add(sting(1.0, 52), 43.95, 0.16)   # confete
add(growl(0.6, 68), 44.6, 0.08)

# ---------------- 11) FINAL no escuro (45,33 – 49,68) ----------------
add(buzz(1.0) * 0.25, 45.35, 0.03, 0.3); add(breath(1.2, False), 45.6, 0.05)
add(servo(1.1, 180), 45.7, 0.16); add(creak(0.9, 85), 45.75, 0.08)                          # a cabeca VIRA
for t0 in (46.42, 46.55, 46.7, 46.84, 46.98): add(click(0.5), t0, 0.12, 0.3); glitch(t0, 0.04, 0.09)   # lanterna falhando
add(click(1.0), 47.1, 0.24, 0.3)                                                             # apaga
add(eyes_on(0.9), 47.1, 0.32); add(sting(1.6, 36), 47.17, 0.36); add(servo(0.3, 320), 47.17, 0.16)   # OLHOS acendem + tranco
add(growl(1.2, 55), 47.6, 0.08); add(whoosh(1.8, False, (0.0, 0.0)), 47.8, 0.1)

# ---------------- CLIQUE DO MINECRAFT em TODO corte seco (regra fixa) ----------------
CK, _c = sf.read('../sfx/corte_clique_limpo.wav'); CK = CK if CK.ndim == 2 else np.stack([CK, CK], 1)
for t0 in (9.04, 15.621, 25.271, 32.951, 45.331): add(norm(CK, 1.0), t0, 1.15, 0, 0.05)

# ---------------- render ----------------
wet = np.stack([fftconvolve(WET[:, c], IR[:, c])[:N] for c in range(2)], 1)
out = MIX + wet * 0.45
out = hp(out.T, 30, 2).T
pk = np.abs(out).max(); out = out / pk * 0.89
os.makedirs('out/v7', exist_ok=True)
sf.write('out/v7/sfx.wav', out.astype(np.float32), SR, subtype='FLOAT')
print('ok sfx v7, pico', pk)
