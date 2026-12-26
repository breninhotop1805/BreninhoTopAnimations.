# Análise v8: o que ainda separava os nossos vídeos das referências (26/12/2026, depois do EP45/46)
Pedido dele: "Tudo parece lindo e texturizado, e não um negócio só de uma cor lisa". Vale para o mundo inteiro, não só para o monstro.

## 1. Textura em TODA superfície (motor `src/tex.js`, biblioteca `roblox_base/assets/tex`)
- 28 materiais de mundo (reboco, tijolo, taco, deck, tábua, paralelepípedo, telha, ardósia, rocha, grama, folha, areia, piso, damasco...) e 12 tecidos (jeans, malha, lã, couro,
  cotelê, feltro, linho, tricô, pelúcia, toalha...). Origem: Poly Haven, CC0, reprocessados: pintura suave, cor neutra (a cor continua sendo a nossa) e relevo de verdade.
- `CFG` guarda tamanho do ladrilho, força do relevo e brilho de cada um. Material novo entra ali, nunca como cor chapada.
- Roupa também: moletom é malha, calça é jeans, casaco é feltro/puffer, avental tem dobra e costura (nunca uma placa lisa).
- Céu com nuvens de verdade (`nuvens.jpg`). Letra de papel escrito à mão em Caveat Brush (`letra.ttf`).

## 2. Atuação
- Corpo inteiro na palavra: puxar, encolher, cair sentado, pular. Rosto em degraus dentro do plano (`faceT`).
- Multidão em instâncias com atuações diferentes (acena, chora, perde, senta, aplaude), cada uma na sua fase.

## 3. Câmera
- Sequência de ângulos que nunca se repete: baixo no gigante, por dentro do objeto (barril, boca, urna), de cima, por trás do ombro, rente ao chão, grua subindo.
- Lente aberta (54 a 74) perto do personagem dá profundidade; lente fechada (40 a 48) só em close de emoção.
- Rolagem de 3 a 9 graus na tensão e soco de zoom de 10% na sílaba.

## 4. Som (motor `roblox_base/rsfx3.py`)
- Gravações reais (Mixkit, licença livre para vídeo) com ataque, duração e corte escolhidos à mão. Nada sintetizado quando existe gravação.
- Partitura em texto: `score.txt` = `cena+atraso som[:velocidade[:corte]] ganho [lado]`. Leito de ambiente por cena em `BEDS_`.
- Níveis medidos do EP47 e EP48: média dos efeitos 10 dB abaixo da média da voz; em janelas de 0,5 s a mediana fica 7 a 8 dB abaixo.
  Mar, chuva e vento são ruído contínuo e abafam fala: leito multiplicado por 0,6.
- Som de bicho gigante = gravação real tocada a 0,4 a 0,6 da velocidade (gemido, sopro, rangido de portão).
