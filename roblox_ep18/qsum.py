# summarize QA logs per shot: python3 qsum.py out/chk_p1.log
import sys, re, collections
src = open('src/shots.js').read(); shots = [(float(a), b) for a, b in re.findall(r"at\((\d+\.\d+), '([a-z_0-9]+)'", src)]
C = collections.Counter(); first = {}
for l in open(sys.argv[1]):
    if 'pageerror' in l or 'Error' in l: print(l.strip()[:300]); continue
    m = re.search(r'LOG (\S+) t=([\d.]+) ?(.*)', l)
    if not m: continue
    kind, t, rest = m.group(1), float(m.group(2)), m.group(3)
    rest = re.sub(r'ndc=\S+|-?\d+\.\d+|RootRig:\S+', '', rest)[:70]
    n = [b for a, b in shots if a <= t + 1e-6][-1]; k = (n, kind, rest.strip()); C[k] += 1; first.setdefault(k, t)
order = [b for a, b in shots]
for k, v in sorted(C.items(), key=lambda z: (order.index(z[0][0]), first[z[0]])): print(f'{k[0]:12s} {v:4d} {k[1]:18s} {k[2]}  (t={first[k]:.2f})')
