import json, html, collections
poses=json.load(open("poses_plano.json")); W=json.load(open("palavras.json"))
NOME=dict(PEN="Pensando",DED="Dedo pra cima",APR="Apresentando",EXP="Explicando",GAN="Gancho",CIN="Cintura",BRA="Braços cruzados",CAB="Mão na cabeça",ACE="Acenando",NEU="Neutro",D2="Dedo + quadril",G2="Gancho + mão aberta",OCU="Ajeitando óculos")
# (ini, fim, clipe, descricao, extra-efeitos)
SC=[
(0.00,3.90,"A","Rua do bairro ao amanhecer, casas com número dourado brilhando sobre cada porta.","Abertura: tela branca some em 0,3 s + tremor + som XP. Take 1 desce de cima (1 s)."),
(3.90,7.98,"B","Porta de uma casa, câmera se aproximando do número dourado. O número troca de 4 para 5 (animação minha em cima do seu clipe).","Ding dourado quando vira 5 (~6,0 s). FLASH em 7,82 s + troca de música."),
(7.98,12.68,"B","Mesmo clipe da porta, mais fechado: macro do número dourado brilhando, sem trocar.","Entra com a música nova do flash."),
(12.68,17.26,"C","Casa do vizinho: gato sentado com pose orgulhosa debaixo do número dourado.","Entrada em pop."),
(17.26,21.10,"D","Portão de escola: crianças entrando em fila, gente de todo tipo passando.","Corte seco + clique."),
(21.10,27.20,"E","Prédio imponente da prefeitura, placa dourada na fachada (eu escrevo 'MUITOS' em cima).","Glitch curto em 'muitos' (26,24 s). Zoom lento no take."),
(27.20,33.34,"F","Família de quatro tomando café da manhã, luz quente, sem mostrar rostos (de costas ou de lado).","Entrada deslizando pra direita (whoosh). Soco de zoom no Foxy em 'Quatro' (33,34 s)."),
(33.34,37.04,"B","Porta com o número dourado '4' calmo (recorte do mesmo clipe da porta).","Corte + clique."),
(37.04,44.04,"G","Mãe pálida olhando pra cima, pra porta, em silêncio, expressão de quem entendeu algo.","Corte + clique."),
(44.04,49.76,"H","Banheiro: copo com quatro escovas e uma escova azul, pequena e molhada a mais.","Corte + clique."),
(49.76,54.20,"I","Close de desenho infantil de giz de cera: uma família com cinco bonecos.","Pop."),
(54.20,57.52,"J","Sala de aula: professora se abaixando perto de uma menina de 5 anos com o desenho.","APROXIMAÇÃO 1 (3,3 s): o take sobe e sai. Volta com corte seco + clique em 'o Tomás'."),
(57.52,59.56,"J","Close da menina respondendo baixinho (recorte do mesmo clipe).","Pose, take e legenda trocam juntos no corte."),
(59.56,64.76,"K","Quarto de hóspedes: cama perfeitamente arrumada, com a marca de um corpo deitado no lençol.","Fundo de parkour muda (mais escuro)."),
(64.76,67.16,"K","Close do travesseiro, com um leve vapor de calor.","Corte + clique."),
(67.16,72.10,"L","Mesa de jantar posta com cinco pratos.","Pop."),
(72.10,77.88,"M","Mãe tirando um prato da mesa rápido; pai de cabeça baixa olhando pro chão.","Corte + clique."),
(77.88,81.16,"N","Corredor de casa, porta de armário fechada, mão da mãe barrando a maçaneta.","Corte + clique."),
(81.16,86.14,"O","Foto de família sendo cortada com tesoura, com um pedaço faltando.","Entrada deslizando pra esquerda."),
(86.14,93.94,"P","Bolo de aniversário com vela acesa; dois adultos em silêncio olhando a chama (só as mãos e a vela em foco).","Corte + clique."),
(93.94,100.84,"Q","Corredor escuro à noite, criança esperando a casa dormir e abrindo a porta do armário.","WHIP de tela inteira em 96,46 + troca de música (Celeste)."),
(100.84,107.82,"R","Caixinha azul aberta: pulseira de hospital, manta minúscula e um papel dobrado.","Riser sobe até 107,8 s."),
(107.82,112.58,"R","Close do papel: 'Tomás' escrito à mão e embaixo '14 de março' (eu escrevo o texto em cima do clipe).","Pop. Soco de zoom no Foxy em 'Tomás'."),
(112.58,117.90,"S","Corredor: a luz acende, mãe na porta chorando, de frente.","Corte seco + clique."),
(117.90,121.40,"T","Berçário de hospital: dois bebês lado a lado.","Corte + clique."),
(121.40,128.04,"U","Corredor de hospital: médico falando, pais cabisbaixos, tudo meio desfocado.","APROXIMAÇÃO 2 (125,20 a 128,04) com volta rápida de 0,26 s."),
(128.04,135.80,"V","A casa por fora ao longo de estações do ano (efeito de tempo passando); o número dourado vai apagando de 5 pra 4 (animação minha).","Corte + clique."),
(135.80,140.18,"B","Porta de novo; o número volta a brilhar como 5 (animação minha).","Ding dourado."),
(140.18,145.54,"W","Cozinha: mãe pega o quinto prato e enche de comida.","WHIP de tela inteira em 140,18 + troca de música (Fallen Down)."),
(145.54,149.32,"X","Pai sentado à mesa olhando pra cadeira vazia.","Corte + clique."),
(149.32,155.74,"Y","Cadeira vazia com um prato fumegando na frente.","APROXIMAÇÃO 3 (149,76 a 153,76), volta com corte seco + som de dano em 'Tomás, o jantar tá pronto'."),
(155.74,159.20,"B","Fora de casa à noite: o número dourado brilha mais forte.","Zoom lento da tela toda (1,00 a 1,06)."),
(159.20,166.43,"A","Rua inteira, todas as casas com número; câmera se aproxima da nossa porta com o 5 aceso. Fade pra preto.","Fade out final 0,4 s."),
]
CLIPES=collections.OrderedDict()
for a,b,c,d,e in SC:
    CLIPES.setdefault(c,[]).append((a,b,d))
