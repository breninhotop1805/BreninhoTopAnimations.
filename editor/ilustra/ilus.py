# Motor de ilustracao "caneta suave": formas com contorno levemente tremido, preenchimento deslocado (estilo impressao),
# desenho por traco (draw-on), brilhos, camera suave. Renderiza quadros 1158x652 (a caixa do Foxy com margem de 12%).
import math, hashlib, subprocess, sys
import numpy as np, skia

W, H, FPS = 1158, 652, 60
FONTS = "/home/user/BreninhoTopAnimations./editor/fontes"
INK = (62, 46, 96)
C = dict(coral=(255, 126, 125), peach=(255, 188, 150), butter=(255, 226, 138), mint=(148, 222, 184), sky=(138, 200, 246),
         lilac=(192, 160, 242), pink=(250, 158, 204), teal=(86, 192, 204), cream=(255, 246, 230), wood=(206, 142, 98),
         gold=(255, 204, 72), navy=(40, 36, 86), rose=(240, 120, 150), grass=(126, 206, 128), white=(255, 255, 255),
         skin1=(248, 206, 176), skin2=(226, 172, 132), skin3=(188, 128, 92), blue=(70, 130, 236), dark=(30, 26, 62))

def clamp(x, a=0.0, b=1.0): return max(a, min(b, x))
def mix(a, b, u): return a + (b - a)*u
def mixc(c1, c2, u): return tuple(mix(c1[i], c2[i], clamp(u)) for i in range(3))
def e_io(x): x = clamp(x); return 4*x**3 if x < .5 else 1 - (-2*x + 2)**3/2
def e_out(x): x = clamp(x); return 1 - (1 - x)**3
def e_back(x, s=1.7): x = clamp(x); return 1 + (s + 1)*(x - 1)**3 + s*(x - 1)**2
def sm_lin(u, r=0.14):
    u = clamp(u); v = 1/(1 - r)
    if u < r: return v*u*u/(2*r)
    if u > 1 - r: return 1 - v*(1 - u)**2/(2*r)
    return v*(u - r/2)
def pr(t, t0, d): return e_io((t - t0)/d) if d > 0 else (1.0 if t >= t0 else 0.0)
def lighter(c, k): return tuple(min(255, c[i] + (255 - c[i])*k) for i in range(3))
def darker(c, k): return tuple(c[i]*(1 - k) for i in range(3))
def K(c, a=255): return skia.Color(int(c[0]), int(c[1]), int(c[2]), int(clamp(a, 0, 255)))

_TF = {}
def font(name, size):
    if name not in _TF: _TF[name] = skia.Typeface.MakeFromFile(f"{FONTS}/{name}")
    return skia.Font(_TF[name], size)

def _seed(pts): return int(hashlib.md5(repr([(round(x), round(y)) for x, y in pts[:3]]).encode()).hexdigest()[:8], 16)

def dens(pts, closed=True, step=16.0):
    out = []; n = len(pts)
    for i in range(n if closed else n - 1):
        x0, y0 = pts[i]; x1, y1 = pts[(i + 1) % n]; L = math.hypot(x1 - x0, y1 - y0); k = max(1, int(L/step))
        for j in range(k): out.append((x0 + (x1 - x0)*j/k, y0 + (y1 - y0)*j/k))
    if not closed: out.append(pts[-1])
    return out

def wob(pts, amp=1.25, closed=True):
    r = np.random.RandomState(_seed(pts)); d = dens(pts, closed); p1, p2, p3 = r.rand(3)*6.28
    out = []
    for i, (x, y) in enumerate(d):
        n = math.sin(i*0.55 + p1)*0.6 + math.sin(i*1.3 + p2)*0.4
        m = math.cos(i*0.47 + p3)*0.6 + math.sin(i*1.1 + p1)*0.4
        out.append((x + n*amp, y + m*amp))
    return out

