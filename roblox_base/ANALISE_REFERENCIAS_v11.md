# ANÁLISE v11 (30/12/2026): 4 referências novas + as 32 antigas, contra os nossos EP56 a EP59
Pedido dele: `regras/nova_fase/PEDIDO_30-12_v11.txt`. Onde houver conflito, vale mais que a v10. Medido em todos os quadros (`v10/medidas/mede.py`, `v11/medidas/`).

## 1. Câmera: rápida o tempo todo, sem picos
| medida (larguras de tela/s) | novas | antigas | nossos EP56–59 | motor v11 (teste) |
|---|---|---|---|---|
| mediana | 0,52 | 0,41 | 0,50 | **0,9** (ele pediu "bem rápidas, constantes") |
| 90% / 97% | 2,5 / 4,4 | 2,6 / 4,0 | **3,2 / 5,5** | 2,1 / 3,3 |
| picos (> 2) por minuto | 78 | 70 | **114** | 51 |
| tranco (95%) | 1,1 | 1,0 | **1,9** | 0,5 |
| cortes por minuto | 29 | 25 | 41 | ≤ 30 |
| forma do movimento dentro do plano | sino: sobe 0,3 s, desce 0,4 s, dura 0,47 s (até 0,9) | igual | explosão de 0,23 s e depois quase parada | sino de 0,5 a 1,15 s |
- Coluna do teste: filme inteiro do EP59 medido pelo `ritmo.sh` (cálculo da câmera, não fluxo óptico), menos o 90%, que veio de um trecho de 9 s renderizado. Comparação aproximada; medir de novo no EP60 pronto.
- O defeito nosso era SEGURAR, dar um tranco e SEGURAR. Eles dão UM voo longo: do alto até o rosto em 1 s, passando por cima de objeto, dando a volta no herói; quando chega, já está indo para o próximo assunto.
- `cam11.js`: cada chave entra em sino (a duração cresce com a distância), começa 0,3 s antes da palavra, a chave seguinte já deriva enquanto a câmera chega, e a volta mínima é de 0,17 rad/s. `varre.js`: arranque do corte com metade da força e cauda mais longa.
- `ritmo.sh` mede o filme inteiro em cerca de 45 s sem desenhar. **Alvo do CAM nunca muda por `if` nem troca de personagem no meio: cria outra chave** (quatro cenas do EP59 davam pico de 11 a 44).
- Enquadramento deles (a olho, nas folhas, não medido): corpo inteiro no cenário predomina; close só em reação. O nosso tinha close demais de rosto e objeto parado.

## 2. Abertura: já começa no desespero
Quadro 0 = close extremo do herói gritando ou do objeto do problema. Em 0,3 a 1,1 s, num fôlego só, a câmera voa para trás e o problema INTEIRO aparece (turma trancada na ponte com crocodilos; convés cheio de gente; amigo indo embora na máquina). De 2 a 4 s a primeira consequência física acontece (três são sugados pelo tabuleiro, comida jogada e bicho pulando). Ninguém explica parado.

## 3. Cor: viva, com branco limpo
- Pixels pastel (cor fraca e clara): novas 15%, antigas 19%, EP56 a 59 21% (EP56 sozinho 33%). A causa era o nosso tratamento final: a curva ACES lavava as cores claras e `sat 0.86` tirava mais; a luz quente pintava de creme a pele, a parede e o chapéu.
- `cor11.js`: curva que mantém o tom (só o brilho é comprimido), branco puxado para neutro, cor já colorida fica mais pura. No teste, pastel 22% → 12% e croma média 31,9 → 36,6.
- Receita deles: cor FORTE ao lado de neutro limpo (pele branca, pedra cinza, madeira). Uma cor dominante por lugar: turquesa da água, azul do mar + vermelho do palco, verde da selva + rosa + laranja, areia + verde + laranja. Nunca parede inteira em rosa, menta ou amarelo clarinho.

## 4. Detalhe
- **Sombra de copa no chão e nos corpos** em todo externo com sol: `gobo()` em `sets60.js`.
- 4 a 5 camadas até o horizonte: planta na frente da lente, chão com textura, elenco, muro ou árvores, morro e céu.
- Pedra lisa com musgo, trepadeira no muro, bandeirinhas, placas, bicho pequeno no canto, objetos do assunto espalhados pelo chão (pipoca no convés inteiro).
- Bordas por quadro: novas 8,4%, nossos 6,1%. Meta ≥ 7,5%.
- Figurante também é personagem: cabelo, roupa e cor próprios, fazendo alguma coisa.

## 5. Física (`fisica11.js`)
- Pulo: agacha 0,17 s, sai, corpo na horizontal de braço aberto, cai de barriga, quica pouco e desliza. `voo(c, L, {t0, a, b, h, modo})` com 'pulo', 'mergulho', 'costas' e 'giro'.
- Trança, cabelo e objeto na mão chegam DEPOIS do corpo e passam do ponto: automático em todo cabelo (`soltaCabelo`), sem entrar na cabeça nem cobrir os olhos. O nosso cabelo era 100% rígido.
- Objeto solto voa, quica, gira e para: `quica()` e `espalha()`.
- Um personagem mexe no outro de verdade: joga, puxa, empurra, carrega nas costas. A cada poucos segundos (a olho) alguém ou alguma coisa voa, cai ou é arremessada.

## 6. O que NÃO copiar
Texto e desenho flutuando, dedos (a mão do Nukzi é quadrada), a legenda deles (a nossa fica) e o modelo de skin.
