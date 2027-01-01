"""legenda_x_voz.py <pasta do episodio>: the captions must be what the voice SAYS, not what the script says (EP61: the narrator repeated the first sentence
and the caption froze on "vizinha"). Transcribes voz_final.wav in 3 parts at the same time, compares with words.json: words said without caption,
captions never said, and silences > 0.45 s between captions. Small spelling differences (302 x trezentos e dois) are listed too: read them."""
import json, re, sys, os, subprocess, unicodedata, difflib, tempfile
P = sys.argv[1]; H = os.path.dirname(os.path.abspath(__file__)); A = P + '/assets/voz_final.wav'; T = tempfile.mkdtemp()
D = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', A], capture_output=True, text=True).stdout); L = D / 3; R = []
for i in range(3):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(i * L), '-t', str(L + 2), '-i', A, f'{T}/{i}.wav'], check=True)
    R.append(subprocess.Popen([sys.executable, H + '/transcribe.py', f'{T}/{i}.wav', f'{T}/{i}.json'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, env={**os.environ, 'OMP_NUM_THREADS': '1'}))
if any(r.wait() for r in R): sys.exit('TRANSCRICAO CAIU')
nz = lambda s: re.sub(r'[^a-z0-9]', '', unicodedata.normalize('NFD', s.lower()).encode('ascii', 'ignore').decode()); V = []
for i in range(3): V += [(w[0] + i * L, nz(w[2])) for w in json.load(open(f'{T}/{i}.json')) if (1 if i else 0) <= w[0] < (L + 1 if i < 2 else 999)]
W = [(w[0], nz(w[2]), w[1]) for w in json.load(open(P + '/assets/words.json'))]
for t, a, b, c, d in difflib.SequenceMatcher(None, [v[1] for v in V], [w[1] for w in W], autojunk=False).get_opcodes():
    if t != 'equal': print('SEM_LEGENDA' if t == 'delete' else 'SO_NA_LEGENDA' if t == 'insert' else 'diferente', f'{V[min(a, len(V) - 1)][0]:.2f}', ' '.join(v[1] for v in V[a:b]), '| legenda:', ' '.join(w[1] for w in W[c:d]))
for p, q in zip(W, W[1:]):
    if q[0] - p[2] > .45: print(f'BURACO {p[2]:.2f}-{q[0]:.2f} entre "{p[1]}" e "{q[1]}"')
