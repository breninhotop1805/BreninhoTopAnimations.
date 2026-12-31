# v12 (31/12/2026): feedback do EP60 x 32 referências. Ler antes do PRÓXIMO roteiro (depois do EP61)
Pedido literal: `regras/nova_fase/PEDIDO_31-12.txt`. Nada disto volta para o EP60/61 (só a intro do EP61 foi refeita).

## 1. Abertura (medido nas 32)
Velocidade da imagem em larguras de tela/s, de 2 em 2 quadros: **2.9 2.6 2.0 1.5 1.1 0.9 0.7 0.7 0.5 0.4 0.3**. O pico é no quadro 1 a 3 (0,03 a 0,10 s), depois só freia; 80% do voo em 12 quadros.
- EP60: 1.5 0.6 1.1 1.6 0.9 1.2 1.4 1.9 3.3: rosto parado 0,5 s, pico só em 0,57 s, e a câmera passava pelo corpo dele até um chão vazio. É o "atraso" e o "frouxa e sem vida".
- **Regra: quadro 0 já saindo na velocidade máxima.** `sai: 4.6` na 2ª chave de `cam11.js` (EP61 `cai`). Do close ao mundo inteiro em ≤ 0,45 s, o rosto fica no centro enquanto encolhe, e o plano aberto é o MAIS bonito do vídeo (herói + problema + mundo). Antes de a câmera assentar, a segunda virada já começa (EP61: 0,8 s).
- Conferir com 12 quadros (0, 1, 2, 3, 5, 8, 12, 16, 21, 28, 39, 54): nada pode tapar a lente (câmera fora do muro/folhagem foi o erro do teste).

## 2. Câmera no resto do vídeo
Usar `sai` também na entrada de lugar novo e na revelação (3 a 6 por vídeo, nunca seguidas): corta já em movimento, freia bonito. O sino (`k_`) fica para as viradas dentro do plano. Comparar curva por curva com a referência, não só a média.

## 3. Bugs do EP60 que a checagem não pegou (criar checagem ANTES do próximo)
- **Pratos da banda:** atravessam a mão e, na batida, não encostam um no outro. Prato = alça presa na palma, disco FORA da mão; na batida a distância entre os discos tem de chegar a 0 a 0,05, com tranco e recuo. Vale para todo par que se bate (palma, tampas, taças, brinde): declarar `BATE(a, b, t)` e medir.
- **Óculos na testa x cabelo (melhor amigo):** `oculosT` enterrado nos cachos. Óculos, tiara, fone e boné têm de ser medidos contra a malha do cabelo: a tira afunda o cabelo por baixo e a lente fica toda para fora. Medir vértices do acessório x cabelo no elenco, em 6 ângulos.
- **"Abriu os braços" sem os pratos no quadro:** a câmera cortou o assunto da fala.

## 4. Cintilação que é SOMBRA ou TEXTURA (mãe do EP60)
Duas causas: (a) textura de risco fino (`cotele`) nos bobes, que vira chuvisco quando a peça fica pequena; (b) sombra de folhas (`gobo`) presa no mundo varrendo rosto e cabelo de quem corre: a mancha pula a cada quadro.
- Cabelo e acessório de cabeça: sem textura de risco fino; só relevo do próprio modelo.
- Personagem correndo NÃO recebe a sombra picada de folha: só manchas grandes e macias, ou sol inteiro. Sombra picada fica no chão e na parede. Sombra projetada grande (casa, poste) pode passar, uma por vez.
- Medir variação de luz no rosto e no cabelo entre quadros seguidos, além do `cintila.py` do quadro todo.

## 5. Modelos
- **Bigode:** o nosso é fino e chapado. Referência: grosso, volumoso, pontas enroladas, sai 0,15 a 0,25 da cara e DOBRA com a boca quando fala.
- **ANULADO por ele em 31/12 ("são tufos mal feitos"): usar os cabelos reais de `roblox_base/acervo/cabelos`.** Texto antigo: - **Cabelo de menino:** tufos grossos em camadas, com fios em relevo e silhueta espetada irregular (nunca bolinhas nem capacete liso). **De menina:** franja em mechas separadas, comprimento com peso, coque de fios enrolado com prendedor, mechas soltas do lado. Fios grossos o bastante para não chuviscar.
- Variar silhueta: numa turma, nenhum cabelo repetido.

## 6. Rosto que TRANSITA
O nosso troca o desenho inteiro num quadro. Na referência a boca passa por tamanhos no meio do caminho: fechada > 1 a 3 quadros abrindo > aberta com dente e língua > menor > fechada, mudando quase a cada quadro na fala; sobrancelha e bigode acompanham.
- Fazer em `face35.js`: olho, sobrancelha e boca como curvas com parâmetros (abertura, largura, altura, curva), interpoladas em 2 a 4 quadros com leve passada do ponto. Olho ABRE de verdade (pálpebra sobe, pupila encolhe e cresce), pisca com 1 quadro meio fechado, olhar corre antes da cabeça.
- Boca pela força do som da narração quando o personagem fala. Continua desenho 2D Roblox, uma boca só.

## 7. Corpo mais solto
Quadril puxa, peito atrasa 2 quadros, cabeça 3, mãos 4; mão passa do ponto e volta; peso troca de perna; corrida com tronco torcendo contra o quadril e braços largos. Ninguém só "segurando pose" por mais de 0,4 s.

## Ordem de trabalho antes do próximo roteiro
1. Rosto que transita. 2. Cabelos e bigodes novos. 3. Sombra em quem se move. 4. Checagens `BATE` e acessório x cabelo. 5. Corpo solto. 6. `sai` nas entradas. Provar tudo numa cena curta antes de escrever o episódio.