def smooth_path(pts, closed=True):
    p = skia.Path(); n = len(pts)
    if n < 2: return p
    if closed:
        mx = [((pts[i][0] + pts[(i + 1) % n][0])/2, (pts[i][1] + pts[(i + 1) % n][1])/2) for i in range(n)]
        p.moveTo(*mx[-1])
        for i in range(n): p.quadTo(pts[i][0], pts[i][1], *mx[i])
        p.close()
    else:
        p.moveTo(*pts[0])
        for i in range(1, n - 1): p.quadTo(pts[i][0], pts[i][1], (pts[i][0] + pts[i + 1][0])/2, (pts[i][1] + pts[i + 1][1])/2)
        p.lineTo(*pts[-1])
    return p

def rect_pts(x, y, w, h, r=0):
    r = min(r, w/2, h/2)
    if r < 1: return [(x, y), (x + w, y), (x + w, y + h), (x, y + h)]
    pts = []
    for cx, cy, a0 in ((x + w - r, y + r, -90), (x + w - r, y + h - r, 0), (x + r, y + h - r, 90), (x + r, y + r, 180)):
        for k in range(7):
            a = math.radians(a0 + 90*k/6); pts.append((cx + r*math.cos(a), cy + r*math.sin(a)))
    return pts

def ell_pts(cx, cy, rx, ry=None, n=36, a0=0.0, a1=360.0, closed=True):
    ry = rx if ry is None else ry
    m = n if closed else n + 1
    return [(cx + rx*math.cos(math.radians(a0 + (a1 - a0)*i/n)), cy + ry*math.sin(math.radians(a0 + (a1 - a0)*i/n))) for i in range(m if not closed else n)]

def xf(pts, dx=0, dy=0, s=1.0, sx=None, sy=None, rot=0.0, ox=0, oy=0):
    sx = s if sx is None else sx; sy = s if sy is None else sy; c, sn = math.cos(math.radians(rot)), math.sin(math.radians(rot))
    out = []
    for x, y in pts:
        x -= ox; y -= oy; x *= sx; y *= sy
        out.append((x*c - y*sn + ox + dx, x*sn + y*c + oy + dy))
    return out

