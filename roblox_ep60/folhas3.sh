#!/bin/bash
# folhas3.sh out.jpg "fracs" w cols "names1" "names2" "names3": 3 browsers at once, one joined sheet
cd "$(dirname "$0")"; bash mkshots.sh >/dev/null || exit 1; O=$1; F=$2; W=$3; C=$4; shift 4; i=0; L=()
for n in "$@"; do i=$((i+1)); L+=("${O%.jpg}_$i.jpg"); ./fp.sh "${O%.jpg}_$i.jpg" "$n" "$F" $W $C & done; wait
python3 - "$O" "${L[@]}" <<'P'
import sys; from PIL import Image
I=[Image.open(f) for f in sys.argv[2:]]; S=Image.new('RGB',(max(i.width for i in I),sum(i.height for i in I))); y=0
for i in I: S.paste(i,(0,y)); y+=i.height
S.save(sys.argv[1],quality=88); print(S.size)
P
