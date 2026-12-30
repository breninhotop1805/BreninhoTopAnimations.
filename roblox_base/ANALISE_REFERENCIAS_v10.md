# ANÁLISE v10 — NOVA FASE (30/12/2026): 32 referências, todos os quadros medidos
Régua: `roblox_base/v10/medidas/mede.py` + `ana.py`. Vale mais que v3..v9 onde houver conflito.

## 1. Números (mediana dos 32 x nosso EP55)
| medida | referências | nosso | leitura |
|---|---|---|---|
| duração / palavras | 164 s / ~780 pal, 275–290 por min | 125 s / 270 | mais história, mesma velocidade de fala |
| planos | 26 por min, média 2,3 s, maior ~10 s | 42 por min, 1,4 s | eles cortam MENOS e movem MAIS |
| velocidade no começo do plano (0–0,2 s) | **2,8 larguras/s** | 0,24 | o nosso plano nasce parado |
| 0,2–0,45 s / meio / últimos 0,2 s | 0,87 / 0,58 / **1,41** | 0,40 / 0,46 / 0,35 | o nosso é linha reta sem vida |
| quadros "rápidos" (> 0,6 larg/s) | **41%** | 16% | |
| por quarto do vídeo | 0,43 / 0,43 / 0,42 / 0,36 | 0,28 / 0,33 / **0,22 / 0,21** | a nossa câmera morre na metade |
| cortes por quarto | 24 / 27 / 25 / 24 | 48 / 42 / 40 / 38 | |
| saturação / brilho | 0,46 / 0,64 | 0,50 / 0,61 | parecidos; o que muda é a VARIEDADE de cores limpas |
| nitidez (laplaciano, 480p) | **45** | 31 | borda limpa, sol com sombra definida, sem névoa nem borrão |
| pancada grave (30–110 Hz) | **5 a 10 por min** | 82 | som deles é discreto; o nosso bate o tempo todo |
| lateral (estéreo) | −27 dB | −34 dB | ambiente e música mais largos |

## 2. A câmera (o principal)
1. **Todo corte fica escondido num ARRANQUE.** Últimos 6 quadros: 0,2 → 0,6 → 1 → 1,5 → 2,2 → 3 larguras/s. Corta. Primeiros 8 do plano novo: 4 → 3 → 2,3 → 1,6 → 1 → 0,6 → 0,3, na MESMA direção. Mais horizontal, às vezes vertical (cai no chão, sobe ao teto) ou zoom.
2. Dentro do plano a câmera ainda muda de assunto (varrida de 0,2–0,35 s) a cada frase: rosto → objeto → rosto. Entre varridas ela deriva, nunca para.
3. **Abertura:** quadro 0 é um close extremo do herói ou do objeto; em 0,3–0,5 s a câmera voa para trás e mostra o problema INTEIRO (martelo gigante, 10 mil degraus, tornado, escola). Depois segue quem cai/corre num só fôlego. 2 a 4 planos em 7 s, o trecho mais rápido do vídeo.
4. Lente aberta e baixa perto do herói; insert de objeto em close extremo enchendo a tela; vista de cima pelo menos 1 vez por ato; rosto grande (40–60% da largura) em toda reação.
5. Quase sem borrão, mesmo a 5 larguras/s: o quadro da varrida é nítido.

## 3. Imagem
- Pele, cabeça e mão 100% lisas. Textura só em roupa, objeto e cenário, mas o acabamento é GEOMETRIA + detalhe (correção dele, 30/12: nada de PNG colado): árvore folha a folha, palmeira com folíolos, telhado telha a telha, muro pedra a pedra, veneziana ripada, areia com grão e relevo, vão entre tábuas, grama 3D, mar com cáustica e espuma, sombra de contato forte. Nada de mancha escura, ferrugem, cimento sujo, madeira podre.
- Sol quente de um lado, sombra bem recortada e colorida (azul/roxa), céu azul com nuvem. Interior claro com janela grande dando para verde. Noite azul-violeta clara, nunca preta.
- 6 a 9 cores vivas no quadro: parede creme/amarela/menta + armário turquesa + vermelho forte + roupa do elenco em cor chapada. Cada personagem tem uma cor dona (reconhecível de costas).
- O mundo muda de verdade no meio (dia → fim de tarde laranja → noite), a paleta troca 3 a 4 vezes.
- Rostos: olho preto grande e simples, sobrancelha grossa 3D, bochecha riscada (3 traços vermelhos), ^^ com bocão aberto de língua rosa, boca de trapézio de susto, olho arregalado de argola, sorriso gigante de dentes. 1 expressão por ideia, exagerada, lida em 0,2 s. Óculos, bigode, pente, topete, etiqueta: marca forte por personagem.
- Legenda: palavra nasce 12–15% maior e meio transparente e encaixa em 3 quadros (aproximação rápida), sem quicar.

## 4. História visual
- Uma regra de mundo simples + contagem visível em objeto (degraus, moeda, placar "998", 999 dias, 30 segundos). O contador volta 4 a 6 vezes e só zera no fim.
- Um objeto símbolo cresce/estraga até o fim. Vilão ou obstáculo NOVO entra a cada 15–20 s. Piada visual de fundo.
- Mundo de memória/imaginação em 1–2 s (flash cor própria) ilustrando a fala.
- O final repete o quadro da abertura com papéis trocados.

## 5. Por que saem em 1:09–1:20 (≈ 55% dos nossos vídeos de 2:10)
Medido em EP47 a EP55, no trecho 60–82 s:
1. **A história se resolve ali.** Nos 8 vídeos a grande revelação cai em 60–80 s ("ele guardava as cartas", "a baleia salva", "é a minha mãe", "é o ouro", "as luzes acendem"). A pergunta que segurava a pessoa é respondida e ainda faltam 50 s.
2. **A imagem cansa junto.** Do primeiro para o último sexto os cortes caem 20–35% e a câmera cai de 0,33 para 0,21 larg/s, no mesmo cenário e luz que a pessoa já viu.
3. **O som nivela tudo:** 82 pancadas graves por minuto; nada mais surpreende.
Remédio (obrigatório): `retencao.py` por sexto do vídeo. Em 45–65% entram, juntos: lugar ou luz nova, tamanho novo (gigante/minúsculo), o contador piorando e o trecho de câmera mais rápido depois da abertura. Nenhum sexto abaixo de 90% da média em câmera, atuação e troca de cor. Os roteiros novos dele já trazem contador até o fim: a imagem tem de mostrar.