class Art:
    def __init__(self):
        self.surf = skia.Surface(W, H); self.cv = self.surf.getCanvas(); self.t = 0.0

    def frame(self):
        return np.ascontiguousarray(self.surf.makeImageSnapshot().toarray()[..., [2, 1, 0]])   # BGR

    def cam(self, t, T, z=(1.0, 1.06), c0=(W/2, H/2), c1=None, r=0.2):
        c1 = c1 or c0; u = sm_lin(t/T, r) if T > 0 else 0
        zz = z[0]*(z[1]/z[0])**u; cx = mix(c0[0], c1[0], u); cy = mix(c0[1], c1[1], u)
        self.cv.translate(W/2, H/2); self.cv.scale(zz, zz); self.cv.translate(-cx, -cy)

    def clear(self, c): self.cv.clear(K(c))
    def save(self): self.cv.save()
    def restore(self): self.cv.restore()

    def sky(self, top, bot, y0=-400, y1=H + 400):
        sh = skia.GradientShader.MakeLinear([(0, y0), (0, y1)], [K(top), K(bot)])
        p = skia.Paint(AntiAlias=True, Shader=sh); self.cv.drawRect(skia.Rect(-900, y0 - 400, W + 900, y1 + 400), p)

    def shape(self, pts, fill=None, p=1.0, w=4.2, ink=INK, alpha=1.0, fillp=None, grad=0.22, off=(2.4, 2.8), amp=1.25, closed=True, ink_a=0.92):
        if p <= 0.001: return
        wp = wob(pts, amp, closed); path = smooth_path(wp, closed)
        fp = (clamp((p - 0.55)/0.45) if fillp is None else fillp)*alpha
        if fill is not None and closed and fp > 0.003:
            fpath = smooth_path([(x + off[0], y + off[1]) for x, y in dens(pts)], True)
            ys = [y for _, y in pts]; y0, y1 = min(ys), max(ys) + 1
            sh = skia.GradientShader.MakeLinear([(0, y0), (0, y1)], [K(lighter(fill, grad), 255*fp), K(darker(fill, grad*0.5), 255*fp)])
            self.cv.drawPath(fpath, skia.Paint(AntiAlias=True, Shader=sh))
        if w > 0:
            tp = path
            if p < 0.999:
                pm = skia.PathMeasure(path, False); L = pm.getLength(); tp = skia.Path(); pm.getSegment(0, L*p, tp, True)
            pa = skia.Paint(AntiAlias=True, Style=skia.Paint.kStroke_Style, StrokeWidth=w, StrokeCap=skia.Paint.kRound_Cap, StrokeJoin=skia.Paint.kRound_Join,
                            Color=K(ink, 255*ink_a*alpha), MaskFilter=skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle, 0.45))
            self.cv.drawPath(tp, pa)
            pb = skia.Paint(AntiAlias=True, Style=skia.Paint.kStroke_Style, StrokeWidth=max(1.0, w*0.35), StrokeCap=skia.Paint.kRound_Cap,
                            Color=K(lighter(ink, 0.35), 255*0.45*alpha))
            self.cv.save(); self.cv.translate(0.9, 1.1); self.cv.drawPath(tp, pb); self.cv.restore()

    def line(self, pts, p=1.0, w=4.0, ink=INK, alpha=1.0, amp=1.0, a=0.92):
        if p <= 0.001: return
        self.shape(pts, None, p, w, ink, alpha, closed=False, amp=amp, ink_a=a)

    def fillpath(self, pts, color, alpha=1.0, blur=0.0):
        pa = skia.Paint(AntiAlias=True, Color=K(color, 255*alpha))
        if blur > 0: pa.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle, blur))
        self.cv.drawPath(smooth_path(dens(pts), True), pa)

    def glow(self, x, y, r, color, a=0.6):
        if a <= 0.004: return
        sh = skia.GradientShader.MakeRadial((x, y), r, [K(color, 255*a), K(color, 255*a*0.35), K(color, 0)], [0, 0.45, 1])
        self.cv.drawCircle(x, y, r, skia.Paint(AntiAlias=True, Shader=sh))

    def rays(self, x, y, r, n, color, a, rot=0.0, width=0.18):
        for i in range(n):
            ang = math.radians(rot + 360*i/n); p = skia.Path(); p.moveTo(x, y)
            p.lineTo(x + r*math.cos(ang - width/2), y + r*math.sin(ang - width/2)); p.lineTo(x + r*math.cos(ang + width/2), y + r*math.sin(ang + width/2)); p.close()
            sh = skia.GradientShader.MakeRadial((x, y), r, [K(color, 255*a), K(color, 0)], [0, 1])
            self.cv.drawPath(p, skia.Paint(AntiAlias=True, Shader=sh))

    def text(self, s, x, y, size, color, fnt="KOMIKAX_.ttf", align="c", ink=INK, sw=0, alpha=1.0, glowc=None, glowa=0.0, glowr=22, sx=1.0, grad=None):
        f = font(fnt, size); tw = f.measureText(s); xx = x - tw/2 if align == "c" else (x if align == "l" else x - tw)
        self.cv.save(); self.cv.translate(x, y); self.cv.scale(sx, sx); self.cv.translate(-x, -y)
        if glowc is not None and glowa > 0.01:
            pa = skia.Paint(AntiAlias=True, Color=K(glowc, 255*glowa), MaskFilter=skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle, glowr))
            self.cv.drawString(s, xx, y, f, pa)
        if sw > 0:
            self.cv.drawString(s, xx, y, f, skia.Paint(AntiAlias=True, Style=skia.Paint.kStroke_Style, StrokeWidth=sw, StrokeJoin=skia.Paint.kRound_Join, Color=K(ink, 255*alpha)))
        pa = skia.Paint(AntiAlias=True, Color=K(color, 255*alpha))
        if grad: pa.setShader(skia.GradientShader.MakeLinear([(0, y - size*0.8), (0, y)], [K(grad[0]), K(grad[1])]))
        self.cv.drawString(s, xx, y, f, pa); self.cv.restore()

    def sparkle(self, x, y, r, color=C["white"], a=1.0, rot=45):
        if a <= 0.01 or r < 0.5: return
        p = skia.Path()
        for i in range(8):
            ang = math.radians(rot + i*45); rr = r if i % 2 == 0 else r*0.22
            (p.moveTo if i == 0 else p.lineTo)(x + rr*math.cos(ang), y + rr*math.sin(ang))
        p.close(); self.cv.drawPath(p, skia.Paint(AntiAlias=True, Color=K(color, 255*a)))

    def vignette(self, a=0.30):
        sh = skia.GradientShader.MakeRadial((W/2, H/2), math.hypot(W, H)/2*0.95, [K((20, 10, 50), 0), K((20, 10, 50), 255*a)], [0.62, 1])
        self.cv.drawRect(skia.Rect(0, 0, W, H), skia.Paint(Shader=sh))

    def overlay(self, color, a):
        if a > 0.003: self.cv.drawRect(skia.Rect(-900, -900, W + 900, H + 900), skia.Paint(Color=K(color, 255*a)))

