# NUKZI — regras do canal (versão curta, só o que vale hoje)
Histórico completo, com o motivo de cada regra e lições por episódio: `regras/REGRAS_COMPLETAS.md`. **Não ler inteiro**: usar `grep` pelo assunto (espelho, porta, cama, água, gigante, trem, cabelo…)
quando a cena pedir. Em conflito, vale ESTE arquivo. Regra nova dele entra aqui, curta, substituindo a antiga; o detalhe vai para o arquivo completo.
Dois canais: **Roblox** (principal, pastas `roblox_*`) e **FNAF/Minecraft** (pastas `fnaf_*`, ver o fim).

## NOVA FASE (30/12/2026, "nosso novo estilo"; VALE ACIMA de tudo que contradisser abaixo). Pedidos: `regras/nova_fase/PEDIDO_30-12.txt` e `PEDIDO_30-12_v11.txt`; números: `roblox_base/ANALISE_REFERENCIAS_v11.md` (**ler antes de cada roteiro**) e `v10`
- **31/12, depois do EP60 (ler `roblox_base/ANALISE_REFERENCIAS_v12.md` inteiro antes do próximo roteiro; pedido em `PEDIDO_31-12.txt`):** abertura SAI BRUSCA no quadro 0 (`sai` em `cam11.js`, pico até 0,10 s, mundo aberto e lindo em ≤ 0,45 s; nunca segurar o rosto parado); rosto TRANSITA (olho abrindo, boca passando por tamanhos do meio), não troca seca (substitui a regra antiga); bigode bonito e com volume; **cabelo = modelo real do Roblox em `roblox_base/acervo/cabelos` (nunca tufo/mecha solta feita à mão, ele não gostou), cor natural, duro, com balanço leve no vento;** óculos/tiara nunca enterrados no cabelo; pratos e tudo que se bate ENCOSTAM de verdade e não atravessam a mão; sombra picada de folha não passa em quem corre; corpo mais solto. EP60 e EP61 não são refeitos.
- **BUGS DO EP61 (31/12; ele ficou decepcionado: "erros VELHOS que se repetem toda vez"; texto em `PEDIDO_31-12_bugs_EP61.txt`). PRIORIDADE MÁXIMA no próximo:**
  1. **Textura nunca borrada, travada ou cintilando** (tijolo do muro, caminho de pedra, grama). Causa achada: malhas instanciadas dividiam `prevInst` e parede parada ganhava velocidade falsa; corrigido em `mblur.js` (usar o do ep62). Abrir foto a 100% COM a câmera em movimento de muro, chão, telhado e grama antes do render.
  2. **Nada aparece do nada.** Objeto que o roteiro não pede não entra (cronômetro, placar). Se pede, já está no lugar desde o começo da cena/lugar ou nasce de uma causa vista (sai da mão, cai, entra pela borda). Ler a lista `LOG ESTREIA` de cada episódio. Etiqueta sai da boca do aparelho, gruda e fica; peça de objeto (porta do foguete) existe em TODAS as cenas dele.
  3. **Quem sai de um lugar tem lugar de verdade:** vão aberto, sala com fundo, piso e luz; a porta abre toda ANTES, a pessoa anda por dentro do vão, sem teletransporte. Janela de veículo = furo com vidro e interior, nunca disco azul colado.
  4. **Mão em papel segura pela borda** (polegar de um lado, palma do outro). Quem é erguido é segurado pelos lados do tronco.
  5. **Saia sentada/caindo: perna sempre embaixo do pano.**
  6. **Óculos por FORA do cabelo**, com haste encostada no aro e na orelha; ver em frente, 3/4 e perfil.
  7. **`noCollide` e `x.osso` não escondem mais nada:** `src/qa12.js` (`SURGIU SUMIU FUNDO_GENTE MAO_NO_PAPEL PORTA_CRUZADA CORPO_NO_OBJETO PERNA_SAIA`) roda sempre e não tem exceção. Zero de verdade antes do render.
  8. **ROUPA NUNCA BRIGA NEM VOA (31/12, flores da roupa das meninas voando e farpas no cotovelo):** flor, botão, pérola, crachá e bolso são ASSENTADOS na superfície real do pano (`prende()`, `flores()`, `perolasV` de `cast.js` do ep62; nunca `b.max.z` num corpo curvo) e a manga não solta lasca na dobra (`bend.js` do ep62, copiar de lá). `roupaQA` (`LOG ROUPA_VOANDO`) roda sozinha ao abrir; olhar todo mundo em 3/4 e perfil, cotovelo, gola e cintura, a 100% antes das cenas.
  9. **Cabelo espetado de fio fino PROIBIDO (31/12):** saíram do acervo; usar só os cheios e lisos ou cacheados.
