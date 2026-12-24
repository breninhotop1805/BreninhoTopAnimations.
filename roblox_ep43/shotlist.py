# all shots: at(t, 'name') + xxxShot('name', t) -> sorted [(t, name)]
import re, glob
def shots(p='src/shots.js'):
    from anchors import build; s = build(); a = [(float(t), n) for t, n in re.findall(r"\bat\((\d+(?:\.\d+)?), '([a-z_0-9]+)'", s)] + [(float(t), n) for n, t in re.findall(r"Shot\('([a-z_0-9]+)', (\d+(?:\.\d+)?)", s)]
    return sorted(a)
if __name__ == '__main__':
    import os; END = float(os.environ.get('END', '974.95')); F = float(os.environ.get('FROM', '0')); T = float(os.environ.get('TO', '9999')); a = shots() + [(END, '')]
    print(','.join(f"{min(a[i+1][0]-0.034, a[i][0]+(a[i+1][0]-a[i][0])*float(f)):.2f}" for i in range(len(a)-1) if F <= a[i][0] <= T for f in os.environ.get('FR', '0.55').split()))
