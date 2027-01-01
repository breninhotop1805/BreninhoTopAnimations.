#!/bin/bash
# preparar.sh : run ONCE in a new container (new chat), ~3 min. Brings what git does not hold and says PRONTO or what is missing.
cd "$(dirname "$0")/.."; export PIP_BREAK_SYSTEM_PACKAGES=1
( cd fnaf_rockstar && [ -d node_modules/three ] || npm ci --no-audit --no-fund >/dev/null 2>&1 ) &
( python3 -c "import numpy,scipy,cv2,PIL,faster_whisper,trimesh" 2>/dev/null || pip install -q numpy scipy opencv-python-headless pillow faster-whisper trimesh 2>&1 | grep -i error
  python3 -c "from faster_whisper import WhisperModel; WhisperModel('large-v3-turbo', device='cpu', compute_type='int8')" >/dev/null 2>&1 ) &
python3 - <<'P' >/dev/null 2>&1 || { pip install -q numpy scipy 2>/dev/null; python3 -c "import sys; sys.path.insert(0,'roblox_base'); import rsfx3; rsfx3.baixar()"; }
import sys; sys.path.insert(0, 'roblox_base'); import rsfx3; rsfx3.baixar()
P
wait; R=0; f() { echo "FALTA: $1"; R=1; }
[ -f fnaf_rockstar/node_modules/three/build/three.module.js ] || f three
python3 -c "import numpy,scipy,cv2,PIL,faster_whisper,trimesh" 2>/dev/null || f 'pacotes python'
python3 -c "from faster_whisper import WhisperModel; WhisperModel('large-v3-turbo', device='cpu', compute_type='int8', local_files_only=True)" >/dev/null 2>&1 || f 'modelo de transcricao'
python3 - <<'P' || f 'sons'
import sys, os; sys.path.insert(0, 'roblox_base'); import rsfx3
m = [i for i in rsfx3.IDS if not os.path.exists(f'{rsfx3.DIR}/{i}.mp3') or os.path.getsize(f'{rsfx3.DIR}/{i}.mp3') < 3000]; print(len(rsfx3.IDS) - len(m), 'de', len(rsfx3.IDS), 'sons', m[:9]); sys.exit(len(m) > 0)
P
for p in roblox_base/v10/tex roblox_base/acervo roblox_base/assets/roblox_export roblox_base/assets/music/numbers_slowed_underwater.wav roblox_ep03/assets/fonts roblox_ep22/assets/glb; do [ -e "$p" ] || f "$p"; done
command -v ffmpeg >/dev/null || f ffmpeg; node -e "require('playwright')" 2>/dev/null || f playwright
[ $R = 0 ] && echo PRONTO; exit $R
