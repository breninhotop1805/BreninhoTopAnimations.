"""words_raw.json + roteiro.txt -> words.json : the ROTEIRO text (verbatim) on the whisper timings.
usage: python3 fixwords.py <epdir> [key=word word ...]   Aligns by similarity (difflib) and spreads merged words by length."""
import json, sys, re, difflib, unicodedata
d = sys.argv[1]; R = json.load(open(f'{d}/assets/words_raw.json')); T = open(f'{d}/roteiro.txt').read().replace('...', ' ').split()
T = [w for w in T if re.search(r'\w', w)]
n = lambda s: re.sub(r'[^a-z0-9]', '', unicodedata.normalize('NFD', s.lower()).encode('ascii', 'ignore').decode())
NUM = {'1': 'um', '2': 'dois', '3': 'tres', '5': 'cinco', '6': 'seis', '8': 'oito', '4': 'quatro', '20': 'vinte', '30': 'trinta', '40': 'quarenta', '60': 'sessenta', '300': 'trezentos', '12': 'doze', 'theo': 'teo', 'nuxi': 'nukzi', 'tava': 'estava', 'ta': 'ta', 'ouvi': 'ouvia'}
a = [NUM.get(n(w[2]), n(w[2])) for w in R]; b = [n(w) for w in T]
sm = difflib.SequenceMatcher(None, a, b, autojunk=False); out = [None] * len(b)
E_ = [R[i + 1][0] if i + 1 < len(R) else R[i][1] for i in range(len(R))]
for tag, i1, i2, j1, j2 in sm.get_opcodes():
    if tag == 'insert': continue
    if tag == 'delete': print('extra heard:', [R[i][2] for i in range(i1, i2)], round(R[i1][0], 2)); continue
    if tag == 'equal' or (i2 - i1) == (j2 - j1):
        for k in range(i2 - i1): out[j1 + k] = [R[i1 + k][0], R[i1 + k][1]]
        if tag != 'equal': print('~', [R[i][2] for i in range(i1, i2)], '->', T[j1:j2], round(R[i1][0], 2))
    else:
        t0, t1 = R[i1][0], R[i2 - 1][1]; L = [len(b[j]) + 1 for j in range(j1, j2)]; c = 0
        for j, l in zip(range(j1, j2), L): out[j] = [t0 + (t1 - t0) * c / sum(L), t0 + (t1 - t0) * (c + l) / sum(L)]; c += l
        print('spread', [R[i][2] for i in range(i1, i2)], '->', T[j1:j2], round(t0, 2), round(t1, 2))
for j in range(len(b)):
    if out[j] is None: print('MISSING', T[j], 'after', T[j - 1]); out[j] = [out[j - 1][1] - 0.02, out[j - 1][1]]
# merged words (same onset): spread by length until the next distinct onset
i = 0
while i < len(b):
    j = i + 1
    while j < len(b) and out[j][0] - out[i][0] < 0.045: j += 1
    if j - i > 1:
        t0 = out[i][0]; t1 = min(out[j][0] if j < len(b) else out[j - 1][1], max(out[j - 1][1], t0 + 0.09 * (j - i))); L = [len(b[k]) + 1.5 for k in range(i, j)]; c = 0
        for k, l in zip(range(i, j), L): out[k] = [t0 + (t1 - t0) * c / sum(L), t0 + (t1 - t0) * (c + l) / sum(L)]; c += l
    i = j
W = [[round(o[0], 3), round(o[1], 3), re.sub(r'["“”]', '', w), 1] for o, w in zip(out, T)]
for k in range(1, len(W)):
    if W[k][0] < W[k - 1][0]: print('ORDER', W[k - 1], W[k]); W[k][0] = W[k - 1][0] + 0.03
json.dump(W, open(f'{d}/assets/words.json', 'w'), ensure_ascii=False); print(' '.join(f'{w[2]}[{w[0]:.2f}]' for w in W))