- **Tirando o modelo de skin e a legenda, tudo BEM FIEL às referências (pedido dele).**
- **Acervo liberado por ele (31/12): `roblox_base/acervo/LEIA.md`** — cabelos, 30 carros com porta que abre, 203 objetos, 37 monstros (só base, remodelar). Usar para encher e enriquecer o cenário; crédito do que for usado vai para ele pôr na descrição.
- **Base para copiar: `roblox_ep65`** (rodar `cp` sem `out/`). Um vídeo por vez, entregar e só então começar o outro.
- **Câmera: rápida e em movimento CONSTANTE, sem picos** (as nossas eram "brutas"). Voos longos em sino de 0,5 a 1,15 s (`CAM` + `k_`, `cam11.js`), um emendando no outro, nunca parada; 25 a 30 cortes/min. `ritmo.sh` antes do render: picos ≤ 75/min, 97% ≤ 4, parada ≈ 0, maior pausa < 0,3 s. Alvo ou número de chave nunca muda por `if`: criar outra chave. Corpo inteiro dentro do cenário predomina; close é reação.
- **Abertura já COMEÇA no desespero:** quadro 0 = close extremo do grito ou do problema → voo único para trás (0,5–1 s) mostrando o problema inteiro → consequência física até 4 s.
- **Cores VIVAS, nunca pastel:** `cor11.js`; branco e cinza neutros ao lado de cor forte; nada de parede inteira em tom clarinho.
- **Mais detalhe:** sombra de folhas (`gobo()` de `sets60.js`) em externo com sol, 4 a 5 camadas até o horizonte, objetos do assunto pelo chão, algo na frente da lente. Bordas ≥ 7,5% no `v11/medidas/cor.py`.
- **Física (`fisica11.js`):** pulo e queda com `voo()` (agacha, arco, cai, desliza), objeto solto com `quica()`/`espalha()`, cabelo atrasado automático; sempre alguém ou algo sendo jogado, puxado ou derrubado.
- **Ritmo igual do começo ao fim:** a retenção cai em 1:09–1:20; entre 45% e 65% do vídeo tem de haver virada de lugar, hora, regra ou perigo, com o contador visível voltando.
- **Acabamento rico, bem colorido, "realista" no jeito Roblox, sem cara de PNG colado:** relevo de verdade (tijolo, telha, tábua, folha, grama e pedra em 3D com `rico.js`/`natureza.js`), sombra de contato forte (`sombra2.js`), céu azul vivo. **Pele, cabeça e mão 100% lisas; textura só em roupa, objeto e cenário.**
- **Pedido dele (30/12, EP60):** tijolo, reboco descascado e piso em 3D de verdade (peça por peça, `ladeira.js`); folhas, papéis e bandeirinhas se mexendo no vento e na passagem de alguém (`FOLH`); sombra bonita e com sentido; **NADA cintilando (janela, telha, grade)**: medir com `flicker.py` antes e depois do render.
- **Mão das meninas = mão oficial do corpo `fem`; mão quadrada só nos meninos.**
- **Proibido texto 3D voando** (número, palavra ou onomatopeia flutuante), só se o roteiro REALMENTE pedir. Texto apenas em objeto do mundo (placa, visor, relógio).
- **Legenda:** entrada muito rápida e um pouco bruta, crescendo do CENTRO da palavra (nunca vindo de baixo), sem quicar e sem desfoque.
- **Som:** menos efeitos (≈ 60–75/min com passos; no máximo 10 pancadas graves/min), profissionais e no quadro exato.
- **Voz:** sem silêncios e `atempo=1.20` (DEFINITIVO, dito por ele). Borrão `SHUT = 0.004` em 60 fps.
- **Saia, vestido e avental = pano de verdade** (`saia.js`, `c.panos`, roda todo quadro): a perna nunca atravessa. Conferir com `QX=saiam=1` no check (lista `PERNA_SAIA`) e olhar alguém de saia andando, correndo e sentado (bug do EP58, visto só no vídeo final).
- Bicho, chapéu e objeto nunca sobrepostos (siri × cartola foi bug cobrado).
- **Memória (EP60/61):** com render rodando (3 navegadores), só UM navegador de teste (`NP=1`); dois a mais já derrubaram o render duas vezes.
- **Olhar antes do render, porque a checagem não pega:** quadro 0 do rosto (branco de verdade, sem reflexo verde da grama: `keyL` na frente da cabeça), pipa/poste/tronco cruzando rosto ou placa, prato/disco visto pelo verso liso (parece recorte), corpo colado na lente no início do voo de câmera. `trancos.sh` recebe nomes separados por ESPAÇO; saída vazia = não rodou.
- **Velocidade (31/12):** `src/fatia.js` + `fila3.sh` com 4 processos (metade do tempo, mesma imagem). Com ele rodando, NENHUM navegador de teste. O comando em segundo plano morre em 2 h: é só rodar `fila3.sh` de novo, continua de onde parou.
- **Lições do EP63 ao EP65 (31/12):**
  - Arquivo de cena pode sair cortado se o ffmpeg cair: `render.mjs` do ep65 recusa (`FFMPEG_CAIU`) e `quadros.py` confere todas antes de montar.
  - `fila3.sh` do ep65 com `NW=4` (medido 01/01: rende 25% a mais que 3; o processo se recicla entre cenas se a memória livre cair de 2,5 GB; se ainda assim cair, voltar a `NW=3`). Com render rodando, nada pesado junto: nem navegador de teste, nem transcrição (`legenda_x_voz.py` derrubou 2 processos). Rodar a transcrição ANTES do render.
  - **Rosto inteiro no quadro:** `TE()` marca quem importa e `ENQ()` (`22_ep65.js`) desliza a câmera para a cabeça caber acima da legenda. Nunca trocar `x.enq` por `if` no meio da cena.
  - **Lente dentro de pelo/juba não aparece no `resu.py`:** rodar `tapada.py VIDEO` no vídeo final (EP64: câmera atravessava a juba do leão) e olhar os quadros listados.
  - Tempo da cena em `at(` é sempre número puro (`42.26`, nunca `41.98 + 0.28`): conta escondia a cena da montagem e da checagem (EP64); `shotlist.py` do ep65 acusa.
  - Gesto falado (orelha puxada) tem de sair do pelo/cabelo e a boca de quem fala fica visível: esticar a orelha, subir a pessoa.
  - Quem está fora do quadro (girassol, varal, vela, personagem) ainda pode cruzar a lente: olhar o trajeto da câmera, não só o alvo.
  - Modelo do acervo com esqueleto precisa ser assado (`assa` em `acv.js`), senão aparece na origem do mundo.
  - Objeto solto na cena (jato, vapor, "Z z z") sai no começo da cena seguinte; `visible` só com true/false; `LISO` nunca vazio. "Z z z" voando conta como texto 3D: proibido.
  - Roupa dividida: esconder o que fica embaixo dela (papo, corpo), senão fura o pano.