def sec(t): m=int(t//60); return f"{m}:{t%60:04.1f}".replace(".",",")
def texto(a,b): return " ".join(x["w"] for x in W if x["s"] is not None and a-0.05<=x["s"]<b-0.05)
cards=[]
for a,b,c,d,e in SC:
    chips="".join(f'<span class="pose">{NOME[p]}</span>' for t,p,n in poses if a-0.05<=t<b-0.05) or '<span class="pose cont">continua a pose anterior</span>'
    cards.append(f'''<article class="cena"><header><b class="tempo">{sec(a)} – {sec(b)}</b><span class="clipe">Clipe {c}</span></header>
<p class="fala">“{html.escape(texto(a,b))}”</p><p class="take"><strong>Take:</strong> {html.escape(d)}</p><p class="fx">{html.escape(e)}</p><div class="poses">{chips}</div></article>''')
req=[]
for c,v in CLIPES.items():
    mx=max(b-a for a,b,_ in v); usos="; ".join(f"{sec(a)}–{sec(b)}" for a,b,_ in v)
    req.append(f'<li><span class="clipe">Clipe {c}</span> <b>{html.escape(v[0][2])}</b><span class="meta">Duração mínima: {mx+1:.0f} s &middot; usado em {usos}</span></li>')
cnt=collections.Counter(p for _,p,_ in poses)
cont="".join(f'<li><b>{NOME[k]}</b><span>{v}x</span></li>' for k,v in sorted(cnt.items(),key=lambda kv:-kv[1]))
tmpl=open("storyboard_template.html").read()
out=tmpl.replace("{{CENAS}}","\n".join(cards)).replace("{{CLIPES}}","\n".join(req)).replace("{{POSES}}",cont).replace("{{NCLIPES}}",str(len(CLIPES))).replace("{{NPOSES}}",str(len(poses)))
open("/tmp/claude-0/-home-user-BreninhoTopAnimations-/160acac5-b307-5059-8cfe-e8b2ecad7162/scratchpad/s3/art/storyboard.html","w").write(out)
print(len(CLIPES),"clipes;",len(poses),"trocas de pose")
