# BreninhoTopAnimations — regras do canal (ler antes de qualquer vídeo novo)

Canal de TikTok de FNAF em português. Cada vídeo é uma animação 3D estilo Minecraft/voxel (three.js renderizado
headless), sincronizada com a narração do usuário. Cada projeto é uma pasta `fnaf_*` (copie a mais recente como base).

## Entrega (sempre)
- 1080×1920, 30fps, cortes rápidos (~1 por segundo), animação fluida.
- **Sem legendas** (ele coloca no CapCut). **Sem música** — só efeitos sonoros.
- **Volume dos efeitos** (ajuste final dele): os sons baixos/médios estão no ponto — manter. Os **brutos e abafantes**
  ficam MAIS BAIXOS: fogo (fireloop), "bling" (chime/bell/ding), jumpscare (scream/boom), passos robóticos (mstep),
  estrondos (thud/boom), estática/glitch. No sfx.py: ganho desses ~40–50% menor que antes; no `mux.sh` o limitador
  dos efeitos fica em 0.32 e depois `volume=0.2` (pedido dele no Iceberg: efeitos BEM baixos, picos ~20 dB abaixo da voz,
  a narração nunca pode ficar abafada/"bugada" pelos efeitos). Vale pra todos os vídeos.
- **Efeitos profissionais, sem poluição**: nada de repetir o mesmo som várias vezes (ex.: "bling"/chime a cada cena).
  Cada som marca um momento específico; variar (whoosh, clique, zumbido, passos, ambiente) e deixar respiros.
  Máx. ~3 chimes/bells por vídeo; passos em sequência com ganho baixo; fogo como ambiente contínuo baixo.
- **Começo do vídeo sempre com efeitos marcantes** (sem exagero): ex. clique de luz, zumbido, whoosh, passos,
  vozes de crianças, chime/heartbeat — o começo é o mais importante.
- Duas versões: `NOME.mp4` (narração + efeitos) e `NOME_SO_NARRACAO.mp4`.
- Sem ícones de like/sino no final. Commit + push no branch da sessão.
- Transcrever a narração (faster-whisper) e cortar as cenas nas palavras-chave.

## Erros que ele já pediu pra corrigir — NUNCA repetir
### Personagens / skins
- Skins nunca podem bugar: corpo alinhado, movimento correto, nada atravessando.
- Partes 3D (orelhas, focinhos, bicos, cabelo, chapéus, moicano, laços, garras, microfone…) sempre em 3D
  **e apagando a versão 2D pintada na skin** (camada hat / topo da cabeça), senão fica "vestígio".
- Ao anexar voxelArt numa cabeça: `extrudePixels` é **centrado** — orelhas precisam ser deslocadas pra cima
  (metade da altura), senão ficam enterradas na cabeça.
- Cabelo 3D **sem exagero** (baixo, rente; nada de tufos altos ou "capacete" quadrado).
- Proporções fiéis: animatrônicos bem maiores que crianças/humanos (Gregory/Cassie ~0.86–0.88,
  animatrônicos ~1.3–1.4; BB e crianças pequenos; Circus Baby grande e "cheinha").
- Objetos na mão: orientação certa (ex.: bola do microfone **em cima**); não colocar objetos que o roteiro
  não pede (ex.: sorvete na mão da Elizabeth) e não inventar cenas com props estranhos (ex.: laço no chão).
- Detalhes de cor importantes (olhos azuis/verdes etc.) precisam estar corretos e visíveis.

### Cenários
- **Nada de imagens/PNG "coladas"** em planos (telões com desenhos, placas de texto em canvas, neon pintado).
  Neon = tubos 3D de verdade (TubeGeometry redondo + brilho), letras em voxel, estrelas/arcos em 3D.
  Telas de fundo = neon/geometria 3D, não imagens de baixa qualidade. Não inventar coisas que não existem
  (ex.: "OUT OF ORDER" num telão).
- Ser fiel às referências que ele manda (layout, cores, elementos marcantes), mas sempre feito por mim em 3D.
- Lembrar que o vídeo é **vertical**: o campo de visão horizontal é estreito — elementos importantes
  perto do centro; testar se o personagem está realmente dentro do quadro.

### Bugs de parede / colisão
- Nenhum personagem atravessando parede, bloco, mesa, escombro ou objeto preto. Conferir a posição
  contra a geometria do cenário (e limpar escombros aleatórios perto de onde os personagens ficam).
- Câmera nunca dentro/atrás de objetos; nada grande tapando o quadro em primeiro plano.
- Personagens importantes perto da câmera e bem iluminados (fill light **depois** de posicionar a câmera).

### Marcações (lupas/círculos) — NÃO USAR
- Ele pediu pra **descartar totalmente** as bolinhas/lupas com ✗ vermelho e ✓ verde. Não usar mais.
  Destacar detalhes com câmera (close, push-in), luz, tint e animação.

### Telas dentro do 3D (fliperama, monitor)
- Tela proporcional (4:3) e **completa**, embutida numa moldura de verdade (não um plano colado no gabinete);
  a câmera termina enquadrando a tela inteira, sem cortar.

### Minigames 2D (pixel art)
- Desenhados por mim, pixel a pixel, em alta qualidade (nunca recortar sprites do jogo de referência).
  Parecidos com o original: cenário, cores, scanlines de CRT, contador etc.

### Logos
- Logo só quando ele pedir, e na fala certa. PNG com fundo removido de forma limpa (sem borrão/caixa),
  com sombra; quando pedido, fundo da cena desfocado (uniform `blur` do post) pra destacar a logo.

### Movimento (o mais importante)
- Toda cena precisa de movimento de verdade: personagem andando/gesticulando/pulando/virando a cabeça +
  câmera se movendo (push-in, órbita, travelling). Nada de cena parada ou "travada". Intro sempre forte e animada.
- Animatrônicos principais **centralizados e de frente** pra câmera (ex.: Mangle no teto simétrica, rosto pra
  câmera — nunca de lado/torta).
- Cuidado com exposição: personagens brancos (Mangle, rostos) estouram fácil com lâmpada/fill/lanterna perto.
- Checar oclusão: câmera não pode ficar atrás de cadeira/mesa/parede no começo do movimento.
- Props apoiados em algo (ex.: bolo em cima de uma mesa, nunca flutuando).

## Lições do Iceberg (vídeo longo) — aplicar sempre
- **Sincronia:** uma cena por ideia falada; cortar no início exato da palavra-chave; nenhuma cena com mais de ~3 s
  sem um novo corte ou ação marcante; a ação principal da cena (soco, olho acendendo, porta batendo) acontece
  **na sílaba** que a descreve. Conferir a sincronia assistindo a prévia com o áudio, não só pelo roteiro.
- **Movimento/atuação:** personagens sempre atuando (andar, gesticular, reagir, virar a cabeça), nunca só "idle";
  câmera sempre se movendo. Evitar poses rígidas de braço esticado.
- **Contact sheet em 3 momentos por cena** (~15%, 50%, 90%), não só 60% — pega flashes cinzas, personagem cortado,
  câmera nas costas do personagem e quadros vazios.
- Bugs vistos: câmera nas costas/nuca do personagem, rosto estourado por luz perto (key/fill fortes), flash em fundo
  preto vira quadro cinza (flash máx ~0.05 em cena escura), fantasmas com opacidade < 0.5 sumiam (alphaTest do
  makeGhost agora 0.02), cenas subaquáticas com a câmera dentro dos blocos (sempre deixar água aberta no quadro).

## Pedido dele depois do Iceberg — REGRAS FIXAS pra todos os próximos vídeos (prompt anotado)
"Nos próximos shorts, deixe tudo impecável. Tudo isso e as coisas passadas. Quero animações fluidas e bonitas."
1. **Cabeça "bugando" no começo da cena:** nada de pose que pula nos primeiros quadros. A cabeça/corpo já começam
   na pose certa no quadro 0 (nada de `lookAtCam`/rotação entrando com rampa curta a partir de L=0; se for virar,
   transição suave de ≥0.4 s). Conferir os 3 primeiros quadros de cada cena.
2. **Tamanhos fixos por categoria — nunca aumentar nem diminuir por cena** (não passar escala extra no `put`):
   todos os animatrônicos com a mesma escala (diferença só se o personagem for canonicamente maior, ex. Baby/Mimic,
   definida uma vez no main.js); todas as crianças com a mesma escala; todos os adultos com a mesma escala.
   Plushies/miniaturas são o único caso de tamanho diferente.
3. **Almas/fantasmas entrando em algo:** nunca "só some". Animar de verdade: a alma voa até o alvo, encolhe/afunila
   pra dentro dele com rastro de partículas e um brilho/flash de luz no alvo (olhos acendendo). E **nada some do nada**
   (`visible=false` seco é proibido): sair de cena com fade, dissolve, encolher, sair do quadro ou corte de câmera.
4. **Andar/correr não pode parar de repente:** ao chegar, a passada desacelera e termina em pose neutra (amplitude
   da caminhada vai a zero junto com a velocidade, com 1–2 passos de desaceleração). Quem anda até o fim da cena
   continua andando. Nenhuma peça ou personagem atravessando outro (checar braços/mãos em `aim`, máscaras, props,
   personagens próximos).
5. **Sincronia impecável** (o erro clássico): cortar e executar a ação exatamente na palavra; cenas curtas; assistir
   a prévia com áudio antes de entregar e corrigir qualquer atraso.
- Somam-se a todas as regras anteriores deste arquivo. Animações fluidas e bonitas acima de tudo.

## Estilo de movimento e câmera — referência: canal @lukskk (vídeos que ele mandou) — SEGUIR SEMPRE
Analisado quadro a quadro (4 fps) nos vídeos de referência:
- **Câmera:** quase sempre na altura dos olhos ou levemente de baixo; personagem grande no quadro (do peito pra cima
  ou corpo inteiro bem perto), nada de planos abertos e vazios. Em toda cena um movimento suave e contínuo:
  push-in lento, leve deriva lateral/órbita curta. Nas palavras-chave, **punch-in rápido** (zoom/aproximação com
  ease-out em ~0.25 s) no rosto ou na ação. Cortes a cada ~1,5–2 s acompanhando a fala.
- **Fundo levemente desfocado** (profundidade de campo) quando é close; personagem nítido e bem iluminado.
- **Atuação dos personagens (fluida, "cartoon"):**
  - Andar de perfil com braços balançando, tronco inclinado pra frente; ao pegar/empurrar algo, braços esticados à
    frente (pose de alcançar) e corpo inclinado.
  - Gestos claros e segurados por um instante: mão no queixo (pensando), apontar, mão no peito, braços pra cima
    (comemorar), ombros encolhidos. Entram com **overshoot** (easing back) e assentam suave — nada linear/robótico.
  - Cabeça sempre viva: inclina, vira pro outro personagem, olha pra câmera na fala dele.
  - Reações exageradas: mandíbula **caindo** de susto (jaw abre com bounce), tremidinha, pulo pra trás.
  - Respiração/idle sutil sempre; ninguém parado como estátua.
- **Elementos de apoio:** balão "?" / "!" que pulam sobre a cabeça em dúvida/surpresa (pop com overshoot);
  personagens de frente pra câmera quando falam/reagem; dois personagens interagindo no mesmo quadro.

## Processo de qualidade
1. Testar modelos (lineup claro, frente e lado) antes das cenas.
2. Contact sheet de todas as cenas (frame a ~60% de cada cena) e corrigir enquadramento/luz/colisão.
3. Só então renderizar o vídeo inteiro; conferir frames do vídeo final antes de entregar.
4. Se ele pedir ajuste rápido que afeta só um trecho, re-renderizar só o trecho e emendar.

## Pedido depois do teste de animação (ANOTADO — reforço máximo)
- **NUNCA personagens/partes atravessando outros personagens.** Isso já foi pedido várias vezes. No teste, Toy Chica e
  Glamrock Freddy acenaram com as mãos atravessando uma na outra — erro inaceitável.
  - Em cena com dois personagens lado a lado, gestos (acenar, apontar, abraçar) usam o **braço de fora**; espaçamento
    mínimo ~1,9 unidades entre centros quando os dois gesticulam.
  - **Checagem automática obrigatória** em todo vídeo: a cada quadro, mãos/cotovelos/cabeça de cada personagem contra o
    corpo (torso+cabeça, sem braços) dos outros e contra as mãos/cotovelos dos outros (distância < 0,28 = erro).
    Logar `LOG ATRAVESSA ...` e só renderizar o vídeo final com **zero** ocorrências; depois conferir visualmente.
- **Iluminação vem do ambiente** (lâmpadas penduradas, spot do palco, luzes coloridas, janelas, telas, fogo): nada de luz
  "de estúdio" presa na câmera nem fill genérico que deixa tudo chapado. Ambiente/hemisfério fraco, sombras reais, cada
  luz com uma fonte visível ou plausível no cenário.

## Decisão final sobre modelos (depois do remake do Springtrap)
- Os modelos "novos" (lab_modelos/, estilo @lukskk, humanos de cabeça cúbica) foram **REPROVADOS**: "ficou feio, preferi as
  antigas de Mine". **Usar SEMPRE os bonecos de Minecraft antigos (skins + skin.js)**. Não propor trocar de modelo de novo.
