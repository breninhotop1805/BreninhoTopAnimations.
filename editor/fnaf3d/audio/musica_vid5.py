"""trilha do video 5: 4 musicas niveladas no mesmo LUFS (-20) -> out/v5/aud/mus_raw.wav
Lavender Town 0-5,94 (-3 dB) | Mysterious Strange Things 5,94-21,32 | Stream/Immaterial 21,32-46,89 | Fallen Down (Reprise) 46,89-fim"""
import numpy as np, soundfile as sf, subprocess, tempfile, os
from scipy.signal import resample_poly
SR = 48000; DUR = 56.4; N = int(DUR * SR); M = "/tmp/claude-0/-home-user-BreninhoTopAnimations-/160acac5-b307-5059-8cfe-e8b2ecad7162/scratchpad/png/musn/"
FLASH = -1
TR = [("Pokemon_Fire_Red_and_Leaf_Green_-_Lavender_Town_music(480P).wav", 0.0, 4.56, -3.0), ("Fallen_Down_(Reprise)(480P).wav", 4.56, 20.96, -1.5),
      ("Stream___Immaterial(360P).wav", 20.96, 41.24, 0.0), ("010._Ghost_Fight_(UNDERTALE_Soundtrack)_-_Toby_Fox(1080P_HD).wav", 41.24, DUR, 0.0)]
XF = 0.35; TARGET = -20.0
def lufs(x):
    f = tempfile.mktemp(suffix='.wav'); sf.write(f, x.astype(np.float32), SR)
    o = subprocess.run(["ffmpeg", "-nostats", "-i", f, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr; os.remove(f)
    return float([l for l in o.splitlines() if l.strip().startswith("I:")][-1].split()[1])
out = np.zeros((N, 2))
for k, (fn, a, b, extra) in enumerate(TR):
    x, sr = sf.read(M + fn, always_2d=True); x = x[:, :2] if x.shape[1] > 1 else np.repeat(x, 2, 1)
    if sr != SR: x = resample_poly(x, SR, sr, axis=0)
    e = np.abs(x).max(1); i0 = int(np.argmax(e > 10 ** (-45 / 20)))
    pre = 0.0 if (k == 0 or a == FLASH) else XF
    last = b >= DUR; L = int((b - a + pre + (0 if last else XF)) * SR); seg = x[i0:i0 + L].copy()
    g = TARGET - lufs(seg) + extra; seg *= 10 ** (g / 20); print(fn[:34], 'ganho %.1f dB' % g)
    n = len(seg); env = np.ones(n)
    if pre: m = int(pre * SR); env[:m] = np.sin(np.linspace(0, np.pi / 2, m)) ** 2
    elif k: m = int(0.04 * SR); env[:m] = np.linspace(0, 1, m)
    if not last:
        dry = (b == FLASH); m = int((0.06 if dry else XF) * SR)
        if dry: seg = seg[:int((b - a) * SR) + m]; env = env[:len(seg)]
        env[-m:] *= np.cos(np.linspace(0, np.pi / 2, m)) ** 2
    else: m = int(1.4 * SR); env[-m:] *= np.cos(np.linspace(0, np.pi / 2, m)) ** 2
    seg = seg[:len(env)] * env[:len(seg), None]
    s0 = int((a - pre) * SR); j = min(N, s0 + len(seg)); out[s0:j] += seg[:j - s0]
os.makedirs('out/v5/aud', exist_ok=True)
sf.write("out/v5/aud/mus_raw.wav", out.astype(np.float32), SR, subtype='FLOAT'); print('ok musica v5')
