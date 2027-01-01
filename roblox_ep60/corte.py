# splits the film in 2 parts at the shot boundary closest to the middle -> out/list1.txt out/list2.txt out/corte.txt (cut second)
import subprocess
from shotlist import shots
n = 0; L = []
for a, s in shots():
    r = subprocess.run(['ffprobe', '-v', 'error', '-count_packets', '-select_streams', 'v', '-show_entries', 'stream=nb_read_packets', '-of', 'csv=p=0', f'out/shots/{s}.mp4'], capture_output=True, text=True)
    f = int(r.stdout.strip().strip(',')); L.append((n, f, s)); n += f
c = min(range(len(L)), key=lambda i: abs(L[i][0] - n / 2)); print('corte', L[c], 'total', n)
open('out/corte.txt', 'w').write(f'{L[c][0] / 30:.5f}')
for k, R in ((1, L[:c]), (2, L[c:])):
    open(f'out/list{k}.txt', 'w').write(''.join(f"file 'shots/{s}.mp4'\n" for _, _, s in R))
