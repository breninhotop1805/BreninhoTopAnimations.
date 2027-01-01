# assets/words_raw.json (whisper) + roteiro.txt -> assets/words.json with the exact script words (times from the audio)
import json, re, difflib, unicodedata
N = lambda s: ''.join(c for c in unicodedata.normalize('NFD', s.lower()) if c.isalnum())
raw = [w for w in json.load(open('assets/words_raw.json')) if N(w[2])]; txt = [w for w in open('roteiro.txt').read().replace('...', '... ').split() if N(w)]
A, B = [N(w[2]) for w in raw], [N(w) for w in txt]; T = [None] * len(B); odd = []
for op, a0, a1, b0, b1 in difflib.SequenceMatcher(None, A, B, autojunk=False).get_opcodes():
    if op == 'equal':
        for i in range(a1 - a0): T[b0 + i] = raw[a0 + i][:2]
    elif b1 > b0:
        odd.append((' '.join(w[2] for w in raw[a0:a1]), ' '.join(txt[b0:b1]), raw[min(a0, len(raw) - 1)][0]))
        s = raw[a0][0] if a1 > a0 else raw[a0 - 1][1]; e = raw[a1 - 1][1] if a1 > a0 else (raw[a0][0] if a0 < len(raw) else s + .2)
        n = sum(len(B[i]) + 1 for i in range(b0, b1)); p = s
        for i in range(b0, b1): q = p + (e - s) * (len(B[i]) + 1) / n; T[i] = [p, q]; p = q
    else: odd.append((' '.join(w[2] for w in raw[a0:a1]), '--', raw[a0][0]))
W = [[round(t[0], 3), round(t[1], 3), w, 1] for t, w in zip(T, txt)]
for i in range(len(W) - 1): W[i][1] = min(W[i][1], W[i + 1][0])
json.dump(W, open('assets/words.json', 'w'), ensure_ascii=False); print('diff:', odd)
open('out/words.txt', 'w').write('\n'.join(f'{w[0]:.2f} {w[2]}' for w in W))
