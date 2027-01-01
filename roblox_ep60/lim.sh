#!/bin/bash
# lim.sh : ckall.txt without crowd-camera notes, one line per (shot, problem, who, where)
cd "$(dirname "$0")"; grep -v "PRIMEIRO_PLANO\|FUNDO_VAZIO\|CONGELOU nukzi\|FORA_DO_QUADRO nukzi" out/ckall.txt | awk '{k=$1" "$4" "$5" "$6; if($4~/ATRAVESSA$/)k=k" "$7" "$8; if($4=="DENTRO_DE_SOLIDO"||$4=="OSSO_ATRAVESSA")k=$1" "$4" "$5" "$8; if(!(k in s)){s[k]=1;print}}' | sed 's/ | / ~ /' | cut -c1-150
