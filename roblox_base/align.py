"""Subtitle text = the user's script, timing = whisper. usage: align.py <ep dir> <duration>. Keeps assets/words_raw.json."""
import json, sys, re, os, difflib, unicodedata
d, DUR = sys.argv[1], float(sys.argv[2]); raw = f'{d}/assets/words_raw.json'
if not os.path.exists(raw): os.rename(f'{d}/assets/words.json', raw)
W = json.load(open(raw)); S = open(f'{d}/roteiro.txt').read().split()
def norm(s):
    s = ''.join(c for c in unicodedata.normalize('NFD', s.lower()) if unicodedata.category(c) != 'Mn'); return re.sub(r'[^a-z0-9]', '', s)
a, b = [norm(w[2]) for w in W], [norm(s) for s in S]; T = [None] * len(S); bad = []
for op, i0, i1, j0, j1 in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes():
    if op == 'equal':
        for k in range(i1 - i0): T[j0 + k] = [W[i0 + k][0], W[i0 + k][1]]
    elif j1 > j0:  # spread the script words over the span, weighted by length
        t0 = W[i0][0] if i1 > i0 else (W[i0 - 1][0] + (W[i0 - 1][1] - W[i0 - 1][0]) * 0.5 if i0 else 0.0); t1 = W[i1][0] if i1 < len(W) else min(DUR, W[-1][1])
        if i1 > i0 and i1 < len(W): t1 = min(t1, W[i1 - 1][1] + 0.05)
        L = [len(x) + 1.5 for x in b[j0:j1]]; c = t0
        for k, l in enumerate(L): e = c + (t1 - t0) * l / sum(L); T[j0 + k] = [c, e]; c = e
        bad.append((round(t0, 2), ' '.join(w[2] for w in W[i0:i1]), '->', ' '.join(S[j0:j1])))
    else: bad.append((round(W[i0][0], 2), 'REMOVED', ' '.join(w[2] for w in W[i0:i1])))
ov = f'{d}/assets/words_fix.json'   # manual timings {index: start}
if os.path.exists(ov):
    for k, v in json.load(open(ov)).items(): T[int(k)] = [v[0], v[1]]
# short words glued to the next one share a start: split the pair (or trio) by length so each one is seen in order
i = 0
while i < len(T) - 1:
    j = i
    while j + 1 < len(T) and T[j + 1][0] - T[i][0] < 0.06 * (j + 1 - i): j += 1
    if j > i:
        t0 = T[i][0]; t1 = max(T[j][1], t0 + 0.08 * (j - i + 1)); t1 = min(t1, T[j + 1][0]) if j + 1 < len(T) else t1; L = [len(b[k]) + 1.5 for k in range(i, j + 1)]; c = t0
        for k, l in zip(range(i, j + 1), L): e = c + (t1 - t0) * l / sum(L); T[k] = [c, e]; c = e
    i = j + 1
R = [[round(t[0], 2), round(max(t[1], t[0] + 0.06), 2), s, 1] for t, s in zip(T, S)]
json.dump(R, open(f'{d}/assets/words.json', 'w'), ensure_ascii=False)
for x in (bad if len(sys.argv) > 3 else []): print(*x)
print(len(R), 'words, sorted:', all(R[i][0] < R[i + 1][0] for i in range(len(R) - 1)), 'min step', min(round(R[i + 1][0] - R[i][0], 2) for i in range(len(R) - 1)))
