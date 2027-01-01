# pares.py <video> <dir stills> <out.jpg> <from> <n> [skip names]: side by side (fresh still | video frame) of the most different shots of out/cmp.txt
import sys, subprocess, glob, os, shutil
from concurrent.futures import ThreadPoolExecutor
vid, d, out, a, n = sys.argv[1:4] + [int(v) for v in sys.argv[4:6]]; skip = set(sys.argv[6:]); L = [l.split()[:2] for l in open('out/cmp.txt') if l.split()[0] not in skip][a:a + n]
T = '/tmp/claude-0/s/810331919108/scratchpad/pares'; shutil.rmtree(T, ignore_errors=True); os.makedirs(T); G = {round(float(os.path.basename(g)[1:-4]), 2): g for g in glob.glob(d + '/t*.jpg')}
def f(i):
    t = float(L[i][1]); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', G[round(t, 2)], '-ss', f'{t:.3f}', '-i', vid, '-filter_complex', "[0]scale=150:266[a];[1]scale=150:266,trim=end_frame=1[b];[a][b]hstack,pad=306:266:0:0:white", '-frames:v', '1', f'{T}/{i:02d}.jpg'])
with ThreadPoolExecutor(4) as e: list(e.map(f, range(len(L))))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{T}/%02d.jpg', '-vf', f'tile=8x{-(-len(L) // 8)}', '-frames:v', '1', out]); print(' '.join(l[0] for l in L))
