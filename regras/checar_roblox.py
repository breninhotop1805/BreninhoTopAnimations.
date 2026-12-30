"""CHECAGEM OBRIGATORIA dos roteiros de Roblox (Nukzi). Uso:
python3 regras/checar_roblox.py roteiros/roblox/20-nome.txt "frase do vilao" "objeto" "trecho da virada grande"
Se reprovar em qualquer item, NAO entregar. Depois dela vem a nota manual em regras/roblox-formula-5.md."""
import glob, os, re, sys
R = 4.44
p, frase, objeto, virada = sys.argv[1:5]
t = open(p, encoding="utf8").read().strip(); b = t.lower(); w = t.split(); n = len(w); ok = True
def item(nome, bom, valor):
    global ok; ok &= bool(bom); print(("OK      " if bom else "REPROVA ") + nome + ": " + str(valor))
seg = lambda x: len(t[:x].split()) / R
mmss = lambda s: f"{int(s)//60}:{int(s)%60:02d}"
fr = [len(x.split()) for x in re.split(r'[.!?]+["”]?\s', t) if x.strip()]
item("tamanho 645-730", 645 <= n <= 730, f"{n} palavras, {mmss(n/R)}")
ini = [m.start() for m in re.finditer(re.escape(frase.lower()), b)]
item("frase do vilao ate 0:10", ini and seg(ini[0]) <= 10, mmss(seg(ini[0])) if ini else "nao achei")
item("frase do vilao 3+ vezes, a ultima no fim", len(ini) >= 3 and ini[-1] > .7 * len(t), f"{len(ini)}x")
ob = [m.start() for m in re.finditer(re.escape(objeto.lower()), b)]
item("objeto 4+ vezes, no comeco e no fim", len(ob) >= 4 and ob[-1] > .7 * len(t), f"{objeto} {len(ob)}x")
v = b.find(virada.lower()); item("virada grande entre 0:50 e 1:20", v > 0 and 50 <= seg(v) <= 80, mmss(seg(v)) if v > 0 else "nao achei")
nums = r"\b(?:um|dois|tr[eê]s|quatro|cinco|seis|sete|oito|nove|dez|onze|doze|quinze|dezoito|vinte(?: e \w+)?|trinta|zero)\b[^.!?\"]{0,9}[.!?]"
item("contagem visivel 5+", len(re.findall(nums, b)) >= 5, len(re.findall(nums, b)))
item("frase media 4,7 a 7,5", 4.7 <= sum(fr)/len(fr) <= 7.5, round(sum(fr)/len(fr), 1))
item("reticencias ate 2", t.count("...") <= 2, t.count("..."))
item("sem mundo explicado no gancho", not re.match(r"nest[ea]|existe", b), " ".join(w[:6]))
item("falas 25+", t.count('"')//2 >= 25, t.count('"')//2)
cta = re.split(r"(?<=[.!?\"])\s", t)[-3:]; i = b.rfind("se inscreve")
an = re.findall(r"\b(?:anime|goku|saiyajin|naruto|vegeta|luffy|kamehameha|sasuke|pok[eé]mon)\b", b); item("sem anime", not an, an or "limpo")
item("CTA fecha o texto, ate 10 palavras", i > 0 and len(t[i:].split()) <= 10, t[i:] if i > 0 else cta)
g = lambda x: {" ".join(z) for q in [re.findall(r"\w+", x.lower())] for z in zip(*[q[k:] for k in range(6)])}
rep = [(os.path.basename(f), sorted(g(t) & g(open(f, encoding="utf8").read()))[:2]) for f in glob.glob(os.path.dirname(p) + "/*.txt") if os.path.abspath(f) != os.path.abspath(p)]
rep = [r for r in rep if r[1]]; item("nao repete frase de roteiro antigo", not rep, rep or "limpo")
print("\nAPROVADO" if ok else "\nREPROVADO"); sys.exit(not ok)
