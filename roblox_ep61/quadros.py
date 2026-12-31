# every shot file must have exactly its planned number of frames (a render cut short shifts everything after it out of sync). exit 1 + deletes nothing; prints LOG CENA_CORTADA
import subprocess, math, sys, re, glob, concurrent.futures as cf
from shotlist import shots
S = shots(); DUR = float(re.search(r'const DUR = ([\d.]+)', open('src/parts/99_tail.js').read())[1])
def nf(n):
    r = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=nb_frames', '-of', 'csv=p=0', f'out/shots/{n}.mp4'], capture_output=True, text=True).stdout.strip()
    return int(r) if r.isdigit() else 0
with cf.ThreadPoolExecutor(4) as e: N = list(e.map(nf, [n for _, n in S]))
bad = [(n, N[i], q) for i, (t, n) in enumerate(S) if N[i] != (q := (math.ceil(S[i + 1][0] * 30 - 1e-6) if i + 1 < len(S) else math.ceil(DUR * 30 - 1e-6)) - math.ceil(t * 30 - 1e-6))]
for b in bad: print('LOG CENA_CORTADA %s: %d quadros, deveria ter %d' % b)
print(len(S), 'cenas,', sum(N), 'quadros,', len(bad), 'cortadas'); sys.exit(1 if bad else 0)
