# src/parts/4*.js use at(@word[+-off], 'nome', ...): each @word is searched FORWARD in the narration from the previous one -> cut 0.04 s before it.  '@@word' = same start point again (does not consume)
import re, json, glob, unicodedata, sys
def nz(s): return re.sub(r'[^a-z0-9]', '', unicodedata.normalize('NFD', s.lower()).encode('ascii', 'ignore').decode())
W = [(w[0], nz(w[2])) for w in json.load(open('assets/words.json'))]; pos = -1
def r(m):
    global pos
    k = nz(m[1]); off = float(m[2] or 0)
    for i in range(pos + 1, len(W)):
        if W[i][1] == k: pos = i; return f"at({max(0, round(W[i][0] - 0.04 + off, 2)) if i or off else 0.0}, "
    sys.exit(f'anchor not found: {m[1]} after word {pos}')
def build(): return ''.join(re.sub(r'\bat\(@([^\s,+-]+)([+-][\d.]+)?, ', r, open(f).read()) for f in sorted(glob.glob('src/parts/4*.js')))
if __name__ == '__main__': print(build())