# ---------- adereços ----------
def motes(a, t, n=26, seed=1, color=C["butter"], speed=10, size=2.6, area=(0, 0, W, H), alpha=0.8):
    r = np.random.RandomState(seed)
    for i in range(n):
        x0, y0, ph, sp, sz = r.rand()*(area[2] - area[0]) + area[0], r.rand()*(area[3] - area[1]) + area[1], r.rand()*6.28, 0.5 + r.rand(), size*(0.6 + r.rand())
        x = x0 + math.sin(t*0.6*sp + ph)*14; y = (y0 - t*speed*sp) % (area[3] - area[1]) + area[1]
        tw = 0.5 + 0.5*math.sin(t*2.2*sp + ph)
        a.cv.drawCircle(x, y, sz, skia.Paint(AntiAlias=True, Color=K(color, 255*alpha*tw)))

def cloud(a, x, y, s=1.0, color=C["white"], alpha=0.95):
    for dx, dy, rr in ((-34, 6, 24), (-8, -10, 32), (26, -2, 28), (50, 10, 20), (8, 12, 28)):
        a.cv.drawCircle(x + dx*s, y + dy*s, rr*s, skia.Paint(AntiAlias=True, Color=K(color, 255*alpha)))

def hill(a, y, color, amp=40, ph=0, x0=-300, x1=W + 300, bottom=H + 300):
    pts = [(x0, bottom)] + [(x, y + math.sin(x*0.006 + ph)*amp + math.sin(x*0.013 + ph*2)*amp*0.4) for x in range(int(x0), int(x1) + 30, 30)] + [(x1, bottom)]
    a.fillpath(pts, color)

def star_field(a, t, n=40, seed=5, area=(0, -200, W, 300), alpha=1.0):
    r = np.random.RandomState(seed)
    for i in range(n):
        x, y = r.rand()*(area[2] - area[0]) + area[0], r.rand()*(area[3] - area[1]) + area[1]; ph = r.rand()*6.28
        a.sparkle(x, y, 3 + r.rand()*4, C["cream"], alpha*(0.45 + 0.55*math.sin(t*1.6 + ph)**2), rot=0)

def tree(a, x, y, s=1.0, p=1.0, leaf=C["grass"], trunk=C["wood"], sway=0.0, t=0.0):
    a.shape(rect_pts(x - 9*s, y - 70*s, 18*s, 72*s, 6), trunk, p, 3.6)
    sw = math.sin(t*1.1 + x)*sway
    for dx, dy, rr in ((0, -98, 46), (-30, -76, 34), (30, -78, 34)):
        a.shape(ell_pts(x + dx*s + sw, y + dy*s, rr*s, rr*s*0.92), leaf, p, 3.8)