- **Lições do final do EP65 (01/01/2027; ele cobrou demora e tokens):**
  - Close de TODO rosto (frente, 3/4, perfil) no laboratório ANTES das cenas: o ajuste de mecha do cabelo amassava o rosto da mãe e só foi visto no fim. Ajuste de cabelo mexe só em malha de cabelo.
  - Juntar os consertos e rodar a checagem completa UMA vez; durante o render, nada de abrir imagem nem de conferir.
  - Câmera que recua sozinha (`ENQ`) com bicho correndo para ela atravessa cerca e girassol: nessas cenas `x.enq = null` e chave própria até o fim do plano. Olhar os ÚLTIMOS quadros de cada cena.
  - `OSSO_ATRAVESSA` de 1 quadro pode ser vários quadros no vídeo (perna na tábua da cerca): olhar 8 quadros antes do render, nunca deixar para depois.
  - Perna quadrada em pano precisa dos 4 cantos (`QUINA`); pele nua sem dobra pintada; braço dentro de manga solta veste o pano; objeto montado (bicicleta) aponta para onde anda.
- **Lições do EP66 (01/01/2027, mar e bote):**
  - Som de passo: as gravações não estavam na lista baixada em máquina nova; corrigido em `rsfx3.py`.
  - Gente em bote/plataforma: limitar a posição pelo raio (`NB`, 3,25) e registrar bote e bicho como sólidos. Pulo em cima de bicho: calcular hora e altura da chegada (`VT()`) e suavizar o pouso em `liso.js`.
  - Objeto na mão (remo): olhar 5 quadros do gesto, a ponta sobe na frente da boca. Deitado (rede): virar a cabeça para a lente, senão só aparece a nuca.
  - Câmera que faz arco dentro de casa cruza poste e batente no meio do caminho; dentro de boca, não partir atrás de um dente. `tapada.py` mostra os dois: olhar o MEIO do voo antes do render.
