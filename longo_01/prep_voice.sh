#!/bin/bash
# NEW VOICE (from EP24 on): cut silences -> level/EQ to match the old narration -> 1.11x -> loudness chain
set -e; cd "$(dirname "$0")"; python3 cut_silence.py assets/voz_original.wav assets/voz_cut.wav assets/map.json
ffmpeg -y -v error -i assets/voz_cut.wav -af "volume=-3dB,highpass=f=75,equalizer=f=130:t=q:w=0.9:g=-2.5,equalizer=f=3200:t=q:w=1:g=1.5,dynaudnorm=f=400:g=9:m=4:p=0.7,atempo=1.12,acompressor=threshold=-26dB:ratio=3.5:attack=4:release=100:makeup=2,loudnorm=I=-14:TP=-1.2:LRA=7,volume=0.5dB,aresample=48000,alimiter=limit=0.87:level=disabled" -ac 1 -ar 48000 assets/voz_final.wav
