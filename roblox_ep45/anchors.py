# src/parts/4*.js use at(@word[+-off], 'nome', ...): each @word is searched FORWARD in the narration from the previous one -> cut 0.04 s before it.  '@@word' = same start point again (does not consume)
# @a.b.c = that word sequence. Inside the shot, (at:word) = seconds from the cut to the next time that word is spoken.
import re, json, glob, unicodedata, sys
def nz(s): return re.sub(r'[^a-z0-9]', '', unicodedata.normalize('NFD', s.lower()).encode('ascii', 'ignore').decode())
W = [(w[0], nz(w[2])) for w in json.load(open('assets/words.json'))]
def find(seq, p):
    q = [nz(a) for a in seq.split('.')]
    for i in range(p, len(W) - len(q) + 1):
        if all(W[i + j][1] == q[j] for j in range(len(q))): return i
    sys.exit(f'anchor not found: {seq} after word {p} ({W[p - 1] if p else ""})')
def build():
    pos = -1; out = []
    for f in sorted(glob.glob('src/parts/4*.js')):
        for l in open(f).read().split('\n'):
            m = re.match(r"\s*at\(@([^\s,+-]+)([+-][\d.]+)?, ", l)
            if m:
                pos = i = find(m[1], pos + 1); off = float(m[2] or 0); t = max(0, round(W[i][0] - 0.04 + off, 2)) if i or off else 0.0
                l = l[:m.start()] + f"  at({t}, " + l[m.end():]
                l = re.sub(r'\(at:([^\s()]+)\)', lambda q: f'{W[find(q[1], pos)][0] - t:.2f}', l)
            out.append(l)
    return '\n'.join(out) + '\n'
if __name__ == '__main__': print(build())