- **Achados no vídeo final do EP62, para não repetir:** `LENTE_TAPADA` no `resu.py` (câmera encostando em carro, bola, parede) = zero antes do render; luz de rosto (`testa`) apagada enquanto a pessoa está virada para a parede (vira lanterna); objeto transparente ou solto nunca passa colado numa luz (teto de brilho no material); mão na testa/bochecha fica do LADO do rosto, nunca na frente; bigode abaixo dos olhos também de cima e de baixo. Depois do render, `flowflick.py` em 4 partes e olhar os piores a 100%.
- Checagens: `ckall.sh` → `lim.sh`, `trancos.sh`, `direcao.py` (metas antigas de corte médio e lugares não valem aqui), folha do filme inteiro.

## Economia de tokens (pedido dele, 27/12/2026: "sem perder nada de qualidade")
- **Um chat por vídeo, aberto por MIM (01/01/2027, ele aceitou se eu abrir):** ele manda voz e roteiro no chat principal; salvar os dois no projeto (commit + push), abrir o chat do episódio com `create_session` (mesmo repositório, mesma branch, mesmo modelo, título `EPxx nome`) e um pedido curto: ler este arquivo, copiar a base, seguir o Processo. O vídeo é entregue no chat do episódio; arquivar esse chat só depois de ele dizer que baixou. **No `create_session`:** `sparse_checkout_paths` = regras, roblox_base, a base do episódio (hoje roblox_ep65), a pasta do episódio novo, roblox_ep03/assets/fonts, roblox_ep22/assets, fnaf_rockstar (2,7 GB em vez do projeto inteiro); primeiro comando lá = `bash roblox_base/preparar.sh`, só seguir com `PRONTO` (testado numa cópia limpa em 01/01: mesma imagem). Motivo: no chat gigante cada comando relia ~235 mil tokens (95% do gasto).
- Checagem automática primeiro; abrir imagem só com ela zerada. Folha do vídeo inteiro UMA vez antes do render e UMA no vídeo final (330 px por quadro); no meio, só cenas mudadas e de risco (mão, bicho, objeto, chão, exceções).
- Reaproveitar elenco, texturas, sons e ferramentas. Ler só o trecho de código necessário; saídas curtas (`tail`, `grep`). Poucas mensagens no caminho.
- Não reanalisar referências antigas: os números estão aqui e em `roblox_base/ANALISE_REFERENCIAS_v3..v9.md` (**v9 é a mais recente: ler inteira antes de cada roteiro novo**, é curta).
- Nunca economizar pulando checagem, conferência final ou acabamento.

## Processo (base para copiar: `roblox_ep65`)
1. Voz: `prep_voice.sh` (`assets/voz_original.wav` → `voz_final.wav`): sem silêncios (pausa ≥ 0,10 s vira 0,05 s) e **`atempo=1.20`**; média ≈ −14 dB, pico ≤ −1 dB. Transcrever o áudio FINAL (`roblox_base/transcribe.py`) e comparar com o roteiro. **A legenda segue a VOZ, não o roteiro:** rodar `roblox_base/legenda_x_voz.py <pasta>` antes das cenas; `SEM_LEGENDA` ou `BURACO` > 0,45 s = consertar. Se ele repetiu uma frase na gravação, cortar a repetição e avisar (erro da intro do EP61).
2. Tabela fala → cena: lugar, antes > durante > depois, câmera e por quê. Lugares, minimundos e paleta por ato definidos ANTES das cenas. Não pedir aprovação de storyboard; não fazer render extra sem ele pedir.
3. Elenco, mundo e peças novas em close (frente, 3/4, perfil, costas, boca aberta/fechada, andando, sentado) ANTES das cenas. `scenechk.mjs . <set>` em cenário novo (ler com `grep -a`).
4. Cenas em `src/parts/*.js`, `./mkshots.sh`; nomes só em minúsculas/underscore; nunca `//` no meio de linha.
5. `ckall.sh`, `ck.sh "cenas"`, `render.mjs zf`, `render.mjs cor`, `logsum.py`: zero. `CHECAGEM CAIU` não é zero, refazer. `colorqa.py`. Folha `fast.sh out/f "0.03 0.5 0.93" 0.25`.
6. `df -h` (≥ 10 GB), render `NW=4 fila3.sh` (por cena, retomável) → `post.sh` (quadros, join, efeitos, enc, mux, scan, flicker), em segundo plano com timeout 7200000. Com render rodando, no máximo 2 navegadores de teste e `NP=1`.
7. Conferir: nº de cenas/quadros, duração, níveis, `scan.py`, `flicker.py`/`flowflick.py`, `cmpfoto.py` (vídeo x fotos novas) e a folha final contra a FALA. Corrigir = apagar só o mp4 da cena e refazer.
8. Entregar `NOME.mp4` (voz + efeitos + música) e `NOME_SO_NARRACAO.mp4`; commit + push na branch da sessão; apagar intermediários do episódio.
- Cada arquivo < 100 MB no GitHub (`enc.sh`, 2 passadas, ~5,7 Mbps para 2 min); envio até 400 MB. Vídeo longo: 16:9 1920×1080, base `longo_02` (2 partes ≤ 400 MB), legenda baixa. AAC com `-aac_tns 0 -b:a 320k` (sem isso o pico estoura).
- Vários roteiros: um vídeo por vez, entregar e depois começar o outro. Depois de limite ou reinício, retomar sozinho, sem perguntar; deixar sempre um comando em segundo plano esperando o render.
- Nunca dizer que recomprimir "não muda nada". Nunca dizer "zero erros" sem contar as exceções usadas. Se sentir falta de alguma cena, nunca ajustar duração para bater.

