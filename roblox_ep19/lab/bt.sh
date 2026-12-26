#!/bin/bash
# bash lab/bt.sh Beast 'poses json' 'views json' out.jpg [scale] [args json]
enc(){ python3 -c "import urllib.parse,sys;print(urllib.parse.quote(sys.argv[1]))" "$1"; }
cd "$(dirname "$0")/.." && PAGE=lab/bt.html QX="b=$1&poses=$(enc "$2")&views=$(enc "$3")${6:+&args=$(enc "$6")}" node render.mjs view $4 0 ${5:-0.8} 2>&1 | grep -v "LOG hair"
