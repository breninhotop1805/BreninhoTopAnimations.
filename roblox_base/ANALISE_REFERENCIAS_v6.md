# Análise das 7 referências de 24/12/2026 (microquadros)
Vídeos: "rei", "mais forte", "palavra", "não apague", "fale", "eu", "escravo". 861 cortes medidos + tiras quadro a quadro das ações.

## Números
| vídeo | cortes | duração | mediana do plano |
|---|---|---|---|
| mais forte | 115 | 127 s | 1,03 s |
| rei | 144 | 154 s | 1,00 s |
| não apague | 102 | 132 s | 1,13 s |
| palavra | 132 | 136 s | 0,97 s |
| eu | 121 | 128 s | 0,97 s |
| fale | 143 | 135 s | 0,87 s |
| escravo | 104 | 142 s | 1,27 s |

10% dos planos duram 0,3 a 0,5 s; 10% passam de 1,6 a 2,3 s. Estão mais rápidos que as referências antigas (1,47 s).

## O que faz a animação deles parecer viva
1. **Estalo e segura.** A pose muda em 2 a 4 quadros, com borrão de movimento real em cabeça, cabelo, mãos e pernas; depois segura com deriva lenta.
   O movimento inteiro nunca é uma rampa lenta igual do começo ao fim.
2. **Borrão por objeto.** Só borra o que se mexe rápido (até o rosto). O resto continua nítido. Não é desfoque de fundo.
3. **Peso.** Perna nunca é um poste: joelho dobrado, quadril para um lado, tronco inclinado, corpo em "C" ou "S". Ajoelha, senta, agacha, se apoia.
4. **Junta macia.** Joelho, cotovelo e cintura dobram em curva, sem quina de dois blocos.
5. **Corrente de causa e efeito dentro do plano:** 3 a 5 batidas em 1 a 2 s (ergue a tigela, vira, a sopa bate e abre em coroa, o rosto muda, a tigela
   cai na cabeça). Um personagem age no outro: puxa, abraça, dá comida, carrega, empurra.
6. **Puxões repetidos** a cada ~0,17 s quando alguém puxa ou sacode; cabeça e cabelo chegam atrasados.

## Câmera
Deriva ou aproximação contínua, horizonte inclinado (6 a 12 graus) na tensão, plano de cima, por cima do ombro, de baixo para gigante, close extremo de mão, pé e
objeto, chicote com borrão. Gigante cortado pela borda parece maior. Silhueta em primeiro plano emoldura a ação.

## Cenário
Pedra, madeira e reboco com relevo; piso molhado ou polido refletindo personagem e luz; janela quente contra noite azul ou roxa; castelo, montanha e nuvem no fundo;
raio de luz; tapete, lampião, tocha, vitral. Um mundo com tema único por vídeo.

## Gags em 3D
Palavra ou número flutuando, balão de pensamento, "Z", balança, guindaste, roda. Montagem repetida com o mesmo enquadramento mudando 3 a 5 vezes (dias, idades, portas).
Dia e noite trocando rápido. Tela dividida em andares.

## Rosto e legenda
Rosto mínimo (olho oval pequeno, "O", sorriso branco, lágrima, rubor), troca seca na palavra. Legenda branca minúscula com a palavra-chave em VERMELHO (#f0262e),
mais ou menos uma por frase.

## O que virou motor nosso (base: `longo_01/src`)
- `mblur.js`: borrão de movimento real por objeto (velocidade de cada malha, multidão instanciada e câmera), sem tocar na legenda.
- `bend.js`: juntas macias nos personagens (cotovelo, joelho e cintura).
- `reflect.js`: piso que reflete só o que está em cima dele (`SHINE` por cenário no main.js, `x.shine` por cena).
- `stance` no main.js: ninguém fica em pé com as duas pernas retas.
- `redwords.js`: escolhe as palavras vermelhas.