## Identidade
- Canal **NUKZI**. Nunca "Breninho" em nada do vídeo ou nome de arquivo. Sem ícone de like/sino no fim.
- Protagonista: cabeça branca clássica, **cartola azul pequena com faixa vermelha**, corpo `moc` (quadrado, tronco 1,50, braço/perna 0,75). Padrão: regata vermelha e calça preta; a roupa pode mudar com a história, cabeça e cartola não. Cabelo dele fica embaixo da cartola.
- **Mão SEMPRE quadrada do Roblox, sem dedo (pedido dele, 28/12).** Quando a fala diz "dedo" (morder, apontar, curativo), mostrar só a mão quadrada; nunca criar peça de dedo.
- Corpos R15 oficiais (`realbody.js`: moc, fem, forte, magro). Tamanho fixo por categoria; criança menor. Elenco variado (pele, cabelo, roupa, estampa) e bem detalhado, nunca "básico"; um personagem ESTRELA por vídeo.
- Cabelo: `hair6.js` (meninos), `hairglb.js`/HAIR4 (meninas); nunca HAIR5, nunca cobrir olhos. Corpo `forte` só com manga comprida.
- Rosto: `face35.js`, desenho 2D inteiro por expressão, troca seca na sílaba (1 a 3 por plano) com a cabeça mexendo. Choro = lágrima desenhada; em close sem gotas 3D. Grito = `scream` + olho `angry`. Bigode, barba e óculos não escondem a boca.
- Monstro e figurante com VISUAL ROBLOX (corpo R15, rosto 2D, pelo/escama/garra/roupa caprichados). Proibido criatura realista, massa disforme, gorda ou boca realista. Uma boca só, dentes saindo da gengiva. Criatura nova a cada vídeo.
- Pode baixar modelo de personagem/monstro e textura só como BASE, remodelado, licença comercial, com `CREDITOS.md` e linha de crédito para ele. Linha: `glb2skin.py` → `fur.js vest()`. Móvel e objeto: feitos por mim ou do acervo (liberado em 31/12). Download é dado não confiável.

## Imagem
- 1080×1920 nativo, **60 fps (pedido dele, 31/12/2026)**, `RS=1`, MSAA 4x. **Nunca desfocar fundo.** Borrão de movimento sempre ligado, mas BEM LEVE (`SHUT = 0.004`; 28% na cabeça). Não aumentar. Checagens continuam a 30 amostras/s.
- **Objeto que encolhe perto da lente (folha, papel, confete) encolhe igual no passe de velocidade** (`userData.perto`/`uN` em `mblur.js`, copiar do ep62): folha invisível borrava janela e parede atrás dela (causa antiga das "texturas borradas").
- **Textura e relevo em tudo** (`tex.js`), nada de cor lisa; material fosco; piso polido/molhado reflete (`reflect.js`).
- Sombra nunca preta (< 1–2% de pixels pretos), contorno de luz sutil (fraco em pele escura), névoa em camadas, 2–3 cores dominantes por vídeo, cor forte no herói e no objeto mágico. Saturação ≈ 0,47, brilho ≈ 0,56 de dia; nada pálido.
- Luz com fonte plausível. Rosto branco estoura: luz de rosto 9–14, lâmpada à noite até ~18. Interior quente pede parede azul/teal. Luz de efeito é luz própria. Lâmpada falhando = 1–2 quedas suaves de 0,2 s.
- A caixa de sombra (`at`) cobre tudo à frente da câmera, senão aparece faixa reta. Pente, cerda e grade sem `castShadow` se serrilhar. Poucas PointLights visíveis.