- O que ele quer agora: **animações dos bonecos de Minecraft MAIS BONITAS e COM EMOÇÃO** (estavam "muito feias e sem
  emoção"). Manter o visual Minecraft; melhorar a atuação: expressões no rosto, poses e gestos fortes com antecipação e
  overshoot, caminhada com peso, reações exageradas, respiração, cabeça viva.

## Kit de atuação dos bonecos de Minecraft (fnaf_volta_mine/src) — usar nos próximos vídeos
- **Rosto (face.js):** expressões trocando a TEXTURA da skin (pálpebras, sobrancelha "inclinada" via pálpebra
  raiva/tristeza, boca abrindo). Nada de geometria nova no rosto → não flutua, não pisca errado, não atravessa.
  Config por personagem em `FACES` (retângulos dos olhos/boca na skin). Humanos piscam rápido (~0,16 s) de vez em
  quando; animatrônicos não piscam. "Cuidado com essa de piscar, NÃO PODE BUGAR."
- **Corpo (act.js):** poses somadas com curvas (arcos X+Z), antecipação só no tronco/cabeça (membros nunca antecipam
  pra dentro do corpo), overshoot + acomodação (`springE`), follow-through da cabeça/tronco, `walkPath` com peso
  e parada suave, `alive` (respiração/peso), gestos: think, point, shrug, cheer, chest, scared, cower, sad, angry,
  laugh, evil, reach, flex, wave(braço de fora), agony, slump, startle (pulo de susto com squash), nod, headShake.
- **Câmera em 2 passadas por quadro (main.js):** a 1ª posiciona a câmera, a 2ª roda a cena de novo pra que todo
  `lookAtCam` use a câmera DESTE quadro → a cabeça não "pula" no começo da cena.
- **Checagem de colisão orientada (act.js `collisionCheck`):** pontos ao longo do braço (centro + 4 cantos) testados
  no espaço local do corpo/cabeça: braço dentro do próprio corpo/cabeça, dentro de outro personagem, braço
  encostando no braço de outro, cabeça dentro de outro. Vídeo final só com ZERO `LOG ATRAVESSA`.
- Fogo: luzes do fogo NA FRENTE do personagem (iluminam o rosto), bloom baixo (0,15) nas cenas de fogo.
- **APROVADO por ele** ("Excelente! Pegou a visão! Movimentos fluidos, câmeras fluidas, expressões sem bugar!"):
  o remake do Springtrap em `fnaf_volta_mine` é o **novo padrão de qualidade e a base pra copiar nos próximos vídeos**
  (face.js + act.js + câmera em 2 passadas + checagem de colisão). Sempre dá pra aprimorar conforme o vídeo.

## Volume dos efeitos — correção no vídeo do Mimic
- Com `volume=0.2` os efeitos ficaram INAUDÍVEIS ("cadê os efeitos sonoros? Nenhum tem! Mas proporcionais"): a narração
  dele vem muito alta/comprimida (média ≈ −7,5 dB) e o barramento ficou ~29 dB abaixo. Padrão agora no `mux.sh`:
  limitador 0.32 e depois **`volume=0.85`** → efeitos com pico ≈ −11 dB e média ≈ −24 dB (≈ 16 dB abaixo da média da
  voz): dá pra ouvir cada efeito sem abafar a narração. Sempre MEDIR (volumedetect) o barramento de efeitos e a voz antes
  de entregar: média dos efeitos 14–18 dB abaixo da média da voz. Os brutos (fogo, estrondo, estática) continuam com
  ganho baixo no sfx.py.

## Props (correção no vídeo do Bonnie azul)
- Objeto que o personagem não segura de verdade com as mãos NÃO entra (a guitarra do Bonnie ficou "voando na barriga").
  Só usar prop se as mãos estiverem posicionadas nele em todos os quadros; senão, tirar — o roteiro manda.

## Cobrança depois do vídeo do Nightmare Foxy (FNAF 4) — vale pra TODOS os próximos
Ele aceitou o vídeo mas apontou de novo erros "que já falamos demais": **focinho bugado, partes atravessando outras partes**
e a **máscara 3D do Michael não satisfatória**. Regras:
- **A checagem automática NÃO cobre tudo**: ela só testa braços/cabeça. Toda peça 3D extra (focinho, mandíbula aberta, dentes,
  gancho, máscara, orelhas, props) precisa ser conferida VISUALMENTE em close e em movimento: nada entrando no peito/pescoço
  quando a mandíbula abre, focinho alinhado ao rosto (sem "degrau" ou buraco preto entre focinho e cabeça), dentes saindo da
  boca e não do meio da cara, gancho/mão sem entrar no corpo. Fazer contact sheet de CLOSES de cada modelo (frente, 3/4,
  perfil, boca aberta/fechada) ANTES das cenas e mandar pra ele se tiver peça nova.
- Mandíbula aberta: a parte de baixo nunca pode atravessar o torso — limitar o ângulo e/ou recuar a mandíbula; conferir de perfil.
- Peça que passa por cima da cabeça (máscara, capacete): modelar com qualidade (formato fiel, olhos/focinho/orelhas bem
  feitos, encaixe justo na cabeça, sem ficar "caixa grande"); as mãos seguram pelas laterais sem atravessar a peça nem a cabeça.
- Pelúcia/versão mini de personagem que tem modelo 3D: usar o modelo 3D completo (focinho, orelhas, gancho…), nunca só a skin.
- Exposição: lanterna/spot perto de rosto claro estoura — intensidade baixa e conferir em cada close.
- (vídeo do compartimento do Freddy) Rosto dos Funtimes ABERTO (placas do rosto + olhos 3D redondos atrás) foi REPROVADO:
  "que nojo, olhos redondos, os olhos 2D abriram junto". Não abrir rostos/placas faciais; se uma peça aberta tiver risco de
  ficar estranha, não usar. Peito/barriga abrindo com o design da própria skin foi aprovado ("o Freddy ficou bom").
- (vídeo do Rockstar Freddy) Microfone saiu MINÚSCULO (parte do cabo ficava dentro do braço) e só foi notado no render.
  Props na mão: tamanho comparado com a referência (bola do microfone ≈ do tamanho do punho), segurado NA FRENTE do punho
  (offset pra frente, nunca saindo de dentro do braço), e conferido num close ANTES do render. HUD/contador nunca em cima
  do rosto do personagem (canto superior).

## REPROVAÇÃO FORTE — vídeo do Rockstar Freddy (UCN): "um dos piores vídeos"
O que ele apontou: vídeo feio e repetitivo, sem vida, sem criatividade; quase tudo no MESMO escritório com o MESMO ângulo
(câmera atrás da mesa olhando o Rockstar); animações sem vida/bugadas (Rockstar parado só respirando, mesmo aceno repetido);
almas SOBREPOSTAS; microfone parecendo VOAR (afastado do punho); olhos vermelhos = retângulos chapados (feio);
pelúcias/brinquedos do cenário malfeitos (blocos toscos). Causa real: pressa — foquei em consertar bug e esqueci direção.
REGRAS a partir daqui:
- **Storyboard antes de tudo**: lista de cenas com cenário + ângulo + ação de cada uma; no máximo ~3 cenas seguidas no mesmo
  cenário/ângulo; trocar de lugar (cenários diferentes, flashback, close extremo, plano de cima, travelling) e de lente.
  Mandar o storyboard em imagens (1 quadro por cena) pra ele aprovar ANTES do render.
- **Cada personagem atua em toda cena** (andar, gesto forte com overshoot, cabeça viva, reação) — nunca só `alive`.
  Não repetir o mesmo gesto (ex.: wave) mais de 1–2 vezes no vídeo.
- **Prop na mão = segurado de verdade**: cabo atravessando o punho fechado (encaixe no handR), nunca flutuando à frente.
- **Olhos brilhando**: pupila acesa pequena/glow suave sobre o pixel do olho — nunca retângulo de cor chapada cobrindo o olho.
- **Vários personagens/almas no quadro**: espaçados na tela (sem sobreposição visual), entrando um de cada vez.
- **Objetos de cenário em close** (pelúcias, brinquedos): modelar com cuidado (personagem reconhecível) ou deixar fora do close.

## Segunda reprovação do Rockstar (remake) — "só um pouco melhor, aceitável"
O que ele apontou no remake: **cenas sem sentido** (imagem não ilustra a frase), **porta do cofre bugada**, **alma do Golden
Freddy feia**, **começo do vídeo mostrando o teto** (a lâmpada). Regras:
- **Cada cena ilustra literalmente a frase falada.** Antes de animar, escrever ao lado de cada trecho da transcrição "o que o
  espectador vê e por quê". Se não dá pra justificar em uma linha, a cena muda. Nada de cena "de enfeite".
- **O primeiro quadro é o personagem principal**, grande, de frente e bem iluminado, já em ação. Nunca teto, lâmpada,
  chão ou cenário vazio no começo.
- **Peças mecânicas animadas (portas, cofres, gavetas):** pivô no lugar certo (dobradiça), sem atravessar a parede ou o
  batente. Conferir abrindo em close e de lado antes do render.
- **Almas/fantasmas de personagens conhecidos (Golden Freddy):** modelo completo e reconhecível, com transparência
  bonita, sem as partes internas aparecendo nem cores lavadas. Fazer um close de teste e só usar se ficar bonito.
- Assistir ao vídeo final inteiro com áudio, como espectador, perguntando em cada corte "isso faz sentido com a fala?".
- (Rockstar v3) Pedidos dele: **NADA de cofre** (porta redonda bugava) — moedas caídas/montanhas de moedas podem; **nunca mais
  "olho vermelho"** pra indicar algo sombrio — usar luz (lâmpada falhando, ele aparecendo mais perto no escuro, luz fria de tela).
  Almas de animatrônico (Golden Freddy) = modelo SÓLIDO (buildGolden em rockstar.js) aparecendo com flicker/fade, nunca fantasma
  transparente aditivo (fica feio).
- Contact sheet em cena escura engana (fundo escuro parece "cabeça cortada"): conferir frames duvidosos em escala 0.4.
- Tela/monitor numa mesa = com pé/base apoiado na mesa; nunca flutuando na frente do personagem.

## APROVADO COM FESTA — Rockstar v3 ("VOCÊ APRENDEU! QUE EVOLUÇÃO! GUARDE BEM ISSO!")
O remake v3 do Rockstar (fnaf_rockstar) é o NOVO PADRÃO de direção. O que fez dar certo — repetir sempre:
- **Cada cena ilustra literalmente a frase** (tabela fala → cena antes de codar): "pede" = mão estendida; "5 moedas" = moedas
  caindo + contador; "muita gente acha piada" = crianças rindo e apontando; "esconde" = mão cobrindo; "Fazbear Entertainment" =
  letreiro 3D acendendo; "nível" = montanha de moedas subindo; "transformou" = a peça se montando no corpo; "ligou os pontos" =
  moedas conectadas por linhas formando a estrela do personagem.
- **Primeiro quadro = personagem principal em ação**, grande e iluminado. Final com gesto pra câmera (apontar/acenar).
- **Sombrio sem efeitos baratos**: luz falhando + personagem aparece mais perto no escuro + luz fria de tela.
- **Variedade de cenários** (palco, escritório, salão da empresa, pesadelo, vazio simbólico, fogo) e ângulos; callback visual no fim.
- Animatrônico "alma" sólido com flicker/fade; partículas/fluxo de luz pra mostrar possessão; ninguém sumindo seco.
- Storyboard em imagens enviado antes; render; corrigir colisões só nos trechos; checar quadros do vídeo final.

# ======================= CANAL ROBLOX (novo rumo — canal de 1 milhão) =======================
A aba agora tem DOIS canais: **FNAF/Minecraft** (tudo acima) e **ROBLOX** (esta seção). Projetos Roblox ficam em `roblox_*`
(base: `roblox_base/` — copiar como ponto de partida). As regras de FNAF (sincronia, movimento, colisão, nada sumindo seco,
cena literal à fala, storyboard antes, conferir quadros finais, efeitos sem poluição, commit+push) valem aqui também — e mais.

## Referências (8 vídeos que ele mandou: "NÃO CONFIE NOS SEUS HERÓIS", "NÃO VEJA O SEGREDO DELA", "MINHA CRUSH É PRESIDENTE"…)
Inspiração MÁXIMA — ficar ainda mais parecido com elas do que os vídeos de FNAF ficaram das referências deles.
- **Histórias** narradas em 1ª pessoa (~2:15–2:35 min), cortes a cada **~1,6 s** (85–95 cortes), CADA corte ilustra literalmente
  a palavra/ideia falada (relógio em "segundos", calendário "DIA 3", TV de jornal em "jornal", lousa "SEMANA 2", placa "LEI 7").
- **Visual**: bonecos Roblox R6 de plástico macio (cantos arredondados, leve textura granulada), cabeça clássica cilíndrica
  arredondada, **rosto = decal 2D** com expressões fortes (sobrancelhas, olhos arregalados, boca "o", sorriso com dentes,
  lágrimas, rubor), cabelos/chapéus/acessórios em 3D. Render "Blender": sol quente com sombra suave, AO de contato,
  hemisfério claro, cores saturadas, leve profundidade de campo e bloom suave.
- **Cenários** coloridos e cheios (ruas com casas coloridas e calçada de pedra, escola, refeitório, quarto, palácio,
  prisão, aeroporto, ilha), tudo em 3D próprio. Textos de cenário (placas, lousa, TV, calendário) PODEM existir aqui como
  objetos do mundo desenhados por mim (não PNG colado de fora).
- **Câmera**: altura dos olhos, personagem grande e centralizado (corpo inteiro ou da cintura pra cima), push-in lento, às vezes
  travelling/lateral; atuação contínua (andar, gesticular, pular, abraçar), efeitos 3D (corações flutuando, faíscas, poderes).
- **Legendas**: UMA palavra por vez, centralizada a ~69% da altura, branca com contorno preto grosso + sombra; palavras-chave
  em VERMELHO [REVOGADO depois do EP02: agora TODAS as palavras BRANCAS]. Pedido dele: fonte **KOMIKAX** (`roblox_base/assets/komikax.ttf`), **SEM desfoque**, animação de **APROXIMAR** (a palavra cresce de longe até o tamanho final) com **curva elástica profissional** (elástico PEQUENO ~6%, duração ~0,32 s — 0,2 s ficou rápido demais, 0,5 s lento —, começa em 45% do tamanho; borda preta GROSSA = 30% do tamanho da fonte — "não pode parecer CapCut"), com ORIGEM NA BASE da palavra (cresce de baixo pra cima) e um desfoque PEQUENO e profissional (máx ~2 px em 1080, some em 0,1 s) — NÃO é "pop" — (antes: leve
  desfoque** que some quando a palavra assenta; sincronia 100% com a voz (timestamps palavra a palavra do faster-whisper,
  corrigidos à mão se precisar). Voz agora é de IA.

## Protagonista (ele mesmo) — `protagonist()` em roblox_base/src/rbx.js
Cabeça branca com rosto sorridente, **cartola azul com faixa vermelha**, tronco vermelho, braços brancos, pernas pretas.
Ajuste pedido por ele: cartola **mais baixa e encaixada** (a cabeça entra na copa), **copa mais curta**, **menos testa**
(olhos/boca um pouco mais baixos no decal). Vários outros personagens Roblox serão necessários em cada vídeo
(cabelos, roupas, tons de pele variados) — sempre no mesmo padrão de qualidade.

## Pipeline Roblox (roblox_base)
- `rbx.js`: classe `Rbx` (R6: quadril/tronco/pescoço/cabeça/braços/pernas com pivôs), `drawFace` (decal com eyes/mouth/brow/
  talk/blink/tears/blush), `topHat`, `plastic()`.
- `act.js`: gestos com antecipação/overshoot (wave, point, think, shrug, cheer, chest, scared, facepalm, angry, sad, reach,
  hips), `walkPath` com parada suave, `alive`, `talk` (boca falando), `startle` (pulo de susto com squash).
- `subs.js`: legendas KOMIKAX palavra a palavra (pop elástico + blur), TODAS BRANCAS (sem vermelho — regra nova).
- `main.js`: câmera em 2 passadas, pós: GTAO + Bokeh (foco no personagem) + bloom + grade (saturação/vinheta) + legendas.
- Render pesado (AO + DOF em 1080×1920): ~3–5 s/quadro → renderizar em 4 partes em paralelo; testar com stills antes.
- **Skins v1 REPROVADAS** ("MUITO FEIAS": blocos lisos, cabelo = touca simples). Padrão agora = `roblox_base/src/chars.js`
  (`dressed()`, `hero()`, `CAST2`): mãos em C, roupas com textura desenhada em cada face (listras, xadrez, camuflado, jaqueta
  aberta + camiseta, terno com lapela/gravata, moletom com bolso/cordão/degradê, blusa, shorts/jeans com costura), tênis 3D com
  sola, **cabelo = touca no formato da cabeça cortada na linha do cabelo (nunca cobrir olhos) + dezenas de mechas 3D curvas e
  afiladas com textura de fios** (mechas sobre a touca até a franja recortada + mechas longas/espetadas/coque conforme o estilo).
  Referências de cabelo/skin que ele mandou: liso longo com mechas claras, ondulado loiro, liso preto, "Pal hair", espetado,
  bagunçado preto, Bacon, Acorn (coque ruivo), menina com space buns, menino com moletom degradê e topete.
  Variar MUITO entre personagens (cor de pele, cabelo, roupa, estampa), sempre nesse nível.
- **NUNCA personagem sobreposto a personagem ou objeto** (nem em lineup/teste): espaçar, um por vez no quadro de apresentação,
  e checar colisão nas cenas.
- **Sincronia (Roblox)**: `roblox_base/transcribe.py <audio> [saida.json]` usa **faster-whisper large-v3-turbo** (ele liberou
  baixar o que precisar; baixa sozinho do HF se o container for novo, ~1,6 GB) + **ajuste do início de cada palavra no ataque
  real do som** (envelope RMS, janela −120/+80 ms). Testado na narração do Foxy: 24 s pra 60 s de áudio e acertou palavras que
  o 'small' errava ("encolhe", "invadir"). Legenda e corte de cena usam esses tempos; conferir o vídeo com áudio no fim.

## Regras dele pra TODO vídeo Roblox (EP01 "relógio da mãe")
1. Estudar as referências; movimento fluido seguindo o personagem/foco; sem bugs.
2. Cenas com sentido pro contexto, profissionais, sincronizadas com a fala.
3. Bastante movimento e cenários diferentes, nada repetitivo (prender o espectador).
4. **Cortar os silêncios da narração** (`roblox_ep01/cut_silence.py`: pausas ≥0,16 s viram 0,09 s, fades de 8 ms).
5. Qualidade máxima: nada atravessando nada, personagem nunca sobre outro nem dentro de objeto, skins bonitas.
6. Expressões coerentes, estilo Roblox, fluidas.
7. **Sempre a música dele** (`roblox_base/assets/music/temporex_numbers.wav`) **abaixo da voz**, mas audível.
8. **Voz 3× mais alta sem estourar**: `highpass=f=70,acompressor=threshold=-26dB:ratio=3.5:attack=4:release=100:makeup=2,
   loudnorm=I=-14:TP=-1.2:LRA=7,alimiter=limit=0.87` → média ≈ −13,6 dB. Música com `volume=-14dB` (média ≈ −29 dB, ~15 dB
   abaixo da voz), fade-in 0,3 s e fade-out 2,5 s no fim; voz mono → `pan=stereo|c0=c0|c1=c0` antes do amix (normalize=0).
- Lições de enquadramento (vertical!): dois personagens lado a lado precisam de ~4,2–4,8 de distância entre centros (braços R6
  ocupam ±2) e câmera a ~8–10 de distância; braço R6 é reto (alcance fixo 2) → posicionar o personagem pra que a mão chegue no
  alvo; câmera sempre do lado pra onde o rosto aponta; nada de luz só por trás (rosto vira silhueta); sprites (corações, "!")
  ficam fora do GTAO (senão aparece um quadrado escuro).
- **Render rápido (Roblox, CPU/swiftshader):** GTAO em meia resolução + 6 amostras, render interno a 0,8 (`RS=0.8`, 864×1536)
  e upscale lanczos pra 1080×1920 no ffmpeg (igual a olho nu); no máximo 2 processos em paralelo (4 ficava MAIS lento).
  ~1,3 s/quadro → ~70 min pra 2 min de vídeo. Ele reclamou de 3 h ("os de FNAF eram 30 min") — medir s/quadro ANTES de renderizar.

## ANÁLISE PROFUNDA DAS REFERÊNCIAS ROBLOX (16 vídeos, quadro a quadro) — PADRÃO PROS PRÓXIMOS (pedido: "fidelidade máxima")
Ele cobrou: "não está parecido com as referências; nem todos têm corpo quadrado R6 — a maioria é o PADRÃO do Roblox".
- **Rig = R15 em TODOS** (inclusive os "quadradões"): ombro, COTOVELO, pulso, quadril, JOELHO, tornozelo. Sentados dobram o
  joelho (perna de baixo vertical), braços dobram no cotovelo (mão no queixo, mão na cintura, segurar objeto na frente do peito).
  Mãos = bloco "C" com polegar (pega objetos de verdade). Pés com tênis/sapato separados.
- **Dois tipos de corpo** (mesma altura base, tamanhos fixos por categoria):
  1. *Blocky* (o protagonista deles e o MEU): peças quadradas com chanfro leve; ombros largos.
  2. *Padrão Roblox 2.0 / "Woman"* (a MAIORIA): tronco levemente afunilado (ombro > cintura), braços/pernas mais finos e
     arredondados, cabeça clássica. Crianças = mesmo corpo em escala menor; adultos/velhos maiores.
- **Rostos**: decal 2D clássico (sorriso, "o", sobrancelha brava, lágrima azul, rubor) + rostos ANIME pras meninas (olhos grandes
  coloridos com brilho, cílios, boca pequena) + rostos detalhados de vilão (rugas/dentes). Óculos 3D grossos.
- **Cabelos**: malhas 3D GROSSAS e lisas, em blocos/mechas largas (não fios finos): rabo de cavalo com elástico, maria-chiquinha
  com laço, franja reta, espetado de anime, liso longo até a cintura, careca/grisalho com entradas, coque. Chapéus: ushanka, boné,
  coroa, capacete de bombeiro, chef. Proporção: cabelo encaixa na cabeça, volume moderado.
- **Roupas**: texturas "Classic shirt/pants" (moletom com bolso, camisa xadrez, listras, terno, pijama estampado de estrelas,
  uniforme de futebol com número, macacão) + peças 3D às vezes (saia, colete, capa).
- **Variedade**: cada personagem diferente (pele clara/morena/negra, cabelo, roupa); figurantes também.
- **Cenários**: MUITO detalhados, cheios e coerentes (quarto com cama/abajur/quadros/tapete/cortina; sala com poltrona estampada,
  relógio, estante; bunker com prateleiras de latas, placas "REGRAS", porta blindada com volante, faixas de alerta; rua com casas
  de 2 andares com sacada, calçada de pedra, postes, árvores low-poly arredondadas; cidade noturna com prédios iluminados; estádio
  com torcida; sala de aula com carteiras). Cores saturadas, luz quente de lâmpadas, DOF forte, bloom.
- **Elementos gráficos 3D**: relógios de parede, placas/painéis LED com texto, balão de pensamento, "Z z z" de sono, "?" "!",
  círculo destacando objeto, corações. Legenda branca com borda (TODAS brancas, nenhuma vermelha — regra dele depois do EP02).
- **Movimento**: caminhada natural com joelho e cotovelo; gestos com antebraço; sentar dobrando o joelho; abraços com braços
  dobrados (sem atravessar); câmera perto, altura dos olhos, close de rosto nas reações.
- Protagonista dele: cartola AINDA MENOR (pedido depois do EP01).
- **CORREÇÃO (ele brigou: "as meninas NÃO são assim, nem a maioria dos meninos")**: o corpo da MAIORIA é o **R15 fino
  ("Woman/Man")**: tronco mais ou menos da largura da cabeça (uma peça só, levemente afunilada), **braços e pernas FINOS e
  CILÍNDRICOS** (cápsulas, raio ~0,22–0,27), mãos C pequenas, sapatos pequenos; cotovelo e joelho. Quadradão (blocky) SÓ pro
  protagonista. `body: 'slim'` em roblox_base/src/chars.js. Cabelo = malha esculpida lisa e brilhante com mechas pontudas
  (franja com pontas, volume), NÃO blocos grossos e NÃO fios texturizados. Estudar os closes em resolução cheia, nunca só miniaturas.
- **Render e disco:** o disco encheu durante a render do EP01 e a 2ª metade saiu ESCURA (sombra/iluminação quebrada no Chromium),
  sem nenhum erro no log. Antes de renderizar: `df -h` (≥10 GB livres) e não rodar testes pesados em paralelo; depois: medir o
  brilho de quadros do vídeo final contra stills dos mesmos tempos antes de entregar.

## PADRÃO PROFISSIONAL ROBLOX (pedido dele: "o próximo vídeo já terá um nível totalmente superior") — REGRAS FIXAS
Personagens:
- **Corpos OFICIAIS do Roblox** exportados por ele (`roblox_base/assets/roblox_export/ROBLOX_EXPORT/`): Feminino/Masculino (2016,
  maioria do elenco) e Masculino quadrado (2012, SÓ o protagonista). Montados em `roblox_base/src/realbody.js` (`loadBodies()`,
  `realChar()`) com articulações nos RigAttachments oficiais. Cabeça clássica + rosto 2D nosso (a dele é protegida). Cabelos e
  acessórios do catálogo NÃO exportam (bloqueio de permissão) → modelados por mim, fiéis às referências, cores variando entre vídeos.
- Mãos posicionadas por **IK** (alvo no mundo: queixo, peito, objeto, ombro de outro) — nunca ângulos fixos que atravessam o corpo.
- Expressões fortes e coerentes com a fala (decal 2D), troca suave; piscar rápido nos humanos.
Verificação ANTES da render (pra não perder tempo):
1. Lineup de cada personagem novo: frente, 3/4, perfil, costas, andando, sentado, gesto — conferir em close.
2. Checagem automática de colisão (zero ATRAVESSA) + conferência visual de mãos, props e cabelo em close.
3. Contact sheet 3 quadros por cena (15/50/90%) — enquadramento, luz (rosto iluminado, nada de silhueta), câmera fora de objetos.
4. Medir s/quadro e `df -h` antes; nada pesado em paralelo; brilho do vídeo final conferido contra stills.
Direção:
- Cenas rápidas (~1,5–2 s), cada uma ilustra literalmente a fala; câmera fluida (push-in, órbita curta, punch-in na palavra-chave).
- Cenários 3D coerentes, cheios e "cara de Roblox" (nada de PNG colado; textos só como objetos 3D do mundo: placas, telas, relógios).
- Efeitos sonoros coerentes e discretos por baixo da voz (whoosh nos cortes fortes, plim nos números, passos, porta, multidão),
  sem repetir o mesmo som; música dele sempre ~15 dB abaixo da voz.

## REVISÃO COMPLETA DAS 16 REFERÊNCIAS (1.511 cortes = 1 quadro por corte de cena, todos os vídeos) — aplicar FIELMENTE
**Ritmo e lógica de corte**
- ~55–65 cortes por minuto (1 corte a cada ~1–1,5 s). Cada corte = UMA palavra/ideia mostrada literalmente:
  "1926" → letreiro LED; "mundo" → globo; "votos" → urna; "navios" → navios no mar; "ilha" → ilha vista de cima;
  "churros"/"fervendo" → barraca + espiral de massa; "12:06" → relógio do painel do carro; "San Lucero" → placa da estrada;
  "aniversário" → bolo com velas; "oitocentos" → pilha de bilhetes; "pétalas" → cerejeiras; "pedras" → Torre Eiffel (viagem).
- **Inserts de objeto** (sem personagem) são ~20% dos cortes: relógio de parede, calendário, despertador, comida no prato, placa,
  TV de notícias, celular/botão, porta, carta. Eles dão ritmo e explicam a fala.
- **Planos de situação** curtos (rua inteira, estádio, mapa, estrada de cima) abrem cada nova parte da história.
**Câmera** (variar SEMPRE, nunca 3 iguais seguidos)
- Plano médio/corpo inteiro na altura dos olhos, personagem centralizado (maioria); close de rosto nas reações; close de mãos
  com objeto; plano aéreo/de cima (cama, mapa, ilha, estrada); contra-plongée em gigantes/monstros; POV (de dentro do carro pelo
  para-brisa, olhando pela janela); por cima do ombro; travelling acompanhando quem anda; push-in nas palavras-chave.
**Personagens**
- Protagonista (o dele) em quase todo corte, com o corpo quadradão; ele anda em direção à câmera, aponta, reage, segura objetos.
- Elenco = corpos padrão R15 com roupas "classic" (xadrez, listras, camisa de time com NÚMERO, terno, uniforme laranja de presídio,
  farda militar verde, avental de chef, pijama de estrelinhas, jaleco); cabelos de catálogo lisos e brilhantes; meninas com rosto
  anime; idosos grisalhos com óculos grossos; vilões com rosto detalhado; crianças menores. Figurantes MUITOS e variados
  (multidões na rua, torcida no estádio, sala de aula cheia, dormitório com 30 camas coloridas).
- **Marcadores de história no corpo**: contador/plaquinha com número no peito ("12", "0", "99.996"), relógio no pulso, botão
  PLAY/PAUSA na mão, moeda/medalha — o "objeto mágico" de cada história é sempre visível e reaparece nos momentos-chave.
**Cenários** (um mundo coerente por vídeo + vários ambientes internos)
- Rua colorida estilo mediterrâneo (sobrados com sacada, calçada de pedra, torre do relógio, fonte, pombos voando, árvores
  low-poly redondas, postes, bandeirinhas); escola (corredor de armários coloridos, sala com lousa verde "PROVA", relógio,
  cartazes); sala (poltrona estampada, abajur, quadros, tapete); quarto (cama com cobertor colorido, criado-mudo, janela);
  hospital (monitor cardíaco); presídio (paredes cinza com faixa verde, guichê "COZINHA", bilhetes); palácio (piso xadrez
  vermelho/branco, trono, guardas); festa noturna (bandeirinhas, lanternas, barraca de churros, palco com bateria); reino de
  fantasia (castelo, montanhas low-poly, golens); escadaria gigante com torcida dos lados; bunker; cidade zumbi noturna.
- Textos SÓ como objetos do mundo: placas, letreiros LED, calendários de folha ("SEGUNDA/TERÇA 14", "MARÇO SEMANA 1"),
  lousa ("SEMANA 2", "DIA 1"), TV de notícias com faixa ("URGENTE…"), cartazes "PROCURA-SE", papel na mão.
**Efeitos** (3D, coerentes, nunca colados)
- Chuva, neve, pétalas, folhas; congelar (tinta azul + gelo); brilho/aura dourada (desejo, magia); raios azuis (poder); fumaça;
  confete; dinheiro voando; corações; "Z z z" roxos sobre quem dorme; ícones "?" "!" e triângulo de alerta; etiqueta "$1";
  motion blur em ação rápida; flashback em sépia/cinza; noite = azul + janelas quentes + lanternas coloridas.
**Luz e cor**: saturado, sol quente com sombra suave, bloom nas luzes, fundo desfocado nos closes, interiores com luz quente de
  abajur/teto; cada cena tem uma fonte de luz plausível.

## BÍBLIA DE PRODUÇÃO ROBLOX v2 — MEDIDA nas 16 referências (1.410 planos, transcrição palavra a palavra) — SEGUIR À RISCA
### Números medidos (não chutar)
- **Plano**: mediana 1,47 s (média 1,67); 34% < 1,2 s; 20% entre 2–3 s; 8% > 3 s. ~90 planos em 2:20.
- **Corte ↔ fala**: o corte cai **~1 quadro ANTES do início da palavra** (mediana −0,04 s; 88% a ±0,2 s; 61% antes).
  Corte nas fronteiras de oração (~1 corte a cada 4–6 palavras; narração ≈ 235 palavras/min).
- **Câmera**: 94% dos planos se movem. **Push-in em 75%** (zoom mediano **4,8%/s**, p75 7,4%/s, p90 11%/s); pull-out 9%
  (revelar/descrever, abrir parte nova); pan/tilt ~13% (acompanhar ação: "correu" = tilt/pan; "se transformou" = tilt-up).
  Movimento sempre suave (sem tranco). Estático só em inserts e falas curtas.
- **Gramática da fala**: gancho = 1ª frase quebrada em 2–4 planos nos primeiros 3 s; LISTAS = 1 plano por item (0,8–1,1 s);
  números/tempo ganham plano próprio ("a cada 100 anos", "4 bilhões de votos", relógio/calendário); planos longos (3–6 s) só
  pra descrição com várias ações dentro do mesmo plano + câmera viajando; explosões dramáticas = rajada de planos de 0,2–0,5 s
  (flash/whip/congelar).
### Atuação (corpo + rosto juntos, sempre exagerado)
- chorar = mãos no rosto (`coverFace`) + rios de lágrima azuis (`cry`) + tremor; gritar = olhos em círculo (`circle`) +
  boca escancarada (`scream`) + mãos na cabeça (`handsHead`); rir = cabeça pra trás + olhos fechados + boca aberta (`laugh`);
  medo = olhos em círculo/encolhido (`scared`, suor) ou escondido debaixo do cobertor só com os olhos; raiva = braços cruzados
  (`crossArms`) ou punho erguido (`fistUp`); pensar = mão no queixo (`think`); dúvida = `shrug` + "?"; susto = pulo (`startle`).
  Poses em `roblox_base/src/poses15.js` (IK nos alvos do próprio corpo; `mirror` = braço de fora). Rostos em `drawFace`
  (olhos: normal/wide/circle/squeeze/happy/closed/sad/angry/tired/anime; bocas: smile/grin/laugh/scream/grimace/o/smallo/frown/
  flat/wavy; extras: cry, tears, sweat, blush, brow, browUp).
- Ninguém parado: respiração (`alive`), cabeça viva, gesto na palavra. Mesmo gesto no máx. 2× por vídeo.
### Personagens (padrão novo)
- Corpos OFICIAIS (`realbody.js`) + **roupa clássica pintada no atlas oficial** (`outfit.js`: plain, tee, stripes, plaid,
  jersey c/ número, hoodie c/ cordão e degradê, sweater, suit c/ gravata, jacket, polo, pajama de estrelas, prison c/ crachá,
  military, camo; calças jeans/pants/shorts/skirt/track/pajama/plaid; tênis com sola/cadarço/listra; botas).
- **Cabelo v4** (`hair4.js`): calota lisa + mechas grossas brilhantes com PONTAS (franja reta pontuda, laterais, nuca);
  estilos long(+buns), ponytail(+laço), pigtails, bob, boy, bacon, spiky, messy, old, bun. Trocar cor entre vídeos.
- Elenco sempre variado (pele, cabelo, roupa, estampa); crianças com escala fixa menor; idosos com óculos/cabelo grisalho.
### Cenários (kit `roblox_base/src/kit.js`) — PROPORÇÃO FIXA (ele cobrou: "personagens do tamanho das construções")
- Personagem ≈ 5,2. Porta 4,6 × 7,8 (≈1,5× o personagem) com batente, dobradiça, maçaneta e **corredor iluminado atrás**
  (porta nunca abre pra parede/bloco sólido); pé-direito 12; andar 12; sobrado ≈ 26; janela peitoril 3,4 × 4 de altura;
  mesa 2,4; assento 1,15; cama 1,8; armário escolar 7,2; poste 11; árvore ~9.
- Personagem que entra/sai: a porta abre ANTES (sm 0–0,8 s), caminho pelo CENTRO do vão, sem encostar na folha aberta.
- `obstacleCheck` (kit.js): toda parede, batente, folha de porta e móvel é obstáculo → zero `LOG ATRAVESSA` antes da render.
- **Fontes**: KOMIKAX SÓ na legenda. Todo texto do mundo (placas, lousa, TV, relógio digital, hologramas, crachás) em
  **Montserrat 900** (`assets/fonts`, `textTex()`), igual às placas das referências.
- **QA de câmera automático** (`cameraCheck` em kit.js): a cada quadro, raio da câmera até o rosto de cada personagem →
  `LOG OCLUSAO` (parede/árvore/móvel na frente) e `LOG FORA_DO_QUADRO` (rosto fora da área vertical). Junto com
  `obstacleCheck` e a colisão entre personagens: só renderiza com ZERO logs (`node render.mjs check`). Já pegou um erro real no
  demo (câmera atrás da parede na cena da porta).
- Gestos por tipo de corpo: o quadradão (braços grossos) usa alvos mais abertos/à frente (poses15 ajusta sozinho) e "pensar"
  só com uma mão. Base de referência visual: `roblox_base/src/demo.js` (DEMO_NOVO_PADRAO).
- **Decisões dele (depois da demo) [corpo do protagonista REVOGADO em 22/12/2026, ver NOVO MANUAL no fim]:** protagonista no **corpo masculino PADRÃO** (`heroStd()` em realbody.js: pele branca,
  regata vermelha, calça/tênis pretos, cartola azul) — não mais o quadradão. **Cabelos = HAIR4 (v4)**; a tentativa HAIR5
  (cabelos de catálogo com textura de fios) foi REPROVADA ("pontas, tufos, calvícies, feio") — não usar HAIR5.
  Ele não quer testes/renders extras sem pedir: renderizar só o que ele pedir.
- **Cabelos (decisão dele):** MENINOS = `hair6.js` (volume liso único + relevo 3D leve, fios pintados): boy, quiff (topete),
  curtains (repartido), buzz (raspado), messy (bagunçado arrumado), spiky (espetado suave), surfer (médio), curly (cacheado) —
  variar formato E cor. MENINAS = HAIR4 originais da demo (ponytail, long(+buns), pigtails, bob, bun), sem "ajeitar".
  Catálogo de referência: `roblox_base/out/CATALOGO_CABELOS.jpg` (gerado por hairsheet.html). Mostrar 1 imagem antes de usar
  cabelo novo; não fazer render de vídeo pra testar.
- **QA único por quadro (`qa()` em kit.js)** = `charCheck` (todas as peças R15 entre personagens) + `obstacleCheck` (paredes,
  batentes, folhas de porta, móveis) + `cameraCheck` (oclusão/enquadramento). Todo episódio novo chama `qa()` no renderAt e só
  renderiza com `node render.mjs check` dando ZERO logs. Portas: abrir ANTES de alguém passar, para o lado oposto de quem vem.
  Animações: poses15 (IK) + walkPath com parada suave; câmera push-in ~5%/s; sempre comparar com as referências (bíblia v2).
- **Caminhada (pedido dele):** nada de curva em "S" (devagar–rápido–devagar). Velocidade CONSTANTE, reta, estilo Roblox, só
  com rampa curta (~0,15 s) no começo e no fim pra não dar tranco; pernas/braços acompanham a velocidade (`walkPath` em act.js;
  `ease: true` só se pedir o jeito antigo). A suavidade vai nas ANIMAÇÕES (gestos com overshoot, cabeça viva), não no deslocamento.

## EP02 "Amigo imaginário" — regras novas (valem pra todos os vídeos Roblox)
- **Música de fundo NOVA em todos os vídeos**: "Numbers Temporex slowed/underwater" (`roblox_base/assets/music/numbers_slowed_underwater.wav`;
  no episódio vira link `assets/musica.wav`). Ela é mais baixa que a antiga: usar `volume=-5dB` (média ≈ −26,5 dB, ~12 dB abaixo da voz de −14 dB;
  com −8 dB ele achou "bem baixa"), fade-in 0,3 s e fade-out 2,5 s no fim. SEMPRE medir com volumedetect (música ~12 dB e efeitos ~16 dB abaixo da média da voz).
- **Portas (erro que ele pegou)**: maçaneta SEMPRE do lado oposto à dobradiça (corrigido no `door()` do kit) e porta NUNCA abre pra
  parede/bloco maciço: fachada com vão de verdade (`wall()` com buraco) + corredor/vestíbulo iluminado atrás (ver `schoolFront` em
  roblox_ep02/src/props.js). Conferir em close a porta aberta antes do render.
- **Sentados lado a lado** (banco, mesa): mãos apoiadas nas PRÓPRIAS coxas por IK (`lap()` em roblox_ep02/src/shots.js) — braço solto faz
  as mãos caírem no assento e encostarem na mão do vizinho. Espaço ≥4,2 entre centros e câmera 3/4 pra caberem no quadro vertical.
- **Amigos/objetos redondos (não R15)** entram no QA com `blobQA` (esfera × peças dos personagens, × obstáculos, + rosto no quadro).
- `node render.mjs check` do vídeo inteiro (NORENDER) leva ~25 s em 3 processos — rodar SEMPRE no vídeo inteiro antes do render
  (o quadro do meio da cena não pega punch-in, entradas e saídas). Figurantes/segundo plano: `c.noFrame = true`.


## Correções pedidas depois do EP02 (REGRAS FIXAS do canal Roblox)
1. **[REVOGADO em 22/12/2026: ver NOVO MANUAL no fim do arquivo]** **Legendas: TODAS BRANCAS.** Nenhuma palavra vermelha (subs.js sempre branco; `RED_WORDS` não é mais usado).
2. **Música um pouco mais alta**: `volume=-5dB` na "Numbers slowed/underwater" (≈ −26,5 dB de média, ~12 dB abaixo da voz).
3. **Janelas sem bug**: janela de casa fica NA FACE da parede (`z: 0.3` no `house()` do kit) — antes as persianas ficavam enterradas na
   parede e só apareciam os risquinhos das lâminas. Janela sobre parede maciça (escola, prefeitura) = `win({ opaque: true })` um pouco à
   frente da face (vidro azul refletivo, sem plano transparente colado na parede → sem cintilação/z-fighting). Conferir fachadas em close.
4. **Efeitos sonoros NOVOS, nada do FNAF** (ele ouviu "passo de animatrônico"): biblioteca própria do canal `roblox_base/rsfx.py`
   (sons de desenho/jogo: whoosh/swish filtrados, pop/blip, boing, plop, celesta/brilho, passos de tênis em pedra/madeira, página, lápis,
   tic-tac, porta com trinco, sino de escola curto, ronco de desenho, pássaros/brisa/ambiente de sala bem baixos, risadas de turma em
   estéreo) + `Timeline` com estéreo e reverb de sala. NUNCA importar `sfx_lib.py` dos projetos FNAF em vídeo Roblox.
   Barramento: compressor + limitador 0.32 → média ≈ −30 dB; máx. 3 momentos de sino/brilho forte por vídeo; cada som marca um momento.
5. **Re-render parcial**: `node render.mjs frames <dir> <lista.json>` renderiza só os quadros pedidos (f%05d.jpg); extrair os quadros do
   vídeo anterior, substituir, upscale lanczos e codificar de novo. Calcular a lista pelas cenas afetadas (cenário) + legendas afetadas.
6. **Desenhos/adesivos em superfícies** (mão, braço, rosto, objeto curvo): usar `DecalGeometry` (three/addons) projetado na malha —
   nunca um plano solto na frente (fica "imagem voando"). Desenho em folha/caderno: conferir a ORIENTAÇÃO do ponto de vista de quem
   desenha e da câmera (o Bolota no caderno saiu de cabeça pra baixo no EP02).
7. **NADA sobreposto a nada — em lugar nenhum** (ele pegou as "portinhas" das janelas bugadas no EP02): as persianas eram largas
   demais e passavam da borda da casa, ficando UMA EM CIMA DA OUTRA com a persiana da casa vizinha (mesmo plano → cintilação).
   Regras: (a) toda peça decorativa (persiana, moldura, placa, vaso, luminária, sacada, letreiro) cabe DENTRO da fachada/parede
   dona dela, com folga; (b) duas peças nunca no mesmo plano ocupando o mesmo espaço (z-fighting = bug); (c) peças vizinhas
   (persianas entre duas janelas, janela ao lado de porta) com espaço calculado — no `house()` do kit isso agora é conta
   (`reach` = meia largura da janela + persianas; janelas entre `reach` e a borda; nenhuma janela sobre o batente) e loga
   `LOG SOBREPOSTO` se não couber; (d) conferir fachadas e cenários em close, sem DOF, antes do storyboard.
   Isso vale pra tudo: móveis, objetos de cena, textos, efeitos, personagens.

## EP03 "O reflexo no espelho" — técnicas novas (usar sempre que tiver espelho/reflexo)
- **Espelho de verdade**: `roblox_ep03/src/mirror.js` (three `Reflector` + shader próprio: tom de vidro, brilho, ONDULAÇÃO quando alguém
  toca/atravessa, flash). **Camadas**: 0 = normal (aparece na câmera E no espelho — reflexo exato automático), 1 = só câmera (ele não
  aparece no espelho), 2 = SÓ no espelho (o reflexo agindo sozinho: trabalhando, segurando carta, sentado lá dentro). O reflexo só é
  calculado na passada principal (`MIRRORS.live`), pra não pesar. Texto segurado pelo reflexo = textura ESPELHADA pra ler certo no vidro.
- **Gêmeos do espelho**: cada personagem que age diferente no espelho tem um "gêmeo" (mesma skin, `C.T.*` no cast) na camada 2;
  QA separa os dois grupos (`mirrorOnly`).
- **Enquadramento automático** `frame(x, pontos, direção)`: afasta a câmera até todos os pontos (rostos, cantos do espelho, ponto onde o
  reflexo aparece = `refl(espelho, p)`) caberem; se bater na parede, abre a lente em vez de sair do cômodo. Usar no lugar de chutar posição.
- **Cômodos fechados** (com espelho tem que ter parede da frente, senão o espelho mostra o vazio): `room({ front: true, d: 30, cz: 4 })`
  — `cz` deixa o cômodo mais comprido pra frente sem mexer nos móveis; a câmera nunca sai do cômodo (trava em main.js usa `CZ`).
- **Portas**: `inward` define pra que lado abre — SEMPRE para o lado oposto de quem vem (quarto: ele vem do corredor → abre pra dentro
  do quarto; banheiro: ele sai → abre pro corredor). A checagem pegou a porta batendo nele quando estava ao contrário.

## 10 REFERÊNCIAS NOVAS (nov/2026) — REGRAS FIXAS (pedido: "siga sempre tudo isso como regra, sem nada tosco e sem sentido")
Análise completa com números em `roblox_base/ANALISE_REFERENCIAS_v3.md` (1.035 planos medidos). Resumo do que vira regra:
1. **COR (o EP03 ficou pálido: saturação 0,33 × 0,50 das refs; 18% × 32% de pixels vivos).** Nenhum cômodo branco/bege liso:
   paredes de cor (verde, azul, roxo, vermelho), piso estampado/xadrez, tapete colorido, móveis estampados, armários arco-íris,
   objetos coloridos no fundo. Clínica/banheiro = azulejo colorido + luz quente. Flashback NÃO é sépia lavada (usar tom quente
   saturado ou vinheta). Noite = azul/roxo profundo + janelas quentes + varal de lâmpadas + chão molhado refletindo. Luz de clima:
   dourado (magia), vermelho (perigo), roxo (pesadelo), ciano (congelado). Sempre `python3 roblox_base/colorqa.py stills/*.jpg`
   no storyboard e no vídeo final: média sat ≥ 0,47 e colorido ≥ 68, e zero `LOG POUCA_COR` (exceto plano escuro intencional).
2. **NADA ATRAVESSANDO, NADA SOBREPOSTO (cintilação) — zero tolerância, checado por máquina:** `node scenechk.mjs .` em todo
   cenário novo ANTES do storyboard (zero `LOG CINTILACAO`/`LOG ATRAVESSA_OBJETO` relevantes; peça decorativa nunca no mesmo plano de
   outra — afastar ≥ 0,02 ou mudar a altura/profundidade); e o `qa()` de todo quadro inclui `flickerCheck` (cintilação que a câmera
   vê) e `cameraInsideCheck` (câmera encostando em objeto). Props dinâmicos marcados com `userData.dyn = true`.
3. **ANIMAÇÃO SOLTA E FÍSICA:** cada verbo vira ação de corpo inteiro (correr de frente com braços em arco e joelho alto e a câmera
   recuando junto; voar girando; cair de joelhos; ser empurrado; dançar; afundar; quicar; tremer). Gestos grandes, segurados, com
   overshoot. Nenhum plano só com "personagem parado falando".
4. **MAIS CENAS:** frase nova = lugar/ângulo novo; listas = rajada de 0,8 s por item; "chuva de coisas" e multidões com instâncias
   (centenas); transformação do cenário inteiro quando a história pede; cada parte nova abre com plano de situação do lugar.
5. **EXPRESSÕES NA PALAVRA, EM DEGRAUS:** usar o vocabulário novo (`shock` O.O, `squeeze`+`blush` >.<, choro `wail`+`cry`/`drops`,
   deboche `smug`+`tongue`, `mega` com `grin` 0→1 crescendo, raiva com `browW`, `zip`, `sweat`). A expressão troca exatamente na
   sílaba da palavra e pode escalar em 2–4 degraus dentro do plano; reação do outro personagem no plano seguinte. Close de rosto
   com push-in nas emoções fortes. Conferir com `node roblox_base/facesheet.mjs` quando criar rosto novo.
6. **CÂMERA EXPRESSIVA:** variar ângulo SEMPRE (baixo em gigante/vilão/herói, alto em multidão, close extremo de objeto na mão,
   POV, por cima do ombro); seguir a ação (tilt em quem cai/afunda, travelling com quem corre, grua quando sobe/empurra); push-in
   rápido (≥ +40%/s em 3–4 quadros) nas revelações. Nunca 3 planos seguidos com o mesmo ângulo e tamanho.
7. **PRINCIPAL CENTRALIZADO E GRANDE** (~90% dos planos): rosto acima da legenda, corpo ocupando ≥ 50–60% da altura em plano médio;
   nada de personagem pequeno no fundo de cômodo vazio, nem cortado na borda, nem de costas sem motivo.
8. **TRANSIÇÕES:** corte seco 1 quadro antes da palavra com a câmera JÁ em movimento e o ponto de interesse no centro nos dois
   planos (88% das refs). Efeito de transição só quando a história pede: onda de choque + flash (poder/pausa), brilho dourado com
   anel (magia), flash branco de 1 quadro (susto), mergulho no preto 0,2 s (acordar/desmaiar), flicker (TV/luz quebrando).
9. **SEM CENA TOSCA:** nenhum chão vazio (tapete, móveis, objetos, gente), inserts de objeto bem modelados, objeto mágico da
   história visível em todo momento-chave, final com callback visual. Cidades/monumentos com textura e detalhe (sobrados pastel
   com sacada e persiana, calçada de pedra, torre do relógio, fonte, castelos com cones e bandeiras, prédios com centenas de janelas
   acesas, estádio lotado) e luz bonita (sol quente + céu com nuvens; noite com lua, postes e janelas), contexto claro no 1º plano.
10. **Sincronia:** continua a regra medida — corte ~1 quadro antes da palavra (mediana −0,04 s), plano mediano 1,4 s, conferir com áudio.

## Decisões dele no EP04 "Na minha escola" (REGRAS FIXAS)
- **[CORPO REVOGADO em 22/12/2026: ver NOVO MANUAL no fim do arquivo]** **O protagonista NUNCA muda** (nada de cabelo, roupa ou acessório novo): sempre `heroStd()` original (pele branca, regata vermelha,
  calça preta, cartola azul). "Só colocar uma roupa em vídeos que fazem sentido" — e só se ele pedir. Se o roteiro fala de algo no corpo
  dele (cabelo mudando de cor etc.), representar com a PRÓPRIA cartola (ex.: cartola fica verde e brilha = `hatGreen` em roblox_ep04/src/cast.js)
  ou com efeitos, nunca mudando o modelo. Detalhe de olho (cor) só nos closes do olho, quando a história exigir.
- **Não pedir aprovação do storyboard**: depois do QA zero (`./chk.sh`), da conferência visual (stills 15/55/90%) e do `colorqa.py`,
  COMEÇAR A RENDERIZAR na hora; mandar o storyboard junto só como informação. Ele não vai mais repetir regras: ler este arquivo e cumprir tudo.
- Ferramentas do EP04 que viram padrão: `hairfx.js` (cabelo que muda de cor com varredura/brilho/duas cores/corte sob chapéu),
  `props4.js` (gorro, boné, buquê, lixeira, mural de suspeitos com fotos renderizadas dos personagens, quadro de apostas, termômetro,
  placa "PROIBIDO GORRO", raia de piscina, bandeirinhas), `chk.sh` (QA do vídeo inteiro em 3 processos + resumo por cena),
  `sheet.py` (folhas de storyboard), piscina coberta com água animada e palco com holofotes (roblox_ep04/src/sets.js).
- **ERRO DO EP04 (ele pegou): "no fundo do pátio não tem mundo, só fundo branco".** Causa: o cenário externo foi montado como
  "palco de um lado só" (fachada da escola + chão); quando a câmera virava pro lado oposto (personagem andando em direção à câmera de
  costas pra escola) só aparecia chão liso até o horizonte + céu clarinho (fundo do céu `#d8f0ff` ≈ branco). A auditoria achou 7 cenas
  assim (abertura, bone, chegou, tribunal, suspeitos, educacao, chegueigorro). REGRAS:
  (a) **Todo cenário é um mundo de 360°**: em volta de tudo (atrás da câmera também) tem cenário de verdade até o horizonte — muro/cerca
  com casas e prédios do outro lado da rua, árvores, morros, postes; o chão termina em algo (muro, calçada, rua), nunca no vazio.
  (b) Céu sempre azul saturado com nuvens; o "pé" do céu nunca quase branco; horizonte sempre com silhuetas (prédios/morros/árvores).
  (c) Checagem automática `emptyBgCheck` (kit.js, já dentro do `qa()`): raios na faixa do horizonte precisam bater em objeto real
  em até 90 un.; chão liso marcado `userData.ground = true` não conta → `LOG FUNDO_VAZIO`. Zero logs antes de renderizar.
  (d) Na conferência visual dos stills, olhar o FUNDO de cada cena, não só os personagens.

## Lições do EP05 "Nesta cidade" (técnicas — aplicar sempre)
- **Texto 3D (TextGeometry, three 0.160)**: a profundidade é o parâmetro `height` (o `depth` só existe em versões novas). Sem ele a
  extrusão vira 50 unidades e o número dourado sai GIGANTE atravessando a câmera. Passar `height` E `depth` (props5.js).
- **Desempenho**: cada PointLight entra no shader de TODO pixel. Rua com uma luz por número + uma por vestíbulo (~40 luzes) foi
  pra ~9 s/quadro. Manter só as luzes que a câmera vê de verdade (podar em sets.js; números continuam brilhando pelo emissive).
  Medir com `RS=0.8 node render.mjs video out/bench.mp4 0 2` antes do render inteiro (alvo ≤ 2 s/quadro).
- **Rosto sempre visível**: depois de `lookTo`, conferir se a cabeça não virou de costas pra câmera (olhar pra algo atrás dele = nuca).
  Melhor: personagem de frente olhando pra cima/lado e o objeto atrás dele no quadro.
- **Papel/desenho na mão de criança**: segurar na altura do peito (alvo do IK baixo), nunca na frente do rosto.
- **Câmera perto de armário/porta aberta**: a folha aberta vira um bloco escuro no primeiro plano → câmera do outro lado.
- **Plano aéreo de mesa com 4 pessoas no vertical**: câmera alta na ponta da mesa olhando ao longo dela (a mesa "sobe" no quadro).
- Cena noturna interna: luz ≥ 0,5 + tint azul (0,05 deixava o rosto preto). Pendente (lustre) não pode ficar entre câmera e mesa.
- **Quadro preto isolado no render** (EP05: 1 quadro com retângulo preto no meio da cena do hospital, sem erro no log): depois de
  todo render, varrer o vídeo inteiro procurando quadro cujo brilho difere muito dos DOIS vizinhos (ffmpeg → gray 54×96 → numpy)
  e re-renderizar esses quadros com `render.mjs frames` + emenda (trim/concat). Também olhar a folha final atrás de personagem de costas/visto de cima.

## Feedback dele no EP05 (aceito, "sempre dá pra melhorar") — REGRAS FIXAS
1. **Personagem "saindo da parede" no começo** (abertura do EP05: ele começou colado na fachada, ao lado da porta, e andou pra frente —
   parece que nasceu de dentro da parede). Quem entra em cena: (a) já está no meio da ação longe de parede/objeto no quadro 0, ou
   (b) entra pela borda do quadro, ou (c) sai por uma porta que JÁ está aberta, passando pelo centro do vão. Nunca começar um
   `walkPath` a menos de ~1,5 da face de uma parede. Conferir SEMPRE os 3 primeiros quadros de cada cena (não só 15/55/90%).
2. **Câmera lenta demais.** O push-in de ~5%/s (média das refs) ficou parado aos olhos dele. Padrão agora: câmera VIVA em todo plano —
   push-in ~10–15%/s, somado a deriva/órbita curta (2–4°/s) ou travelling acompanhando quem anda; punch-in rápido (+30–40% em
   ~0,25 s, ease-out) na palavra-chave; grua/tilt quando a ação sobe/desce. Inserts também se movem (push forte ou rotação leve).
   Nenhum plano com a câmera "quase parada".
3. **Atravessamentos que o QA não pega** (mãos × props/mesa/prato/papel, braço × cabelo, pé × tapete/degrau, objeto segurado × corpo):
   a checagem automática só cobre peças R15 × personagens/obstáculos. Fazer contact sheet de CLOSES das cenas com mão em objeto,
   gente sentada à mesa e personagens próximos, nos quadros 0/50/100% de cada uma, e corrigir antes do render. Sempre que der,
   adicionar o prop à checagem (`obst(s, prop, nome, true)`) em vez de confiar no olho.
4. Ele roda o Opus nos vídeos: entregar SEMPRE o melhor resultado possível (revisar a direção inteira, não só bugs).

## Feedback do EP09 "Os monstros" ("ficou inferior") — REGRAS FIXAS
1. **Bocas sem sentido**: boca/mandíbula de criatura precisa ser anatomicamente coerente — UMA boca, no lugar certo do rosto,
   abrindo pra baixo a partir de um eixo plausível, dentes saindo da gengiva (não flutuando), língua dentro da boca, nada de
   arcos de sorriso/carranca desenhados por cima de uma boca aberta ao mesmo tempo. Conferir cada rosto em close (aberto/fechado,
   frente e 3/4) ANTES das cenas; se não ficar natural, simplificar.
2. **Física respeitada SEMPRE**: nada flutuando sem motivo (objetos apoiados, quem cai cai com gravidade e para no chão), nada
   atravessando cama/parede/chão, peso nos movimentos (antecipação, impacto, assentamento), objetos lançados em parábola, coisas
   que voam (pássaros, papéis) com direção = velocidade, inclinação nas curvas, e pousando em cima da superfície (nem enterrado,
   nem acima). Checar por máquina sempre que der (pontos dos objetos × caixas dos personagens/obstáculos).

## EP11 "As vidas de NPC" — casquinha GIGANTE atravessando a cabeça (ele brigou: "erro que NÃO ERA mais pra se repetir")
- **Prop de mão = tamanho real, conferido contra a mão**: casquinha ≈ 1,5× o punho (escala 0,5 do `iceCone`), segurada pela METADE
  (punho fechado em volta do cone, bola de sorvete acima do punho), na altura do PEITO e à frente do corpo — nunca na altura do
  rosto, nunca "em pé" em cima da palma. Usar um helper único (`holdCone` em roblox_ep11/src/shots.js) com escala fixa pro vídeo todo.
- **Todo prop segurado entra no QA automático**: `x.blobs.push({ obj, center, r, hold: { nomeDoPersonagem: 'R'|'L' } })` — o `blobQA`
  (main.js) testa a esfera do prop contra cabeça/tronco/membros de TODOS, liberando só o braço que segura. Zero logs antes do render.
- Em insert/close, a câmera se aproxima do prop; o prop NÃO cresce pra aparecer.
- **Render lento (4–5 s/quadro)**: a causa eram 29 PointLights visíveis (luz de vestíbulo de cada casa do `house()`, até nas casas a
  90 un.). Agora `lamp.userData.vest = true` e o main.js só liga as que estão a < 24 un. da câmera → ~2,3 s/quadro por processo.
  Medir antes: luzes visíveis, `page.screenshot` (é onde a GPU de software realmente desenha) e não o `renderAt`. QA desligado na render (`window.NOQA`).

## Retomada automática (pedido dele)
- Quando a sessão voltar depois do limite de tokens/contexto ou de um reinício do worker, **continuar sozinho de onde parou**, sem esperar
  comando dele: conferir o estado (processos de render, quadros em `out/fr`, logs) e retomar (a render `frames` é retomável — apagar só
  os últimos quadros possivelmente cortados e relançar).
- REGRA FIXA (ele repetiu no EP12): ao voltar do limite/reinício, NUNCA parar pra perguntar nem só resumir — retomar direto a próxima
  etapa pendente (render → upscale → mux → varredura de quadros → folha final → entrega → commit+push). Limitação técnica: eu só
  "acordo" quando chega algum evento na sessão (mensagem dele ou aviso de tarefa em segundo plano); por isso deixar sempre um comando
  em segundo plano esperando a render terminar, pra o aviso dele me acordar e eu seguir sozinho.

## EP12 "Comando de admin" — técnicas novas e lições (aplicar sempre)
- **Cabelos dos modelos GLB que ele mandou** (`roblox_ep12/src/hairglb.js`): a malha real do catálogo (girl_b = longo, bacon_f = coque,
  bacon_m = bagunçado) é deformada na CPU, a cabeça original é REMOVIDA (componente conexo) e o cabelo é encaixado na nossa cabeça;
  cor = textura de fios em luminância × cor nova. Estilos derivados: long, mid, bob, pony, bun/bunLow, messy, short, side. NUNCA usar a
  skin/roupa bacon — só o formato do cabelo. Elenco variado em `roblox_ep12/src/cast.js` (padrão novo pros próximos vídeos).
- **Celular com interface** (`props12.js adminPhone`): tela CanvasTexture redesenhada por quadro (bloqueio com senha, lista, digitar,
  ENTER, OK, busca vazia, contador). Insert de celular: a câmera vai até o celular virado pra frente/cima (`insertPh`), a câmera NUNCA
  entra na cabeça de quem segura e a tela inteira fica no quadro.
- **Personagem deitado** (`lie()`): coloca no assento pela caixa do corpo (nada flutuando); com manta, `tuck` põe as mãos por IK na
  frente da barriga com o cotovelo pra baixo (`reach(..., { out, back })`) — senão o braço de cima atravessa a manta.
  Manta (`blanket()`): arco sobre a caixa do corpo (incluindo mãos), dobrada nas mãos enquanto é levada.
- `c.noCollide`/`c.allowObst` são SEMPRE `Set` (true quebra o QA). Pose larga de braço (giz no ar) colide com o vizinho → versão
  mais fechada quando há alguém ao lado (`chalkUp2`).
- Plano com o personagem de costas pra câmera apareceu 3 vezes (tentei, primeiro, cobri): ao posicionar, conferir PRA ONDE ele olha
  e colocar a câmera do lado do rosto; virar o corpo pra câmera no fim do plano quando ele "mostra" algo.
- Janela com persianas que abrem pra fora: começar já entreaberta — fechada, ela tapa o quadro inteiro no 1º quadro.

## Feedback do EP12 + lições do EP13 "Parede invisível" (REGRAS FIXAS)
- **EP12 (ele pegou): lençol cintilando sobre o colchão e a cabeça atravessando o colchão ao levantar.** "Isso já foi conversado,
  não vai mais se repetir." Regras: manta/lençol nunca no mesmo plano do colchão (afastar ≥ 0,03 ou ficar por cima de verdade, conferido
  em close sem DOF); quem deita/levanta tem a cabeça e o tronco testados contra o colchão/cama/travesseiro em TODOS os quadros (cama
  registrada como obstáculo com `obst`, liberando só o assento), e o levantar é uma rotação em volta do quadril ACIMA do colchão.
  Atravessamentos "bobos" (mão no prop, braço na mesa, cabelo na parede) também contam — conferir closes das mãos em todo plano com objeto.
- **QA com caixa precisa por peça** (`obstacleCheck` em kit.js agora usa `setFromObject(peça, true)` e nomeia a peça: mãoD, antE, braçoD…):
  pega mão/antebraço entrando na mesa que a caixa grossa do personagem não pegava. Sempre ler QUAL peça bate antes de mexer.
- **Personagem sentado à mesa** (computador): cadeira perto o bastante pra mão alcançar teclado/mouse SEM esticar (o braço R15 tem
  alcance fixo); alvo da mão ~0,55 acima do tampo; cotovelo pra fora (`reach(..., { out: 1.6, back: 0.1 })`) senão o antebraço afunda no
  tampo; mão livre no colo perto do quadril (lerp quadril→joelho 0,3), nunca na borda da mesa. Lado: personagem virado pra −z tem a mão
  DIREITA no +x do mundo.
- **Reset de estado entre cenas usa as MESMAS constantes do cenário** (o `main.js` resetava o mouse numa posição antiga → mouse "voando"
  longe da mão e câmera mostrando só madeira). Nunca número solto: importar `RM` do sets.
- **Celular/prop pequeno na mão de adulto**: escala ~1,6 do celular e mais baixo (altura do peito) senão some dentro do punho ou tapa o
  rosto; insert de celular = câmera de frente, um pouco acima, mostrando rosto + celular (por trás da cabeça o cabelo tapa tudo).
- **Cadeira girando com alguém sentado**: braços pra cima (perto do eixo) e sem `lap()` calculado antes da rotação — o braço varria a mesa.
- **Fundo vazio (FUNDO_VAZIO) em mar/céu**: o mundo continua (ilhas, morros, promontório, barracas, quiosque, cidade atrás do muro);
  `bgMaxD` por cenário aberto e `x.noBg = true` SÓ em plano de céu/mar/insert conferido a olho.
- Pose/posição da câmera em cômodo: conferir os stills 0/15/55/90% — `CAMERA_DENTRO` monitor e câmera atrás da folha/cabelo aparecem só assim.

## Lições do EP14 "O substituto" (aplicar sempre)
- **Largura do quadro vertical é MUITO estreita**: largura visível ≈ d·tan(fov/2)·2·0,5625. Com fov 44 a 6 un. de distância cabem só ~2,7 un.
  na horizontal → corpo inteiro pede ~10 un.; dois personagens lado a lado precisam estar alinhados na profundidade (um atrás do outro)
  ou a câmera bem longe. Calcular antes de posicionar, em vez de "aproximar" a câmera e cortar gente.
- **Varredura da folha da porta**: a folha aberta ocupa o quarto de círculo em volta da dobradiça (raio = largura da porta). Câmera e
  personagens NUNCA dentro dessa área (vira tela vermelha/folha na cara). Quem abre/fecha fica do lado da maçaneta, virado pra câmera
  (corpo paralelo à parede), e a câmera fica fora do raio, de frente pro rosto.
- **`faceShot(x, c, dist, ang, up, fov)`** (roblox_ep14/src/shots.js): câmera calculada a partir da direção do ROSTO — acabou com planos
  de nuca. Usar sempre que o plano é sobre a reação de alguém.
- **Close de mão pegando objeto**: a câmera fica do lado do braço que pega e de frente pro rosto (trocar o braço/lado do personagem se
  preciso); câmera "atrás do ombro" num close vira um borrão preto do terno/cabelo na frente da lente.
- Objeto pequeno na mão (giz) some dentro do punho: segurar na frente do peito com offset pra fora do punho + brilho leve, câmera de frente.
- Foto "envelhecida" por década: render do grupo num RenderTarget → canvas com sépia/P&B/grão/vinheta (main.js `portraits()`).
- Quadros iniciais (FRAC=0.02) além de 15/55/90%: pegaram personagem cortado na borda e câmera atravessando no 1º quadro.

## Lições do EP15 "Nesta cidade" (titãs: robô + monstro GLB)
- **Titãs (src/titans.js, anim15.js)**: robô = juntas rígidas FK (ROBOT_H 44); monstro = SkinnedMesh com pesos automáticos (MONSTER_H 48, matiz girado pra verde). `titanCheck` no QA; `A.armTo/punchTo/holdTo` = IK numérico dos braços.
- **Cockpit**: `P.cabin` segue o osso da cabeça do robô (`A.followHead`), cabeça do robô oculta, herói sentado (`sit15`) segurando o controle grande por IK; câmera `cabCam`. Luz da cabine baixa (senão estoura).
- **Truque da sala de troféus**: robô fora da sala, afundado em y=−17 num chão externo, pra o punho alcançar a vitrine.
- **Estádio**: câmeras dentro do campo (arquibancada começa em z±37,5); `bgThr`/`x.noBg` só em planos de céu/mar conferidos.
- Render: 2 processos, ~2,4 s/quadro; `rall.sh` é retomável (apagar os últimos quadros ao retomar). Sem permissão pra apagar quadros de outros episódios: render coube nos 4–5 GB livres (upscale por ffmpeg direto).

## REPROVAÇÃO do EP15 v1 ("VÍDEO FEIO! BUGADO! A CÂMERA ATRAVESSA A MONTANHA!") — remake cena por cena — REGRAS FIXAS
O que deu errado: câmera dentro do morro/casas, cenas que não ilustravam a frase, animações duras, objetos atravessando, alvo
(olhos do titã, bola) fora do quadro, multidão invisível, respingos virando "postes brancos". O QA antigo não pegava nada disso.
- **QA novo obrigatório em todo vídeo (roblox_ep15/src/qa15.js, já no `qa()`):**
  - `lensCheck`: grade de raios saindo da câmera contra TODA malha visível (dupla face) → `LOG CAMERA_DENTRO`/`PRIMEIRO_PLANO`
    (câmera dentro de terreno/casa/titã ou objeto enorme tapando a lente). Também vale pra morro, lago e chão.
  - `needCheck` (`need/needH/needM/needR/needP` em cada cena): os pontos que a FRASE exige (olhos do monstro, bola, rosto,
    placa) precisam estar dentro da área segura e sem nada na frente → `LOG ALVO_FORA`/`ALVO_TAPADO`. Toda cena declara o que
    TEM que aparecer; só renderiza com zero. `box` próprio só quando o alvo pode ficar abaixo da legenda (ex.: bola no chão).
  - Quando a câmera segue algo que voa (bola chutada), o alvo do `lookAt` acompanha o objeto com `eo` rápido (≤0,25 s) —
    lerp lento deixa a bola fora do quadro; o personagem que sai do quadro na hora vira `noFrame`.
- **Mundo**: o chão continua além de todo marco (morro, lago, praia); nada de casas em cima do lago/morro; quedas de titã com
  rotação em ordem `YXZ`. Arquibancada sobe PRA FORA do campo (degraus `i*2.6` pra longe), torcida em cima dos degraus
  (`y = 2.2*(fila+1)`), espalhada no x do campo inteiro. Câmera NUNCA atrás da trave/rede (vira grade na cara) nem dentro da
  arquibancada (a lente empurra a câmera e o enquadramento não muda — se a mudança de câmera "não faz efeito", é isso).
- **Efeitos de água**: gotas = esferas pequenas (Icosahedron) que crescem e somem; nunca cilindros finos esticados (viram "postes").
  Respingo só onde tem água no quadro (não na areia).
- **Plano de dois titãs no vertical**: contraplano por cima do ombro (um de frente, o outro de costas) e depois o inverso;
  não tentar pôr os dois de perfil no quadro estreito. Gigante + humano pequeno: plano de situação largo (os dois inteiros)
  seguido de close do humano.
- **Código em uma linha**: NUNCA comentário `//` no meio de linha de código (comenta o resto da linha e quebra a cena em silêncio).
- Bichinho/figurante novo (cachorro etc.): modelo arredondado com olhos/brilho/coleira, conferido em close antes de usar.
  Texto em calendário/placa: auto-encolher pra caber na largura.
- Processo do remake que funcionou: storyboard fala→cena; folhas em 3 momentos (3%/50%/92%) por parte; `check` por parte até
  zero; `chk.sh` no vídeo inteiro; `colorqa`; só então render.

## Lições do EP16 "Gravidade" (aplicar sempre)
- **`lookTo` vira a cabeça 180°** se o alvo estiver atrás do personagem (rosto some, aparece a nuca). Alvo sempre à frente; se o
  objeto está atrás, o personagem fica de frente pra câmera e o objeto aparece atrás dele no quadro (ex.: placa acima da cabeça).
- **Mão tapando o rosto** é o erro mais comum nos stills (apontar pra câmera, segurar coleira/prop, levar algo à boca, susto com
  braços): alvo do IK baixo e pra fora (torso-local x ≥ 1,5, y ≤ 2,3) e câmera de lado ao braço que gesticula. Conferir em todo plano.
- Personagem de pele escura contra o sol (contraluz) fica preto: posicionar fora da sombra de prédios/torres e, se a câmera tem que
  ficar contra o sol, uma luz de fonte plausível (poste/letreiro) à frente do rosto.
- Câmera nunca entre o personagem e uma parede/caixa a < 2 un. (vira "tela laranja" lisa): conferir os stills de cômodos cheios.
- Bancos em volta de chafariz limitam a distância da câmera: usar ângulo lateral + fov maior em vez de afastar pra dentro do banco.
- Figurantes em pé lado a lado: ≥ 4,5–5 un. entre centros (os braços R15 com `alive` encostam a 4).
- Peças de estante/prateleira dentro de caixas: profundidades diferentes (≥ 0,05) senão cintila (`CINTILACAO_VISIVEL`).
- Necessidade abaixo da legenda (cachorro no chão): `need(..., { box: [-0.86, 0.86, -0.75, 0.9] })` — só quando conferido a olho.

## Lições do EP17 "As fotos se mexem" (fotos vivas)
- **Foto viva** (roblox_ep17): a cena dentro do quadro é um cenário 3D próprio renderizado num RenderTarget (4:3 ou 3:4) com câmera
  própria (`PHOTO` em sets17.js) e aplicado no plano da foto (`photoFrame`). Toda cena que mostra um quadro vivo declara `livePhoto(x, key, cena)`;
  planos "dentro da foto" usam o mesmo cenário direto (`famPhoto(x, estado, { direct: true })`, com QA). Elenco da foto = segunda instância
  de cada personagem (`C.PH`). Fotos estáticas da galeria = `BAKES` renderizados uma vez no load.
- Foto em close "lava" o quadro inteiro (área clara grande + bloom): brilho da foto cai com a distância da câmera (`photoGlow` no main.js).
- Silhueta escura de personagem = `dark(k)` (lerp das cores do material pra quase preto); revelação = `lit` 0→1 com brilho dourado.
- Rostos novos em rbx.js: olhos `roll` (revirando) e `wink` (piscadela).
- Mão de um personagem no ombro de alguém de cabelo longo some atrás do cabelo — preferir gesto do próprio personagem (mão no peito) ou
  câmera de cima; conferir em close.
- Porta do lado direito do `room()`: conferir pra onde a folha abre de verdade (o `inward` estava invertido nesse lado) e ninguém começa
  a andar dentro da varredura da folha.
- Prateleira do kit (`shelf`): livros 0,02 acima da tábua (antes 0,005 → cintilação).
- Render: 0,87 s/quadro por processo (2 processos) → 1:40 de vídeo em ~25 min.
- **Áudio (decisão dele no EP17): NÃO cortar respirações da narração.** O corte das respiradas ficou ruim ("ficou uma bosta") e ainda
  sobrou uma respirada no começo → usar SEMPRE o áudio original inteiro como ele mandou (só a cadeia de volume da voz). Se um vídeo foi
  sincronizado num áudio cortado, remapear os tempos (cortes, legendas, efeitos) pro original com um mapa corte→original
  (`roblox_ep17/assets/timemap.json` + `g()` em `src/parts/99_tail.js` e `sfx.py`) em vez de reescrever as cenas.

## Lições do EP18 "O galo" (bichos GLB que ele mandou) — aplicar sempre
- **Bichos GLB** (`roblox_ep18/src/beasts.js` + `glb18.js`): cada modelo é carregado, os nomes de osso são limpos (sanitize), a textura
  vira `lumTint` (luminância × cor) quando precisa trocar a cor, material FrontSide; cada bicho tem uma API de pose própria
  (`hen/chick/owl/griffin/dragon/ice/cerberus .pose({...})`) com animações procedurais nos ossos (andar, bicar, bater asa, rugir,
  dormir, acordar, espirrar). Tamanhos fixos por espécie definidos UMA vez (B = {...} no main.js).
- **`beastQA`** (main.js): pontos da malha deformada de cada bicho × personagens/obstáculos/chão → `BICHO_ENTERRADO`, `ATRAVESSA`.
  Bicho deitado/dormindo/pousando usa `settle: true` no `bput` (assenta o ponto mais baixo da malha no chão a cada quadro → nunca
  enterrado nem flutuando).
- **`sit15()` zera `root.position.y`**: quem senta em algo alto (bruxa na nuvem) recebe a altura DEPOIS do sit15 (a bruxa ficou no chão).
- **Árvore na frente da câmera**: `hideTree(x, z, r)` esconde a árvore da rua naquele plano (volta no reset do mundo). Se o QA diz
  `OCLUSAO/LENTE_TAPADA mundo 4.8×4.8` é copa de árvore.
- **Morro/terreno**: a câmera ficou DENTRO do morro em 4 cenas (ele "come" a borda do pátio). Conferir a borda de todo morro/domo contra
  as posições de câmera; afastar o morro em vez de remendar cena por cena.
- **Noite**: nuvens brancas viram azul-escuro (`U.cloudMats`), sol/hemisfério caem junto; personagem no escuro sempre com uma luz
  plausível (lua/poste) na frente do rosto.
- **Telhado**: personagem/bicho "no telhado" precisa estar DENTRO da laje (x/z conferidos); câmera abaixo da laje não vê quem está em
  cima — grua subindo até acima do telhado.
- **Inserts pequenos (relógio, LED)**: se duas coisas não cabem acima da legenda, mostrar só a principal em close.

## Lições do EP19 "Mãos grudadas" + EP20 "Voz da meia-noite" (feitos em paralelo, pastas separadas)
- Dois vídeos ao mesmo tempo: uma pasta por episódio (`roblox_ep19`, `roblox_ep20`), nada importado de uma na outra; render de um
  só depois do outro terminar (2 processos no máximo).
- **Cachorro GLB** (`dog20.js`/EP19): modelo arredondado com coleira e plaquinha dourada; texto gravado na plaquinha = CircleGeometry
  filha da placa com textura canvas e UV invertida nos DOIS eixos (`repeat -1` + `offset 1`) — senão sai espelhado/de cabeça pra baixo.
- **Noite**: rosto no escuro = `lampKey(p)` (PointLight posicionada no bulbo do poste mais próximo) — luz com fonte real, nada de fill.
- **Árvore tapando a câmera**: `hideTree(x, z, r)` com raio grande (~7,5): as esferas da copa ficam deslocadas do tronco.
- **Deitados na cama**: os dois DE COSTAS com a cabeça virada um pro outro (de lado o cabelo tapa o rosto); cartola inclinada PRA TRÁS
  apoiada no travesseiro (pra frente tapa o rosto); abraço com o braço de cima (`hugL`); câmera DE CIMA sobre os rostos
  (largura visível no vertical: fov 50 a ~8 un. cabe ~4 un. → os dois rostos). "Travesseiro na cabeça" = sentado com as mãos nas laterais.
- `x.lensOk` é SEMPRE um `Set` (array quebra o qa15). Blob segurado com as duas mãos: `allow: new Set([nome])` (hold 'RL' não existe).
  Abajur cônico aberto (DoubleSide) acusa CAMERA_DENTRO de baixo: marcar `userData.lensOk = true` na malha.
- Cozinha/cômodo herdado de outro episódio: conferir os móveis extras (cadeira no meio do caminho) e remover no set do episódio.
- `faceShot` pode jogar a câmera pra fora de cômodo pequeno: conferir contra os limites do `room` (z de −d/2+cz a d/2+cz).
- Insert de papel/folha: câmera de frente com a folha virada π; calendário de folha precisa de plano de fundo (verso) pra não sumir de lado.
- Barramento de efeitos: o volume antes do compressor depende do episódio (EP19 4,8; EP20 6,6) — SEMPRE medir: média 16–18 dB abaixo da voz.

## Lições do EP21 "Espantalhos" + EP22 "Pensamentos" (feitos em sequência, pastas separadas)
- **Reset de personagem/criatura entre cenas** volta TUDO (inclusive `body.visible = true`): o espantalho que sumia numa cena
  continuava invisível nas seguintes.
- **Prop acima da cabeça** (colírio, objeto erguido): o braço R15 tem alcance fixo — prop logo acima do punho e a cabeça inclinada
  pra trás, nunca o prop "esticado" acima do alcance (mão sai do prop).
- `sb.sh`: nomes de cena só com minúsculas/underscore (`janela_s`), senão o regex não acha a cena.
- Criatura vista pela janela de dentro de casa: câmera dentro do cômodo, janela no centro do quadro, luz fria de lua no corredor
  (`corrMoon`), nada de luz de estúdio. Cerca/estrutura longa (`fenceRun`) conferida contra celeiros/casas (não atravessar).
- **Balão de pensamento 3D** (`roblox_ep22/src/props22.js thought()`): nuvem de esferas achatadas + texto Montserrat auto-quebrado,
  billboard, pop com mola; emissive baixo (0,1) senão estoura em sala clara. Posicionar ATRÁS/ao lado da cabeça e conferir que não
  corta no topo do quadro (encolher `sz` ou baixar o alvo da câmera). Multidão de balões = instâncias pequenas (`crowdThoughts`).
- **Sala de aula (carteiras em fileiras)**: o encosto da cadeira da frente tapa tudo de trás → câmeras pelos corredores (x≈0 / −4,6)
  ou de frente e um pouco acima; dois alunos em fileiras seguidas = câmera baixa NA FRENTE e deslocada ~2,7 no x (os dois rostos
  aparecem um acima/ao lado do outro); quando um vira pra trás pro outro = plano por cima do ombro de quem está atrás.
  Plano lateral de longe pra mostrar duas fileiras fica minúsculo no vertical — não usar.
- Pegou no QA completo e não nos stills de 50%: câmera dentro de poste/cadeira/parede só em parte do plano, copo batendo no braço
  quando o corpo inclina (tosse), alvo saindo do quadro no fim do push-in. Rodar `chk.sh` no vídeo inteiro SEMPRE.
- Comida grande na carteira vista de frente vira "discos flutuando" — mostrar no balão/expressão em vez de prop esquisito.

# ======================= NOVO MANUAL DE ESTILO (22/12/2026) — VALE MAIS QUE TUDO ACIMA QUANDO HOUVER CONFLITO =======================
Ele mandou 13 referências e um manual: os vídeos estavam flopando e diferentes das referências. Auditoria com números em
`roblox_base/ANALISE_REFERENCIAS_v4.md` (ler ANTES de qualquer vídeo Roblox). Estilo pode ser igual; personagens, nomes, logos e
mundos são sempre nossos (não copiar o boneco de chapéu verde nem o nome dele).
1. **Dois modelos base, sempre diferentes.** MASCULINO (o PROTAGONISTA usa este): quadrado, mais fino que o bloco original e sem virar
   palito: tronco 1,50, braço 0,75, perna 0,75 (cabeça 1,24, altura de sempre), quina com chanfro leve. FEMININO: tronco 1,35 no ombro e
   1,24 na cintura, braço 0,47 roliço, perna 0,66. Proibido o bloco largo original e proibido o corpo fino/musculoso antigo
   (`heroStd` com body 'masc'). Identidade do herói continua: pele branca, regata vermelha, calça preta, cartola azul.
2. **Material fosco**, sem brilho de plástico molhado na roupa/pele. **Sombra nunca preta** (pixels quase pretos < 1–2%, inclusive à noite),
   sombra colorida, contraste menor, contorno de luz sutil separando o personagem do fundo.
3. **Névoa em camadas** em todo cenário aberto; longe = claro e azulado (ou na cor do clima).
4. **Paleta por vídeo:** 2–3 cores dominantes no mundo; cor forte reservada pro herói e pro objeto mágico. Não encher tudo de primárias
   nem xadrez/amarelo/vermelho em todo cômodo. Alvo: saturação ~0,47, brilho ~0,56 de dia.
5. **Um mundo original por vídeo**, low-poly estilizado e denso (prédios, árvore geométrica, props, névoa). Nada realista tipo milho detalhado.
6. **Câmera:** ~60% push, ~20% pull, ~15% parado; push ~8%/s; mudar ângulo e tamanho a cada corte; ação no terço do meio.
   Plano de 1,2 a 2 s (mediana ~1,5); até 4 s se a ação pedir. Tremor leve só em impacto.
7. **Animação:** preparação, ação rápida, rebote; impacto com flash curto, anel, poeira e peças voando. Rosto troca na sílaba.
8. **Criaturas** grandes com contraste de escala e olho emissivo permitido (a proibição de olho vermelho era do canal FNAF).
9. **UI no mundo:** número de poder, placar, relógio, placa curta. **Legenda:** 1 palavra (máx. 2), minúscula, sans extra-bold branca
   (Montserrat 900), contorno preto grosso; palavra de IMPACTO em vermelho (~10–15% das palavras; amarelo só se ele pedir).

## DECISÕES DELE DEPOIS DO MANUAL (22/12/2026) — REGRAS FIXAS
- **Legenda: TODA BRANCA, sempre** (ele não gosta de palavra importante vermelha; revoga o "vermelho de impacto" do item 9). Fonte = a MESMA das
  referências: **Montserrat 900, minúscula**, contorno preto arredondado grosso (25% do corpo), tamanho 0,083 da largura, y 0,705. A animação
  continua sendo o NOSSO pop/aproximar. "Não gosto de fonte quadradona." (`roblox_ep23/src/subs.js`)
- **Narração de TODO vídeo:** cortar os silêncios (`roblox_ep01/cut_silence.py`, só silêncio de verdade) e depois **`atempo=1.12`** (mantém o tom) +
  cadeia de voz; `alimiter` com `level=disabled`. Transcrever o áudio FINAL. (Revoga o "não cortar" do EP17.)
- **O herói PODE trocar de roupa** conforme o mundo da história: cabeça branca + cartola azul ficam sempre. Se o vídeo envolver cabelo, o cabelo dele
  fica EMBAIXO da cartola, sem bugar.
- "Quero que CLONE o que esse canal faz e o estilo": o EP23 (`roblox_ep23`) é a nova base pra copiar (corpos moc/fem/forte/magro em realbody.js,
  materiais foscos, sombra levantada, névoa, contorno de luz).

## Lições do EP23 "O poço" (base nova; aplicar sempre)
- **Cor da roupa pintada (outfit.js `hex()`)** é sRGB; o antigo gravava linear e toda roupa saía escura. Copiar sempre o `outfit.js` do EP23.
- **Checagem do vídeo inteiro em ~45 s:** `chk.sh` liga o `window.USE_BVH()` (src/vendor/bvh.js, three-mesh-bvh) só no modo check: mesmos raios, muito
  mais rápido. Rodar depois de TODA mudança. `scenechk.mjs . <set>` roda um cenário por processo, em paralelo.
- **Cor sem estourar o herói:** a passada final tem "vibrance" (sobe só o que está lavado; o vermelho do herói fica igual). Pedra cinza-lilás ficou pálida
  (sat 0,20): cenário precisa de cor própria já no hemisfério e na névoa.
- **Plataforma redonda:** `put()` sobe o personagem sozinho no degrau (senão o pé afunda).
- **Pendurado em algo:** girar em volta da MÃO que segura (não do pé) e corpo de frente pra câmera; de perfil o rosto some atrás do braço.
- **Carta com texto na mão:** o texto fica acima da linha da legenda (y 0,705), senão a palavra cobre a frase.
- Poeira de impacto clara em cena escura vira "bola branca": `amt` 0,3 e tamanho pequeno.

## NARRAÇÃO — VOZ NOVA (a partir do EP24, 22/12/2026) — REGRA FIXA (substitui os números anteriores)
- Script pronto: `roblox_ep24/prep_voice.sh` + `cut_silence.py` (copiar pro episódio). Entrada `assets/voz_original.wav` → saída `assets/voz_final.wav`.
- **Tirar TODOS os silêncios** (pausa ≥ 0,12 s vira 0,07 s, limiar −36 dB; esta voz tem mais pausas) e **velocidade `atempo=1.11`** (antes 1.12).
- **Altura igual à da narração antiga, sem estourar:** média ≈ −14,4 dB, −14,1 LUFS, pico ≤ −1 dB. A voz nova oscila mais de volume e tem mais grave:
  nivelar (dynaudnorm leve) e tirar um pouco de 130 Hz antes da cadeia de voz. Sempre medir contra `roblox_ep23/assets/voz_final.wav`.
- Transcrever o áudio FINAL e conferir palavra por palavra com o roteiro (corte de silêncio não pode comer palavra).
- Feedback do EP23: gostou bastante; pediu **formas e texturas ainda mais fiéis às referências** nos próximos.

## Lições do EP24 "O monstro da montanha" (aplicar sempre)
- **Criaturas (ele reprovou a v1: "lixo", "gordo", dentes feios):** monstro = malha contínua ESCULPIDA (SDF offline → SkinnedMesh, `bake_monster.mjs` +
  `src/monster24.js`), corpo musculoso de monstro (ombros largos, cintura fina, garras), nunca gordo nem feito de peças soltas. Dentes grossos em cone com
  degradê saindo da gengiva, olhos de fogo com pupila em fenda, sobrancelha pesada, espinhos com ponta clara. Referência de nível: o vídeo do dragão dele.
  Mostrar o lab da criatura (frente, 3/4, perfil, boca aberta) antes das cenas.
- **Checagem do vídeo inteiro em ~45 s:** pele com ossos (SkinnedMesh) e multidões/bolinhas instanciadas fora dos raios do QA (`raycast = () => {}`); o monstro
  é testado por esferas (`monQA`). Sem isso, cenas com o monstro custavam 380 ms/quadro só na checagem.
- **Mureta/varanda alta dentro de um salão:** câmera a mais de ~14 un. do grupo entra na parede da mureta. Puxar o grupo pra longe da parede em vez de cortar distância.
- **Bandeirinhas e varal de luz** entre a câmera e um personagem alto passam em cima dos olhos: pendurar ATRÁS dele.
- **Respingo de água:** tamanho, ângulo, altura e atraso de cada gota sorteados (`hsh`); espiral regular vira "cilindro de bolinhas".
- Prop de mão perto do rosto (pipa, balde, espada): alvo do IK em y ≤ 1,9 e à frente; acima disso tapa a boca ou os olhos.
- Mesa de jantar: câmera um pouco de cima (y 0,24–0,3), senão copo e prato tapam o rosto.

## NOME DO CANAL (REGRA FIXA dele, 22/12/2026)
- O canal se chama **NUKZI**. NUNCA escrever "Breninho" em nada do vídeo (placas, entalhes, telas, crachás, letreiros, nomes de arquivo novos).
  Se a história mostrar o nome do protagonista, é NUKZI.
- **Cordas, fios, cabelos, roupas, objetos pendurados: física de verdade em TODO vídeo.** Frouxo faz barriga e balança com atraso; esticado fica reto e
  vibra; a ponta fica sempre presa no ponto certo (costas, mão, prego) e nunca atravessa rosto, corpo ou cenário; nada de corda "dura" ou cortada no ar.

## Lições do EP25 "O fio" (aplicar sempre)
- **Abertura espantosa (pedido dele):** começar de LONGE e do alto, com a imagem que explica o mundo inteiro (cidade vista pelo buraco das nuvens com milhares
  de fios), e mergulhar num movimento só até a pessoa. O quadro 0 já tem que ser bonito: nunca branco/nuvem tapando mais de um terço, névoa afastada no começo.
- **Movimento das referências (microquadros):** corpo inteiro dobra (tronco, quadril, joelho), passada larga, câmera que viaja junto, peças de roupa em 3D
  (capuz, punho, barra, gola), dobras suaves e sombra de contato.
- **Fios/cordas (`strings25.js`, `16_ep.js`):** o quadro roda 3 vezes (0,12 s atrás, câmera, final) e o atraso da base vira curva no fio; feixe preso na mão é
  calculado DEPOIS da última pose (`BQ` em `strs()`); fio que passa pela borda do piso é dividido na borda; fio perto da câmera some ou é tirado da cena.
- **Escalar corda:** a corda passa do lado de uma perna, e a coxa desse lado fica atrás dela (só o joelho dobra). O QA NÃO testa fio contra corpo: conferir em close.
- **Quadro preto = NaN** no shader espalhado pelo bloom/AO: proteger divisão/normalize e usar as passadas `clean1()`.
- **Casas vizinhas** têm escala com diferença mínima (`HN`) pra nunca dividir o mesmo plano na esquina.
- `CAMERA_DENTRO_GEOM` com poucos raios num quadro só é fresta de malha: olhar o quadro antes de mexer (`insideMin` = 4).

## Lições do EP26 "A queda" (aplicar sempre)
- **Render em 3 processos** (`rall.sh`, retomável): ~2,3 quadros/s no total, 2 min de vídeo em ~28 min. Dá pra montar o próximo episódio enquanto ele roda.
- **Queda livre:** corpo de cabeça pra baixo com braços abertos, cachecol/roupa puxados pra CIMA, linhas de vento, chão crescendo; a câmera cai junto.
- **Multidão no ar ou na rua** = `people()` (instâncias com poses prontas), espaçada e em formação legível (V, anel), nunca um bolo de gente.
- **Efeitos:** medir sempre a média do barramento; o pré-ganho do `mux.sh` muda por episódio (no EP26 ficou 5,6).

## QUALIDADE DE IMAGEM (REGRA PROFISSIONAL FIXA, pedida depois do EP26, 22/12/2026)
Ele apontou: "de longe ou de perto, as coisas perdem a qualidade; quando foca em um personagem, o resto fica feio, meio borrado". Também notou bugs e
cenas toscas. Vale pra TODO vídeo e revoga qualquer regra antiga de fundo desfocado/DOF:
- **Sem desfoque de fundo, nunca** (`bokeh.enabled = false`). O personagem se destaca por luz, cor, contorno e névoa leve, não por borrão.
- **Render em resolução cheia** (`RS=1`, 1080×1920 nativo), sem renderizar menor e ampliar. Prazo não justifica imagem mole.
- **Bordas lisas de longe e de perto:** cena desenhada com MSAA 4x (`msRT` no main.js; o antialias do canvas NÃO vale dentro do composer) + nitidez leve
  no passe final (com limite, pra não criar halo).
- **Texturas** com o dobro da resolução (`canvasTex` do kit, K=2) e anisotropia 16. Textura esticada ou mole em close = refazer.
- **Quadros JPG 98 e vídeo final em 2 passadas no maior bitrate que couber em 100 MB** (~5,7 Mbps pra 2 min; `enc.sh`).
- Conferir recorte 100% (sem reduzir) de um close, um plano médio e um plano aberto antes do render; folha reduzida esconde esse defeito.
- Cena tosca: olhar cada corte e perguntar se tem vazio, objeto tosco em close ou pose sem sentido; se tiver, refazer antes do render.

## Lições do EP27 "Três e doze" (aplicar sempre)
- Pipeline de imagem novo aprovado na conferência: nativo 1080×1920 + MSAA + `enc.sh` 2 passadas a 5700k → 2:06 de vídeo = 94 MB por arquivo. Vídeo mais longo: baixar `BR` (~5000k pra 2:21).
- Água/fundo do mar: superfície e cidade sempre com cor própria (azul-turquesa + casas creme/rosa) e uma luz quente perto do herói, senão tudo vira azul lavado.
- Efeitos: pré-ganho 5,0 no `mux.sh` deu média −28,9 dB (14 dB abaixo da voz). Medir sempre.

## Lições do EP28 "Andar cem" (aplicar sempre)
- **Luz quente + parede laranja/vermelha = tudo da mesma cor.** Interior com luz quente pede parede fria (azul/teal) e o herói de vermelho se destaca. Conferir na folha geral, não cena por cena.
- **Tampa de caixa/objeto claro embaixo de luz de teto estoura:** conferir em tamanho real antes do render (luz da cabine 36, não 90).
- **Mão enorme de monstro segurando placa, caixa ou pizza tapa o que a cena precisa mostrar:** alvo da mão bem pra fora e abaixo do objeto (±3 un.), nunca no centro.
- **Prédio/torre vista do alto:** no quadro 0 a névoa fica longe e sol/hemisfério 30% mais baixos, senão a imagem nasce lavada.
- **Neve:** `tint(0.84, 0.95, 1.1)`, senão fica cinza-clara.
- Parede atrás de porta de elevador precisa do vão recortado (cabine atrás dela).

## Lições do EP29 "Seis na nave", EP30 "A tampa do reino" e EP31 "A casa com pernas" (aplicar sempre)
- **Abertura aérea que desce:** o caminho da câmera passa por CIMA de casas, arcos e árvores e só desce em pé no vão da rua. `chk.sh` acusa `CAMERA_DENTRO_GEOM` no trecho.
- **Resumo da checagem:** `python3 logsum.py` depois do `chk.sh` mostra uma linha por cena com o trecho e a posição na tela do erro. Corrigir tudo de uma vez e rodar de novo.
- **Quem anda na direção da câmera** que olha para +z precisa de `ry = PI`; senão a multidão anda de costas.
- **Nunca somar em propriedade que o quadro não zera** (`torso.position`, `flor.scale`): o valor acumula e o personagem sobe a cada quadro. Usar `hip.position` ou zerar no `resetWorld`. O still isolado NÃO mostra isso; só a checagem em sequência.
- **Corda, varal ou cortina nunca passa na frente do personagem principal.** Barba, gola e joia do mesmo personagem: conferir em recorte 100% (gola furando a barba só aparece em close).
- **Interior com luz quente e parede azul/teal** (lâmpada fraca, 60) deixa o herói vermelho destacado; luz forte perto do rosto branco apaga a expressão.
- **Cômodo:** deixar ~7 un. a mais atrás da câmera e nenhum móvel na parede que ela usa; assim cabem dois personagens no quadro vertical.
- **Casa ou objeto vivo** (`houses31.js`): corpo inclina, pernas com passada própria, fumaça que fica para trás, janelas que "olham". Dois tamanhos muito diferentes no mesmo quadro = câmera baixa com lente aberta (70 a 76).
- **Neve ou partícula perto da lente** vira bola branca: `farOnly()` esconde o que está a menos de 7 un.

## Lições do EP32 "O museu de cera" (aplicar sempre)
- **Nunca somar em posição de junta** (`head.position.y += ...`): a cabeça foi subindo e flutuou acima do corpo depois de 88 s. O `reset()` agora devolve as juntas
  (`joints0` em realbody.js) e a checagem acusa `LOG JUNTA_SOLTA`. O still isolado não mostra; a folha final do vídeo mostra. Olhar a folha final inteira antes de entregar.
- **Corrigir só o trecho:** re-render dos quadros afetados (lista em JSON) e depois `post.sh` de novo.

## Lições do EP33 "O dublê" e do EP34 "O trem que volta" (aplicar sempre)
- **Gigante + humano no mesmo quadro:** câmera aberta e baixa, os dois em lados opostos, e a mão do gigante nunca entre eles.
- **Brilho/estrelinha** = estrela de 4 pontas fina (`twk`), nunca bolinha branca.
- **Faísca de freio** = lascas finas e compridas (octaedro 0,34 de largura por 2,9 de comprimento), escala perto de 1; grandes demais viram "palha". Saem para FORA da roda, na frente do para-choque.
- **Banco de vagão/ônibus:** a câmera cabe entre o personagem e o banco da frente (dist ~4,7 com fov 55 a 58); mais longe que isso entra no encosto.
- **Neblina ou parede crescendo na frente do trem:** câmera em cima do teto, olhando pra frente; de lado o trem sai do quadro vertical.
- **Vagão "cheio":** pôr gente também em pé no corredor; só as cabeças atrás dos bancos parecem vagão vazio.
- **Espera de render em segundo plano:** o `post.sh` precisa de `timeout` 7200000; com o padrão de 30 min ele é encerrado antes do render acabar.
- **Checagem de poucas cenas:** `ck.sh "cena1 cena2"` roda o QA contínuo só nelas.
- **Pessoa carregada no colo:** os braços dela ficam sobre a barriga e o corpo abaixo do queixo do herói; o braço de cima tapou o rosto dele e o QA não acusou. Olhar a folha final sempre.

# ======================= REGRAS FIXAS DEPOIS DAS 6 REFERÊNCIAS DE 23/12/2026 (valem mais que tudo acima em caso de conflito) =======================
Ele cobrou ponto por ponto. Análise com números em `roblox_base/ANALISE_REFERENCIAS_v5.md` (ler antes de qualquer vídeo).
1. **NENHUMA animação para no fim do plano.** Quem cai continua caindo até o corte (ou bate, esmaga, quica e reage); quem corre continua correndo; quem voa
   continua voando. Proibido congelar pose. A checagem automática acusa `LOG FIM_PARADO`, `LOG PAROU_NO_AR` e `LOG CONGELOU`: só renderiza com zero.
2. **Corrida lisa:** no máximo 2,5 ciclos/s, curvas de seno suave (`run3`/`walk3`), câmera acompanhando na mesma velocidade. `LOG TRANCO` acusa salto de junta entre quadros.
3. **Nada atravessa, nem o próprio corpo:** braço, mão, perna e pé do MESMO personagem são testados contra tronco, cabeça e coxas (`LOG SE_ATRAVESSA`), inclusive
   poses de figurante e gente sentada (mão em cima da coxa, nunca dentro).
4. **Abertura profissional:** quadro 0 no meio da ação, com o elemento fantástico na tela; 4 a 6 planos nos primeiros 4 s, cada um com causa e efeito.
   Proibido: lugar comum com câmera normal, anel/onda branca genérica, efeito de rebobinar barato.
5. **Som:** PROIBIDO bling, ding, sininho, celesta, twinkle, sparkle, chime, bip agudo, risadinha sintetizada e qualquer som de fala/murmúrio. **Nada de efeito em cima
   de fala.** Usar ar, impacto, tecido, madeira, metal grave, água, vento, trovão, multidão real. Preferir gravação real de domínio público (CC0/PD).
6. **Menos repetição:** cada vídeo tem mundo NOVO (arquitetura, chão, vegetação, céu e paleta próprios) e criatura NOVA (silhueta, cor, boca). O monstro esculpido do
   EP24 está aposentado. Antes de começar, comparar com os 3 últimos vídeos: se a cidade lembra a anterior, trocar.
7. **Rostos novos (`face35.js`):** cada expressão é um desenho inteiro no estilo Roblox das referências. Olhos ovais pequenos, traço de tinta com espessura variável,
   boca "O" vazada, sorrisão branco contornado, meia-lua com dentes. **Choro = gota de verdade escorrendo + rosto triste + gotas 3D no choro forte.** Proibido rio azul
   chapado, bolinha azul e o vocabulário antigo. Rosto troca seco na palavra, 1 a 3 vezes por plano, com a cabeça mexendo junto.

## Lições do EP35 "A nuvem" e do EP36 "Escola de vilões" (base nova: copiar o EP36)
- **Bug grave da multidão (corrigido em `kitcast.js`):** a pose de figurante era "assada" no meio da cena usando o MESMO boneco que estava atuando e zerava a
  posição dele por um quadro (câmera pulava). Agora a pose é guardada e devolvida. Copiar sempre o `kitcast.js` do EP36.
- **Conferir objeto grande por dentro e por fora:** casco de barco e tampa feitos com uma face só somem de um lado. Malha com frente e verso (ou casca dupla) e close antes do render.
- **Shader próprio** precisa de `customProgramCacheKey`, senão a água "vaza" para o chão.
- **Bigode, barba e óculos nunca escondem a boca:** a boca desce no desenho (`mdy`) e o bigode sobe quando o personagem sorri.
- **Mão, caixa ou carteira nunca na frente do rosto** (alvo do IK em y ≤ 1,4 quando o objeto é largo). Quem anda de perfil vira a cabeça para a câmera.
- **Se a fala cita um texto (etiqueta, placa), o texto aparece legível e acima da legenda.**
- **Olho de criatura feliz fica aberto** (pupila grande); pálpebra fechada em ciclope parece olho faltando.
- **Porta "encostada":** câmera do lado da maçaneta, para ver a fresta; quem espera atrás fica a mais de um raio da folha.
- **Grade, poste e mastro** nunca no eixo central do quadro.
- **Nomes de cena só em minúsculas** (senão a checagem pula a cena). `push` do `shot()` é por segundo. Ler `scenechk` com `grep -a`.
- **Sons:** biblioteca `roblox_base/rsfx2.py` + `assets/sfx_cc0` (domínio público). Falas ficam em `Q` e acusam `LOG SOM_NA_FALA`. Sinal de escola = campainha elétrica grave, nunca "ding".
- **Folha final com 3 momentos por cena (3%, 50%, 93%)** antes do render: `fast.sh` com `NP=4` faz o vídeo inteiro em ~7 min.
- **Peça escondida numa cena continua escondida nas seguintes** (`visible = false` em parte de prop): todo prop com partes precisa de `reset_` que devolve tudo.
  A foto isolada NÃO mostra isso. Depois do render, comparar os quadros do vídeo com as fotos aprovadas (diferença por cena) antes de entregar.

## Lições do EP37 "O Contador" e do EP38 "O bolso do gigante" (base nova: copiar o EP38)
- **Unha de mão gigante** = placa projetada na ponta real do dedo (raio contra a malha), nunca elipsoide encostado: elipsoide vira dente branco e lasca solta.
  Linha funda na palma parece ferida: não usar. Toda mão nova é conferida em close (punho, palma, garra) antes das cenas.
- **Gigante segurando pessoa** = punho com a pessoa de pé saindo por cima; pinça com dois dedos esconde o corpo.
- **Duas palmas ou dois dedos grandes juntos embaixo do quadro** formam desenho estranho: usar UMA palma, com gente cobrindo a borda da frente.
- **Rosto do gigante "feliz"** aparece inteiro, com o sorriso acima de qualquer borda; sobrancelha alta e olho aberto, senão parece bravo.
- **Grito do personagem** = boca `scream` + olho `angry`. Boca `shout` com olho apertado parece risada.
- **Brilho** = estrela fina de 4 pontas (nunca losango). **Fio de ouro** só aparece se a luz dourada for fraca (52, não 150).
- **Objeto importante (cachorro, tesoura, linha)** nunca na faixa da legenda nem cruzando o rosto.
- **Memória:** com um render de 3 processos rodando, no máximo 2 navegadores de teste; com mais que isso o sistema derruba processo.
- **`post.sh` espera qualquer `render.mjs frames`:** dois episódios ficam em fila, um só começa depois do `post.sh` do outro.
- **Choro em close:** só as lágrimas do rosto (desenhadas). As gotas 3D do `sob()` ficam enormes em volta da cabeça e viram "bolinhas azuis": não usar em close.
- **Partícula flutuante (fiapo, poeira, neve)** some perto da lente pelo shader (escala 0 a menos de 13 un.), senão vira "tábua" branca no quadro. Ver `fiapos` em mundo38.js.
- **Peça rígida sobre pele com ossos (unha, anel, garra):** a pele embaixo dela precisa ter peso 100% no mesmo osso, senão a peça afunda quando a mão fecha.
- **Conferir quadros do vídeo final em 480 px de largura**, além da folha pequena: foi assim que esses dois defeitos apareceram.

## Lições do EP39 "A montanha-russa", EP40 "Cidade no gelo", EP41 "O pior cupido" e EP42 "O chefão final" (base nova: copiar o EP42)
- **Rosto branco lava fácil:** luz de rosto (`keyL`/`keyF`) entre 9 e 14 e lâmpadas de cenário fracas (até ~18) à noite. Acima disso a expressão some.
- **Abertura nunca com céu pálido:** os primeiros 4 s usam um clima próprio, vivo (céu azul forte, nuvem colorida). Olhar o quadro 0 em 360 px de largura antes de entregar.
- **Papel, contrato ou placa na mão:** inteiro acima da legenda, sem entrar no chão; as mãos seguram as pontas por TRÁS da folha (senão os dedos furam o texto).
- **Porta aberta na fachada:** fundo do vão brilhando e NA FRENTE do plano da parede (0,05), senão cintila.
- **Quem voa ou é arremessado** nunca começa perto da lente (vira capacete gigante cortado): começar a pelo menos 7 un. dela.
- **Quem está deitado** também respira e mexe (`deita` já faz), senão acusa `CONGELOU`.
- **Poeira de impacto:** `n` 30 e `sz` 0,16; mais que isso vira "bolinhas".
- **Oclusão falsa:** `cameraCheck` usa `traverseVisible` (peça escondida não tapa ninguém).
- **`chk.sh` com `HALF=1`** roda 2 processos por vez quando já existe um render em andamento.
- **Conferir a folha do render contra a FALA:** no EP42 a frase era "castelo de lava" e a lava não aparecia; no EP40 "monstro no lago" mostrava o bicho de lado e escuro.
  O nome falado tem que estar visível e reconhecível no quadro (criatura de frente, com os olhos e a boca).
- **Personagem de apoio atrás do principal** nunca com o rosto cortado na borda: recuar no fundo até caber inteiro, em vez de deixar metade fora do quadro.
- **Quem voa pelo cenário** continua no quadro o voo inteiro (arco baixo): conferir em 6 momentos do plano, não só em 3.

# ======================= REGRAS DEPOIS DAS 7 REFERÊNCIAS DE 24/12/2026 (valem mais que tudo acima em caso de conflito) =======================
Análise com números em `roblox_base/ANALISE_REFERENCIAS_v6.md` (ler antes de qualquer vídeo). Ele disse que os cenários melhoraram muito e que falta ANIMAÇÃO e DETALHE.
1. **Palavra importante da legenda em VERMELHO de novo** (revoga "toda branca"): `redwords.js`, ~12 a 15% das palavras, nunca duas coladas.
2. **Borrão de movimento real sempre ligado** (`mblur.js`). Continua proibido desfocar o fundo.
3. **Corpo dobra em curva** (`bend.js`) e **ninguém em pé com duas pernas retas** (`stance`): quadril de lado, joelho solto, tronco em "C" ou "S".
4. **Estalo e segura:** a pose muda em 2 a 4 quadros e depois segura com deriva. Nada de gesto em rampa lenta. Puxão e sacudida se repetem a cada ~0,17 s.
5. **Cada plano é uma corrente de causa e efeito** (3 a 5 batidas em 1 a 2 s) e os personagens agem uns nos outros (puxar, empurrar, dar, carregar).
6. **Corte mais rápido nos shorts:** mediana ~1,0 s (10% dos planos com 0,3 a 0,5 s).
7. **Piso interno polido ou molhado reflete** personagem e luz (`reflect.js`). Câmera inclinada (6 a 12 graus) na tensão, plano de cima, close extremo de mão, pé e objeto.
8. **Vídeo longo:** 16:9 1920×1080, legenda baixa e centralizada; render por plano e retomável (`longo_01/fila3.sh`, depois `join.sh`), checagem em partes
   (`qaall.sh`, `ckr.sh`). Narração pesada chega pela pasta do Drive que ele mandou.

## Lições do SHORTS 43 "Preso por engano" e do LONGO 01 (base nova: copiar o `roblox_ep43`)
- **Render por cena** (`fila3.sh` + `join.sh` + `enc.sh` + `mux.sh`): 1:55 de vídeo em ~1 h com 3 processos; corrigir uma cena = apagar só o mp4 dela e rodar `render.mjs fila` com a lista.
- **`scan.py` no vídeo inteiro antes de entregar:** pegou luz piscando quadro a quadro (seno rápido virando liga/desliga). Lâmpada falhando = 1 ou 2 quedas suaves de ~0,2 s por cena.
- **Luz de efeito (batida, faísca) nunca reaproveita a luz do cenário** (`fl`, `kl`): ela apagava a lua por meio segundo. Usar uma luz própria (`P.ond`).
- **Legenda sem aspas** (`clean()` tira `"“”`).
- **O objeto que a fala cita tem que aparecer de verdade** (garra no nariz estava atrás do corpo do lobo): conferir cada substantivo da frase no quadro.
- **Personagem de apoio ao fundo:** recuar em z até rosto e mão caberem inteiros também no fim do punch-in.
- Um render longo + folhas + encode ao mesmo tempo trava a máquina: pausar o render (retomável) para fechar uma entrega.

# ======================= REGRAS DEPOIS DO SHORTS 43 v1 (25/12/2026) — "TEM ERROS! ... CHECAGEM COMO REGRA PRA TODOS OS PRÓXIMOS" =======================
Ele pegou: intro fraca, herói correndo sem sair do lugar, coisas cintilando, multidão ajoelhando/correndo com troca seca de pose e fantasma cintilando
e sem partes do corpo. Cada erro agora tem uma checagem automática. **Nada é renderizado sem zero em todas** (`ckall.sh` + `render.mjs zf` + `flicker.py`):
1. **`LOG ESTEIRA` / `ESTEIRA_MULTIDAO`**: a passada tem que cobrir chão de verdade (corrida ≥ ~5 un. por ciclo, andar ≥ ~2,5, vezes a escala e a amplitude).
   Corrigir com `python3 gaitfix.py out/ckr_*.txt` (grava `src/gait.js`) ou aumentando a velocidade. Nunca travar a câmera no corredor sobre chão liso: chão
   com desenho (losangos), coisas passando e câmera que se deixa alcançar.
2. **`LOG TROCA_SECA`**: figurante nunca troca de pose de um quadro pro outro. Usar `pz(a, b, k)` (mistura), `ondaP` (vai e vem) e `corP` (corrida em 32 fases).
3. **`LOG SUMIU`**: figurante não aparece nem some dentro do quadro. Proibido filtro de lista que dependa do tempo; o filtro usa só a posição inicial.
4. **`LOG TREMIDEIRA`**: tremor no máximo a ~4 Hz (26 rad/s). Acima disso vira piscada, ainda mais com borrão de movimento.
5. **`LOG ZFIGHT`** (`node render.mjs zf <parte> <partes>`): desenha o mesmo quadro com outro plano próximo da câmera; o que muda são duas peças no mesmo plano.
6. **`flicker.py video.mp4`** no vídeo final (pixels que alternam A-B-A) e comparar com a versão anterior.
7. **Fantasma/transparente**: corpo OPACO que mistura a imagem do cenário sem ele (`GBG` em monstros.js). Nunca `transparent` + pré-passada (abre furo e costura).
8. **Braço/joelho muito dobrado** (`bend.js`): a peça de cima perde a disputa de profundidade (`aPush`) e as sobras na junta encolhem. Sem retalhos na manga.
9. **Luz falhando** = quedas suaves de ~0,2 s, nunca seno rápido virando liga/desliga.
10. **Intro**: quadro 0 com o herói grande já fugindo ou caindo, perigo encostando nele (soco que quebra o chão), corte em ~0,7 s com continuação da ação (pulo),
    e só depois o lugar. Conferir em 12 quadros seguidos do primeiro segundo.
11. Ao trocar código por script, conferir que a troca aconteceu mesmo (um `if já existe: pula` deixou o filtro antigo no lugar).
12. **`polygonOffset` nunca em material compartilhado**: clonar o material da peça antes (`own()` no main.js). Num material do cenário inteiro, toda face
    de perfil vira risco de 1 pixel piscando por cima do que está na frente (aconteceu e foi pego só olhando um recorte 100% de grade e cadeado).
13. **Peça móvel grande** (porta de cofre que rola): sai para a frente e rola na frente dos pilares; nunca no mesmo plano da face deles.
14. **Rosto sempre legível**: borrão de movimento na cabeça é só 28% (`userData.rosto`). Reflexo do chão passa por suavização (sem pontilhado).
15. Mistura de pose tem que começar e terminar IGUAL às poses das pontas (checagem acusa `POSE INVALIDA`).
16. **`LOG SOBREPOSTOS`**: dois figurantes no mesmo lugar (piscavam trocando de cor). O motor (`afasta` em props.js) separa todo mundo sozinho; a checagem confirma.
17. **Checagem que caiu não é zero**: `ckall.sh` avisa `CHECAGEM CAIU (refazer)`. Refazer a parte antes de confiar. Com render rodando, `NP=1`.
18. **PERNAS E JUNTAS (ele pegou: "a perna fica dando tremidas e cintilando praticamente o vídeo todo")**: `LOG PERNA_TREME` mede joelho, pé, quadril e
    mão em pixels da tela e acusa vai e vem em quadros seguidos. Causa: a pose solta (`stance`) ligava e desligava num quadro só a cada respiração. Toda pose
    automática entra por PESO contínuo (`stanceOn` em act.js), nunca por `if`; e perna nunca fica 100% reta. No desenho da junta (`bend.js`): as duas metades
    com a mesma largura, ponta escondida sempre perdendo a disputa de profundidade, vão entre as pernas ≥ 0,06, relevo do pano sumindo de lado.
19. **Antes de renderizar, recorte 100% das PERNAS e dos COTOVELOS** (em pé, agachado, sentado, correndo; dois quadros seguidos). A checagem de números não vê lasca.
    Recorte do ffmpeg que passa da borda da imagem é deslocado sozinho: conferir a conta.
20. **Quadril:** a frente da bacia e a da coxa ficam quase no mesmo plano; a coxa vence sempre (`aPush` na bacia, bend.js). Depois do render, olhar 5 quadros SEGUIDOS em tamanho
    real de quadril, joelho, ombro e tornozelo em vários personagens (a ponta marrom que deslizava no quadril só apareceu assim), e medir salto de luz entre quadros vizinhos.

## Lições do fechamento do LONGO 01 (25/12/2026) — aplicar sempre
- **Peças soltas trocando de cor (destroços, pimenta, confete):** quando uma peça saía da lista, as outras herdavam a cor da vizinha e piscavam. Agora cada peça tem
  lugar fixo (`bits` em props30.js): peça morta entra como `[0, -999, 0, 0]`, nunca `continue`. Conferir com `node render.mjs cor 0 1 "cena1,cena2"` (mostra as cenas de risco).
- **Destroço em repetição:** cada peça reinicia no seu tempo e nasce/some encolhendo (`chapas` com `loop`); nunca todas de uma vez.
- **Cintilação no vídeo pronto:** `flowflick.py` (compensa o movimento) + `ffsum.py` + `ffsee.py` (5 quadros seguidos em tamanho real das piores cenas). Olhar o vídeo INTEIRO,
  inclusive o último quarto, antes de montar o arquivo final.
- **Quem senta:** a altura do assento entra uma vez só (`sit3` já soma); senão flutua. Lanterna girando no ar: facho apagado até a mão pegar.
- **Limite de envio: 400 MB por arquivo.** Ele prefere um arquivo só, mas NÃO aceita perder nada de imagem ("se mudar um pouquinho deixa quieto"): o longo fica em 2 partes. Nunca dizer que recomprimir "não muda nada". `longo_01/enc_full.sh` (H.265, arquivo único) só se ele pedir.
- **Disco:** ele autorizou limpar vídeos antigos. Depois de entregar, apagar `out/fr` e `video_noaudio.mp4` do episódio (só o que está fora do git: `git clean -xfdq -- caminho`).

# ======================= REGRAS DEPOIS DO LONGO 01 E DO SHORTS 43 (26/12/2026) — valem mais que tudo acima em caso de conflito =======================
1. **Monstro e figurante têm VISUAL ROBLOX.** Todos usam os corpos oficiais R15 (moc, fem, forte, magro) com cor lisa, rosto 2D no estilo dos nossos e acessórios
   3D simples e bem encaixados (chifre, orelha, antena, rabo, olho extra). Simples mas bonitinho. PROIBIDO: criatura esculpida realista, massa disforme,
   boca realista, monstro que não parece Roblox. Vale também para quem aparece só no fundo: "tem gente que vê".
2. **Figurantes nunca se mexem juntos.** Cada um com fase, ritmo, pose e rosto próprios (no mínimo 4 atuações diferentes no mesmo quadro), com animação fluida.
   A checagem compara a pose dos vizinhos (`LOG CORO`).
3. **Toque falado = toque de verdade.** "Dei a mão", "encostou no meu braço", "abraçou", "me levantou pela camisa": a mão ENCOSTA na superfície (0 a 0,1 un. de
   distância), sem afundar e sem ficar no ar. Usar o helper de contato e declarar o toque na cena: a checagem acusa `LOG NAO_TOCOU` (longe) e `LOG AFUNDOU` (dentro).
   A regra de "nada atravessa" nunca é desculpa para não encostar.
4. **Nada voando sem motivo.** Todo objeto está apoiado, na mão, pendurado ou caindo de verdade: `LOG VOANDO` (sem apoio) e `LOG ATRAVESSA_CHAO` (colher furando o chão).
5. **[REVOGADO em parte em 26/12/2026: ver o fim do arquivo] NUNCA baixar modelo 3D (nem móvel, nem objeto).** Ele testou e reprovou ("piorou muito a qualidade e a textura, abajur e retrato sobrepostos"). Tudo é modelado por mim:
   `src/moveis.js` (cama, criado, sofá, poltrona, mesa, cadeira, quadro, planta) + materiais com veio, relevo e costura em `base.js`; física bonita; nada sobreposto.
6. Vídeos em sequência: um por vez, terminando e entregando um antes de começar o outro.

## Lições do EP44 "A portinha nas costas" (base nova: copiar o `roblox_ep44`)
- **A checagem zerada não basta: olhar cada peça em tamanho grande.** Passaram pela checagem e só apareceram olhando: casco do barco com as faces do avesso e o pé saindo por ele,
  pé de cabra vermelho parecendo uma mangueira, parede azul lisa atrás da porta aberta, rosto escondido pelo cabelo de quem dorme.
- **Toque real:** `encosta(x, quem, 'R', alvo, malha, [fx,fy,fz], 1)`. Mão no ombro mira o topo do BRAÇO do alvo (`alvo.armR.mesh, [0,1,0]`), nunca o tronco ao lado da cabeça; quem toca fica ao lado
  (não atrás), para os dois rostos aparecerem. Abraço: cada um com o braço de trás.
- **Colisão entre personagens** agora mede a profundidade de verdade (`fundo` em kit.js), não só as caixas: toque leve passa, mão enterrada acusa.
- **Deitado:** menina de cabelo longo dorme de barriga para cima (`sup: 1`), menino de bruços com o rosto virado para a câmera e o braço do lado da câmera junto do corpo.
- **Sentado em barco/objeto fundo:** joelho mais aberto e tábua no fundo acima da linha da água.
- **Ferramenta de olho:** `fast.sh out/f "0.03 0.5 0.93" 0.25` no vídeo inteiro ANTES do render, sempre.
- **Vídeo montado com cena faltando (pego antes de entregar):** nome de cena com letra maiúscula era pulado pela lista e tudo depois dela adiantava 1,2 s, sem erro nenhum. Agora o
  `shotlist.py` para com `NOME DE CENA invalido` e o `quadros.py` (dentro do `post.sh`) confere os quadros de cada cena antes de montar. Depois de montar, conferir cada corte no arquivo final.
- Nunca ajustar a duração dos efeitos "para bater" com o vídeo: se não bate, está faltando cena.

# ======================= REGRAS DEPOIS DAS 4 REFERÊNCIAS DE 26/12/2026 (valem mais que tudo acima em caso de conflito) =======================
Análise com números em `roblox_base/ANALISE_REFERENCIAS_v7.md`. Ele disse que nossos personagens são "muito básicos" e que nas referências "é quase impossível apontar erros".
1. **Pode baixar modelo 3D de monstro/personagem e textura, mas só como BASE:** sempre remodelado e com textura nova, no nível das referências. Nunca colar o modelo cru.
   Móveis e objetos continuam feitos por mim. Só licença que permite uso comercial, com `assets/mon/CREDITOS.md` e a linha de crédito entregue a ele para a descrição.
2. **Linha de montagem de monstro (EP45, copiar):** malha base → `roblox_base/glb2skin.py` → `src/fur.js vest()` (veste no nosso corpo R15: poses, IK e checagens continuam valendo)
   → pelo em camadas ou escama → cabeça nossa com rosto desenhado → garras → roupa rasgada (`pano`). Elenco variado em cor, pelo, estampa e roupa.
3. **Um personagem ESTRELA por vídeo** com detalhe muito acima dos outros, e 3 a 5 cenários com ângulos bem diferentes.
4. **Efeitos sonoros mais fortes e mais frequentes:** 9 a 12 dB abaixo da média da voz (antes 14 a 18), cerca de 100 por minuto, estéreo, impacto grave na palavra-chave.
   Continua proibido bling, sininho, voz e efeito em cima de fala.
5. **Golpe:** pose segura ~0,4 s, golpe em 2 a 4 quadros, anel + estouro + destroços 1 quadro depois, consequência no mesmo plano.

## Lições do EP45 "O Bafo"
- **Olhar recorte em tamanho real de cada personagem em close antes do render:** apareceram emenda na frente da cartola (soldar as normais: `solda`), pelo com frestas (mais camadas de perto),
  cabeça furando a cartola amassada e bolinhas de poeira grudadas na lente. Nenhuma checagem automática viu.
- **Pelo entra em objeto abraçado:** o objeto fica 0,2 à frente do peito peludo.
- **Boneco/personagem de costas** precisa de detalhe nas costas (costura), senão parece rosto faltando.
- **Mão com mão:** o alvo é corrigido medindo a distância real (`distMao`, 6 voltas), nunca por número fixo.
- **Figurante chegando:** andar com desaceleração (`go` com `{ in: 0 }`), nunca corrida que para seca.

## Lições do EP46 "Eu desfaço nó" (base nova: copiar o `roblox_ep46`)
- **Mão que "encosta" sempre usa `encosta()`, nunca `reach()` para um ponto:** no pescoço do Aristides a mão ficou a 1,2 un. de distância e a checagem calou porque o toque não estava declarado.
  Olhar toda cena com a palavra encostar, segurar, abraçar ou enfiar em recorte grande.
- **Papel ou placa com texto igual à legenda:** o papel inteiro fica acima da linha da legenda.
- **Poeira perto da câmera** vira pedra gigante: `po(..., { ped: 0.3, sz: 0.05 })` quando a câmera está a menos de 6 un.
- **Personagem girando em volta de torre:** órbita estreita no x (cabe no quadro vertical) e funda no z, começando e terminando na frente.
- **Sombra de contato** de cada personagem numa altura própria (0,006 de diferença), senão duas sombras coladas cintilam.
- **Peças empilhadas ao acaso (tijolos)** sempre com profundidade e giro levemente diferentes.
- **`LOG LEGENDA_NO_ROSTO` (checagem nova em kit.js):** acusa a palavra da legenda passando por cima do rosto de um personagem principal. Causa comum: a câmera sobe antes do personagem
  pular (o alvo tem que seguir a altura dele). Cena de cambalhota rápida pode usar `c.legOk = true`.

# ======================= REGRAS DEPOIS DO EP47 E DO EP48 (26/12/2026) — valem mais que tudo acima em caso de conflito =======================
Análise em `roblox_base/ANALISE_REFERENCIAS_v8.md`. Base nova para copiar: `roblox_ep48`.
1. **Narração: `atempo=1.14`** e sem silêncios (`prep_voice.sh`; revoga 1.11 e 1.12). Transcrever o áudio FINAL.
2. **Textura em tudo:** nenhuma superfície de cor lisa. Mundo e roupa usam `src/tex.js` + `roblox_base/assets/tex` (CC0, cor nossa por cima). Avental, casaco e pano nunca são placa lisa.
3. **Efeitos reais:** `roblox_base/rsfx3.py` (os áudios baixam com `python3 rsfx3.py`; não vão para o git) + `score.txt`. Nada exagerado: sem risada alta, sem grito de multidão alto.
   Medir com o barramento do `mux.sh`: média 9 a 12 dB abaixo da voz. Mar, vento e chuva baixos.
4. **Câmeras:** dois planos seguidos nunca têm o mesmo ângulo e tamanho; um plano "de dentro" (barril, boca, urna, armário) e um de cima por parte da história.
5. **Estado que vaza de uma cena para outra:** todo quadro começa devolvendo TODOS os nós à pose inicial e tirando os cenários da cena. Depois do render, comparar o vídeo com fotos novas
   (`cmpfoto.py`) antes de entregar: a foto isolada não mostra esse erro.
6. **Papel, carta e placa:** o texto só aparece quando a fala chega nele; mão nunca em cima de letra; número contado vira plaquinha que salta quando é contada.
7. **Mão e objeto:** depois do IK, colar o objeto na mão com `cola(objeto, quem, 'R', desvio)`. Pôr o objeto num ponto e mandar a mão até lá deixou até 1,2 un. de vão, e a checagem não acusou.
8. **Empurrar pelas costas:** mão DIREITA de quem empurra encosta no lado direito de quem é empurrado (os dois olham para o mesmo lado). Trocado, os braços se cruzam no peito.
9. **Agachar (`crouch`)** desce o quadril exatamente o que o joelho dobra; senão o pé afunda no chão.
10. **Vestir ou mexer na roupa de alguém:** quem veste fica na diagonal da frente, não ao lado; braço ao lado do braço atravessa.
11. **Água:** nível na cintura, nunca no peito. Espuma e gotas pequenas perto da lente.
12. **Criatura do tamanho de uma ilha:** só ela no horizonte, câmera baixa, olho e boca sempre inteiros no quadro. Boca aberta de frente é o plano mais forte do vídeo.

## Lições finais do EP48 "A baleia" (base nova: copiar o `roblox_ep48`)
- **Multidão de fundo é o MESMO elenco da frente** (`longe()` em 17_ep48.js). O boneco simplificado de rosto duro (`CRW.far`) está proibido: ele aparece lá atrás e destoa.
- **Manga curta no corpo `forte` rasga em dente de serra** quando o cotovelo dobra: nesse corpo, sempre manga comprida. Conferir braço dobrado de cada figurante em recorte 100%.
- **Pele escura e luz de contorno:** o contorno claro deixava a pele quase bege. Agora ele enfraquece em cor escura (shader em cast.js).
- **Placa, cartaz ou papel na mão nunca passa na frente do rosto de quem segura:** segurar pelo lado de FORA, um pouco atrás do corpo. A checagem não acusa isso.
- **Interior de criatura** (boca, garganta) precisa de parede escura atrás, senão aparece um risco do céu pela dobra da mandíbula.
- **Mar:** espuma com ruído em duas direções (uma só fica quadriculada) e furo na água onde a boca abre.
- **Número da fala ("água no joelho", "na cintura")** é conferido medindo a altura no quadro, não chutado.
- **Pente-fino em tamanho maior DEPOIS do render** (1 quadro por cena com 330 px, 14 por folha: a folha de 200 px esconde defeito). Pegou, no vídeo pronto: cachoeira que era uma faixa reta
  pendurada na grama, borda grama/areia em escadinha, badalo atravessando o sino, cauda da baleia cortada na borda parecendo pedra voando, sombra serrilhada das cerdas e borda reta do mapa de sombra na água.
- **Cachoeira / água caindo:** copiar `src/cascata48.js` (paredão de pedras cortadas em planos, duas quedas com degrau, lago com espuma, névoa, plantas nas pedras). Linha entre dois chãos = curva de verdade
  (malha que segue a curva, `soloPraia`), com capim por cima, nunca células quadradas.
- **Sombra:** a caixa de sombra (`at`) cobre tudo que aparece na frente da câmera; faixa reta clara/escura no chão ou na água é a borda dela.
- **Bicho ou cauda ao fundo:** calcular o x pela direção da câmera, para aparecer inteiro no quadro vertical.

# ======================= BUGS QUE ELE PEGOU NO EP47 "A CARTA" E NO EP48 "A BALEIA" (27/12/2026) — REGRAS FIXAS, valem mais que tudo acima em caso de conflito =======================
Ele ficou triste: "a animação ficou boa", "gostei da evolução", "mas os bugs continuam". Não pediu para refazer esses dois vídeos.
**O que ele viu:** (EP47) vizinho recebendo a carta atravessando a varanda, que nem piso tinha; "me enfiei na casinha do Farofa": o herói atravessa a casinha e fica parado no ar balançando a perna;
língua do Farofa atravessando a própria boca; patinhas do Farofa atravessando o chapéu do Nukzi; cachorro mordendo o ar em vez da carta. (EP48) atravessadas e cintiladas leves.
**Causa achada no código:** em cenas difíceis eu DESLIGUEI a checagem (`airOk`, `supOk`, `obOk`, `noStance`, `noFrame`, `pode`, `ar`, `noCollide`) e depois tratei "zero logs" como prova. A cena `enfiei`
tinha cinco desligadas de uma vez, e a `morde` tinha `airOk` sem nenhuma checagem de contato entre dente e carta. **Zero com a checagem desligada não é zero.**
1. **Exceção não esconde defeito.** Usar só quando a ação pede (pulo de verdade), uma por vez, com o motivo escrito ao lado. Listar todas as exceções do episódio antes do render e olhar cada uma dessas
   cenas em 8 quadros seguidos, em recorte 100%. Se a cena só passa com exceção, a cena está errada: refazer a ação.
2. **Varanda, sacada, escada e palco têm PISO de verdade**, visível e registrado como apoio. Conferir por baixo e de lado: pés em cima do piso, corpo inteiro dentro do guarda-corpo, nenhuma perna atravessando a laje ou a grade.
   Altura solta (`supY`) sem uma malha embaixo do pé é proibida.
3. **Entrar em lugar apertado (casinha, caixa, armário, barril):** medir vão e interior contra o corpo ANTES. Se não cabe, fazer o objeto maior ou mudar a ação. Sequência: agacha, mãos no chão, cabeça passa pelo vão,
   corpo segue engatinhando apoiado em joelhos e mãos, e corta. Nunca corpo deitado no ar com pernas balançando. Paredes e teto do objeto continuam como obstáculo a cena toda.
4. **Bicho entra em TODAS as checagens, igual a gente:** patas, focinho, orelhas e rabo contra personagens, chapéu, cabelo, roupa e objetos. Pata em cima de alguém ENCOSTA na superfície (0 a 0,1), não entra no chapéu.
5. **Boca de bicho:** a língua fica dentro da mandíbula, acima dos dentes de baixo, e acompanha a abertura; com a boca fechada ela recolhe. Conferir em close fechada, meio aberta e aberta, de frente, 3/4 e perfil.
6. **Morder, pegar com a boca, lamber, comer = contato declarado,** como a mão: o objeto fica ENTRE os dentes no quadro da mordida, a mandíbula fecha sobre ele e o objeto fica preso ao osso da boca. Distância acima de 0,1 = erro.
7. **Atravessada ou cintilada "leve" também é bug.** Os avisos do `flicker.py`/`flowflick.py` são olhados em quadros seguidos no tamanho real; não basta supor que é movimento de câmera.
8. **No próximo vídeo, ANTES das cenas, criar as checagens que faltam:** `LOG BICHO_ATRAVESSA` (bicho x pessoa/chapéu/objeto), `LOG LINGUA_FORA`, `LOG MORDEU_O_AR`, `LOG SEM_PISO` (pé sem malha embaixo) e
   `LOG CHECAGEM_DESLIGADA` (lista toda exceção em uso). Testar cada uma nas cenas ruins do EP47 (`vizinho`, `enfiei`, `morde`): se ela não acusar o erro conhecido, ela não serve.
