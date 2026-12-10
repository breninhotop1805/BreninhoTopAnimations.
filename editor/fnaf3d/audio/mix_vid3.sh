#!/bin/bash
# mix final: voz tratada + efeitos (-15 dB da voz) + musica (4 faixas niveladas no mesmo LUFS, musica_vid3.py; -12,5 dB da voz)
cd "$(dirname "$0")/.."; A=out/v3/aud; S=/tmp/claude-0/-home-user-BreninhoTopAnimations-/160acac5-b307-5059-8cfe-e8b2ecad7162/scratchpad
lufs() { ffmpeg -nostats -i $1 -af ebur128 -f null - 2>&1 | grep -E "^\s+I:" | tail -1 | awk '{print $2}'; }
V=$(lufs $A/voz.wav); X=$(lufs out/v3/sfx.wav); M=$(lufs $A/mus_raw.wav)
gx=$(python3 -c "print($V-12.5-($X))"); gm=$(python3 -c "print($V-12.5-($M))"); echo "voz $V sfx $X ($gx dB) mus $M ($gm dB)"
ffmpeg -v error -y -i $A/voz.wav -i out/v3/sfx.wav -i $A/mus_raw.wav -filter_complex \
 "[1]volume=${gx}dB[x];[2]volume=${gm}dB[m];[0][x][m]amix=inputs=3:normalize=0:duration=first,alimiter=limit=0.89:level=false[o]" \
 -map "[o]" -ar 48000 $A/mix.wav
echo "mix: $(lufs $A/mix.wav)"