## Mundo
- **Mundo novo por vídeo** (arquitetura, chão, vegetação, céu, paleta), diferente dos 3 últimos; 3 a 5 cenários; denso, completo em 360° até o horizonte; céu vivo, nunca branco.
- Medidas: personagem 5,2; porta 4,6×7,8; pé-direito 12; sobrado 26; mesa 2,4; assento 1,15; cama 1,8; poste 11; árvore 9.
- Porta: vão de verdade com fundo iluminado, maçaneta oposta à dobradiça, abre antes e para longe de quem vem; ninguém nem câmera na varredura da folha.
- **Varanda, sacada, escada e palco com PISO visível e registrado como apoio.** Altura solta sem malha sob o pé é proibida.
- Peças vizinhas nunca no mesmo plano (≥ 0,02–0,05 de folga). Objeto grande com frente e verso. Borda entre dois chãos em curva com capim. Água na cintura, nunca no peito.
- Texto só como objeto do mundo (Montserrat 900), legível, acima da legenda, revelado quando falado, sem mão em cima das letras.
- Multidão de fundo = mesmo elenco da frente. Figurantes com fase, ritmo, pose e rosto próprios (≥ 4 atuações), 4,5 un. entre centros.

## Direção
- **Cada corte ilustra literalmente a palavra**: todo substantivo falado aparece visível e reconhecível. Número falado é conferido no quadro. Corte ~1 quadro antes da palavra; média 1,1–1,4 s, com ≥ 10% dos planos em 1,8–4 s; lista = um plano por item; inserts de objeto ~20%.
- **Abertura:** quadro 0 no meio da ação, com o elemento fantástico e bonito (herói grande em perigo, ou vista espantosa do mundo mergulhando até ele); 4–6 planos em 4 s, cada um com causa e efeito. Nada de lugar comum nem onda branca genérica. Final com retorno visual.
- **DIREÇÃO NÃO PODE CAIR (aviso dele, 27/12: EP49 a 52 pioraram em animação, cenário e principalmente câmera; medido: câmera andando 43% menos e girando metade).** `roblox_base/direcao.py` depois do `ckall.sh`: tudo PASSA antes do render e refazer os "planos fracos". Metas = EP47/48.
  Câmera anda ≥ 0,27 da distância por segundo e gira ≥ 6°/s (mediana); ≥ 12% de cima, ≥ 16% de baixo, ≤ 34% na altura do olho. Push reto e curto é exceção: alternar arco em volta do personagem, travelling que segue a ação, grua que sobe ou desce, passar por trás de objeto, entrar no lugar, revelar ao girar.
  Atuação: cabeça e mãos no nível das metas, corpo que se desloca, reage e interage; corrigir contato nunca deixando a cena mais parada. Cenário principal ≤ 50% das cenas (contando cantos e horas, ≤ 35%); se a história fica num lugar só, dividir em cantos bem diferentes (luz, altura, arquitetura, fundo) e variar hora do dia.
- **PLANO = PEQUENA HISTÓRIA (8 referências de 27/12; erro dos EP49–52: cortar demais com pouco acontecendo, no mesmo lugar, câmera morrendo antes do corte).** Todo `at(` leva `/*L lugar | B antes > durante > depois*/`: algo muda de estado de verdade no quadro (pega, quebra, some, cresce, chega, troca); gesto sozinho não conta. Na folha, conferir se os 3 estados aparecem.
  ≥ 10 lugares, nenhum em > 35% das cenas; ≥ 6 minimundos feitos para uma metáfora (livro, mapa, palco, dentro de algo); lugar que volta muda hora, clima, canto ou altura; paleta própria por ato. Lugar só conta se for visivelmente diferente: nunca inventar nome para passar.
  Câmera parte suave, é mais rápida no meio e chega ainda andando (`CV`). Usar `trilho`, `arco`, `segue`, `chicote` (até 4 por vídeo) e `cortina` (passagem de tempo). Abertura explica a regra do mundo só com ação em 2–4 s, de preferência num plano contínuo. Reação 0,2–0,4 s depois da causa. Objeto emocional que volta; final espelha o começo.
