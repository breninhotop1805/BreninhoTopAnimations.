import sys, os; from PIL import Image
d = sys.argv[1]; W = int(sys.argv[2]) if len(sys.argv) > 2 else 400; n = int(sys.argv[3]) if len(sys.argv) > 3 else 5
fs = sorted(f for f in os.listdir(d) if f.endswith('.jpg'))
for p in range(0, len(fs), n):
    L = [Image.open(f'{d}/{f}') for f in fs[p:p + n]]; h = W * 16 // 9; S = Image.new('RGB', (W * len(L), h)); [S.paste(i.resize((W, h), Image.LANCZOS), (k * W, 0)) for k, i in enumerate(L)]; S.save(f'{d}_{p // n}.jpg', quality=88); print(f'{d}_{p // n}.jpg', fs[p:p + n][0], fs[p:p + n][-1])
