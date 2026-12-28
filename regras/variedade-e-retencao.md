# Variedade e retenção (canal principal, 26/dez/2026) — LER ANTES DE IDEIA OU ROTEIRO
Em ritmo, tamanho e repetição, este arquivo vale acima dos outros. Meta dele: passar dos 100 mil views por vídeo.

## O que ele disse
- Na grande maioria dos vídeos a galera sai no MEIO ou no FINAL (não no gancho).
- Ideias e roteiros estão REPETITIVOS (vila e cavalo demais) e pouco desenvolvidos. Quer explorar TUDO e ter um canal abrangente.

## O que foi medido
Nos 8 roteiros de Minecraft da pasta:
- Villager/vila em 6 de 8. Zumbi em 4, esqueleto em 4, raio/tempestade em 3, cavalo em 3. Redstone em 0.
- "Ou seja" em 7 de 8. "Mas antes de... já deixa seu like" em 5 de 8. "Invadir sua casa" em 4 de 8.
- Todos com 223 a 249 palavras (76 a 85s): sempre no teto da faixa, sem a ideia pedir.
- O pedido de like chega aos 9 a 12s, porque o gancho passou de 14 palavras.
Nos 48 shorts mais recentes do canal, só 5 chegaram a 100 mil: "Lendas nunca morrem" (148), "Os Animatronics MAIS RÁPIDOS" (121), "Você é de qual time?" (119), "Frases de Minecraft" (108), "Ela também sente nostalgia" (100). 4 dos 5 são EMOÇÃO/IDENTIDADE, não explicação. Os de explicar Minecraft: ouro 29, bebê esqueleto 4,5 (recém-postado).
Limite: a duração desses vídeos não foi medida e views não provam a causa. Confirmar com a retenção.

## Variedade (obrigatório)
1. DESCANSO: vila/villager/raid, cavalo, cavaleiros esqueletos, zumbi, esqueleto e raio ficam fora dos próximos 10 roteiros, nem como exemplo. Só voltam se ele pedir.
2. Mob, lugar ou item central de um roteiro não volta como tema nos 6 seguintes.
3. As 3 ideias de uma leva têm 3 TERRITÓRIOS e 3 FORMATOS diferentes, e nenhum elemento em comum.
4. EMOÇÃO NÃO É OBRIGATÓRIA (27/dez/2026, ele mandou esquecer): só quando ele pedir. O foco é CURIOSIDADE INSANA, "o que acontece se...", TEORIA INSANA e roteiro ABSURDO.
   - Ele achou o gato "até que legal" e o da mesa de encantamento bem abaixo do esperado: curiosidade doméstica e pequena não basta. Pensar em ESCALA: mapa inteiro, limites do jogo, número que parece mentira, regra escondida, consequência que foge do controle.
   - Teste: a pessoa mandaria pra um amigo dizendo "MANO, OLHA ISSO"? Se não, descartar.
5. Territórios: oceano | redstone | sons e música | céu, lua e Sol | biomas e geração do mundo | comida e fome | encantamento e poções | quadros, livros e mapas | texturas e blocos do dia a dia | versões antigas e coisas removidas | Nether | End | Deep Dark | arqueologia | Trial Chambers | Steve, Alex e o próprio jogador | mobs que ninguém nota | Java x Bedrock | limites do mundo | comunidade e memórias.
6. Formatos: teoria | lista superlativa | experimento "e se" | história com personagem | disputa A x B | investigação | emoção/nostalgia | desafio do espectador | comédia.

## Desenvolvimento e retenção
1. TAMANHO: TEMPO FIXO de 50s a 1:10 no máximo (regra dele, 28/dez/2026) = 150 a 205 palavras JÁ COM o CTA fixo (ele disse em 28/dez/2026 que o vídeo final sai um pouco mais curto que a conta). Recalibrar quando ele passar a duração real. Passar disso só se cada frase a mais trouxer coisa nova. Nunca passar de 1:10.
2. Gancho de até 14 palavras. Logo depois, o CTA FIXO, palavra por palavra (28/dez/2026): "Mas o creeper vai explodir a casa de quem não deixou o like e não se inscreveu no canal!" Nunca variar.
3. Uma ideia só, aprofundada: um personagem ou objeto que MUDA do começo ao fim. Não empilhar curiosidades.
4. MEIO: por volta de 45 a 55% do texto, algo derruba o que o vídeo parecia ser (nova pergunta, pista contrária, risco). Não é resumo nem "mas calma".
5. A cada 2 frases tem imagem nova. Frase que só repete ou comenta a anterior sai.
6. FINAL: a revelação fica nas 2 últimas frases e o vídeo ACABA nela. Nada de avisar que está fechando ("ou seja", "pois é", "no final").
7. A última frase muda o sentido da primeira, pra dar vontade de rever.
8. LISTA: o item seguinte precisa ser de outro tipo de surpresa, não a mesma piada com outro mob.
9. Conectores: nenhum aparece 2 vezes no roteiro, nem em 2 roteiros seguidos. A voz dele continua, os bordões giram.

## Antes de entregar
Rodar `python3 regras/checar.py roteiros/minecraft/ARQUIVO.txt`. Só entregar sem ALERTA, ou explicar a ele por que ficou.
Anotar em `regras/ideias-minecraft.md` o território e o formato de cada ideia nova.

## DADOS REAIS (prints do YT Studio, 27/dez/2026) + INTRO E FINAL
Tempo médio assistido / duração: 0:53/1:15 (71%), 0:45/1:00 (75%), 0:52/1:14 (70%), 0:54/1:12 (75%). Média ~73%. Não se sabe quais vídeos são. O print é a média ao longo das horas, NÃO mostra em que segundo saem: pedir o gráfico de retenção e "Escolheram assistir x Deslizaram". São só 4 vídeos: não tirar regra de duração daqui.
Ele pediu INTRO e FINAL melhores em todo roteiro. Hipóteses de trabalho, até ter o gráfico de retenção:
- INTRO: gancho de 8 a 12 palavras, com algo ACONTECENDO (perigo, absurdo ou contradição que se vê), sem entregar a resposta. O CTA fixo leva ~6s, então o gancho precisa deixar uma pergunta que aguente esperar por ele.
- PRIMEIRA FRASE DEPOIS DO CTA: já é cena e aumenta o problema. Proibido voltar com "É o golem de neve", "Imagina..." ou explicação de contexto. Explicação só dentro da ação.
- RETA FINAL (últimos ~15s): abrir um problema NOVO em vez de só concluir. Nada de resumo, moral ou frase que avisa que está acabando.
- ÚLTIMA FRASE: revelação ou imagem forte, até ~12 palavras, e corta. Quando couber, ela emenda na primeira frase, pro vídeo recomeçar sem a pessoa notar.
- CORPO TAMBÉM (28/dez/2026): cada cena cria o problema da próxima, a solução de uma vira a armadilha da outra, e uma pergunta nova abre antes da anterior fechar. Nenhuma cena pode sair sem quebrar a história.
- Escrever 3 ganchos e 3 finais por roteiro, entregar só o melhor.