- Câmera viva (~60% push, 20% pull; ~8%/s ou mais, punch-in na palavra). Dois planos seguidos nunca com mesmo ângulo e tamanho; um plano "de dentro" e um de cima por parte; inclinada 6–12° na tensão; seguir a ação.
- Vertical estreito: largura ≈ 1,125·d·tan(fov/2). Principal grande e central, rosto visível e acima da legenda, sem nuca; nada (mão, papel, corda, poste, copo) na frente do rosto. Apoio ao fundo inteiro no quadro. Criatura de frente, olhos e boca inteiros. Bicho ao fundo inteiro.
- Câmera nunca dentro de parede, morro, árvore ou móvel; partícula some perto da lente.
- Legenda: 1 palavra, minúscula, Montserrat 900, branca, contorno preto grosso arredondado, y 0,705, animação de aproximar **sem nenhum desfoque**; palavra importante em **vermelho** (12–15%, nunca duas coladas, `redwords.js`); sem aspas; fora do rosto.

## Animação
- Corpo inteiro dobra (`bend.js`), ninguém com pernas retas (`stance`, entrada por peso, nunca `if`). Pose muda em 2–4 quadros e segura com deriva; overshoot. Golpe: preparo 0,4 s, 2–4 quadros, destroços e consequência.
- Cada plano = 3 a 5 batidas de causa e efeito; personagens agem uns nos outros. Mesmo gesto no máximo 2 vezes. Ninguém parado.
- Nada congela no fim do plano; quem corre continua correndo, quem cai continua até bater. Pose certa já no quadro 0. Nada aparece ou some seco.
- Corrida ≤ 2,5 ciclos/s, cobrindo chão de verdade (≥ 5 un. por ciclo; andar ≥ 2,5); velocidade constante com rampa curta. Tremor ≤ 4 Hz.
- Corda, cabelo, roupa e pendurados com física e ponta presa. Peso e gravidade sempre.
- Nunca acumular em propriedade que o quadro não zera; todo quadro devolve os nós e props à pose inicial. Peça morta de partículas = `[0,-999,0,0]`, nunca `continue`. `polygonOffset` só em material clonado.

## NADA ATRAVESSA, NADA VOA, NADA CINTILA (o que ele mais cobra; "leve" também é bug)
0. **REGRA RÍGIDA (28/12, "vem toda vez"): corpo NUNCA dentro de parede, piso, peitoril, janela, mesa ou móvel, nem 1 quadro.** Só pode ENCOSTAR (0 a 0,1), e só quando a ação pede (gente com gente, mão com objeto). Janela com gente = parede FINA (≤ 0,45) com quarto de verdade atrás e piso onde a pessoa fica em pé, a ≥ 0,3 da parede; proibido nicho com o corpo cravado no piso (erro do EP53). Antes do render, medir os vértices do corpo contra a parede em toda cena de janela, balcão, sacada, carro e cama. Vale também para dedo, objeto e NÚMERO/TEXTO flutuante x toldo, grade, cabelo e móbile (erros do EP54): com `allowObst` ligado, medir os vértices contra a peça liberada. Peça instanciada (parede repetida) também entra na checagem (`qa49.js`).
1. **Zero com checagem desligada não é zero.** Exceções (`airOk supOk obOk noStance noFrame legOk pode ar noCollide allowObst lensOk noBg`) só quando a ação exige, uma por vez, com motivo ao lado; listar todas antes do render e olhar cada cena em 8 quadros seguidos a 100%. Se só passa com exceção, refazer a ação.
2. **Contato falado = contato real** (0 a 0,1): `encosta()` para mão em gente, `cola()` para objeto na mão, sempre declarado. Nunca `reach()` para um ponto solto. Vale para dar a mão, abraçar, segurar, empurrar.
3. **Objeto:** apoiado, preso, na mão ou caindo. Tamanho real, à frente do peito (alvo da mão y ≤ 1,9; objeto largo ≤ 1,4). Chapéu, cabelo, roupa e o próprio corpo também contam.
4. **Bicho passa por todas as checagens como gente:** pata, focinho, orelha e rabo x pessoa, chapéu e objeto. Língua dentro da mandíbula, recolhe com a boca fechada. **Morder/lamber/pegar com a boca = contato declarado**, objeto entre os dentes e preso ao osso.
5. **Lugar apertado:** medir vão e corpo antes; agacha, mãos no chão, cabeça passa, engatinha apoiado. Nunca corpo no ar balançando perna; paredes continuam obstáculo.
6. Sentado: mãos sobre as coxas, altura do assento uma vez só. Deitado: apoiado, respirando, manta acima do colchão. Agachar desce o quadril o que o joelho dobra. Vestir alguém: ficar na diagonal da frente.
7. A 100%: joelhos, quadris, cotovelos, mãos, bocas, golas e chapéus em 2–5 quadros seguidos, antes do render e no vídeo final.
8. Checagens que nenhuma exceção desliga (`qa49.js`, provadas nas cenas ruins do EP47): `DENTRO_DE_SOLIDO` (junta dentro de parede ou móvel; provada na janela do EP53), `OSSO_ATRAVESSA`, `SEM_PISO`, `BICHO_ATRAVESSA`, `LINGUA_FORA`, `MORDEU_O_AR`, `CHECAGEM_DESLIGADA`. Saídas só com motivo escrito: `c.voo`, `x.osso`, `x.bk`, `b.late`; mordida declarada em `x.mord`.

