"""trilha rev3: 4 musicas, cada trecho USADO normalizado para o mesmo LUFS (-20) -> out/v1/aud/mus_raw.wav
MST 0-9,30 (corta no flash) | Fallen Down 9,30-26,94 | Celeste Resurrections 26,94-43,38 | Ghost Fight 43,38-fim"""
import numpy as np, soundfile as sf, subprocess, tempfile, os
from scipy.signal import resample_poly
SR = 48000; DUR = 58.49; N = int(DUR * SR); M = "/tmp/claude-0/-home-user-BreninhoTopAnimations-/160acac5-b307-5059-8cfe-e8b2ecad7162/scratchpad/png/musn/"
TR = [("Mysterious_Strange_Things(360P).wav", 0.0, 9.30), ("Fallen_Down_(Reprise)(480P).wav", 9.30, 26.94),
      ("[Official]_Celeste_Original_Soundtrack_-_03_-_Resurrections(360P).wav", 26.94, 43.38), ("010._Ghost_Fight_(UNDERTALE_Soundtrack)_-_Toby_Fox(1080P_HD).wav", 43.38, DUR)]
XF = 0.35; TARGET = -20.0
def lufs(x):
    f = tempfile.mktemp(suffix='.wav'); sf.write(f, x.astype(np.float32), SR)
    o = subprocess.run(["ffmpeg", "-nostats", "-i", f, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr; os.remove(f)
    return float([l for l in o.splitlines() if l.strip().startswith("I:")][-1].split()[1])
out = np.zeros((N, 2))
for k, (fn, a, b) in enumerate(TR):
    x, sr = sf.read(M + fn, always_2d=True); x = x[:, :2] if x.shape[1] > 1 else np.repeat(x, 2, 1)
    if sr != SR: x = resample_poly(x, SR, sr, axis=0)
    e = np.abs(x).max(1); i0 = int(np.argmax(e > 10 ** (-45 / 20)))           # pula silencio inicial
    pre = 0.0 if k == 0 else (0.0 if a == 9.30 else XF)                          # flash = corte seco; demais = crossfade
    L = int((b - a + pre + (XF if b < DUR else 0)) * SR); seg = x[i0:i0 + L].copy()
    g = TARGET - lufs(seg) + (-3.0 if 'Fallen' in fn else 0.0);   # de ouvido: Fallen Down soava mais alta
    seg *= 10 ** (g / 20); print(fn[:30], 'ganho %.1f dB' % g)
    n = len(seg); env = np.ones(n)
    if pre: m = int(pre * SR); env[:m] = np.sin(np.linspace(0, np.pi / 2, m)) ** 2
    elif k: m = int(0.04 * SR); env[:m] = np.linspace(0, 1, m)
    if b < DUR:
        nxt = TR[k + 1][1] == 9.30 and b == 9.30
        m = int((0.06 if nxt else XF) * SR); env[-m:] *= np.cos(np.linspace(0, np.pi / 2, m)) ** 2
        if nxt: seg = seg[:int((b - a) * SR) + m]; env = env[:len(seg)]; env[-m:] = np.cos(np.linspace(0, np.pi / 2, m)) ** 2
    else: m = int(1.2 * SR); env[-m:] *= np.cos(np.linspace(0, np.pi / 2, m)) ** 2
    seg = seg[:len(env)] * env[:, None]
    s0 = int((a - pre) * SR); j = min(N, s0 + len(seg)); out[s0:j] += seg[:j - s0]
sf.write("out/v1/aud/mus_raw.wav", out.astype(np.float32), SR, subtype='FLOAT'); print('ok musica v3')
