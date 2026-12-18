#!/bin/bash
set -e; cd "$(dirname "$0")"
python3 transcribe.py assets/voz_original.mp3 assets/words_orig.json > out/tr0.txt
python3 cut_breath.py assets/voz_original.mp3 assets/words_orig.json assets/voz_cortada.wav > out/cut.txt
python3 transcribe.py assets/voz_cortada.wav assets/words.json > out/tr1.txt
ffmpeg -y -v error -i assets/voz_cortada.wav -af "highpass=f=70,acompressor=threshold=-26dB:ratio=3.5:attack=4:release=100:makeup=2,loudnorm=I=-14:TP=-1.2:LRA=7,alimiter=limit=0.87" -ar 48000 assets/voz_final.wav
echo AUDIO_DONE
