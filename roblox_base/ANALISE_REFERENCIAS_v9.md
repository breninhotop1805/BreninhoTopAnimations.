# Referências v9: 8 vídeos de 27/12/2026 (a mais recente)
Todos os planos (812) vistos em início/meio/fim, trechos-chave em 6 a 12 quadros por segundo, câmera medida por fluxo óptico na mesma régua dos nossos EP49 a 52.

## O que estava errado nos nossos (EP49 a 52)
| | Referências | EP49–52 |
|---|---|---|
| Plano médio | 1,10 a 1,58 s | 0,90 a 1,06 s |
| Planos ≥ 1,8 s | muitos (p90 1,8 a 2,6 s) | quase nenhum (EP52: 2%) |
| Palavras por plano | 4,5 a 6,6 | 3,5 a 4,6 |
| Velocidade da câmera por quarto do plano | 0,17 / 0,28 / 0,28 / 0,18: suave, rápida no meio, suave | EP52 0,19 / 0,16 / 0,11 / 0,09: começa no máximo e morre |
| Planos quase parados | 0 a 5% (um vídeo calmo: 14%) | 8 a 11% (EP49: 3%) |
| Lugares | 8 a 20+ por vídeo | 1 pátio em até 91% das cenas |
| Dentro do plano | a coisa MUDA: 2 a 3 estados | uma pose com gesto |
**Resumo: cortávamos demais, com pouca coisa acontecendo dentro, no mesmo lugar, com a câmera parando antes do corte.**
Causa no código: a curva de `vc`/`vf` era `mix(u, eo(u), .5)` (sai a 2×, termina a 0,5×). Corrigida por `CV` (0,35× no corte, 1,37× no meio).

## Um por um
1. **SOMOS DIA E NOITE** (101 planos, 1,40 s). Mundo partido ao meio: sol e lua no MESMO céu, feixe dividindo a rua. Abertura: a câmera desce do mar até a rua e chega nos dois, 1,9 s sem corte. A regra da história está sempre no quadro (pés virando cubos, céu varrendo de dia para noite dentro do plano). Montanha repetida com outra hora e outro tempo. Fim: nome na palma e some.
2. **VOCÊ SÓ TEM 3** (77 planos, 1,58 s: o mais lento e muito forte). Morte roxa GIGANTE sobe atrás do personagem em 1 s; ele só reage depois. Um objeto-guia (crush na bolha) presente do começo ao fim. O herói envelhece na tela. Metáforas viram cenário: livro que abre, árvore das estações, escada nas nuvens.
3. **ESTOU COM FOME** (88 planos, 1,44 s). Abertura de 3,9 s SEM CORTE: a plataforma de comida desce andar por andar, cada andar tira algo, chega vazia no herói. A frase inteira contada por uma câmera. Topo verde/dourado x fundo cinza: a cor conta a classe social. Número do andar enorme pintado.
4. **SOU UM INÚTIL** (117 planos, 1,17 s). Quadro 0 com humor físico (serra o galho em que está sentado, corta, cai). Dois mundos com paletas opostas. Golpe: carrega 1 s, 1 quadro de tinta preto e branco, clarão local, fumaça com pedaços, consequência no plano seguinte. Treino no mesmo ponto em 5 climas.
5. **NÃO TENHO PRESENTES** (125 planos, 1,10 s). O mais rico em lugares (20+): chaminé de cabeça para baixo, dentro do saco, globos de neve "ANO 23", herói pequeno andando na carta enquanto o lápis escreve, teatro de sombras, passarela da galinha, casas em corte. Chicote de câmera no MEIO do plano para mostrar o segundo grupo.
6. **NÃO TOQUE O TAMBOR** (106 planos, 1,38 s). Um lugar principal, mas de manhã, tarde rosa, noite e festa, de cima, do poço, da janela, de dentro do verme. Verme = ônibus levado a sério (bancos, argolas, placa, letreiro). Contagem de dias com a mesma placa e céu diferente. Batida: rachadura no chão, depois a criatura, depois a pessoa no ar.
7. **CUIDADO COM AS CARTAS** (107 planos, 1,34 s). Emoção por objeto: chapéu do pai enorme no herói, prato vazio, coroa. Quem falta aparece como vulto dourado translúcido no lugar onde estaria (memória). Rei do dia de pijama de noite: figurino conta. Mesa de jantar comprida em profundidade.
8. **TENHO AZAR** (91 planos, 1,35 s). Abertura: os dois pescam, um puxa baú de ouro, o outro uma bota na cabeça: tema explicado em 2,9 s só com ação. Passagem de anos com tronco cobrindo a lente (primavera, outono, neve, velho). Passado em sépia com borda clara. Empurrão: preparo 0,4 s, contato, voo atravessando a sala com a câmera junto, queda. Final espelha o começo.

## O que é igual nos 8 (e vira nosso padrão)
1. **Plano = pequena história**: antes > durante > depois. Alguém pega, quebra, some, enche, cresce, chega, troca. Gesto sozinho não conta.
2. **Abertura que explica a regra do mundo só com ação** em 2 a 4 s, com 1 plano contínuo ou poucos cortes.
3. **Câmera com partida e chegada suaves**, sem parar no corte; entra, desce, contorna; inclina girando durante o plano (20 a 57% dos planos têm giro dominante). Chicote para ligar dois assuntos.
4. **Mundo desenhado pela ideia** e a ideia sempre visível.
5. **Minimundos**: 6 ou mais planos por vídeo num cenário pequeno feito só para a metáfora (livro, mapa, palco, globo, carta, vitrine, dentro de alguma coisa).
6. **Mesmo lugar nunca igual**: volta com outra hora, clima, canto ou altura.
7. **Paleta por ato**: 2–3 cores, e mudança forte quando a história vira.
8. **Objeto emocional** grande e legível que volta no fim. **Final espelha o começo** com um detalhe trocado.
9. **Reação depois da causa**: 0,2 a 0,4 s de atraso, corpo inteiro, rosto trocado.
10. Multidão só nos picos, cada um com ação própria.
11. Som: 30 a 84 batidas por minuto, com silêncio entre elas; grave quente. Não preencher tudo.

## O que NÃO copiar
Desfoque de fundo, anel de luz branco genérico, clarão de tela inteira, brilho agudo (regras dele valem mais).

## Ferramentas
- `roblox_base/v9/aplica.sh roblox_epNN` (uma vez, depois de copiar a base): corrige a curva e instala `19_v9.js`: `trilho` (plano contínuo por pontos; dois pontos colados = chicote), `arco` (contorna, sobe, desce, inclina), `segue` (anda junto), `chicote` (liga dois planos), `cortina` (tronco cobre a lente e o lugar ou o ano muda).
- `direcao.py`: reprova câmera que morre, plano curto demais, falta de lugares e cena sem os 3 estados escritos.