def house(a, x, y, w, h, wall, roof, p=1.0, door=C["wood"], dpos=0.5, winc=C["butter"], lit=0.0, chimney=True):
    """casa de frente: x,y = canto inferior esquerdo da parede. Retorna (cx_porta, y_topo_porta)."""
    a.shape(rect_pts(x, y - h, w, h, 8), wall, p, 4.2)
    rp = [(x - 18, y - h + 4), (x + w/2, y - h - w*0.34), (x + w + 18, y - h + 4)]
    if chimney: a.shape(rect_pts(x + w*0.72, y - h - w*0.30, w*0.1, w*0.2, 3), darker(roof, 0.1), p, 3.6)
    a.shape(rp, roof, p, 4.4)
    dw, dh = w*0.22, h*0.58; dx = x + w*dpos - dw/2
    a.shape(rect_pts(dx, y - dh, dw, dh, 10), door, p, 3.8)
    a.cv.drawCircle(dx + dw*0.78, y - dh*0.46, 3.2, skia.Paint(AntiAlias=True, Color=K(C["gold"], 255*p)))
    for wx in (x + w*0.1, x + w*0.68):
        if abs(wx - (dx)) < dw*1.1: continue
        a.shape(rect_pts(wx, y - h*0.8, w*0.2, h*0.34, 5), mixc(C["sky"], winc, lit), p, 3.4)
    return (dx + dw/2, y - dh)

def number_plaque(a, x, y, txt, t, glow=1.0, size=64, p=1.0, scale=1.0):
    """numero dourado brilhando (marca da historia)"""
    pul = 0.85 + 0.15*math.sin(t*2.4)
    a.glow(x, y - size*0.3, size*2.6*scale, C["gold"], 0.55*glow*pul*p)
    a.cv.save(); a.cv.translate(x, y - size*0.3); a.cv.scale(scale, scale); a.cv.translate(-x, -(y - size*0.3))
    a.shape(rect_pts(x - size*0.62, y - size*1.1, size*1.24, size*1.3, 14), mixc(C["navy"], (70, 56, 130), 0.4), p, 3.4)
    a.text(txt, x, y, size, C["gold"], "BurbankBigCondensed-Black.otf", sw=0, alpha=p, glowc=(255, 220, 110), glowa=0.9*glow*pul*p, glowr=14,
           grad=((255, 240, 160), (255, 190, 50)))
    a.cv.restore()

