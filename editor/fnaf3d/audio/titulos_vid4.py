# video 4. Cartelas com a LOGO de cada jogo (entrada: pop giratorio elastico leve; saida: arrastada pra cima em curva "S";
# desfoque de movimento real so na cartela) + FLASH no fim da intro (fim do pedido de like).
# uso: python3 titulos.py entrada.mp4 saida.mp4
import sys, math, subprocess, numpy as np, cv2
from PIL import Image, ImageDraw, ImageFilter
W, H, FPS = 1080, 1920, 60
D = "/home/user/BreninhoTopAnimations./editor/fnaf3d/assets/logos/"
SRC, OUT = sys.argv[1], sys.argv[2]
CARDS = [(1.70, "fnaf2", 1.38), (43.11, "fnaf1", 1.0)]   # (inicio, logo, duracao): cada uma cabe no plano de cenario vazio
DUR = 1.55; EXIT = 0.42; SIZE = 600; YC = 960   # centralizada na tela
FLASH = 5.94

def card_sprite(name):
    im = Image.open(D + name + ".png").convert("RGB").resize((SIZE, SIZE), Image.LANCZOS)
    pad = 60; S = SIZE + 2 * pad; r = 46
    mask = Image.new("L", (SIZE, SIZE), 0); ImageDraw.Draw(mask).rounded_rectangle((0, 0, SIZE - 1, SIZE - 1), r, fill=255)
    out = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    sh = Image.new("RGBA", (S, S), (0, 0, 0, 0)); ImageDraw.Draw(sh).rounded_rectangle((pad + 6, pad + 16, pad + SIZE + 6, pad + SIZE + 16), r, fill=(0, 0, 0, 170))
    out.alpha_composite(sh.filter(ImageFilter.GaussianBlur(18)))
    brd = Image.new("RGBA", (S, S), (0, 0, 0, 0)); ImageDraw.Draw(brd).rounded_rectangle((pad - 7, pad - 7, pad + SIZE + 6, pad + SIZE + 6), r + 7, fill=(255, 255, 255, 255))
    out.alpha_composite(brd)
    face = im.convert("RGBA"); face.putalpha(mask); out.alpha_composite(face, (pad, pad))
    a = np.asarray(out).astype(np.float32) / 255; a[..., :3] *= a[..., 3:4]
    return a[..., [2, 1, 0, 3]].copy()
SPR = {n: card_sprite(n) for _, n, _d in CARDS}

def spring(u, k, c):
    if u <= 0: return 0.0
    w0 = math.sqrt(k); z = c / (2 * w0); wd = w0 * math.sqrt(1 - z * z)
    return 1 - math.exp(-z * w0 * u) * (math.cos(wd * u) + z * w0 / wd * math.sin(wd * u))
def ease_in(x): x = min(1, max(0, x)); return x * x * (2.2 * x - 1.2) if x > 0.5 else x * x * 0.8   # arrancada que acelera
def state(u, DUR):
    """(cx, cy, escala, rotacao_graus) da cartela no instante u"""
    if u < DUR - EXIT:
        p = spring(u, 520.0, 24.0); r = spring(u - 0.01, 380.0, 17.0)
        return W / 2, YC, 0.25 + 0.75 * p, -16 * (1 - r)
    v = min(1, max(0, (u - (DUR - EXIT)) / EXIT))
    e = v ** 2.4                                      # saida fluida: parte do repouso e acelera
    y = YC + e * (H - YC + SIZE * 0.9)                # desce reto e sai por baixo
    x = W / 2; ang = 0.0
    return x, y, 1.0 - 0.12 * e, ang

def comp(f, spr, st, a):
    cx, cy, s, ang = st; hh, ww = spr.shape[:2]
    M = cv2.getRotationMatrix2D((ww / 2, hh / 2), ang, s); M[0, 2] += cx - ww / 2; M[1, 2] += cy - hh / 2
    r = cv2.warpAffine(spr, M, (W, H), flags=cv2.INTER_LINEAR); al = r[..., 3:4] * a
    return r[..., :3] * a, al

def draw_card(f, name, u, DUR):
    # desfoque de movimento: media de sub-quadros (so quando a cartela se mexe rapido)
    s0, s1 = state(u, DUR), state(u + 1 / FPS, DUR)
    spd = math.hypot(s1[0] - s0[0], s1[1] - s0[1]) + 400 * abs(s1[2] - s0[2]) + 6 * abs(s1[3] - s0[3])
    n = 1 if spd < 6 else min(14, 3 + int(spd / 5))
    col = np.zeros_like(f); al = np.zeros(f.shape[:2] + (1,), np.float32)
    for k in range(n):
        c, a = comp(f, SPR[name], state(u + (k / (n - 1) - 0.5) / FPS * 0.55 if n > 1 else u, DUR), 1.0)
        col += c / n; al += a / n
    f[:] = f * (1 - al) + col

dec = subprocess.Popen(["ffmpeg", "-v", "error", "-i", SRC, "-map", "0:v:0", "-f", "rawvideo", "-pix_fmt", "bgr24", "-"], stdout=subprocess.PIPE)
enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-i", SRC,
                        "-map", "0:v", "-map", "1:a?", "-c:v", "libx264", "-preset", "medium", "-crf", "14", "-pix_fmt", "yuv420p", "-c:a", "copy", OUT], stdin=subprocess.PIPE)
n = W * H * 3; i = 0
while True:
    b = dec.stdout.read(n)
    if len(b) < n: break
    t = i / FPS; i += 1
    act = [(t0, nm, d) for t0, nm, d in CARDS if t0 <= t < t0 + d]; fl = FLASH - 0.16 <= t < FLASH + 0.55
    if act or fl:
        f = np.frombuffer(b, np.uint8).reshape(H, W, 3).astype(np.float32) / 255
        if fl:   # flash: sobe com brilho/glow ate o branco total NO corte (9,30), segura 2 quadros e decai suave
            if t < FLASH: x = (t - (FLASH - 0.16)) / 0.16; k = x * x * (3 - 2 * x)
            elif t < FLASH + 2 / FPS: k = 1.0
            else: k = math.exp(-(t - FLASH - 2 / FPS) / 0.13)
            g = cv2.GaussianBlur(f, (0, 0), 6 + 30 * k)                      # glow
            f[:] = 1 - (1 - f) * (1 - 0.55 * k * g)                         # bloom (screen)
            f[:] = f * (1 - k ** 1.4) + k ** 1.4 * np.array([1.0, 0.985, 0.97], np.float32)   # branco levemente quente
        for t0, nm, d in act: draw_card(f, nm, t - t0, d)
        b = (np.clip(f, 0, 1) * 255).astype(np.uint8).tobytes()
    enc.stdin.write(b)
enc.stdin.close(); enc.wait(); print("titulos ok, quadros:", i)
