# QA do video final: quadros pretos/parciais, cintilacao, quadros repetidos e solavancos dentro de cada plano.
# uso: python3 qa_video.py video.mp4 cortes_em_segundos(ex: 2,4.1,6.1,8)
import subprocess, sys, numpy as np
vid = sys.argv[1]; fps = 60; cuts = {round(float(c) * fps) for c in sys.argv[2].split(',')} if len(sys.argv) > 2 else set()
w, h = 135, 240
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', vid, '-vf', f'scale={w}:{h}:flags=area,format=gray', '-f', 'rawvideo', '-'], capture_output=True).stdout
F = np.frombuffer(raw, np.uint8).reshape(-1, h, w).astype(np.float32); n = len(F)
d = np.abs(np.diff(F, axis=0)).mean(axis=(1, 2)); erros = []
for i in range(n - 1):
    if i + 1 in cuts: continue
    viz = [d[j] for j in (i - 1, i + 1) if 0 <= j < n - 1 and j + 1 not in cuts and j not in cuts]
    ref = np.median(viz) if viz else 0
    if d[i] > max(8, 3 * ref): erros.append(f'salto/cintilacao no quadro {i+1} ({(i+1)/fps:.3f}s): diff {d[i]:.1f} vs vizinhos {ref:.1f}')
    if d[i] < 0.03: erros.append(f'quadro repetido {i+1} ({(i+1)/fps:.3f}s)')
for i in range(n):          # faixas pretas (quadro parcial)
    rows = F[i].mean(axis=1); band = (rows < 2).astype(int)
    if band.sum() > h * 0.15 and F[i].mean() > 10: erros.append(f'faixa preta suspeita no quadro {i} ({i/fps:.3f}s)')
print(f'{n} quadros, diff mediana {np.median(d):.2f}')
print('OK: sem cintilacao, sem quadro repetido, sem quadro parcial' if not erros else '\n'.join(erros))