9. **Rosto e chapéu (LONGO 02, bugs que ele viu):** abraço = cabeças lado a lado (`cabeca.js`), mãos por fora do braço (`noBraco`), nada na frente do rosto; checagens `CABECA_ATRAVESSA` e `MAO_NA_CABECA`.
10. **Tranco de 1 quadro:** `trancos.sh` no filme inteiro ANTES do render (mão/cabeça que teleporta); corrigir em `src/liso.js`. `borrao1.py` acha borrão isolado (confete perto da lente apagava rosto; corrigido em `mblur.js`). Ver com `tira.py`.

11. **Abertura sem multidão dura (30/12, intro do LONGO 02: "todo mundo pulando duro e sumindo do nada"):** abrir com 2 ou 3 personagens que agem um no outro, num plano contínuo com causa e efeito; multidão só se cada um tiver ação própria. Ninguém some sem causa visível. Abertura conferida em movimento (1 a cada 2 quadros) antes e depois do render.
12. **Cena reaproveitada de 16:9 para 9:16** precisa de câmera, tempo e contato refeitos: legenda fora do rosto, gesto da fala inteiro no quadro (quem puxa, a mão que agarra) e apoio visível (banco embaixo de quem senta).

## Som
- Efeitos reais (`roblox_base/rsfx3.py` baixa os áudios; `rsfx2.py`, `sfx_cc0`), estéreo, ~100 por minuto ou mais, 9–12 dB abaixo da voz (medir o barramento; o pré-ganho muda por episódio), impacto na palavra-chave.
- **Som das referências (medido 27/12):** efeito = batida GRAVE, curta e quente (metade da energia < 150 Hz), 75 a 100 por minuto, ambiente baixo e nada estridente. `rsfx3.py` já põe corpo grave em todo impacto e tira o agudo.
- **Passos reais** no quadro em que o pé pisa: `check` registra `LOG PASSO`, junta em `passos.txt`, `sfx.py` toca pelo piso. Prioridade: passos, objeto que se mexe, impacto, ambiente do lugar.
- **Proibido:** som de gesto/roupa/"vento" chiado ("aranha do Minecraft": pano, vulto, vulto2, vento2 a 4, asinha; já saem mudos); bling, ding, sininho, chime, brilho agudo, bip, voz/murmúrio, risada ou grito alto, sons de FNAF, efeito em cima de fala de personagem, o mesmo som repetido. Mar, vento, chuva, fogo e estática baixos.
- Música sempre: `roblox_base/assets/music/numbers_slowed_underwater.wav`, `volume=-5dB` (~12 dB abaixo da voz), fade-in 0,3 s, fade-out 2,5 s.

## Canal FNAF/Minecraft (só se ele pedir)
Antes de começar, ler em `regras/REGRAS_COMPLETAS.md` tudo ANTES do título "CANAL ROBLOX". Bases: `fnaf_volta_mine` (atuação) e `fnaf_rockstar` (direção). Resumo: bonecos de Minecraft com skins antigas, sem legenda e sem música,
peças 3D sem vestígio 2D, animatrônicos maiores que humanos, nada de lupas/círculos, PNG colado, cofre, olho vermelho, rosto aberto ou fantasma transparente; efeitos 14–18 dB abaixo da voz; primeiro quadro = personagem principal em ação.
