#!/bin/bash
# voz do video 5: a gravacao vem estourada (clip ~1,5) -> declip (reconstroi os picos) -> tratamento -> -14,5 LUFS (estereo) com
# limitador com folga (true peak <= -1,5 dB, limitador quase sem trabalhar)
cd "$(dirname "$0")/.."; A=out/v5/aud; mkdir -p $A
N=../videos/fnaf3d_05_puppet_charlotte/narracao.mp3
python3 audio/declip.py $N $A/voz_dc.wav
CH="highpass=f=75,equalizer=f=250:t=q:w=1:g=-2,equalizer=f=3000:t=q:w=1:g=1,deesser=i=0.35,acompressor=threshold=-24dB:ratio=2.5:attack=10:release=150:makeup=1"
ffmpeg -v error -y -i $A/voz_dc.wav -af "$CH" -c:a pcm_f32le $A/voz_pre.wav
I=$(ffmpeg -nostats -i $A/voz_pre.wav -af ebur128 -f null - 2>&1 | grep -E "^\s+I:" | tail -1 | awk '{print $2}')
G=$(python3 -c "print(-17.5-($I))")
ffmpeg -v error -y -i $A/voz_pre.wav -af "volume=${G}dB,alimiter=limit=0.84:attack=5:release=80:level=false,aresample=48000,pan=stereo|c0=c0|c1=c0" -c:a pcm_s24le $A/voz.wav
echo "voz: pre $I LUFS, ganho $G dB"
ffmpeg -nostats -i $A/voz.wav -af ebur128=peak=true -f null - 2>&1 | grep -E "^\s+(I|Peak):" | tail -2
