# cintila.py : motion-compensated flicker (flowflick.py method) on each finished shot not checked yet; results out/cint.json
import subprocess, sys, numpy as np, cv2, json, os, glob
from multiprocessing import Pool
W, H, B = 360, 640, 8; K = np.ones((3, 3), np.uint8)
def um(f):
    cv2.setNumThreads(1); gx, gy = np.meshgrid(np.arange(W, dtype=np.float32), np.arange(H, dtype=np.float32)); dis = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_FAST)
    def res(c, o):
        fl = dis.calc(c, o, None); w = cv2.remap(o, gx + fl[..., 0], gy + fl[..., 1], cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
        hi = c.astype(np.int16) - cv2.dilate(w, K); lo = c.astype(np.int16) - cv2.erode(w, K)
        return np.maximum(hi, 0) + np.minimum(lo, 0), np.hypot(fl[..., 0], fl[..., 1])
    b = subprocess.run(['ffmpeg', '-v', 'error', '-threads', '1', '-i', f, '-vf', f'scale={W}:{H}:flags=area,format=gray', '-f', 'rawvideo', '-'], capture_output=True).stdout
    q = np.frombuffer(b, np.uint8).reshape(-1, H, W); R = []
    for i in range(1, len(q) - 1):
        a, m1 = res(q[i], q[i - 1]); c, m2 = res(q[i], q[i + 1]); ok = (np.maximum(m1, m2) < 6) & (a * c > 0); e = np.where(ok, np.minimum(abs(a), abs(c)), 0); e[int(H * .655):int(H * .75), int(W * .15):int(W * .85)] = 0
        s = (e > 9).reshape(H // B, B, W // B, B).mean((1, 3)); n = int((s > .2).sum())
        if n: y, x = np.unravel_index(s.argmax(), s.shape); R.append((i, n, round(float(s.max()), 2), round(x * B / W, 2), round(y * B / H, 2)))
    return os.path.basename(f)[:-4], len(q), R
if __name__ == '__main__':
    J = json.load(open('out/cint.json')) if os.path.exists('out/cint.json') else {}
    L = [f for f in sorted(glob.glob(os.environ.get("DIR", "out/shots") + "/*.mp4")) if not f.endswith('.tmp.mp4') and os.path.basename(f)[:-4] not in J]
    with Pool(int(os.environ.get('NP', 2))) as p:
        for n, q, R in p.imap_unordered(um, L): J[n] = R
    json.dump(J, open('out/cint.json', 'w'))
    N = {os.path.basename(f)[:-4] for f in L}
    V = sorted(((sum(r[1] for r in J[n]), len(J[n]), n) for n in N if J[n]), reverse=True)
    for tot, q, n in V[:25]: m = max(J[n], key=lambda r: r[1] * r[2]); print(n, 'blocos', tot, 'quadros', q, 'pior', m)
    print(len(L), 'cenas novas,', len(V), 'com algo')
