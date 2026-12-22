# Motor do estilo clássico (teste de 22/12/2026)

- `mob.js`: Enderman, Warden e Steve "esticado" com a geometria do jogo. `cena.html` + `rend.mjs`: renderizam os cenários 3D.
- `comp.py`: grade, PNG com borrão, lupa, 3 clarões, logo, lente, vazamento de luz, legenda (`python3 comp.py s saida.jpg 30,62` = prévia).
- `som.py`: música e efeitos sintetizados + mixagem.
- Texturas (não versionadas) em `tex/`: github InventivetalentDev/minecraft-assets, versão 1.21.4. Em `enderman.png`, apagar os pixels
  dos olhos (os de `enderman_eyes.png`), senão eles saem brancos. Precisa de `npm i three@0.170.0`.
- A voz do teste era guia (Piper). No vídeo de verdade é sempre a narração do dono.
- `dl.py`: baixa os sons oficiais do jogo pra `ogg/` (converter pra wav 48 kHz mono antes do `som.py`).
