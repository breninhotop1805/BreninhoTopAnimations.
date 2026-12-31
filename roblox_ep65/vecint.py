# vecint.py out.jpg name[:n] ... : 4 consecutive frames, full-res crop around the worst flicker spot
import json, sys, subprocess, numpy as np, cv2
J = json.load(open('out/cint.json')); R = []
for a in sys.argv[2:]:
    n = a; m = max(J[n], key=lambda r: r[1] * r[2]); i, x, y = m[0], m[3], m[4]
    x0 = int(np.clip(x * 1920 - 240, 0, 1440)); y0 = int(np.clip(y * 1080 - 135, 0, 810))
    b = subprocess.run(['ffmpeg', '-v', 'error', '-i', f'out/shots/{n}.mp4', '-vf', f"select='between(n,{i-1},{i+2})',crop=480:270:{x0}:{y0}", '-vsync', '0', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'], capture_output=True).stdout
    f = list(np.frombuffer(b, np.uint8).reshape(-1, 270, 480, 3).copy()); 
    while len(f) < 4: f.append(np.zeros((270, 480, 3), np.uint8))
    cv2.putText(f[0], n + f' q{i}', (4, 18), 0, 0.55, (0, 255, 255), 2); R.append(np.hstack(f))
cv2.imwrite(sys.argv[1], np.vstack(R))
