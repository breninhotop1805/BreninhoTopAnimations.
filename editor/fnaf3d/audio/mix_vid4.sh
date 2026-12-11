#!/bin/bash
# mix final: voz tratada (voz_vid3.sh, -14,5 LUFS) + efeitos (-13 dB da voz) + musica (-16,5 dB da voz, mais baixa a pedido)
cd "$(dirname "$0")/.."; A=out/v4/aud; S=/tmp/claude-0/-home-user-BreninhoTopAnimations-/160acac5-b307-5059-8cfe-e8b2ecad7162/scratchpad
lufs() { ffmpeg -nostats -i $1 -af ebur128 -f null - 2>&1 | grep -E "^\s+I:" | tail -1 | awk '{print $2}'; }
V=$(lufs $A/voz.wav); X=$(lufs out/v4/sfx.wav); M=$(lufs $A/mus_raw.wav)
gx=$(python3 -c "print($V-13.0-($X))"); gm=$(python3 -c "print($V-16.5-($M))"); echo "voz $V sfx $X ($gx dB) mus $M ($gm dB)"
ffmpeg -v error -y -i $A/voz.wav -i out/v4/sfx.wav -i $A/mus_raw.wav -filter_complex \
 "[1]volume=${gx}dB[x];[2]volume=${gm}dB[m];[0][x][m]amix=inputs=3:normalize=0:duration=first,alimiter=limit=0.84:attack=5:release=80:level=false[o]" \
 -map "[o]" -ar 48000 $A/mix.wav
echo "mix: $(lufs $A/mix.wav)"