def person(a, x, y, s=1.0, body=C["coral"], hair=C["navy"], skin=C["skin1"], p=1.0, front=False, hairstyle="short", kid=False, bob=0.0, look=0.0, t=0.0):
    """pessoa simples (x,y = pes). front=True mostra rosto minimal"""
    sc = s*(0.62 if kid else 1.0)
    bw, bh = 74*sc, 104*sc; hr = 30*sc if not kid else 34*sc
    yy = y + bob
    a.shape(rect_pts(x - bw/2, yy - bh, bw, bh, 26*sc), body, p, 4.0)
    ly = yy - bh
    a.shape(rect_pts(x - 22*sc, yy - 40*sc, 16*sc, 40*sc, 6*sc) if not kid else rect_pts(x - 12*sc, yy - 22*sc, 9*sc, 22*sc, 4), darker(body, 0.18), p, 3.4)
    a.shape(rect_pts(x + 6*sc, yy - 40*sc, 16*sc, 40*sc, 6*sc) if not kid else rect_pts(x + 3*sc, yy - 22*sc, 9*sc, 22*sc, 4), darker(body, 0.18), p, 3.4)
    hx = x + look*6*sc; hy = ly - hr*0.85
    a.shape(ell_pts(hx, hy, hr, hr*1.04), skin, p, 4.0)
    if front:
        for ex in (-0.38, 0.38):
            a.cv.drawCircle(hx + ex*hr, hy + hr*0.05, max(1.6, 2.6*sc), skia.Paint(AntiAlias=True, Color=K(INK, 255*p)))
            a.cv.drawCircle(hx + ex*hr*1.35, hy + hr*0.36, 4.6*sc, skia.Paint(AntiAlias=True, Color=K(C["pink"], 130*p)))
        a.line(ell_pts(hx, hy + hr*0.32, hr*0.2, hr*0.12, 8, 15, 165, closed=False), p, 2.6)
        cap = [(hx - hr*1.04, hy + hr*0.05)] + ell_pts(hx, hy, hr*1.06, hr*1.1, 14, 180, 360, closed=False)[0:] + [(hx + hr*1.04, hy + hr*0.05), (hx + hr*0.5, hy - hr*0.28), (hx - hr*0.5, hy - hr*0.28)]
        a.shape(cap, hair, p, 3.8)
    else:
        a.shape(ell_pts(hx, hy - hr*0.05, hr*1.08, hr*1.1), hair, p, 4.0)
    if hairstyle == "pigtails":
        for sd in (-1, 1): a.shape(ell_pts(hx + sd*hr*1.1, hy + hr*0.2, hr*0.36, hr*0.5), hair, p, 3.4)
    elif hairstyle == "bun": a.shape(ell_pts(hx, hy - hr*1.18, hr*0.42), hair, p, 3.4)
    elif hairstyle == "long": a.shape(rect_pts(hx - hr*1.02, hy - hr*0.1, hr*2.04, hr*1.7, hr*0.5), hair, p, 3.8)

def cat(a, x, y, s=1.0, p=1.0, t=0.0, col=C["peach"], proud=1.0):
    wag = math.sin(t*2.6)*18
    tail = [(x + 52*s, y - 24*s), (x + 94*s + wag*0.4, y - 40*s), (x + 108*s + wag, y - 84*s), (x + 90*s + wag*1.2, y - 112*s)]
    a.line(tail, p, 13*s, col, 1.0); a.line(tail, p, 4, INK)
    a.shape(ell_pts(x, y - 44*s, 56*s, 46*s), col, p, 4.2)
    a.shape(ell_pts(x - 20*s, y - 62*s, 26*s, 30*s), lighter(col, 0.45), p, 3.0)
    hy = y - 112*s - proud*6*s
    for sd in (-1, 1): a.shape([(x + sd*14*s, hy - 22*s), (x + sd*34*s, hy - 52*s), (x + sd*40*s, hy - 12*s)], col, p, 3.8)
    a.shape(ell_pts(x, hy, 38*s, 32*s), col, p, 4.2)
    for sd in (-1, 1):
        a.line(ell_pts(x + sd*15*s, hy - 3*s, 8*s, 7*s, 8, 200, 340, closed=False), p, 3.0)
        a.cv.drawCircle(x + sd*26*s, hy + 9*s, 5*s, skia.Paint(AntiAlias=True, Color=K(C["pink"], 150*p)))
    a.shape([(x - 4*s, hy + 6*s), (x + 4*s, hy + 6*s), (x, hy + 12*s)], C["rose"], p, 2.4)
    for sd in (-1, 1): a.line([(x + sd*3*s, hy + 12*s), (x + sd*13*s, hy + 20*s)], p, 2.4)
    for sd in (-1, 1): a.line([(x + sd*25*s, hy + 8*s), (x + sd*58*s, hy + 4*s)], p, 1.8); a.line([(x + sd*25*s, hy + 12*s), (x + sd*56*s, hy + 16*s)], p, 1.8)

def write_video(path, frames_iter, crf=14):
    enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                            "-c:v", "libx264", "-preset", "medium", "-crf", str(crf), "-pix_fmt", "yuv420p", path], stdin=subprocess.PIPE)
    for fr in frames_iter: enc.stdin.write(fr.tobytes())
    enc.stdin.close(); enc.wait()
