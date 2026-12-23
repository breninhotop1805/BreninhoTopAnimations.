# Animação 3D de blocos (ritmo e câmera do estilo BBS): guia

Base: 2 vídeos de referência do amigo do dono (61 s e 139 s), analisados quadro a quadro.

## O que faz o estilo dele

- **30 fps**, borrão só no movimento rápido. Corte a cada ~1 a 2 s no trecho rápido (81 cortes em 139 s).
- **Câmera:** começa longe e chega voando em ~8 a 10 quadros, freia forte e depois só deriva devagar. Quase todo plano nasce assim.
- **Pulso na palavra-chave:** a câmera dá um passo rápido (2 a 4 quadros) junto da palavra.
- **Pose nova a cada pedaço de frase:** troca em 6 a 9 quadros, passa do ponto e assenta. Nunca congela: respira e balança.
- **Corpo articulado:** cotovelo, joelho e cintura dobram. Braço cruza, abre, aponta. Rosto muda com a emoção.
- **Objeto gigante:** item ou logo sai de trás da cabeça, passa do ponto e fica flutuando.
- **Cenas-chave com shader:** contorno de luz branca no boneco, cone de luz, névoa colorida, fundo escuro. O resto é o jogo puro.
- **Abertura:** nasce estourada de luz e limpa em ~10 quadros.
- **Susto/raiva:** rosto na lente, tremor, contraste e saturação no máximo.
- **Trocas:** corte seco, zoom borrado, dissolver em pixels, câmera que atravessa o chão.

## Finalização (`finalizacao/`)

- `ler.py`: lê os quadros EXR. `pos.py`: brilho, cor, legenda e transições. `fila.sh`: render em 4 processos.
- São peças de um teste de 10 s: os cortes e as falas dentro de `pos.py` são daquele teste. `fila.sh` chama um `planos.py` que ainda precisa ser escrito com os personagens originais.
- Render: Blender por Python (`pip install bpy==5.3.1`), Cycles na CPU, 720x1280, 12 amostras. Desligar `use_light_tree` cortou de 25% a 35% do tempo por quadro.

## Regras

- Personagens, criaturas, texturas, sons e logos **originais**. Não recriar os do Minecraft (Steve, Enderman etc.).
- Vídeo sobre algo do próprio jogo: usar gravação enviada pelo dono (jogo ou BBS) e editar por cima.
- Legenda oficial do canal (Komika branca). Boca segue a voz.
- Prévia de 5 a 7 quadros por plano antes do render: rosto inteiro no quadro, ninguém tapando o vilão, boca abrindo.
