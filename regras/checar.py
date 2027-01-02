"""Confere tamanho, gancho, CTA e repetição de um roteiro de Minecraft.
Uso: python3 regras/checar.py roteiros/minecraft/9-nome.txt"""
import glob, os, re, sys

RITMO = 2.94
# CTA curto desde 30/dez/2026 (os prints mostraram queda com o CTA nos primeiros 12s).
CTA = "Se inscreve, ou o creeper explode!"  # versão de 2s (02/jan/2027, análise do YT Studio)
DESCANSO = {
    "vila/villager/raid": r"\bvilas?\b|villagers?|aldeã\w*|aldeõ\w*|\braids?\b|saqueador\w*|pillagers?",
    "cavalo/cavaleiro": r"cavalos?\b|cavaleiros?",
    "zumbi": r"zumbis?\b",
    "esqueleto": r"esqueletos?\b",
    "raio/tempestade": r"\braios?\b|tempestades?",
}
BORDOES = ["ou seja", "só que", "se liga", "meus amigos", "bem pessoal", "pois é", "sabe por quê",
           "agora pensa", "do nada", "e olha", "na minha teoria", "já que", "porém", "mas e aí",
           "na verdade", "invadir sua casa", "mas antes de"]

def numero(p):
    m = re.match(r"\d+", os.path.basename(p))
    return int(m.group()) if m else 0

def tem(b, t):
    return len(re.findall(r"\b" + re.escape(b) + r"\b", t))

def trechos(t):
    w = re.findall(r"\w+", t.replace(CTA.lower(), " "))
    return {" ".join(w[i:i + 5]) for i in range(len(w) - 4)}

alvo = sys.argv[1]
texto = open(alvo, encoding="utf8").read().strip()
baixo, palavras = texto.lower(), texto.split()
n = len(palavras)
antes = sorted((f for f in glob.glob(os.path.join(os.path.dirname(alvo) or ".", "*.txt"))
                if numero(f) < numero(alvo)), key=numero)
alertas = []

print(f"{os.path.basename(alvo)}: {n} palavras, {n / RITMO:.0f}s")
if not 150 <= n <= 205:
    alertas.append(f"tamanho fora do padrão de 150 a 205 palavras com o CTA, 50s a 1:10 ({n})")
gancho = len(re.split(r"(?<=[.!?])\s+", texto)[0].split())
if gancho > 14:
    alertas.append(f"gancho com {gancho} palavras (máximo 14)")
if texto.count(CTA) != 1:
    alertas.append("o CTA fixo não está exato (ou não aparece uma única vez)")
else:
    inicio = len(texto[:texto.index(CTA)].split())
    print(f"CTA aos {inicio / RITMO:.0f}s ({inicio / n:.0%} do texto)")
    if not .68 <= inicio / n <= .88:
        alertas.append("o CTA tem que cair entre 68% e 88% do texto, logo antes da revelação")
for nome, r in DESCANSO.items():
    c = len(re.findall(r, baixo))
    if c:
        alertas.append(f"tema em descanso: {nome} ({c}x)")
ultimo = open(antes[-1], encoding="utf8").read().lower() if antes else ""
for b in BORDOES:
    if tem(b, baixo) > 1:
        alertas.append(f'"{b}" repetido {tem(b, baixo)}x no roteiro')
    if tem(b, baixo) and tem(b, ultimo):
        alertas.append(f'"{b}" também está no roteiro anterior')
for f in antes[-6:]:
    iguais = trechos(baixo) & trechos(open(f, encoding="utf8").read().lower())
    if iguais:
        alertas.append(f"{len(iguais)} trecho(s) de 5 palavras iguais a {os.path.basename(f)}: {sorted(iguais)[0]}")
print("\n".join("ALERTA: " + a for a in alertas) or "OK, sem alertas")
sys.exit(bool(alertas))
