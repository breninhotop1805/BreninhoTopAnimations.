# Análise das 6 referências novas (dez/2026): rostos, movimento até o corte, aberturas, som, variedade

Vídeos: NÃO ME BATA, OS DEUSES ME ABANDONARAM, NÃO SE CASE, MINHAS OVELHAS, NÃO ENTRE NO PORTAL, NÃO SEJA DE PAPEL.
Método: detecção de cortes (562 planos, 1 quadro de cada um olhado), 48 closes de rosto em resolução cheia, tiras densas (10 a 20 fps)
de corridas, quedas e aberturas, e medição do canal lateral do áudio.

## 1. Números
| Vídeo | Planos | Duração | Plano mediano |
|---|---|---|---|
| Não me bata | 88 | 103 s | 1,08 s |
| Os deuses | 97 | 133 s | 1,30 s |
| Não se case | 129 | 139 s | 1,00 s |
| Minhas ovelhas | 93 | 135 s | 1,33 s |
| Não entre no portal | 81 | 138 s | 1,43 s |
| Não seja de papel | 74 | 134 s | 1,53 s |

## 2. ROSTO (o ponto mais fraco nosso)
Cada expressão é um DESENHO INTEIRO (olho + sobrancelha + boca pensados juntos, com espaçamento próprio), não peças trocadas em posições fixas.
Unidade W = largura da cabeça de frente.
- **Espanto "O" clássico:** olhos ovais em pé, pequenos (0,075 W × 0,13 W) e JUNTOS (±0,11 W); boca = anel de tinta VAZADO (0,16 × 0,19 W, traço
  0,03 W), bem embaixo, a 0,39 W dos olhos. Não é boca preta cheia.
- **Triste/preocupado:** olhos redondos (0,09 W) mais afastados (±0,18 W), sobrancelhas curtas subindo pro meio, boca em arco grosso no meio e
  fino nas pontas, 0,26 W abaixo dos olhos.
- **Bravo:** sobrancelhas em V quase encostando no olho, olho oval, boca = linha reta grossa curta ou arco pra baixo.
- **Sorrisão de vilão/orgulho (o mais usado neles):** olhos fechados em arco ^ ^ com sobrancelha brava em cima, boca em lua crescente BRANCA
  (dentes) com contorno preto fino. Sem risquinho entre dentes.
- **Rindo:** olhos em arco, boca aberta vermelha com contorno e língua mais clara.
- **Apavorado:** meia-lua preta com a faixa de dentes em cima, olhos redondos, sobrancelha triste e 2 risquinhos embaixo dos olhos.
- **Falando mal/dando ordem:** sobrancelha brava, boca aberta de lado com dentes em cima e língua vermelha.
- **Dor:** olhos > < em traços, bochecha marcada, boca pequena ou meia-lua.
- **Desânimo/fechado:** dois arquinhos pra baixo, sobrancelha triste, arco pra baixo.
- **Convencido:** pálpebra pela metade, uma sobrancelha mais alta, sorriso de lado.
- **Mulheres de destaque:** rosto anime: íris grande azul-petróleo em degradê com 2 brilhos, cílio grosso com ponta, 2 a 3 risquinhos de rubor, boca miúda.
- **CHORO:** o rosto triste CONTINUA (sobrancelha + boca) e UMA gota por olho, em formato de gota (ponta em cima, base redonda), azul bem clara e brilhante,
  nasce no canto do olho e escorre. Em choro forte, gotas 3D voando em volta da cabeça. Mão perto do rosto. Nunca rio chapado nem bolinha.
- Nervoso: gota de suor 3D na têmpora. Sujeira de carvão na bochecha depois do raio.
- O rosto troca SECO na palavra (sem morphing), 1 a 3 vezes por plano, sempre com a cabeça mexendo junto.

## 3. MOVIMENTO ATÉ O CORTE
- **O corte cai com o corpo ainda em movimento.** Queda da ponte: 7 amostras seguidas (0,7 s) sempre caindo, corte no ar, plano seguinte de outro ângulo ainda
  caindo, impacto na água, respingo, cabeça sobe. Nenhum quadro parado.
- **Queda no chão:** pés tocam, corpo ESMAGA (0,1 s), poeira/estilhaço, corpo sobe com rebote e a reação do rosto entra enquanto os pedaços ainda caem.
- **Empurrão da onda:** a pessoa inclina, voa girando até a horizontal, bate, escorrega e quica; a água continua andando por trás.
- **Corrida de frente:** ciclo de 0,40 s (2 passadas, 12 quadros), braço oposto à perna, câmera recuando na mesma velocidade, personagem do mesmo tamanho no quadro.
  Cadência nossa passava de 3 ciclos/s com curvas "quebradas" (max(0,sen)): vira tranco. Limite: 2,5 ciclos/s e curvas só com seno suave.
- **Salto:** agacha, sai do chão com as pernas abertas em tesoura, fica 0,6 s no ar, corte antes de tocar no chão.
- Fundo e figurantes também se mexem até o último quadro (confete, água, bandeira, gente).

## 4. ABERTURA
- Quadro 0 já no MEIO da ação principal, com o objeto mágico da história visível. 4 a 6 planos em 4 s, cada um com uma mini-história de causa e efeito:
  guerreiro correndo com escudo → alvo → rosto assustado → pancada com anel dourado → parede quebrando → número sobe → herói na frente do monstro.
- Ovelhas: chuva de moedas enchendo a tela em volta do dono; ovelhas pulando a cerca NA CARA da câmera; barra de ouro caindo na balança; ovelha caindo no prato.
- Portal: mão aperta o botão gigante, luz corre o anel, portal nasce do centro e cresce, herói entra na frente com a cara de "O".
- Nada de plano de apresentação calmo, anel branco genérico, rebobinar ou lugar comum sem o elemento fantástico.

## 5. SOM
- Canal lateral quase mudo em 3 dos 6 (efeitos no centro, poucos). O que existe é ar, impacto, máquina, água, fogo. Nenhuma fala tem efeito de voz por cima.

## 6. VARIEDADE
- Um mundo por vídeo: arena de areia, templo grego com deuses gigantes, vila costeira com igreja, fazenda com mansão, laboratório de portal, cidade de materiais.
- Criaturas do mesmo vídeo são diferentes entre si: touro de lava, peixe abissal azul, sapo de presas, criatura-aranha preta magra. Silhueta, cor e boca próprias.
- Figurino completo do mundo: toga, pijama listrado, suspensório, vestido com saia rodada, coroa.
